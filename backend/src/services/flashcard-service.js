//IMPORT DEPENDENCIES 
const flashcardModel = require("../models/flashcard-model");

//CREATE FLASHCARD
exports.createFlashcard = (data, callback) => {
    if(!data.prompt || !data.prompt.trim() || !data.answer || !data.answer.trim()) {
        return callback({
            status: 400,
            message: "Prompt and answer are required"
        });
    }
    if(!data.deck_id) {
        return callback ({
            status: 400,
            message: "Deck ID is required"
        });
    }

    const flashcardData = [
        data.prompt.trim(),
        data.answer.trim(),
        data.deck_id
    ];

    flashcardModel.createFlashcard(flashcardData, callback);
};

//GET FLASHCARDS BY DECK 
exports.getFlashcardsByDeck = (deckId, userId, callback) => {
    if(!deckId) {
        return callback ({
            status: 400,
            message: "Deck ID is required"
        });
    }

    flashcardModel.getFlashcardsByDeck(deckId, userId, callback);
};

//GET FLASHCARDS BY ID 
exports.getFlashcardById = (flashcardId, userId, callback) => {
    if(!flashcardId) {
        return callback({
            status: 400,
            message: "Flashcard ID is required"
        });
    }

    flashcardModel.getFlashcardById(flashcardId, userId, callback);
};

//UPDATE FLASHCARDS 
exports.updateFlashcard = (flashcardId, userId, data, callback) => {
    if(!flashcardId) {
        return callback({
            status: 400,
            message: "Flashcard ID is required"
        });
    }

    if (!data.prompt && !data.answer) {
        return callback({
            status: 400,
            message: "At least one field is required"
        });
    }

    if (data.prompt && !data.prompt.trim()) {
        return callback ({
            status: 400,
            message: "Prompt cannot be empty"
        });
    }

    if(data.answer && !data.answer.trim()) {
        return callback ({
            status: 400,
            message: "Answer cannot be empty"
        });
    }

    const flashcardData = [
        data.prompt ? data.prompt.trim() : null,
        data.answer ? data.answer.trim() : null,
        flashcardId,
        userId
    ];

    flashcardModel.updateFlashcard(flashcardData, (err, result) => {
        if(err) {
            return callback(err);
        }

        if(result.affectedRows === 0) {
            return callback ({
                status: 404,
                message: "Flashcard not found"
            });
        }

        callback(null, {
            message: "Flashcard updated successfully"
        });
    });
};

// DELETE FLASHCARD
exports.deleteFlashcard = (
    flashcardId,
    userId,
    callback
) => {

    if (!flashcardId) {

        return callback({
            status: 400,
            message:
                "Flashcard ID is required"
        });

    }

    flashcardModel.deleteFlashcard(
        flashcardId,
        userId,
        (err, result) => {

            if (err) {
                return callback(err);
            }

            if (
                result.affectedRows === 0
            ) {

                return callback({
                    status: 404,
                    message:
                        "Flashcard not found"
                });

            }

            callback(null, {
                message:
                    "Flashcard deleted successfully"
            });

        }
    );

};