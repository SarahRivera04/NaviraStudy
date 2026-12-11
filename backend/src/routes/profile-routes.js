const express = require("express");
const db = require("../config/db").promise();
const router = express.Router();
const authMiddleware = require("../middlewares/auth-middleware");
const profileController = require("../controllers/profile-controller");
const upload = require("../middlewares/upload-profile");
const progressController = require("../controllers/progress-controller");


// View profile
router.get("/", authMiddleware, profileController.getProfile);

// Update profile
router.put("/", authMiddleware, profileController.updateProfile);

router.post(
    "/upload-profile-picture",
    authMiddleware,
    upload.single("picture"),
    profileController.uploadProfilePicture
);

router.post(
    "/upload-banner",
    authMiddleware,
    upload.single("picture"),
    profileController.uploadProfilePicture
);

router.get("/progress", authMiddleware, progressController.getProgress);

router.post("/sessions", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id ?? req.user.userId;
        const { activity_type, duration } = req.body; // duration in seconds

        await db.query(
            `INSERT INTO study_sessions (user_id, activity_type, duration, completed_at)
             VALUES (?, ?, ?, NOW())`,
            [userId, activity_type, duration]
        );
        res.status(201).json({ message: "Session saved." });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not save session." });
    }
});

module.exports = router;