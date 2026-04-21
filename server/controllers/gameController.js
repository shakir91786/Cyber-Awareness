const Question = require('../models/Question');
const Level = require('../models/Level');
const Score = require('../models/Score');
const User = require('../models/User');
const Leaderboard = require('../models/Leaderboard');

// @desc    Get all levels
// @route   GET /api/game/levels
exports.getLevels = async (req, res, next) => {
  try {
    let levels = await Level.find({ isActive: true }).sort('order');

    // Fallback to static data if DB empty
    if (levels.length === 0) {
      levels = getStaticLevels();
    }

    const user = await User.findById(req.user.id);
    const levelsWithStatus = levels.map(lvl => {
      const l = lvl.toObject ? lvl.toObject() : lvl;
      return {
        ...l,
        isCompleted: user.completedLevels.includes(l.levelNumber || l.id),
        isUnlocked: (l.unlockScore || 0) <= user.totalScore || (l.levelNumber || l.id) === 1,
      };
    });

    res.json({ success: true, levels: levelsWithStatus });
  } catch (error) {
    next(error);
  }
};

// @desc    Get questions for a level
// @route   GET /api/game/levels/:levelId/questions
exports.getLevelQuestions = async (req, res, next) => {
  try {
    const { levelId } = req.params;
    let questions = await Question.find({ levelId: parseInt(levelId), isActive: true });

    if (questions.length === 0) {
      questions = getStaticQuestions(parseInt(levelId));
    }

    // Shuffle and limit to 5
    const shuffled = questions.sort(() => Math.random() - 0.5).slice(0, 5);

    // Don't send isCorrect to client — only send option text
    const sanitized = shuffled.map(q => {
      const qObj = q.toObject ? q.toObject() : q;
      return {
        ...qObj,
        options: qObj.options.map((o, i) => ({ text: o.text || o, index: i })),
        correctIndex: qObj.options.findIndex(o => o.isCorrect),
      };
    });

    res.json({ success: true, questions: sanitized, count: sanitized.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit level score
// @route   POST /api/game/submit
exports.submitScore = async (req, res, next) => {
  try {
    const { levelId, score, correctAnswers, totalQuestions, answers, timeBonus } = req.body;

    // Save score record
    const scoreRecord = await Score.create({
      userId: req.user.id,
      levelId,
      score,
      correctAnswers,
      totalQuestions,
      timeBonus: timeBonus || 0,
      answers: answers || [],
    });

    // Update user stats
    const user = await User.findById(req.user.id);
    user.totalScore += score;
    user.totalAttempts += totalQuestions;
    user.correctAnswers += correctAnswers;
    user.updateAccuracy();

    if (!user.completedLevels.includes(levelId)) {
      user.completedLevels.push(levelId);
    }

    // Award badges
    const newBadges = [];
    if (user.completedLevels.length === 1 && !user.badges.find(b => b.name === 'First Blood')) {
      user.badges.push({ name: 'First Blood' });
      newBadges.push('First Blood');
    }
    if (user.completedLevels.length >= 5 && !user.badges.find(b => b.name === 'Defender')) {
      user.badges.push({ name: 'Defender' });
      newBadges.push('Defender');
    }
    if (correctAnswers === totalQuestions && !user.badges.find(b => b.name === 'Perfect Score')) {
      user.badges.push({ name: 'Perfect Score' });
      newBadges.push('Perfect Score');
    }

    await user.save();

    // Update leaderboard
    await Leaderboard.findOneAndUpdate(
      { userId: req.user.id },
      {
        totalScore: user.totalScore,
        levelsCompleted: user.completedLevels.length,
        accuracy: user.accuracy,
        username: user.username,
      },
      { upsert: true, new: true }
    );

    // Update question stats
    if (answers && answers.length > 0) {
      for (const ans of answers) {
        if (ans.questionId) {
          await Question.findByIdAndUpdate(ans.questionId, {
            $inc: { timesAttempted: 1, ...(ans.isCorrect ? { timesCorrect: 1 } : {}) },
          });
        }
      }
    }

    res.json({
      success: true,
      message: 'Score submitted!',
      score: scoreRecord,
      newBadges,
      updatedUser: {
        totalScore: user.totalScore,
        completedLevels: user.completedLevels,
        accuracy: user.accuracy,
        badges: user.badges,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── Static fallback data ─────────────────────────────────
function getStaticLevels() {
  return [
    { id: 1, levelNumber: 1, name: 'Phishing Basics', description: 'Identify fake emails and suspicious links.', type: 'phishing', difficulty: 'EASY', xpReward: 100, unlockScore: 0, order: 1 },
    { id: 2, levelNumber: 2, name: 'Malware Detection', description: 'Spot fake alerts, dangerous downloads, popup attacks.', type: 'malware', difficulty: 'EASY', xpReward: 150, unlockScore: 0, order: 2 },
    { id: 3, levelNumber: 3, name: 'Social Engineering', description: 'Recognize manipulation tactics and OTP scams.', type: 'social', difficulty: 'MEDIUM', xpReward: 200, unlockScore: 100, order: 3 },
    { id: 4, levelNumber: 4, name: 'WiFi Threats', description: 'Identify evil twin APs and MITM attacks.', type: 'wifi', difficulty: 'MEDIUM', xpReward: 200, unlockScore: 150, order: 4 },
    { id: 5, levelNumber: 5, name: 'QR Code Attacks', description: 'Detect malicious QR codes in quishing campaigns.', type: 'qr', difficulty: 'MEDIUM', xpReward: 250, unlockScore: 200, order: 5 },
    { id: 6, levelNumber: 6, name: 'Ransomware Defense', description: 'Identify ransomware delivery methods.', type: 'malware', difficulty: 'HARD', xpReward: 300, unlockScore: 350, order: 6 },
    { id: 7, levelNumber: 7, name: 'Advanced Phishing', description: 'Spear phishing, CEO fraud, lookalike domains.', type: 'phishing', difficulty: 'HARD', xpReward: 350, unlockScore: 450, order: 7 },
    { id: 8, levelNumber: 8, name: 'Identity Theft', description: 'Credential stuffing, account takeover, SIM swapping.', type: 'social', difficulty: 'HARD', xpReward: 350, unlockScore: 600, order: 8 },
    { id: 9, levelNumber: 9, name: 'Zero-Day Scenarios', description: 'Real-world APT and zero-day exploit recognition.', type: 'malware', difficulty: 'EXPERT', xpReward: 500, unlockScore: 800, order: 9 },
    { id: 10, levelNumber: 10, name: 'Master Challenge', description: 'All threat types in a high-stakes finale.', type: 'mixed', difficulty: 'EXPERT', xpReward: 1000, unlockScore: 1000, order: 10 },
  ];
}

function getStaticQuestions(levelId) {
  const bank = {
    1: [
      { _id: 'p1', levelId: 1, type: 'phishing', question: "You receive an urgent email: 'Your PayPal account is limited! Verify at paypa1.secure-verify.com'. What do you do?", options: [{ text: 'Click the link immediately', isCorrect: false }, { text: 'Check sender email and report as phishing', isCorrect: true }, { text: 'Forward to friends to warn them', isCorrect: false }, { text: 'Reply asking for more details', isCorrect: false }], explanation: "The domain 'paypa1.secure-verify.com' uses '1' instead of 'l'. Legitimate PayPal emails come from @paypal.com only. Never click links in urgent emails — navigate directly.", difficulty: 'easy', points: 100 },
      { _id: 'p2', levelId: 1, type: 'phishing', question: "An email from 'support@amaz0n-security.com' says your account is suspended. The email looks perfect. What is the red flag?", options: [{ text: 'The email formatting', isCorrect: false }, { text: 'The domain uses 0 instead of o — amaz0n is not amazon', isCorrect: true }, { text: 'The word suspended', isCorrect: false }, { text: 'Nothing, it looks legitimate', isCorrect: false }], explanation: "Character substitution attacks replace letters with lookalike numbers (0→o, 1→l). Always verify the exact domain character by character. Hover over links to see the real URL.", difficulty: 'easy', points: 100 },
      { _id: 'p3', levelId: 1, type: 'phishing', question: "A LinkedIn message says 'We'd like to offer you a job! Send your SSN and bank details to verify.' You aren't job hunting. What do you do?", options: [{ text: 'Send the details — job opportunities are rare', isCorrect: false }, { text: 'Verify the recruiter and decline sharing sensitive info', isCorrect: false }, { text: 'Report the message as phishing/spam immediately', isCorrect: true }, { text: 'Ask for a phone interview first', isCorrect: false }], explanation: "No legitimate employer asks for SSN or bank details via LinkedIn message. This is classic identity theft phishing. Report immediately and block the sender.", difficulty: 'easy', points: 100 },
      { _id: 'p4', levelId: 1, type: 'phishing', question: "Hovering over an email link shows: http://google.com.malicious-site.ru/login. Is this a Google link?", options: [{ text: 'Yes, it starts with google.com', isCorrect: false }, { text: 'No — the actual domain is malicious-site.ru', isCorrect: true }, { text: 'It depends on the email content', isCorrect: false }, { text: 'Only if it uses HTTPS', isCorrect: false }], explanation: "URLs are read from the last dot before the first slash. The real domain is 'malicious-site.ru'. Everything before it is a subdirectory. google.com is just a subdomain/path on the attacker's server.", difficulty: 'medium', points: 120 },
      { _id: 'p5', levelId: 1, type: 'phishing', question: "An email says you won a $500 Amazon gift card and must claim it in 24 hours. You never entered any contest. What do you do?", options: [{ text: 'Click claim — what do you have to lose?', isCorrect: false }, { text: 'Delete it and report as phishing', isCorrect: true }, { text: 'Forward to Amazon customer service', isCorrect: false }, { text: 'Claim it using a temporary email', isCorrect: false }], explanation: "Fake prize emails are classic phishing lures. You cannot win contests you never entered. These collect personal data or install malware during the 'claiming' process.", difficulty: 'easy', points: 100 },
    ],
    2: [
      { _id: 'm1', levelId: 2, type: 'malware', question: "A browser popup says 'CRITICAL: 47 viruses detected! Download AntiVirus Pro NOW!' with a red warning and alarm sound. What do you do?", options: [{ text: 'Download the antivirus immediately', isCorrect: false }, { text: 'Close the tab and run your real antivirus', isCorrect: true }, { text: 'Call the support number shown', isCorrect: false }, { text: "Click 'Remove All Viruses' button", isCorrect: false }], explanation: "This is scareware. Real OS security alerts never appear in browser windows. Fake virus popups install actual malware when you interact with them. Force-close the tab and scan with your legitimate antivirus.", difficulty: 'easy', points: 100 },
      { _id: 'm2', levelId: 2, type: 'malware', question: "You download a free movie from a torrent site. The file is named 'Avengers.mp4.exe'. Should you open it?", options: [{ text: 'Yes, the movie might need a special codec', isCorrect: false }, { text: 'No — .exe files are programs, not videos. This is malware.', isCorrect: true }, { text: 'Yes, rename it to .mp4 first', isCorrect: false }, { text: 'Only if your antivirus does not flag it', isCorrect: false }], explanation: "Legitimate video files end in .mp4, .mkv, .avi. A .exe file is an executable program. The double extension is a classic malware disguise. Never run .exe files from untrusted sources.", difficulty: 'easy', points: 100 },
      { _id: 'm3', levelId: 2, type: 'malware', question: "A website asks to 'Allow notifications' with an aggressive popup. Clicking Allow enables the site to:", options: [{ text: 'Just send news updates', isCorrect: false }, { text: 'Push phishing links and fake virus alerts directly to your browser', isCorrect: true }, { text: 'Access your camera and microphone', isCorrect: false }, { text: 'Install software automatically', isCorrect: false }], explanation: "Malicious browser notifications bypass spam filters and can deliver phishing links, scam content, and fake virus alerts directly to your desktop even when the browser is closed.", difficulty: 'medium', points: 110 },
      { _id: 'm4', levelId: 2, type: 'malware', question: "An email attachment 'Invoice_Q4.xlsm' opens in Excel and prompts 'Enable Macros to view content'. What should you do?", options: [{ text: 'Enable macros — Excel needs them', isCorrect: false }, { text: 'Do NOT enable. Verify sender by phone before doing anything.', isCorrect: false }, { text: 'Forward to IT security and delete the email', isCorrect: true }, { text: 'Open it in Google Sheets instead', isCorrect: false }], explanation: "Malicious macros in Office files are one of the top malware delivery methods. If you were not expecting the file, forward to IT security immediately and delete it. Verify any unexpected invoices via a separate channel.", difficulty: 'medium', points: 120 },
      { _id: 'm5', levelId: 2, type: 'malware', question: "Your screen shows: 'Your files are encrypted. Pay 2 BTC to recover them. 72 hours.' What happened and what is your first action?", options: [{ text: 'Pay the ransom immediately', isCorrect: false }, { text: 'Disconnect from network immediately, then report to IT and restore from backups', isCorrect: true }, { text: 'Restart your computer', isCorrect: false }, { text: 'Negotiate with attackers for a lower price', isCorrect: false }], explanation: "You have been hit by ransomware. First: disconnect from network to stop lateral spread. Never pay (no guarantee, funds criminals). Report to security team. Restore from clean offline backups. Report to law enforcement.", difficulty: 'hard', points: 150 },
    ],
    3: [
      { _id: 's1', levelId: 3, type: 'social', question: "'This is Microsoft calling. We detected your computer sending viruses. Give us remote access to fix it.' What do you do?", options: [{ text: 'Grant remote access — they are Microsoft', isCorrect: false }, { text: 'Hang up immediately. Microsoft never makes unsolicited support calls.', isCorrect: true }, { text: 'Ask for their employee ID first', isCorrect: false }, { text: 'Let them connect but watch what they do', isCorrect: false }], explanation: "Microsoft, Apple, Google — none of them make unsolicited calls about infections. This is a tech support scam. They will install actual malware and charge for removal. Hang up and report to your national consumer protection agency.", difficulty: 'easy', points: 100 },
      { _id: 's2', levelId: 3, type: 'social', question: "Your CEO messages on WhatsApp: 'Emergency — buy $500 Google Play gift cards for a client deal. Send me the codes. I will reimburse.' What do you do?", options: [{ text: 'Buy the cards — it is your boss', isCorrect: false }, { text: 'Verify by calling your CEO on their known office number directly', isCorrect: true }, { text: 'Send a test $50 card first to verify', isCorrect: false }, { text: 'Reply asking for more details', isCorrect: false }], explanation: "Gift card scams are a top CEO fraud attack. No legitimate business payment is made via gift cards. Always verify urgent financial requests by calling the person directly on a number you already know — never call back the number that contacted you.", difficulty: 'medium', points: 120 },
      { _id: 's3', levelId: 3, type: 'social', question: "A caller claims to be your bank and says they need your OTP to 'pause your account' after detecting fraud. You receive an OTP. Do you share it?", options: [{ text: 'Yes — your bank is protecting your account', isCorrect: false }, { text: 'Never share OTPs. Hang up and call your bank directly.', isCorrect: true }, { text: 'Share only the first 3 digits', isCorrect: false }, { text: 'Ask them to verify themselves first', isCorrect: false }], explanation: "Banks NEVER ask for OTPs over phone calls. An OTP you receive is for YOUR authentication only. Sharing it hands attackers complete account access. Hang up immediately and call your bank using the number on your card.", difficulty: 'medium', points: 120 },
      { _id: 's4', levelId: 3, type: 'social', question: "A 'charity worker' asks for your bank account number to set up direct debit. Their ID looks professional. What do you do?", options: [{ text: 'Provide it — they have official ID', isCorrect: false }, { text: 'Verify charity registration independently, then donate via their official website', isCorrect: true }, { text: 'Refuse all charity requests', isCorrect: false }, { text: 'Give cash instead', isCorrect: false }], explanation: "Always verify charities via your government's official charity register. Donate through their verified website only. Professional-looking IDs can be faked. Never give banking details to anyone on the street.", difficulty: 'medium', points: 110 },
      { _id: 's5', levelId: 3, type: 'social', question: "A friend's Facebook account messages: 'I am stranded abroad, wallet stolen, please send $200 via Western Union.' What do you do?", options: [{ text: 'Send money — it is your friend', isCorrect: false }, { text: 'Call or text your friend on their actual phone number to verify', isCorrect: true }, { text: 'Send half to be safe', isCorrect: false }, { text: 'Ask them to verify via video call', isCorrect: false }], explanation: "Account takeover scams impersonate your contacts for emergency wire transfers. Always verify via a separate trusted channel (real phone call). Western Union and wire transfers are irreversible — a massive red flag.", difficulty: 'medium', points: 120 },
    ],
  };
  return bank[levelId] || bank[1];
}

module.exports = exports;
