//IMPORT DEPENDENCIES
const express = require("express");
const router = express.Router();
const aiCtrl = require("../controllers/ai-controller");
const authMiddleware = require("../middlewares/auth-middleware");

//CHAT ROUTE (logged-in users only, so strangers can't use up your Gemini quota)
router.post("/chat", authMiddleware, aiCtrl.chat);

//EXPLAIN IT: grade a student's explanation
router.post("/evaluate", authMiddleware, aiCtrl.evaluate);

module.exports = router;
