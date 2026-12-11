const db = require("../config/db");

exports.getUserById = (userId) => {
    return new Promise((resolve, reject) => {

        const sql = `
        SELECT
            id,
            email,
            first_name,
            last_name,
            username,
            school_name,
            school_level,
            classification,
            bio,
            profile_picture,
            profile_banner,
            profile_visibility,
            created_at,
            last_login
        FROM users
        WHERE id = ?
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) return reject(err);

            resolve(results[0]);
        });

    });
};

exports.getStudyStats = (userId) => {

    return new Promise((resolve, reject) => {

        const sql = `
        SELECT
            COUNT(*) AS totalSessions,
            COALESCE(SUM(duration),0) AS totalMinutes,
            COALESCE(AVG(accuracy),0) AS averageAccuracy
        FROM study_sessions
        WHERE user_id = ?
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) return reject(err);

            resolve(results[0]);
        });

    });

};

exports.getDeckStats = (userId) => {

    return new Promise((resolve, reject) => {

        const sql = `
        SELECT COUNT(*) AS totalDecks
        FROM flashcard_decks
        WHERE user_id = ?
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) return reject(err);

            resolve(results[0]);
        });

    });

};

exports.getActivityDays = (userId) => {

    return new Promise((resolve, reject) => {

        const sql = `
        SELECT COUNT(*) AS activeDays
        FROM user_activity
        WHERE user_id = ?
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) return reject(err);

            resolve(results[0].activeDays);
        });

    });

};

exports.getFavoriteMode = (userId) => {

    return new Promise((resolve, reject) => {

        const sql = `
        SELECT
            activity_type,
            COUNT(*) total
        FROM study_sessions
        WHERE user_id = ?
        GROUP BY activity_type
        ORDER BY total DESC
        LIMIT 1
        `;

        db.query(sql, [userId], (err, results) => {
            if (err) return reject(err);

            resolve(
                results.length
                    ? results[0].activity_type
                    : null
            );
        });

    });

};

exports.updateProfile = (
    userId,
    profileData
) => {

    return new Promise((resolve, reject) => {

        const sql = `
        UPDATE users
        SET
            first_name = ?,
            last_name = ?,
            username = ?,
            school_name = ?,
            school_level = ?,
            classification = ?,
            bio = ?,
            profile_picture = ?,
            profile_banner = ?,
            profile_visibility = ?
        WHERE id = ?
        `;

        db.query(
            sql,
            [
                profileData.first_name,
                profileData.last_name,
                profileData.username,
                profileData.school_name,
                profileData.school_level,
                profileData.classification,
                profileData.bio,
                profileData.profile_picture,
                profileData.profile_banner,
                profileData.profile_visibility,
                userId
            ],
            (err, results) => {

                if (err) return reject(err);

                resolve(results);

            }
        );

    });

};

exports.getFriends = (userId) => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                u.id,
                u.first_name,
                u.last_name,
                u.profile_picture
            FROM friends f
            JOIN users u
                ON u.id = f.friend_id
            WHERE f.user_id = ?
            AND f.status = 'accepted'
        `;

        db.query(sql, [userId], (err, results) => {

            if (err) return reject(err);

            resolve(results);

        });

    });

};

// Mark today as an active day (safe to call many times a day)
exports.recordActivity = (userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            INSERT IGNORE INTO user_activity (user_id, activity_date)
            VALUES (?, CURDATE())
        `;
        db.query(sql, [userId], (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
};

// Distinct active days, newest first, as 'YYYY-MM-DD' strings
exports.getActivityDates = (userId) => {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT DISTINCT DATE_FORMAT(activity_date, '%Y-%m-%d') AS day
            FROM user_activity
            WHERE user_id = ?
            ORDER BY day DESC
        `;
        db.query(sql, [userId], (err, rows) => {
            if (err) return reject(err);
            resolve(rows.map(r => r.day));
        });
    });
};