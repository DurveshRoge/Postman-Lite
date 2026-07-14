const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 4000;
const SECRET_KEY = "mySecretKey123";

// -------------------------
// LOGIN
// -------------------------
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    // Dummy user validation
    if (username !== "admin" || password !== "1234") {
        return res.status(401).json({
            success: false,
            message: "Invalid username or password"
        });
    }

    // Create JWT
    const token = jwt.sign(
        {
            username,
            role: "admin"
        },
        SECRET_KEY,
        {
            expiresIn: "1h"
        }
    );

    res.json({
        success: true,
        token
    });
});

// -------------------------
// JWT Middleware
// -------------------------
function verifyToken(req, res, next) {

    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Bearer Token Required"
        });
    }

    const token = auth.split(" ")[1];

    try {

        const decoded = jwt.verify(token, SECRET_KEY);

        req.user = decoded;

        next();

    } catch (err) {

        return res.status(403).json({
            success: false,
            message: "Invalid or Expired Token"
        });

    }
}

// -------------------------
// Public GET
// -------------------------
app.get("/users", (req, res) => {

    const { page = 1, limit = 10 } = req.query;

    res.json({
        success: true,
        page,
        limit,
        users: [
            {
                id: 1,
                name: "John"
            },
            {
                id: 2,
                name: "Alice"
            }
        ]
    });

});

// -------------------------
// Protected POST
// -------------------------
app.post("/users", verifyToken, (req, res) => {

    res.status(201).json({
        success: true,
        method: "POST",
        loggedInUser: req.user,
        body: req.body
    });

});

// -------------------------
// Protected PUT
// -------------------------
app.put("/users/:id", verifyToken, (req, res) => {

    res.json({
        success: true,
        method: "PUT",
        id: req.params.id,
        user: req.user,
        body: req.body
    });

});

// -------------------------
// Protected PATCH
// -------------------------
app.patch("/users/:id", verifyToken, (req, res) => {

    res.json({
        success: true,
        method: "PATCH",
        id: req.params.id,
        user: req.user,
        body: req.body
    });

});

// -------------------------
// Protected DELETE
// -------------------------
app.delete("/users/:id", verifyToken, (req, res) => {

    res.json({
        success: true,
        method: "DELETE",
        deletedUser: req.params.id,
        user: req.user
    });

});

app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`);
});