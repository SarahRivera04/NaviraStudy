//IMPORT DEPENDENCIES
const progressService = require("../services/progress-service");

//GET PROGRESS
exports.getProgress = async (req, res) => {
    try {
        console.log("progress user:", req.user);
        const userId = req.user.id ?? req.user.userId;
        res.json(await progressService.getProgress(userId));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not load progress." });
    }
};

