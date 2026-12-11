//IMPORT DEPENDENCIES 
const db = require("../config/db");

//CREATE FLASHCARD
exports.createFlashcard = (data, callback) => {
    const sql = `INSERT INTO flashcards (prompt, answer, deck_id)
    VALUES (?, ?, ?)`;

    db.query(sql, data, callback);
};

//GET FLASHCARDS BY DECK
exports.getFlashcardsByDeck = (deckId, userId, callback) => {
    const sql = `SELECT f.* FROM flashcards f
    JOIN flashcard_decks d ON f.deck_id = d.id
    WHERE f.deck_id = ? AND d.user_id = ?
    ORDER BY f.created_at DESC`;

    db.query(sql, [deckId, userId], callback);
};

//GET SINGLE FLASHCARD
exports.getFlashcardById = (flashcardId, userId, callback) => {
    const sql = `SELECT f.* FROM flashcards f
    JOIN flashcard_decks d ON f.deck_id = d.id
    WHERE f.id = ? AND d.user_id = ?`;

    db.query(sql, [flashcardId, userId], callback);
};

//UPDATE FLASHCARD 
exports.updateFlashcard = (data, callback) => {
    const sql = `UPDATE flashcards f
    JOIN flashcard_decks d ON f.deck_id = d.id
    SET f.prompt = COALESCE(?, f.prompt), f.answer = COALESCE(?, f.answer)
    WHERE f.id = ? AND d.user_id = ?`;

    db.query(sql, data, callback);
};

//DELETE FLASHCARD
exports.deleteFlashcard = (
    flashcardId,
    userId,
    callback
) => {

    const sql = `
        DELETE f
        FROM flashcards f
        JOIN flashcard_decks d
            ON f.deck_id = d.id
        WHERE f.id = ?
        AND d.user_id = ?
    `;

    db.query(
        sql,
        [flashcardId, userId],
        callback
    );

};