const db = require("../config/db").promise();

function httpError(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    return err;
}

//FIND USER BY USERNAME OR USERID
async function findUserByIdentifier(identifier) {
    const value = String(identifier ?? "").trim().replace(/^@/, "");
    if (!value) {
        throw httpError("Enter a username or user ID.");
    }

    let [rows] = await db.execute(
        "SELECT id, username FROM users WHERE username = ? LIMIT 1",
        [value]
    );

    if (!rows.length && /^\d+$/.test(value)) {
        [rows] = await db.execute(
            "SELECT id, username FROM users WHERE id = ? LIMIT 1",
            [Number(value)]
        );
    }

    if (!rows.length) {
        throw httpError("No user found with that username or ID.", 404);
    }

    return rows[0];
}

//SEND FRIEND REQUEST
async function sendFriendRequest(senderId, identifier) {
    senderId = Number(senderId);

    const receiver = await findUserByIdentifier(identifier);
    const receiverId = Number(receiver.id);

    if (receiverId === senderId) {
        throw httpError("You cannot send a friend request to yourself.");
    }

    const [alreadyFriends] = await db.execute(
        `SELECT 1 FROM friends
         WHERE user_id = ? AND friend_id = ? AND status = 'accepted'
         LIMIT 1`,
        [senderId, receiverId]
    );

    if (alreadyFriends.length) {
        throw httpError(`You are already friends with ${receiver.username}.`);
    }

    const [pending] = await db.execute(
        `SELECT sender_id FROM friend_requests
         WHERE status = 'pending'
           AND ((sender_id = ? AND receiver_id = ?)
             OR (sender_id = ? AND receiver_id = ?))
         LIMIT 1`,
        [senderId, receiverId, receiverId, senderId]
    );

    if (pending.length) {
        if (Number(pending[0].sender_id) === senderId) {
            throw httpError("You already sent this person a request.");
        }
        throw httpError(
            `${receiver.username} already sent you a request. Check the Friend Requests tab.`
        );
    }

    // Clear old declined/accepted rows so the pair can request again
    await db.execute(
        `DELETE FROM friend_requests
         WHERE status IN ('declined', 'accepted')
           AND ((sender_id = ? AND receiver_id = ?)
             OR (sender_id = ? AND receiver_id = ?))`,
        [senderId, receiverId, receiverId, senderId]
    );

    await db.execute(
        `INSERT INTO friend_requests (sender_id, receiver_id)
         VALUES (?, ?)`,
        [senderId, receiverId]
    );

    return receiver;
}

//PENDING REQUESTS
async function getPendingRequests(userId) {
    const [rows] = await db.execute(
        `SELECT
            fr.id,
            fr.sender_id,
            fr.created_at,
            u.username,
            u.first_name,
            u.last_name,
            u.profile_picture
         FROM friend_requests fr
         JOIN users u ON fr.sender_id = u.id
         WHERE fr.receiver_id = ?
           AND fr.status = 'pending'
         ORDER BY fr.created_at DESC`,
        [userId]
    );

    return rows;
}

//PENDING REQUEST COUNT
async function getPendingRequestCount(userId) {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS total
         FROM friend_requests
         WHERE receiver_id = ? AND status = 'pending'`,
        [userId]
    );

    return rows[0].total;
}

//ACCEPT REQUEST
async function acceptRequest(requestId, userId) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [requests] = await connection.execute(
            `SELECT * FROM friend_requests
             WHERE id = ? AND receiver_id = ? AND status = 'pending'
             FOR UPDATE`,
            [requestId, userId]
        );

        if (!requests.length) {
            throw httpError("Request not found.", 404);
        }

        const request = requests[0];

        await connection.execute(
            "UPDATE friend_requests SET status = 'accepted' WHERE id = ?",
            [requestId]
        );

        await connection.execute(
            `INSERT IGNORE INTO friends (user_id, friend_id, status)
             VALUES (?, ?, 'accepted'), (?, ?, 'accepted')`,
            [
                request.sender_id, request.receiver_id,
                request.receiver_id, request.sender_id
            ]
        );

        await connection.commit();
    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}

//DECLINE REQUEST 
async function declineRequest(requestId, userId) {
    const [result] = await db.execute(
        `UPDATE friend_requests
         SET status = 'declined'
         WHERE id = ? AND receiver_id = ? AND status = 'pending'`,
        [requestId, userId]
    );

    if (result.affectedRows === 0) {
        throw httpError("Request not found.", 404);
    }
}

//GET FRIENDS
async function getFriends(userId) {
    const [rows] = await db.execute(
        `SELECT
            u.id,
            u.username,
            u.first_name,
            u.last_name,
            u.profile_picture
         FROM friends f
         JOIN users u ON u.id = f.friend_id
         WHERE f.user_id = ? AND f.status = 'accepted'`,
        [userId]
    );

    return rows;
}

//SEARCH USERS
async function searchUsers(searchTerm, currentUserId) {
    const like = `%${searchTerm}%`;

    const [rows] = await db.execute(
        `SELECT id, username, first_name, last_name, profile_picture
         FROM users
         WHERE id != ?
           AND (username LIKE ? OR first_name LIKE ? OR last_name LIKE ?)
         LIMIT 20`,
        [currentUserId, like, like, like]
    );

    return rows;
}

module.exports = {
    sendFriendRequest,
    getPendingRequests,
    getPendingRequestCount,
    acceptRequest,
    declineRequest,
    getFriends,
    searchUsers
};