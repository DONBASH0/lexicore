const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");

// ✅ Create a new post
router.post("/", authMiddleware, async (req, res) => {
    try {
        const post = await Post.create({
            user: req.user.id,
            content: req.body.content
        });

        const populatedPost = await Post.findById(post._id)
            .populate("user", "username");

        // Emit real-time event
        const io = req.app.get("io");
        io.emit("newPost", populatedPost);

        res.json(populatedPost);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
// ✅ Get posts with pagination
router.get("/", async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;

        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate("user", "username");

        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: "Error fetching posts", error });
    }
});

// ---------------- LIKE / UNLIKE POST ----------------
router.put("/like/:id", authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        const userId = req.user.id;

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        const alreadyLiked = post.likes.includes(userId);

        if (alreadyLiked) {
            post.likes = post.likes.filter(id => id.toString() !== userId);
        } else {
            post.likes.push(userId);
        }

        await post.save();

        res.json({
            likes: post.likes.length,
            liked: !alreadyLiked
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// ---------------- COMMENT ----------------
router.post("/comment/:id", authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        post.comments.push({
            user: req.user.id,
            text: req.body.text
        });

        await post.save();

        const updatedPost = await Post.findById(req.params.id)
            .populate("comments.user", "username");

        res.json(updatedPost);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
const io = req.app.get("io");
io.emit("postLiked", {
    postId: post._id,
    likes: post.likes.length
});

});