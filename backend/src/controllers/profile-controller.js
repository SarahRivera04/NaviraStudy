//IMPORT DEPENDENCIES
const profileService = require("../services/profile-service");

//GET PROFILE 
exports.getProfile = async (req, res) => {
    try {
        console.log("req.session =", req.session);
        const userId = req.user.id;
        const profile = await profileService.getProfile(userId);
        res.json(profile);
    } catch (error) {
        console.error("PROFILE ERROR:");
        console.error(error);
        res.status(500).json({
            message: "Failed to load profile."
        });
    }
};

//UPDATE PROFILE
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        await profileService.updateProfile(userId,req.body);
        res.json({
            message: "Profile updated successfully."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to update profile."
        });
    }
};

//UPLOAD PROFILE PICTURE
exports.uploadProfilePicture = async (req, res) => {
    try {
        console.log("FILE:", req.file);
        res.json({
            imagePath:
                `/uploads/profile-pictures/${req.file.filename}`
        });
    } catch(error) {
        console.error(error);
        res.status(500).json({
            message: "Upload failed"
        });
    }
};