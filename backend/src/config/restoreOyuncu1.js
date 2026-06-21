import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/user.model.js';
import Level from '../models/level.model.js';
import Leaderboard from '../models/leaderboard.model.js';

dotenv.config();

const restore = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ceycnk:15121978c@ceycnk.tnmnkbh.mongodb.net/react-escape-room?retryWrites=true&w=majority&appName=ceycnk";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Find the user oyuncu1
    const user = await User.findOne({ username: 'oyuncu1' });
    if (!user) {
      console.error("User oyuncu1 not found!");
      process.exit(1);
    }

    console.log(`Original quizScore for oyuncu1: ${user.quizScore}`);

    // Fetch Level 1 and Level 2
    const level1 = await Level.findOne({ levelNumber: 1 });
    const level2 = await Level.findOne({ levelNumber: 2 });

    if (!level1 || !level2) {
      console.error("Level 1 or Level 2 not found in database!");
      process.exit(1);
    }

    // Filter completedLevels to keep only Level 1 and Level 2
    const newCompleted = user.completedLevels.filter(
      cl => cl.level.toString() === level1._id.toString() || cl.level.toString() === level2._id.toString()
    );

    user.completedLevels = newCompleted;
    
    // Recalculate original score: quizScore + level1.points (100) + level2.points (150)
    user.score = (user.quizScore || 0) + level1.points + level2.points;
    await user.save();
    console.log(`Restored user oyuncu1: score = ${user.score}, completedCount = ${user.completedLevels.length}`);

    // Update leaderboard entry
    const leaderboard = await Leaderboard.findOne({ user: user._id });
    if (leaderboard) {
      leaderboard.score = user.score;
      leaderboard.completedLevelsCount = 2;
      await leaderboard.save();
      console.log(`Restored leaderboard entry for oyuncu1`);
    }

    mongoose.connection.close();
    console.log("Database connection closed. oyuncu1 restored successfully!");
  } catch (error) {
    console.error("Error running script:", error);
    process.exit(1);
  }
};

restore();
