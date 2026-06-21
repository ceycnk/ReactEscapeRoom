import Leaderboard from '../models/leaderboard.model.js';

// @desc    Liderlik tablosunu getir
// @route   GET /api/leaderboard
// @access  Private
export const getLeaderboard = async (req, res) => {
  try {
    const rankings = await Leaderboard.find({})
      .populate('user', 'username')
      .sort({ score: -1, totalTimeSpent: 1 })
      .limit(100); // ilk 100 kullanıcıyı göster

    // Şık formatlama
    const formattedRankings = rankings.map((rank, index) => ({
      rank: index + 1,
      userId: rank.user ? rank.user._id : null,
      username: rank.user ? rank.user.username : 'Bilinmeyen Oyuncu',
      score: rank.score,
      completedLevelsCount: rank.completedLevelsCount,
      totalTimeSpent: rank.totalTimeSpent,
    }));

    res.json(formattedRankings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
