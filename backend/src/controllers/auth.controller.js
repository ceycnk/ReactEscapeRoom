import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import Leaderboard from '../models/leaderboard.model.js';
import Level from '../models/level.model.js';

// JWT Oluşturucu
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Yeni kullanıcı kaydı
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Lütfen tüm alanları doldurun' });
    }

    // Kullanıcı var mı kontrol et
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ message: 'Kullanıcı adı veya e-posta zaten kullanımda' });
    }

    // Kullanıcıyı oluştur
    const user = await User.create({
      username,
      email,
      password,
    });

    if (user) {
      // Leaderboard kaydını oluştur
      await Leaderboard.create({
        user: user._id,
        score: 0,
        completedLevelsCount: 0,
        totalTimeSpent: 0,
      });

      res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        score: user.score,
        quizCompleted: user.quizCompleted,
        quizScore: user.quizScore,
        completedLevels: user.completedLevels,
        purchasedHints: user.purchasedHints || [],
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Geçersiz kullanıcı verisi' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Kullanıcı girişi
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Lütfen e-posta ve şifrenizi girin' });
    }

    // Kullanıcıyı bul
    const user = await User.findOne({ email });
    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        score: user.score,
        quizCompleted: user.quizCompleted,
        quizScore: user.quizScore,
        completedLevels: user.completedLevels,
        purchasedHints: user.purchasedHints || [],
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Geçersiz e-posta veya şifre' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mevcut kullanıcı profilini getir
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Onboarding quizini tamamla
// @route   POST /api/auth/complete-quiz
// @access  Private
export const completeQuiz = async (req, res) => {
  const { score } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    if (!user.quizCompleted) {
      user.quizCompleted = true;
      user.quizScore = score;
      user.score += score;
      await user.save();

      // Leaderboard güncellemesi
      const leaderboard = await Leaderboard.findOne({ user: user._id });
      if (leaderboard) {
        leaderboard.score = user.score;
        await leaderboard.save();
      }
    }

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      score: user.score,
      quizCompleted: user.quizCompleted,
      quizScore: user.quizScore,
      completedLevels: user.completedLevels,
      purchasedHints: user.purchasedHints || [],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    İpucu satın al (puan harcayarak)
// @route   POST /api/auth/purchase-hint
// @access  Private
export const purchaseHint = async (req, res) => {
  const { levelId, hintIndex } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
    }

    // İpucu maliyeti 30 puan
    const cost = 30;

    if (user.score < cost) {
      return res.status(400).json({ message: 'Yetersiz puan! İpucu için 30 puan gerekiyor.' });
    }

    // Daha önce satın alınmış mı kontrol et
    const alreadyPurchased = user.purchasedHints.some(
      ph => ph.levelId && ph.levelId.toString() === levelId.toString() && ph.hintIndex === hintIndex
    );

    if (!alreadyPurchased) {
      user.score -= cost;
      user.purchasedHints.push({ levelId, hintIndex });
      await user.save();

      // Leaderboard'u güncelle
      const leaderboard = await Leaderboard.findOne({ user: user._id });
      if (leaderboard) {
        leaderboard.score = user.score;
        await leaderboard.save();
      }
    }

    res.json({
      message: alreadyPurchased ? 'İpucu zaten satın alınmış' : 'İpucu başarıyla satın alındı!',
      score: user.score,
      purchasedHints: user.purchasedHints,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
