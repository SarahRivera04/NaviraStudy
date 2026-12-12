// IMPORT DEPENDENCIES
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// UPLOAD DIRECTORY
const uploadDir = path.resolve(
    __dirname,
    "../../../frontend/uploads/profile-pictures"
);

// CREATE FOLDER IF IT DOESN'T EXIST
fs.mkdirSync(uploadDir, { recursive: true });

// STORAGE CONFIGURATION
const storage = multer.diskStorage({
    destination: uploadDir,

    filename: (req, file, cb) => {
        const extension = file.originalname.split(".").pop();
        cb(null, `user-${req.user.id}-${Date.now()}.${extension}`);
    }
});

// EXPORT MULTER UPLOAD
module.exports = multer({storage});