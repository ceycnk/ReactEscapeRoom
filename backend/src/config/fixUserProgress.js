import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/user.model.js';
import Level from '../models/level.model.js';
import Leaderboard from '../models/leaderboard.model.js';

dotenv.config();

const fixProgress = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ceycnk:15121978c@ceycnk.tnmnkbh.mongodb.net/react-escape-room?retryWrites=true&w=majority&appName=ceycnk";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Fetch all levels
    const levels = await Level.find({}).sort({ levelNumber: 1 });
    console.log(`Found ${levels.length} levels in database.`);

    if (levels.length < 3) {
      console.error("Levels not seeded properly, only found: ", levels.length);
      process.exit(1);
    }

    // Find all users
    const users = await User.find({});
    console.log(`Found ${users.length} users.`);

    if (users.length === 0) {
      console.error("No users found in database.");
      process.exit(1);
    }

    // Update progress for all users
    for (const user of users) {
      console.log(`Processing user: ${user.username} (${user.email})`);

      const newCompleted = [];
      let totalLevelPoints = 0;

      for (const lvl of levels) {
        // Find existing completion or create a new one
        const existing = user.completedLevels.find(cl => cl.level.toString() === lvl._id.toString());
        newCompleted.push({
          level: lvl._id,
          timeSpent: existing ? existing.timeSpent : 60,
          completedAt: existing ? existing.completedAt : new Date()
        });
        totalLevelPoints += lvl.points;
      }

      user.completedLevels = newCompleted;
      
      // Calculate score: quizScore + totalLevelPoints (Room 1: 100, Room 2: 150, Room 3: 300)
      user.score = (user.quizScore || 0) + totalLevelPoints;
      await user.save();
      console.log(`Updated user ${user.username}: score = ${user.score}, completedCount = ${user.completedLevels.length}`);

      // Update leaderboard
      const leaderboard = await Leaderboard.findOne({ user: user._id });
      if (leaderboard) {
        leaderboard.score = user.score;
        leaderboard.completedLevelsCount = 3;
        await leaderboard.save();
        console.log(`Updated leaderboard entry for ${user.username}`);
      } else {
        await Leaderboard.create({
          user: user._id,
          score: user.score,
          completedLevelsCount: 3,
          totalTimeSpent: 180
        });
        console.log(`Created leaderboard entry for ${user.username}`);
      }
    }

    mongoose.connection.close();
    console.log("Database connection closed. Progress fixed successfully!");
  } catch (error) {
    console.error("Error running script:", error);
    process.exit(1);
  }
};

fixProgress();
