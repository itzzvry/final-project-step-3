const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const cors = require('cors')
const db = require('./database')
const app = express()

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));


app.use(express.json())

const SECRET = "secret_key_123"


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

//====Регистрация======
app.post("/register", (req, res) => {
    console.log(req.body);
    const { login, password, role, group_name,name,surname } = req.body; 
    
    if (!login || !password) {
        return res.status(400).json({ error: "password and login are required" });
    }
    
    const hashed = bcrypt.hashSync(password, 10);
    
    db.run(`
        INSERT INTO users(login, password, role, group_name,name,surname) VALUES (?, ?, ?,?,?,?)
    `, [login, hashed, role || 'user', group_name,name,surname], function(err) {  
        if (err) {
            if (err.message.includes('UNIQUE')) {
                console.log("there is a user with the same login");
                return res.status(400).json({ error: "there is a user with the same login" });
            } else {
                return res.status(400).json({ error: err.message });
            }
        }
        res.json({ id: this.lastID }); 
    });
});

//=====Вход======
app.post('/login', (req, res) => {  
    const { login, password } = req.body; 
    db.get(`SELECT * FROM users WHERE login = ?`, [login], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            return res.status(404).json({ error: "user is not found" });
        }
        if (!bcrypt.compareSync(password, user.password)) {
            return res.status(400).json({ error: "password is wrong" });
        }
        
        const token = jwt.sign(
            { id: user.id, role: user.role },
            SECRET,
            { expiresIn: "3h" }
        );
        res.json({ token, user: {id: user.id, login: user.login, role: user.role} }); 
    });
});
app.get("/users/:id", auth, (req, res) => {
    const user_id = req.params.id;

    const userQuery = `SELECT * FROM users WHERE id = ?`;
    const channelsQuery = `SELECT * FROM channels WHERE owner_id = ?`;

    db.get(userQuery, [user_id], (err, user) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: err.message });
        }

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        db.all(channelsQuery, [user_id], (err, channels) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err.message });
            }

            res.json({
                ...user,
                channels_admin: channels
            });
        });
    });
});


app.get('/user', auth, (req, res) => {
    db.get(`SELECT * FROM users WHERE id = ?`, [req.user.id], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            return res.status(404).json({ error: "user not found" });
        }
        res.json(user);
    });
});

app.get('/me', auth, (req, res) => {
    db.get(`
        SELECT id, login, role, created_at, group_name,name,surname
        FROM users 
        WHERE id = ?
    `, [req.user.id], (err, user) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json(user);
    });
});


app.get('/me/channels', auth, (req, res) => {
    db.all(`
        SELECT * FROM channels 
        WHERE owner_id = ?
        ORDER BY created_at DESC
    `, [req.user.id], (err, channels) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(channels);
    });
});

app.post("/channels", auth, (req, res) => {
    console.log("=== CREATE CHANNEL REQUEST ===");
    console.log("req.user:", req.user);
    
    if (!req.user) {
        return res.status(401).json({ error: "Authentication failed: no user data" });
    }
    
    if (!req.user.id) {
        console.error("req.user.id is undefined!");
        console.error("req.user content:", req.user);
        return res.status(401).json({ error: "Authentication failed: no user ID" });
    }
    
    const { name, description } = req.body;
    console.log("Channel data:", { name, description });
    
    if (!name || name.trim() === "") {
        return res.status(400).json({ error: "Channel name is required" });
    }
    
    if (!description || description.trim() === "") {
        return res.status(400).json({ error: "Channel description is required" });
    }
    
    db.run(`
        INSERT INTO channels (name, description, owner_id) 
        VALUES (?, ?, ?)
    `, [name.trim(), description.trim(), req.user.id], function(err) {
        if (err) {
            console.error("Database error:", err.message);
            
            if (err.message.includes("UNIQUE")) {
                return res.status(400).json({ error: "Channel with this name already exists" });
            }
            
            return res.status(500).json({ error: "Database error: " + err.message });
        }
        
        console.log("Channel created successfully with ID:", this.lastID);
        res.status(201).json({ 
            id: this.lastID, 
            message: "Channel created successfully" 
        });
    });
});

app.delete("/channels/:channel_id", auth, (req, res) => {
    const { channel_id } = req.params;
    
    console.log(`DELETE request for channel ${channel_id} from user ${req.user.id}`);

    db.get(
        `SELECT owner_id, name FROM channels WHERE id = ?`,
        [channel_id],
        (err, channel) => {
            if (err) {
                console.error("Database error:", err);
                return res.status(500).json({ error: err.message });
            }
            
            if (!channel) {
                return res.status(404).json({ error: "Channel not found" });
            }
            db.run(
                `DELETE FROM channels WHERE id = ?`,
                [channel_id],
                function(err) {
                    if (err) {
                        console.error("Error deleting channel:", err);
                        return res.status(500).json({ error: err.message });
                    }
                    
                    console.log(`Channel ${channel_id} (${channel.name}) deleted by user ${req.user.id}`);
                    
                    res.json({ 
                        message: `Channel "${channel.name}" has been deleted successfully`,
                        channel_id: parseInt(channel_id)
                    });
                }
            );
        }
    );
});
app.get('/channels/:channel_name', auth, (req, res) => {
    const { channel_name } = req.params;

    db.get(
        `SELECT channels.*, users.login AS owner_name 
         FROM channels 
         JOIN users ON users.id = channels.owner_id
         WHERE channels.name = ?`,
        [channel_name],
        (err, channel) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "DB error" });
            }
            if (!channel) {
                return res.status(404).json({ error: "Channel not found" });
            }
            res.json(channel);
        }
    );
});


app.put("/users/:user_id", auth, (req, res) => {
    const { user_id } = req.params;
    const { name, surname, group_name } = req.body;

    db.get(`SELECT * FROM users WHERE id = ?`, [user_id], (err, oldUser) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!oldUser) return res.status(404).json({ error: "User not found" });
        const newName = name || oldUser.name;
        const newSurname = surname || oldUser.surname;
        const newGroup = group_name || oldUser.group_name;

        db.run(
            `UPDATE users SET name=?, surname=?, group_name=? WHERE id=?`,
            [newName, newSurname, newGroup, user_id],
            function (err) {
                if (err) return res.status(500).json({ error: err.message });

               
                db.get(`SELECT * FROM users WHERE id=?`, [user_id], (err, updatedUser) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ message: "updated", user: updatedUser });
                });
            }
        );
    });
});

const eventsRouter = require('./routes/events');
    app.use('/api/events', eventsRouter);
    console.log('✅ Events router connected');
const lettersRouter = require('./routes/letters');
app.use('/api/letters', lettersRouter )
console.log("letters connected")

app.use("/channels", auth, require("./routes/channels"));
app.use("/posts", auth, require("./routes/posts"));


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
    console.log(`📝 Available routes:`);
    console.log(`   POST   /register`);
    console.log(`   POST   /login`);
    console.log(`   GET    /me`);
    console.log(`   GET    /user`);
    console.log(`   GET    /allchannels`);
    console.log(`   GET    /me/channels`);
    console.log(`   POST   /channels`);
    console.log(`   GET    /api/events`);
    console.log(`   POST   /api/events`);
    console.log(`   GET    /api/events/users`);
});
module.exports=app