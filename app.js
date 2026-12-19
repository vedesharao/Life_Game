const START_DATE = '2026-12-25';
const DOB = '2009-06-25';
const DEFAULT_GIST_ID = '';
const DEFAULT_GITHUB_TOKEN = '';

let state = {
  gist_id: DEFAULT_GIST_ID,
  github_token: DEFAULT_GITHUB_TOKEN,
  ai_api_key: '',
  earned_xp: 0,
  gold: 100,
  life_chapter: 'CHAPTER 1: AWAKENING ARC (17.5 -> 18.0)',
  primary_boss_title: '2nd PU Board Exams Countdown',
  active_region: 'auto',
  screen_time_limit_mins: 90,
  overload_rate_pct: 5,
  modules: { study: true, workout: true, nutrition: true },
  exam_dates: {
    prep1: '2027-01-04',
    karate: '2027-01-16',
    lab: '',
    prep2: '',
    boards: '2027-03-01',
    jee: ''
  },
  tomorrow_plan: { wake_time: '04:30', subject: 'Physics & Electronics', locked_for: '' },
  equipped: { outfitId: 'gear_white_gi', weaponId: 'gear_unarmed', accId: 'gear_none' },
  armory: [],
  shop_rewards: [],
  quests: [],
  daily_logs: {},
  archive_vault: [],
  journals: {},
  physique_logs: [],
  milestones: [],
  finance: { cash_balance: 0, online_balance: 0, transactions: [] },
  user_notes: ['Vegetarian (no non-veg items)', '2nd PU Electronics & PCM Student'],
  ai_history: [],
  chest_claims: { daily: [], '15day': [], monthly: [] },
  active_penalty: null,
  occasion_passes_by_month: {}
};

let viewDate = todayIso();
let calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let pendingAiFile = null;

function todayIso() { return new Date().toLocaleDateString('en-CA'); }

function ensureStateDefaults() {
  if (!state.modules) state.modules = { study: true, workout: true, nutrition: true };
  if (!state.exam_dates) state.exam_dates = { prep1: '2027-01-04', karate: '2027-01-16', lab: '', prep2: '', boards: '2027-03-01', jee: '' };
  if (!state.finance) state.finance = { cash_balance: 0, online_balance: 0, transactions: [] };
  if (!Array.isArray(state.finance.transactions)) state.finance.transactions = [];
  if (!Array.isArray(state.user_notes)) state.user_notes = ['Vegetarian (no non-veg items)', '2nd PU Electronics & PCM Student'];
  if (!Array.isArray(state.ai_history)) state.ai_history = [];
  if (!state.chest_claims) state.chest_claims = { daily: [], '15day': [], monthly: [] };

  if (state.quests.length === 0) {
    state.quests = [
      { id: 'q_study', title: 'Deep Study (PCM / Electronics)', category: 'Mind', type: 'counter', base_target: 240, step: 30, unit: 'mins', xp: 40, gold: 20, scalable: false, module: 'study' },
      { id: 'q_karate', title: 'Shito-Ryu Kata & Conditioning', category: 'Skill', type: 'counter', base_target: 60, step: 30, unit: 'mins', xp: 35, gold: 15, scalable: true, module: 'workout' },
      { id: 'q_strength', title: 'Strength & Calisthenics', category: 'Body', type: 'counter', base_target: 60, step: 30, unit: 'mins', xp: 25, gold: 12, scalable: true, module: 'workout' },
      { id: 'q_water', title: 'Hydration Protocol', category: 'Discipline', type: 'counter', base_target: 3000, step: 250, unit: 'ml', xp: 15, gold: 8, scalable: false, module: 'core' },
      { id: 'q_protein', title: 'Clean Veg Fuel & Protein', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 20, gold: 10, scalable: false, module: 'nutrition' },
      { id: 'q_wake', title: '04:30 AM Wake-Up Lock', category: 'Discipline', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 25, gold: 12, scalable: false, module: 'core' }
    ];
  }
  if (state.armory.length === 0) {
    state.armory = [
      { id: 'gear_white_gi', name: 'Classic White Gi', slot: 'outfit', color: '#f8fafc', cost: 0, owned: true },
      { id: 'gear_black_gi', name: 'Shadow Black Belt Gi', slot: 'outfit', color: '#1e293b', cost: 300, owned: false },
      { id: 'gear_unarmed', name: 'Unarmed', slot: 'weapon', color: '#94a3b8', cost: 0, owned: true },
      { id: 'gear_bo_staff', name: 'Oak Bo Staff', slot: 'weapon', color: '#b45309', cost: 200, owned: false },
      { id: 'gear_katana', name: 'Monarch Training Blade', slot: 'weapon', color: '#38bdf8', cost: 600, owned: false },
      { id: 'gear_none', name: 'None', slot: 'accessory', color: '#64748b', cost: 0, owned: true },
      { id: 'gear_band', name: 'Focus Wrist Wraps', slot: 'accessory', color: '#fbbf24', cost: 120, owned: false }
    ];
  }
  if (state.shop_rewards.length === 0) {
    state.shop_rewards = [
      { id: 'r_anime', title: '2 Anime Episodes Guilt-Free', cost: 80, tier: 'Common' },
      { id: 'r_treat', title: 'Favorite Veg Cheat Snack / Feast', cost: 150, tier: 'Rare' },
      { id: 'r_outing', title: 'Weekend Hangout / Movie Pass', cost: 400, tier: 'Epic' }
    ];
  }
  if (state.physique_logs.length === 0) {
    state.physique_logs.push({ label: 'Baseline (Start)', date: '2026-12-25', weight: 54.0, shoulders: 13.5, chest: 31.0, torso: 19.5, waist: 28.0 });
  }
  if (state.milestones.length === 0) {
    state.milestones = [
      { id: 'm_prep1', title: '1st Preparatory Exam', date: '2027-01-04', kind: 'exam', reward: '+300 XP + 150 G', done: false },
      { id: 'm_karate', title: 'Shito-Ryu Black Belt Grading', date: '2027-01-16', kind: 'boss', reward: '+1000 XP + 500 G', done: false },
      { id: 'm_boards', title: '2nd PU Board Exams', date: '2027-03-01', kind: 'boss', reward: '+1500 XP + 800 G', done: false }
    ];
  }
}

async function syncWithGist(pushMode) {
  if (!state.gist_id || !state.github_token) return false;
  const url = ['https:/', 'api.' + 'github.com', 'gists', state.gist_id].join('/');
  const headers = {
    'Authorization': 'token ' + state.github_token,
    'Accept': 'application/vnd.github.v3+json',
    'Content-Type': 'application/json'
  };
  try {
    if (pushMode) {
      const res = await fetch(url, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ files: { 'life_game_state.json': { content: JSON.stringify(state) } } })
      });
      return res.ok;
    } else {
      const res = await fetch(url, { headers });
      if (!res.ok) return false;
      const data = await res.json();
      const file = data.files && (data.files['life_game_state.json'] || data.files['sprint18_state.json']);
      if (file && file.content) {
        state = JSON.parse(file.content);
        ensureStateDefaults();
        localStorage.setItem('life_game_cache', JSON.stringify(state));
        return true;
      }
      return false;
    }
  } catch (e) { return false; }
}

async function saveState() {
  localStorage.setItem('life_game_cache', JSON.stringify(state));
  renderAll();
  const hudSync = document.getElementById('hudSync');
  if (!state.gist_id || !state.github_token) {
    if (hudSync) hudSync.textContent = 'Device Cache Mode (Add Gist ID + Token in Settings for Cloud Sync)';
    return;
  }
  if (hudSync) hudSync.textContent = 'Saving to GitHub Gist...';
  const ok = await syncWithGist(true);
  if (hudSync) hudSync.textContent = ok ? 'Cloud Synced ✓ (' + new Date().toLocaleTimeString() + ')' : 'Offline Cached (Will sync when online)';
}

async function manualSync() {
  const hudSync = document.getElementById('hudSync');
  if (hudSync) hudSync.textContent = 'Syncing with Cloud...';
  const pulled = await syncWithGist(false);
  if (!pulled) await syncWithGist(true);
  renderAll();
  if (hudSync) hudSync.textContent = 'Synced ✓ (' + new Date().toLocaleTimeString() + ')';
}
async function init() {
  const cached = localStorage.getItem('life_game_cache');
  if (cached) { try { state = { ...state, ...JSON.parse(cached) }; } catch (e) {} }
  ensureStateDefaults();
  if (state.gist_id && state.github_token) await syncWithGist(false);
  const finDateEl = document.getElementById('finDate');
  if (finDateEl && !finDateEl.value) finDateEl.value = todayIso();
  renderAll();
  setInterval(updateCountdowns, 30000);
}

function getScaleMultiplier() {
  const days = Math.max(0, Math.floor((new Date() - new Date(START_DATE + 'T00:00:00')) / 86400000));
  const weeks = Math.floor(days / 7);
  return 1 + weeks * ((state.overload_rate_pct || 5) / 100);
}

function getScaledTarget(q) {
  if (!q.scalable) return q.base_target;
  const raw = q.base_target * getScaleMultiplier();
  if (q.type === 'blocks') return Math.round(raw * 2) / 2;
  if (q.step && q.step > 1) return Math.round(raw / q.step) * q.step;
  return Math.round(raw);
}

function getDayLog(dateStr) {
  if (!state.daily_logs[dateStr]) {
    state.daily_logs[dateStr] = { progress: {}, screen_mins: 0, finalized: false, finalized_pct: 0, awarded_xp: 0, awarded_gold: 0, special_occasion: false };
  }
  return state.daily_logs[dateStr];
}

function getActiveQuests() {
  return state.quests.filter(q => q.module === 'core' || state.modules[q.module] !== false);
}

function getDayStats(dateStr) {
  const log = getDayLog(dateStr);
  const activeQ = getActiveQuests();
  if (log.special_occasion) return { pct: 100, earnedXp: 50, earnedGold: 25 };
  let totalRatio = 0, earnedXp = 0, earnedGold = 0;
  activeQ.forEach(q => {
    const tgt = getScaledTarget(q);
    const val = Number(log.progress[q.id] || 0);
    const ratio = tgt > 0 ? Math.min(1.5, val / tgt) : 0;
    totalRatio += Math.min(1, ratio);
    earnedXp += Math.round(q.xp * ratio);
    earnedGold += Math.round(q.gold * ratio);
  });
  const pct = activeQ.length ? Math.round((totalRatio / activeQ.length) * 100) : 0;
  return { pct, earnedXp, earnedGold };
}

function getRankInfo(xp) {
  const tiers = [
    { min: 0, code: 'F', name: 'F-Rank Trainee' },
    { min: 500, code: 'E', name: 'E-Rank Awakened' },
    { min: 1500, code: 'D', name: 'D-Rank Striker' },
    { min: 3500, code: 'C', name: 'C-Rank Vanguard' },
    { min: 7000, code: 'B', name: 'B-Rank Sensei' },
    { min: 12000, code: 'A', name: 'A-Rank Master' },
    { min: 20000, code: 'S', name: 'S-Rank Shadow Monarch' }
  ];
  let cur = tiers[0];
  tiers.forEach(t => { if (xp >= t.min) cur = t; });
  return cur;
}

function formatCountdown(targetIso) {
  if (!targetIso) return 'Date TBD';
  const diff = new Date(targetIso + 'T00:00:00') - new Date();
  if (diff <= 0) return 'TODAY / PASSED';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${d}d ${h}h ${m}m`;
}

function updateCountdowns() {
  document.getElementById('cdBoardsHero').textContent = formatCountdown(state.exam_dates.boards);
  document.getElementById('cdPrep1').textContent = (Math.max(0, Math.ceil((new Date(state.exam_dates.prep1) - new Date()) / 86400000))) + ' Days';
  document.getElementById('cdKarate').textContent = (Math.max(0, Math.ceil((new Date(state.exam_dates.karate) - new Date()) / 86400000))) + ' Days';
  document.getElementById('cdBday').textContent = (Math.max(0, Math.ceil((new Date('2027-06-25') - new Date()) / 86400000))) + ' Days';
  document.getElementById('cdLab').textContent = state.exam_dates.lab ? formatCountdown(state.exam_dates.lab) : 'Date TBD';
  document.getElementById('cdPrep2').textContent = state.exam_dates.prep2 ? formatCountdown(state.exam_dates.prep2) : 'Date TBD';
  document.getElementById('cdJee').textContent = state.exam_dates.jee ? formatCountdown(state.exam_dates.jee) : 'Date TBD';
}

function setExamDate(key, val) { state.exam_dates[key] = val; saveState(); }

function editPrimaryBoss() {
  const ch = prompt('Chapter Title:', state.life_chapter);
  if (ch) state.life_chapter = ch;
  const title = prompt('Primary Countdown Title:', state.primary_boss_title);
  if (title) state.primary_boss_title = title;
  const dt = prompt('Target Date (YYYY-MM-DD):', state.exam_dates.boards);
  if (dt) state.exam_dates.boards = dt;
  saveState();
}

function renderAll() {
  const rank = getRankInfo(state.earned_xp);
  const ageYears = ((new Date() - new Date(DOB + 'T00:00:00')) / (365.25 * 86400000)).toFixed(2);
  document.getElementById('hudRank').textContent = `LV ${ageYears} // ${rank.name} // Senior Brown Belt`;
  document.getElementById('hudAgeMeta').textContent = `Campaign Anchor: Dec 25, 2026 | Lifetime XP: ${state.earned_xp}`;
  document.getElementById('chapterBadge').textContent = state.life_chapter;
  document.getElementById('primaryBossTitle').textContent = state.primary_boss_title;

  const st = getDayStats(viewDate);
  document.getElementById('pillQuota').textContent = `Day XP: +${st.earnedXp}`;
  document.getElementById('pillGold').textContent = `${state.gold} G`;
  document.getElementById('pillCompletion').textContent = `Done: ${st.pct}%`;

  document.getElementById('crestOrb').textContent = rank.code;
  document.getElementById('crestRankName').textContent = rank.name;
  const outfit = state.armory.find(a => a.id === state.equipped.outfitId) || { name: 'Classic White Gi' };
  const weapon = state.armory.find(a => a.id === state.equipped.weaponId) || { name: 'Unarmed' };
  const acc = state.armory.find(a => a.id === state.equipped.accId) || { name: 'None' };
  document.getElementById('eqOutfitName').textContent = outfit.name;
  document.getElementById('eqWeaponName').textContent = weapon.name;
  document.getElementById('eqAccName').textContent = acc.name;
  document.getElementById('statScale').textContent = `${getScaleMultiplier().toFixed(2)}x Intensity`;
  document.getElementById('statVault').textContent = `${state.archive_vault.length} Days`;

  document.body.className = state.active_region !== 'auto' ? `region-${state.active_region}` : '';
  document.getElementById('regionSelect').value = state.active_region;
  document.getElementById('dateLabel').textContent = viewDate === todayIso() ? `Today (${viewDate})` : viewDate;
  document.getElementById('nextDayBtn').disabled = viewDate >= todayIso();

  const daysSinceStart = Math.max(0, Math.floor((new Date() - new Date(START_DATE + 'T00:00:00')) / 86400000));
  document.getElementById('checkpointBanner').style.display = (daysSinceStart > 0 && daysSinceStart % 15 === 0) ? 'block' : 'none';

  const pBar = document.getElementById('penaltyBar');
  if (state.active_penalty) {
    pBar.style.display = 'flex';
    document.getElementById('penaltyMsg').textContent = `PENALTY QUEST: ${state.active_penalty}`;
  } else { pBar.style.display = 'none'; }

  updateCountdowns();
  renderQuests();
  renderPhysique();
  renderCalendar();
  renderStatusCharts();
  renderArmory();
  renderBosses();
  renderShop();
  renderTreasury();
  renderAiChat();
  renderSettings();
}
function renderQuests() {
  const grid = document.getElementById('questGrid');
  if (!grid) return;
  const log = getDayLog(viewDate);
  const locked = !!log.finalized;

  const lockBanner = document.getElementById('dayLockBanner');
  lockBanner.style.display = locked ? 'block' : 'none';
  if (locked) document.getElementById('dayLockBannerText').textContent = `LOCKED RECORD (${viewDate}): ${log.finalized_pct}% Completed | +${log.awarded_xp} XP | +${log.awarded_gold} G`;

  document.getElementById('tmrLockStatus').textContent = `Wake @ ${state.tomorrow_plan.wake_time} — ${state.tomorrow_plan.subject}`;
  document.getElementById('screenTimeInput').value = log.screen_mins || '';
  document.getElementById('screenTimeInput').disabled = locked;
  document.getElementById('saveScreenBtn').disabled = locked;
  document.getElementById('finalizeDayBtn').disabled = locked;

  const ym = viewDate.slice(0, 7);
  const used = state.occasion_passes_by_month[ym] || 0;
  document.getElementById('occasionBtn').textContent = `Special Occasion Pass (${Math.max(0, 3 - used)} left)`;

  grid.innerHTML = '';
  getActiveQuests().forEach(q => {
    const tgt = getScaledTarget(q);
    const val = Number(log.progress[q.id] || 0);
    const pct = tgt > 0 ? Math.min(100, Math.round((val / tgt) * 100)) : 0;
    const isOver = val > tgt;
    const card = document.createElement('div');
    card.className = 'q-item' + (isOver ? ' overdrive' : '');

    let ctrlHtml = '';
    if (q.type === 'blocks') {
      const maxVal = Math.round(tgt * 1.5 * 2) / 2;
      ctrlHtml = '<div class="blocks">';
      for (let v = q.step; v <= maxVal + 0.001; v = Math.round((v + q.step) * 10) / 10) {
        const isBonus = v > tgt;
        const isOn = val >= v - 0.01;
        ctrlHtml += `<button class="blk ${isBonus ? 'bonus' : ''} ${isOn ? 'on' : ''}" ${locked ? 'disabled' : ''} onclick="setQuestVal('${q.id}', ${isOn && Math.abs(val - v) < 0.01 ? v - q.step : v})">${v}${q.unit}</button>`;
      }
      ctrlHtml += '</div>';
    } else if (q.type === 'counter') {
      ctrlHtml = `<div style="display:flex; gap:6px; margin-top:8px;">
        <button class="btn" ${locked ? 'disabled' : ''} onclick="addQuestVal('${q.id}', -${q.step})">-${q.step}</button>
        <button class="btn btn-cyan" style="flex:1;" ${locked ? 'disabled' : ''} onclick="addQuestVal('${q.id}', ${q.step})">+${q.step} ${q.unit}</button>
      </div>`;
    } else {
      ctrlHtml = `<button class="btn ${val >= 1 ? 'btn-green' : 'btn-cyan'}" style="width:100%; margin-top:8px;" ${locked ? 'disabled' : ''} onclick="setQuestVal('${q.id}', ${val >= 1 ? 0 : 1})">${val >= 1 ? 'Completed ✓' : 'Mark Done'}</button>`;
    }

    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="cat-pill tag-${q.category}">${q.category}</span>
        <span class="sub-info">+${q.xp} XP // +${q.gold} G</span>
      </div>
      <div style="font-weight:800; margin:6px 0 2px;">${q.title}</div>
      <div class="sub-info">${val} / ${tgt} ${q.unit} (${pct}%)${isOver ? ' 🔥 OVERDRIVE' : ''}</div>
      <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
      ${ctrlHtml}`;
    grid.appendChild(card);
  });
}

function setQuestVal(qid, val) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  log.progress[qid] = Math.max(0, Math.round(val * 100) / 100);
  saveState();
}

function addQuestVal(qid, delta) {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  log.progress[qid] = Math.max(0, Math.round(((Number(log.progress[qid] || 0)) + delta) * 100) / 100);
  saveState();
}

function lockTomorrowPlan() {
  state.tomorrow_plan.wake_time = document.getElementById('tmrWakeInput').value || '04:30';
  state.tomorrow_plan.subject = document.getElementById('tmrSubjectInput').value.trim() || 'PCM & Electronics';
  saveState();
}

function logScreenTime() {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  log.screen_mins = Math.max(0, Number(document.getElementById('screenTimeInput').value || 0));
  saveState();
}

function finalizeDay() {
  const log = getDayLog(viewDate);
  if (log.finalized) return;
  log.screen_mins = Math.max(0, Number(document.getElementById('screenTimeInput').value || 0));
  const st = getDayStats(viewDate);
  let bonusXp = 0, bonusGold = 0;
  if (log.screen_mins <= state.screen_time_limit_mins) { bonusXp += 20; bonusGold += 10; }
  if (st.pct >= 100) { bonusXp += 30; bonusGold += 15; }
  log.finalized = true;
  log.finalized_pct = st.pct;
  log.awarded_xp = st.earnedXp + bonusXp;
  log.awarded_gold = st.earnedGold + bonusGold;
  state.earned_xp += log.awarded_xp;
  state.gold += log.awarded_gold;
  if (st.pct < 75 && !log.special_occasion) {
    state.active_penalty = '50 Pushups + 30 Min Extra Electronics/PCM Revision (Day < 75%)';
  }
  state.archive_vault = state.archive_vault.filter(a => a.date !== viewDate);
  state.archive_vault.unshift({ date: viewDate, pct: st.pct, xp: log.awarded_xp });
  saveState();
}

function unlockDay() {
  const log = getDayLog(viewDate);
  if (!log.finalized) return;
  state.earned_xp = Math.max(0, state.earned_xp - (log.awarded_xp || 0));
  state.gold = Math.max(0, state.gold - (log.awarded_gold || 0));
  log.finalized = false;
  saveState();
}

function servePenalty() { state.active_penalty = null; saveState(); }

function useOccasionPass() {
  const log = getDayLog(viewDate);
  if (log.finalized || log.special_occasion) return;
  const ym = viewDate.slice(0, 7);
  const used = state.occasion_passes_by_month[ym] || 0;
  if (used >= 3) return alert('All 3 Special Occasion Passes used for this month.');
  state.occasion_passes_by_month[ym] = used + 1;
  log.special_occasion = true;
  saveState();
}

function toggleModule(mod, checked) { state.modules[mod] = checked; saveState(); }
function savePhysiqueLog() {
  const cp = document.getElementById('cpSelect').value;
  const w = parseFloat(document.getElementById('pWeight').value), sh = parseFloat(document.getElementById('pShoulders').value);
  const ch = parseFloat(document.getElementById('pChest').value), tr = parseFloat(document.getElementById('pTorso').value), wa = parseFloat(document.getElementById('pWaist').value);
  if ([w, sh, ch, tr, wa].some(isNaN)) return alert('Fill in all 5 measurements.');
  state.physique_logs = state.physique_logs.filter(x => x.label !== cp);
  state.physique_logs.push({ label: cp, date: todayIso(), weight: w, shoulders: sh, chest: ch, torso: tr, waist: wa });
  saveState();
}

function renderPhysique() {
  const list = document.getElementById('physiqueList');
  if (!list) return;
  list.innerHTML = '';
  const base = state.physique_logs[0] || { weight: 54.0, shoulders: 13.5, chest: 31.0, torso: 19.5, waist: 28.0 };
  state.physique_logs.forEach(p => {
    const dw = (p.weight - base.weight).toFixed(1), dsh = (p.shoulders - base.shoulders).toFixed(1);
    const dch = (p.chest - base.chest).toFixed(1), dwa = (p.waist - base.waist).toFixed(1);
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">${p.label}</strong><span class="sub-info">${p.date}</span></div>
      <div style="font-size:0.83rem; margin-top:8px; line-height:1.55;">
        Weight: <b>${p.weight} kg</b> (${dw >= 0 ? '+' : ''}${dw}) | Height: <b>162 cm</b><br>
        Shoulders: <b>${p.shoulders}"</b> (${dsh >= 0 ? '+' : ''}${dsh}) | Chest: <b>${p.chest}"</b> (${dch >= 0 ? '+' : ''}${dch})<br>
        Torso: <b>${p.torso}"</b> | Waist: <b>${p.waist}"</b> (${dwa >= 0 ? '+' : ''}${dwa})
      </div>`;
    list.appendChild(card);
  });
}

function shiftCalMonth(delta) { calMonthCursor = new Date(calMonthCursor.getFullYear(), calMonthCursor.getMonth() + delta, 1); renderCalendar(); }
function resetCalMonth() { calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1); renderCalendar(); }

function addCalendarDeadline() {
  const title = document.getElementById('calEventTitle').value.trim(), dt = document.getElementById('calEventDate').value, kind = document.getElementById('calEventType').value;
  if (!title || !dt) return alert('Enter both title and date.');
  state.milestones.push({ id: 'm_' + Date.now(), title, date: dt, kind, reward: kind === 'boss' ? '+1000 XP + 500 G' : '+300 XP + 150 G', done: false });
  document.getElementById('calEventTitle').value = '';
  saveState();
}

function renderCalendar() {
  const grid = document.getElementById('calendarGrid'), dList = document.getElementById('calDeadlinesList');
  if (!grid || !dList) return;
  const y = calMonthCursor.getFullYear(), m = calMonthCursor.getMonth();
  document.getElementById('calMonthTitle').textContent = calMonthCursor.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  grid.innerHTML = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="cal-head">${d}</div>`).join('');
  const firstDay = new Date(y, m, 1).getDay(), totalDays = new Date(y, m + 1, 0).getDate(), today = todayIso();
  for (let i = 0; i < firstDay; i++) grid.innerHTML += '<div></div>';
  for (let d = 1; d <= totalDays; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const log = state.daily_logs[iso], st = getDayStats(iso), ev = state.milestones.find(x => x.date === iso);
    let cls = 'cal-cell' + (iso === viewDate ? ' selected' : '');
    if (iso > today) cls += ' future';
    else if (log && log.finalized) cls += (log.finalized_pct >= 100 ? ' over' : log.finalized_pct >= 75 ? ' win' : ' miss');
    const badge = ev ? `<div style="font-size:0.65rem; color:var(--gold); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">★ ${ev.title}</div>` : '';
    const pctTxt = log && log.finalized ? `${log.finalized_pct}%` : (iso <= today && st.pct > 0 ? `${st.pct}%` : '');
    grid.innerHTML += `<div class="${cls}" onclick="selectCalDay('${iso}')"><div style="font-weight:900; font-size:0.82rem;">${d}</div>${badge}<div style="font-size:0.72rem; color:var(--cyan); font-weight:800;">${pctTxt}</div></div>`;
  }
  dList.innerHTML = state.milestones.map(ms => `<div class="q-item"><div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">${ms.title}</strong><span class="sub-info">${ms.date}</span></div><div style="font-size:0.8rem; color:var(--cyan); margin-top:4px;">Reward: ${ms.reward}</div></div>`).join('');
}

function selectCalDay(iso) { if (iso <= todayIso()) { viewDate = iso; openTab('quests', document.querySelector('.tab-btn')); renderAll(); } }

function renderStatusCharts() {
  const radar = document.getElementById('radarSvg'), bars = document.getElementById('attributeBars'), cons = document.getElementById('consistencySvg');
  if (!radar || !bars || !cons) return;
  const cats = ['Mind', 'Body', 'Discipline', 'Skill', 'Focus', 'Endurance'];
  const scores = { Mind: 35, Body: 40, Discipline: 45, Skill: 35, Focus: 38, Endurance: 42 };
  Object.keys(state.daily_logs).forEach(dt => {
    const lg = state.daily_logs[dt];
    state.quests.forEach(q => {
      const v = Number(lg.progress[q.id] || 0);
      if (v > 0 && scores[q.category] !== undefined) scores[q.category] = Math.min(100, scores[q.category] + 2);
      if (q.id === 'q_study' && v >= 240) scores.Focus = Math.min(100, scores.Focus + 2);
    });
  });
  const cx = 180, cy = 160, rMax = 105;
  let poly = '', gridRings = '';
  [0.25, 0.5, 0.75, 1.0].forEach(f => {
    const pts = cats.map((_, i) => {
      const ang = (Math.PI / 3) * i - Math.PI / 2;
      return `${(cx + rMax * f * Math.cos(ang)).toFixed(1)},${(cy + rMax * f * Math.sin(ang)).toFixed(1)}`;
    }).join(' ');
    gridRings += `<polygon points="${pts}" fill="none" stroke="#334155" stroke-width="1.2"/>`;
  });
  cats.forEach((c, i) => {
    const ang = (Math.PI / 3) * i - Math.PI / 2, val = scores[c] / 100;
    const x = cx + rMax * val * Math.cos(ang), y = cy + rMax * val * Math.sin(ang);
    const lx = cx + (rMax + 24) * Math.cos(ang), ly = cy + (rMax + 20) * Math.sin(ang);
    poly += `${x.toFixed(1)},${y.toFixed(1)} `;
    gridRings += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">${c}</text>`;
  });
  radar.innerHTML = `${gridRings}<polygon points="${poly.trim()}" fill="rgba(56,189,248,0.32)" stroke="#38bdf8" stroke-width="2.5"/>`;
  bars.innerHTML = cats.map(c => `<div style="margin-bottom:5px;"><b>${c}:</b> ${scores[c]}/100</div>`).join('');
  const recent = state.archive_vault.slice(0, 15).reverse();
  let bHtml = '';
  recent.forEach((item, idx) => {
    const h = Math.max(8, Math.round((item.pct / 100) * 190)), x = 35 + idx * 36, y = 220 - h;
    bHtml += `<rect x="${x}" y="${y}" width="24" height="${h}" rx="5" fill="${item.pct >= 75 ? '#34d399' : '#fb7185'}"/><text x="${x + 12}" y="238" fill="#94a3b8" font-size="9" text-anchor="middle">${item.date.slice(8)}</text>`;
  });
  cons.innerHTML = bHtml || '<text x="300" y="130" fill="#94a3b8" text-anchor="middle" font-size="14">Lock your first day to plot consistency bars!</text>';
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
  const proof = await compressReceiptImage(fileEl && fileEl.files ? fileEl.files[0] : null);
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
  const tx = state.finance.transactions[idx];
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
  const latestP = state.physique_logs[state.physique_logs.length - 1];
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
      • <b>Smart AI Key:</b> Paste a free Google Gemini (<code>AIza...</code>) or Groq (<code>gsk_...</code>) key in <b>Settings &amp; Sync</b> for lifetime smart answers.<br>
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

function clearAiChat() { state.ai_history = []; saveState(); }

function executeAiActions(actions) {
  if (!Array.isArray(actions)) return [];
  const logs = [];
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
  const lower = text.toLowerCase().trim(), actions = [];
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
    const newTime = wakeChangeM[1].toUpperCase();
    const markDone = /mark\s+done/i.test(text);
    actions.push({ type: 'update_quest', keyword: 'wake', newTitle: `${newTime} Wake-Up Lock`, markDone });
    reply = `Updated Wake-Up quest to ${newTime}${markDone ? ' and marked it Done ✓' : ''}.`;
  } else if (markDoneM) {
    const kw = markDoneM[1].trim();
    actions.push({ type: 'update_quest', keyword: kw, markDone: true });
    reply = `Marked quest matching "${kw}" as Done ✓.`;
  } else if (addQ) {
    let raw = addQ[1].trim();
    const numM = raw.match(/(\d+(?:\.\d+)?)\s*(hrs?|hours?|mins?|ml|pages?|reps?)/i);
    let target = numM ? Number(numM[1]) : 60, unit = numM ? numM[2].toLowerCase() : 'mins';
    if (unit.startsWith('hr') || unit.startsWith('hour')) { target = Math.round(target * 60); unit = 'mins'; }
    const qtype = numM || !raw.match(/\b(check|wake|protein)\b/i) ? 'counter' : 'check';
    const title = raw.replace(/(\d+(?:\.\d+)?)\s*(hrs?|hours?|mins?|ml|pages?|reps?)/i, '').trim() || raw;
    actions.push({ type: 'add_quest', title, category: 'Mind', qtype, target, step: 30, unit, xp: 25, gold: 12 });
    reply = `Created counter quest "${title}" (${target} ${unit}, +30 step).`;
  } else if (delQ) {
    actions.push({ type: 'delete_quest', keyword: delQ[1].replace(/quest/i, '').trim() });
    reply = `Removed matching quest.`;
  } else if (addR) {
    const raw = addR[1].trim(), costM = raw.match(/(\d+)\s*g/i), cost = costM ? Number(costM[1]) : 150;
    const title = raw.replace(/(\d+)\s*g/i, '').trim() || raw;
    actions.push({ type: 'add_reward', title, cost, tier: 'Custom' });
    reply = `Added reward "${title}" for ${cost} G.`;
  } else if (delR) {
    actions.push({ type: 'delete_reward', keyword: delR[1].replace(/reward/i, '').trim() });
    reply = `Removed matching reward.`;
  } else if (spentM) {
    const amt = Number(spentM[1]), mode = lower.includes('cash') ? 'cash' : 'online';
    const note = (spentM[2] || 'Expense').replace(/\bin\s+(cash|online|upi)/i, '').trim();
    actions.push({ type: 'log_finance', txType: 'expense', mode, amount: amt, note });
    reply = `Logged ₹${amt} expense (${note}) via ${mode.toUpperCase()}.`;
  } else if (recM) {
    const amt = Number(recM[1]), mode = lower.includes('cash') ? 'cash' : 'online';
    const note = (recM[2] || 'Income').replace(/\bin\s+(cash|online|upi)/i, '').trim();
    actions.push({ type: 'log_finance', txType: 'income', mode, amount: amt, note });
    reply = `Logged ₹${amt} income (${note}) in ${mode.toUpperCase()}.`;
  } else if (wakeM) {
    actions.push({ type: 'set_wake', wake: wakeM[1].padStart(5, '0'), subject: (wakeM[2] || '').trim() });
    reply = `Updated tomorrow's wake-up lock to ${wakeM[1]}.`;
  } else {
    const st = getDayStats(viewDate);
    const net = Number(state.finance.cash_balance || 0) + Number(state.finance.online_balance || 0);
    reply = `System Status (${viewDate}):\n• Today's Completion: ${st.pct}% (+${st.earnedXp} XP)\n• Lifetime XP: ${state.earned_xp} | Gold: ${state.gold} G\n• Treasury: ₹${net.toLocaleString('en-IN')} (Cash ₹${state.finance.cash_balance} + Online ₹${state.finance.online_balance})\n• Active Rules: ${(state.user_notes || []).join(' | ')}`;
  }
  return { reply, actions };
}

function handleAiFileSelect(e) {
  const file = e.target.files && e.target.files[0];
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

  if (!state.ai_history) state.ai_history = [];
  if (!Array.isArray(state.user_notes)) state.user_notes = [];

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
    const fname = (createFileMatch[1] || `LifeGame_Report_${todayIso()}.txt`).trim();
    const customBody = (createFileMatch[2] || '').trim();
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
    if (apiKey.startsWith('AIza')) {
      const gemHost = 'https://googleapis.com';
      const gemUrl = `https://${gemHost}/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const parts = [{ text: fullPrompt }];
      if (attached && attached.isImage && attached.content.includes(',')) {
        const [meta, b64] = attached.content.split(',');
        const mime = (meta.match(/data:(.*?);/) || [])[1] || 'image/jpeg';
        parts.push({ inline_data: { mime_type: mime, data: b64 } });
      }
      const res = await fetch(gemUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }] })
      });
      if (!res.ok) throw new Error('Gemini error');
      const data = await res.json();
      reply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (apiKey.startsWith('gsk_')) {
      const groqHost = 'https://groq.com';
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
      reply = data.choices?.[0]?.message?.content || '';
    } else {
      const polHost = 'text.pollinations.ai';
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
      smartOffline = `All-in-One System Master Online!\n• Add a free Google Gemini (AIza...) or Groq (gsk_...) API key in Settings & Sync for full Electronics/PCM tutoring!\n• Profile Rules: ${state.user_notes.join(' | ')}`;
    }
    state.ai_history.push({ role: 'model', text: smartOffline });
  }

  btn.disabled = false;
  btn.textContent = 'Send';
  saveState();
}

init();



