import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import promptRoutes from "./routes/promptRoutes.js";
import testCaseRoutes from "./routes/testCaseRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/prompts", promptRoutes);
app.use("/api/test-cases", testCaseRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to PromptSemver API!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();