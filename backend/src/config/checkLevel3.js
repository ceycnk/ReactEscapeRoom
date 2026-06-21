import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Level from '../models/level.model.js';

dotenv.config();

const checkLevel3 = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ceycnk:15121978c@ceycnk.tnmnkbh.mongodb.net/react-escape-room?retryWrites=true&w=majority&appName=ceycnk";
    await mongoose.connect(mongoUri);
    const level = await Level.findOne({ levelNumber: 3 });
    console.log("Initial Code:\n", level.initialCode);
    console.log("\nSolution Code:\n", level.solutionCode);
    mongoose.connection.close();
  } catch (error) {
    console.error(error);
  }
};

checkLevel3();
