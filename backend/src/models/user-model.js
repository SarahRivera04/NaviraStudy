//IMPORT DEPENDENCIES
const db = require("../config/db");

//FIND USER BY EMAIL 
exports.findByEmail = (email, callback) => {
    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], callback);
};

//CHECK IF USER EXISTS
exports.checkEmailExists = (email, callback) => {
    const sql = "SELECT id FROM users WHERE email = ?";
    db.query(sql, [email], callback);
};

//CREATE NEW USER
exports.createUser = (first_name, last_name, username, email, hashedPassword, callback ) => {
    const sql = `
        INSERT INTO users (
        first_name,
        last_name,
        username,
        email,
        password
        )
        VALUES (?, ?, ?, ?, ?)`;
    db.query(sql,[first_name, last_name, username, email, hashedPassword],callback
    );
};

//UPDATES THE USER"S LAST LOG IN 
exports.updateLastLogin = (userId, callback) => {
    const sql = `UPDATE users SET last_login = NOW() WHERE id = ?`;
    db.query(sql, [userId], callback);
};