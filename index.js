const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const cors = require('cors')
const db = require('./database')
const app = express()

app.use(cors())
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
    const { login, password, role } = req.body; 
    
    if (!login || !password) {
        return res.status(400).json({ error: "password and login are required" });
    }
    
    const hashed = bcrypt.hashSync(password, 10);
    
    db.run(`
        INSERT INTO users(login, password, role) VALUES (?, ?, ?)
    `, [login, hashed, role || 'user'], function(err) {  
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

//===Для профиля
app.get('/me', auth, (req, res) => {
    db.get(`
        SELECT id, login, role, created_at 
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

app.get("/allchannels", (req, res) => {
    console.log("GET /allchannels - fetching all channels");
    
    db.all(`
        SELECT 
            c.id,
            c.name,
            c.description,
            c.owner_id,
            c.created_at,
            u.login as owner_name,
            (SELECT COUNT(*) FROM posts WHERE channel_id = c.id) as posts_count
        FROM channels c
        JOIN users u ON c.owner_id = u.id
        ORDER BY c.created_at DESC
    `, (err, channels) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: err.message });
        }
        
        console.log(`Found ${channels.length} channels`);
        res.json(channels);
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


const eventsRouter = require('./routes/events');
    app.use('/api/events', eventsRouter);
    console.log('✅ Events router connected');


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