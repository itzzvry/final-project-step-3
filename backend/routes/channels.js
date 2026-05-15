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
router.delete("/channels/:channel_id", async (req, res) => {
    const { channel_id } = req.params;
    
    if (!channel_id) {
        return res.status(400).json({ error: "Channel ID is required" });
    }
    
    db.get(
        "SELECT owner_id, name FROM channels WHERE id = ?", 
        [channel_id], 
        (err, channel) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ error: err.message });
            }
            
            if (!channel) {
                return res.status(404).json({ error: "Channel not found" });
            }
            
            if (channel.owner_id !== req.user.id) {
                return res.status(403).json({ 
                    error: "Access denied. Only the channel owner can delete this channel" 
                });
            }
            db.run(
                "DELETE FROM channels WHERE id = ?", 
                [channel_id], 
                function(err) {
                    if (err) {
                        console.error("Error deleting channel:", err);
                        return res.status(500).json({ error: err.message });
                    }

                    if (this.changes === 0) {
                        return res.status(404).json({ error: "Channel not found" });
                    }
                    
                    res.json({ 
                        success: true,
                        message: `Channel "${channel.name}" has been deleted successfully`,
                        channel_id: parseInt(channel_id)
                    });
                }
            );
        }
    );
});

module.exports = router;