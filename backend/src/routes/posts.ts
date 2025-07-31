import { Router } from "express";
import mongoose from "mongoose";
import Post from "../models/Post";
import User, { IUser } from "../models/Users";
import { requireAuth } from "../middleware/auth";
import { clerkClient } from "@clerk/clerk-sdk-node";
import { cache } from "../utils/cache";
import { getCachedUser, getCachedUserId } from "../utils/userCache";

const router = Router();

// Pobierz posty z paginacją i optymalizacją
router.get("/", async (req, res) => {
  const startTime = Date.now();
  
  // Parametry paginacji
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 10, 50); // Max 50 per page
  const skip = (page - 1) * limit;

  // Cache key for this specific request
  const cacheKey = `posts:page:${page}:limit:${limit}`;
  const cachedResult = cache.get(cacheKey);
  
  if (cachedResult) {
    return res.json({
      ...cachedResult,
      cached: true,
      queryTime: Date.now() - startTime
    });
  }

  // Sprawdź czy użytkownik jest uwierzytelniony (opcjonalne dla tej ścieżki)
  let currentUserId: mongoose.Types.ObjectId | null = null;
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      if (token) {
        const session = await clerkClient.verifyToken(token);
        if (session.sub) {
          // Use cached user lookup
          const userId = await getCachedUserId(session.sub);
          if (userId) {
            currentUserId = new mongoose.Types.ObjectId(userId);
          }
        }
      }
    }
  } catch (error) {
    // Ignoruj błędy uwierzytelniania
  }

  try {
    // Get posts without populate first - simplified approach due to TypeScript issues
    const [posts, totalCount] = await Promise.all([
      Post.find()
        .select("content author likes image video createdAt") // Only needed fields
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(), // Use lean() for better performance
      
      // Cache total count or use estimatedDocumentCount() for better performance
      Post.estimatedDocumentCount()
    ]);

    // Get unique author IDs
    const authorIds = [...new Set(posts.map(post => post.author.toString()))];
    
    // Batch fetch all authors in one query
    const authors = await User.find({ 
      _id: { $in: authorIds } 
    }).select("firstName lastName imageUrl email").lean();
    
    // Create author lookup map
    const authorsMap = new Map(authors.map(author => [author._id.toString(), author]));

    // Format data for frontend using author map
    const formattedPosts = posts
      .filter((post) => post.author && authorsMap.has(post.author.toString()))
      .map((post) => {
        const author = authorsMap.get(post.author.toString());
        
        // Safety check - this should never happen due to filter above
        if (!author) {
          console.warn(`Author not found for post ${post._id}`);
          return null;
        }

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
            ? post.author.toString() === currentUserId.toString()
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
      })
      .filter(Boolean); // Remove any null entries

    const totalPages = Math.ceil(totalCount / limit);

    const queryTime = Date.now() - startTime;
    console.log(`Posts query completed in ${queryTime}ms`);

    const result = {
      posts: formattedPosts,
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts: totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      queryTime, // Include for monitoring
    };

    // Cache the result for 2 minutes (posts don't change very frequently)
    cache.set(cacheKey, result, 2 * 60 * 1000);

    res.json(result);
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

    // Sprawdź czy użytkownik istnieje w naszej bazie - use cache
    let user = await getCachedUser(clerkUserId);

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

    // Invalidate posts cache when new post is created
    const cacheKeys = Array.from({ length: 10 }, (_, i) => `posts:page:${i + 1}:limit:10`);
    cacheKeys.forEach(key => cache.delete(key));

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

    // Emit WebSocket event for new post
    const io = req.app.get('io');
    if (io) {
      io.emit('new_post', formattedPost);
    }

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

    // Znajdź użytkownika w bazie - use cache
    const user = await getCachedUser(clerkUserId);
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

// Usuń post (wymaga uwierzytelnienia i tylko autor może usunąć) - OPTIMIZED
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const clerkUserId = req.userId;

    if (!clerkUserId) {
      return res.status(401).json({ error: "Brak ID użytkownika" });
    }

    // Get cached user ID only (we don't need full user object)
    const userId = await getCachedUserId(clerkUserId);
    if (!userId) {
      return res.status(404).json({ error: "Użytkownik nie znaleziony" });
    }

    // Find and delete in one operation if user is author
    const deletedPost = await Post.findOneAndDelete({
      _id: postId,
      author: userId
    });

    if (!deletedPost) {
      return res.status(404).json({ 
        error: "Post nie znaleziony lub brak uprawnień do usunięcia" 
      });
    }

    // Invalidate relevant caches
    const cacheKeys = Array.from({ length: 10 }, (_, i) => `posts:page:${i + 1}:limit:10`);
    cacheKeys.forEach(key => cache.delete(key));

    // Get app instance to emit WebSocket event
    const io = req.app.get('io');
    if (io) {
      io.emit('post_deleted', { postId, authorId: clerkUserId });
    }

    res.json({ message: "Post został usunięty", postId });
  } catch (error) {
    console.error("Błąd podczas usuwania posta:", error);
    res.status(500).json({ error: "Błąd podczas usuwania posta" });
  }
});

export default router;
