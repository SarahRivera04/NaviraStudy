//LOAD ENVIRONMENT VARIABLES
require("dotenv").config();

//IMPORT DEPENDENCIES< ROUTES AND MIDDLEWARE
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth-routes");
const taskRoutes = require("./routes/task-routes");
const errMiddle = require("./middlewares/err-middleware");
const aiRoutes = require("./routes/ai-routes");
const deckRoutes = require("./routes/deck-routes");
const flashcardRoutes = require("./routes/flashcard-routes");
const profileRoutes = require("./routes/profile-routes");
const friendRoutes = require("./routes/friend-routes");
const path = require("path");

//INITIALIZE APP
const app = express();

//GLOBAL MIDDLEWARE 
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});
console.log(
    "Serving uploads from:",
    path.resolve(
        __dirname,
        "../../frontend/uploads"
    )
);
app.use(
    "/uploads",
    express.static(
        path.resolve(
            __dirname,
            "../../frontend/uploads"
        )
    )
);

app.use(
 express.static(
  path.resolve(__dirname, "../../frontend/src")
 )
);

app.get("/", (req, res) => {
 res.sendFile(
  path.resolve(__dirname, "../../frontend/src/authentication/login.html")
 );
});

//TEST ROUTE - check health 
app.get("/api/health", (req, res) => {
    res.json({status: "ok"});
});

//ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/decks", deckRoutes);
app.use("/api/flashcards", flashcardRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/friends", friendRoutes);
console.log("Friend routes registered");

//GLOBAL ERROR HANDLER
app.use(errMiddle);

//START SERVER 
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
