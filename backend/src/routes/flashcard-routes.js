const express = require("express");
const router = express.Router();
const flashcardCtrl = require("../controllers/flashcard-controller");
const authMiddle = require("../middlewares/auth-middleware");
 
// POST /api/flashcards
router.post("/", authMiddle, flashcardCtrl.createFlashcard);
 
// GET /api/flashcards/deck/:deckId
router.get("/deck/:deckId", authMiddle, flashcardCtrl.getFlashcardsByDeck);
 
// GET /api/flashcards/:id
router.get("/:id", authMiddle, flashcardCtrl.getFlashcardById);
 
// PUT /api/flashcards/:id
router.put("/:id", authMiddle, flashcardCtrl.updateFlashcard);
 
// DELETE /api/flashcards/:id
router.delete("/:id", authMiddle, flashcardCtrl.deleteFlashcard);
 
module.exports = router;