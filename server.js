console.log("SERVER STARTED");

const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

const db = new sqlite3.Database("database.db");

// ================= USERS =================

db.run(`
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    email TEXT UNIQUE,
    password TEXT
)
`);

// ================= POSTS =================

db.run(`
CREATE TABLE IF NOT EXISTS posts(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);

// ================= LIKES =================

db.run(`
CREATE TABLE IF NOT EXISTS likes(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER
)
`);

// ================= COMMENTS =================

db.run(`
CREATE TABLE IF NOT EXISTS comments(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER,
    username TEXT,
    comment TEXT
)
`);

// ================= FOLLOWS =================

db.run(`
CREATE TABLE IF NOT EXISTS follows(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    follower TEXT,
    following TEXT
)
`);

// ================= PAGES =================

app.get("/", (req,res)=>{
    res.redirect("/login");
});

app.get("/register",(req,res)=>{
    res.sendFile(path.join(__dirname,"views","register.html"));
});

app.get("/login",(req,res)=>{
    res.sendFile(path.join(__dirname,"views","login.html"));
});

app.get("/home",(req,res)=>{
    res.sendFile(path.join(__dirname,"views","home.html"));
});

app.get("/profile",(req,res)=>{
    res.sendFile(path.join(__dirname,"views","profile.html"));
});

// ================= REGISTER =================

app.post("/register",(req,res)=>{

    const { username,email,password } = req.body;

    db.get(
        "SELECT * FROM users WHERE email=?",
        [email],
        (err,row)=>{

            if(row){
                res.send("Email already exists");
            }
            else{

                db.run(
                    "INSERT INTO users(username,email,password) VALUES(?,?,?)",
                    [username,email,password],
                    (err)=>{

                        if(err){
                            res.send("Error");
                        }
                        else{
                            res.send("Registration Successful");
                        }

                    }
                );

            }

        }
    );

});

// ================= LOGIN =================

app.post("/login",(req,res)=>{

    const { email,password } = req.body;

    db.get(
        "SELECT * FROM users WHERE email=? AND password=?",
        [email,password],
        (err,row)=>{

            if(err){
                res.json({status:"error"});
            }
            else if(row){

                res.json({
                    status:"success",
                    username:row.username,
                    email:row.email
                });

            }
            else{
                res.json({status:"invalid"});
            }

        }
    );

});

// ================= USER INFO =================

app.get("/user/:email",(req,res)=>{

    const email=req.params.email;

    db.get(
        "SELECT username,email FROM users WHERE email=?",
        [email],
        (err,row)=>{

            if(err){
                res.json({});
            }
            else{
                res.json(row);
            }

        }
    );

});

// ================= CREATE POST =================

app.post("/create-post",(req,res)=>{

    const { username,content } = req.body;

    db.run(
        "INSERT INTO posts(username,content) VALUES(?,?)",
        [username,content],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Post Created Successfully");
            }

        }
    );

});

// ================= GET POSTS =================

app.get("/posts",(req,res)=>{

    db.all(
        "SELECT * FROM posts ORDER BY id DESC",
        [],
        (err,rows)=>{

            if(err){
                res.json([]);
            }
            else{
                res.json(rows);
            }

        }
    );

});

// ================= USER POSTS =================

app.get("/user-posts/:username",(req,res)=>{

    const username=req.params.username;

    db.all(
        "SELECT * FROM posts WHERE username=? ORDER BY id DESC",
        [username],
        (err,rows)=>{

            if(err){
                res.json([]);
            }
            else{
                res.json(rows);
            }

        }
    );

});

// ================= LIKE =================

app.post("/like/:id",(req,res)=>{

    const postId=req.params.id;

    db.run(
        "INSERT INTO likes(postId) VALUES(?)",
        [postId],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Liked");
            }

        }
    );

});

// ================= LIKE COUNT =================

app.get("/likes/:id",(req,res)=>{

    const postId=req.params.id;

    db.get(
        "SELECT COUNT(*) AS total FROM likes WHERE postId=?",
        [postId],
        (err,row)=>{

            res.json(row);

        }
    );

});

// ================= COMMENT =================

app.post("/comment/:id",(req,res)=>{

    const postId=req.params.id;
    const { username,comment } = req.body;

    db.run(
        "INSERT INTO comments(postId,username,comment) VALUES(?,?,?)",
        [postId,username,comment],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Comment Added");
            }

        }
    );

});

// ================= GET COMMENTS =================

app.get("/comments/:id",(req,res)=>{

    const postId=req.params.id;

    db.all(
        "SELECT * FROM comments WHERE postId=?",
        [postId],
        (err,rows)=>{

            if(err){
                res.json([]);
            }
            else{
                res.json(rows);
            }

        }
    );

});

// ================= FOLLOW =================

app.post("/follow",(req,res)=>{

    const { follower,following } = req.body;

    db.run(
        "INSERT INTO follows(follower,following) VALUES(?,?)",
        [follower,following],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Followed");
            }

        }
    );

});

// ================= UNFOLLOW =================

app.post("/unfollow",(req,res)=>{

    const { follower,following } = req.body;

    db.run(
        "DELETE FROM follows WHERE follower=? AND following=?",
        [follower,following],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Unfollowed");
            }

        }
    );

});

// ================= EDIT POST =================

app.put("/edit-post/:id",(req,res)=>{

    const postId=req.params.id;
    const { content }=req.body;

    db.run(
        "UPDATE posts SET content=? WHERE id=?",
        [content,postId],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Post Updated");
            }

        }
    );

});

// ================= DELETE POST =================

app.delete("/delete-post/:id",(req,res)=>{

    const postId=req.params.id;

    db.run(
        "DELETE FROM posts WHERE id=?",
        [postId],
        (err)=>{

            if(err){
                res.send("Error");
            }
            else{
                res.send("Post Deleted");
            }

        }
    );

});

// ================= SERVER =================
app.get("/search/:username",(req,res)=>{

const username=req.params.username;

db.all(
"SELECT username,email FROM users WHERE username LIKE ?",
[`%${username}%`],
(err,rows)=>{
res.json(rows);
});

});
app.get("/followers/:username",(req,res)=>{

db.get(
"SELECT COUNT(*) AS total FROM follows WHERE following=?",
[req.params.username],
(err,row)=>{
res.json(row);
});

});
app.get("/following/:username",(req,res)=>{

db.get(
"SELECT COUNT(*) AS total FROM follows WHERE follower=?",
[req.params.username],
(err,row)=>{
res.json(row);
});

});
app.listen(3000,()=>{
    console.log("Server running on port 3000");
});