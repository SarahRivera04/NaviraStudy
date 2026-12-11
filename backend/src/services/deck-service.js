//IMPORT DEPENDENCIES 
const deckModel = require("../models/deck-model");

//CREATE DECK 
exports.createDeck = (data, userId, callback) => {
    if(!data.deck_name || !data.deck_name.trim()) {
        return callback({
            status: 400,
            message: "Deck name is required"
        });
    }

    const deckData = [
        data.deck_name.trim(), 
        data.description || null,
        data.course || null, 
        data.category || null, 
        userId
    ];

    deckModel.createDeck(deckData, callback);
};

//GET USER DECKS 
exports.getDecks = (userId, callback) => {
    deckModel.getDecks(userId, callback);
};

//GET DECK BY ID 
exports.getDeckById = (deckId, userId, callback) => {
    if(!deckId) {
        return callback({
            status: 400,
            message: "Deck ID is required"
        });
    }

    deckModel.getDeckById(deckId, userId, (err, result) => {
        if (err) {
            return callback(err);
        }
        if (result.length === 0) {
            return callback({
                status: 404,
                message: "Deck not found"
            });
        }

        callback(null, result[0]);
    });
};

//UPDATE DECK 
exports.updateDeck = (deckId, userId, data, callback) => {
    const {deck_name, description, course, category} = data;

    if(!deck_name && !description && !course && !category) {
        return callback({
            status: 400,
            message: "At least one field must be provided to update"
        });
    }

    if(deck_name && !deck_name.trim()) {
        return callback({
            status: 400,
            message: "Deck name cannot be empty"
        });
    }

    const deckData = [
        deck_name ? deck_name.trim() : null,
        description || null,
        course || null,
        category || null,
        deckId,
        userId
    ];

    deckModel.updateDeck(deckData, (err, result) => {
        if (err) {
            return callback(err);
        }
        if (result.affectedRows === 0) {
            return callback ({
                status:404,
                message: "Deck not found"
            });
        }

        callback(null, {
            message: "Deck updated successfully"
        });
    });
};

//DELETE DECK 
exports.deleteDeck = (deckId, userId, callback) => {

    if (!deckId) {

        return callback({
            status: 400,
            message: "Deck ID is required"
        });

    }

    deckModel.deleteDeck(
        deckId,
        userId,
        (err, result) => {

            if (err) {
                return callback(err);
            }

            if (result.affectedRows === 0) {

                return callback({
                    status: 404,
                    message: "Deck not found"
                });

            }

            callback(null, {
                message: "Deck deleted successfully"
            });

        }
    );

};