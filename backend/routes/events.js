const express = require("express");
const router = express.Router(); // Исправлено: express.Router() вместо express()
const db = require("../database");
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



router.post("/", auth, (req, res) => {
    const { title, content, receiverIds } = req.body;
    const created_by = req.user.id;
    
    if (!title || !receiverIds || !receiverIds.length) {
        return res.status(400).json({ error: "Title and receivers are required" }); // Исправлен статус на 400
    }
    
    db.run(`BEGIN TRANSACTION`, (err) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: err.message });
        }
        
        db.run(`INSERT INTO events (title, content, created_by) VALUES (?, ?, ?)`, 
            [title, content, created_by], 
            function(err) {
                if (err) {
                    db.run(`ROLLBACK`);
                    console.log(err);
                    return res.status(500).json({ error: err.message });
                }
                
                const eventId = this.lastID;
                let completed = 0;
                let hasError = false;
                
                for (const userId of receiverIds) {
                    db.run(`INSERT INTO receivers (event_id, user_id) VALUES (?, ?)`, 
                        [eventId, userId], 
                        (err) => {
                            if (err && !hasError) {
                                hasError = true;
                                db.run(`ROLLBACK`);
                                console.error("Error inserting receiver:", err);
                                return res.status(500).json({ error: err.message });
                            }
                            
                            completed++;
                            
                            if (completed === receiverIds.length && !hasError) {
                                db.run(`COMMIT`, (err) => {
                                    if (err) {
                                        console.error(err);
                                        return res.status(500).json({ error: err });
                                    }
                                    res.status(201).json({
                                        id: eventId,
                                        message: "event created successfully"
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


router.get('/users', auth, (req, res) => {
   
    db.all(`SELECT id, group_name,name,surname FROM users WHERE id != ? ORDER BY login`, 
        [req.user.id], 
        (err, users) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Error getting users" });
            }
            res.json(users);
        }
    );
});

router.get('/', auth, (req, res) => {
    db.all(`
        SELECT 
            e.*,
            u.login AS creator_login
        FROM events e
        INNER JOIN receivers er ON e.id = er.event_id
        INNER JOIN users u ON e.created_by = u.id
        WHERE er.user_id = ?
        ORDER BY e.created_at DESC
    `, [req.user.id], (err, events) => {

        if (err) {
            console.log(err);
            return res.status(500).json({ error: err.message });
        }

        res.json(events);
    });
});

module.exports = router;