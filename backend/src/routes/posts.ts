import { Router } from "express";
import mongoose from "mongoose";
import Post from "../models/Post";
import User, { IUser } from "../models/Users";
import { requireAuth } from "../middleware/auth";
import { clerkClient } from "@clerk/clerk-sdk-node";

const router = Router();

// Pobierz posty z paginacją i optymalizacją
router.get("/", async (req, res) => {
  const startTime = Date.now();
  
  // Parametry paginacji
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 10, 50); // Max 50 per page
  const skip = (page - 1) * limit;

  // Sprawdź czy użytkownik jest uwierzytelniony (opcjonalne dla tej ścieżki)
  let currentUserId: mongoose.Types.ObjectId | null = null;
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      if (token) {
        const session = await clerkClient.verifyToken(token);
        const user = await User.findOne({ clerkId: session.sub }).select("_id");
        if (user) {
          currentUserId = user._id as mongoose.Types.ObjectId;
        }
      }
    }
  } catch (error) {
    // Ignoruj błędy uwierzytelniania
  }

  try {
    // Optymalizowane zapytanie z limitami i projekcją
    const posts = await Post.find()
      .select("content author likes image video createdAt") // Only needed fields
      .populate("author", "firstName lastName imageUrl email") // Specific fields only
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(); // Use lean() for better performance

    // Get total count for pagination info (cache this in production)
    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit);

    // Formatuj dane dla frontendu
    const formattedPosts = posts
      .filter((post) => post.author) // Filtruj posty bez autora
      .map((post) => {
        const author = post.author as any;

        return {
          _id: post._id,
          content: post.content,
          image: post.image || null,
          video: post.video || null,
          createdAt: post.createdAt,
          likesCount: post.likes ? post.likes.length : 0,
          isLiked:
            currentUserId && post.likes
              ? post.likes.includes(currentUserId)
              : false,
          isOwner: currentUserId
            ? post.author._id.equals(currentUserId)
            : false,
          author: {
            _id: author._id,
            name:
              `${author.firstName || ""} ${author.lastName || ""}`.trim() ||
              author.email ||
              "Nieznany użytkownik",
            avatarUrl: author.imageUrl || null,
          },
        };
      });

    const queryTime = Date.now() - startTime;
    console.log(`Posts query completed in ${queryTime}ms`);

    res.json({
      posts: formattedPosts,
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      queryTime, // Include for monitoring
    });
  } catch (error) {
    console.error("Błąd podczas pobierania postów:", error);
    res.status(500).json({ error: "Błąd podczas pobierania postów" });
  }
});

// Utwórz nowy post (wymaga uwierzytelnienia)
router.post("/", requireAuth, async (req, res) => {
  try {
    const { content, image, video } = req.body;
    const clerkUserId = req.userId;

    if (!clerkUserId) {
      return res.status(401).json({ error: "Brak ID użytkownika" });
    }

    if ((!content || content.trim().length === 0) && !image && !video) {
      return res
        .status(400)
        .json({ error: "Treść posta, zdjęcie lub wideo jest wymagane" });
    }

    // Sprawdź czy użytkownik istnieje w naszej bazie
    let user = await User.findOne({ clerkId: clerkUserId });

    // Jeśli użytkownik nie istnieje, utwórz go na podstawie danych z Clerk
    if (!user) {
      try {
        const clerkUser = await clerkClient.users.getUser(clerkUserId);

        user = new User({
          clerkId: clerkUserId,
          email: clerkUser.emailAddresses[0]?.emailAddress || "",
          firstName: clerkUser.firstName || "",
          lastName: clerkUser.lastName || "",
          imageUrl: clerkUser.imageUrl || "",
        });

        await user.save();
        console.log("Utworzono nowego użytkownika:", user.email);
      } catch (clerkError) {
        console.error("Błąd podczas pobierania danych z Clerk:", clerkError);
        return res
          .status(500)
          .json({ error: "Błąd podczas synchronizacji danych użytkownika" });
      }
    }

    // Utwórz nowy post
    const newPost = new Post({
      content: content ? content.trim() : "",
      author: user._id,
      image: image || undefined,
      video: video || undefined,
    });

    await newPost.save();

    // Populuj dane autora i zwróć post
    const populatedPost = await Post.findById(newPost._id).populate(
      "author",
      "firstName lastName imageUrl email"
    );

    if (!populatedPost || !populatedPost.author) {
      return res
        .status(500)
        .json({ error: "Błąd podczas pobierania utworzonego posta" });
    }

    const author = populatedPost.author as unknown as IUser;
    const formattedPost = {
      _id: populatedPost._id,
      content: populatedPost.content,
      image: populatedPost.image || null,
      video: populatedPost.video || null,
      createdAt: populatedPost.createdAt,
      likesCount: populatedPost.likes ? populatedPost.likes.length : 0,
      isLiked: false, // Nowy post nigdy nie jest lajkowany przez twórcę
      isOwner: true, // Twórca posta jest zawsze właścicielem
      author: {
        _id: author._id,
        name:
          `${author.firstName || ""} ${author.lastName || ""}`.trim() ||
          author.email ||
          "Nieznany użytkownik",
        avatarUrl: author.imageUrl || null,
      },
    };

    res.status(201).json(formattedPost);
  } catch (error) {
    console.error("Błąd podczas tworzenia posta:", error);
    res.status(500).json({ error: "Błąd podczas zapisywania posta" });
  }
});

// Dodaj/usuń lajk posta (wymaga uwierzytelnienia)
router.post("/:id/like", requireAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const clerkUserId = req.userId;

    if (!clerkUserId) {
      return res.status(401).json({ error: "Brak ID użytkownika" });
    }

    // Znajdź użytkownika w bazie
    const user = await User.findOne({ clerkId: clerkUserId });
    if (!user) {
      return res.status(404).json({ error: "Użytkownik nie znaleziony" });
    }

    // Znajdź post
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post nie znaleziony" });
    }

    const userId = user._id as mongoose.Types.ObjectId;

    // Upewnij się, że post.likes istnieje
    if (!post.likes) {
      post.likes = [];
    }

    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // Usuń lajk
      post.likes = post.likes.filter((id) => !id.equals(userId));
    } else {
      // Dodaj lajk
      post.likes.push(userId);
    }

    await post.save();

    res.json({
      likesCount: post.likes.length,
      isLiked: !isLiked,
    });
  } catch (error) {
    console.error("Błąd podczas dodawania/usuwania lajka:", error);
    res.status(500).json({ error: "Błąd podczas operacji na lajku" });
  }
});

// Usuń post (wymaga uwierzytelnienia i tylko autor może usunąć)
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const clerkUserId = req.userId;

    if (!clerkUserId) {
      return res.status(401).json({ error: "Brak ID użytkownika" });
    }

    // Znajdź użytkownika w bazie
    const user = await User.findOne({ clerkId: clerkUserId });
    if (!user) {
      return res.status(404).json({ error: "Użytkownik nie znaleziony" });
    }

    // Znajdź post i sprawdź czy istnieje
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post nie znaleziony" });
    }

    // Sprawdź czy użytkownik jest autorem posta
    if (!post.author.equals(user._id as mongoose.Types.ObjectId)) {
      return res
        .status(403)
        .json({ error: "Nie masz uprawnień do usunięcia tego posta" });
    }

    // Usuń post
    await Post.findByIdAndDelete(postId);

    res.json({ message: "Post został usunięty" });
  } catch (error) {
    console.error("Błąd podczas usuwania posta:", error);
    res.status(500).json({ error: "Błąd podczas usuwania posta" });
  }
});

export default router;
