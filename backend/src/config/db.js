//Import Dependencies
const mysql = require("mysql2");

//Connect to Database on MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, 
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true
});

pool.getConnection((err, conn) => {
    if (err) return console.error("Database connection failed:", err);
    console.log("MySQL connected");
    conn.release();
});

module.exports = pool;