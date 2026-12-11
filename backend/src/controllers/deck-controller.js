// IMPORT DEPENDENCIES 
const deckService = require("../services/deck-service");

// CREATE DECK
exports.createDeck = (req, res) => {
    const userId = req.user.id;

    deckService.createDeck(req.body, userId, (err, result) => {
        if (err) {
            return res.status(err.status || 500).json ({
                message: err.message
            });
        }

        return res.status(201).json ({
            message: "Deck created successfully",
            deckId: result.insertId
        });
    });
};

// GET DECKS
exports.getDecks = (req, res) => {
    const userId = req.user.id;

    deckService.getDecks(userId, (err, result) => {
        if (err) {
            return res.status(err.status || 500).json ({
                message: err.message || "Error fetching decks"
            });
        }

        return res.json(result);
    });
};

// GET DECK BY ID
exports.getDeckById = (req, res) => {
    const deckId = req.params.id;
    const userId = req.user.id;

    deckService.getDeckById(deckId, userId, (err, deck) => {
        if (err) {
            return res.status(err.status || 500).json ({
                message: err.message || "Error fetching deck"
            });
        }

        return res.json(deck); 
    });
};

// UPDATE DECK
exports.updateDeck = (req, res) => {
    const deckId = req.params.id;
    const userId = req.user.id;

    deckService.updateDeck(deckId, userId, req.body, (err, result) => {
        if (err) {
            return res.status (err.status || 500).json ({
                message: err.message || "Error updating deck"
            });
        }

        return res.json(result);
    });
};

// DELETE DECK
exports.deleteDeck = (req, res) => {
    const deckId = req.params.id;
    const userId = req.user.id;

    deckService.deleteDeck(deckId, userId, (err, result) => {
        if (err) {

            console.error("DELETE DECK ERROR:", err);

            return res.status(err.status || 500).json({
                message:
                    err.message ||
                    "Error deleting deck"
            });

        }

        return res.json(result);
    });
};