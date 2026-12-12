//Import Dependencies
const mysql = require("mysql2");

//Connect to Database on MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, 
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
    allowPublicKeyRetrieval: ["localhost", "127.0.0.1"].includes(process.env.DB_HOST),
    waitForConnections: true,
    connectionLimit: 10,
});

//Test Database Connection
pool.getConnection((err, conn) => {
    if (err) return console.error("Database connection failed:", err);
    console.log("MySQL connected");
    conn.release();
});

//Export Database Connecttion Pool
module.exports = pool;