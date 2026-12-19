let state = null;
const todayIso = () => new Date().toLocaleDateString('en-CA');
let viewDate = todayIso();
let calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

async function init() {
  try {
    const res = await fetch('/api/state');
    if (!res.ok) throw new Error('No local server');
    const data = await res.json();
    state = data.state;
    ensureStateDefaults();
    document.getElementById('hudSync').textContent = `Sync: ${data.sync_status} (${state.last_synced})`;
  } catch (e) {
    state = JSON.parse(localStorage.getItem('sprint18_cache') || '{}');
    ensureStateDefaults();
    if (state.gist_id && state.github_token) {
      const ok = await syncWithGist(false);
      document.getElementById('hudSync').textContent = ok
        ? `Cloud Gist Synced (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
        : 'Offline Browser Cache Mode';
    } else {
      document.getElementById('hudSync').textContent = 'Device Cache Mode (Add Gist ID + Token in Settings for Cloud Sync)';
    }
  }
  const fd = document.getElementById('finDate');
  if (fd && !fd.value) fd.value = todayIso();
  renderAll();
  setInterval(updateCountdowns, 30000);
}

function ensureStateDefaults() {
  if (!state || typeof state !== 'object') state = {};
  state.birth_date = state.birth_date || '2009-06-25';
  state.sprint_start = state.sprint_start || '2026-12-25';
  state.earned_xp = Number(state.earned_xp || 0);
  state.gold = Number(state.gold ?? 100);
  state.screen_time_limit_mins = Number(state.screen_time_limit_mins || 90);
  state.overload_rate_pct = Number(state.overload_rate_pct || 5);
  state.modules = state.modules || { study: true, workout: true, nutrition: false };
  state.exam_dates = Object.assign(
    { prep1: '2027-01-04', karate: '2027-01-16', boards: '2027-03-01', bday: '2027-06-25', lab: '', prep2: '', jee: '' },
    state.exam_dates || {}
  );
  state.tomorrow_plan = state.tomorrow_plan || { wake_time: '04:30', subject: 'Physics Core Revision' };
  state.active_plan = state.active_plan || { wake_time: '04:30', subject: 'Physics Core Revision', date: '' };
  state.physique_logs = state.physique_logs || [
    { label: 'Baseline (Dec 25)', date: '2026-12-25', weight: 54.0, shoulders: 13.5, chest: 31.0, torso: 19.5, waist: 28.0 }
  ];
  state.quests = state.quests || [];
  state.milestones = state.milestones || [];
  state.shop_rewards = state.shop_rewards || [];
  state.daily_logs = state.daily_logs || {};
  state.active_penalties = state.active_penalties || [];
  state.penalty_pool = state.penalty_pool || [
    '50 Knuckle Pushups + 2 Min Plank',
    '100 Squats + Zero Social Media Tomorrow',
    '3 km Sprint + Cold Shower'
  ];
  state.chest_claims = state.chest_claims || { daily: [], '15day': [], monthly: [] };
  state.journals = state.journals || {};
  state.archive_vault = state.archive_vault || [];
  state.armory = state.armory || [];
  state.equipped = state.equipped || { outfitId: 'gear_gi_white', weaponId: null, accId: null };
  state.finance = Object.assign({ cash_balance: 0, online_balance: 0, transactions: [] }, state.finance || {});
  if (!Array.isArray(state.finance.transactions)) state.finance.transactions = [];

  if (state.quests.length === 0) {
    state.quests = [
      { id: 'q_wake', title: 'Wake Up at 04:30 & Morning Study', category: 'Discipline', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 20, gold: 10, scalable: false, module: 'core' },
      { id: 'q_study', title: 'Deep Study (PCM / CS)', category: 'Mind', type: 'blocks', base_target: 4, overdrive_max: 8, step: 1, unit: 'hrs', xp: 30, gold: 15, scalable: true, module: 'study' },
      { id: 'q_karate', title: 'Shito-Ryu Karate & Kata', category: 'Skill', type: 'blocks', base_target: 1, overdrive_max: 2, step: 0.5, unit: 'hrs', xp: 25, gold: 12, scalable: false, module: 'workout' },
      { id: 'q_workout', title: 'Strength & Calisthenics', category: 'Body', type: 'blocks', base_target: 1, overdrive_max: 2, step: 0.5, unit: 'hrs', xp: 25, gold: 12, scalable: true, module: 'workout' },
      { id: 'q_water', title: 'Hydration Target', category: 'Body', type: 'counter', base_target: 3000, step: 250, unit: 'ml', xp: 15, gold: 8, scalable: false, module: 'core' },
      { id: 'q_nutrition', title: 'Ragi + Milk + Sprouts + Almonds', category: 'Body', type: 'check', base_target: 1, step: 1, unit: 'done', xp: 20, gold: 10, scalable: false, module: 'nutrition' }
    ];
  }
  if (state.armory.length === 0) {
    state.armory = [
      { id: 'gear_gi_white', name: 'Classic White Gi', slot: 'outfit', cost: 0, owned: true },
      { id: 'gear_gi_black', name: 'Shadow Black Belt Gi', slot: 'outfit', cost: 300, owned: false },
      { id: 'gear_bo_staff', name: 'Oak Bo Staff', slot: 'weapon', cost: 200, owned: false },
      { id: 'gear_katana', name: 'Monarch Training Blade', slot: 'weapon', cost: 600, owned: false },
      { id: 'gear_band', name: 'Focus Wrist Wraps', slot: 'accessory', cost: 120, owned: false }
    ];
  }
  if (state.shop_rewards.length === 0) {
    state.shop_rewards = [
      { id: 'r_anime', title: '2 Anime Episodes Guilt-Free', cost: 80, tier: 'Common' },
      { id: 'r_treat', title: 'Favorite Post-Workout Cheat Snack', cost: 150, tier: 'Rare' },
      { id: 'r_outing', title: 'Weekend Hangout / Movie Pass', cost: 400, tier: 'Epic' }
    ];
  }
}

async function syncWithGist(pushMode) {
  if (!state.gist_id || !state.github_token) return false;
  const url = `https://1. api.github.com/gists/${state.gist_id}`;
  const headers = {
    'Authorization': `token ${state.github_token}`,
    'Accept': 'application/vnd.github.v3+json',
    'Content-Type': 'application/json'
  };
  try {
    if (pushMode) {
      const res = await fetch(url, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ files: { 'sprint18_state.json': { content: JSON.stringify(state, null, 2) } } })
      });
      return res.ok;
    } else {
      const res = await fetch(url, { headers });
      if (!res.ok) return false;
      const data = await res.json();
      const file = data.files && data.files['sprint18_state.json'];
      if (file && file.content) {
        state = JSON.parse(file.content);
        ensureStateDefaults();
        localStorage.setItem('sprint18_cache', JSON.stringify(state));
        return true;
      }
      return false;
    }
  } catch (e) {
    return false;
  }
}

async function saveState() {
  state.last_synced = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  localStorage.setItem('sprint18_cache', JSON.stringify(state));
  try {
    const res = await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state)
    });
    if (!res.ok) throw new Error('No local server');
    const data = await res.json();
    state = data.state;
    ensureStateDefaults();
    document.getElementById('hudSync').textContent = `Sync: ${data.sync_status} (${state.last_synced})`;
  } catch (e) {
    const ok = await syncWithGist(true);
    document.getElementById('hudSync').textContent = ok
      ? `Cloud Gist Synced (${state.last_synced})`
      : 'Saved on Device (Add Gist ID + Token in Settings for Cloud Sync)';
  }
  renderAll();
}

async function manualSync() {
  try {
    const res = await fetch('/api/pull');
    if (!res.ok) throw new Error('No local server');
    const data = await res.json();
    state = data.state;
    ensureStateDefaults();
    document.getElementById('hudSync').textContent = `Sync: ${data.sync_status} (${state.last_synced})`;
  } catch (e) {
    const ok = await syncWithGist(false);
    document.getElementById('hudSync').textContent = ok
      ? `Cloud Gist Pulled (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
      : 'Offline Device Mode';
  }
  renderAll();
}
const isPreSprint = (iso) => iso < state.sprint_start;
const daysBetween = (a, b) => Math.floor((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
const getDayNum = (iso) => Math.max(1, daysBetween(state.sprint_start, iso) + 1);
const getScale = (iso) => isPreSprint(iso) ? 1.0 : 1 + Math.floor((getDayNum(iso) - 1) / 7) * (state.overload_rate_pct / 100);
const getTarget = (q, iso) => !q.scalable ? q.base_target : (q.type === 'blocks' ? +(q.base_target * getScale(iso)).toFixed(1) : Math.ceil(q.base_target * getScale(iso)));

function isQuestEnabled(q) {
  if (q.module === 'study') return !!state.modules.study;
  if (q.module === 'workout') return !!state.modules.workout;
  if (q.module === 'nutrition') return !!state.modules.nutrition;
  return true;
}

function getLog(iso) {
  if (!state.daily_logs[iso]) state.daily_logs[iso] = { progress: {}, screen_mins: null, finalized: false, occasion_pass: false };
  return state.daily_logs[iso];
}

function getDayStats(iso) {
  const log = getLog(iso), activeQ = state.quests.filter(isQuestEnabled);
  let sumRatio = 0, earnedXp = 0, earnedGold = 0, overdriveHits = 0;
  activeQ.forEach(q => {
    const val = Number(log.progress[q.id] || 0), tgt = getTarget(q, iso);
    const ratio = tgt > 0 ? val / tgt : 0;
    sumRatio += Math.min(1, ratio);
    if (ratio > 1.05) overdriveHits++;
    earnedXp += Math.round(q.xp * Math.min(2.0, ratio));
    earnedGold += Math.round(q.gold * Math.min(2.0, ratio));
  });
  const pct = activeQ.length ? Math.round((sumRatio / activeQ.length) * 100) : 100;
  return { pct, earnedXp, earnedGold, overdriveHits };
}

function getRankTier(lvl) {
  if (lvl >= 18.0) return { code: 'S', name: 'S-Rank Shadow Monarch', sub: 'LEVEL 18 ASCENDED' };
  if (lvl >= 17.9) return { code: 'A', name: 'A-Rank Vanguard', sub: 'ELITE CONTENDER' };
  if (lvl >= 17.8) return { code: 'B', name: 'B-Rank Specialist', sub: 'IRON DISCIPLINE' };
  if (lvl >= 17.7) return { code: 'C', name: 'C-Rank Striker', sub: 'BLACK BELT VANGUARD' };
  if (lvl >= 17.6) return { code: 'D', name: 'D-Rank Fighter', sub: 'MOMENTUM RISING' };
  if (lvl >= 17.53) return { code: 'E', name: 'E-Rank Awakened', sub: 'SYSTEM INITIATED' };
  return { code: 'F', name: 'F-Rank Trainee', sub: 'AWAKENING HUNTER' };
}

function toggleModule(mod, val) {
  state.modules[mod] = val;
  saveState();
}

function setExamDate(key, val) {
  state.exam_dates[key] = val;
  saveState();
}

function lockTomorrowPlan() {
  const wake = document.getElementById('tmrWakeInput').value || '04:30';
  const sub = document.getElementById('tmrSubjectInput').value.trim() || 'Core Revision';
  const tmrDate = new Date(Date.now() + 86400000).toLocaleDateString('en-CA');
  state.tomorrow_plan = { wake_time: wake, subject: sub, target_date: tmrDate };
  state.active_plan = { wake_time: wake, subject: sub, date: tmrDate };
  saveState();
}

function updateCountdowns() {
  const now = new Date(), today = todayIso();
  const bDate = new Date((state.exam_dates.boards || '2027-03-01') + 'T09:00:00');
  const diffMs = Math.max(0, bDate - now);
  const bd = Math.floor(diffMs / 86400000), bh = Math.floor((diffMs % 86400000) / 3600000), bm = Math.floor((diffMs % 3600000) / 60000);
  document.getElementById('cdBoardsHero').textContent = `${bd}d ${bh}h ${bm}m`;
  const showD = (id, dStr) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!dStr) { el.textContent = 'Date TBD'; return; }
    const d = daysBetween(today, dStr);
    el.textContent = d > 0 ? `${d} Days` : (d === 0 ? 'TODAY!' : 'Completed');
  };
  showD('cdPrep1', state.exam_dates.prep1);
  showD('cdKarate', state.exam_dates.karate);
  showD('cdBday', state.exam_dates.bday);
  showD('cdLab', state.exam_dates.lab);
  showD('cdPrep2', state.exam_dates.prep2);
  showD('cdJee', state.exam_dates.jee);
  if (document.getElementById('inLab')) document.getElementById('inLab').value = state.exam_dates.lab || '';
  if (document.getElementById('inPrep2')) document.getElementById('inPrep2').value = state.exam_dates.prep2 || '';
  if (document.getElementById('inJee')) document.getElementById('inJee').value = state.exam_dates.jee || '';
}

function renderAll() {
  updateCountdowns();
  document.getElementById('modStudy').checked = !!state.modules.study;
  document.getElementById('modWorkout').checked = !!state.modules.workout;
  document.getElementById('modNutrition').checked = !!state.modules.nutrition;

  if (state.tomorrow_plan) {
    document.getElementById('tmrWakeInput').value = state.tomorrow_plan.wake_time || '04:30';
    document.getElementById('tmrSubjectInput').value = state.tomorrow_plan.subject || '';
    document.getElementById('tmrLockStatus').textContent = `Active Morning Lock: Wake @ ${state.tomorrow_plan.wake_time} | Focus: ${state.tomorrow_plan.subject}`;
  }

  const today = todayIso();
  const dayNum = getDayNum(today), isSandbox = isPreSprint(today);
  const lvlFloat = Math.min(18.0, 17.50 + (Math.min(180, Math.max(0, Math.floor(state.earned_xp / 50))) / 180) * 0.50);
  const rank = getRankTier(lvlFloat);
  const belt = today >= '2027-01-17' ? '1st Dan Black Belt' : 'Senior Brown Belt';
  const st = getDayStats(viewDate), log = getLog(viewDate);

  document.getElementById('hudRank').textContent = `LV ${lvlFloat.toFixed(2)} // ${rank.name} // ${belt}`;
  document.getElementById('hudAgeMeta').textContent = isSandbox
    ? `Pre-Sprint Sandbox (0 EXP until Dec 25, 2026) | Total Sprint XP: ${state.earned_xp}`
    : `Sprint Day ${dayNum}/180 | Total Sprint XP: ${state.earned_xp}`;
  document.getElementById('pillQuota').textContent = isSandbox ? `Sandbox: +${st.earnedXp} XP` : `XP: ${st.earnedXp} / 50`;
  document.getElementById('pillGold').textContent = `${state.gold} G`;
  document.getElementById('pillCompletion').textContent = `Done: ${st.pct}%`;

  const reg = state.active_region === 'auto'
    ? (isSandbox || dayNum <= 30 ? 'dojo' : dayNum <= 75 ? 'gravity' : dayNum <= 135 ? 'stark' : 'monarch')
    : state.active_region;
  document.body.className = reg === 'dojo' ? '' : `region-${reg}`;
  document.getElementById('regionSelect').value = state.active_region || 'auto';

  document.getElementById('crestOrb').textContent = rank.code;
  document.getElementById('crestRankName').textContent = rank.name;
  document.getElementById('crestSub').textContent = rank.sub;
  const findEq = (id) => (state.armory.find(a => a.id === id) || {}).name || 'None';
  document.getElementById('eqOutfitName').textContent = findEq(state.equipped.outfitId);
  document.getElementById('eqWeaponName').textContent = findEq(state.equipped.weaponId) === 'None' ? 'Unarmed' : findEq(state.equipped.weaponId);
  document.getElementById('eqAccName').textContent = findEq(state.equipped.accId);
  document.getElementById('statPhysique').textContent = lvlFloat >= 17.85 ? 'Aesthetic Titan' : lvlFloat >= 17.65 ? 'V-Taper Fighter' : 'Lean Warrior';
  document.getElementById('statBelt').textContent = belt;
  document.getElementById('statScale').textContent = `${getScale(viewDate).toFixed(2)}x Intensity`;
  document.getElementById('statVault').textContent = `${state.archive_vault.length} Days`;

  const cpDay = !isSandbox && dayNum > 0 && dayNum % 15 === 0;
  document.getElementById('checkpointBanner').style.display = cpDay ? 'block' : 'none';

  const pBar = document.getElementById('penaltyBar');
  if (state.active_penalties.length > 0) {
    pBar.style.display = 'flex';
    document.getElementById('penaltyMsg').textContent = `ACTIVE PENALTY (${state.active_penalties.length}): ${state.active_penalties[0]}`;
  } else {
    pBar.style.display = 'none';
  }

  document.getElementById('dateLabel').textContent = viewDate === today ? `Today (${viewDate})` : viewDate;
  document.getElementById('nextDayBtn').disabled = viewDate >= today;

  const lockBanner = document.getElementById('dayLockBanner');
  if (log.finalized) {
    lockBanner.style.display = 'block';
    document.getElementById('dayLockBannerText').textContent = `LOCKED RECORD (${viewDate}): ${log.finalized_pct ?? st.pct}% | +${log.finalized_xp ?? 0} XP | +${log.finalized_gold ?? 0} G`;
  } else {
    lockBanner.style.display = 'none';
  }

  const monthKey = viewDate.slice(0, 7);
  if (state.occasion_month !== monthKey) { state.occasion_month = monthKey; state.occasion_passes_used = 0; }
  const left = Math.max(0, 3 - (state.occasion_passes_used || 0));
  const occBtn = document.getElementById('occasionBtn');
  occBtn.textContent = log.occasion_pass ? 'Occasion Pass Active Today' : `Special Occasion Pass (${left} left)`;
  occBtn.disabled = log.finalized || log.occasion_pass || left <= 0;

  document.getElementById('screenTimeInput').value = log.screen_mins ?? '';
  document.getElementById('screenTimeInput').disabled = log.finalized;
  document.getElementById('saveScreenBtn').disabled = log.finalized;
  const finBtn = document.getElementById('finalizeDayBtn');
  finBtn.textContent = log.finalized ? 'Day Locked' : 'Finish & Lock Day';
  finBtn.disabled = log.finalized;

  document.getElementById('screenStatusMsg').textContent = log.occasion_pass
    ? 'Special Occasion Pass active: Zero penalty today.'
    : log.screen_mins === null
      ? `Log distraction screen minutes before locking (Cap: ${state.screen_time_limit_mins} mins).`
      : `Logged: ${log.screen_mins} / ${state.screen_time_limit_mins} mins.`;

  renderQuests();
  renderPhysique();
  renderCalendar();
  renderStatusCharts();
  renderArmory();
  renderBosses();
  renderShop();
  renderTreasury();
  renderSettings();
}
function renderQuests() {
  const grid = document.getElementById('questGrid');
  grid.innerHTML = '';
  const log = getLog(viewDate), locked = !!log.finalized;
  state.quests.filter(isQuestEnabled).forEach(q => {
    let title = q.title;
    if (q.id === 'q_wake' && state.tomorrow_plan) {
      title = `Wake Up at ${state.tomorrow_plan.wake_time} & Study: ${state.tomorrow_plan.subject}`;
    }
    const val = Number(log.progress[q.id] || 0), tgt = getTarget(q, viewDate);
    const pct = Math.min(100, Math.round((val / tgt) * 100)), isOver = val > tgt;
    const div = document.createElement('div');
    div.className = `q-item ${isOver ? 'overdrive' : ''}`;
    let ctrl = '';
    if (q.type === 'check') {
      ctrl = `<button class="btn ${val >= 1 ? 'btn-green' : 'btn-cyan'}" style="width:100%; margin-top:8px;" ${locked ? 'disabled' : ''} onclick="setVal('${q.id}', ${val >= 1 ? 0 : 1})">${val >= 1 ? 'Completed (+XP)' : 'Mark Done'}</button>`;
    } else if (q.type === 'blocks') {
      const maxV = q.overdrive_max || tgt, steps = Math.round(maxV / q.step);
      let bHtml = '';
      for (let i = 1; i <= steps; i++) {
        const bVal = +(i * q.step).toFixed(1), isBonus = bVal > tgt;
        bHtml += `<button class="blk ${val >= bVal ? 'on' : ''} ${isBonus ? 'bonus' : ''}" ${locked ? 'disabled' : ''} onclick="setVal('${q.id}', ${val === bVal ? +(bVal - q.step).toFixed(1) : bVal})">${bVal}${q.unit}${isBonus ? '+' : ''}</button>`;
      }
      ctrl = `<div class="blocks">${bHtml}</div>`;
    } else {
      ctrl = `<div style="display:flex; gap:6px; margin-top:9px;">
        <button class="btn" ${locked ? 'disabled' : ''} onclick="stepVal('${q.id}', -${q.step})">-${q.step}</button>
        <button class="btn btn-cyan" style="flex:1;" ${locked ? 'disabled' : ''} onclick="stepVal('${q.id}', ${q.step})">+${q.step} ${q.unit}</button>
        <button class="btn btn-gold" ${locked ? 'disabled' : ''} onclick="setVal('${q.id}', ${tgt})">Full</button>
      </div>`;
    }
    div.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center;"><span class="cat-pill tag-${q.category}">${q.category}</span><span style="font-size:0.75rem; font-weight:800; color:var(--gold);">+${q.xp} XP | +${q.gold} G</span></div>
      <div style="font-weight:800; margin-top:7px;">${title}</div>
      <div style="font-size:0.8rem; color:var(--muted); margin-top:2px;">Progress: <b>${val} / ${tgt} ${q.unit}</b></div>
      <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>${ctrl}`;
    grid.appendChild(div);
  });
}

function setVal(id, v) {
  const log = getLog(viewDate);
  if (log.finalized) return;
  log.progress[id] = Math.max(0, +Number(v).toFixed(2));
  saveState();
}

function stepVal(id, delta) {
  const log = getLog(viewDate);
  if (log.finalized) return;
  log.progress[id] = Math.max(0, +(Number(log.progress[id] || 0) + delta).toFixed(2));
  saveState();
}

function logScreenTime() {
  const log = getLog(viewDate);
  if (log.finalized) return;
  const mins = Number(document.getElementById('screenTimeInput').value);
  if (isNaN(mins) || mins < 0) return;
  log.screen_mins = mins;
  saveState();
}

function useOccasionPass() {
  const log = getLog(viewDate);
  if (log.finalized || log.occasion_pass) return;
  if ((state.occasion_passes_used || 0) >= 3) return alert('All 3 Special Occasion Passes used this month.');
  log.occasion_pass = true;
  state.occasion_passes_used = (state.occasion_passes_used || 0) + 1;
  saveState();
}

function finalizeDay() {
  const log = getLog(viewDate);
  if (log.finalized) return;
  const st = getDayStats(viewDate), sandbox = isPreSprint(viewDate);
  if (!log.occasion_pass && log.screen_mins === null) return alert('Log distraction screen minutes first (or use Occasion Pass).');
  const gainXp = sandbox ? 0 : st.earnedXp, gainGold = sandbox ? 0 : st.earnedGold;
  state.earned_xp += gainXp;
  state.gold += gainGold;
  log.finalized = true;
  log.finalized_xp = gainXp;
  log.finalized_gold = gainGold;
  log.finalized_pct = st.pct;
  if (!sandbox && !log.occasion_pass) {
    const failed = st.pct < 75 || log.screen_mins > state.screen_time_limit_mins;
    if (failed) {
      const p = state.penalty_pool[Math.floor(Math.random() * state.penalty_pool.length)];
      state.active_penalties.push(p);
    }
  }
  state.archive_vault = state.archive_vault.filter(x => x.date !== viewDate);
  state.archive_vault.unshift({ date: viewDate, pct: st.pct, xp: gainXp, gold: gainGold });
  saveState();
}

function unlockDay() {
  const log = getLog(viewDate);
  if (!log.finalized) return;
  state.earned_xp = Math.max(0, state.earned_xp - Number(log.finalized_xp || 0));
  state.gold = Math.max(0, state.gold - Number(log.finalized_gold || 0));
  log.finalized = false;
  log.finalized_xp = 0;
  log.finalized_gold = 0;
  saveState();
}

function servePenalty() {
  state.active_penalties.shift();
  saveState();
}
function savePhysiqueLog() {
  const cp = document.getElementById('cpSelect').value;
  const w = parseFloat(document.getElementById('pWeight').value);
  const sh = parseFloat(document.getElementById('pShoulders').value);
  const ch = parseFloat(document.getElementById('pChest').value);
  const tr = parseFloat(document.getElementById('pTorso').value);
  const wa = parseFloat(document.getElementById('pWaist').value);
  if ([w, sh, ch, tr, wa].some(isNaN)) return alert('Fill in all 5 measurements (Weight, Shoulders, Chest, Torso, Waist).');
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

function shiftCalMonth(delta) {
  calMonthCursor = new Date(calMonthCursor.getFullYear(), calMonthCursor.getMonth() + delta, 1);
  renderCalendar();
}

function resetCalMonth() {
  calMonthCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  renderCalendar();
}

function addCalendarDeadline() {
  const title = document.getElementById('calEventTitle').value.trim();
  const dt = document.getElementById('calEventDate').value;
  const kind = document.getElementById('calEventType').value;
  if (!title || !dt) return alert('Enter both title and date.');
  state.milestones.push({
    id: 'm_' + Date.now(),
    title,
    date: dt,
    kind,
    reward: kind === 'boss' ? '+1000 XP + 500 G' : '+300 XP + 150 G',
    done: false
  });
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
    let cls = 'cal-cell';
    if (iso === viewDate) cls += ' selected';
    if (iso > today) cls += ' future';
    else if (log && log.finalized) cls += (log.finalized_pct >= 100 ? ' over' : log.finalized_pct >= 75 ? ' win' : ' miss');
    const badge = ev ? `<div style="font-size:0.65rem; color:var(--gold); font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">★ ${ev.title}</div>` : '';
    const pctTxt = log && log.finalized ? `${log.finalized_pct}%` : (iso <= today && st.pct > 0 ? `${st.pct}%` : '');
    grid.innerHTML += `<div class="${cls}" onclick="selectCalDay('${iso}')"><div style="font-weight:900; font-size:0.82rem;">${d}</div>${badge}<div style="font-size:0.72rem; color:var(--cyan); font-weight:800;">${pctTxt}</div></div>`;
  }
  dList.innerHTML = '';
  state.milestones.forEach(ms => {
    const c = document.createElement('div');
    c.className = 'q-item';
    c.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">${ms.title}</strong><span class="sub-info">${ms.date}</span></div>
      <div style="font-size:0.8rem; color:var(--cyan); margin-top:4px;">Reward: ${ms.reward}</div>`;
    dList.appendChild(c);
  });
}

function selectCalDay(iso) {
  if (iso > todayIso()) return;
  viewDate = iso;
  openTab('quests', document.querySelector('.tab-btn'));
  renderAll();
}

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
      if (q.id === 'q_study' && v >= 4) scores.Focus = Math.min(100, scores.Focus + 2);
      if (q.id === 'q_run' && v >= 1) scores.Endurance = Math.min(100, scores.Endurance + 2);
    });
  });
  const cx = 180, cy = 160, rMax = 105;
  let poly = '', gridRings = '';
  [0.25, 0.5, 0.75, 1].forEach(f => {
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
    bHtml += `<rect x="${x}" y="${y}" width="24" height="${h}" rx="5" fill="${item.pct >= 75 ? '#34d399' : '#fb7185'}"/>
              <text x="${x + 12}" y="238" fill="#94a3b8" font-size="9" text-anchor="middle">${item.date.slice(8)}</text>`;
  });
  cons.innerHTML = bHtml || '<text x="300" y="130" fill="#94a3b8" text-anchor="middle" font-size="14">Lock your first day to plot consistency bars!</text>';
}
function compressReceiptImage(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => resolve(null);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

async function addFinanceTx() {
  const type = document.getElementById('finType').value;
  const mode = document.getElementById('finMode').value;
  const amt = parseFloat(document.getElementById('finAmount').value);
  const dt = document.getElementById('finDate').value || todayIso();
  const cat = document.getElementById('finCat').value;
  const note = document.getElementById('finNote').value.trim() || cat;
  const person = document.getElementById('finPerson').value.trim() || (type === 'income' ? 'Self / Source' : 'Merchant');
  const fileInput = document.getElementById('finReceiptInput');
  const file = fileInput && fileInput.files ? fileInput.files[0] : null;
  if (isNaN(amt) || amt <= 0) return alert('Enter a valid amount in ₹.');

  const proofData = await compressReceiptImage(file);

  if (type === 'expense') {
    if (mode === 'cash') state.finance.cash_balance = +(state.finance.cash_balance - amt).toFixed(2);
    else state.finance.online_balance = +(state.finance.online_balance - amt).toFixed(2);
  } else if (type === 'income') {
    if (mode === 'cash') state.finance.cash_balance = +(state.finance.cash_balance + amt).toFixed(2);
    else state.finance.online_balance = +(state.finance.online_balance + amt).toFixed(2);
  } else if (type === 'cash_to_online') {
    state.finance.cash_balance = +(state.finance.cash_balance - amt).toFixed(2);
    state.finance.online_balance = +(state.finance.online_balance + amt).toFixed(2);
  } else if (type === 'online_to_cash') {
    state.finance.online_balance = +(state.finance.online_balance - amt).toFixed(2);
    state.finance.cash_balance = +(state.finance.cash_balance + amt).toFixed(2);
  }

  state.finance.transactions.unshift({
    id: 'tx_' + Date.now(),
    type,
    mode,
    amount: amt,
    date: dt,
    category: cat,
    note,
    person,
    proof: proofData || ''
  });

  document.getElementById('finAmount').value = '';
  document.getElementById('finNote').value = '';
  document.getElementById('finPerson').value = '';
  if (fileInput) fileInput.value = '';
  saveState();
}

function viewTxProof(id) {
  const tx = state.finance.transactions.find(t => t.id === id);
  if (!tx || !tx.proof) return;
  document.getElementById('proofModalTitle').textContent = `${tx.note} — ₹${tx.amount} (${tx.date})`;
  document.getElementById('proofModalImg').src = tx.proof;
  document.getElementById('proofDownloadLink').href = tx.proof;
  document.getElementById('proofDownloadLink').download = `Proof_${tx.date}_Rs${tx.amount}.jpg`;
  document.getElementById('proofModal').style.display = 'flex';
}

function setStartingBalances() {
  const c = prompt('Enter current Cash in Hand (₹):', state.finance.cash_balance);
  if (c === null) return;
  const o = prompt('Enter current Online / UPI / Bank Balance (₹):', state.finance.online_balance);
  if (o === null) return;
  state.finance.cash_balance = Number(c) || 0;
  state.finance.online_balance = Number(o) || 0;
  saveState();
}

function deleteFinanceTx(id) {
  const idx = state.finance.transactions.findIndex(t => t.id === id);
  if (idx === -1) return;
  const tx = state.finance.transactions[idx];
  if (tx.type === 'expense') {
    if (tx.mode === 'cash') state.finance.cash_balance += tx.amount;
    else state.finance.online_balance += tx.amount;
  } else if (tx.type === 'income') {
    if (tx.mode === 'cash') state.finance.cash_balance -= tx.amount;
    else state.finance.online_balance -= tx.amount;
  } else if (tx.type === 'cash_to_online') {
    state.finance.cash_balance += tx.amount;
    state.finance.online_balance -= tx.amount;
  } else if (tx.type === 'online_to_cash') {
    state.finance.online_balance += tx.amount;
    state.finance.cash_balance -= tx.amount;
  }
  state.finance.transactions.splice(idx, 1);
  saveState();
}

function renderTreasury() {
  const list = document.getElementById('finLedgerList');
  if (!list) return;
  const cash = Number(state.finance.cash_balance || 0);
  const online = Number(state.finance.online_balance || 0);
  const total = cash + online;
  const curMonth = todayIso().slice(0, 7);
  let mSpent = 0, mIn = 0;

  state.finance.transactions.forEach(t => {
    if ((t.date || '').startsWith(curMonth)) {
      if (t.type === 'expense') mSpent += t.amount;
      if (t.type === 'income') mIn += t.amount;
    }
  });

  document.getElementById('finTotalBal').textContent = `₹${total.toLocaleString('en-IN')}`;
  document.getElementById('finCashBal').textContent = `₹${cash.toLocaleString('en-IN')}`;
  document.getElementById('finOnlineBal').textContent = `₹${online.toLocaleString('en-IN')}`;
  document.getElementById('finMonthSpent').textContent = `₹${mSpent.toLocaleString('en-IN')}`;
  document.getElementById('finMonthIn').textContent = `Received: ₹${mIn.toLocaleString('en-IN')}`;

  const cond = total >= 2000 ? 'Fortress Surplus (Strong)' : total >= 500 ? 'Steady Reserve (Safe)' : total > 0 ? 'Low Reserve (Careful)' : 'Zero / Deficit Alert';
  document.getElementById('finCondition').textContent = `Status: ${cond}`;

  const filter = document.getElementById('finFilterMode').value;
  const txs = state.finance.transactions.filter(t => filter === 'all' || t.mode === filter || t.type.includes('to'));
  list.innerHTML = '';

  if (!txs.length) {
    list.innerHTML = '<div class="sub-info">No transactions logged yet. Click "Set Starting ₹" or add an entry above.</div>';
    return;
  }

  txs.forEach(t => {
    const isOut = t.type === 'expense', isIn = t.type === 'income';
    const sign = isOut ? '-' : isIn ? '+' : '⇄';
    const col = isOut ? 'var(--red)' : isIn ? 'var(--green)' : 'var(--cyan)';
    const modeTag = t.type === 'cash_to_online' ? 'CASH → ONLINE' : t.type === 'online_to_cash' ? 'ONLINE → CASH' : t.mode.toUpperCase();
    const proofHtml = t.proof
      ? `<div style="margin-top:8px;"><img src="${t.proof}" onclick="viewTxProof('${t.id}')" style="width:100%; max-height:120px; object-fit:cover; border-radius:10px; border:1px solid var(--cyan); cursor:pointer;" title="Click to enlarge proof" /></div>`
      : '';
    const card = document.createElement('div');
    card.className = 'q-item';
    card.innerHTML = `<div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="cat-pill" style="background:#1e293b; color:var(--cyan);">${modeTag} // ${t.category}</span>
        <strong style="color:${col}; font-size:1rem;">${sign}₹${t.amount.toLocaleString('en-IN')}</strong>
      </div>
      <div style="font-weight:800; margin-top:6px;">${t.note}</div>
      <div class="sub-info">${isOut ? 'Paid to' : isIn ? 'From' : 'Transfer'}: <b>${t.person}</b> | Date: <b>${t.date}</b></div>
      ${proofHtml}
      <div style="display:flex; gap:6px; margin-top:8px;">
        ${t.proof ? `<button class="btn btn-cyan" style="font-size:0.74rem; padding:4px 9px;" onclick="viewTxProof('${t.id}')">View Proof</button>` : ''}
        <button class="btn" style="font-size:0.74rem; padding:4px 9px;" onclick="deleteFinanceTx('${t.id}')">Undo Entry</button>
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
  if (!it.owned) {
    if (state.gold < it.cost) return alert('Not enough Gold!');
    state.gold -= it.cost;
    it.owned = true;
  }
  if (it.slot === 'outfit') state.equipped.outfitId = it.id;
  if (it.slot === 'weapon') state.equipped.weaponId = it.id;
  if (it.slot === 'accessory') state.equipped.accId = it.id;
  saveState();
}

function addRealLifeGear() {
  const name = document.getElementById('irlItemName').value.trim();
  const slot = document.getElementById('irlItemSlot').value;
  const color = document.getElementById('irlItemColor').value;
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
  mg.innerHTML = '';
  state.milestones.forEach(m => {
    const c = document.createElement('div');
    c.className = 'q-item';
    c.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong style="color:var(--gold);">${m.title}</strong><span class="sub-info">${m.date}</span></div>
      <div style="font-size:0.8rem; margin:6px 0;">Reward: ${m.reward}</div>
      <button class="btn ${m.done ? 'btn-green' : 'btn-gold'}" style="width:100%;" ${m.done ? 'disabled' : ''} onclick="completeMilestone('${m.id}')">${m.done ? 'Conquered!' : 'Defeat Boss & Claim'}</button>`;
    mg.appendChild(c);
  });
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
  const title = prompt('Milestone / Boss Name:');
  const date = prompt('Target Date (YYYY-MM-DD):', '2027-02-15');
  if (title && date) {
    state.milestones.push({ id: 'm_' + Date.now(), title, date, kind: 'boss', reward: '+1000 XP + 500 G', done: false });
    saveState();
  }
}

function renderShop() {
  const sg = document.getElementById('shopGrid');
  if (!sg) return;
  sg.innerHTML = '';
  state.shop_rewards.forEach(r => {
    const c = document.createElement('div');
    c.className = 'q-item';
    c.innerHTML = `<div style="display:flex; justify-content:space-between;"><span class="cat-pill tag-Discipline">${r.tier}</span><strong style="color:var(--gold);">${r.cost} G</strong></div>
      <div style="font-weight:800; margin:8px 0;">${r.title}</div>
      <button class="btn btn-gold" style="width:100%;" onclick="buyReward('${r.id}')">Redeem (${r.cost} G)</button>`;
    sg.appendChild(c);
  });
}

function buyReward(id) {
  const r = state.shop_rewards.find(x => x.id === id);
  if (!r || state.gold < r.cost) return alert('Not enough Gold!');
  state.gold -= r.cost;
  alert(`Redeemed: ${r.title}!`);
  saveState();
}

function addRewardPrompt() {
  const title = prompt('Real-Life Reward Name:');
  const cost = Number(prompt('Gold Cost:', '150'));
  if (title && cost > 0) {
    state.shop_rewards.push({ id: 'r_' + Date.now(), title, cost, tier: 'Custom' });
    saveState();
  }
}
function renderSettings() {
  document.getElementById('gistIdInput').value = state.gist_id || '';
  document.getElementById('githubTokenInput').value = state.github_token || '';
  document.getElementById('screenCapInput').value = state.screen_time_limit_mins;
  document.getElementById('overloadInput').value = state.overload_rate_pct;
  const mq = document.getElementById('manageQuestsList');
  if (!mq) return;
  mq.innerHTML = state.quests.map(q => `<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid #334155;">
    <span style="font-size:0.82rem;">[${q.category}] ${q.title} (${q.base_target} ${q.unit})</span>
    <button class="btn btn-red" style="padding:4px 8px; font-size:0.74rem;" onclick="deleteQuest('${q.id}')">Del</button>
  </div>`).join('');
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
  const category = document.getElementById('newQCat').value;
  const type = document.getElementById('newQType').value;
  const base_target = Number(document.getElementById('newQTarget').value || 1);
  const step = Number(document.getElementById('newQStep').value || 1);
  const unit = document.getElementById('newQUnit').value.trim() || 'done';
  if (!title) return;
  state.quests.push({ id: 'q_' + Date.now(), title, category, type, base_target, step, unit, xp: 20, gold: 10, scalable: false, module: 'core' });
  document.getElementById('newQTitle').value = '';
  saveState();
}

function deleteQuest(id) {
  state.quests = state.quests.filter(q => q.id !== id);
  saveState();
}

function setWaterMeasure(ml) {
  const wq = state.quests.find(q => q.id === 'q_water');
  if (wq) { wq.step = ml; saveState(); }
}

function resetAllMemory() {
  if (!confirm('Reset all XP, Gold, and progress?')) return;
  localStorage.removeItem('sprint18_cache');
  state.earned_xp = 0;
  state.gold = 100;
  state.daily_logs = {};
  state.archive_vault = [];
  saveState();
}

function openTab(tabId, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + tabId).classList.add('active');
  if (btn) btn.classList.add('active');
}

function shiftDate(delta) {
  const d = new Date(viewDate + 'T00:00:00');
  d.setDate(d.getDate() + delta);
  const nxt = d.toLocaleDateString('en-CA');
  if (nxt <= todayIso()) { viewDate = nxt; renderAll(); }
}

function goToday() { viewDate = todayIso(); renderAll(); }
function changeRegion(val) { state.active_region = val; saveState(); }

function downloadBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sprint18_backup_${todayIso()}.json`;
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

function closeJournalModal() {
  document.getElementById('journalModal').style.display = 'none';
}

function saveJournalAndRenderCard() {
  const win = document.getElementById('jWin').value;
  const leak = document.getElementById('jLeak').value;
  const next = document.getElementById('jNext').value;
  const edition = document.getElementById('storyEdition').value;
  state.journals[viewDate] = { win, leak, next };

  const c = document.getElementById('storyCanvas'), ctx = c.getContext('2d');
  const isGold = edition === 'milestone';
  const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
  grad.addColorStop(0, isGold ? '#1c1002' : '#090d24');
  grad.addColorStop(1, isGold ? '#3b1d04' : '#1a103c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.strokeStyle = isGold ? '#fbbf24' : '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, 984, 1824);

  ctx.fillStyle = isGold ? '#fbbf24' : '#38bdf8';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(isGold ? 'SPRINT 18 // MILESTONE CHRONICLE' : 'SPRINT 18 // SYSTEM LOG', 95, 145);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 68px sans-serif';
  ctx.fillText(`DATE: ${viewDate}`, 95, 240);

  const st = getDayStats(viewDate);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(`COMPLETION: ${st.pct}%   |   +${st.earnedXp} XP`, 95, 340);

  const drawBlock = (label, text, yPos) => {
    ctx.fillStyle = isGold ? '#fbbf24' : '#f472b6';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(label, 95, yPos);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '40px sans-serif';
    ctx.fillText((text || 'Locked In.').slice(0, 42), 95, yPos + 60);
  };

  drawBlock('BIGGEST WIN:', win, 500);
  drawBlock('DISCIPLINE NOTE:', leak, 740);
  drawBlock('TOMORROW MISSION:', next, 980);

  const latestP = state.physique_logs[state.physique_logs.length - 1];
  if (latestP) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(`PHYSIQUE (${latestP.label}): ${latestP.weight}kg | Chest ${latestP.chest}" | Waist ${latestP.waist}"`, 95, 1260);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('@undead_monkey // ROAD TO LEVEL 18', 95, 1800);
}

function downloadStoryCard() {
  const a = document.createElement('a');
  a.download = `Sprint18_Story_${viewDate}.png`;
  a.href = document.getElementById('storyCanvas').toDataURL('image/png');
  a.click();
}

init();
