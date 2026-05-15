const express = require("express");
const router = express();
const db = require("../database");
const SECRET = "secret_key_123"
const jwt = require("jsonwebtoken");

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

router.get('/', auth, (req, res) => {
    db.all(`
        SELECT l.*,
        u.login AS sender_name
        FROM letters l
        INNER JOIN letreceivers r ON l.id = r.letter_id
        INNER JOIN users u ON l.created_by = u.id
        WHERE r.user_id = ?
    `, [req.user.id], (err, letters) => {

        if (err) {
            console.log(err);
            return res.status(500).json({ error: err.message });
        }

        res.json(letters);
    });
});

router.post("/", auth, (req, res) => {
    const { title, content, receiverIds } = req.body;
    const created_by = req.user.id;

    if (!title || !receiverIds || !receiverIds.length) {
        return res.status(400).json({ error: "All fields are required" });
    }

    db.run(`BEGIN TRANSACTION`, (err) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: err.message });
        }

        db.run(
            `INSERT INTO letters (title, content, created_by) VALUES (?, ?, ?)`,
            [title, content, created_by],
            function (err) {
                if (err) {
                    db.run(`ROLLBACK`);
                    console.log(err);
                    return res.status(500).json({ error: err.message });
                }

                const letterId = this.lastID;
                let count = 0;
                let hasError = false;

                for (const userId of receiverIds) {
                    db.run(
                        `INSERT INTO letreceivers (letter_id, user_id) VALUES (?, ?)`,
                        [letterId, userId],
                        (err) => {
                            if (err && !hasError) {
                                hasError = true;
                                db.run(`ROLLBACK`);
                                console.error(err);
                                return res.status(500).json({ error: err.message });
                            }

                            count++;

                            if (count === receiverIds.length && !hasError) {
                                db.run(`COMMIT`, (err) => {
                                    if (err) {
                                        console.error(err);
                                        return res.status(500).json({ error: err.message });
                                    }

                                    res.status(201).json({
                                        id: letterId,
                                        message: "created"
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
    db.all(
        `SELECT * FROM users WHERE id != ?`,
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
router.get('/users/:group_name',auth,(req,res)=>{
    const {group_name}=req.params
    db.run(`SELECT * FROM users WHERE group_name=?`, [group_name],(err,rows)=>{
        if (err){
            console.error(err)
            return res.status(500).json({error:err})
        }
        if (!rows){
            console.log("usres arr not found")
            return res.status(500).json({error:"users are not found"})
        }
        res.json(rows)
    })
})



router.get('/sent', auth, (req, res) => {
   
    db.all(`
        SELECT l.*, GROUP_CONCAT(u.login) as receivers
        FROM letters l
        LEFT JOIN letreceivers r ON l.id = r.letter_id
        LEFT JOIN users u ON r.user_id = u.id
        WHERE l.created_by = ?
        GROUP BY l.id
    `, [req.user.id], (err, letters) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: err.message });
        }
        res.json(letters);
    });
});

module.exports = router;