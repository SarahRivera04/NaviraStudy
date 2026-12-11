const express = require("express");
const router = express.Router();

router.get("/test", (req, res) => {
    res.json({
        message: "Friend routes work"
    });
});

const friendController =
    require("../controllers/friend-controller");

const authenticate =
    require("../middlewares/auth-middleware");

router.post(
    "/request",
    authenticate,
    friendController.sendRequest
);

router.get(
    "/requests",
    authenticate,
    friendController.getRequests
);

router.get(
    "/request-count",
    authenticate,
    friendController.getRequestCount
);

router.post(
    "/accept/:id",
    authenticate,
    friendController.acceptRequest
);

router.post(
    "/decline/:id",
    authenticate,
    friendController.declineRequest
);

router.get(
    "/search",
    authenticate,
    friendController.searchUsers
);

router.get(
    "/list",
    authenticate,
    friendController.getFriends
);

module.exports = router;