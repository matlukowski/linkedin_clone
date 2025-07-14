import { Router } from "express";
import Post from "../models/Post";
import User, { IUser } from "../models/Users";
import { requireAuth } from "../middleware/auth";
import { clerkClient } from "@clerk/clerk-sdk-node";

const router = Router();

// Pobierz wszystkie posty z populowanymi danymi autorów
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "firstName lastName imageUrl email")
      .sort({ createdAt: -1 });

    // Opcjonalnie: usuń posty bez autorów z bazy danych (jednorazowa operacja)
    const postsWithoutAuthors = posts.filter((post) => !post.author);
    if (postsWithoutAuthors.length > 0) {
      console.warn(
        `Znaleziono ${postsWithoutAuthors.length} postów bez autorów. Usuwam...`
      );
      const idsToDelete = postsWithoutAuthors.map((post) => post._id);
      await Post.deleteMany({ _id: { $in: idsToDelete } });
    }

    // Formatuj dane dla frontendu z zabezpieczeniami
    const formattedPosts = posts
      .filter((post) => post.author) // Filtruj posty bez autora
      .map((post) => {
        const author = post.author as unknown as IUser;

        // Dodatkowe zabezpieczenie na wypadek gdy author jest null/undefined
        if (!author) {
          console.warn(`Post ${post._id} nie ma przypisanego autora`);
          return null;
        }

        return {
          _id: post._id,
          content: post.content,
          createdAt: post.createdAt,
          likes: post.likes,
          author: {
            _id: author._id,
            name:
              `${author.firstName || ""} ${author.lastName || ""}`.trim() ||
              author.email ||
              "Nieznany użytkownik",
            avatarUrl: author.imageUrl || null,
          },
        };
      })
      .filter((post) => post !== null); // Usuń null wartości

    res.json(formattedPosts);
  } catch (error) {
    console.error("Błąd podczas pobierania postów:", error);
    res.status(500).json({ error: "Błąd podczas pobierania postów" });
  }
});

// Utwórz nowy post (wymaga uwierzytelnienia)
router.post("/", requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    const clerkUserId = req.userId;

    if (!clerkUserId) {
      return res.status(401).json({ error: "Brak ID użytkownika" });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Treść posta jest wymagana" });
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
      content: content.trim(),
      author: user._id,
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
      createdAt: populatedPost.createdAt,
      likes: populatedPost.likes,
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

export default router;
