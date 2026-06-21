import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    score: {
      type: Number,
      required: true,
      default: 0,
    },
    completedLevelsCount: {
      type: Number,
      default: 0,
    },
    totalTimeSpent: {
      type: Number, // saniye cinsinden
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Puanı yüksek olan en üstte olacak şekilde endeksleme
leaderboardSchema.index({ score: -1, totalTimeSpent: 1 });

const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);
export default Leaderboard;
