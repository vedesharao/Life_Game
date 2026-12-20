const BIRTH_DATE = new Date('2009-06-25T03:30:00');
const SPRINT_START = new Date('2026-12-25T00:00:00');
let viewDate = new Date().toLocaleDateString('en-CA');
let calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

const RANKS = [
  { name: 'F-Rank', minXp: 0, nextXp: 1000, title: 'Unconditioned Beginner' },
  { name: 'E-Rank', minXp: 1000, nextXp: 3000, title: 'Consistent Novice' },
  { name: 'D-Rank', minXp: 3000, nextXp: 7500, title: 'Disciplined Practitioner' },
  { name: 'C-Rank', minXp: 7500, nextXp: 18000, title: 'Competent Athlete & Scholar' },
  { name: 'B-Rank', minXp: 18000, nextXp: 40000, title: 'High-Performer' },
  { name: 'A-Rank', minXp: 40000, nextXp: 85000, title: 'Regional Standout' },
  { name: 'S-Rank', minXp: 85000, nextXp: 180000, title: 'National-Caliber Master' },
  { name: 'SS-Rank', minXp: 180000, nextXp: 350000, title: 'Rare Polymath' },
  { name: 'SSS-Rank', minXp: 350000, nextXp: 350000, title: 'Lifetime Apex' }
];

let state = {
  gist_id: '',
  github_token: '',
  earned_xp: 0,
  gold: 100,
  avatar_mode: 'physique',
  screen_time_limit_mins: 90,
  overload_rate_pct: 5,
  updated_at: 0,
  modules: { study: true, workout: true, nutrition: true },
  tomorrow_plan: { wake_time: '04:45', subject: 'Deep Focus' },
  timers: [
    { id: 't_1', title: 'Primary Skill / Belt Grading', date: '2027-01-16T09:00:00' },
    { id: 't_2', title: 'Major Academic / Work Checkpoint', date: '2027-03-01T09:00:00' },
    { id: 't_3', title: 'Level 18.00 Milestone', date: '2027-06-25T00:00:00' }
  ],
  quests: [
    { id: 'q_wake', title: 'Morning Wake-Up Lock', category: 'Discipline', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 15, gold: 8, scalable: false, module: 'core' },
    { id: 'q_hygiene', title: 'Morning Hygiene & Cold Refresh', category: 'Discipline', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 10, gold: 5, scalable: false, module: 'core' },
    { id: 'q_water', title: 'Daily Hydration Target', category: 'Body', type: 'counter', base_target: 3000, step: 250, unit: 'ml', xp: 15, gold: 8, scalable: false, module: 'core' },
    { id: 'q_study', title: 'Focused Study / Deep Work', category: 'Mind', type: 'counter', base_target: 240, step: 30, unit: 'mins', xp: 35, gold: 18, scalable: true, module: 'study' },
    { id: 'q_workout', title: 'Strength & Martial Training', category: 'Body', type: 'counter', base_target: 60, step: 15, unit: 'mins', xp: 25, gold: 12, scalable: true, module: 'workout' },
    { id: 'q_nutrition', title: 'Clean Nutrition & Protein Stack', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 15, gold: 8, scalable: false, module: 'nutrition' },
    { id: 'q_skill', title: 'Skill & Project Building', category: 'Skill', type: 'counter', base_target: 60, step: 30, unit: 'mins', xp: 20, gold: 10, scalable: false, module: 'core' }
  ],
  daily_logs: {},
  archive_vault: [],
  journals: {},
  physique_logs: [
    {
      label: 'Day 0 Baseline (Dec 20, 2026)',
      date: '2026-12-20',
      weight: 54.0,
      shoulders: 13.5,
      chest: 31.0,
      torso: 19.5,
      waist: 28.0,
      bicepL: 10.5,
      bicepR: 10.8,
      forearmL: 9.5,
      forearmR: 10.0,
      thigh: 18.0,
      calf: 13.0,
      beforePhoto: '',
      afterPhoto: ''
    }
  ],
  milestones: [
    { id: 'm_1', title: 'Primary Grading / Certification', date: '2027-01-16', kind: 'boss', reward: '+1,000 XP + 400 G', xp: 1000, gold: 400, done: false },
    { id: 'm_2', title: 'Major Exam / Project Launch', date: '2027-03-01', kind: 'boss', reward: '+1,200 XP + 500 G', xp: 1200, gold: 500, done: false },
    { id: 'm_3', title: 'Level 18.00 Milestone', date: '2027-06-25', kind: 'boss', reward: '+2,000 XP + 800 G', xp: 2000, gold: 800, done: false }
  ],
  bucket_list: [
    { id: 'b_1', title: 'Handstand Hold', xp: 500, done: false },
    { id: 'b_2', title: 'Full Split', xp: 600, done: false },
    { id: 'b_3', title: '10 Km Endurance Run', xp: 750, done: false },
    { id: 'b_4', title: 'Long-Distance Cycling Expedition', xp: 900, done: false },
    { id: 'b_5', title: 'Bo Staff Form Mastery', xp: 500, done: false },
    { id: 'b_6', title: 'Katana Basics & Kata', xp: 500, done: false },
    { id: 'b_7', title: 'Nunchaku Control', xp: 400, done: false },
    { id: 'b_8', title: 'FPV Micro Drone Flight', xp: 500, done: false },
    { id: 'b_9', title: '3D CAD & Engineering Design', xp: 800, done: false },
    { id: 'b_10', title: 'Coding & AI Automation', xp: 800, done: false },
    { id: 'b_11', title: 'Video Editing', xp: 400, done: false },
    { id: 'b_12', title: 'Guitar Fundamentals', xp: 500, done: false },
    { id: 'b_13', title: 'Keyboard / Piano', xp: 500, done: false },
    { id: 'b_14', title: 'Skating', xp: 400, done: false },
    { id: 'b_15', title: 'Skipping Rope Endurance', xp: 350, done: false },
    { id: 'b_16', title: 'Calisthenics Core Skills', xp: 600, done: false },
    { id: 'b_17', title: 'Cardistry / Sleight of Hand', xp: 350, done: false },
    { id: 'b_18', title: 'Yoyo Tricks', xp: 300, done: false },
    { id: 'b_19', title: 'Tamil Fluency', xp: 700, done: false },
    { id: 'b_20', title: 'Telugu Fluency', xp: 700, done: false }
  ],
  shop_rewards: [
    { id: 'r_1', title: '1 Hour Guilt-Free Entertainment', cost: 60, tier: 'Daily' },
    { id: 'r_2', title: 'Favorite Healthy Treat / Snack', cost: 120, tier: 'Weekly' },
    { id: 'r_3', title: 'Weekend Outing / Movie Pass', cost: 350, tier: 'Monthly' }
  ],
  chest_claims: { daily: [], '15day': [], monthly: [] },
  finance: { cash_balance: 0, online_balance: 0, transactions: [] }
};

function todayIso() { return new Date().toLocaleDateString('en-CA'); }

function getExactAgeLevel() {
  const diffMs = Date.now() - BIRTH_DATE.getTime();
  const years = diffMs / (365.2425 * 86400000);
  return years.toFixed(2);
}

function getSprintDayNum(iso) {
  const d = new Date(iso + 'T00:00:00');
  const diff = Math.floor((d - SPRINT_START) / 86400000) + 1;
  return diff;
}

function getRankInfo(xp) {
  let cur = RANKS[0];
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) cur = RANKS[i];
  }
  return cur;
}
function getDayLog(iso) {
  if (!state.daily_logs[iso]) {
    state.daily_logs[iso] = { progress: {}, screen_mins: 0, finalized: false, penalty_applied: false, mod_override: null };
  }
  return state.daily_logs[iso];
}

function getEffectiveModules(iso) {
  const log = getDayLog(iso);
  if (log.mod_override) return Object.assign({}, state.modules, log.mod_override);
  return state.modules;
}

function getActiveQuests(iso = viewDate) {
  const mods = getEffectiveModules(iso);
  return state.quests.filter(q => {
    if (q.module === 'study' && !mods.study) return false;
    if (q.module === 'workout' && !mods.workout) return false;
    if (q.module === 'nutrition' && !mods.nutrition) return false;
    return true;
  });
}

function getScaledTarget(q) {
  if (!q.scalable) return q.base_target;
  const weeks = Math.max(0, Math.floor((getSprintDayNum(viewDate) - 1) / 7));
  const mult = 1 + (weeks * (Number(state.overload_rate_pct || 5) / 100));
  return Math.round(q.base_target * mult);
}

function getDayStats(iso) {
  const active = getActiveQuests(iso);
  if (active.length === 0) return { pct: 100, rawPct: 100, earnedXp: 0, earnedGold: 0, mult: 1.0, tier: 'IDLE' };
  const log = getDayLog(iso);
  let ratioSum = 0;
  let baseXp = 0;
  let baseGold = 0;
  active.forEach(q => {
    const tgt = getScaledTarget(q);
    const val = Number(log.progress[q.id] || 0);
    const ratio = tgt > 0 ? Math.min(1.35, val / tgt) : 1;
    ratioSum += ratio;
    const earnedRatio = tgt > 0 ? Math.min(1.25, val / tgt) : 1;
    baseXp += q.xp * earnedRatio;
    baseGold += q.gold * Math.min(1, earnedRatio);
  });
  const rawPct = Math.round((ratioSum / active.length) * 100);
  let mult = 1.0;
  let tier = 'STANDARD';
  if (rawPct >= 115) { mult = 1.5; tier = 'MAX OVERDRIVE (1.5x XP)'; }
  else if (rawPct >= 100) { mult = 1.25; tier = 'OVERDRIVE (1.25x XP)'; }
  return {
    pct: rawPct,
    earnedXp: Math.round(baseXp * mult),
    earnedGold: Math.round(baseGold * (rawPct >= 100 ? 1.2 : 1.0)),
    mult,
    tier
  };
}

async function syncWithGist(forcePull = false) {
  const pill = document.getElementById('syncStatusPill');
  if (!state.gist_id || !state.github_token) {
    if (pill) pill.textContent = 'Local Mode';
    return;
  }
  if (pill) pill.textContent = 'Syncing...';
  try {
    const res = await fetch(`https://github.com{state.gist_id}`, {
      headers: { Authorization: `token ${state.github_token}`, Accept: 'application/vnd.github.v3+json' }
    });
    if (!res.ok) throw new Error('Fetch failed');
    const data = await res.json();
    const files = data.files || {};
    const fileObj = files['life_game_data.json'] || files['life_game_state.json'] || Object.values(files).at(0);
    let remote = {};
    if (fileObj && fileObj.content) {
      try { remote = JSON.parse(fileObj.content); } catch (e) { remote = {}; }
    }
    const rTime = Number(remote.updated_at || 0);
    const lTime = Number(state.updated_at || 0);
    if (forcePull || rTime > lTime) {
      const keepGist = state.gist_id;
      const keepTok = state.github_token;
      state = Object.assign({}, state, remote, { gist_id: keepGist, github_token: keepTok });
      localStorage.setItem('life_game_cache', JSON.stringify(state));
      renderAll();
    } else {
      const cleanPayload = Object.assign({}, state, { github_token: '' });
      const targetName = fileObj && fileObj.filename ? fileObj.filename : 'life_game_data.json';
      const patchRes = await fetch(`https://github.com{state.gist_id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `token ${state.github_token}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ files: { [targetName]: { content: JSON.stringify(cleanPayload, null, 2) } } })
      });
      if (!patchRes.ok) throw new Error('Patch failed');
    }
    if (pill) pill.textContent = 'Cloud Synced ✓';
  } catch (err) {
    if (pill) pill.textContent = 'Sync Error (Check Token)';
  }
}

function saveState(skipCloud = false) {
  state.updated_at = Date.now();
  localStorage.setItem('life_game_cache', JSON.stringify(state));
  renderAll();
  if (!skipCloud) syncWithGist(false);
}
function renderAll() {
  renderTopHud();
  renderTimers();
  renderCharacter();
  renderQuests();
  renderPhysique();
  renderCalendar();
  renderStatusCharts();
  renderBossesAndBucket();
  renderShop();
  renderTreasury();
  renderSettings();
}

function renderTopHud() {
  const rk = getRankInfo(state.earned_xp);
  const st = getDayStats(viewDate);
  const sDay = getSprintDayNum(viewDate);
  const ageLv = getExactAgeLevel();
  document.getElementById('hudRank').textContent = rk.name;
  document.getElementById('hudAgeLevel').textContent = `Lv. ${ageLv}`;
  document.getElementById('hudXpText').textContent = `${state.earned_xp.toLocaleString()} / ${rk.nextXp.toLocaleString()} XP`;
  const span = Math.max(1, rk.nextXp - rk.minXp);
  const pct = rk.nextXp === rk.minXp ? 100 : Math.min(100, Math.round(((state.earned_xp - rk.minXp) / span) * 100));
  document.getElementById('hudXpFill').style.width = pct + '%';
  document.getElementById('hudGold').textContent = `${state.gold} G`;
  document.getElementById('hudSprintDay').textContent = sDay >= 1 ? `Day ${sDay} / 182` : `Pre-Sprint (${sDay})`;
  document.getElementById('viewDateLabel').textContent = viewDate === todayIso() ? `Today (${viewDate})` : viewDate;
  document.getElementById('daySummaryBadge').textContent = `${st.pct}% (+${st.earnedXp} XP${st.mult > 1 ? ' ⚡' + st.mult + 'x' : ''})`;
}

function renderTimers() {
  const grid = document.getElementById('multiTimersGrid');
  if (!grid) return;
  const now = new Date();
  grid.innerHTML = state.timers.map(t => {
    const target = new Date(t.date);
    const diff = target - now;
    let timeStr = 'COMPLETED';
    if (diff > 0) {
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      timeStr = `${d}d ${h}h ${m}m`;
    }
    return `<div class="timer-box">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="font-size:0.78rem; color:var(--cyan);">${t.title}</strong>
        <span style="cursor:pointer; color:var(--muted); font-size:0.75rem;" onclick="editTimer('${t.id}')">✎</span>
      </div>
      <div class="timer-val">${timeStr}</div>
      <div class="sub-info">${t.date.slice(0, 10)}</div>
    </div>`;
  }).join('');
}

function addTimerPrompt() {
  const title = prompt('Timer Title (e.g., Next Exam / Goal):');
  if (!title) return;
  const dateStr = prompt('Target Date (YYYY-MM-DD):', '2027-02-01');
  if (!dateStr) return;
  state.timers.push({ id: 't_' + Date.now(), title, date: dateStr + 'T09:00:00' });
  saveState();
}

function editTimer(id) {
  const t = state.timers.find(x => x.id === id);
  if (!t) return;
  const action = prompt(`Edit Title for "${t.title}" (or type DELETE to remove):`, t.title);
  if (action === null) return;
  if (action.trim().toUpperCase() === 'DELETE') {
    state.timers = state.timers.filter(x => x.id !== id);
    saveState();
    return;
  }
  const newDate = prompt('Target Date (YYYY-MM-DD):', t.date.slice(0, 10));
  if (action.trim()) t.title = action.trim();
  if (newDate) t.date = newDate + 'T09:00:00';
  saveState();
}

function toggleAvatarMode() {
  state.avatar_mode = state.avatar_mode === 'physique' ? 'rank_only' : 'physique';
  saveState();
}

function renderCharacter() {
  const rk = getRankInfo(state.earned_xp);
  const ageLv = getExactAgeLevel();
  const st = getDayStats(viewDate);
  const log = getDayLog(viewDate);
  const isRankOnly = state.avatar_mode === 'rank_only';
  document.getElementById('avatarPhysiqueView').style.display = isRankOnly ? 'none' : 'block';
  document.getElementById('avatarRankOnlyView').style.display = isRankOnly ? 'block' : 'none';

  document.getElementById('emblemRankText').textContent = rk.name.toUpperCase();
  document.getElementById('emblemAgeText').textContent = `Lv. ${ageLv} • ${rk.title}`;
  document.getElementById('emblemXpSub').textContent = `${state.earned_xp.toLocaleString()} / ${rk.nextXp.toLocaleString()} XP`;

  const p = state.physique_logs.at(-1) || { weight: 54, shoulders: 13.5, chest: 31, torso: 19.5, waist: 28, bicepL: 10.5, bicepR: 10.8, thigh: 18, calf: 13 };
  const sGain = Math.max(0, (p.shoulders - 13.5) * 3.5);
  const cGain = Math.max(0, (p.chest - 31.0) * 2.2);
  const aGain = Math.max(0, (((p.bicepL + p.bicepR) / 2) - 10.65) * 3.0);
  const lGain = Math.max(0, (p.thigh - 18.0) * 2.0);
  const doneAchievements = state.bucket_list.filter(b => b.done).length + state.milestones.filter(m => m.done).length;
  const auraColor = st.pct >= 115 ? '#fbbf24' : st.pct >= 100 ? '#34d399' : '#38bdf8';
  const auraOpacity = st.pct >= 100 ? '0.9' : '0.28';

  const svg = document.getElementById('physiqueAvatarSvg');
  if (svg) {
    const shL = 56 - sGain;
    const shR = 124 + sGain;
    const chL = 62 - cGain;
    const chR = 118 + cGain;
    const armW = 11 + aGain;
    const legW = 14 + lGain;
    svg.innerHTML = `
      <defs>
        <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f5c6a5"/><stop offset="100%" stop-color="#d99b72"/>
        </linearGradient>
        <linearGradient id="shortGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <circle cx="90" cy="110" r="82" fill="none" stroke="${auraColor}" stroke-width="3" stroke-dasharray="12 6" opacity="${auraOpacity}"/>
      <circle cx="90" cy="36" r="17" fill="url(#skinGrad)"/>
      <path d="M73 30 Q90 12 107 30" fill="#0f172a"/>
      <rect x="84" y="52" width="12" height="10" rx="4" fill="url(#skinGrad)"/>
      <path d="M${shL} 62 Q90 55 ${shR} 62 L${chR} 96 L72 122 L108 122 L${chL} 96 Z" fill="url(#skinGrad)"/>
      <line x1="90" y1="68" x2="90" y2="95" stroke="#b87a52" stroke-width="1.5"/>
      <path d="M${chL + 2} 84 Q78 90 89 86" fill="none" stroke="#b87a52" stroke-width="1.5"/>
      <path d="M${chR - 2} 84 Q102 90 91 86" fill="none" stroke="#b87a52" stroke-width="1.5"/>
      <rect x="${shL - armW + 2}" y="64" width="${armW}" height="52" rx="6" fill="url(#skinGrad)"/>
      <rect x="${shR - 2}" y="64" width="${armW}" height="52" rx="6" fill="url(#skinGrad)"/>
      <path d="M70 122 L110 122 L114 150 L92 150 L90 136 L88 150 L66 150 Z" fill="url(#shortGrad)" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="${73 - lGain/2}" y="150" width="${legW}" height="52" rx="6" fill="url(#skinGrad)"/>
      <rect x="${93 - lGain/2}" y="150" width="${legW}" height="52" rx="6" fill="url(#skinGrad)"/>
      <text x="90" y="215" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">ACHIEVEMENTS UNLOCKED: ${doneAchievements}</text>
    `;
  }

  document.getElementById('charStateTitle').textContent = log.screen_mins > state.screen_time_limit_mins ? 'SCREEN DEBUFF ACTIVE' : st.tier;
  document.getElementById('charPhysiqueSpec').textContent = `${p.weight} kg | Sh: ${p.shoulders}" | Ch: ${p.chest}" | Bi: ${p.bicepR}"`;
  const banner = document.getElementById('tomorrowBanner');
  if (banner) banner.textContent = `Tomorrow Lock: ${state.tomorrow_plan.wake_time} — ${state.tomorrow_plan.subject}`;
}
function toggleModuleWithScope(modKey, isChecked) {
  const scope = document.getElementById('modToggleScope') ? document.getElementById('modToggleScope').value : 'today';
  if (scope === 'future') {
    state.modules[modKey] = isChecked;
    const log = getDayLog(viewDate);
    if (log.mod_override) delete log.mod_override[modKey];
  } else {
    const log = getDayLog(viewDate);
    if (!log.mod_override) log.mod_override = {};
    log.mod_override[modKey] = isChecked;
  }
  saveState();
}

function renderQuests() {
  const list = document.getElementById('questList');
  if (!list) return;
  const mods = getEffectiveModules(viewDate);
  if (document.getElementById('dayModStudy')) document.getElementById('dayModStudy').checked = !!mods.study;
  if (document.getElementById('dayModWorkout')) document.getElementById('dayModWorkout').checked = !!mods.workout;
  if (document.getElementById('dayModNutrition')) document.getElementById('dayModNutrition').checked = !!mods.nutrition;

  const log = getDayLog(viewDate);
  document.getElementById('screenTimeVal').textContent = `${log.screen_mins} / ${state.screen_time_limit_mins} mins`;
  list.innerHTML = '';
  const active = getActiveQuests(viewDate);
  if (active.length === 0) {
    list.innerHTML = '<div class="q-item">All optional modules are paused for this day. Zero penalties!</div>';
    return;
  }
  active.forEach(q => {
    const tgt = getScaledTarget(q);
    const val = Number(log.progress[q.id] || 0);
    const isOver = val > tgt;
    const isDone = val >= tgt;
    const card = document.createElement('div');
    card.className = `q-item ${isOver ? 'over' : isDone ? 'done' : ''}`;
    let btns = '';
    if (q.type === 'check') {
      btns = `<button class="btn ${isDone ? 'btn-green' : 'btn-cyan'}" ${log.finalized ? 'disabled' : ''} onclick="setQuestVal('${q.id}', ${isDone ? 0 : 1})">${isDone ? 'Completed ✓' : 'Complete'}</button>`;
    } else {
      btns = `<button class="btn btn-red" ${log.finalized ? 'disabled' : ''} onclick="stepQuest('${q.id}', -${q.step})">-${q.step}</button>
        <strong style="min-width:85px; text-align:center;">${val} / ${tgt} ${q.unit}</strong>
        <button class="btn btn-cyan" ${log.finalized ? 'disabled' : ''} onclick="stepQuest('${q.id}', ${q.step})">+${q.step}</button>
        <button class="btn btn-gold" ${log.finalized ? 'disabled' : ''} onclick="setQuestVal('${q.id}', ${tgt})">Max</button>`;
    }
    card.innerHTML = `<div class="q-top">
      <div><span class="cat-pill tag-${q.category}">${q.category} • ${q.module}</span> <strong style="margin-left:6px;">${q.title}</strong>
      <div class="sub-info">Base: +${q.xp} XP | +${q.gold} G${q.scalable ? ' • Auto-Scales' : ''}</div></div>
      <div class="q-controls">${btns}</div>
    </div>`;
    list.appendChild(card);
  });
}

function stepQuest(id, delta) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  log.progress[id] = Math.max(0, Number(log.progress[id] || 0) + delta);
  saveState();
}

function setQuestVal(id, val) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  log.progress[id] = val;
  saveState();
}

function addScreenTime(mins) {
  const log = getDayLog(viewDate);
  log.screen_mins += mins;
  if (log.screen_mins > state.screen_time_limit_mins && !log.penalty_applied) {
    log.penalty_applied = true;
    state.earned_xp = Math.max(0, state.earned_xp - 50);
    state.gold = Math.max(0, state.gold - 25);
    alert('Screen Time Limit Exceeded! Penalty: -50 XP & -25 Gold');
  }
  saveState();
}

function saveTomorrowPlan() {
  state.tomorrow_plan.wake_time = document.getElementById('wakeTimeInput').value || '04:45';
  state.tomorrow_plan.subject = document.getElementById('tomorrowSubjectInput').value.trim() || 'Deep Focus';
  saveState();
}

function finalizeDay() {
  const log = getDayLog(viewDate);
  if (log.finalized) return alert('This day is already finalized!');
  const st = getDayStats(viewDate);
  if (st.pct < 75 && !confirm(`Completion is ${st.pct}% (below 75%). Finalize anyway?`)) return;
  log.finalized = true;
  state.earned_xp += st.earnedXp;
  state.gold += st.earnedGold;
  if (st.pct < 75) state.earned_xp = Math.max(0, state.earned_xp - 40);
  state.archive_vault = state.archive_vault.filter(a => a.date !== viewDate);
  state.archive_vault.push({ date: viewDate, pct: st.pct, xp: st.earnedXp });
  alert(`Day Finalized!\nStatus: ${st.tier}\nEarned: +${st.earnedXp} XP & +${st.earnedGold} G`);
  saveState();
}

function compressPhotoFile(file) {
  return new Promise(resolve => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 560 / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function savePhysiqueLog() {
  const label = document.getElementById('cpSelect').value;
  const base = state.physique_logs[0] || { weight: 54, shoulders: 13.5, chest: 31, torso: 19.5, waist: 28, bicepL: 10.5, bicepR: 10.8, forearmL: 9.5, forearmR: 10, thigh: 18, calf: 13 };
  const beforeFile = document.getElementById('pBeforePhoto').files[0];
  const afterFile = document.getElementById('pAfterPhoto').files[0];
  const beforePhoto = beforeFile ? await compressPhotoFile(beforeFile) : (base.beforePhoto || '');
  const afterPhoto = afterFile ? await compressPhotoFile(afterFile) : '';

  const entry = {
    label,
    date: todayIso(),
    weight: Number(document.getElementById('pWeight').value || base.weight),
    shoulders: Number(document.getElementById('pShoulders').value || base.shoulders),
    chest: Number(document.getElementById('pChest').value || base.chest),
    torso: Number(document.getElementById('pTorso').value || base.torso),
    waist: Number(document.getElementById('pWaist').value || base.waist),
    bicepL: Number(document.getElementById('pBicepL').value || base.bicepL),
    bicepR: Number(document.getElementById('pBicepR').value || base.bicepR),
    forearmL: Number(document.getElementById('pForearmL').value || base.forearmL),
    forearmR: Number(document.getElementById('pForearmR').value || base.forearmR),
    thigh: Number(document.getElementById('pThigh').value || base.thigh),
    calf: Number(document.getElementById('pCalf').value || base.calf),
    beforePhoto,
    afterPhoto
  };
  if (beforePhoto && state.physique_logs[0]) state.physique_logs[0].beforePhoto = beforePhoto;
  state.physique_logs.push(entry);
  state.earned_xp += 150;
  state.gold += 75;
  document.getElementById('pBeforePhoto').value = '';
  document.getElementById('pAfterPhoto').value = '';
  saveState();
}

function viewPhysiquePhoto(idx, which) {
  const p = state.physique_logs[idx];
  if (!p) return;
  const src = which === 'before' ? p.beforePhoto : p.afterPhoto;
  if (!src) return;
  document.getElementById('proofModalTitle').textContent = `${p.label} — ${which === 'before' ? 'Before / Day 0' : '15-Day Progress'}`;
  document.getElementById('proofModalImg').src = src;
  const dl = document.getElementById('proofDownloadLink');
  dl.href = src;
  dl.download = `Physique_${p.date}_${which}.jpg`;
  document.getElementById('proofModal').style.display = 'flex';
}

function renderPhysique() {
  const list = document.getElementById('physiqueList');
  if (!list) return;
  const b = state.physique_logs[0];
  list.innerHTML = '';
  state.physique_logs.slice().reverse().forEach((p, revIdx) => {
    const idx = state.physique_logs.length - 1 - revIdx;
    const d = (v, bv) => { const diff = (v - bv).toFixed(1); return diff >= 0 ? `+${diff}` : diff; };
    const imgsHtml = (p.beforePhoto || p.afterPhoto) ? `<div style="display:flex; gap:10px; margin-top:8px; flex-wrap:wrap;">
      ${p.beforePhoto ? `<div style="text-align:center;"><img src="${p.beforePhoto}" style="height:120px; border-radius:8px; border:1px solid var(--border); cursor:pointer;" onclick="viewPhysiquePhoto(${idx}, 'before')"><div class="sub-info">Before / Day 0</div></div>` : ''}
      ${p.afterPhoto ? `<div style="text-align:center;"><img src="${p.afterPhoto}" style="height:120px; border-radius:8px; border:1px solid var(--gold); cursor:pointer;" onclick="viewPhysiquePhoto(${idx}, 'after')"><div class="sub-info">15-Day Photo (Tap to Download)</div></div>` : ''}
    </div>` : '';
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong style="color:var(--cyan);">${p.label}</strong><span class="sub-info">${p.date}</span></div>
      <div style="font-size:0.8rem; margin-top:6px;">
        Weight: <b>${p.weight} kg</b> (${d(p.weight, b.weight)}) | Shoulders: <b>${p.shoulders}"</b> (${d(p.shoulders, b.shoulders)}) | Chest: <b>${p.chest}"</b> (${d(p.chest, b.chest)}) | Waist: <b>${p.waist}"</b> (${d(p.waist, b.waist)})<br>
        Biceps (L/R): <b>${p.bicepL}" / ${p.bicepR}"</b> | Forearms: <b>${p.forearmL}" / ${p.forearmR}"</b> | Thighs: <b>${p.thigh}"</b> | Calves: <b>${p.calf}"</b>
      </div>${imgsHtml}`;
    list.appendChild(card);
  });
}
function shiftCalMonth(delta) {
  calMonthCursor = new Date(calMonthCursor.getFullYear(), calMonthCursor.getMonth() + delta, 1);
  renderCalendar();
}

function resetCalMonth() {
  const now = new Date();
  calMonthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  renderCalendar();
}

function addCalendarDeadline() {
  const title = document.getElementById('calEventTitle').value.trim();
  const date = document.getElementById('calEventDate').value;
  const kind = document.getElementById('calEventType').value;
  if (!title || !date) return;
  state.milestones.push({ id: 'm_' + Date.now(), title, date, kind, reward: '+1,000 XP + 400 G', xp: 1000, gold: 400, done: false });
  document.getElementById('calEventTitle').value = '';
  saveState();
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;
  const y = calMonthCursor.getFullYear(), m = calMonthCursor.getMonth();
  document.getElementById('calMonthTitle').textContent = calMonthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = days.map(d => `<div class="cal-head">${d}</div>`).join('');
  const firstDay = new Date(y, m, 1).getDay(), totalDays = new Date(y, m + 1, 0).getDate(), today = todayIso();
  for (let i = 0; i < firstDay; i++) html += '<div></div>';
  for (let d = 1; d <= totalDays; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isFuture = iso > today;
    const st = getDayStats(iso);
    let cls = isFuture ? 'future' : st.pct >= 100 ? 'over' : st.pct >= 75 ? 'win' : (state.daily_logs[iso] ? 'miss' : '');
    if (iso === viewDate) cls += ' selected';
    html += `<div class="cal-cell ${cls}" onclick="${isFuture ? '' : `selectCalDate('${iso}')`}">
      <div style="font-weight:800; font-size:0.8rem;">${d}</div>
      ${!isFuture && state.daily_logs[iso] ? `<div style="font-size:0.7rem; color:var(--cyan);">${st.pct}%</div>` : ''}
    </div>`;
  }
  grid.innerHTML = html;
  const dl = document.getElementById('calDeadlinesList');
  if (dl) {
    dl.innerHTML = state.milestones.map(ms => `<div class="q-item" style="display:flex; justify-content:space-between; align-items:center;">
      <div><strong style="color:var(--gold);">${ms.title}</strong><div class="sub-info">${ms.date} (${ms.reward})</div></div>
      <span class="cat-pill ${ms.done ? 'tag-Body' : 'tag-Discipline'}">${ms.done ? 'DONE' : 'ACTIVE'}</span>
    </div>`).join('');
  }
}

function selectCalDate(iso) { viewDate = iso; renderAll(); }

function renderStatusCharts() {
  const radar = document.getElementById('radarSvg'), bars = document.getElementById('attributeBars'), cons = document.getElementById('consistencySvg');
  if (!radar || !bars || !cons) return;
  const st = getDayStats(viewDate);
  const wins = state.archive_vault.filter(v => v.pct >= 75).length;
  const bDone = state.bucket_list.filter(b => b.done).length;
  const attrs = [
    { label: 'INT (Study/Work)', val: Math.min(100, 20 + st.pct * 0.5 + wins * 2) },
    { label: 'STR (Body)', val: Math.min(100, 25 + state.physique_logs.length * 8 + st.pct * 0.3) },
    { label: 'WIL (Discipline)', val: Math.min(100, 20 + wins * 4 + st.pct * 0.3) },
    { label: 'AGI (Skill)', val: Math.min(100, 20 + bDone * 5 + st.pct * 0.3) },
    { label: 'END (Streak)', val: Math.min(100, 15 + wins * 5) },
    { label: 'MON (Rank)', val: Math.min(100, 15 + Math.floor(state.earned_xp / 200)) }
  ];
  const cx = 180, cy = 155, rMax = 100;
  let polyPts = '', gridSvg = '';
  [0.25, 0.5, 0.75, 1].forEach(f => {
    const pts = attrs.map((_, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return `${cx + rMax * f * Math.cos(a)},${cy + rMax * f * Math.sin(a)}`; }).join(' ');
    gridSvg += `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.22)" />`;
  });
  attrs.forEach((at, i) => {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2, r = (at.val / 100) * rMax;
    polyPts += `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)} `;
    const lx = cx + (rMax + 26) * Math.cos(a), ly = cy + (rMax + 26) * Math.sin(a);
    gridSvg += `<text x="${lx}" y="${ly}" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">${at.label}</text>`;
  });
  radar.innerHTML = `${gridSvg}<polygon points="${polyPts.trim()}" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2.5" />`;
  bars.innerHTML = attrs.map(a => `<div style="margin-bottom:8px;"><div style="display:flex; justify-content:space-between;"><span>${a.label}</span><b>${Math.round(a.val)} / 100</b></div>
    <div style="height:8px; background:#1e293b; border-radius:6px; overflow:hidden;"><div style="width:${a.val}%; height:100%; background:linear-gradient(90deg,#38bdf8,#fbbf24);"></div></div></div>`).join('');

  let barSvg = '';
  for (let i = 14; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = d.toLocaleDateString('en-CA'), pct = getDayStats(iso).pct, h = Math.round((pct / 100) * 165), x = 25 + (14 - i) * 37;
    const col = pct >= 100 ? '#fbbf24' : pct >= 75 ? '#34d399' : '#38bdf8';
    barSvg += `<rect x="${x}" y="${205 - h}" width="24" height="${Math.max(4, h)}" rx="4" fill="${col}" /><text x="${x + 12}" y="225" fill="#94a3b8" font-size="10" text-anchor="middle">${iso.slice(5)}</text>`;
  }
  cons.innerHTML = barSvg;
}

function renderBossesAndBucket() {
  const cg = document.getElementById('chestsGrid'), mg = document.getElementById('milestonesGrid'), bg = document.getElementById('bucketGrid');
  if (!cg || !mg || !bg) return;
  const wins = state.archive_vault.filter(v => v.pct >= 75).length;
  cg.innerHTML = `<div class="q-item"><strong style="color:var(--cyan);">Daily Clear Chest</strong><div class="sub-info">Win Days: ${wins}</div><button class="btn btn-cyan" style="margin-top:8px; width:100%;" onclick="claimChest('daily', 40, 20)">Claim (+40 XP / +20 G)</button></div>
    <div class="q-item"><strong style="color:var(--gold);">15-Day Milestone Chest</strong><div class="sub-info">Requires 15 Win Days (${wins}/15)</div><button class="btn btn-gold" style="margin-top:8px; width:100%;" ${wins < 15 ? 'disabled' : ''} onclick="claimChest('15day', 400, 200)">Claim (+400 XP / +200 G)</button></div>
    <div class="q-item"><strong style="color:var(--pink);">Monthly Chest</strong><div class="sub-info">Requires 30 Win Days (${wins}/30)</div><button class="btn btn-green" style="margin-top:8px; width:100%;" ${wins < 30 ? 'disabled' : ''} onclick="claimChest('monthly', 1000, 500)">Claim (+1,000 XP / +500 G)</button></div>`;
  mg.innerHTML = state.milestones.map(m => `<div class="q-item"><div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">${m.title}</strong><span class="sub-info">${m.date}</span></div><div style="font-size:0.8rem; margin:6px 0;">Reward: ${m.reward}</div><button class="btn ${m.done ? 'btn-green' : 'btn-gold'}" style="width:100%;" ${m.done ? 'disabled' : ''} onclick="completeMilestone('${m.id}')">${m.done ? 'Conquered ✓' : 'Complete & Claim'}</button></div>`).join('');
  bg.innerHTML = state.bucket_list.map(b => `<div class="q-item" style="display:flex; justify-content:space-between; align-items:center;">
    <div><strong>${b.title}</strong><div class="sub-info">+${b.xp} Rank XP</div></div>
    <button class="btn ${b.done ? 'btn-green' : 'btn-cyan'}" ${b.done ? 'disabled' : ''} onclick="completeBucketItem('${b.id}')">${b.done ? 'Mastered ✓' : 'Unlock'}</button>
  </div>`).join('');
}

function claimChest(tier, xp, g) {
  const key = todayIso();
  if (state.chest_claims[tier].includes(key)) return alert('Already claimed today!');
  state.chest_claims[tier].push(key);
  state.earned_xp += xp;
  state.gold += g;
  saveState();
}

function completeMilestone(id) {
  const m = state.milestones.find(x => x.id === id);
  if (!m || m.done) return;
  m.done = true;
  state.earned_xp += Number(m.xp || 1000);
  state.gold += Number(m.gold || 400);
  saveState();
}

function completeBucketItem(id) {
  const b = state.bucket_list.find(x => x.id === id);
  if (!b || b.done) return;
  b.done = true;
  state.earned_xp += Number(b.xp || 500);
  state.gold += 150;
  saveState();
}

function addMilestonePrompt() {
  const title = prompt('Milestone / Goal Name:'), date = prompt('Target Date (YYYY-MM-DD):', '2027-02-15');
  if (title && date) { state.milestones.push({ id: 'm_' + Date.now(), title, date, kind: 'boss', reward: '+1,000 XP + 400 G', xp: 1000, gold: 400, done: false }); saveState(); }
}

function addBucketPrompt() {
  const title = prompt('Lifetime Bucket List Skill / Goal:');
  if (!title) return;
  const xp = Number(prompt('Rank XP Reward (e.g. 500):', '500')) || 500;
  state.bucket_list.push({ id: 'b_' + Date.now(), title, xp, done: false });
  saveState();
}

function renderShop() {
  const sg = document.getElementById('shopGrid');
  if (!sg) return;
  sg.innerHTML = state.shop_rewards.map(r => `<div class="q-item"><div style="display:flex; justify-content:space-between;"><span class="cat-pill tag-Discipline">${r.tier}</span><strong style="color:var(--gold);">${r.cost} G</strong></div><div style="font-weight:800; margin:8px 0;">${r.title}</div><button class="btn btn-gold" style="width:100%;" onclick="buyReward('${r.id}')">Redeem (${r.cost} G)</button></div>`).join('');
}

function buyReward(id) {
  const r = state.shop_rewards.find(x => x.id === id);
  if (!r || state.gold < r.cost) return alert('Not enough Gold!');
  state.gold -= r.cost;
  alert(`Redeemed: ${r.title}!`);
  saveState();
}

function addRewardPrompt() {
  const title = prompt('Real-Life Reward Name:'), cost = Number(prompt('Gold Cost:', '120'));
  if (title && cost > 0) { state.shop_rewards.push({ id: 'r_' + Date.now(), title, cost, tier: 'Custom' }); saveState(); }
}
function applyFinanceDelta(type, mode, amt, reverse = false) {
  const dir = reverse ? -1 : 1;
  if (type === 'expense') {
    if (mode === 'cash') state.finance.cash_balance -= dir * amt;
    else state.finance.online_balance -= dir * amt;
  } else if (type === 'income') {
    if (mode === 'cash') state.finance.cash_balance += dir * amt;
    else state.finance.online_balance += dir * amt;
  } else if (type === 'cash_to_online') {
    state.finance.cash_balance -= dir * amt;
    state.finance.online_balance += dir * amt;
  } else if (type === 'online_to_cash') {
    state.finance.online_balance -= dir * amt;
    state.finance.cash_balance += dir * amt;
  }
}

function setStartingBalances() {
  const c = prompt('Current Cash in Hand (₹):', state.finance.cash_balance);
  if (c === null) return;
  const o = prompt('Current Online / UPI Balance (₹):', state.finance.online_balance);
  if (o === null) return;
  state.finance.cash_balance = Number(c) || 0;
  state.finance.online_balance = Number(o) || 0;
  saveState();
}

async function addFinanceTx() {
  const type = document.getElementById('finType').value;
  const mode = document.getElementById('finMode').value;
  const amount = Number(document.getElementById('finAmount').value || 0);
  const date = document.getElementById('finDate').value || todayIso();
  const category = document.getElementById('finCat').value;
  const person = document.getElementById('finPerson').value.trim() || 'Self / Merchant';
  const note = document.getElementById('finNote').value.trim() || category;
  if (amount <= 0) return alert('Enter a valid amount in ₹');
  const proof = await compressPhotoFile(document.getElementById('finReceiptInput').files[0]);
  applyFinanceDelta(type, mode, amount, false);
  state.finance.transactions.unshift({ id: 'tx_' + Date.now(), type, mode, amount, date, category, person, note, proof });
  document.getElementById('finAmount').value = '';
  document.getElementById('finNote').value = '';
  document.getElementById('finReceiptInput').value = '';
  saveState();
}

function deleteFinanceTx(id) {
  const idx = state.finance.transactions.findIndex(t => t.id === id);
  if (idx === -1) return;
  const t = state.finance.transactions[idx];
  applyFinanceDelta(t.type, t.mode, Number(t.amount), true);
  state.finance.transactions.splice(idx, 1);
  saveState();
}

function renderTreasury() {
  const list = document.getElementById('finLedgerList');
  if (!list) return;
  const cash = Number(state.finance.cash_balance || 0);
  const online = Number(state.finance.online_balance || 0);
  const net = cash + online;
  document.getElementById('finTotalBal').textContent = `₹${net.toLocaleString('en-IN')}`;
  document.getElementById('finCashBal').textContent = `₹${cash.toLocaleString('en-IN')}`;
  document.getElementById('finOnlineBal').textContent = `₹${online.toLocaleString('en-IN')}`;
  document.getElementById('finCondition').textContent = net >= 2000 ? 'Status: Strong Reserve' : net >= 500 ? 'Status: Stable' : 'Status: Low Balance Alert';

  const curYm = todayIso().slice(0, 7);
  let mSpent = 0, mIn = 0;
  state.finance.transactions.forEach(t => {
    if ((t.date || '').startsWith(curYm)) {
      if (t.type === 'expense') mSpent += Number(t.amount || 0);
      if (t.type === 'income') mIn += Number(t.amount || 0);
    }
  });
  document.getElementById('finMonthSpent').textContent = `₹${mSpent.toLocaleString('en-IN')}`;
  document.getElementById('finMonthIn').textContent = `₹${mIn.toLocaleString('en-IN')}`;

  const filter = document.getElementById('finFilterMode') ? document.getElementById('finFilterMode').value : 'all';
  const txs = state.finance.transactions.filter(t => filter === 'all' || t.mode === filter || t.type.includes('_to_'));
  list.innerHTML = txs.length === 0 ? '<div class="sub-info">No transactions recorded yet.</div>' : '';
  txs.forEach(t => {
    const isExp = t.type === 'expense', isInc = t.type === 'income';
    const sign = isExp ? '-' : isInc ? '+' : '⇄ ';
    const clr = isExp ? 'var(--red)' : isInc ? 'var(--green)' : 'var(--gold)';
    const modeLbl = t.type === 'cash_to_online' ? 'CASH → ONLINE' : t.type === 'online_to_cash' ? 'ONLINE → CASH' : t.mode.toUpperCase();
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="cat-pill ${isExp ? 'tag-Skill' : 'tag-Body'}">${modeLbl} • ${t.category}</span>
        <strong style="color:${clr};">${sign}₹${Number(t.amount).toLocaleString('en-IN')}</strong>
      </div>
      <div style="font-weight:800; margin:6px 0 2px;">${t.note}</div>
      <div class="sub-info">${t.date} | ${t.person}</div>
      <button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem; margin-top:6px;" onclick="deleteFinanceTx('${t.id}')">Delete</button>`;
    list.appendChild(card);
  });
}

function renderSettings() {
  document.getElementById('gistIdInput').value = state.gist_id || '';
  document.getElementById('githubTokenInput').value = state.github_token || '';
  document.getElementById('screenCapInput').value = state.screen_time_limit_mins;
  document.getElementById('overloadInput').value = state.overload_rate_pct;
  document.getElementById('modStudy').checked = state.modules.study !== false;
  document.getElementById('modWorkout').checked = state.modules.workout !== false;
  document.getElementById('modNutrition').checked = state.modules.nutrition !== false;
  const mq = document.getElementById('manageQuestsList');
  if (!mq) return;
  mq.innerHTML = state.quests.map(q => `<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid #334155;"><span style="font-size:0.82rem;">[${q.module.toUpperCase()} | ${q.category}] ${q.title} (${q.base_target} ${q.unit})</span><button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem;" onclick="deleteQuest('${q.id}')">Del</button></div>`).join('');
}

function saveSyncSettings() {
  state.gist_id = document.getElementById('gistIdInput').value.trim();
  state.github_token = document.getElementById('githubTokenInput').value.trim();
  state.screen_time_limit_mins = Number(document.getElementById('screenCapInput').value || 90);
  state.overload_rate_pct = Number(document.getElementById('overloadInput').value || 5);
  saveState();
}

function addQuest() {
  const title = document.getElementById('newQTitle').value.trim();
  const module = document.getElementById('newQModule').value;
  const category = document.getElementById('newQCat').value;
  const type = document.getElementById('newQType').value;
  const base_target = Number(document.getElementById('newQTarget').value || 1);
  const step = Number(document.getElementById('newQStep').value || 1);
  const unit = document.getElementById('newQUnit').value.trim() || 'done';
  if (!title) return;
  state.quests.push({ id: 'q_' + Date.now(), title, category, type, base_target, step, unit, xp: 20, gold: 10, scalable: false, module });
  document.getElementById('newQTitle').value = '';
  saveState();
}

function deleteQuest(id) { state.quests = state.quests.filter(q => q.id !== id); saveState(); }
function setWaterMeasure(ml) { const wq = state.quests.find(q => q.id === 'q_water'); if (wq) { wq.step = ml; saveState(); } }

function resetAllMemory() {
  if (!confirm('Reset all XP, Gold, and progress?')) return;
  localStorage.removeItem('life_game_cache');
  state.earned_xp = 0; state.gold = 100; state.daily_logs = {}; state.archive_vault = [];
  saveState();
}

function openTab(tabId, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + tabId).classList.add('active');
  if (btn) btn.classList.add('active');
}

function shiftDate(delta) {
  const d = new Date(viewDate + 'T00:00:00'); d.setDate(d.getDate() + delta);
  const nxt = d.toLocaleDateString('en-CA');
  if (nxt <= todayIso()) { viewDate = nxt; renderAll(); }
}

function goToday() { viewDate = todayIso(); renderAll(); }

function downloadBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `life_game_backup_${todayIso()}.json`;
  a.click();
}

function openJournalModal() {
  const j = state.journals[viewDate] || {};
  document.getElementById('jWin').value = j.win || '';
  document.getElementById('jLeak').value = j.leak || '';
  document.getElementById('jNext').value = j.next || `Wake @ ${state.tomorrow_plan.wake_time} - ${state.tomorrow_plan.subject}`;
  document.getElementById('journalModal').style.display = 'flex';
  saveJournalAndRenderCard();
}

function closeJournalModal() { document.getElementById('journalModal').style.display = 'none'; }

function saveJournalAndRenderCard() {
  const win = document.getElementById('jWin').value, leak = document.getElementById('jLeak').value, next = document.getElementById('jNext').value, edition = document.getElementById('storyEdition').value;
  state.journals[viewDate] = { win, leak, next };
  const c = document.getElementById('storyCanvas'), ctx = c.getContext('2d'), isGold = edition === 'milestone';
  const rk = getRankInfo(state.earned_xp), ageLv = getExactAgeLevel(), st = getDayStats(viewDate);
  const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
  grad.addColorStop(0, isGold ? '#1c1002' : '#090d24'); grad.addColorStop(1, isGold ? '#3b1d04' : '#1a103c');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = isGold ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 10; ctx.strokeRect(48, 48, 984, 1824);
  ctx.fillStyle = isGold ? '#fbbf24' : '#38bdf8'; ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${rk.name.toUpperCase()} • LV. ${ageLv} // ${isGold ? '15-DAY PHYSIQUE CHECKPOINT' : 'DAILY SYSTEM LOG'}`, 90, 145);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 66px sans-serif'; ctx.fillText(`DATE: ${viewDate}`, 90, 235);
  ctx.fillStyle = '#34d399'; ctx.font = 'bold 48px sans-serif'; ctx.fillText(`COMPLETION: ${st.pct}%  |  +${st.earnedXp} XP`, 90, 325);

  const latestP = state.physique_logs.at(-1);
  if (isGold && latestP && latestP.afterPhoto) {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 90, 380, 900, 760);
      drawStoryFooter(ctx, isGold, win, leak, next, latestP, 1210);
    };
    img.src = latestP.afterPhoto;
  } else {
    drawStoryFooter(ctx, isGold, win, leak, next, latestP, 480);
  }
}

function drawStoryFooter(ctx, isGold, win, leak, next, latestP, startY) {
  const drawBlock = (label, text, yPos) => {
    ctx.fillStyle = isGold ? '#fbbf24' : '#f472b6'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(label, 90, yPos);
    ctx.fillStyle = '#f8fafc'; ctx.font = '38px sans-serif'; ctx.fillText((text || 'Locked In.').slice(0, 42), 90, yPos + 54);
  };
  drawBlock('BIGGEST WIN:', win, startY);
  drawBlock('DISCIPLINE FIX:', leak, startY + 165);
  drawBlock('TOMORROW LOCK:', next, startY + 330);
  if (latestP) {
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 32px sans-serif';
    ctx.fillText(`STATS (${latestP.label}): ${latestP.weight}kg | Sh ${latestP.shoulders}" | Ch ${latestP.chest}" | Bi ${latestP.bicepR}"`, 90, 1690);
  }
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 36px sans-serif';
  ctx.fillText('@undead_monkey // LIFE GAME SYSTEM', 90, 1790);
}

function downloadStoryCard() {
  const a = document.createElement('a');
  a.download = `LifeGame_Story_${viewDate}.png`;
  a.href = document.getElementById('storyCanvas').toDataURL('image/png');
  a.click();
}

function init() {
  try {
    const cached = localStorage.getItem('life_game_cache');
    if (cached) state = Object.assign({}, state, JSON.parse(cached));
  } catch (e) {}
  if (document.getElementById('finDate')) document.getElementById('finDate').value = todayIso();
  renderAll();
  setInterval(renderTimers, 30000);
  if (state.gist_id && state.github_token) syncWithGist(true);
}

init();


