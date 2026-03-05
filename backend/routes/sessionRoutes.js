const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const { 
  startSession, 
  stopSession, 
  getSessionHistory, 
  getTotalFocusTime, 
  getCategoryStats,
  getWeeklyStats
} = require("../controllers/sessionController");
router.post("/start", protect, startSession);
router.post("/stop/:id", protect, stopSession);
router.get("/history", protect, getSessionHistory);
router.get("/total", protect, getTotalFocusTime);
router.get("/category-stats", protect, getCategoryStats);
router.get("/weekly", protect, getWeeklyStats);

module.exports = router;