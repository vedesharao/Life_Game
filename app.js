const BIRTH_DATE = new Date('2009-06-25T03:30:00');
const SPRINT_START = new Date('2026-12-25T00:00:00');
let viewDate = new Date().toLocaleDateString('en-CA');
let calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

const RANKS = [
  { name: 'F-Rank', minXp: 0, nextXp: 1000, title: 'Unconditioned' },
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
    { id: 'q_study', title: 'Focused Study / Deep Work', category: 'Mind', type: 'counter', base_target: 240, step: 30, unit: 'mins', xp: 40, gold: 20, scalable: true, module: 'study' },
    { id: 'q_workout', title: 'Strength & Martial Training', category: 'Body', type: 'counter', base_target: 60, step: 15, unit: 'mins', xp: 25, gold: 12, scalable: true, module: 'workout' },
    { id: 'q_nutrition', title: 'Clean Nutrition & Protein Stack', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 15, gold: 8, scalable: false, module: 'nutrition' },
    { id: 'q_skill', title: 'Skill & Project Building', category: 'Skill', type: 'counter', base_target: 60, step: 30, unit: 'mins', xp: 20, gold: 10, scalable: false, module: 'core' }
  ],
  daily_logs: {},
  archive_vault: [],
  physique_logs: [
    { label: 'Day 0 Baseline (Dec 20, 2026)', date: '2026-12-20', weight: 54.0, shoulders: 13.5, chest: 31.0, torso: 19.5, waist: 28.0, bicepL: 10.5, bicepR: 10.8, forearmL: 9.5, forearmR: 10.0, thigh: 18.0, calf: 13.0 }
  ],
  milestones: [
    { id: 'm_1', title: 'Primary Grading / Certification', date: '2027-01-16', reward: '+1,000 XP + 400 G', xp: 1000, gold: 400, done: false },
    { id: 'm_2', title: 'Major Exam / Project Launch', date: '2027-03-01', reward: '+1,200 XP + 500 G', xp: 1200, gold: 500, done: false },
    { id: 'm_3', title: 'Level 18.00 Milestone', date: '2027-06-25', reward: '+2,000 XP + 800 G', xp: 2000, gold: 800, done: false }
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
  finance: { cash_balance: 0, online_balance: 0, transactions: [] }
};
function todayIso() { return new Date().toLocaleDateString('en-CA'); }

function getExactAgeLevel() {
  return ((Date.now() - BIRTH_DATE.getTime()) / (365.2425 * 86400000)).toFixed(2);
}

function getSprintDayNum(iso) {
  return Math.floor((new Date(iso + 'T00:00:00') - SPRINT_START) / 86400000) + 1;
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
  return log.mod_override ? Object.assign({}, state.modules, log.mod_override) : state.modules;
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
  return Math.round(q.base_target * (1 + weeks * (Number(state.overload_rate_pct || 5) / 100)));
}

function getDayStats(iso) {
  const active = getActiveQuests(iso);
  if (active.length === 0) return { pct: 100, earnedXp: 0, earnedGold: 0, mult: 1.0, tier: 'REST DAY' };
  const log = getDayLog(iso);
  let ratioSum = 0, baseXp = 0, baseGold = 0;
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
  let mult = 1.0, tier = 'STANDARD';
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
  const gistUrl = ['https://' + 'api.' + 'github.com', 'gists', state.gist_id].join('/');
  try {
    const res = await fetch(gistUrl, {
      headers: { Authorization: 'token ' + state.github_token, Accept: 'application/vnd.github.v3+json' }
    });
    if (!res.ok) throw new Error('Fetch failed');
    const data = await res.json();
    const files = data.files || {};
    const fileObj = files['life_game_data.json'] || files['life_game_state.json'] || Object.values(files)[0];
    let remote = {};
    if (fileObj && fileObj.content) {
      try { remote = JSON.parse(fileObj.content); } catch (e) { remote = {}; }
    }
    const rTime = Number(remote.updated_at || 0);
    const lTime = Number(state.updated_at || 0);
    if (forcePull ? rTime > 0 : rTime > lTime) {
      const keepGist = state.gist_id, keepTok = state.github_token;
      state = Object.assign({}, state, remote, { gist_id: keepGist, github_token: keepTok });
      if (todayIso() < '2026-12-25') { state.earned_xp = 0; state.gold = 100; }
      localStorage.setItem('life_game_cache', JSON.stringify(state));
      renderAll();
    } else {
      const cleanPayload = Object.assign({}, state, { github_token: '' });
      const targetName = fileObj && fileObj.filename ? fileObj.filename : 'life_game_data.json';
      const patchRes = await fetch(gistUrl, {
        method: 'PATCH',
        headers: {
          Authorization: 'token ' + state.github_token,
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
  renderRankSidebar();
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
  const rk = getRankInfo(state.earned_xp), st = getDayStats(viewDate), sDay = getSprintDayNum(viewDate), ageLv = getExactAgeLevel();
  document.getElementById('hudRank').textContent = rk.name;
  document.getElementById('hudAgeLevel').textContent = 'Lv. ' + ageLv;
  document.getElementById('hudXpText').textContent = state.earned_xp.toLocaleString() + ' / ' + rk.nextXp.toLocaleString() + ' XP';
  const span = Math.max(1, rk.nextXp - rk.minXp);
  const pct = rk.nextXp === rk.minXp ? 100 : Math.min(100, Math.round(((state.earned_xp - rk.minXp) / span) * 100));
  document.getElementById('hudXpFill').style.width = pct + '%';
  document.getElementById('hudGold').textContent = state.gold + ' G';
  document.getElementById('hudSprintDay').textContent = sDay >= 1 ? 'Day ' + sDay + ' / 182' : 'Pre-Sprint (' + sDay + ')';
  document.getElementById('viewDateLabel').textContent = viewDate === todayIso() ? 'Today (' + viewDate + ')' : viewDate;
  document.getElementById('daySummaryBadge').textContent = st.pct + '% (+' + st.earnedXp + ' XP' + (st.mult > 1 ? ' ⚡' + st.mult + 'x' : '') + ')';
}

function renderTimers() {
  const grid = document.getElementById('multiTimersGrid');
  if (!grid) return;
  const now = new Date();
  grid.innerHTML = state.timers.map(t => {
    const diff = new Date(t.date) - now;
    let timeStr = 'COMPLETED';
    if (diff > 0) {
      const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000);
      timeStr = d + 'd ' + h + 'h ' + m + 'm';
    }
    return '<div class="timer-box"><div style="display:flex; justify-content:space-between; align-items:center;"><strong style="font-size:0.78rem; color:var(--cyan);">' + t.title + '</strong><span style="cursor:pointer; color:var(--muted); font-size:0.75rem;" onclick="editTimer(\'' + t.id + '\')">✎</span></div><div class="timer-val">' + timeStr + '</div><div class="sub-info">' + t.date.slice(0, 10) + '</div></div>';
  }).join('');
}

function addTimerPrompt() {
  const title = prompt('Timer Title:');
  if (!title) return;
  const dateStr = prompt('Target Date (YYYY-MM-DD):', '2027-02-01');
  if (!dateStr) return;
  state.timers.push({ id: 't_' + Date.now(), title, date: dateStr + 'T09:00:00' });
  saveState();
}

function editTimer(id) {
  const t = state.timers.find(x => x.id === id);
  if (!t) return;
  const action = prompt('Edit Title (or type DELETE to remove):', t.title);
  if (action === null) return;
  if (action.trim().toUpperCase() === 'DELETE') { state.timers = state.timers.filter(x => x.id !== id); saveState(); return; }
  const newDate = prompt('Target Date (YYYY-MM-DD):', t.date.slice(0, 10));
  if (action.trim()) t.title = action.trim();
  if (newDate) t.date = newDate + 'T09:00:00';
  saveState();
}

function renderRankSidebar() {
  const rk = getRankInfo(state.earned_xp), ageLv = getExactAgeLevel(), st = getDayStats(viewDate), log = getDayLog(viewDate);
  document.getElementById('emblemRankText').textContent = rk.name.toUpperCase();
  document.getElementById('emblemAgeText').textContent = 'Lv. ' + ageLv + ' • ' + rk.title;
  document.getElementById('emblemXpSub').textContent = state.earned_xp.toLocaleString() + ' / ' + rk.nextXp.toLocaleString() + ' XP';
  document.getElementById('charStateTitle').textContent = viewDate < '2026-12-25' ? 'PRE-SPRINT SANDBOX (STARTS DEC 25)' : (log.screen_mins > state.screen_time_limit_mins ? 'SCREEN DEBUFF ACTIVE' : st.tier);
  const banner = document.getElementById('tomorrowBanner');
  if (banner) banner.textContent = 'Tomorrow Lock: ' + state.tomorrow_plan.wake_time + ' — ' + state.tomorrow_plan.subject;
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
  document.getElementById('screenTimeVal').textContent = log.screen_mins + ' / ' + state.screen_time_limit_mins + ' mins';
  list.innerHTML = '';
  const active = getActiveQuests(viewDate);
  if (active.length === 0) { list.innerHTML = '<div class="q-item">All optional modules paused for this day. Zero penalties!</div>'; return; }
  active.forEach(q => {
    const tgt = getScaledTarget(q), val = Number(log.progress[q.id] || 0), isOver = val > tgt, isDone = val >= tgt;
    const card = document.createElement('div');
    card.className = 'q-item ' + (isOver ? 'over' : isDone ? 'done' : '');
    const dis = log.finalized ? 'disabled' : '';
    let btns = '';
    if (q.type === 'check') {
      btns = '<button class="btn ' + (isDone ? 'btn-green' : 'btn-cyan') + '" ' + dis + ' onclick="setQuestVal(\'' + q.id + '\', ' + (isDone ? 0 : 1) + ')">' + (isDone ? 'Completed ✓' : 'Complete') + '</button>';
    } else {
      btns = '<button class="btn btn-red" ' + dis + ' onclick="stepQuest(\'' + q.id + '\', -' + q.step + ')">-' + q.step + '</button>' +
        '<strong style="min-width:85px; text-align:center;">' + val + ' / ' + tgt + ' ' + q.unit + '</strong>' +
        '<button class="btn btn-cyan" ' + dis + ' onclick="stepQuest(\'' + q.id + '\', ' + q.step + ')">+' + q.step + '</button>' +
        '<button class="btn btn-gold" ' + dis + ' onclick="setQuestVal(\'' + q.id + '\', ' + tgt + ')">Max</button>';
    }
    card.innerHTML = '<div class="q-top"><div><span class="cat-pill tag-' + q.category + '">' + q.category + ' • ' + q.module + '</span> <strong style="margin-left:6px;">' + q.title + '</strong><div class="sub-info">Base: +' + q.xp + ' XP | +' + q.gold + ' G' + (q.scalable ? ' • Auto-Scales' : '') + '</div></div><div class="q-controls">' + btns + '</div></div>';
    list.appendChild(card);
  });
}

function stepQuest(id, delta) { const log = getDayLog(viewDate); if (!log.finalized) { log.progress[id] = Math.max(0, Number(log.progress[id] || 0) + delta); saveState(); } }
function setQuestVal(id, val) { const log = getDayLog(viewDate); if (!log.finalized) { log.progress[id] = val; saveState(); } }

function addScreenTime(mins) {
  const log = getDayLog(viewDate);
  log.screen_mins += mins;
  if (viewDate >= '2026-12-25' && log.screen_mins > state.screen_time_limit_mins && !log.penalty_applied) {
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
  if (viewDate < '2026-12-25') {
    alert('Pre-Sprint Sandbox Mode (Before Dec 25, 2026): Practice only — 0 XP and 0 Gold recorded until Day 1 on Dec 25!');
    return;
  }
  const log = getDayLog(viewDate);
  if (log.finalized) return alert('This day is already finalized!');
  const st = getDayStats(viewDate);
  if (st.pct < 75 && !confirm('Completion is ' + st.pct + '% (below 75%). Finalize anyway?')) return;
  log.finalized = true;
  state.earned_xp += st.earnedXp;
  state.gold += st.earnedGold;
  if (st.pct < 75) state.earned_xp = Math.max(0, state.earned_xp - 40);
  state.archive_vault = state.archive_vault.filter(a => a.date !== viewDate);
  state.archive_vault.push({ date: viewDate, pct: st.pct, xp: st.earnedXp });
  alert('Day Finalized! Earned: +' + st.earnedXp + ' XP & +' + st.earnedGold + ' G');
  saveState();
}
function savePhysiqueLog() {
  const label = document.getElementById('cpSelect').value;
  const base = state.physique_logs[0];
  state.physique_logs.push({
    label, date: todayIso(),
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
    calf: Number(document.getElementById('pCalf').value || base.calf)
  });
  if (todayIso() >= '2026-12-25') { state.earned_xp += 150; state.gold += 75; }
  saveState();
}

function renderPhysique() {
  const list = document.getElementById('physiqueList');
  if (!list) return;
  const b = state.physique_logs[0];
  const d = (v, bv) => { const diff = (v - bv).toFixed(1); return diff >= 0 ? '+' + diff : diff; };
  list.innerHTML = state.physique_logs.slice().reverse().map(p =>
    '<div class="q-item"><div style="display:flex; justify-content:space-between;"><strong style="color:var(--cyan);">' + p.label + '</strong><span class="sub-info">' + p.date + '</span></div>' +
    '<div style="font-size:0.8rem; margin-top:6px;">Weight: <b>' + p.weight + ' kg</b> (' + d(p.weight, b.weight) + ') | Shoulders: <b>' + p.shoulders + '"</b> (' + d(p.shoulders, b.shoulders) + ') | Chest: <b>' + p.chest + '"</b> (' + d(p.chest, b.chest) + ') | Waist: <b>' + p.waist + '"</b> (' + d(p.waist, b.waist) + ')<br>' +
    'Biceps (L/R): <b>' + p.bicepL + '" / ' + p.bicepR + '"</b> | Forearms: <b>' + p.forearmL + '" / ' + p.forearmR + '"</b> | Thighs: <b>' + p.thigh + '"</b> | Calves: <b>' + p.calf + '"</b></div></div>'
  ).join('');
}

function shiftCalMonth(delta) { calMonthCursor = new Date(calMonthCursor.getFullYear(), calMonthCursor.getMonth() + delta, 1); renderCalendar(); }
function resetCalMonth() { const now = new Date(); calMonthCursor = new Date(now.getFullYear(), now.getMonth(), 1); renderCalendar(); }

function addCalendarDeadline() {
  const title = document.getElementById('calEventTitle').value.trim(), date = document.getElementById('calEventDate').value;
  if (!title || !date) return;
  state.milestones.push({ id: 'm_' + Date.now(), title, date, reward: '+1,000 XP + 400 G', xp: 1000, gold: 400, done: false });
  document.getElementById('calEventTitle').value = '';
  saveState();
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;
  const y = calMonthCursor.getFullYear(), m = calMonthCursor.getMonth();
  document.getElementById('calMonthTitle').textContent = calMonthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = days.map(d => '<div class="cal-head">' + d + '</div>').join('');
  const firstDay = new Date(y, m, 1).getDay(), totalDays = new Date(y, m + 1, 0).getDate(), today = todayIso();
  for (let i = 0; i < firstDay; i++) html += '<div></div>';
  for (let d = 1; d <= totalDays; d++) {
    const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const isFuture = iso > today, st = getDayStats(iso);
    let cls = isFuture ? 'future' : st.pct >= 100 ? 'over' : st.pct >= 75 ? 'win' : (state.daily_logs[iso] ? 'miss' : '');
    if (iso === viewDate) cls += ' selected';
    const clickAttr = isFuture ? '' : 'onclick="selectCalDate(\'' + iso + '\')"';
    const pctTag = (!isFuture && state.daily_logs[iso]) ? '<div style="font-size:0.7rem; color:var(--cyan);">' + st.pct + '%</div>' : '';
    html += '<div class="cal-cell ' + cls + '" ' + clickAttr + '><div style="font-weight:800; font-size:0.8rem;">' + d + '</div>' + pctTag + '</div>';
  }
  grid.innerHTML = html;
  const dl = document.getElementById('calDeadlinesList');
  if (dl) dl.innerHTML = state.milestones.map(ms => '<div class="q-item" style="display:flex; justify-content:space-between; align-items:center;"><div><strong style="color:var(--gold);">' + ms.title + '</strong><div class="sub-info">' + ms.date + ' (' + ms.reward + ')</div></div><span class="cat-pill ' + (ms.done ? 'tag-Body' : 'tag-Discipline') + '">' + (ms.done ? 'DONE' : 'ACTIVE') + '</span></div>').join('');
}

function selectCalDate(iso) { viewDate = iso; renderAll(); }

function buildLineChartSvg(points, maxVal, targetVal, color, unitLabel) {
  const w = 600, h = 160, padL = 34, padR = 14, padT = 16, padB = 24;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const top = Math.max(maxVal, targetVal, 1);
  const yTarget = padT + plotH - (targetVal / top) * plotH;
  let svg = '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (w - padR) + '" y2="' + (padT + plotH) + '" stroke="#334155" />';
  svg += '<line x1="' + padL + '" y1="' + yTarget + '" x2="' + (w - padR) + '" y2="' + yTarget + '" stroke="#fbbf24" stroke-dasharray="4,4" stroke-width="1.2" />';
  svg += '<text x="' + (padL - 4) + '" y="' + (yTarget + 3) + '" fill="#fbbf24" font-size="9" text-anchor="end">' + targetVal + unitLabel + '</text>';
  let poly = '', dots = '';
  points.forEach((pt, idx) => {
    const x = padL + (points.length > 1 ? (idx / (points.length - 1)) * plotW : plotW / 2);
    const y = padT + plotH - (Math.min(top, pt.val) / top) * plotH;
    poly += x + ',' + y + ' ';
    dots += '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="' + color + '" />';
    if (points.length <= 15 || idx % 5 === 0 || idx === points.length - 1) {
      svg += '<text x="' + x + '" y="' + (h - 6) + '" fill="#94a3b8" font-size="9" text-anchor="middle">' + pt.label + '</text>';
    }
  });
  return svg + '<polyline fill="none" stroke="' + color + '" stroke-width="2.4" points="' + poly.trim() + '" />' + dots;
}

function renderStatusCharts() {
  const radar = document.getElementById('radarSvg'), bars = document.getElementById('attributeBars'), cons = document.getElementById('consistencySvg');
  if (!radar || !bars || !cons) return;
  const st = getDayStats(viewDate), wins = state.archive_vault.filter(v => v.pct >= 75).length, bDone = state.bucket_list.filter(b => b.done).length;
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
    const pts = attrs.map((_, i) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return (cx + rMax * f * Math.cos(a)) + ',' + (cy + rMax * f * Math.sin(a)); }).join(' ');
    gridSvg += '<polygon points="' + pts + '" fill="none" stroke="rgba(148,163,184,0.22)" />';
  });
  attrs.forEach((at, i) => {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2, r = (at.val / 100) * rMax;
    polyPts += (cx + r * Math.cos(a)) + ',' + (cy + r * Math.sin(a)) + ' ';
    const lx = cx + (rMax + 26) * Math.cos(a), ly = cy + (rMax + 26) * Math.sin(a);
    gridSvg += '<text x="' + lx + '" y="' + ly + '" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">' + at.label + '</text>';
  });
  radar.innerHTML = gridSvg + '<polygon points="' + polyPts.trim() + '" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2.5" />';
  bars.innerHTML = attrs.map(a => '<div style="margin-bottom:8px;"><div style="display:flex; justify-content:space-between;"><span>' + a.label + '</span><b>' + Math.round(a.val) + ' / 100</b></div><div style="height:8px; background:#1e293b; border-radius:6px; overflow:hidden;"><div style="width:' + a.val + '%; height:100%; background:linear-gradient(90deg,#38bdf8,#fbbf24);"></div></div></div>').join('');

  let barSvg = '';
  for (let i = 14; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = d.toLocaleDateString('en-CA'), pct = getDayStats(iso).pct, h = Math.round((pct / 100) * 165), x = 25 + (14 - i) * 37;
    const col = pct >= 100 ? '#fbbf24' : pct >= 75 ? '#34d399' : '#38bdf8';
    barSvg += '<rect x="' + x + '" y="' + (205 - h) + '" width="24" height="' + Math.max(4, h) + '" rx="4" fill="' + col + '" /><text x="' + (x + 12) + '" y="225" fill="#94a3b8" font-size="10" text-anchor="middle">' + iso.slice(5) + '</text>';
  }
  cons.innerHTML = barSvg;

  const rangeDays = Number(document.getElementById('graphRangeSelect') ? document.getElementById('graphRangeSelect').value : 15);
  const dates = [];
  for (let i = rangeDays - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    dates.push(d.toLocaleDateString('en-CA'));
  }

  const overallSvg = document.getElementById('overallMasterySvg');
  if (overallSvg) {
    const pts = dates.map(iso => ({ label: iso.slice(5), val: getDayStats(iso).pct }));
    overallSvg.innerHTML = buildLineChartSvg(pts, 135, 100, '#34d399', '%');
  }

  const grid = document.getElementById('individualQuestGraphs');
  if (grid) {
    const active = getActiveQuests(viewDate);
    let cardsHtml = active.map(q => {
      const tgt = getScaledTarget(q);
      const pts = dates.map(iso => ({ label: iso.slice(5), val: Number(getDayLog(iso).progress[q.id] || 0) }));
      const maxVal = Math.max(tgt * 1.2, ...pts.map(p => p.val));
      const todayVal = Number(getDayLog(viewDate).progress[q.id] || 0);
      return '<div class="q-item" style="padding:10px;"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;"><strong style="font-size:0.82rem; color:var(--cyan);">' + q.title + '</strong><span class="sub-info">' + todayVal + '/' + tgt + ' ' + q.unit + '</span></div><svg viewBox="0 0 600 160" style="width:100%; height:115px;">' + buildLineChartSvg(pts, maxVal, tgt, '#38bdf8', '') + '</svg></div>';
    }).join('');

    const scrPts = dates.map(iso => ({ label: iso.slice(5), val: Number(getDayLog(iso).screen_mins || 0) }));
    const scrMax = Math.max(state.screen_time_limit_mins * 1.3, ...scrPts.map(p => p.val));
    cardsHtml += '<div class="q-item" style="padding:10px;"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;"><strong style="font-size:0.82rem; color:var(--red);">Screen Time (Cap Limit)</strong><span class="sub-info">' + getDayLog(viewDate).screen_mins + '/' + state.screen_time_limit_mins + 'm</span></div><svg viewBox="0 0 600 160" style="width:100%; height:115px;">' + buildLineChartSvg(scrPts, scrMax, state.screen_time_limit_mins, '#f87171', 'm') + '</svg></div>';
    grid.innerHTML = cardsHtml;
  }
}

function renderBossesAndBucket() {
  const mg = document.getElementById('milestonesGrid'), bg = document.getElementById('bucketGrid');
  if (!mg || !bg) return;
  mg.innerHTML = state.milestones.map(m => '<div class="q-item"><div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">' + m.title + '</strong><span class="sub-info">' + m.date + '</span></div><div style="font-size:0.8rem; margin:6px 0;">Reward: ' + m.reward + '</div><button class="btn ' + (m.done ? 'btn-green' : 'btn-gold') + '" style="width:100%;" ' + (m.done ? 'disabled' : '') + ' onclick="completeMilestone(\'' + m.id + '\')">' + (m.done ? 'Conquered ✓' : 'Complete & Claim') + '</button></div>').join('');
  bg.innerHTML = state.bucket_list.map(b => '<div class="q-item" style="display:flex; justify-content:space-between; align-items:center;"><div><strong>' + b.title + '</strong><div class="sub-info">+' + b.xp + ' Rank XP</div></div><button class="btn ' + (b.done ? 'btn-green' : 'btn-cyan') + '" ' + (b.done ? 'disabled' : '') + ' onclick="completeBucketItem(\'' + b.id + '\')">' + (b.done ? 'Mastered ✓' : 'Unlock') + '</button></div>').join('');
}

function completeMilestone(id) { const m = state.milestones.find(x => x.id === id); if (m && !m.done) { m.done = true; state.earned_xp += Number(m.xp || 1000); state.gold += Number(m.gold || 400); saveState(); } }
function completeBucketItem(id) { const b = state.bucket_list.find(x => x.id === id); if (b && !b.done) { b.done = true; state.earned_xp += Number(b.xp || 500); state.gold += 150; saveState(); } }
function addMilestonePrompt() { const title = prompt('Goal Name:'), date = prompt('Target Date (YYYY-MM-DD):', '2027-02-15'); if (title && date) { state.milestones.push({ id: 'm_' + Date.now(), title, date, reward: '+1,000 XP + 400 G', xp: 1000, gold: 400, done: false }); saveState(); } }
function addBucketPrompt() { const title = prompt('Bucket List Skill / Goal:'); if (title) { const xp = Number(prompt('Rank XP Reward:', '500')) || 500; state.bucket_list.push({ id: 'b_' + Date.now(), title, xp, done: false }); saveState(); } }
function renderShop() {
  const sg = document.getElementById('shopGrid');
  if (!sg) return;
  sg.innerHTML = state.shop_rewards.map(r => '<div class="q-item"><div style="display:flex; justify-content:space-between;"><span class="cat-pill tag-Discipline">' + r.tier + '</span><strong style="color:var(--gold);">' + r.cost + ' G</strong></div><div style="font-weight:800; margin:8px 0;">' + r.title + '</div><button class="btn btn-gold" style="width:100%;" onclick="buyReward(\'' + r.id + '\')">Redeem (' + r.cost + ' G)</button></div>').join('');
}

function buyReward(id) { const r = state.shop_rewards.find(x => x.id === id); if (!r || state.gold < r.cost) return alert('Not enough Gold!'); state.gold -= r.cost; alert('Redeemed: ' + r.title + '!'); saveState(); }
function addRewardPrompt() { const title = prompt('Reward Name:'), cost = Number(prompt('Gold Cost:', '120')); if (title && cost > 0) { state.shop_rewards.push({ id: 'r_' + Date.now(), title, cost, tier: 'Custom' }); saveState(); } }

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

function addFinanceTx() {
  const type = document.getElementById('finType').value;
  const mode = document.getElementById('finMode').value;
  const amount = Number(document.getElementById('finAmount').value || 0);
  const date = document.getElementById('finDate').value || todayIso();
  const category = document.getElementById('finCat').value;
  const person = document.getElementById('finPerson').value.trim() || 'Unspecified Source';
  const note = document.getElementById('finNote').value.trim() || category;
  if (amount <= 0) return alert('Enter a valid amount in ₹');
  applyFinanceDelta(type, mode, amount, false);
  state.finance.transactions.unshift({ id: 'tx_' + Date.now(), type, mode, amount, date, category, person, note });
  document.getElementById('finAmount').value = '';
  document.getElementById('finPerson').value = '';
  document.getElementById('finNote').value = '';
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
  const cash = Number(state.finance.cash_balance || 0), online = Number(state.finance.online_balance || 0), net = cash + online;
  document.getElementById('finTotalBal').textContent = '₹' + net.toLocaleString('en-IN');
  document.getElementById('finCashBal').textContent = '₹' + cash.toLocaleString('en-IN');
  document.getElementById('finOnlineBal').textContent = '₹' + online.toLocaleString('en-IN');
  document.getElementById('finCondition').textContent = net >= 2000 ? 'Status: Strong Reserve' : net >= 500 ? 'Status: Stable' : 'Status: Low Balance Alert';

  const curYm = todayIso().slice(0, 7);
  let mSpent = 0, mIn = 0;
  state.finance.transactions.forEach(t => {
    if ((t.date || '').startsWith(curYm)) {
      if (t.type === 'expense') mSpent += Number(t.amount || 0);
      if (t.type === 'income') mIn += Number(t.amount || 0);
    }
  });
  document.getElementById('finMonthSpent').textContent = '₹' + mSpent.toLocaleString('en-IN');
  document.getElementById('finMonthIn').textContent = '₹' + mIn.toLocaleString('en-IN');

  const typeFilter = document.getElementById('finFilterType') ? document.getElementById('finFilterType').value : 'all';
  const modeFilter = document.getElementById('finFilterMode') ? document.getElementById('finFilterMode').value : 'all';
  const txs = state.finance.transactions.filter(t => {
    const matchType = typeFilter === 'all' || t.type === typeFilter;
    const matchMode = modeFilter === 'all' || t.mode === modeFilter || t.type.includes('_to_');
    return matchType && matchMode;
  });

  list.innerHTML = txs.length === 0 ? '<div class="sub-info">No matching transactions recorded yet.</div>' : '';
  txs.forEach(t => {
    const isExp = t.type === 'expense', isInc = t.type === 'income';
    const sign = isExp ? '-' : isInc ? '+' : '⇄ ';
    const clr = isExp ? 'var(--red)' : isInc ? 'var(--green)' : 'var(--gold)';
    const modeLbl = t.type === 'cash_to_online' ? 'CASH → ONLINE' : t.type === 'online_to_cash' ? 'ONLINE → CASH' : t.mode.toUpperCase();
    const flowLbl = isInc ? 'From: ' + t.person : isExp ? 'Paid To: ' + t.person : 'Self Transfer';
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = '<div style="display:flex; justify-content:space-between; align-items:center;"><span class="cat-pill ' + (isExp ? 'tag-Skill' : 'tag-Body') + '">' + modeLbl + ' • ' + t.category + '</span><strong style="color:' + clr + ';">' + sign + '₹' + Number(t.amount).toLocaleString('en-IN') + '</strong></div><div style="font-weight:800; margin:6px 0 2px;">Reason: ' + t.note + '</div><div class="sub-info">' + t.date + ' | ' + flowLbl + '</div><button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem; margin-top:6px;" onclick="deleteFinanceTx(\'' + t.id + '\')">Delete</button>';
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
  mq.innerHTML = state.quests.map(q => '<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid #334155;"><span style="font-size:0.82rem;">[' + q.module.toUpperCase() + ' | ' + q.category + '] ' + q.title + ' (+' + q.xp + ' XP)</span><button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem;" onclick="deleteQuest(\'' + q.id + '\')">Del</button></div>').join('');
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
  const xp = Math.max(5, Math.min(100, Number(document.getElementById('newQXp').value || 20)));
  if (!title) return;
  state.quests.push({ id: 'q_' + Date.now(), title, category, type, base_target, step, unit, xp, gold: Math.round(xp / 2), scalable: false, module });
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
  a.download = 'life_game_backup_' + todayIso() + '.json';
  a.click();
}

function init() {
  const defaultQuests = JSON.parse(JSON.stringify(state.quests));
  try {
    const cached = localStorage.getItem('life_game_cache');
    if (cached) state = Object.assign({}, state, JSON.parse(cached));
  } catch (e) {}
  if (todayIso() < '2026-12-25') {
    state.earned_xp = 0;
    state.gold = 100;
    state.archive_vault = [];
    state.quests = defaultQuests;
  }
  if (document.getElementById('finDate')) document.getElementById('finDate').value = todayIso();
  renderAll();
  setInterval(renderTimers, 30000);
  if (state.gist_id && state.github_token) syncWithGist(true);
}

init();
