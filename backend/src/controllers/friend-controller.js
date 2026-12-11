const Friend = require("../models/friend-model");

function handleError(res, err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: err.message });
}

async function sendRequest(req, res) {
    try {
        const identifier = req.body.identifier ?? req.body.receiverId;
        const receiver = await Friend.sendFriendRequest(req.user.id, identifier);
        res.json({ message: `Friend request sent to ${receiver.username}.` });
    } catch (err) {
        handleError(res, err);
    }
}

async function getRequests(req, res) {
    try {
        res.json(await Friend.getPendingRequests(req.user.id));
    } catch (err) {
        handleError(res, err);
    }
}

async function getRequestCount(req, res) {
    try {
        const total = await Friend.getPendingRequestCount(req.user.id);
        res.json({ total });
    } catch (err) {
        handleError(res, err);
    }
}

async function acceptRequest(req, res) {
    try {
        await Friend.acceptRequest(Number(req.params.id), req.user.id);
        res.json({ message: "Friend request accepted." });
    } catch (err) {
        handleError(res, err);
    }
}

async function declineRequest(req, res) {
    try {
        await Friend.declineRequest(Number(req.params.id), req.user.id);
        res.json({ message: "Friend request declined." });
    } catch (err) {
        handleError(res, err);
    }
}

async function getFriends(req, res) {
    try {
        res.json(await Friend.getFriends(req.user.id));
    } catch (err) {
        handleError(res, err);
    }
}
async function searchUsers(req, res) {
    try {
        const users = await Friend.searchUsers(req.query.q || "", req.user.id);
        res.json(users);
    } catch (err) {
        handleError(res, err);
    }
}

module.exports = {
    sendRequest,
    getRequests,
    getRequestCount,
    acceptRequest,
    declineRequest,
    getFriends,
    searchUsers
};