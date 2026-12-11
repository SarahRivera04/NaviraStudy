const express = require("express");
const router = express.Router();
const deckCtrl = require("../controllers/deck-controller");
const authMiddle = require("../middlewares/auth-middleware");
 
// POST /api/decks
router.post("/", authMiddle, deckCtrl.createDeck);
 
// GET /api/decks
router.get("/", authMiddle, deckCtrl.getDecks);
 
// GET /api/decks/:id
router.get("/:id", authMiddle, deckCtrl.getDeckById);
 
// PUT /api/decks/:id
router.put("/:id", authMiddle, deckCtrl.updateDeck);
 
// DELETE /api/decks/:id
router.delete("/:id", authMiddle, deckCtrl.deleteDeck);
 
module.exports = router;