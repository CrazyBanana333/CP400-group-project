import express from "express";
import cors from "cors";
import 'dotenv/config';

import Router from "./routes/index.js";

const server = express();
console.log(process.env.SERVER_PORT)
const PORT = process.env.SERVER_PORT || 3000;
const FRONTEND_PORT = process.env.FRONTEND_PORT || 8080;
var corsOptions = {
  origin: `http://localhost:${FRONTEND_PORT}`
};

server.use(cors(corsOptions));

Router(server);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});