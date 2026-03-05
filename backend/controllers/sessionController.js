const Session = require("../models/Session");


// START SESSION
const startSession = async (req, res) => {
  try {
    const { category } = req.body;

    // check for active session
    const activeSession = await Session.findOne({
      user: req.user.id,
      endTime: null
    });

    if (activeSession) {
      return res.status(400).json({
        message: "You already have an active session"
      });
    }

    const session = await Session.create({
      user: req.user.id,
      category,
      startTime: new Date()
    });

    res.status(201).json({
      message: "Session started",
      session
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// STOP SESSION
const stopSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    session.endTime = new Date();

    const duration =
      (session.endTime - session.startTime) / (1000 * 60);

    session.duration = Math.round(duration);

    await session.save();

    res.json({
      message: "Session ended",
      session,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getSessionHistory = async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.json({
      count: sessions.length,
      sessions,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const mongoose = require("mongoose");

const getTotalFocusTime = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const sessions = await Session.aggregate([
      {
        $match: {
          user: userId,
          duration: { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          totalMinutes: { $sum: "$duration" }
        }
      }
    ]);

    const totalMinutes = sessions.length > 0 ? sessions[0].totalMinutes : 0;

    res.json({
      totalMinutes
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getCategoryStats = async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const stats = await Session.aggregate([
      {
        $match: {
          user: userId,
          duration: { $exists: true }
        }
      },
      {
        $group: {
          _id: "$category",
          totalMinutes: { $sum: "$duration" }
        }
      },
      {
        $project: {
          _id: 0,
          category: "$_id",
          totalMinutes: 1
        }
      }
    ]);

    res.json({
      stats
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getWeeklyStats = async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const stats = await Session.aggregate([
      {
        $match: {
          user: userId,
          duration: { $exists: true }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: "$startTime" },
          totalMinutes: { $sum: "$duration" }
        }
      },
      {
        $project: {
          _id: 0,
          day: "$_id",
          totalMinutes: 1
        }
      },
      {
        $sort: { day: 1 }
      }
    ]);

    res.json({
      stats
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  startSession,
  stopSession,
  getSessionHistory,
  getTotalFocusTime,
  getCategoryStats,
  getWeeklyStats
};