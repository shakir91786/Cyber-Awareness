const User = require('../models/User');
const Score = require('../models/Score');

// @desc    Get user profile & stats
// @route   GET /api/user/profile
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const recentScores = await Score.find({ userId: req.user.id })
      .sort('-completedAt').limit(10);

    const tier = getTier(user.totalScore);

    res.json({
      success: true,
      user,
      stats: {
        tier,
        totalScore: user.totalScore,
        levelsCompleted: user.completedLevels.length,
        accuracy: user.accuracy,
        totalAttempts: user.totalAttempts,
        correctAnswers: user.correctAnswers,
        badges: user.badges,
      },
      recentScores,
    });
  } catch (error) { next(error); }
};

// @desc    Update profile
// @route   PUT /api/user/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['avatar'];
    const updates = {};
    allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    res.json({ success: true, message: 'Profile updated', user });
  } catch (error) { next(error); }
};

// @desc    Get score history
// @route   GET /api/user/scores
exports.getScoreHistory = async (req, res, next) => {
  try {
    const scores = await Score.find({ userId: req.user.id }).sort('-completedAt').limit(20);
    res.json({ success: true, scores });
  } catch (error) { next(error); }
};

function getTier(score) {
  if (score < 200) return 'RECRUIT';
  if (score < 500) return 'AGENT';
  if (score < 1000) return 'SPECIALIST';
  if (score < 2000) return 'ANALYST';
  if (score < 5000) return 'EXPERT';
  return 'GRANDMASTER';
}
