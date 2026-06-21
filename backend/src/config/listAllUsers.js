import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/user.model.js';

dotenv.config();

const listUsers = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ceycnk:15121978c@ceycnk.tnmnkbh.mongodb.net/react-escape-room?retryWrites=true&w=majority&appName=ceycnk";
    await mongoose.connect(mongoUri);
    const users = await User.find({});
    console.log("All Users:", JSON.stringify(users.map(u => ({
      username: u.username,
      email: u.email,
      score: u.score,
      quizCompleted: u.quizCompleted,
      completedLevels: u.completedLevels.map(cl => cl.level)
    })), null, 2));
    mongoose.connection.close();
  } catch (error) {
    console.error(error);
  }
};

listUsers();
