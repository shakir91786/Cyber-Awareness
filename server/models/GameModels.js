const mongoose = require('mongoose');

// ─── Level Schema ─────────────────────────────────────────
const LevelSchema = new mongoose.Schema({
  levelNumber: { type: Number, required: true, unique: true },
  name:        { type: String, required: true },
  description: { type: String },
  type:        { type: String, enum: ['phishing','malware','social','wifi','qr','mixed'] },
  difficulty:  { type: String, enum: ['EASY','MEDIUM','HARD','EXPERT'] },
  xpReward:    { type: Number, default: 100 },
  unlockScore: { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

// ─── Score Schema ─────────────────────────────────────────
const ScoreSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  levelId:     { type: Number, required: true },
  score:       { type: Number, required: true },
  correct:     { type: Number, default: 0 },
  total:       { type: Number, default: 0 },
  timeTaken:   { type: Number, default: 0 }, // seconds
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });

// ─── Leaderboard Schema ───────────────────────────────────
const LeaderboardSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username:    { type: String, required: true },
  totalScore:  { type: Number, default: 0 },
  levelsBeaten:{ type: Number, default: 0 },
  accuracy:    { type: Number, default: 0 },
  rank:        { type: Number },
  badge:       { type: String, default: 'RECRUIT' },
  updatedAt:   { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = {
  Level:       mongoose.model('Level', LevelSchema),
  Score:       mongoose.model('Score', ScoreSchema),
  Leaderboard: mongoose.model('Leaderboard', LeaderboardSchema),
};
