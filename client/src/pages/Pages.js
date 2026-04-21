import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { leaderboardAPI, adminAPI, userAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';

// ════════════════════════════════════════════════════════════
// LEARN PAGE
// ════════════════════════════════════════════════════════════
const CASE_STUDIES = [
  { id:1,  cat:'Phishing',           title:'Twitter Bitcoin Hack (2020)',         scenario:'High-profile accounts (Obama, Gates, Musk) tweeted Bitcoin scams.', attack:'Attackers used vishing to trick Twitter employees into revealing admin credentials, then hijacked verified accounts.', prevention:'Implement hardware security keys (FIDO2) for admin access. Separate privileged access from daily operations.' },
  { id:2,  cat:'Ransomware',         title:'Colonial Pipeline Attack (2021)',      scenario:'The largest US fuel pipeline shut down for 5 days causing east-coast fuel shortages.', attack:'DarkSide used a compromised VPN password found in a data breach dump. The account lacked MFA. One credential — entire pipeline shut down.', prevention:'Mandate MFA on ALL remote access. Monitor dark web for leaked credentials. Network segmentation between OT/IT systems.' },
  { id:3,  cat:'Social Engineering', title:'MGM Resorts Breach (2023)',           scenario:'A 10-minute LinkedIn search and phone call cost MGM $100 million.', attack:"Attackers found an MGM employee on LinkedIn, called the helpdesk impersonating them, got their account reset, then deployed ransomware across MGM's network.", prevention:'Strict helpdesk identity verification. Never reset accounts based on phone calls alone. Require manager approval + in-person ID.' },
  { id:4,  cat:'Phishing',           title:'Google & Facebook Wire Fraud ($100M)',scenario:'A Lithuanian man fraudulently obtained over $100M from Google and Facebook over 2 years.', attack:'Evaldas Rimasauskas set up a fake company impersonating Quanta Computer. Sent fake invoices — both companies paid them.', prevention:'Verify wire transfer recipients via separate channels. Dual-authorization for large payments. Verify supplier banking changes in person or by calling known numbers.' },
  { id:5,  cat:'Malware',            title:'NotPetya (2017) - $10B Damage',       scenario:'Started as a Ukrainian tax software update and spread globally, crippling Maersk, Merck, and FedEx.', attack:'Supply chain attack: attackers compromised MeDoc software update server. 12,500 companies received NotPetya ransomware. It spread via EternalBlue exploit.', prevention:'Verify software update signatures. Network segmentation prevents lateral movement. Offline backups are essential.' },
  { id:6,  cat:'Social Engineering', title:'SolarWinds Supply Chain (2020)',      scenario:'Sophisticated nation-state attackers compromised SolarWinds, distributing malware to 18,000 organizations.', attack:"Attackers modified SolarWinds Orion build system to inject malicious code. The trojanized update was digitally signed and distributed to customers.", prevention:'Build pipeline integrity verification. Monitor unusual authentication patterns. Zero-trust architecture limits supply chain blast radius.' },
  { id:7,  cat:'Phishing',           title:'Ubiquiti Wire Fraud ($46.7M)',         scenario:"Finance employee tricked into wiring $46.7M to attacker-controlled accounts.", attack:'CEO fraud — attacker impersonated CEO and legal counsel via email, pressured finance to execute a series of wire transfers.', prevention:'Out-of-band verification for all wire transfers. No exceptions for urgency or authority. Dual approval for large transactions.' },
  { id:8,  cat:'Malware',            title:'WannaCry Ransomware (2017)',           scenario:'Ransomware infected 200,000 systems across 150 countries including the UK NHS.', attack:'Exploited EternalBlue SMB vulnerability (stolen NSA exploit) for rapid worm-like propagation across unpatched Windows systems.', prevention:'Patch management is critical. Enable Windows Update. Disable SMBv1. Network segmentation stops lateral movement.' },
  { id:9,  cat:'Social Engineering', title:'Shark Tank Star Loses $400K',         scenario:'Barbara Corcoran was tricked out of $400,000 via email impersonation.', attack:"Her assistant's email was spoofed. A fake 'real estate investment' email was sent requesting a wire transfer — approved by her assistant.", prevention:'Email authentication (DMARC, SPF, DKIM). Verify any wire transfer request by calling the requestor directly.' },
  { id:10, cat:'Ransomware',         title:'Kaseya VSA Attack (2021)',             scenario:'REvil ransomware group exploited Kaseya VSA to deploy ransomware to 1,500+ businesses.', attack:'Zero-day vulnerability in Kaseya VSA remote management software — pushed ransomware to all managed endpoints simultaneously.', prevention:'Vendor risk management. Limit RMM tool internet exposure. Rapid patching windows for critical vulnerabilities.' },
];

export const LearnPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [expanded, setExpanded]   = useState(null);
  const cats = ['All', 'Phishing', 'Malware', 'Ransomware', 'Social Engineering'];
  const catColor = { Phishing: 'var(--red)', Malware: 'var(--amber)', Ransomware: 'var(--purple)', 'Social Engineering': 'var(--blue)' };

  const filtered = CASE_STUDIES.filter(c => activeTab === 0 || c.cat === cats[activeTab]);

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container-md">
        <div className="section-title animate-fade">CYBER THREAT INTELLIGENCE</div>
        <div className="tabs animate-fade">
          {cats.map((c, i) => <button key={c} className={`tab ${activeTab === i ? 'active' : ''}`} onClick={() => setActiveTab(i)}>{c}</button>)}
        </div>
        {filtered.map(c => {
          const col = catColor[c.cat] || 'var(--text2)';
          const isOpen = expanded === c.id;
          return (
            <div key={c.id} className="card animate-fade mb-2" style={{ cursor: 'pointer', borderColor: isOpen ? 'var(--green3)' : 'var(--border)' }} onClick={() => setExpanded(isOpen ? null : c.id)}>
              <span style={{ background: `${col}22`, color: col, border: `1px solid ${col}55`, padding: '0.15rem 0.55rem', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: '0.68rem', marginBottom: '0.5rem', display: 'inline-block' }}>{c.cat}</span>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.9rem', color: 'var(--green)', marginBottom: '0.4rem', letterSpacing: 1 }}>{c.title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>{c.scenario.substring(0, 100)}{c.scenario.length > 100 ? '...' : ''}</div>
              {isOpen && (
                <div className="animate-fade" style={{ marginTop: '0.9rem', borderTop: '1px solid var(--border)', paddingTop: '0.9rem' }}>
                  {[['▼ ATTACK VECTOR', c.attack, 'var(--red)'], ['▲ PREVENTION', c.prevention, 'var(--green2)']].map(([title, content, color]) => (
                    <div key={title} style={{ marginBottom: '0.8rem' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color, marginBottom: '0.3rem', letterSpacing: 1 }}>{title}</div>
                      <div style={{ fontSize: '0.83rem', color: 'var(--text2)', lineHeight: 1.6 }}>{content}</div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text3)', marginTop: '0.4rem' }}>{isOpen ? '▲ COLLAPSE' : '▶ EXPAND CASE STUDY'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// LEADERBOARD PAGE
// ════════════════════════════════════════════════════════════
export const LeaderboardPage = () => {
  const { user } = useAuth();
  const [board, setBoard]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaderboardAPI.get()
      .then(r => setBoard(r.data.leaderboard || []))
      .catch(() => {
        // Offline fallback mock data + current user
        const saved = JSON.parse(localStorage.getItem('cyberguard_user') || '{}');
        const mock = [
          {rank:1,username:'CyberWolf_99',totalScore:9850,levelsBeaten:10,badge:'GRANDMASTER',accuracy:96,isCurrentUser:false},
          {rank:2,username:'SecurePhantom',totalScore:8920,levelsBeaten:10,badge:'EXPERT',accuracy:91,isCurrentUser:false},
          {rank:3,username:'NullPtr_Hacker',totalScore:8340,levelsBeaten:9,badge:'EXPERT',accuracy:88,isCurrentUser:false},
          {rank:4,username:'ByteSlayer',totalScore:7650,levelsBeaten:9,badge:'ANALYST',accuracy:85,isCurrentUser:false},
          {rank:5,username:'0xDef3nder',totalScore:7200,levelsBeaten:8,badge:'ANALYST',accuracy:82,isCurrentUser:false},
        ];
        if (saved.username && (saved.totalScore || 0) > 0) {
          const sc = saved.totalScore || 0;
          const badge = sc < 200 ? 'RECRUIT' : sc < 500 ? 'AGENT' : sc < 1000 ? 'SPECIALIST' : sc < 2000 ? 'ANALYST' : 'EXPERT';
          mock.push({ rank: mock.length + 1, username: saved.username, totalScore: sc, levelsBeaten: (saved.completedLevels || []).length, badge, accuracy: saved.totalAttempts > 0 ? Math.round((saved.totalCorrect / saved.totalAttempts) * 100) : 0, isCurrentUser: true });
          mock.sort((a, b) => b.totalScore - a.totalScore).forEach((r, i) => r.rank = i + 1);
        }
        setBoard(mock);
      })
      .finally(() => setLoading(false));
  }, []);

  const medals = ['🥇','🥈','🥉'];
  const userRank = board.findIndex(r => r.isCurrentUser) + 1;

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container-md">
        <div className="section-title animate-fade">GLOBAL RANKINGS</div>
        <div className="card animate-fade mb-3" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text2)' }}>
          Your rank: <span style={{ color: 'var(--green)' }}>#{userRank || 'N/A'}</span>
          {' '}with <span style={{ color: 'var(--amber)' }}>{(user?.totalScore || 0).toLocaleString()} pts</span>
        </div>

        {loading ? <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>LOADING RANKINGS...</div> : (
          board.map(r => (
            <div key={r.rank} className="card animate-fade mb-1 flex items-center gap-2"
              style={{ borderColor: r.rank === 1 ? 'var(--amber)' : r.rank === 2 ? '#888' : r.rank === 3 ? '#cd7f32' : 'var(--border)', background: r.isCurrentUser ? 'rgba(0,255,136,0.04)' : undefined, padding: '0.75rem 1rem' }}>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.1rem', minWidth: 38, textAlign: 'center', color: r.rank <= 3 ? [,'var(--amber)','#ccc','#cd7f32'][r.rank] : 'var(--text3)' }}>
                {r.rank <= 3 ? medals[r.rank - 1] : r.rank}
              </div>
              <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: r.isCurrentUser ? 'var(--green)' : 'var(--text)' }}>
                {r.username} {r.isCurrentUser && <span style={{ color: 'var(--green2)', fontSize: '0.7rem' }}>[YOU]</span>}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text3)' }}>Lv.{r.levelsBeaten}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text2)' }}>{r.accuracy}%</div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', background: 'rgba(0,255,136,0.08)', color: 'var(--green2)', border: '1px solid var(--green4)', padding: '0.1rem 0.45rem', borderRadius: 3 }}>{r.badge}</span>
              <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.95rem', color: 'var(--green)', minWidth: 70, textAlign: 'right' }}>{r.totalScore.toLocaleString()}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// CHAT SIMULATION PAGE
// ════════════════════════════════════════════════════════════
const CHAT_SCENARIO = {
  name: 'Unknown +1-555-0192',
  messages: [
    { text: "Hello! I'm calling about your Amazon order #1043981. There's a suspicious $299 charge on your account. Please confirm your details to cancel it." },
    { text: "I need your Amazon password and the OTP we just sent to your phone to process the cancellation immediately." },
    { text: "⚠️ This is urgent — the charge will finalize in 5 minutes if you don't provide the OTP code now!" },
  ],
  choices: [
    { label: 'Share OTP Code',     result: 'wrong',   color: 'btn-danger',  msg: "❌ You shared your OTP. The attacker now has full access to your Amazon account and payment methods. Amazon NEVER asks for OTPs via phone calls." },
    { label: 'Hang Up',            result: 'correct', color: 'btn-primary', msg: "✅ Correct! Amazon never requests OTPs via phone. You protected your account. If concerned, go directly to amazon.com or call the official support number." },
    { label: 'Ask for Callback #', result: 'partial', color: 'btn-amber',   msg: "⚠️ You asked for a callback number — but they gave you a fake number. Never use contact info provided by the caller. Find the official number from amazon.com yourself." },
    { label: 'Block Number',       result: 'correct', color: 'btn-blue',    msg: "✅ Excellent! Blocking and reporting the number was the right move. Report the scam at reportfraud.ftc.gov." },
  ],
};

export const ChatSimPage = () => {
  const [messages, setMessages] = useState([]);
  const [phase, setPhase]       = useState(0); // 0=loading, 1-3=msgs, 4=choices
  const [typing, setTyping]     = useState(false);
  const [result, setResult]     = useState(null);
  const [userMsg, setUserMsg]   = useState(null);

  const startChat = () => {
    setMessages([]); setPhase(0); setTyping(false); setResult(null); setUserMsg(null);
    setTimeout(() => addMsg(0), 600);
  };

  const addMsg = (idx) => {
    if (idx >= CHAT_SCENARIO.messages.length) { setPhase(4); return; }
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(prev => [...prev, CHAT_SCENARIO.messages[idx]]);
      setPhase(idx + 1);
      if (idx < CHAT_SCENARIO.messages.length - 1) setTimeout(() => addMsg(idx + 1), 2200);
      else setTimeout(() => setPhase(4), 800);
    }, 1600);
  };

  useEffect(() => { startChat(); }, []);

  const handleChoice = (choice) => {
    setUserMsg(choice.label);
    setResult(choice);
    setPhase(5);
  };

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container-md">
        <div className="section-title animate-fade">SOCIAL ENGINEERING SIMULATION</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '1.2rem' }}>
          You receive a suspicious call. Respond wisely to protect yourself.
        </div>

        {/* Chat window */}
        <div className="animate-fade" style={{ background: '#0d1117', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
          {/* Chat header */}
          <div style={{ background: '#161b22', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border)' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#ff4444,#880000)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>?</div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e8eaed' }}>{CHAT_SCENARIO.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#00cc44' }}>● Calling...</div>
            </div>
            <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--red)' }}>⚠ UNVERIFIED</div>
          </div>

          {/* Messages */}
          <div style={{ minHeight: 220, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: 300 }}>
            {messages.map((m, i) => (
              <div key={i} className="animate-fade" style={{ maxWidth: '75%', padding: '0.6rem 0.9rem', borderRadius: '4px 12px 12px 12px', background: '#1e3a2a', color: 'var(--text)', fontSize: '0.83rem', lineHeight: 1.5 }}>{m.text}</div>
            ))}
            {userMsg && (
              <div className="animate-fade" style={{ maxWidth: '75%', alignSelf: 'flex-end', padding: '0.6rem 0.9rem', borderRadius: '12px 4px 12px 12px', background: '#005c4b', color: '#fff', fontSize: '0.83rem' }}>{userMsg}</div>
            )}
            {typing && (
              <div style={{ display: 'flex', gap: 4, padding: '0.6rem 0.9rem', background: '#1e3a2a', borderRadius: '4px 12px 12px 12px', width: 'fit-content' }}>
                {[0,1,2].map(i => <div key={i} className="typing-dot" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            )}
          </div>

          {/* Action buttons */}
          {phase === 4 && !result && (
            <div className="animate-fade" style={{ padding: '0.8rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {CHAT_SCENARIO.choices.map((c, i) => (
                <button key={i} className={`btn ${c.color} btn-sm btn-auto`} onClick={() => handleChoice(c)}>{c.label}</button>
              ))}
            </div>
          )}
        </div>

        {/* Result */}
        {result && (
          <div className="card animate-fade mb-2" style={{ borderColor: result.result === 'correct' ? '#00cc44' : result.result === 'partial' ? 'var(--amber)' : 'var(--red)', background: result.result === 'correct' ? 'rgba(0,200,68,0.07)' : result.result === 'partial' ? 'rgba(255,170,0,0.07)' : 'rgba(255,68,68,0.07)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', fontWeight: 700, color: result.result === 'correct' ? 'var(--green)' : result.result === 'partial' ? 'var(--amber)' : 'var(--red)', marginBottom: '0.5rem' }}>
              {result.result === 'correct' ? 'THREAT NEUTRALIZED' : result.result === 'partial' ? 'PARTIALLY SAFE' : 'ACCOUNT COMPROMISED'}
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text2)', lineHeight: 1.6, marginBottom: '1rem' }}>{result.msg}</div>
            <button className="btn btn-primary btn-auto" onClick={startChat}>RESTART SIMULATION</button>
          </div>
        )}

        {/* Red flags guide */}
        <div className="card animate-fade">
          <div className="section-title" style={{ marginBottom: '0.8rem' }}>RED FLAGS TO WATCH FOR</div>
          {['Urgency — "act NOW or lose access"', 'Requesting OTPs, passwords, or PINs over phone', 'Caller claims to be bank/Microsoft/Amazon/IRS', 'Offers or prizes that seem too good to be true', 'Threats of account closure or legal action', 'Asks you to keep the conversation secret'].map(flag => (
            <div key={flag} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.5rem', fontSize: '0.83rem', color: 'var(--text2)' }}>
              <span style={{ color: 'var(--red)', flexShrink: 0 }}>⚠</span>{flag}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// TOOLS PAGE
// ════════════════════════════════════════════════════════════
const analyzeEmail = (text) => {
  const flags = [];
  if (/urgent|immediately|act now|expires|within \d+ hour/i.test(text)) flags.push('⚑ Urgency language detected (pressure tactic)');
  if (/verify.*account|confirm.*identity|suspended|limited|blocked/i.test(text)) flags.push('⚑ Account threat language');
  if (/click here|click.*link|follow.*link/i.test(text)) flags.push('⚑ Suspicious call-to-action (vague link)');
  if (/password|credit card|ssn|social security|bank account/i.test(text)) flags.push('⚑ Requests sensitive information');
  if (/won|winner|prize|lottery|reward|gift card/i.test(text)) flags.push('⚑ Prize/reward lure detected');
  if (/paypa1|amaz0n|g00gle|micros0ft|netfl1x|app1e/i.test(text)) flags.push('⚑ Brand name misspelling / homograph detected');
  if (/@(gmail|yahoo|hotmail|outlook)\.com/i.test(text) && /official|support|security|noreply/i.test(text)) flags.push('⚑ Official-sounding claim from free email provider');
  if (/dear (customer|user|member|client)/i.test(text)) flags.push('⚑ Generic greeting (not personalized)');
  if (/http:\/\//i.test(text)) flags.push('⚑ Non-HTTPS link detected');
  return flags;
};

const getStrength = (p) => {
  if (!p) return { score: 0, label: '', color: '' };
  let s = 0;
  if (p.length >= 8) s++; if (p.length >= 12) s++;
  if (/[A-Z]/.test(p)) s++; if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors = ['#ff4444', '#ff8800', '#ffcc00', '#88cc00', '#00ff88'];
  return { score: Math.min(s, 5), label: labels[Math.min(s, 4)], color: colors[Math.min(s, 4)] };
};

export const ToolsPage = () => {
  const [password, setPassword] = useState('');
  const [emailText, setEmailText] = useState('');
  const strength = getStrength(password);
  const emailFlags = emailText ? analyzeEmail(emailText) : [];
  const riskLevel = emailFlags.length >= 3 ? 'HIGH' : emailFlags.length >= 1 ? 'MEDIUM' : emailText ? 'LOW' : null;
  const riskColor = { HIGH: 'var(--red)', MEDIUM: 'var(--amber)', LOW: 'var(--green)' };

  const checks = [
    [/[A-Z]/.test(password), 'Uppercase letter'],
    [/[a-z]/.test(password), 'Lowercase letter'],
    [/[0-9]/.test(password), 'Number'],
    [/[^A-Za-z0-9]/.test(password), 'Special character'],
    [password.length >= 12, '12+ characters'],
    [password.length >= 16, '16+ characters (ideal)'],
  ];

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container-md">
        <div className="section-title animate-fade">SECURITY TOOLS</div>

        {/* Password strength */}
        <div className="card animate-fade mb-3">
          <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.9rem', color: 'var(--green)', marginBottom: '1rem', letterSpacing: 1 }}>PASSWORD STRENGTH ANALYZER</div>
          <div className="input-group">
            <label className="input-label">Test a password</label>
            <input className="input-field" type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="Type any password to analyze..." />
          </div>
          {password && (
            <div className="animate-fade">
              <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                {[0,1,2,3,4].map(i => <div key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: i < strength.score ? strength.color : 'var(--border)', transition: 'background 0.3s' }} />)}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: strength.color, marginBottom: '0.8rem' }}>{strength.label} ({strength.score}/5)</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {checks.map(([ok, label]) => (
                  <span key={label} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: ok ? 'var(--green2)' : 'var(--text3)', background: ok ? 'rgba(0,255,136,0.07)' : 'transparent', padding: '0.15rem 0.55rem', borderRadius: 3, border: `1px solid ${ok ? 'var(--green4)' : 'var(--border)'}` }}>
                    {ok ? '✓' : '○'} {label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Email phishing detector */}
        <div className="card animate-fade mb-3">
          <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.9rem', color: 'var(--green)', marginBottom: '1rem', letterSpacing: 1 }}>EMAIL PHISHING DETECTOR</div>
          <div className="input-group">
            <label className="input-label">Paste suspicious email content</label>
            <textarea className="input-field" rows={5} value={emailText} onChange={e => setEmailText(e.target.value)} placeholder="Paste suspicious email text, subject line, or URL here..." style={{ resize: 'vertical' }} />
          </div>
          {riskLevel && (
            <div className="animate-fade">
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: riskColor[riskLevel], marginBottom: '0.6rem', fontWeight: 700 }}>
                {riskLevel === 'HIGH' ? '⚠ HIGH RISK — LIKELY PHISHING' : riskLevel === 'MEDIUM' ? '⚠ SUSPICIOUS — VERIFY CAREFULLY' : '✓ LOW RISK — Still verify the sender!'}
              </div>
              {emailFlags.map(f => (
                <div key={f} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', fontSize: '0.82rem', color: 'var(--text2)' }}>
                  <span style={{ color: 'var(--red)', flexShrink: 0 }}>●</span>{f}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick reference */}
        <div className="card animate-fade">
          <div style={{ fontFamily: 'var(--font-head)', fontSize: '0.9rem', color: 'var(--green)', marginBottom: '1rem', letterSpacing: 1 }}>QUICK REFERENCE GUIDE</div>
          {[
            { title: 'Verify before you act', desc: 'Always verify unexpected requests via a separate trusted channel — phone call to a known number, not the one in the message.' },
            { title: 'Never share OTPs', desc: 'One-Time Passwords are for YOUR authentication only. No legitimate organization will ever ask for your OTP.' },
            { title: 'Check the URL', desc: 'Hover over links before clicking. Read URLs right-to-left from the first slash. The real domain is what matters.' },
            { title: 'USB = Untrusted', desc: 'Never plug in USB drives you find or receive unexpectedly. Submit found drives to IT/Security.' },
            { title: 'Enable MFA everywhere', desc: 'Multi-Factor Authentication stops 99.9% of automated attacks. Use authenticator apps, not SMS when possible.' },
          ].map(item => (
            <div key={item.title} style={{ marginBottom: '0.8rem', paddingBottom: '0.8rem', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--green2)', marginBottom: '0.2rem' }}>▶ {item.title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text2)', lineHeight: 1.5 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// PROFILE PAGE
// ════════════════════════════════════════════════════════════
export const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getScores()
      .then(r => setScores(r.data.scores || []))
      .catch(() => {
        // Offline fallback: read from localStorage
        try {
          const local = JSON.parse(localStorage.getItem('cg_scores') || '[]');
          setScores(local);
        } catch {}
      })
      .finally(() => setLoading(false));
  }, []);

  const accuracy = user?.totalAttempts > 0 ? Math.round((user.totalCorrect / user.totalAttempts) * 100) : 0;
  const tier = (user?.totalScore || 0) < 200 ? 'RECRUIT' : (user?.totalScore || 0) < 500 ? 'AGENT' : (user?.totalScore || 0) < 1000 ? 'SPECIALIST' : (user?.totalScore || 0) < 2000 ? 'ANALYST' : 'EXPERT';

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container-md">
        <div className="section-title animate-fade">AGENT PROFILE</div>

        <div className="card animate-fade mb-3" style={{ textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(0,255,136,0.1)', border: '2px solid var(--green3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontFamily: 'var(--font-head)', fontSize: '1.8rem', color: 'var(--green)' }}>
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.2rem', color: 'var(--green)', marginBottom: '0.25rem' }}>{user?.username}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text3)' }}>{user?.email}</div>
          <span style={{ marginTop: '0.5rem', display: 'inline-block', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', background: 'rgba(0,255,136,0.08)', color: 'var(--green2)', border: '1px solid var(--green4)', padding: '0.2rem 0.7rem', borderRadius: 4 }}>{tier}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {[
            [(user?.totalScore||0).toLocaleString(), 'TOTAL SCORE', 'var(--amber)'],
            [(user?.completedLevels||[]).length, 'LEVELS BEATEN', 'var(--green)'],
            [`${accuracy}%`, 'ACCURACY', 'var(--blue)'],
            [user?.totalAttempts||0, 'QUESTIONS', 'var(--purple)'],
          ].map(([v, l, c]) => (
            <div key={l} className="card text-center"><div style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', color: c }}>{v}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text3)', marginTop: '0.2rem' }}>{l}</div></div>
          ))}
        </div>

        <div className="section-title">RECENT SCORES</div>
        {loading ? <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>LOADING...</div> :
          scores.length === 0 ? <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text3)' }}>No scores yet — complete a level to see your history.</div> :
          scores.slice(0, 8).map((s, i) => (
            <div key={i} className="card mb-1 flex items-center justify-between animate-fade" style={{ padding: '0.7rem 1rem' }}>
              <div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text2)' }}>Level {s.levelId}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text3)' }}>{new Date(s.completedAt).toLocaleDateString()}</div></div>
              <div style={{ textAlign: 'right' }}><div style={{ fontFamily: 'var(--font-head)', fontSize: '1rem', color: 'var(--amber)' }}>{s.score}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text3)' }}>{s.correct}/{s.total} correct</div></div>
            </div>
          ))
        }
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// ADMIN PAGE
// ════════════════════════════════════════════════════════════
export const AdminPage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tab === 0) { setLoading(true); adminAPI.getUsers().then(r => setUsers(r.data.users || [])).finally(() => setLoading(false)); }
    if (tab === 1) { setLoading(true); adminAPI.getQuestions().then(r => setQuestions(r.data.questions || [])).finally(() => setLoading(false)); }
    if (tab === 2) { setLoading(true); adminAPI.getAnalytics().then(r => setAnalytics(r.data.analytics)).finally(() => setLoading(false)); }
  }, [tab]);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await adminAPI.deleteUser(id);
    setUsers(prev => prev.filter(u => u._id !== id));
    toast.success('User deleted');
  };

  const handleDeleteQ = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    await adminAPI.deleteQuestion(id);
    setQuestions(prev => prev.filter(q => q._id !== id));
    toast.success('Question deleted');
  };

  const tabs = ['Users', 'Questions', 'Analytics'];

  return (
    <div className="page" style={{ zIndex: 1, position: 'relative' }}>
      <div className="container animate-fade">
        <div className="section-title">ADMIN CONTROL PANEL</div>
        <div className="tabs">
          {tabs.map((t, i) => <button key={t} className={`tab ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>{t}</button>)}
        </div>

        {loading && <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text3)' }}>LOADING...</div>}

        {/* Users */}
        {!loading && tab === 0 && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              {[[users.length,'TOTAL USERS','var(--green)'],[users.filter(u=>u.role==='admin').length,'ADMINS','var(--amber)'],[users.filter(u=>(u.totalScore||0)>0).length,'ACTIVE PLAYERS','var(--blue)']].map(([v,l,c]) => (
                <div key={l} className="card text-center"><div style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', color: c }}>{v}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text3)' }}>{l}</div></div>
              ))}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                <thead><tr>{['ID','Username','Email','Role','Score','Joined',''].map(h => <th key={h} style={{ background: 'rgba(0,255,136,0.04)', color: 'var(--text2)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', padding: '0.6rem 0.8rem', textAlign: 'left', borderBottom: '1px solid var(--border)', letterSpacing: 1 }}>{h}</th>)}</tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} style={{ borderBottom: '1px solid rgba(26,74,42,0.2)' }}>
                      <td style={{ padding: '0.6rem 0.8rem', color: 'var(--text3)', fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>#{u._id?.slice(-4)}</td>
                      <td style={{ padding: '0.6rem 0.8rem', color: 'var(--text)' }}>{u.username}</td>
                      <td style={{ padding: '0.6rem 0.8rem', color: 'var(--text2)' }}>{u.email}</td>
                      <td style={{ padding: '0.6rem 0.8rem', color: u.role === 'admin' ? 'var(--amber)' : 'var(--blue)', fontFamily: 'var(--font-mono)' }}>{u.role?.toUpperCase()}</td>
                      <td style={{ padding: '0.6rem 0.8rem', color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>{u.totalScore || 0}</td>
                      <td style={{ padding: '0.6rem 0.8rem', color: 'var(--text3)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '0.6rem 0.8rem' }}>
                        {u._id !== user._id && <button className="btn btn-danger btn-sm btn-auto" onClick={() => handleDeleteUser(u._id)}>DEL</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Questions */}
        {!loading && tab === 1 && (
          <div style={{ overflowX: 'auto' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text2)' }}>{questions.length} questions</div>
              <button className="btn btn-primary btn-sm btn-auto" onClick={() => toast.info('Question editor — coming soon!')}>+ ADD QUESTION</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead><tr>{['LVL','Type','Question Preview','Success Rate',''].map(h => <th key={h} style={{ background: 'rgba(0,255,136,0.04)', color: 'var(--text2)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', padding: '0.6rem 0.8rem', textAlign: 'left', borderBottom: '1px solid var(--border)', letterSpacing: 1 }}>{h}</th>)}</tr></thead>
              <tbody>
                {questions.map(q => (
                  <tr key={q._id} style={{ borderBottom: '1px solid rgba(26,74,42,0.2)' }}>
                    <td style={{ padding: '0.6rem 0.8rem', color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>L{q.levelId}</td>
                    <td style={{ padding: '0.6rem 0.8rem' }}><span className={`badge badge-${q.type}`}>{q.type}</span></td>
                    <td style={{ padding: '0.6rem 0.8rem', color: 'var(--text2)', maxWidth: 300 }}>{q.question?.substring(0, 60)}...</td>
                    <td style={{ padding: '0.6rem 0.8rem', color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>{q.timesAttempted > 0 ? `${Math.round((q.timesCorrect/q.timesAttempted)*100)}%` : '—'}</td>
                    <td style={{ padding: '0.6rem 0.8rem' }}><button className="btn btn-danger btn-sm btn-auto" onClick={() => handleDeleteQ(q._id)}>DEL</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Analytics */}
        {!loading && tab === 2 && analytics && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              {[[analytics.totalUsers,'TOTAL USERS','var(--green)'],[analytics.activeUsers,'ACTIVE PLAYERS','var(--amber)'],[analytics.totalQuestions,'QUESTIONS','var(--blue)'],[analytics.totalScores,'SCORES RECORDED','var(--purple)']].map(([v,l,c]) => (
                <div key={l} className="card text-center"><div style={{ fontFamily: 'var(--font-head)', fontSize: '1.8rem', color: c }}>{v}</div><div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text3)' }}>{l}</div></div>
              ))}
            </div>
            <div className="section-title">Hardest Questions (Lowest Success Rate)</div>
            {(analytics.topFailedQuestions || []).map((q, i) => (
              <div key={i} className="card mb-1 flex items-center gap-2" style={{ padding: '0.75rem 1rem' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--red)' }}>L{q.levelId}</span>
                <span style={{ flex: 1, fontSize: '0.82rem', color: 'var(--text2)' }}>{q.question?.substring(0, 70)}...</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--amber)' }}>{q.timesAttempted} attempts</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--red)' }}>
                  {q.timesAttempted > 0 ? `${Math.round((q.timesCorrect / q.timesAttempted) * 100)}% correct` : '—'}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};
