import upload from "../middleware/upload.js"
import { uploadVideo, getRecentVideo, searchVideo, getVideo, streamVideo, getThumbnail } from "../controllers/controller.js";

const Router = (server) => {
    

    server.post("/upload",
        upload.single("video"),
        uploadVideo
    );

    server.get("/videos",
        getRecentVideo
    )

    server.get("/videos/search",
        searchVideo
    )

    server.get("/videos/:id",
        getVideo
    )

    server.get("/videos/:id/stream",
        streamVideo
    )

    server.get("/thumbnail/:id",
        getThumbnail
    )

    server.get("/", (req, res) => {
        try {
            res.status(200).json({
                status: "success",
                data: [],
                message: "API is running",
            });
        } catch (err) {
            res.status(500).json({
                status: "error",
                message: "Internal Server Error",
            })
        }
    });
};

export default Router;