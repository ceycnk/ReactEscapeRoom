import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Level from '../models/level.model.js';

dotenv.config();

const checkLevels = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ceycnk:15121978c@ceycnk.tnmnkbh.mongodb.net/react-escape-room?retryWrites=true&w=majority&appName=ceycnk";
    await mongoose.connect(mongoUri);
    const levels = await Level.find({}).sort({ levelNumber: 1 });
    console.log("Levels list:", JSON.stringify(levels.map(l => ({
      _id: l._id,
      levelNumber: l.levelNumber,
      title: l.title,
      difficulty: l.difficulty
    })), null, 2));
    mongoose.connection.close();
  } catch (error) {
    console.error(error);
  }
};

checkLevels();
