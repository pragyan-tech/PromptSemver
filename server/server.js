import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import promptRoutes from "./routes/promptRoutes.js";
import testCaseRoutes from "./routes/testCaseRoutes.js";
import evaluationRoutes from "./routes/evaluationRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/prompts", promptRoutes);
app.use("/api/test-cases", testCaseRoutes);
app.use("/api/evaluations", evaluationRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to PromptSemver API!"
    });
});

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    next(error);
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();