import db from '../config/db.js'
import path from 'path'
import fs from 'fs'
import upload from '../middleware/upload.js'
import { spawn } from "node:child_process";

const uploadDirectory = "/app/uploads"
const thumbnailDirectory = "/app/uploads/thumbnails"

function removeFile(filename) {
    if (!filename) return;

    const filePath = path.join(uploadDirectory, filename);

    fs.unlink(filePath, (err) => {
        if (err && err.code !== "ENOENT") {
            console.error("File cleanup error:", err);
        }
    });
}

function generateThumbnail(videoFileName) {
    fs.mkdirSync(thumbnailDirectory, { recursive: true });

    const videoFileTrim = videoFileName.split(".")[0];
    const videoPath = path.join(uploadDirectory, videoFileName)

    const thumbnailPath = path.join(thumbnailDirectory, videoFileTrim + ".jpg")

    return new Promise((resolve, reject) => {
        const ffmpeg = spawn("ffmpeg", [
            "-ss", "0",
            "-i", videoPath,
            "-frames:v", "1",
            "-q:v", "2",
            thumbnailPath
        ]);

        ffmpeg.on("close", (code) => {
            if (code === 0) {
                resolve(thumbnailDirectory);
            } else {
                reject(new Error(`Thumbnail generation failed ${code}`));
            }
        });

        ffmpeg.on("error", reject);
    });
}

export async function uploadVideo(req, res) {
    try {
        if (!req.body) {
              return res.status(400).json({
                error: "A video file is required"
            });  
        }

        const { title, description } = req.body;

        if (!req.file) {
            return res.status(400).json({
                error: "A video file is required"
            });
        }

        if (!title || !title.trim()) {
            removeFile(req.file.filename);

            return res.status(400).json({
                error: "A video title is required"
            });
        }

        generateThumbnail(req.file.filename);

        const [result] = await db.execute(
            `INSERT INTO videos
            (title, description, filename,
             stored_path, mimetype, file_size)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title.trim(),
                description || "",
                req.file.filename,
                req.file.path,
                req.file.mimetype,
                req.file.size
            ]
        );

        const [videos] = await db.execute(
            "SELECT id, title, description, mimetype, file_size, uploaded_at FROM videos WHERE id = ?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Video uploaded successfully",
            video: videos[0]
        });

    } catch (err) {
        if (req.file) {
            removeFile(req.file.filename);
        }
    }
};

export async function getRecentVideo(req, res) {
    try {
        const [result] = await db.execute(
            `SELECT id, title, description, mimetype, file_size, uploaded_at FROM videos ORDER BY uploaded_at DESC LIMIT 25;`
        )

        res.status(200).json({
            status: "success",
            data: result
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }

};

export async function searchVideo(req, res) {
    try {
        const { q } = req.query

        if (q.length == 0) {
            return res.status(400).json({
                error: "Empty search term"
            });
        }

        const query = `
            SELECT id, title, description, mimetype, file_size, uploaded_at
            FROM videos
            WHERE title LIKE ?
        `;
        const [result] = await db.execute(query, [`%${q}%`])

        res.status(200).json({
            status: "success",
            data: result
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
};

async function getVideoById(id) {
    const query = `
            SELECT *
            FROM videos
            WHERE id = ?
    `;

    const [result] = await db.execute(query, [`${id}`])

    return result
}

export async function getVideo(req, res) {
    try {

        const id = req.params.id;

        const result = await getVideoById(id);

        if (result.length == 0) {
            return res.status(401).json({
                status: "failed",
                data: [],
                message: "Video does not exist."
            });
        }

        const { title, description, mimetype, file_size, uploaded_at } = result[0];

        res.status(200).json({
            status: "success",
            data: {
                id,
                title,
                description,
                mimetype,
                file_size,
                uploaded_at
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
}

export async function streamVideo(req, res) {
    try {
        const id = req.params.id;

        const result = await getVideoById(id);

        if (result.length == 0) {
            return res.status(401).json({
                status: "failed",
                data: [],
                message: "Video does not exist."
            });
        }

        const video = result[0]

        const stat = fs.statSync(video.stored_path);
        const fileSize = stat.size;

        const range = req.headers.range;

        if (!range) {
            return res.status(400).send("Requires Range header");
        }

        const start = Number(range.replace(/\D/g, ""))
        const end = Math.min(start + (10 ** 6), fileSize - 1)

        const chunkSize = (end - start) + 1;

        const videoStream = fs.createReadStream(video.stored_path, {
            start,
            end
        });

        res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${fileSize}`,
            "Accept-Ranges": "bytes",
            "Content-Length": chunkSize,
            "Content-Type": "video/mp4"
        });

        videoStream.pipe(res);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
}

export async function getThumbnail(req, res) {
    try {
        const id = req.params.id;

        const result = await getVideoById(id);

        if (result.length == 0) {
            return res.status(401).json({
                status: "failed",
                data: [],
                message: "Video does not exist."
            });
        }

        const video = result[0]

        let videoPath = video.filename.split(".")[0];
        const thumbnailPath = path.join(thumbnailDirectory, videoPath + ".jpg")

        res.sendFile(thumbnailPath);

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: "error",
            code: 500,
            data: [],
            message: "Internal Server Error",
        });
    }
}