const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  levelId: { type: Number, required: true, min: 1, max: 10 },
  type: {
    type: String, required: true,
    enum: ['phishing', 'malware', 'social', 'wifi', 'qr', 'ransomware', 'identity'],
  },
  question: { type: String, required: true, trim: true },
  visual: {
    type: { type: String, enum: ['email', 'chat', 'popup', 'website', 'qr', null] },
    data: { type: mongoose.Schema.Types.Mixed },
  },
  options: [{
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
  }],
  explanation: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'expert'], default: 'medium' },
  points: { type: Number, default: 100 },
  timeLimit: { type: Number, default: 30 },
  tags: [String],
  timesAttempted: { type: Number, default: 0 },
  timesCorrect: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

questionSchema.virtual('correctRate').get(function () {
  if (this.timesAttempted === 0) return 0;
  return Math.round((this.timesCorrect / this.timesAttempted) * 100);
});

module.exports = mongoose.model('Question', questionSchema);
