const express = require("express")

const router = express()
const db = require("../database")
const SECRET = "secret_key_123";
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: "No authorization header" });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ error: "No token provided" });
    }
    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.error("Token verification failed:", error);
        return res.status(401).json({ error: "Invalid token" });
    }
}
router.get("/", auth,(req,res)=>{
    db.all(`SELECT e.* 
FROM events e
INNER JOIN receivers r ON e.id = r.event_id
WHERE r.user_id = ?`, [req.user.id], (err,news)=>{
    if (err){
        console.log(err)
        res.status(500).json({error:err.message})
    }
    return res.json(news)
})
})

router.post("/", auth, (req, res) => {  
    const { title, content, receiverIds } = req.body;
    
    // Добавьте проверку req.user
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "User not authenticated" });
    }
    
    const created_by = req.user.id;
    
    if (!title || !receiverIds || !receiverIds.length) {
        return res.status(400).json({ 
            error: "Title and at least one receiver are required" 
        });
    }
    
    db.run("BEGIN TRANSACTION", (err) => {  
        if (err) {
            console.error("BEGIN TRANSACTION error:", err);
            return res.status(500).json({ error: err.message });
        }
        
        db.run(
            `INSERT INTO events (title, content, created_by) 
             VALUES (?, ?, ?)`,
            [title, content, created_by],
            function(err) {
                if (err) {
                    db.run("ROLLBACK");
                    console.error("INSERT error:", err);
                    return res.status(500).json({ error: err.message });
                }
                
                const eventId = this.lastID;
                let inserted = 0;
                let hasError = false;
                
                if (!receiverIds.length) {
                    db.run("ROLLBACK");
                    return res.status(400).json({ error: "No receivers specified" });
                }
                
                for (const userId of receiverIds) {
                    db.run(
                        `INSERT INTO receivers (event_id, user_id) 
                         VALUES (?, ?)`,
                        [eventId, userId],
                        (err) => {
                            if (err) {
                                if (!hasError) {
                                    hasError = true;
                                    db.run("ROLLBACK");
                                    console.error("INSERT receiver error:", err);
                                    return res.status(500).json({ error: err.message });
                                }
                            }
                            
                            inserted++;
                            
                            if (inserted === receiverIds.length && !hasError) {
                                db.run("COMMIT", (err) => {
                                    if (err) {
                                        console.error("COMMIT error:", err);
                                        return res.status(500).json({ error: err.message });
                                    }
                                    res.status(201).json({ 
                                        id: eventId,
                                        message: "Event created successfully" 
                                    });
                                });
                            }
                        }
                    );
                }
            }
        );
    });
});
router.get("/test", (req, res) => {
    res.json({ message: "Events router works!" });
});
router.get('/users',auth, (req,res)=>{
    
    db.all(`SELECT * FROM users WHERE id != ? ORDER BY login`, [req.user.id], (err,users)=>{
            if (err){
                console.log(err)
                res.status(500).json({error:err.message})
            }
            res.json(users)
    })
})
module.exports = router