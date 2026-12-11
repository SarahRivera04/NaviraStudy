const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(
            null,
            path.resolve(
                __dirname,
                "../../../frontend/uploads/profile-pictures"
            )
        );

    },

    filename: (req, file, cb) => {

        const extension =
            file.originalname
                .split(".")
                .pop();

        cb(
            null,
            `user-${req.user.id}-${Date.now()}.${extension}`
        );

    }

});

module.exports = multer({
    storage
});