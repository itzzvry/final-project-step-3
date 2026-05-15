const express = require("express");
const router = express.Router();
const db = require("../database");

router.post("/", async (req, res) => {
    try {
        const { channel_id, content } = req.body;
        
        if (!channel_id|| !content) {
            return res.status(400).json({ error: "Channel ID, title and content are required" });
        }
        
        db.get("SELECT owner_id FROM channels WHERE id = ?", [channel_id], async (err, channel) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (!channel) {
                return res.status(404).json({ error: "Channel not found" });
            }
            if (channel.owner_id !== req.user.id) {
                return res.status(403).json({ error: "Only channel owner can create posts" });
            }
            
            db.run(`
                INSERT INTO posts (channel_id, author_id, content) 
                VALUES (?, ?, ?)
            `, [channel_id, req.user.id, content], function(err) {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                res.status(201).json({ id: this.lastID, message: "Post created successfully" });
            });
        });
    } catch (err) {
        console.error("Error creating post:", err);
        res.status(500).json({ error: err.message });
    }
});

router.get("/", (req, res) => {
    db.all(`
        SELECT p.*, 
               c.name as channel_name,
               u.login as author_name,
               (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN channels c ON p.channel_id = c.id
        JOIN users u ON p.author_id = u.id
        ORDER BY p.created_at DESC
    `, (err, posts) => {
        if (err) {
            console.error("Error fetching posts:", err);
            return res.status(500).json({ error: err.message });
        }
        res.json(posts);
    });
});


router.get("/channel/:channel_id", (req, res) => {
    db.all(`
        SELECT p.*, u.login as author_name,
               (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.author_id = u.id
        WHERE p.channel_id = ?
        ORDER BY p.created_at DESC
    `, [req.params.channel_id], (err, posts) => {
        if (err) {
            console.error("Error fetching channel posts:", err);
            return res.status(500).json({ error: err.message });
        }
        res.json(posts);
    });
});


router.get("/:id", (req, res) => {
    db.get(`
        SELECT p.*, c.name as channel_name, u.login as author_name
        FROM posts p
        JOIN channels c ON p.channel_id = c.id
        JOIN users u ON p.author_id = u.id
        WHERE p.id = ?
    `, [req.params.id], (err, post) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }
        
        
        db.all(`
            SELECT c.*, u.login as author_name
            FROM comments c
            JOIN users u ON c.author_id = u.id
            WHERE c.post_id = ?
            ORDER BY c.created_at ASC
        `, [req.params.id], (err, comments) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ ...post, comments });
        });
    });
});
router.delete("/:post_id", (req,res)=>{
    const {post_id} = req.params
    db.run(`DELETE FROM posts WHERE id =?`,[post_id], function(err){
        if(err){
            console.log("error deleting post", err)
            res.status(500).json({error:err})
        }
        res.json({
            message:"Post deleted succesfully",
            post_id:parseInt(post_id)
        })
    })
})
//=======Добавление комментария========
router.post("/:id/comments", (req, res) => {
    const { content } = req.body;
    
    if (!content) {
        return res.status(400).json({ error: "Content is required" });
    }
    
   
    db.get("SELECT id FROM posts WHERE id = ?", [req.params.id], (err, post) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }
        
        db.run(`
            INSERT INTO comments (post_id, author_id, content) 
            VALUES (?, ?, ?)
        `, [req.params.id, req.user.id, content], function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: this.lastID, message: "Comment added successfully" });
        });
    });
});


router.get("/:id/comments", (req, res) => {
    db.all(`
        SELECT c.*, u.login as author_name
        FROM comments c
        JOIN users u ON c.author_id = u.id
        WHERE c.post_id = ?
        ORDER BY c.created_at ASC
    `, [req.params.id], (err, comments) => {
        if (err) {
            console.error("Error fetching comments:", err);
            return res.status(500).json({ error: err.message });
        }
        res.json(comments);
    });
});



module.exports = router;