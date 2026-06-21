import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/user.model.js';
import Leaderboard from '../models/leaderboard.model.js';

dotenv.config();

const setScore = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ceycnk:15121978c@ceycnk.tnmnkbh.mongodb.net/react-escape-room?retryWrites=true&w=majority&appName=ceycnk";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Find the user ceycnk
    const user = await User.findOne({ username: 'ceycnk' });
    if (!user) {
      console.error("User ceycnk not found!");
      process.exit(1);
    }

    // Set score to exactly 550
    user.score = 550;
    await user.save();
    console.log(`Updated user ceycnk score to exactly: ${user.score}`);

    // Update leaderboard entry
    const leaderboard = await Leaderboard.findOne({ user: user._id });
    if (leaderboard) {
      leaderboard.score = 550;
      await leaderboard.save();
      console.log(`Updated leaderboard entry for ceycnk to score: 550`);
    }

    mongoose.connection.close();
    console.log("Database connection closed. ceycnk score set successfully!");
  } catch (error) {
    console.error("Error running script:", error);
    process.exit(1);
  }
};

setScore();
