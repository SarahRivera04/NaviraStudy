//IMPORT DEPENDENCIES 
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user-model");

//USER REGISTRATION SERVICE - handles user registration
exports.register = async (first_name, last_name, username, email, password, callback) => {
    console.log("register: start", email);

    userModel.checkEmailExists(email, async (err, results) => {
        console.log("register: email check done ->", err ? err.message : `${results.length} rows`);
        if (err) return callback(err);

        if (results.length > 0) {
            return callback({ status: 400, message: "User already exists" });
        }

        try {
            const salt = await bcrypt.genSalt(10);
            const hashedPass = await bcrypt.hash(password, salt);
            console.log("register: password hashed");

            userModel.createUser(first_name, last_name, username, email, hashedPass, (err2, result) => {
                console.log("register: insert done ->", err2 ? err2.message : "ok");
                callback(err2, result);
            });
        } catch (e) {
            console.error("register: bcrypt failed", e);
            callback(e);
        }
    });
};

//USER LOGIN SERVICE - handles user authentication (login)
exports.login = (email, password, callback) => {
    userModel.findByEmail(email, async (err, results) => {

        if (err) return callback(err);

        if (results.length === 0) {
            return callback({
                status: 401,
                message: "Invalid credentials"
            });
        }

        const user = results[0];

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return callback({
                status: 401,
                message: "Invalid credentials"
            });
        }

        userModel.updateLastLogin(user.id, (err) => {

            if (err) return callback(err);
            require("../models/profile-model").recordActivity(user.id).catch(console.error);
            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );

            return callback(null, token);
        });
    });
};
