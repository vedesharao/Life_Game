const SPRINT_START = '2026-12-25';
const SPRINT_END = '2027-06-25';

const RANKS = [
  { name: 'E-Rank Novice', minXp: 0 },
  { name: 'D-Rank Trainee', minXp: 500 },
  { name: 'C-Rank Fighter', minXp: 1500 },
  { name: 'B-Rank Contender', minXp: 3200 },
  { name: 'A-Rank Master', minXp: 6000 },
  { name: 'S-Rank Black Belt', minXp: 10000 },
  { name: 'National Monarch', minXp: 16000 }
];

const DEFAULT_QUESTS = [
  { id: 'q_wake', title: '4:45 AM Wake-Up Lock', category: 'Discipline', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 25, gold: 15, scalable: false, module: 'core' },
  { id: 'q_bath_water', title: 'Bath Before Morning Water', category: 'Discipline', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 20, gold: 10, scalable: false, module: 'core' },
  { id: 'q_nutri_am', title: '4:45 AM Ragi + Coffee + 8 Raisins', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 20, gold: 10, scalable: false, module: 'nutrition' },
  { id: 'q_nutri_mid', title: '11:30 AM 4 Badam + 4 Cashews', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 15, gold: 10, scalable: false, module: 'nutrition' },
  { id: 'q_nutri_pm', title: '5:15 PM Crunchy Masala Soya Chivda', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 20, gold: 10, scalable: false, module: 'nutrition' },
  { id: 'q_water', title: 'Daily Hydration', category: 'Body', type: 'counter', base_target: 3000, step: 250, unit: 'ml', xp: 30, gold: 15, scalable: false, module: 'core' },
  { id: 'q_study', title: '2nd PU / JEE Self-Study', category: 'Mind', type: 'counter', base_target: 180, step: 30, unit: 'mins', xp: 60, gold: 30, scalable: true, module: 'study' },
  { id: 'q_karate', title: 'Shito-Ryu Karate / Conditioning', category: 'Skill', type: 'counter', base_target: 60, step: 15, unit: 'mins', xp: 50, gold: 25, scalable: true, module: 'workout' },
  { id: 'q_build', title: 'Project / Coding Execution', category: 'Mind', type: 'counter', base_target: 60, step: 30, unit: 'mins', xp: 40, gold: 20, scalable: false, module: 'core' }
];

const DEFAULT_ARMORY = [
  { id: 'out_gi', name: 'White Karate Gi', slot: 'outfit', color: '#f8fafc', cost: 0, owned: true },
  { id: 'out_hoodie', name: 'Shadow Stealth Hoodie', slot: 'outfit', color: '#1e293b', cost: 250, owned: false },
  { id: 'out_monarch', name: 'Gold Trim Grandmaster Gi', slot: 'outfit', color: '#fbbf24', cost: 800, owned: false },
  { id: 'wpn_none', name: 'Empty Hands (Karate)', slot: 'weapon', color: '#94a3b8', cost: 0, owned: true },
  { id: 'wpn_bo', name: 'Hardwood Bo Staff', slot: 'weapon', color: '#b45309', cost: 300, owned: false },
  { id: 'wpn_katana', name: 'Steel Training Katana', slot: 'weapon', color: '#38bdf8', cost: 700, owned: false },
  { id: 'acc_brown', name: 'Senior Brown Belt', slot: 'accessory', color: '#78350f', cost: 0, owned: true },
  { id: 'acc_black', name: '1st Dan Black Belt', slot: 'accessory', color: '#090d16', cost: 500, owned: false }
];

const DEFAULT_MILESTONES = [
  { id: 'ms_bb', title: 'Shito-Ryu Black Belt Exam', date: '2027-01-16', kind: 'boss', reward: '+1000 XP + 500 G', done: false },
  { id: 'ms_d15', title: 'Day 15 Check-In & Mirror Selfie', date: '2027-01-09', kind: 'checkpoint', reward: '+300 XP + 150 G', done: false },
  { id: 'ms_d30', title: 'Day 30 Check-In & Mirror Selfie', date: '2027-01-24', kind: 'checkpoint', reward: '+300 XP + 150 G', done: false },
  { id: 'ms_bday', title: '18th Birthday Monarch Finale', date: '2027-06-25', kind: 'boss', reward: '+2000 XP + 1000 G', done: false }
];

const DEFAULT_REWARDS = [
  { id: 'rw_1', title: '30 Mins Guilt-Free Gaming / Anime', cost: 80, tier: 'Daily' },
  { id: 'rw_2', title: 'Favorite Bakery / Street Snack Treat', cost: 150, tier: 'Daily' },
  { id: 'rw_3', title: 'Movie Night / Outing with Friends', cost: 400, tier: 'Weekly' },
  { id: 'rw_4', title: 'New Training Gear / Watch Fund +₹500', cost: 1000, tier: 'Monthly' }
];

let state = {
  earned_xp: 0,
  gold: 100,
  gist_id: '',
  github_token: '',
  ai_api_key: '',
  screen_time_limit_mins: 90,
  overload_rate_pct: 5,
  active_region: 'All Regions',
  modules: { study: true, workout: true, nutrition: true },
  quests: JSON.parse(JSON.stringify(DEFAULT_QUESTS)),
  daily_logs: {},
  archive_vault: [],
  physique_logs: [
    { label: 'Day 0 Baseline', date: '2026-12-20', weight: 54.0, shoulders: 13.5, chest: 31.0, torso: 19.5, waist: 28.0 }
  ],
  milestones: JSON.parse(JSON.stringify(DEFAULT_MILESTONES)),
  shop_rewards: JSON.parse(JSON.stringify(DEFAULT_REWARDS)),
  armory: JSON.parse(JSON.stringify(DEFAULT_ARMORY)),
  equipped: { outfitId: 'out_gi', weaponId: 'wpn_none', accId: 'acc_brown' },
  chest_claims: { daily: [], '15day': [], monthly: [] },
  finance: { cash_balance: 0, online_balance: 0, transactions: [] },
  journals: {},
  tomorrow_plan: { wake_time: '04:45', subject: 'Electronics / Physics' },
  ai_history: [],
  user_notes: ['Vegetarian', 'Shito-Ryu Karate Senior Brown Belt', '2nd PU Electronics & JEE Prep'],
  updated_at: 0
};

let viewDate = todayIso();
let calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let pendingAiFile = null;

function todayIso() {
  return new Date().toLocaleDateString('en-CA');
}

function getSprintDayNum(iso) {
  const start = new Date(SPRINT_START + 'T00:00:00');
  const cur = new Date(iso + 'T00:00:00');
  return Math.floor((cur - start) / 86400000) + 1;
}

function getRankInfo(xp) {
  let cur = RANKS[0];
  let next = RANKS[1] || null;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      cur = RANKS[i];
      next = RANKS[i + 1] || null;
    }
  }
  return { name: cur.name, minXp: cur.minXp, nextXp: next ? next.minXp : cur.minXp };
}

function getDayLog(iso) {
  if (!state.daily_logs[iso]) {
    state.daily_logs[iso] = { progress: {}, screen_mins: 0, finalized: false, penalty_applied: false };
  }
  return state.daily_logs[iso];
}

function getActiveQuests() {
  return state.quests.filter(q => {
    if (q.module === 'study' && state.modules.study === false) return false;
    if (q.module === 'workout' && state.modules.workout === false) return false;
    if (q.module === 'nutrition' && state.modules.nutrition === false) return false;
    return true;
  });
}

function getScaledTarget(q) {
  if (!q.scalable || !state.overload_rate_pct) return Number(q.base_target || 1);
  const wins = state.archive_vault.filter(v => v.pct >= 75).length;
  const weeks = Math.floor(wins / 7);
  const mult = 1 + (weeks * (state.overload_rate_pct / 100));
  return Math.round(Number(q.base_target || 1) * mult);
}

function getDayStats(iso) {
  const active = getActiveQuests();
  const log = getDayLog(iso);
  if (active.length === 0) return { pct: 100, earnedXp: 0, earnedGold: 0, doneCount: 0, totalCount: 0 };
  let totalRatio = 0, earnedXp = 0, earnedGold = 0, doneCount = 0;
  active.forEach(q => {
    const tgt = getScaledTarget(q);
    const val = Number(log.progress[q.id] || 0);
    const ratio = Math.min(1, val / Math.max(1, tgt));
    totalRatio += ratio;
    if (ratio >= 1) {
      doneCount++;
      earnedXp += Number(q.xp || 20);
      earnedGold += Number(q.gold || 10);
    }
  });
  return {
    pct: Math.round((totalRatio / active.length) * 100),
    earnedXp,
    earnedGold,
    doneCount,
    totalCount: active.length
  };
}
async function syncWithGist(forcePull = false) {
  const pill = document.getElementById('syncStatusPill');
  if (!state.gist_id || !state.github_token) {
    if (pill) pill.textContent = 'Local Mode (Add Gist ID)';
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
    const fileObj = files['life_game_state.json'] || files['life_game_data.json'] || Object.values(files).at(0);
    let remote = {};
    if (fileObj && fileObj.content) {
      try { remote = JSON.parse(fileObj.content); } catch (e) { remote = {}; }
    }
    const rTime = Number(remote.updated_at || 0);
    const lTime = Number(state.updated_at || 0);
    if (forcePull || rTime > lTime) {
      const keepGist = state.gist_id;
      const keepTok = state.github_token;
      const keepAi = state.ai_api_key;
      state = Object.assign({}, state, remote, {
        gist_id: keepGist,
        github_token: keepTok,
        ai_api_key: remote.ai_api_key || keepAi
      });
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

function init() {
  const cached = localStorage.getItem('life_game_cache');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      state = Object.assign({}, state, parsed);
      if (!state.finance) state.finance = { cash_balance: 0, online_balance: 0, transactions: new Array() };
      if (!Array.isArray(state.finance.transactions)) state.finance.transactions = new Array();
      if (!Array.isArray(state.ai_history)) state.ai_history = new Array();
      if (!Array.isArray(state.user_notes)) state.user_notes = new Array();
    } catch (e) {}
  }
  const finDateEl = document.getElementById('finDate');
  if (finDateEl && !finDateEl.value) finDateEl.value = todayIso();
  renderAll();
  if (state.gist_id && state.github_token) syncWithGist(true);
}

function renderAll() {
  renderTopHud();
  renderCharacter();
  renderQuests();
  renderPhysique();
  renderCalendar();
  renderStatusCharts();
  renderTreasury();
  renderArmory();
  renderBosses();
  renderShop();
  renderSettings();
  renderAiChat();
}

function renderTopHud() {
  const rk = getRankInfo(state.earned_xp);
  const st = getDayStats(viewDate);
  const sDay = getSprintDayNum(viewDate);
  document.getElementById('hudRank').textContent = rk.name;
  document.getElementById('hudLevel').textContent = `Lv.${Math.floor(state.earned_xp / 200) + 1}`;
  document.getElementById('hudXpText').textContent = `${state.earned_xp} / ${rk.nextXp} XP`;
  const span = Math.max(1, rk.nextXp - rk.minXp);
  const pct = rk.nextXp === rk.minXp ? 100 : Math.min(100, Math.round(((state.earned_xp - rk.minXp) / span) * 100));
  document.getElementById('hudXpFill').style.width = pct + '%';
  document.getElementById('hudGold').textContent = `${state.gold} G`;
  document.getElementById('hudSprintDay').textContent = sDay >= 1 ? `Day ${sDay} / 182` : `Pre-Sprint (${sDay})`;
  document.getElementById('viewDateLabel').textContent = viewDate === todayIso() ? `Today (${viewDate})` : viewDate;
  document.getElementById('daySummaryBadge').textContent = `${st.pct}% Done (+${st.earnedXp} XP)`;
  const rSel = document.getElementById('regionSelect');
  if (rSel) rSel.value = state.active_region || 'All Regions';
}

function renderCharacter() {
  const st = getDayStats(viewDate);
  const log = getDayLog(viewDate);
  const isOver = st.pct >= 100;
  const isSick = log.screen_mins > state.screen_time_limit_mins;
  const outfit = state.armory.find(a => a.id === state.equipped.outfitId) || { name: 'White Karate Gi', color: '#f8fafc' };
  const weapon = state.armory.find(a => a.id === state.equipped.weaponId) || { name: 'Empty Hands' };
  const acc = state.armory.find(a => a.id === state.equipped.accId) || { name: 'Brown Belt', color: '#78350f' };
  document.getElementById('avatarOutfitColor').setAttribute('fill', outfit.color);
  document.getElementById('avatarBeltColor').setAttribute('fill', acc.color);
  document.getElementById('avatarAura').style.opacity = isOver ? '0.95' : st.pct >= 75 ? '0.55' : '0.18';
  document.getElementById('charStateTitle').textContent = isSick ? 'SCREEN DEBUFF ACTIVE' : isOver ? 'OVERDRIVE MONARCH' : st.pct >= 75 ? 'LOCKED IN FIGHTER' : 'TRAINING STANCE';
  document.getElementById('charGearText').textContent = `Gear: ${outfit.name} | ${weapon.name} | ${acc.name}`;
  const banner = document.getElementById('tomorrowBanner');
  if (banner) {
    banner.textContent = `Tomorrow's Lock: Wake @ ${state.tomorrow_plan.wake_time} — Focus: ${state.tomorrow_plan.subject}`;
  }
}
function renderQuests() {
  const list = document.getElementById('questList');
  if (!list) return;
  const active = getActiveQuests();
  const log = getDayLog(viewDate);
  list.innerHTML = '';
  active.forEach(q => {
    const tgt = getScaledTarget(q);
    const val = Number(log.progress[q.id] || 0);
    const done = val >= tgt;
    const card = document.createElement('div');
    card.className = 'q-item' + (done ? ' done' : '');
    let ctrlHtml = '';
    if (q.type === 'check') {
      ctrlHtml = `<button class="btn ${done ? 'btn-green' : 'btn-cyan'}" ${log.finalized ? 'disabled' : ''} onclick="toggleQuestCheck('${q.id}')">${done ? 'Completed ✓' : 'Mark Done'}</button>`;
    } else {
      ctrlHtml = `
        <button class="btn btn-red" style="padding:6px 10px;" ${log.finalized ? 'disabled' : ''} onclick="stepQuest('${q.id}', -${q.step})">-${q.step}</button>
        <span style="font-weight:800; font-size:0.86rem; min-width:86px; text-align:center;">${val} / ${tgt} ${q.unit}</span>
        <button class="btn btn-cyan" style="padding:6px 10px;" ${log.finalized ? 'disabled' : ''} onclick="stepQuest('${q.id}', ${q.step})">+${q.step}</button>
        <button class="btn btn-gold" style="padding:6px 10px;" ${log.finalized ? 'disabled' : ''} onclick="completeQuestFull('${q.id}')">Max</button>`;
    }
    card.innerHTML = `
      <div class="q-top">
        <div>
          <span class="cat-pill tag-${q.category}">${q.category}</span>
          <strong style="margin-left:6px; font-size:0.94rem;">${q.title}</strong>
          <div class="sub-info">Reward: +${q.xp} XP | +${q.gold} G ${q.scalable ? '• Auto-Scales' : ''}</div>
        </div>
        <div class="q-controls">${ctrlHtml}</div>
      </div>`;
    list.appendChild(card);
  });
  const scrEl = document.getElementById('screenTimeVal');
  if (scrEl) scrEl.textContent = `${log.screen_mins} / ${state.screen_time_limit_mins} mins`;
}

function toggleQuestCheck(id) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  const q = state.quests.find(x => x.id === id);
  if (!q) return;
  const tgt = getScaledTarget(q);
  log.progress[id] = Number(log.progress[id] || 0) >= tgt ? 0 : tgt;
  saveState();
}

function stepQuest(id, delta) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  const cur = Number(log.progress[id] || 0);
  log.progress[id] = Math.max(0, cur + delta);
  saveState();
}

function completeQuestFull(id) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  const q = state.quests.find(x => x.id === id);
  if (!q) return;
  log.progress[id] = getScaledTarget(q);
  saveState();
}

function addScreenTime(mins) {
  const log = getDayLog(viewDate);
  log.screen_mins = Math.max(0, Number(log.screen_mins || 0) + mins);
  if (log.screen_mins > state.screen_time_limit_mins && !log.penalty_applied) {
    log.penalty_applied = true;
    state.earned_xp = Math.max(0, state.earned_xp - 50);
    alert('Screen Time Limit Breached! -50 XP Debuff applied.');
  }
  saveState();
}

function saveTomorrowPlan() {
  const w = document.getElementById('wakeTimeInput').value;
  const s = document.getElementById('tomorrowSubjectInput').value.trim();
  if (w) state.tomorrow_plan.wake_time = w;
  if (s) state.tomorrow_plan.subject = s;
  const wq = state.quests.find(q => q.id === 'q_wake');
  if (wq && w) wq.title = `${w} Wake-Up Lock`;
  saveState();
}

function finalizeDay() {
  const log = getDayLog(viewDate);
  if (log.finalized) return alert('This day is already finalized in the Archive Vault.');
  const st = getDayStats(viewDate);
  if (!confirm(`Finalize ${viewDate} at ${st.pct}% completion (+${st.earnedXp} XP, +${st.earnedGold} G)?`)) return;
  log.finalized = true;
  state.earned_xp += st.earnedXp;
  state.gold += st.earnedGold;
  state.archive_vault.push({ date: viewDate, pct: st.pct, xp: st.earnedXp, gold: st.earnedGold });
  saveState();
}

function savePhysiqueLog() {
  const label = document.getElementById('cpSelect').value;
  const weight = parseFloat(document.getElementById('pWeight').value);
  const shoulders = parseFloat(document.getElementById('pShoulders').value);
  const chest = parseFloat(document.getElementById('pChest').value);
  const torso = parseFloat(document.getElementById('pTorso').value);
  const waist = parseFloat(document.getElementById('pWaist').value);
  if (isNaN(weight) || isNaN(shoulders) || isNaN(chest) || isNaN(torso) || isNaN(waist)) return alert('Fill all 5 numbers.');
  state.physique_logs.push({ label, date: todayIso(), weight, shoulders, chest, torso, waist });
  state.earned_xp += 150;
  state.gold += 75;
  saveState();
}

function renderPhysique() {
  const list = document.getElementById('physiqueList');
  if (!list) return;
  list.innerHTML = '';
  const base = state.physique_logs.at(0);
  state.physique_logs.slice().reverse().forEach(p => {
    const dW = base ? (p.weight - base.weight).toFixed(1) : '0.0';
    const dC = base ? (p.chest - base.chest).toFixed(1) : '0.0';
    const dWaist = base ? (p.waist - base.waist).toFixed(1) : '0.0';
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong style="color:var(--green);">${p.label}</strong><span class="sub-info">${p.date}</span></div>
      <div style="margin-top:6px; font-size:0.84rem; line-height:1.5;">
        Weight: <b>${p.weight} kg</b> (${dW >= 0 ? '+' + dW : dW}) | Shoulders: <b>${p.shoulders}"</b><br>
        Chest: <b>${p.chest}"</b> (${dC >= 0 ? '+' + dC : dC}) | Torso: <b>${p.torso}"</b> | Waist: <b>${p.waist}"</b> (${dWaist >= 0 ? '+' + dWaist : dWaist})
      </div>`;
    list.appendChild(card);
  });
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;
  const y = calMonthCursor.getFullYear(), m = calMonthCursor.getMonth();
  document.getElementById('calMonthTitle').textContent = calMonthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  grid.innerHTML = new Array('Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat').map(d => `<div class="cal-head">${d}</div>`).join('');
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  for (let i = 0; i < firstDay; i++) grid.innerHTML += '<div></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isFuture = iso > todayIso();
    const st = getDayStats(iso);
    const ms = state.milestones.filter(x => x.date === iso);
    let cls = 'cal-cell';
    if (iso === viewDate) cls += ' selected';
    if (isFuture) cls += ' future';
    else if (st.pct >= 100) cls += ' over';
    else if (st.pct >= 75) cls += ' win';
    else if (state.daily_logs[iso]) cls += ' miss';
    const firstMs = ms.at(0);
    grid.innerHTML += `<div class="${cls}" onclick="${isFuture ? '' : `selectCalDate('${iso}')`}">
      <div style="display:flex; justify-content:space-between; font-weight:800; font-size:0.82rem;"><span>${d}</span>${ms.length ? '<span>⚔️</span>' : ''}</div>
      <div class="sub-info" style="font-size:0.72rem;">${isFuture ? (firstMs ? firstMs.title.slice(0, 10) : '') : st.pct + '%'}</div>
    </div>`;
  }
  const dlList = document.getElementById('calDeadlinesList');
  if (dlList) {
    dlList.innerHTML = state.milestones.map(x => `<div class="q-item"><strong style="color:var(--gold);">${x.title}</strong><div class="sub-info">${x.date} (${x.kind.toUpperCase()})</div></div>`).join('');
  }
}

function selectCalDate(iso) { viewDate = iso; renderAll(); }
function shiftCalMonth(delta) { calMonthCursor = new Date(calMonthCursor.getFullYear(), calMonthCursor.getMonth() + delta, 1); renderCalendar(); }
function resetCalMonth() { calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1); renderCalendar(); }
function addCalendarDeadline() {
  const title = document.getElementById('calEventTitle').value.trim();
  const date = document.getElementById('calEventDate').value;
  const kind = document.getElementById('calEventType').value;
  if (!title || !date) return;
  state.milestones.push({ id: 'm_' + Date.now(), title, date, kind, reward: '+500 XP + 250 G', done: false });
  document.getElementById('calEventTitle').value = '';
  saveState();
}

function renderStatusCharts() {
  const svg = document.getElementById('radarSvg');
  if (!svg) return;
  const cats = { Mind: 0, Body: 0, Discipline: 0, Skill: 0 };
  Object.values(state.daily_logs).forEach(log => {
    state.quests.forEach(q => {
      if (cats[q.category] !== undefined && Number(log.progress[q.id] || 0) >= getScaledTarget(q)) cats[q.category] += 1;
    });
  });
  const vals = new Array(
    Math.min(100, 20 + cats.Mind * 8),
    Math.min(100, 20 + cats.Body * 8),
    Math.min(100, 20 + cats.Discipline * 8),
    Math.min(100, 20 + cats.Skill * 8),
    Math.min(100, 25 + state.archive_vault.length * 5),
    Math.min(100, 20 + Math.floor(state.earned_xp / 100))
  );
  const labels = new Array('INT (Study)', 'STR (Body)', 'WIL (Disc)', 'AGI (Karate)', 'END (Streak)', 'MON (Rank)');
  const cx = 180, cy = 160, rMax = 105;
  let web = '';
  new Array(0.25, 0.5, 0.75, 1).forEach(f => {
    const pts = vals.map((_, i) => {
      const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      return `${cx + Math.cos(ang) * rMax * f},${cy + Math.sin(ang) * rMax * f}`;
    }).join(' ');
    web += `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.25)" />`;
  });
  const poly = vals.map((v, i) => {
    const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    const r = (v / 100) * rMax;
    return `${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`;
  }).join(' ');
  const lblSvg = labels.map((l, i) => {
    const ang = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return `<text x="${cx + Math.cos(ang) * (rMax + 24)}" y="${cy + Math.sin(ang) * (rMax + 18)}" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">${l}</text>`;
  }).join('');
  svg.innerHTML = web + `<polygon points="${poly}" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2.5" />` + lblSvg;
  document.getElementById('attributeBars').innerHTML = labels.map((l, i) => `<div style="margin:4px 0;">${l}: <b style="color:var(--gold);">${vals.at(i)} / 100</b></div>`).join('');

  const cSvg = document.getElementById('consistencySvg');
  if (!cSvg) return;
  const recent = new Array();
  for (let i = 14; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = d.toLocaleDateString('en-CA');
    recent.push({ d: iso.slice(5), pct: getDayStats(iso).pct });
  }
  cSvg.innerHTML = recent.map((item, idx) => {
    const h = Math.round((item.pct / 100) * 180);
    const x = 18 + idx * 38;
    const clr = item.pct >= 100 ? '#fbbf24' : item.pct >= 75 ? '#34d399' : '#38bdf8';
    return `<rect x="${x}" y="${210 - h}" width="24" height="${Math.max(4, h)}" rx="4" fill="${clr}" />` +
      `<text x="${x + 12}" y="232" fill="#94a3b8" font-size="10" text-anchor="middle">${item.d}</text>`;
  }).join('');
}

function setStartingBalances() {
  const c = prompt('Enter Current Cash in Hand (₹):', state.finance.cash_balance || 0);
  if (c !== null && !isNaN(parseFloat(c))) state.finance.cash_balance = parseFloat(c);
  const o = prompt('Enter Current Online / UPI / Bank Balance (₹):', state.finance.online_balance || 0);
  if (o !== null && !isNaN(parseFloat(o))) state.finance.online_balance = parseFloat(o);
  saveState();
}

function applyFinanceDelta(type, mode, amt, reverse = false) {
  const s = reverse ? -1 : 1;
  if (type === 'expense') {
    if (mode === 'cash') state.finance.cash_balance = Math.round((state.finance.cash_balance - s * amt) * 100) / 100;
    else state.finance.online_balance = Math.round((state.finance.online_balance - s * amt) * 100) / 100;
  } else if (type === 'income') {
    if (mode === 'cash') state.finance.cash_balance = Math.round((state.finance.cash_balance + s * amt) * 100) / 100;
    else state.finance.online_balance = Math.round((state.finance.online_balance + s * amt) * 100) / 100;
  } else if (type === 'cash_to_online') {
    state.finance.cash_balance = Math.round((state.finance.cash_balance - s * amt) * 100) / 100;
    state.finance.online_balance = Math.round((state.finance.online_balance + s * amt) * 100) / 100;
  } else if (type === 'online_to_cash') {
    state.finance.online_balance = Math.round((state.finance.online_balance - s * amt) * 100) / 100;
    state.finance.cash_balance = Math.round((state.finance.cash_balance + s * amt) * 100) / 100;
  }
}

function compressReceiptImage(file) {
  return new Promise(resolve => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => resolve('');
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function addFinanceTx() {
  const type = document.getElementById('finType').value;
  const mode = document.getElementById('finMode').value;
  const amount = parseFloat(document.getElementById('finAmount').value);
  const date = document.getElementById('finDate').value || todayIso();
  const category = document.getElementById('finCat').value;
  const person = document.getElementById('finPerson').value.trim() || 'Self / Merchant';
  const note = document.getElementById('finNote').value.trim() || 'Recorded Entry';
  const fileEl = document.getElementById('finReceiptInput');
  if (isNaN(amount) || amount <= 0) return alert('Enter a valid amount in ₹.');
  const fileObj = fileEl && fileEl.files ? fileEl.files.item(0) : null;
  const proof = await compressReceiptImage(fileObj);
  applyFinanceDelta(type, mode, amount, false);
  state.finance.transactions.unshift({ id: 'tx_' + Date.now(), type, mode, amount, date, category, person, note, proof });
  document.getElementById('finAmount').value = '';
  document.getElementById('finPerson').value = '';
  document.getElementById('finNote').value = '';
  if (fileEl) fileEl.value = '';
  saveState();
}

function deleteFinanceTx(id) {
  const idx = state.finance.transactions.findIndex(t => t.id === id);
  if (idx === -1) return;
  const tx = state.finance.transactions.at(idx);
  applyFinanceDelta(tx.type, tx.mode, tx.amount, true);
  state.finance.transactions.splice(idx, 1);
  saveState();
}

function viewReceiptProof(id) {
  const tx = state.finance.transactions.find(t => t.id === id);
  if (!tx || !tx.proof) return;
  document.getElementById('proofModalTitle').textContent = `Proof: ${tx.note} (₹${tx.amount} on ${tx.date})`;
  document.getElementById('proofModalImg').src = tx.proof;
  const dl = document.getElementById('proofDownloadLink');
  dl.href = tx.proof;
  dl.download = `Proof_${tx.date}_Rs${tx.amount}.jpg`;
  document.getElementById('proofModal').style.display = 'flex';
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
  document.getElementById('finMonthIn').textContent = `Received: ₹${mIn.toLocaleString('en-IN')}`;

  const filter = document.getElementById('finFilterMode') ? document.getElementById('finFilterMode').value : 'all';
  const txs = state.finance.transactions.filter(t => filter === 'all' || t.mode === filter || t.type.includes('_to_'));
  list.innerHTML = txs.length === 0 ? '<div class="sub-info">No transactions recorded yet.</div>' : '';
  txs.forEach(t => {
    const isExp = t.type === 'expense', isInc = t.type === 'income';
    const sign = isExp ? '-' : isInc ? '+' : '⇄ ';
    const clr = isExp ? 'var(--red)' : isInc ? 'var(--green)' : 'var(--gold)';
    const modeLbl = t.type === 'cash_to_online' ? 'CASH → ONLINE' : t.type === 'online_to_cash' ? 'ONLINE → CASH' : t.mode.toUpperCase();
    const proofBtn = t.proof ? `<button class="btn btn-cyan" style="padding:4px 8px; font-size:0.74rem;" onclick="viewReceiptProof('${t.id}')">View Proof</button>` : '';
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="cat-pill ${isExp ? 'tag-Skill' : 'tag-Body'}">${modeLbl} • ${t.category}</span>
        <strong style="color:${clr}; font-size:1rem;">${sign}₹${Number(t.amount).toLocaleString('en-IN')}</strong>
      </div>
      <div style="font-weight:800; margin:6px 0 2px;">${t.note}</div>
      <div class="sub-info">${t.date} | ${t.person}</div>
      <div style="display:flex; gap:6px; margin-top:8px;">
        ${proofBtn}
        <button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem;" onclick="deleteFinanceTx('${t.id}')">Delete</button>
      </div>`;
    list.appendChild(card);
  });
}

function renderArmory() {
  const g = document.getElementById('armoryGrid');
  if (!g) return;
  g.innerHTML = '';
  state.armory.forEach(item => {
    const isEq = state.equipped.outfitId === item.id || state.equipped.weaponId === item.id || state.equipped.accId === item.id;
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `<div style="display:flex; justify-content:space-between;"><span class="cat-pill tag-Skill">${item.slot}</span><strong style="color:var(--gold);">${item.owned ? 'OWNED' : item.cost + ' G'}</strong></div>
      <div style="font-weight:800; margin:7px 0;">${item.name}</div>
      <button class="btn ${isEq ? 'btn-green' : item.owned ? 'btn-cyan' : 'btn-gold'}" style="width:100%;" onclick="buyOrEquip('${item.id}')">${isEq ? 'Equipped' : item.owned ? 'Equip' : 'Unlock (' + item.cost + ' G)'}</button>`;
    g.appendChild(card);
  });
}

function buyOrEquip(id) {
  const it = state.armory.find(a => a.id === id);
  if (!it) return;
  if (!it.owned) { if (state.gold < it.cost) return alert('Not enough Gold!'); state.gold -= it.cost; it.owned = true; }
  if (it.slot === 'outfit') state.equipped.outfitId = it.id;
  if (it.slot === 'weapon') state.equipped.weaponId = it.id;
  if (it.slot === 'accessory') state.equipped.accId = it.id;
  saveState();
}

function addRealLifeGear() {
  const name = document.getElementById('irlItemName').value.trim(), slot = document.getElementById('irlItemSlot').value, color = document.getElementById('irlItemColor').value;
  if (!name) return;
  state.armory.push({ id: 'irl_' + Date.now(), name, slot, color, cost: 0, owned: true });
  document.getElementById('irlItemName').value = '';
  saveState();
}

function renderBosses() {
  const cg = document.getElementById('chestsGrid'), mg = document.getElementById('milestonesGrid');
  if (!cg || !mg) return;
  const wins = state.archive_vault.filter(v => v.pct >= 75).length;
  cg.innerHTML = `<div class="q-item"><strong style="color:var(--cyan);">Daily Clear Chest</strong><div class="sub-info">Win Days Logged: ${wins}</div><button class="btn btn-cyan" style="margin-top:8px; width:100%;" onclick="claimChest('daily', 50, 25)">Claim Daily Bonus (+50 XP / +25 G)</button></div>
    <div class="q-item"><strong style="color:var(--gold);">15-Day Milestone Chest</strong><div class="sub-info">Requires 15 Win Days (${wins}/15)</div><button class="btn btn-gold" style="margin-top:8px; width:100%;" ${wins < 15 ? 'disabled' : ''} onclick="claimChest('15day', 500, 250)">Claim 15-Day Chest (+500 XP / +250 G)</button></div>
    <div class="q-item"><strong style="color:var(--pink);">Monthly Monarch Chest</strong><div class="sub-info">Requires 30 Win Days (${wins}/30)</div><button class="btn btn-green" style="margin-top:8px; width:100%;" ${wins < 30 ? 'disabled' : ''} onclick="claimChest('monthly', 1500, 750)">Claim Monthly Chest (+1500 XP / +750 G)</button></div>`;
  mg.innerHTML = state.milestones.map(m => `<div class="q-item"><div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">${m.title}</strong><span class="sub-info">${m.date}</span></div><div style="font-size:0.8rem; margin:6px 0;">Reward: ${m.reward}</div><button class="btn ${m.done ? 'btn-green' : 'btn-gold'}" style="width:100%;" ${m.done ? 'disabled' : ''} onclick="completeMilestone('${m.id}')">${m.done ? 'Conquered!' : 'Defeat Boss & Claim'}</button></div>`).join('');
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
  state.earned_xp += m.kind === 'boss' ? 1000 : 300;
  state.gold += m.kind === 'boss' ? 500 : 150;
  saveState();
}

function addMilestonePrompt() {
  const title = prompt('Milestone / Boss Name:'), date = prompt('Target Date (YYYY-MM-DD):', '2027-02-15');
  if (title && date) { state.milestones.push({ id: 'm_' + Date.now(), title, date, kind: 'boss', reward: '+1000 XP + 500 G', done: false }); saveState(); }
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
  const title = prompt('Real-Life Reward Name:'), cost = Number(prompt('Gold Cost:', '150'));
  if (title && cost > 0) { state.shop_rewards.push({ id: 'r_' + Date.now(), title, cost, tier: 'Custom' }); saveState(); }
}

function renderSettings() {
  document.getElementById('gistIdInput').value = state.gist_id || '';
  document.getElementById('githubTokenInput').value = state.github_token || '';
  document.getElementById('aiApiKeyInput').value = state.ai_api_key || '';
  document.getElementById('screenCapInput').value = state.screen_time_limit_mins;
  document.getElementById('overloadInput').value = state.overload_rate_pct;
  document.getElementById('modStudy').checked = state.modules.study !== false;
  document.getElementById('modWorkout').checked = state.modules.workout !== false;
  document.getElementById('modNutrition').checked = state.modules.nutrition !== false;
  const mq = document.getElementById('manageQuestsList');
  if (!mq) return;
  mq.innerHTML = state.quests.map(q => `<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid #334155;"><span style="font-size:0.82rem;">[${q.category}] ${q.title} (${q.base_target} ${q.unit})</span><button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem;" onclick="deleteQuest('${q.id}')">Del</button></div>`).join('');
}

function saveSyncSettings() {
  state.gist_id = document.getElementById('gistIdInput').value.trim();
  state.github_token = document.getElementById('githubTokenInput').value.trim();
  state.ai_api_key = document.getElementById('aiApiKeyInput').value.trim();
  state.screen_time_limit_mins = Number(document.getElementById('screenCapInput').value || 90);
  state.overload_rate_pct = Number(document.getElementById('overloadInput').value || 5);
  saveState();
}

function addQuest() {
  const title = document.getElementById('newQTitle').value.trim(), category = document.getElementById('newQCat').value, type = document.getElementById('newQType').value;
  const base_target = Number(document.getElementById('newQTarget').value || 1), step = Number(document.getElementById('newQStep').value || 1), unit = document.getElementById('newQUnit').value.trim() || 'done';
  if (!title) return;
  state.quests.push({ id: 'q_' + Date.now(), title, category, type, base_target, step, unit, xp: 20, gold: 10, scalable: false, module: 'core' });
  document.getElementById('newQTitle').value = '';
  saveState();
}

function deleteQuest(id) { state.quests = state.quests.filter(q => q.id !== id); saveState(); }
function setWaterMeasure(ml) { const wq = state.quests.find(q => q.id === 'q_water'); if (wq) { wq.step = ml; saveState(); } }

function resetAllMemory() {
  if (!confirm('Reset all XP, Gold, and progress?')) return;
  localStorage.removeItem('life_game_cache');
  state.earned_xp = 0; state.gold = 100; state.daily_logs = {}; state.archive_vault = new Array();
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
function changeRegion(val) { state.active_region = val; saveState(); }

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
  const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
  grad.addColorStop(0, isGold ? '#1c1002' : '#090d24'); grad.addColorStop(1, isGold ? '#3b1d04' : '#1a103c');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = isGold ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 10; ctx.strokeRect(48, 48, 984, 1824);
  ctx.fillStyle = isGold ? '#fbbf24' : '#38bdf8'; ctx.font = 'bold 42px sans-serif';
  ctx.fillText(isGold ? 'LIFE GAME // MILESTONE CHRONICLE' : 'LIFE GAME // SYSTEM LOG', 95, 145);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 68px sans-serif'; ctx.fillText(`DATE: ${viewDate}`, 95, 240);
  const st = getDayStats(viewDate);
  ctx.fillStyle = '#34d399'; ctx.font = 'bold 52px sans-serif'; ctx.fillText(`COMPLETION: ${st.pct}%   |   +${st.earnedXp} XP`, 95, 340);
  const drawBlock = (label, text, yPos) => {
    ctx.fillStyle = isGold ? '#fbbf24' : '#f472b6'; ctx.font = 'bold 36px sans-serif'; ctx.fillText(label, 95, yPos);
    ctx.fillStyle = '#f8fafc'; ctx.font = '40px sans-serif'; ctx.fillText((text || 'Locked In.').slice(0, 42), 95, yPos + 60);
  };
  drawBlock('BIGGEST WIN:', win, 500); drawBlock('DISCIPLINE NOTE:', leak, 740); drawBlock('TOMORROW MISSION:', next, 980);
  const latestP = state.physique_logs.at(-1);
  if (latestP) { ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 36px sans-serif'; ctx.fillText(`PHYSIQUE (${latestP.label}): ${latestP.weight}kg | Chest ${latestP.chest}" | Waist ${latestP.waist}"`, 95, 1260); }
  ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 38px sans-serif'; ctx.fillText('@undead_monkey // LIFE GAME SYSTEM', 95, 1800);
}

function downloadStoryCard() {
  const a = document.createElement('a');
  a.download = `LifeGame_Story_${viewDate}.png`;
  a.href = document.getElementById('storyCanvas').toDataURL('image/png');
  a.click();
}
function renderAiChat() {
  const box = document.getElementById('aiChatBox');
  if (!box) return;
  if (!state.ai_history || state.ai_history.length === 0) {
    box.innerHTML = `<div style="background:rgba(56,189,248,0.14); border:1px solid var(--cyan); padding:10px 13px; border-radius:12px; font-size:0.84rem; line-height:1.5;">
      <b>SYSTEM ARCHITECT ONLINE (ALL-IN-ONE SMART AI):</b><br>
      Unified Personal Assistant, 2nd PU Electronics &amp; PCM Teacher, Dojo Coach &amp; Financial Guide — with <b>File Reader &amp; File Provider</b>.<br>
      • <b>Smart AI Key:</b> Paste your free Gemini (<code>AIza...</code> / <code>AQ....</code>) or Groq (<code>gsk_...</code>) key in <b>Settings &amp; Sync</b>.<br>
      • <b>Upload &amp; Read:</b> Click <b>📎 File</b> to attach any text, code, CSV, JSON, or image file.<br>
      • <b>Commands:</b> <i>"Change wakeup to 7am and mark done"</i>, <i>"Mark study done"</i>, <i>"Add quest ..."</i>, <i>"Spent ₹150 on ..."</i>, or <i>"Create file notes.txt: ..."</i>
    </div>`;
    return;
  }
  box.innerHTML = state.ai_history.map(m => {
    const isUser = m.role === 'user';
    return `<div style="align-self:${isUser ? 'flex-end' : 'flex-start'}; max-width:86%; background:${isUser ? 'linear-gradient(135deg,#0ea5e9,#38bdf8)' : 'rgba(30,41,82,0.95)'}; color:${isUser ? '#04101f' : '#f8fafc'}; border:1px solid ${isUser ? 'transparent' : 'var(--border)'}; padding:9px 13px; border-radius:13px; font-size:0.84rem; white-space:pre-wrap; line-height:1.45;"><b>${isUser ? 'You' : 'System Master'}:</b>\n${m.text}</div>`;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

function clearAiChat() { state.ai_history = new Array(); saveState(); }

function executeAiActions(actions) {
  if (!Array.isArray(actions)) return new Array();
  const logs = new Array();
  actions.forEach(act => {
    if (act.type === 'add_quest' && act.title) {
      state.quests.push({ id: 'q_' + Date.now() + Math.floor(Math.random() * 99), title: act.title, category: act.category || 'Mind', type: act.qtype || 'counter', base_target: Number(act.target || 60), step: Number(act.step || 30), unit: act.unit || 'mins', xp: Number(act.xp || 25), gold: Number(act.gold || 12), scalable: !!act.scalable, module: act.module || 'core' });
      logs.push(`+ Added Quest: ${act.title} (${act.target || 60} ${act.unit || 'mins'})`);
    } else if (act.type === 'update_quest' && act.keyword) {
      const kw = act.keyword.toLowerCase();
      const q = state.quests.find(x => x.title.toLowerCase().includes(kw));
      if (q) {
        if (act.newTitle) q.title = act.newTitle;
        if (act.markDone) {
          const log = getDayLog(viewDate);
          if (!log.finalized) log.progress[q.id] = getScaledTarget(q);
        }
        logs.push(`✓ Updated "${q.title}"${act.markDone ? ' & marked Done' : ''}`);
      }
    } else if (act.type === 'delete_quest' && act.keyword) {
      const kw = act.keyword.toLowerCase(), before = state.quests.length;
      state.quests = state.quests.filter(q => !q.title.toLowerCase().includes(kw) && q.id !== act.keyword);
      if (state.quests.length < before) logs.push(`- Deleted Quest matching "${act.keyword}"`);
    } else if (act.type === 'add_reward' && act.title) {
      state.shop_rewards.push({ id: 'r_' + Date.now(), title: act.title, cost: Number(act.cost || 100), tier: act.tier || 'Custom' });
      logs.push(`+ Added Shop Reward: ${act.title} (${act.cost || 100} G)`);
    } else if (act.type === 'delete_reward' && act.keyword) {
      const kw = act.keyword.toLowerCase(), before = state.shop_rewards.length;
      state.shop_rewards = state.shop_rewards.filter(r => !r.title.toLowerCase().includes(kw));
      if (state.shop_rewards.length < before) logs.push(`- Deleted Reward matching "${act.keyword}"`);
    } else if (act.type === 'log_finance' && act.amount) {
      const amt = Number(act.amount), txType = act.txType === 'income' ? 'income' : 'expense', mode = act.mode === 'cash' ? 'cash' : 'online';
      applyFinanceDelta(txType, mode, amt);
      state.finance.transactions.unshift({ id: 'tx_' + Date.now(), type: txType, mode, amount: amt, date: todayIso(), category: act.category || 'Other', note: act.note || 'PA Logged Entry', person: act.person || 'Merchant', proof: '' });
      logs.push(`₹ Logged ${txType}: ₹${amt} (${act.note || mode})`);
    } else if (act.type === 'set_wake' && act.wake) {
      state.tomorrow_plan.wake_time = act.wake;
      if (act.subject) state.tomorrow_plan.subject = act.subject;
      logs.push(`⏰ Updated Wake-Up Lock: ${act.wake} (${state.tomorrow_plan.subject})`);
    }
  });
  return logs;
}

function runBuiltInOfflineEngine(text) {
  const lower = text.toLowerCase().trim();
  const actions = new Array();
  let reply = '';
  const wakeChangeM = text.match(/(?:change|set|update)\s+wake\s*(?:up)?.*?(?:to|@)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
  const markDoneM = text.match(/mark\s+(.+?)\s+done/i);
  const addQ = text.match(/add\s+quest\s+(.+)/i);
  const delQ = text.match(/(?:delete|remove)\s+quest\s+(.+)/i);
  const addR = text.match(/add\s+reward\s+(.+)/i);
  const delR = text.match(/(?:delete|remove)\s+reward\s+(.+)/i);
  const spentM = text.match(/(?:spent|paid)\s*₹?\s*(\d+(?:\.\d+)?)\s*(?:on|for)?\s*([^,]+)?/i);
  const recM = text.match(/(?:received|earned|got|income)\s*₹?\s*(\d+(?:\.\d+)?)\s*(?:from|for)?\s*([^,]+)?/i);
  const wakeM = text.match(/wake\s*(?:up)?\s*(?:at)?\s*(\d{1,2}:\d{2})(?:\s*(?:for|on)\s*(.+))?/i);

  if (wakeChangeM) {
    const newTime = wakeChangeM.at(1).toUpperCase();
    const markDone = /mark\s+done/i.test(text);
    actions.push({ type: 'update_quest', keyword: 'wake', newTitle: `${newTime} Wake-Up Lock`, markDone });
    reply = `Updated Wake-Up quest to ${newTime}${markDone ? ' and marked it Done ✓' : ''}.`;
  } else if (markDoneM) {
    const kw = markDoneM.at(1).trim();
    actions.push({ type: 'update_quest', keyword: kw, markDone: true });
    reply = `Marked quest matching "${kw}" as Done ✓.`;
  } else if (addQ) {
    let raw = addQ.at(1).trim();
    const numM = raw.match(/(\d+(?:\.\d+)?)\s*(hrs?|hours?|mins?|ml|pages?|reps?)/i);
    let target = numM ? Number(numM.at(1)) : 60, unit = numM ? numM.at(2).toLowerCase() : 'mins';
    if (unit.startsWith('hr') || unit.startsWith('hour')) { target = Math.round(target * 60); unit = 'mins'; }
    const qtype = numM || !raw.match(/\b(check|wake|protein)\b/i) ? 'counter' : 'check';
    const title = raw.replace(/(\d+(?:\.\d+)?)\s*(hrs?|hours?|mins?|ml|pages?|reps?)/i, '').trim() || raw;
    actions.push({ type: 'add_quest', title, category: 'Mind', qtype, target, step: 30, unit, xp: 25, gold: 12 });
    reply = `Created counter quest "${title}" (${target} ${unit}, +30 step).`;
  } else if (delQ) {
    actions.push({ type: 'delete_quest', keyword: delQ.at(1).replace(/quest/i, '').trim() });
    reply = `Removed matching quest.`;
  } else if (addR) {
    const raw = addR.at(1).trim(), costM = raw.match(/(\d+)\s*g/i), cost = costM ? Number(costM.at(1)) : 150;
    const title = raw.replace(/(\d+)\s*g/i, '').trim() || raw;
    actions.push({ type: 'add_reward', title, cost, tier: 'Custom' });
    reply = `Added reward "${title}" for ${cost} G.`;
  } else if (delR) {
    actions.push({ type: 'delete_reward', keyword: delR.at(1).replace(/reward/i, '').trim() });
    reply = `Removed matching reward.`;
  } else if (spentM) {
    const amt = Number(spentM.at(1)), mode = lower.includes('cash') ? 'cash' : 'online';
    const note = (spentM.at(2) || 'Expense').replace(/\bin\s+(cash|online|upi)/i, '').trim();
    actions.push({ type: 'log_finance', txType: 'expense', mode, amount: amt, note });
    reply = `Logged ₹${amt} expense (${note}) via ${mode.toUpperCase()}.`;
  } else if (recM) {
    const amt = Number(recM.at(1)), mode = lower.includes('cash') ? 'cash' : 'online';
    const note = (recM.at(2) || 'Income').replace(/\bin\s+(cash|online|upi)/i, '').trim();
    actions.push({ type: 'log_finance', txType: 'income', mode, amount: amt, note });
    reply = `Logged ₹${amt} income (${note}) in ${mode.toUpperCase()}.`;
  } else if (wakeM) {
    actions.push({ type: 'set_wake', wake: wakeM.at(1).padStart(5, '0'), subject: (wakeM.at(2) || '').trim() });
    reply = `Updated tomorrow's wake-up lock to ${wakeM.at(1)}.`;
  } else {
    const st = getDayStats(viewDate);
    const net = Number(state.finance.cash_balance || 0) + Number(state.finance.online_balance || 0);
    const notesList = Array.isArray(state.user_notes) ? state.user_notes : new Array();
    reply = `System Status (${viewDate}):\n• Today's Completion: ${st.pct}% (+${st.earnedXp} XP)\n• Lifetime XP: ${state.earned_xp} | Gold: ${state.gold} G\n• Treasury: ₹${net.toLocaleString('en-IN')} (Cash ₹${state.finance.cash_balance} + Online ₹${state.finance.online_balance})\n• Active Rules: ${notesList.join(' | ')}`;
  }
  return { reply, actions };
}
function handleAiFileSelect(e) {
  const file = e.target.files ? e.target.files.item(0) : null;
  if (!file) return;
  const preview = document.getElementById('aiFilePreview');
  const isImg = file.type.startsWith('image/');
  const reader = new FileReader();
  reader.onload = ev => {
    pendingAiFile = {
      name: file.name,
      type: file.type || 'text/plain',
      isImage: isImg,
      content: isImg ? ev.target.result : String(ev.target.result || '').slice(0, 15000)
    };
    preview.style.display = 'flex';
    preview.style.justifyContent = 'space-between';
    preview.innerHTML = `<span>📎 Attached: <b>${file.name}</b> (${Math.max(1, Math.round(file.size / 1024))} KB)</span><span style="cursor:pointer; color:var(--red);" onclick="clearPendingAiFile()">✖ Remove</span>`;
  };
  if (isImg) reader.readAsDataURL(file);
  else reader.readAsText(file);
}

function clearPendingAiFile() {
  pendingAiFile = null;
  const inp = document.getElementById('aiFileInput'), preview = document.getElementById('aiFilePreview');
  if (inp) inp.value = '';
  if (preview) { preview.style.display = 'none'; preview.innerHTML = ''; }
}

function downloadAiProvidedFile(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename || `System_Export_${todayIso()}.txt`;
  a.click();
}

async function sendAiMessage() {
  const inp = document.getElementById('aiPromptInput'), btn = document.getElementById('aiSendBtn');
  const text = inp.value.trim();
  if (!text && !pendingAiFile) return;

  if (!Array.isArray(state.ai_history)) state.ai_history = new Array();
  if (!Array.isArray(state.user_notes)) state.user_notes = new Array();

  const attached = pendingAiFile;
  const userDisplay = attached ? `[Attached File: ${attached.name}]\n${text || 'Read and summarize this file.'}` : text;
  state.ai_history.push({ role: 'user', text: userDisplay });
  inp.value = '';
  clearPendingAiFile();
  btn.disabled = true;
  btn.textContent = 'Thinking...';
  renderAiChat();

  const createFileMatch = text.match(/^(?:create|make|generate|provide|export)\s+(?:file|report)(?:\s+([^\s:]+))?\s*:?\s*([\s\S]*)/i);
  if (createFileMatch) {
    const fname = (createFileMatch.at(1) || `LifeGame_Report_${todayIso()}.txt`).trim();
    const customBody = (createFileMatch.at(2) || '').trim();
    const defaultReport = `LIFE GAME SYSTEM REPORT (${todayIso()})\nRank: ${getRankInfo(state.earned_xp).name} | XP: ${state.earned_xp} | Gold: ${state.gold}\nProfile Rules: ${state.user_notes.join('; ')}\nTreasury: Cash Rs.${state.finance.cash_balance} | Online Rs.${state.finance.online_balance}\nQuests:\n${state.quests.map(q => `- ${q.title} (${q.base_target} ${q.unit})`).join('\n')}`;
    downloadAiProvidedFile(fname, customBody || defaultReport);
    state.ai_history.push({ role: 'model', text: `Generated & downloaded file: ${fname}` });
    btn.disabled = false; btn.textContent = 'Send'; saveState(); return;
  }

  if (/^(?:remember|note|my rule|i am|iam)\b/i.test(text)) {
    state.user_notes.push(text);
    state.ai_history.push({ role: 'model', text: `Saved permanently to System Memory:\n• "${text}"` });
    btn.disabled = false; btn.textContent = 'Send'; saveState(); return;
  }

  const offlineRes = runBuiltInOfflineEngine(text);
  if (offlineRes.actions.length > 0) {
    const applied = executeAiActions(offlineRes.actions);
    state.ai_history.push({ role: 'model', text: `${offlineRes.reply}\n\n[System Executed:\n${applied.join('\n')}]` });
    btn.disabled = false; btn.textContent = 'Send'; saveState(); return;
  }

  const allInOneRole = 'You are the unified All-in-One System Architect: Personal Assistant, 2nd PU Electronics & PCM Teacher, Shito-Ryu Karate/Fitness Coach, and INR Treasury Advisor. Be clear, helpful, and concise.';
  const fileSnippet = attached && !attached.isImage ? `\nAttached File (${attached.name}):\n${attached.content.slice(0, 6000)}` : '';
  const sysContext = `XP:${state.earned_xp}, Gold:${state.gold}, Done:${getDayStats(todayIso()).pct}%, Rules:${state.user_notes.join('; ')}`;
  const fullPrompt = `${allInOneRole}\nCurrent State: ${sysContext}.${fileSnippet}\nUser: ${text || 'Analyze this file.'}`;
  const apiKey = (state.ai_api_key || '').trim();

  try {
    let reply = '';
    if (apiKey.startsWith('AIza') || apiKey.startsWith('AQ.')) {
      const gemHost = 'generativelanguage.' + 'googleapis.com';
      const gemUrl = `https://${gemHost}/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const parts = [{ text: fullPrompt }];
      if (attached && attached.isImage && attached.content.includes(',')) {
        const splitArr = attached.content.split(',');
        const meta = splitArr.at(0) || '';
        const b64 = splitArr.at(1) || '';
        const mimeMatch = meta.match(/data:(.*?);/);
        const mime = mimeMatch ? mimeMatch.at(1) : 'image/jpeg';
        parts.push({ inline_data: { mime_type: mime, data: b64 } });
      }
      const res = await fetch(gemUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }] })
      });
      if (!res.ok) throw new Error('Gemini error');
      const data = await res.json();
      const firstCand = Array.isArray(data.candidates) ? data.candidates.at(0) : null;
      const firstPart = firstCand && firstCand.content && Array.isArray(firstCand.content.parts) ? firstCand.content.parts.at(0) : null;
      reply = firstPart ? firstPart.text : '';
    } else if (apiKey.startsWith('gsk_')) {
      const groqHost = 'api.' + 'groq.com';
      const res = await fetch(`https://${groqHost}/openai/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: `${allInOneRole} State: ${sysContext}` },
            { role: 'user', content: `${fileSnippet}\n${text || 'Analyze this file.'}` }
          ]
        })
      });
      if (!res.ok) throw new Error('Groq error');
      const data = await res.json();
      const firstChoice = Array.isArray(data.choices) ? data.choices.at(0) : null;
      reply = firstChoice && firstChoice.message ? firstChoice.message.content : '';
    } else {
      const polHost = 'text.' + 'pollinations.ai';
      const res = await fetch(`https://${polHost}/${encodeURIComponent(fullPrompt.slice(0, 1200))}`);
      if (!res.ok) throw new Error('Offline');
      reply = await res.text();
    }
    state.ai_history.push({ role: 'model', text: reply.trim() || offlineRes.reply });
  } catch (e) {
    let smartOffline = offlineRes.reply;
    if (attached && !attached.isImage) {
      smartOffline = `📄 File Read (${attached.name}):\n\n${attached.content.slice(0, 2000)}`;
    } else if (/^(hi|hello|hey|yo|sup)\b/i.test(text.trim())) {
      smartOffline = `All-in-One System Master Online!\n• Paste your free Gemini (AIza... / AQ....) or Groq (gsk_...) API key in Settings & Sync for full Electronics/PCM tutoring!\n• Profile Rules: ${state.user_notes.join(' | ')}`;
    }
    state.ai_history.push({ role: 'model', text: smartOffline });
  }

  btn.disabled = false;
  btn.textContent = 'Send';
  saveState();
}

init();

