import React, { createContext, useContext, useState, useRef } from 'react';
import { gameAPI } from '../utils/api';
import { useAuth } from './AuthContext';

const GameContext = createContext(null);

// ─── Built-in offline question bank ─────────────────────────────────────────
const OFFLINE_LEVELS = [
  { levelNumber:1,  name:'Phishing Basics',    description:'Identify fake emails and suspicious links.',         type:'phishing',  difficulty:'EASY',   xpReward:100,  unlockScore:0    },
  { levelNumber:2,  name:'Malware Detection',  description:'Spot fake alerts, dangerous downloads, and popups.', type:'malware',   difficulty:'EASY',   xpReward:150,  unlockScore:0    },
  { levelNumber:3,  name:'Social Engineering', description:'Recognize OTP scams, fake calls, impersonation.',    type:'social',    difficulty:'MEDIUM', xpReward:200,  unlockScore:100  },
  { levelNumber:4,  name:'WiFi Threats',        description:'Identify evil twin APs, rogue hotspots, MITM.',      type:'wifi',      difficulty:'MEDIUM', xpReward:200,  unlockScore:150  },
  { levelNumber:5,  name:'QR Code Attacks',     description:'Detect malicious QR codes used in quishing.',        type:'qr',        difficulty:'MEDIUM', xpReward:250,  unlockScore:200  },
  { levelNumber:6,  name:'Ransomware Defense',  description:'Identify ransomware delivery methods.',              type:'malware',   difficulty:'HARD',   xpReward:300,  unlockScore:350  },
  { levelNumber:7,  name:'Advanced Phishing',   description:'Spear phishing, CEO fraud, lookalike domains.',      type:'phishing',  difficulty:'HARD',   xpReward:350,  unlockScore:450  },
  { levelNumber:8,  name:'Identity Theft',      description:'Account takeover and SIM swapping.',                 type:'social',    difficulty:'HARD',   xpReward:350,  unlockScore:600  },
  { levelNumber:9,  name:'Zero-Day Scenarios',  description:'APT and zero-day exploit recognition.',              type:'malware',   difficulty:'EXPERT', xpReward:500,  unlockScore:800  },
  { levelNumber:10, name:'Master Challenge',    description:'Mixed threats — the ultimate finale.',               type:'mixed',     difficulty:'EXPERT', xpReward:1000, unlockScore:1000 },
];

const OFFLINE_QUESTIONS = {
  1:[
    {id:'p1',levelId:1,type:'phishing',difficulty:'EASY',points:100,question:"You receive an email: 'URGENT: Your PayPal account has been limited! Click here: paypa1.secure-verify.com'. What do you do?",options:["Click the link immediately to restore access","Check the sender email — report as phishing","Forward to friends to warn them","Reply asking for more details"],correct:1,explanation:"The domain 'paypa1.secure-verify.com' uses '1' instead of 'l'. Legitimate PayPal emails only come from @paypal.com. Never click links in urgent emails.",visual:{type:'email',from:'security@paypa1-verify.com',subject:'⚠️ Account Limited - Action Required',body:"Dear Customer,\n\nWe noticed unusual activity. Your account has been limited.\n\nClick here to restore access: paypa1.secure-verify.com\n\nPayPal Security Team"}},
    {id:'p2',levelId:1,type:'phishing',difficulty:'EASY',points:100,question:"Your bank emails: your card is blocked — call +1-800-FAKE-NUM within 2 hours. What's the red flag?",options:["The phone number format","The 2-hour urgency creates panic — a key phishing tactic","The email has your bank's logo","Nothing — it looks legitimate"],correct:1,explanation:"Urgency and time pressure are key social engineering tactics. Banks never threaten to close accounts via email with countdown timers. Call the number on the back of your card."},
    {id:'p3',levelId:1,type:'phishing',difficulty:'EASY',points:100,question:"A LinkedIn message says 'Send your SSN and bank details to verify your identity for a job offer.' What do you do?",options:["Send the details — job opportunities are rare","Verify the recruiter exists, then decline sharing sensitive info","Report the message as phishing/spam","Ask for a phone interview first"],correct:2,explanation:"No legitimate employer asks for SSN or bank details via LinkedIn message. This is identity theft phishing. Report it immediately."},
    {id:'p4',levelId:1,type:'phishing',difficulty:'EASY',points:100,question:"You hover over a link and see 'http://google.com.malicious-site.ru/login'. Is this a Google link?",options:["Yes — it starts with google.com","No — the actual domain is malicious-site.ru","It depends on the content","Only if it uses HTTPS"],correct:1,explanation:"URLs are read right-to-left from the first slash. The actual domain is 'malicious-site.ru'. 'google.com' is just a subdirectory path on the attacker's server."},
    {id:'p5',levelId:1,type:'phishing',difficulty:'EASY',points:100,question:"An email says you won a $500 Amazon gift card — claim in 24h. You never entered any contest. What do you do?",options:["Click claim — what do you have to lose?","Delete and report as phishing","Forward to Amazon customer service","Claim it but use a temporary email"],correct:1,explanation:"Fake prize emails are classic phishing. You cannot win contests you didn't enter. These collect personal info or install malware when you 'claim' the prize."},
  ],
  2:[
    {id:'m1',levelId:2,type:'malware',difficulty:'EASY',points:100,question:"A popup says: 'CRITICAL VIRUS DETECTED! Your PC has 47 viruses! Download AntiVirus Pro NOW!' What do you do?",options:["Download the antivirus immediately","Close the tab (force-quit if needed), run your real antivirus","Call the number shown on screen","Click 'Remove All Viruses'"],correct:1,explanation:"This is scareware — fake virus alerts that trick you into downloading actual malware. Real OS security alerts never appear in browser windows."},
    {id:'m2',levelId:2,type:'malware',difficulty:'EASY',points:100,question:"You download a 'free' movie from a torrent. The file is 'Avengers.mp4.exe'. Should you open it?",options:["Yes — might need a special codec","No — .exe files are not video files. This is almost certainly malware","Yes, rename it to .mp4 first","Only if antivirus doesn't flag it"],correct:1,explanation:"Legitimate video files end in .mp4, .mkv etc. A file ending in .exe is an executable program. This is a classic malware disguise. Never run .exe files from untrusted sources."},
    {id:'m3',levelId:2,type:'malware',difficulty:'EASY',points:100,question:"A website asks you to 'Allow notifications'. If you click Allow on a malicious site, what can happen?",options:["Nothing — just news updates","The site can push phishing links and fake virus alerts to your browser","Your camera may be accessed","Files could be encrypted"],correct:1,explanation:"Malicious browser notifications bypass spam filters and can push fake virus alerts and phishing links directly to your device even when the browser is closed."},
    {id:'m4',levelId:2,type:'malware',difficulty:'MEDIUM',points:120,question:"An Excel file 'Invoice_Q4.xlsm' asks you to 'Enable Macros' when opened. What do you do?",options:["Enable macros — Excel needs them","Do NOT enable macros. Contact sender by phone to verify.","Open it in Google Sheets","Forward to IT and delete it"],correct:3,explanation:"Malicious macros in Office files are one of the most common malware delivery methods. If you weren't expecting the file, never enable macros. Forward to IT."},
    {id:'m5',levelId:2,type:'malware',difficulty:'MEDIUM',points:120,question:"You see: 'Your files have been encrypted. Pay 2 BTC to recover them. 72 hours.' What do you do?",options:["Pay the ransom immediately","Disconnect from network, report to IT, restore from clean backups","Restart your computer","Negotiate a lower price"],correct:1,explanation:"Ransomware encrypts your files for extortion. First: disconnect from network (stop spread). Don't pay — no guarantee and it funds criminals. Report to security team. Restore from offline backups."},
  ],
  3:[
    {id:'s1',levelId:3,type:'social',difficulty:'MEDIUM',points:120,question:"A call: 'Hello, this is Microsoft. We detected your computer sending viruses. Give us remote access to fix it.' What do you do?",options:["Give them remote access — they're Microsoft!","Hang up immediately. Microsoft never makes unsolicited support calls.","Ask for their employee ID first","Let them connect but watch what they do"],correct:1,explanation:"Microsoft never calls users unsolicited about virus infections. This is a tech support scam — they'll install actual malware and charge for 'removal'. Hang up and report to FTC.",visual:{type:'chat',name:'Microsoft Support (+1-800-642-7676)',msg:"Hello! This is Microsoft Support. We have detected that your computer is sending error reports and may be infected. We need to access your computer remotely to fix this. Please allow us in immediately."}},
    {id:'s2',levelId:3,type:'social',difficulty:'MEDIUM',points:120,question:"Your 'CEO' WhatsApps: 'Emergency — buy $500 Google Play gift cards for a client and send the codes. Time sensitive!' What do you do?",options:["Buy the cards — it's your boss","Verify by calling your CEO's known number directly","Send a test $50 card first","Reply asking for more details"],correct:1,explanation:"Gift card scams are extremely common CEO fraud attacks. Legitimate business payments are never made via gift cards. Always verify urgent financial requests by calling the person directly.",visual:{type:'chat',name:'CEO - James',msg:"Hi, urgent request. I need you to buy Google Play gift cards worth $500. Client deal closing. I'll explain later. Time sensitive!"}},
    {id:'s3',levelId:3,type:'social',difficulty:'MEDIUM',points:120,question:"Your bank calls claiming suspicious transactions and needs your OTP to 'pause your account for safety'. You receive an OTP. Do you share it?",options:["Yes — your bank needs to verify you","Never share OTPs. Hang up and call your bank's official number.","Only share the first 3 digits","Ask them to send it by email first"],correct:1,explanation:"Banks NEVER ask for OTPs over phone calls. An OTP you receive is for YOUR authentication only. Sharing it hands attackers full account access. Hang up and call your bank directly."},
    {id:'s4',levelId:3,type:'social',difficulty:'MEDIUM',points:120,question:"A friend's Facebook messages you: 'I'm stranded abroad, wallet stolen. Can you send $200 via Western Union?' What do you do?",options:["Send the money — it's your friend","Call or text your friend on their actual phone number to verify","Send half to be safe","Ask them to prove identity via video call"],correct:1,explanation:"Account takeover scams impersonate your contacts to request emergency wire transfers. Always verify via a separate trusted channel (real phone call). Western Union transfers are irreversible."},
    {id:'s5',levelId:3,type:'social',difficulty:'MEDIUM',points:120,question:"A 'charity' canvasser asks for your bank account number to 'set up direct debit'. Their ID looks professional. What do you do?",options:["Provide it — they have an official ID badge","Ask for their charity registration number, verify online, donate via official website","Refuse all unsolicited charity requests","Give cash instead"],correct:1,explanation:"Always verify charities independently. Look up the registration number on your government's charity database. Donate through their verified official website — never hand details to strangers."},
  ],
  4:[
    {id:'w1',levelId:4,type:'wifi',difficulty:'MEDIUM',points:150,question:"At a café, you see 'CoffeeShop_WiFi' and 'CoffeeShop WiFi Free'. Which might be the evil twin attack?",options:["Both are safe","'CoffeeShop WiFi Free' — slight name difference could indicate a rogue AP","'CoffeeShop_WiFi' — underscores are suspicious","Neither — pick the stronger signal"],correct:1,explanation:"Evil Twin attacks use nearly identical network names to lure victims onto attacker-controlled APs. Always verify the exact network name with staff. 'Free' variants are a common lure."},
    {id:'w2',levelId:4,type:'wifi',difficulty:'MEDIUM',points:150,question:"Your laptop auto-connects to 'Home_Network' while at the airport. Why is this dangerous?",options:["It wastes battery","Attackers create rogue APs with common names to intercept auto-connecting devices","Airport networks are monitored","It slows your connection"],correct:1,explanation:"Auto-connect to saved networks is exploited via the Karma attack — rogue APs broadcast common SSIDs your device has saved. Disable auto-connect to public networks and use a VPN."},
    {id:'w3',levelId:4,type:'wifi',difficulty:'HARD',points:180,question:"On hotel WiFi, your browser shows a certificate warning for your banking site. What do you do?",options:["Click 'Proceed Anyway' — hotel WiFi has quirks","Disconnect immediately — you may be in a MITM attack. Use cellular data.","Clear browser cache and try again","Use incognito mode"],correct:1,explanation:"Certificate warnings on known secure sites on public WiFi strongly indicate a Man-in-the-Middle attack. The attacker may be intercepting your traffic. Disconnect immediately and use mobile data."},
    {id:'w4',levelId:4,type:'wifi',difficulty:'MEDIUM',points:150,question:"A coffee shop captive portal asks for your email, phone number, AND date of birth to access WiFi. Is this normal?",options:["Yes — for age verification","Excessive data collection is suspicious. Use a VPN or mobile data.","Give a fake email only","This is required by law"],correct:1,explanation:"Legitimate captive portals rarely require sensitive personal data. This data could be harvested and sold. At minimum use a burner email — or better, use mobile data or a VPN."},
  ],
  5:[
    {id:'q1',levelId:5,type:'qr',difficulty:'MEDIUM',points:150,question:"You see a QR code sticker on a parking meter labeled 'Pay for parking here'. What should you check before scanning?",options:["Nothing — QR codes are safe","Check if it's a sticker over the original. Verify official city branding. Preview URL before visiting.","Scan and pay — it's a parking meter","Ask someone nearby if they used it"],correct:1,explanation:"QR code sticker attacks (quishing) place malicious codes over legitimate ones. Always check for signs of tampering and verify the destination URL before visiting."},
    {id:'q2',levelId:5,type:'qr',difficulty:'MEDIUM',points:150,question:"A restaurant QR menu shows URL 'r3staurant-m3nu.com'. Is this safe?",options:["Yes — restaurants use third-party menu services","Be cautious — character substitutions (3 instead of e). Verify with staff.","Only if it starts with HTTPS","Yes, restaurant QR codes are always safe"],correct:1,explanation:"Character substitution in URLs (3 for 'e', 1 for 'l') is typosquatting. Always preview the URL destination before visiting, especially for payment-related QR codes."},
    {id:'q3',levelId:5,type:'qr',difficulty:'MEDIUM',points:150,question:"An email from 'Apple Support' has a QR code: 'Scan to verify your Apple ID due to suspicious login'. What do you do?",options:["Scan it — Apple needs to verify your account","Delete the email. This is QR phishing. Go directly to appleid.apple.com.","Scan but don't enter any info","Reply to verify it's from Apple first"],correct:1,explanation:"Sending QR codes via email to 'verify accounts' is quishing — designed to bypass email security filters. Legitimate companies never send QR codes for account verification."},
  ],
  6:[
    {id:'r1',levelId:6,type:'malware',difficulty:'HARD',points:200,question:"An email 'Invoice attached' contains a .zip with 'Invoice.pdf.js' inside. Opening it triggers ransomware. What was the delivery method?",options:["Macro-enabled document","JavaScript dropper disguised as PDF in a zip archive","Browser exploit","USB drive"],correct:1,explanation:"Double extensions hide the true file type (.js not .pdf). JavaScript files can execute system commands and download ransomware. Always enable 'show file extensions' in your OS."},
    {id:'r2',levelId:6,type:'malware',difficulty:'HARD',points:200,question:"Your company is hit by ransomware. As IT admin, what's your FIRST priority?",options:["Pay the ransom to minimize downtime","Isolate infected systems by disconnecting from the network immediately","Run antivirus on all machines","Notify employees by email from affected systems"],correct:1,explanation:"Network isolation is the critical first step to prevent ransomware from spreading laterally. After isolation: preserve forensic evidence, activate incident response plan, restore from clean backups."},
  ],
  7:[
    {id:'a1',levelId:7,type:'phishing',difficulty:'HARD',points:200,question:"You receive an email from 'support@micrоsoft.com' (Cyrillic 'о') warning about account suspension. Your email client shows it as 'microsoft.com'. What is this?",options:["A legitimate Microsoft email","A homograph/IDN attack using Cyrillic characters that look identical to Latin letters","A display bug in your email client","An email from Microsoft's Russian support team"],correct:1,explanation:"IDN homograph attacks use Unicode characters from other alphabets that look identical to Latin letters. Always check the actual domain in email headers, not just the display name."},
    {id:'a2',levelId:7,type:'phishing',difficulty:'HARD',points:200,question:"Your CFO's exact email sends: 'Wire $85,000 to this new vendor account for the merger. Keep this confidential.' What is this?",options:["A legitimate urgent business request","Business Email Compromise (BEC) — verify via phone call before any wire transfer","Ransomware preparation","A test from IT"],correct:1,explanation:"BEC/CEO fraud costs businesses billions annually. ANY wire transfer request must be verified via a direct phone call to the executive's known number. 'Keep it confidential' is a major red flag."},
  ],
  8:[
    {id:'id1',levelId:8,type:'social',difficulty:'HARD',points:220,question:"You get a text: 'Your Google account was accessed from Russia. Reply STOP to block access.' They then ask for your 2FA code. What's happening?",options:["Google is protecting your account","SIM swap/account takeover — attackers triggered a real 2FA code and tricked you into sharing it","A false positive security alert","Your account is already compromised"],correct:1,explanation:"This is a real-time 2FA interception attack. By replying, you confirm your number is active. They initiate a real login, trigger your 2FA, and trick you into texting them the code. Use authenticator apps instead of SMS."},
    {id:'id2',levelId:8,type:'social',difficulty:'HARD',points:220,question:"A caller claims to be from your mobile carrier: 'We're upgrading your SIM. Confirm your PIN and last 4 digits of your SSN.' What do you do?",options:["Provide the info — it's your carrier calling","Hang up and call your carrier directly from their official website number","Ask them to verify themselves first","Provide only the account PIN"],correct:1,explanation:"This is a SIM swap setup. With your PIN and partial SSN, attackers can transfer your phone number to their SIM, bypassing all SMS-based 2FA. Your carrier will never call to ask for this."},
  ],
  9:[
    {id:'z1',levelId:9,type:'malware',difficulty:'EXPERT',points:300,question:"Your security scanner shows an unusual process communicating on port 4444 with an external IP at irregular 20-30 minute intervals. What does this suggest?",options:["A software update process","Command and Control (C2) beaconing — your system may be part of a botnet","A legitimate cloud sync service","Port 4444 is used by common applications"],correct:1,explanation:"Irregular beaconing on non-standard ports (4444 is associated with Metasploit) to external IPs is a classic C2 indicator. Isolate the system immediately and capture network traffic for forensics."},
    {id:'z2',levelId:9,type:'malware',difficulty:'EXPERT',points:300,question:"A zero-day vulnerability is announced in your VPN software with CVSS score 9.8. No patch exists yet. What do you do?",options:["Wait for the official patch — only patched solutions are trusted","Implement workarounds: disable vulnerable features, restrict access, increase monitoring, consider alternative VPN","Apply an unofficial community patch","Do nothing — zero-days rarely affect small organizations"],correct:1,explanation:"For critical zero-days without patches, defense-in-depth is key: reduce attack surface, implement compensating controls, increase monitoring, and apply the vendor patch immediately when released."},
  ],
  10:[
    {id:'mc1',levelId:10,type:'phishing',difficulty:'EXPERT',points:400,question:"An email contains your full name, employer, and role — then asks you to review a 'contract' at a convincing URL. This personalization indicates:",options:["The email is legitimate because it has your details","Spear phishing using OSINT-gathered data from LinkedIn/public sources","A breach of your company's database","A recruiter email"],correct:1,explanation:"Spear phishing uses personally identifiable information to appear credible. This data is harvested from LinkedIn, company websites, data breaches, and social media. Personalization does not equal legitimacy."},
    {id:'mc2',levelId:10,type:'social',difficulty:'EXPERT',points:400,question:"An attacker calls your helpdesk pretending to be a new employee locked out. They have the employee's name and start date. What should helpdesk do?",options:["Reset the account — they have key details","Follow identity verification protocol: require manager approval + in-person ID, never reset over phone alone","Ask security questions like 'mother's maiden name'","Check if their voice sounds suspicious"],correct:1,explanation:"Social engineers research targets to gather legitimizing info. Helpdesks are prime attack vectors. Strict identity verification protocols must never be bypassed under time pressure."},
    {id:'mc3',levelId:10,type:'malware',difficulty:'EXPERT',points:400,question:"You find a USB drive in your company parking lot labeled 'Executive Salaries Q4'. What do you do?",options:["Plug it in a personal device to check","Submit it to IT/Security without plugging it in anywhere","Check it on an air-gapped machine","Format it and keep it"],correct:1,explanation:"'USB drop' attacks are a proven technique. The label maximizes curiosity. Submit to security team who will analyze it safely. Never plug in found USB drives."},
  ],
};

// Persist scores offline
const SCORES_KEY = 'cg_scores';
const saveScore  = (entry) => {
  try {
    const scores = JSON.parse(localStorage.getItem(SCORES_KEY) || '[]');
    scores.unshift(entry);
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores.slice(0, 50)));
  } catch {}
};
// ─────────────────────────────────────────────────────────────────────────────

export const GameProvider = ({ children }) => {
  const { updateUser, user } = useAuth();

  const [levels,         setLevels]         = useState([]);
  const [currentLevel,   setCurrentLevel]   = useState(null);
  const [questions,      setQuestions]      = useState([]);
  const [currentQIdx,    setCurrentQIdx]    = useState(0);
  const [sessionScore,   setSessionScore]   = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal,   setSessionTotal]   = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback,   setShowFeedback]   = useState(false);
  const [answerResult,   setAnswerResult]   = useState(null);
  const [timer,          setTimer]          = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [levelResults,   setLevelResults]   = useState([]);
  const [gamePhase,      setGamePhase]      = useState('idle');
  const [loading,        setLoading]        = useState(false);

  const timerRef     = useRef(null);
  const startTimeRef = useRef(null);

  // Re-compute locked/completed status whenever user changes
  const buildLevels = (raw, u) => {
    const completed = u?.completedLevels || [];
    const score     = u?.totalScore || 0;
    return raw.map(l => ({
      ...l,
      completed: completed.includes(l.levelNumber),
      locked: l.unlockScore > score && l.levelNumber > 1,
    }));
  };

  const fetchLevels = async () => {
    setLoading(true);
    try {
      const { data } = await gameAPI.getLevels();
      setLevels(buildLevels(data.levels, user));
    } catch {
      setLevels(buildLevels(OFFLINE_LEVELS, user));
    } finally {
      setLoading(false);
    }
  };

  const startLevel = async (level) => {
    setLoading(true);
    try {
      let qs;
      try {
        const { data } = await gameAPI.getLevelQuestions(level.levelNumber);
        qs = data.questions;
      } catch {
        qs = (OFFLINE_QUESTIONS[level.levelNumber] || OFFLINE_QUESTIONS[1])
              .map(q => ({ ...q, _id: q.id }));
      }
      // Shuffle
      qs = [...qs].sort(() => Math.random() - 0.5);

      setCurrentLevel(level);
      setQuestions(qs);
      setCurrentQIdx(0);
      setSessionScore(0);
      setSessionCorrect(0);
      setSessionTotal(0);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setAnswerResult(null);
      setLevelResults([]);
      setGamePhase('playing');
      startTimerFn();
    } finally {
      setLoading(false);
    }
  };

  const startTimerFn = () => {
    clearInterval(timerRef.current);
    setTimer(30);
    startTimeRef.current = Date.now();
    setIsTimerRunning(true);
    timerRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsTimerRunning(false);
          // Use functional update to avoid stale closure
          setShowFeedback(sf => {
            if (!sf) {
              setSelectedAnswer(-1);
              setAnswerResult({ correct: false, points: 0, timedOut: true });
              setSessionTotal(t => t + 1);
              setLevelResults(r => {
                return [...r, { question: '', correct: false, points: 0 }];
              });
              return true;
            }
            return sf;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const submitAnswer = async (questionId, selectedIdx, timeLeft) => {
    if (showFeedback) return;
    clearInterval(timerRef.current);
    setIsTimerRunning(false);
    setSelectedAnswer(selectedIdx);

    const q = questions[currentQIdx];
    let result;

    try {
      const { data } = await gameAPI.submitAnswer({ questionId, selectedAnswer: selectedIdx, timeLeft });
      result = data;
    } catch {
      const correct = selectedIdx === q.correct;
      const points  = correct ? Math.max(10, Math.floor((timeLeft / 30) * (q.points || 100))) : 0;
      result = { correct, points, correctAnswer: q.correct, explanation: q.explanation };
    }

    setAnswerResult(result);
    setShowFeedback(true);
    setSessionTotal(prev => prev + 1);
    if (result.correct) {
      setSessionScore(prev => prev + result.points);
      setSessionCorrect(prev => prev + 1);
    }
    setLevelResults(prev => [...prev, {
      question: q.question,
      correct:  result.correct,
      points:   result.points || 0,
    }]);
  };

  const nextQuestion = () => {
    if (currentQIdx < questions.length - 1) {
      setCurrentQIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setAnswerResult(null);
      startTimerFn();
    } else {
      finishLevel();
    }
  };

  const finishLevel = async () => {
    clearInterval(timerRef.current);
    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    setGamePhase('complete');

    // Update user score locally (instant)
    const curScore   = sessionScore;
    const curCorrect = sessionCorrect;
    const curTotal   = sessionTotal;
    const newTotal   = (user?.totalScore || 0) + curScore;
    const prevLevels = user?.completedLevels || [];
    const lvlId      = currentLevel.levelNumber;
    const newLevels  = prevLevels.includes(lvlId) ? prevLevels : [...prevLevels, lvlId];
    const newBadges  = [...(user?.badges || [])];
    if (newLevels.length >= 1  && !newBadges.includes('FIRST_BLOOD')) newBadges.push('FIRST_BLOOD');
    if (newLevels.length >= 5  && !newBadges.includes('DEFENDER'))    newBadges.push('DEFENDER');
    if (newLevels.length >= 10 && !newBadges.includes('MASTERMIND'))  newBadges.push('MASTERMIND');
    if (curCorrect === curTotal && curTotal > 0 && !newBadges.includes('PERFECT')) newBadges.push('PERFECT');

    updateUser({
      totalScore: newTotal, completedLevels: newLevels, badges: newBadges,
      totalAttempts: (user?.totalAttempts || 0) + curTotal,
      totalCorrect:  (user?.totalCorrect  || 0) + curCorrect,
    });
    saveScore({ levelId: lvlId, score: curScore, correct: curCorrect, total: curTotal, timeTaken, completedAt: new Date().toISOString() });

    // Try API too
    try {
      await gameAPI.completeLevel(lvlId, { score: curScore, correct: curCorrect, total: curTotal, timeTaken });
    } catch { /* offline — local update already done */ }
  };

  const resetGame = () => {
    clearInterval(timerRef.current);
    setCurrentLevel(null);
    setQuestions([]);
    setCurrentQIdx(0);
    setSessionScore(0);
    setGamePhase('idle');
  };

  return (
    <GameContext.Provider value={{
      levels, currentLevel, questions, currentQIdx,
      sessionScore, sessionCorrect, sessionTotal,
      selectedAnswer, showFeedback, answerResult,
      timer, isTimerRunning, levelResults, gamePhase, loading,
      fetchLevels, startLevel, submitAnswer, nextQuestion, resetGame,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
};
