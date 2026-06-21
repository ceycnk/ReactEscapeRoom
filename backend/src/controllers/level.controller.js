import Level from '../models/level.model.js';
import User from '../models/user.model.js';
import Leaderboard from '../models/leaderboard.model.js';

// @desc    Tüm seviyeleri listele (başlık, numara, puan vb.)
// @route   GET /api/levels
// @access  Private
export const getAllLevels = async (req, res) => {
  try {
    const levels = await Level.find({}).select('levelNumber title difficulty category points').sort({ levelNumber: 1 });
    
    // Kullanıcının tamamladığı seviyeleri işaretle
    const completedIds = req.user.completedLevels.map(cl => cl.level.toString());
    
    const formattedLevels = levels.map(level => ({
      _id: level._id,
      levelNumber: level.levelNumber,
      title: level.title,
      difficulty: level.difficulty,
      category: level.category,
      points: level.points,
      isCompleted: completedIds.includes(level._id.toString()),
    }));

    res.json(formattedLevels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Seviye detayını ve başlangıç kodunu getir
// @route   GET /api/levels/:levelNumber
// @access  Private
export const getLevelByNumber = async (req, res) => {
  try {
    const level = await Level.findOne({ levelNumber: req.params.levelNumber });
    if (!level) {
      return res.status(404).json({ message: 'Seviye bulunamadı' });
    }
    res.json(level);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Seviye çözümünü gönder ve skoru güncelle
// @route   POST /api/levels/:levelNumber/submit
// @access  Private
export const submitLevelSolution = async (req, res) => {
  const { timeSpent } = req.body; // saniye cinsinden

  try {
    const level = await Level.findOne({ levelNumber: req.params.levelNumber });
    if (!level) {
      return res.status(404).json({ message: 'Seviye bulunamadı' });
    }

    const user = await User.findById(req.user._id);
    
    // Seviyenin daha önce tamamlanıp tamamlanmadığını kontrol et
    const completionIndex = user.completedLevels.findIndex(
      cl => cl.level.toString() === level._id.toString()
    );
    const alreadyCompleted = completionIndex !== -1;

    let addedPoints = 0;
    let speedBonusEarned = false;

    if (!alreadyCompleted) {
      // Tamamlananlara ekle
      user.completedLevels.push({
        level: level._id,
        timeSpent: timeSpent || 0,
        completedAt: new Date(),
      });

      // Puanı güncelle
      addedPoints = level.points;
      user.score += addedPoints;
      await user.save();

      // Leaderboard tablosunu güncelle
      const leaderboard = await Leaderboard.findOne({ user: user._id });
      if (leaderboard) {
        leaderboard.score = user.score;
        leaderboard.completedLevelsCount = user.completedLevels.length;
        leaderboard.totalTimeSpent += (timeSpent || 0);
        await leaderboard.save();
      }
    } else {
      // Zaten tamamlanmışsa, yeni sürenin eski süreden daha kısa olup olmadığını kontrol et (Süre Bonusu)
      const prevCompletion = user.completedLevels[completionIndex];
      const prevTime = prevCompletion.timeSpent || Infinity;
      
      // Eğer yeni harcanan süre eskisinden daha azsa ve 0'dan büyükse rekor kırılmıştır
      if (timeSpent && timeSpent < prevTime) {
        speedBonusEarned = true;
        addedPoints = 10; // Rekor kırma bonusu: +10 puan
        user.score += addedPoints;
        
        // Süreyi güncelle
        user.completedLevels[completionIndex].timeSpent = timeSpent;
        user.completedLevels[completionIndex].completedAt = new Date();
        await user.save();

        // Leaderboard güncellemesi
        const leaderboard = await Leaderboard.findOne({ user: user._id });
        if (leaderboard) {
          leaderboard.score = user.score;
          // Toplam süreden aradaki farkı düşüyoruz (daha hızlı çözdüğü için toplam süre azalsın)
          const timeDiff = prevTime - timeSpent;
          leaderboard.totalTimeSpent = Math.max(0, leaderboard.totalTimeSpent - timeDiff);
          await leaderboard.save();
        }
      }
    }

    res.json({
      message: speedBonusEarned 
        ? 'Tebrikler! Kendi sürenizi geçerek +10 Puan Süre Bonusu kazandınız!' 
        : alreadyCompleted 
          ? 'Seviye zaten tamamlanmış' 
          : 'Seviye başarıyla tamamlandı!',
      addedPoints,
      newScore: user.score,
      completedLevels: user.completedLevels,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
