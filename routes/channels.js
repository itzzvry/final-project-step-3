const express = require("express")
const router = express.Router()
const db = require("../database")
router.post("/channels", async (req, res) => {
    try {
        const { name, description } = req.body;
        
        if (!name) {
            return res.status(400).json({ error: "Channel name is required" });
        }
        
        const result = db.run(`
            INSERT INTO channels (name, description, owner_id) 
            VALUES (?, ?, ?)
        `, [name, description, req.user.id]);
        
        res.status(201).json({ id: result.id, message: "Channel created successfully" });
    } catch (err) {
        if (err.message.includes("UNIQUE")) {
            return res.status(400).json({ error: "Channel with this name already exists" });
        }
        console.error("Error creating channel:", err);
        res.status(500).json({ error: err.message });
    }
});


module.exports = router;