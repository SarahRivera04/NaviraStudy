const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.resolve(
    __dirname,
    "../../../frontend/uploads/profile-pictures"
);

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: uploadDir,

    filename: (req, file, cb) => {
        const extension = file.originalname.split(".").pop();
        cb(null, `user-${req.user.id}-${Date.now()}.${extension}`);
    }
});

module.exports = multer({
    storage
});