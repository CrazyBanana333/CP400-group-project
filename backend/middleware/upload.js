import multer from 'multer';
import path from 'path';
import fs from 'fs'
import crypto from 'crypto'

const uploadDirectory = "/app/uploads"
fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = {
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/ogg": ".ogv",
    "video/quicktime": ".mov",
    "video/x-msvideo": ".avi"
};

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (req, file, callback) => {
        const extension = allowedTypes[file.mimetype];

        const filename =
            crypto.randomUUID() + extension;

        callback(null, filename);
    }
});

const upload = multer({
    storage,

    limits: {
        fileSize:
            524288000 //500MB
    },

    fileFilter: (req, file, callback) => {
        if (!allowedTypes[file.mimetype]) {
            return callback(
                new Error("Unsupported video format")
            );
        }

        callback(null, true);
    }
});

export default upload;