// IMPORT DEPENDENCIES 
const flashcardService = require("../services/flashcard-service");

// CREATE FLASHCARD
exports.createFlashcard = (req, res) => {
    flashcardService.createFlashcard(req.body, (err, result) => {
        if (err) {
            return res.status(err.status || 500).json ({
                message: err.message
            });
        }

        return res.status(201).json ({
            message: "Flashcard created successfully",
            flashcardId: result.insertId
        });
    });
};

// GET FLASHCARD BY DECK
exports.getFlashcardsByDeck = (req, res) => {
    const deckId = req.params.deckId;
    const userId = req.user.id;

    flashcardService.getFlashcardsByDeck(deckId, userId, (err, result) => {
        if (err) {
            return res.status(err.status || 500).json({
                message: err.message || "Error fetching flashcards"
            });
        }

        return res.json(result);
    });
};

// GET FLASHCARD BY ID
exports.getFlashcardById = (req, res) => {
    const flashcardId = req.params.id;
    const userId = req.user.id;

    flashcardService.getFlashcardById(flashcardId, userId, (err, flashcard) => {
        if (err) {
            return res.status(err.status || 500).json ({
                message: err.message || "Error fetching flashcard"
            });
        }

        return res.json(flashcard);
    });
};

// UPDATE  FLASHCARD
exports.updateFlashcard = (req, res) => {
    const flashcardId = req.params.id;
    const userId = req.user.id;

    flashcardService.updateFlashcard(flashcardId, userId, req.body, (err, result) => {
        if (err) {
            return res.status(err.status || 500).json ({
                message: err.message || "Error updating flashcard"
            });
        }

        return res.json(result);
    });
};

// DELETE FLASHCARD
exports.deleteFlashcard = (
    req,
    res
) => {

    const flashcardId =
        req.params.id;

    const userId =
        req.user.id;

    flashcardService.deleteFlashcard(
        flashcardId,
        userId,
        (err, result) => {

            if (err) {

                return res.status(
                    err.status || 500
                ).json({
                    message:
                        err.message
                });

            }

            res.json(result);

        }
    );

};