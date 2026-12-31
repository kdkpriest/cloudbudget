
const express = require("express");
const path = require("path");
const calculateCloudCost = require("./src/calculator");

const app = express();
const PORT = process.env.PORT || 3000;

// Request logging middleware
app.use((req, res, next) => {
    const startTime = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - startTime;

        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`
        );
    });

    next();
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Cloud cost calculation API
app.post("/api/calculate", async (req, res) => {
    try {
        const result = await calculateCloudCost(req.body);

        res.json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error("Calculation error:", error.message);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// Application health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`CloudBudget running on port ${PORT}`);
});
