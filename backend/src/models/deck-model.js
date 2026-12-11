//IMPORT DEPENDENCIES 
const db = require("../config/db"); 

//CREATE DECK 
exports.createDeck = (data, callback) => {
    const sql = `INSERT INTO flashcard_decks 
    (deck_name, description, course, category, user_id) VALUES (?, ?, ?, ?, ?)`;

    db.query(sql, data, callback);
};

//GET USER DECKS 
exports.getDecks = (userId, callback) => {
    const sql = `SELECT * FROM flashcard_decks 
    WHERE user_id = ?
    ORDER BY created_at DESC`;

    db.query(sql, [userId], callback);
};

//GET SINGLE DECK 
exports.getDeckById = (deckId, userId, callback) => {
    const sql = `SELECT * FROM flashcard_decks
    WHERE id = ? AND user_id = ?`;

    db.query(sql, [deckId, userId], callback);
};

//UPDATE DECK
exports.updateDeck = (data, callback) => {
    const sql = `UPDATE flashcard_decks
    SET deck_name = COALESCE(?, deck_name), description = COALESCE(?, description), course = COALESCE(?, course), category = COALESCE(?, category)
    WHERE id = ? AND user_id = ?`;

    db.query(sql, data, callback);
};

//DELETE DECK
exports.deleteDeck = (
    deckId,
    userId,
    callback
) => {

    db.query(

        `
        DELETE fp
        FROM flashcard_progress fp
        INNER JOIN flashcards f
            ON fp.flashcard_id = f.id
        WHERE f.deck_id = ?
        `,
        [deckId],

        err => {

            if (err)
                return callback(err);

            db.query(

                `
                DELETE FROM flashcards
                WHERE deck_id = ?
                `,
                [deckId],

                err => {

                    if (err)
                        return callback(err);

                    db.query(

                        `
                        DELETE FROM flashcard_decks
                        WHERE id = ?
                        AND user_id = ?
                        `,
                        [deckId, userId],

                        callback

                    );

                }

            );

        }

    );

};