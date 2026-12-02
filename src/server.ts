import express from "express";
import path from "path";
import { EnvVar } from "./config/EnvVar";
import router from "./routes/routes";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:8081", "http://127.0.0.1:8081", "http://localhost:19006", "http://127.0.0.1:19006", ...(process.env.CORS_EXTRA_ORIGINS || "").split(",").map(value => value.trim()).filter(Boolean)],
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use(
  "/images",
  express.static(path.resolve(process.cwd(), "uploads", "Images")),
);

app.use("/", router);

app.listen(EnvVar.SERVER_PORT, "0.0.0.0", () => {
  console.log(`Servidor rodando na porta ${EnvVar.SERVER_PORT}`);
});