let state = null;
const TODAY_STR = new Date().toISOString().slice(0, 10);
let selectedDate = TODAY_STR;
let calYear = Number(TODAY_STR.slice(0, 4));
let calMonth = Number(TODAY_STR.slice(5, 7)) - 1;

const GENERAL_QUESTS = [
  { id: "q_study", title: "Deep Study & Focus (6 Hrs)", category: "Mind", type: "blocks", base_target: 6, step: 0.5, unit: "hrs", xp: 30, gold: 15, scalable: false, overdrive_max: 10 },
  { id: "q_water", title: "Daily Water Intake (2.5 L)", category: "Discipline", type: "counter", base_target: 2500, step: 250, unit: "ml", xp: 10, gold: 5, scalable: false, overdrive_max: 5000 },
  { id: "q_bath", title: "No Water Before Morning Bath", category: "Discipline", type: "check", base_target: 1, step: 1, unit: "done", xp: 35, gold: 20, scalable: false },
  { id: "q_kata", title: "Martial Arts & Form Drills", category: "Body", type: "check", base_target: 1, step: 1, unit: "done", xp: 60, gold: 35, scalable: false },
  { id: "q_run", title: "Running & Pull-Up Sets", category: "Body", type: "counter", base_target: 1, step: 0.5, unit: "km", xp: 40, gold: 20, scalable: true, overdrive_max: 10 },
  { id: "q_cond", title: "Strength Conditioning (Push-Ups / Dips)", category: "Body", type: "counter", base_target: 20, step: 5, unit: "reps", xp: 20, gold: 10, scalable: true, overdrive_max: 200 },
  { id: "q_build", title: "Coding & Creative Building (2 Hrs)", category: "Skill", type: "blocks", base_target: 2, step: 0.5, unit: "hrs", xp: 25, gold: 15, scalable: false, overdrive_max: 6 },
  { id: "q_skill", title: "Music, Art & Skill Practice", category: "Skill", type: "check", base_target: 1, step: 1, unit: "done", xp: 30, gold: 15, scalable: false }
];

const DEFAULT_MILESTONES = [
  { id: "m1", title: "Black Belt Promotion Test", date: "2027-01-17", kind: "boss", reward: "Black Belt Upgrade + 1000 XP + Feast", done: false },
  { id: "m2", title: "Winter Focus & Study Milestone", date: "2027-01-31", kind: "boss", reward: "+1500 XP + 750 G + 2-Day Rest Pass", done: false },
  { id: "m3", title: "Spring Academic Finals", date: "2027-04-15", kind: "boss", reward: "+2000 XP + 1000 G + Gear Upgrade", done: false },
  { id: "m4", title: "Software v1.0 & 1000-Test Release", date: "2027-05-30", kind: "boss", reward: "+2000 XP + 1200 G + Tech Relic", done: false },
  { id: "m5", title: "FINAL ASCENSION: Level 18 Birthday", date: "2027-06-25", kind: "boss", reward: "S-Rank Monarch Title + Cycling Trip", done: false }
];

const DEFAULT_ARMORY = [
  { id: "gear_gi_white", name: "Classic White Training Gi", slot: "outfit", color: "#f8fafc", cost: 0, owned: true },
  { id: "gear_gi_shadow", name: "Shadow Assassin Tunic", slot: "outfit", color: "#1e293b", cost: 200, owned: false },
  { id: "gear_armor_cyber", name: "Cyber Vanguard Armor", slot: "outfit", color: "#38bdf8", cost: 450, owned: false },
  { id: "gear_cloak_royal", name: "Monarch Crimson Cloak", slot: "outfit", color: "#e11d48", cost: 600, owned: false },
  { id: "wp_staff_oak", name: "Hardwood Training Staff", slot: "weapon", color: "#b45309", cost: 180, owned: false },
  { id: "wp_katana_cyan", name: "Lightning Edge Katana", slot: "weapon", color: "#38bdf8", cost: 500, owned: false },
  { id: "wp_blade_gold", name: "Solar Monarch Blade", slot: "weapon", color: "#fbbf24", cost: 850, owned: false },
  { id: "acc_visor", name: "Tactical HUD Visor", slot: "accessory", color: "#38bdf8", cost: 250, owned: false },
  { id: "acc_halo", name: "Awakened Gold Halo", slot: "accessory", color: "#fbbf24", cost: 550, owned: false },
  { id: "acc_wings", name: "Astral Energy Wings", slot: "accessory", color: "#c084fc", cost: 1000, owned: false }
];


async function pullFromGistDirect() {
  if (!state || !state.gist_id || !state.github_token) return false;
  try {
    const res = await fetch("https://github.com" + state.gist_id, {
      headers: { "Authorization": "token " + state.github_token }
    });
    if (!res.ok) return false;
    const data = await res.json();
    const fObj = data.files && (data.files["life_game_data.json"] || data.files["state.json"]);
    const raw = fObj && fObj.content;
    if (raw && raw.trim() !== "{}") {
      const remote = JSON.parse(raw);
      if (remote && remote.quests) {
        const gid = state.gist_id, tok = state.github_token;
        state = { ...remote, gist_id: gid, github_token: tok };
        localStorage.setItem("sprint18_fallback", JSON.stringify(state));
        return true;
      }
    }
  } catch (e) {}
  return false;
}

async function pushToGistDirect() {
  if (!state || !state.gist_id || !state.github_token) return false;
  try {
    const clean = { ...state };
    delete clean.github_token;
    const res = await fetch("https://github.com" + state.gist_id, {
      method: "PATCH",
      headers: {
        "Authorization": "token " + state.github_token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ files: { "life_game_data.json": { content: JSON.stringify(clean, null, 2) } } })
    });
    return res.ok;
  } catch (e) { return false; }
}

async function initApp() {
  const cached = localStorage.getItem("sprint18_fallback");
  if (cached) state = JSON.parse(cached);
  try {
    const res = await fetch("/api/state");
    const data = await res.json();
    state = data.state;
    document.getElementById("hudSync").textContent = "Sync: " + data.sync_status;
  } catch (e) {
    if (!state) {
      state = {
        earned_xp: 0, gold: 100, screen_time_limit_mins: 90, overload_rate_pct: 5,
        active_region: "auto", gist_id: "", github_token: "",
        quests: GENERAL_QUESTS, milestones: DEFAULT_MILESTONES, armory: DEFAULT_ARMORY,
        equipped: { outfitId: "gear_gi_white", weaponId: null, accId: null },
        daily_logs: {}, archive_vault: [], active_penalties: [], journals: {},
        chest_claims: { daily: [], weekly: [], monthly: [] },
        penalty_pool: ["100 Burpees", "No Social Media 24h", "Cold Shower + 3km Run"],
        shop_rewards: [{ id: "r1", title: "Favorite Cheat Snack", cost: 150, tier: "Bronze" }]
      };
    }
    const pulled = await pullFromGistDirect();
    document.getElementById("hudSync").textContent = pulled ? "Sync: Cloud Gist Live" : "Sync: Mobile Local Mode";
  }
  if (!state) return;

  if (!state.generalized_v4) {
    state.quests = GENERAL_QUESTS;
    if (!state.milestones || !state.milestones.length) state.milestones = DEFAULT_MILESTONES;
    state.generalized_v4 = true;
  }
  if (!state.armory) state.armory = DEFAULT_ARMORY;
  if (!state.equipped) state.equipped = { outfitId: "gear_gi_white", weaponId: null, accId: null };
  persistState();
  renderAll();
}

async function persistState() {
  localStorage.setItem("sprint18_fallback", JSON.stringify(state));
  try {
    const res = await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state)
    });
    const data = await res.json();
    state = data.state;
    document.getElementById("hudSync").textContent = "Sync: " + data.sync_status;
  } catch (e) {
    const ok = await pushToGistDirect();
    document.getElementById("hudSync").textContent = ok ? "Sync: Cloud Gist Saved" : "Sync: Offline Saved";
  }
}

function resetAllMemory() {
  if (!confirm("Wipe ALL progress, XP, Gold, and daily logs to start completely fresh?")) return;
  localStorage.removeItem("sprint18_fallback");
  state.earned_xp = 0;
  state.gold = 100;
  state.daily_logs = {};
  state.archive_vault = [];
  state.active_penalties = [];
  state.journals = {};
  state.chest_claims = { daily: [], weekly: [], monthly: [] };
  state.quests = GENERAL_QUESTS;
  state.milestones = DEFAULT_MILESTONES;
  state.armory = DEFAULT_ARMORY;
  state.equipped = { outfitId: "gear_gi_white", weaponId: null, accId: null };
  persistState().then(() => location.reload());
}

function isFutureDate(dStr) { return dStr > TODAY_STR; }

function getAgeAndQuota() {
  const birth = new Date("2009-06-25T00:00:00");
  const start = new Date("2026-12-25T00:00:00");
  const now = new Date(selectedDate + "T00:00:00");

  const exactAge = (now - birth) / (365.2425 * 86400000);
  const ageLevel = Number(exactAge.toFixed(2));
  const isPreSprint = now < start;
  const daysElapsed = isPreSprint ? 0 : Math.floor((now - start) / 86400000);
  const dailyBaseQuota = isPreSprint ? 50 : Math.round(100 + Math.floor(daysElapsed / 30) * 10);
  const requiredCumulativeXP = isPreSprint ? 0 : (daysElapsed + 1) * 100;
  const xpDebt = Math.max(0, requiredCumulativeXP - (state.earned_xp || 0));
  const overloadScale = 1 + Math.floor(daysElapsed / 7) * ((state.overload_rate_pct || 5) / 100);
  return { isPreSprint, daysElapsed, ageLevel, dailyBaseQuota, xpDebt, overloadScale };
}

function getRankInfo(level, blackBeltDone) {
  if (level >= 18.0) return { letter: "S", short: "S-Rank Monarch", title: "S-Rank Monarch // Gold-Trim Black Belt", physique: "Peak S-Rank Warrior", belt: "Master Gold-Trim Black Belt" };
  if (level >= 17.95) return { letter: "A", short: "A-Rank Elite", title: "A-Rank Elite // 4th Dan Black Belt", physique: "Apex Athlete", belt: "Black Belt (4 Stripes)" };
  if (level >= 17.85) return { letter: "B", short: "B-Rank Commander", title: "B-Rank Commander // 3rd Dan Black Belt", physique: "Heavy Conditioning", belt: "Black Belt (3 Stripes)" };
  if (level >= 17.75) return { letter: "C", short: "C-Rank Vanguard", title: "C-Rank Vanguard // 2nd Dan Black Belt", physique: "Muscular Striker", belt: "Black Belt (2 Stripes)" };
  if (level >= 17.65) return { letter: "D", short: "D-Rank Striker", title: "D-Rank Striker // 1st Dan Black Belt", physique: "Athletic Build", belt: "Black Belt (1 Stripe)" };
  if (level >= 17.56 || blackBeltDone) return { letter: "E", short: "E-Rank Awakened", title: "E-Rank Awakened // Black Belt", physique: "Conditioned Fighter", belt: "Black Belt" };
  return { letter: "F", short: "F-Rank Trainee", title: "F-Rank Trainee // Senior Brown Belt", physique: "Lean Martial Artist", belt: "Senior Brown Belt" };
}

function resolveRegion() {
  if (state.active_region && state.active_region !== "auto") return state.active_region;
  const m = new Date(selectedDate + "T00:00:00").getMonth() + 1;
  if (m === 12 || m === 1) return "dojo";
  if (m === 2 || m === 3) return "gravity";
  if (m === 4 || m === 5) return "stark";
  return "monarch";
}

function getScaledTarget(q, scale) {
  if (!q.scalable) return q.base_target;
  const raw = q.base_target * scale;
  return Math.round(raw / q.step) * q.step;
}

function getDayLog(dStr) {
  if (!state.daily_logs[dStr]) {
    state.daily_logs[dStr] = { progress: {}, screen_mins: null, screen_logged: false, locked: false, today_xp: 0, lock_gold_delta: 0 };
  }
  return state.daily_logs[dStr];
}

function computeCompletion(dStr, scale) {
  const log = getDayLog(dStr);
  if (!state.quests.length) return 0;
  let sum = 0;
  state.quests.forEach(q => {
    const tgt = getScaledTarget(q, scale);
    const val = log.progress[q.id] || 0;
    sum += Math.min(1.25, val / tgt);
  });
  return Math.round((sum / state.quests.length) * 100);
}

function renderAll() {
  const { isPreSprint, daysElapsed, ageLevel, dailyBaseQuota, xpDebt, overloadScale } = getAgeAndQuota();
  const bbMilestone = (state.milestones || []).find(m => m.id === "m1");
  const blackBeltDone = bbMilestone ? bbMilestone.done : false;
  const rank = getRankInfo(ageLevel, blackBeltDone);
  const region = resolveRegion();
  const future = isFutureDate(selectedDate);
  const log = getDayLog(selectedDate);

  document.body.className = "region-" + region;
  document.getElementById("regionSelect").value = state.active_region || "auto";
  document.getElementById("dateLabel").textContent = isPreSprint
    ? `${selectedDate} (Warmup)`
    : `${selectedDate} (Day ${daysElapsed + 1})`;
  document.getElementById("nextDayBtn").disabled = selectedDate >= TODAY_STR;

  document.getElementById("hudRank").textContent = `LV ${ageLevel.toFixed(2)} // ${rank.title}`;
  document.getElementById("hudAgeMeta").textContent = isPreSprint
    ? `Pre-Sprint Warmup (Official 6-Month Arc Starts Dec 25) | Total XP: ${state.earned_xp}`
    : `Total XP: ${state.earned_xp} | Daily Quota: ${dailyBaseQuota} XP` + (xpDebt > 0 ? ` | XP DEBT: ${xpDebt} XP` : " | On Schedule");

  const pct = computeCompletion(selectedDate, overloadScale);
  const quotaPill = document.getElementById("pillQuota");
  quotaPill.textContent = `XP: ${log.today_xp || 0} / ${dailyBaseQuota + xpDebt}`;
  quotaPill.className = "badge badge-xp" + (xpDebt > 0 ? " badge-debt" : "");

  const goldPill = document.getElementById("pillGold");
  goldPill.textContent = `${state.gold} G`;
  goldPill.className = "badge badge-gold" + (state.gold < 0 ? " badge-debt" : "");
  document.getElementById("pillCompletion").textContent = `Done: ${pct}%`;

  document.getElementById("crestOrb").textContent = rank.letter;
  document.getElementById("crestRankName").textContent = rank.short;
  document.getElementById("crestSub").textContent = region.toUpperCase() + " SECTOR";

  const eq = state.equipped || {};
  const outfit = (state.armory || []).find(g => g.id === eq.outfitId);
  const weapon = (state.armory || []).find(g => g.id === eq.weaponId);
  const acc = (state.armory || []).find(g => g.id === eq.accId);
  document.getElementById("eqOutfitName").textContent = outfit ? outfit.name : "Classic White Gi";
  document.getElementById("eqWeaponName").textContent = weapon ? weapon.name : "Unarmed";
  document.getElementById("eqAccName").textContent = acc ? acc.name : "None";

  document.getElementById("statPhysique").textContent = rank.physique;
  document.getElementById("statBelt").textContent = rank.belt;
  document.getElementById("statScale").textContent = `${overloadScale.toFixed(2)}x Intensity`;
  document.getElementById("statVault").textContent = `${(state.archive_vault || []).length} Days`;

  const lockBanner = document.getElementById("dayLockBanner");
  const lockText = document.getElementById("dayLockBannerText");
  const unlockBtn = document.getElementById("unlockDayBtn");
  if (future) {
    lockBanner.style.display = "block";
    lockBanner.style.borderColor = "var(--red)";
    lockText.style.color = "var(--red)";
    lockText.textContent = `FUTURE DATE (${selectedDate}) IS LOCKED — Complete today first!`;
    unlockBtn.style.display = "none";
  } else if (log.locked) {
    lockBanner.style.display = "block";
    lockBanner.style.borderColor = "var(--gold)";
    lockText.style.color = "var(--gold)";
    lockText.textContent = `RECORDED DAY (${selectedDate}) — Locked in Archive.`;
    unlockBtn.style.display = "inline-block";
  } else {
    lockBanner.style.display = "none";
  }

  const scrInput = document.getElementById("screenTimeInput");
  const scrMsg = document.getElementById("screenStatusMsg");
  const saveScrBtn = document.getElementById("saveScreenBtn");
  const finBtn = document.getElementById("finalizeDayBtn");
  const cap = state.screen_time_limit_mins || 90;
  const readOnly = future || log.locked;

  scrInput.disabled = readOnly;
  saveScrBtn.disabled = readOnly;
  finBtn.disabled = readOnly;
  finBtn.textContent = log.locked ? "Day Locked" : future ? "Future Locked" : "Finish & Lock Day";

  if (log.screen_logged && log.screen_mins !== null) {
    scrInput.value = log.screen_mins;
    scrMsg.innerHTML = log.screen_mins <= cap
      ? `<span style="color:var(--green); font-weight:800;">Logged: ${log.screen_mins} mins (Under ${cap}m cap — Clean Discipline!)</span>`
      : `<span style="color:var(--red); font-weight:800;">Logged: ${log.screen_mins} mins (Over ${cap}m cap — Penalty Triggered!)</span>`;
  } else {
    scrInput.value = "";
    scrMsg.textContent = `Stay under your ${cap}-min distraction screen cap for +50 G. Going over triggers a punishment!`;
  }

  const pBar = document.getElementById("penaltyBar");
  if (state.active_penalties && state.active_penalties.length > 0) {
    pBar.style.display = "flex";
    document.getElementById("penaltyMsg").textContent =
      `ACTIVE PENALTY (${state.active_penalties.length}): ${state.active_penalties[0]}`;
  } else {
    pBar.style.display = "none";
  }

  renderQuests(log, overloadScale, readOnly);
  renderCalendar(overloadScale);
  renderArmory();
  renderMilestonesAndShop(xpDebt);
  renderStatusAndSettings();
}

function renderQuests(log, scale, readOnly) {
  const grid = document.getElementById("questGrid");
  grid.innerHTML = "";
  state.quests.forEach(q => {
    const tgt = getScaledTarget(q, scale);
    const val = log.progress[q.id] || 0;
    const isOver = val > tgt;
    const pct = Math.min(100, Math.round((val / tgt) * 100));
    const card = document.createElement("div");
    card.className = "q-item" + (isOver ? " overdrive" : "");

    let ctrl = "";
    if (q.type === "blocks") {
      const maxVal = q.overdrive_max ? Math.max(tgt, q.overdrive_max) : tgt * 1.5;
      const steps = Math.round(maxVal / q.step);
      let btns = "";
      for (let i = 1; i <= steps; i++) {
        const mark = Number((i * q.step).toFixed(2));
        const isBonus = mark > tgt;
        const clickAttr = readOnly ? "" : `onclick="setQuestVal('${q.id}', ${val >= mark ? mark - q.step : mark})"`;
        btns += `<div class="blk ${isBonus ? "bonus" : ""} ${val >= mark ? "on" : ""}" style="${readOnly ? "opacity:0.5;cursor:not-allowed;" : ""}" ${clickAttr}>${mark}${q.unit}${isBonus ? "+" : ""}</div>`;
      }
      ctrl = `<div class="blocks">${btns}</div>`;
    } else if (q.type === "counter") {
      ctrl = `<div style="display:flex; gap:8px; align-items:center; margin-top:10px;">
        <button class="btn" ${readOnly ? "disabled" : ""} onclick="stepQuest('${q.id}', -${q.step})">-${q.step}</button>
        <strong style="flex:1; text-align:center; font-size:0.95rem; color:${isOver ? "var(--gold)" : "#fff"};">
          ${val} / ${tgt} ${q.unit} ${isOver ? "(OVERDRIVE!)" : ""}
        </strong>
        <button class="btn ${val >= tgt ? "btn-gold" : "btn-green"}" ${readOnly ? "disabled" : ""} onclick="stepQuest('${q.id}', ${q.step})">+${q.step} ${q.unit}</button>
      </div>`;
    } else {
      ctrl = `<div style="margin-top:10px;">
        <button class="btn ${val >= tgt ? "btn-green" : "btn-cyan"}" ${readOnly ? "disabled" : ""} style="width:100%;" onclick="setQuestVal('${q.id}', ${val >= tgt ? 0 : tgt})">
          ${val >= tgt ? "COMPLETED (+XP)" : "COMPLETE MISSION"}
        </button>
      </div>`;
    }

    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="cat-pill tag-${q.category}">${q.category} ${isOver ? "// OVERDRIVE" : ""}</span>
        <span style="font-size:0.78rem; color:var(--gold); font-weight:800;">+${q.xp} XP / +${q.gold} G</span>
      </div>
      <div style="font-weight:900; margin-top:8px; font-size:0.96rem;">${q.title}</div>
      <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
      ${ctrl}`;
    grid.appendChild(card);
  });
}

function setQuestVal(qid, newVal) {
  const log = getDayLog(selectedDate);
  if (isFutureDate(selectedDate) || log.locked) return;
  const { overloadScale } = getAgeAndQuota();
  const q = state.quests.find(x => x.id === qid);
  const tgt = getScaledTarget(q, overloadScale);
  const maxAllowed = q.type === "check" ? tgt : Math.max(tgt * 2.5, q.overdrive_max || tgt * 2.5);
  const clamped = Math.max(0, Math.min(maxAllowed, Number(newVal.toFixed(2))));
  const oldSteps = Math.round((log.progress[qid] || 0) / q.step);
  const newSteps = Math.round(clamped / q.step);
  const diff = newSteps - oldSteps;

  log.progress[qid] = clamped;
  state.earned_xp = Math.max(0, (state.earned_xp || 0) + diff * q.xp);
  log.today_xp = Math.max(0, (log.today_xp || 0) + diff * q.xp);
  state.gold += diff * q.gold;
  renderAll();
  persistState();
}
function stepQuest(qid, delta) { const log = getDayLog(selectedDate); setQuestVal(qid, (log.progress[qid] || 0) + delta); }

function logScreenTime() {
  const log = getDayLog(selectedDate);
  if (isFutureDate(selectedDate) || log.locked) return;
  const raw = document.getElementById("screenTimeInput").value.trim();
  const mins = Number(raw);
  if (raw === "" || isNaN(mins) || mins < 0) return alert("Enter valid screen time minutes.");
  const cap = state.screen_time_limit_mins || 90;

  if (log.screen_logged && log.screen_mins !== null) {
    if (log.screen_mins <= cap) {
      state.gold -= 50; state.earned_xp = Math.max(0, state.earned_xp - 25); log.today_xp = Math.max(0, (log.today_xp || 0) - 25);
    } else { state.gold += 75; }
  }
  log.screen_mins = mins; log.screen_logged = true;
  if (mins <= cap) { state.gold += 50; state.earned_xp += 25; log.today_xp = (log.today_xp || 0) + 25; }
  else {
    state.gold -= 75;
    state.active_penalties.push(state.penalty_pool[Math.floor(Math.random() * state.penalty_pool.length)]);
  }
  renderAll(); persistState();
}

function finalizeDay() {
  const log = getDayLog(selectedDate);
  if (isFutureDate(selectedDate) || log.locked) return;
  const { dailyBaseQuota, overloadScale } = getAgeAndQuota();
  const pct = computeCompletion(selectedDate, overloadScale);
  const gained = log.today_xp || 0;
  if (pct < 70 || gained < dailyBaseQuota) {
    const p = state.penalty_pool[Math.floor(Math.random() * state.penalty_pool.length)];
    state.active_penalties.push(p); state.gold -= 60; log.lock_gold_delta = -60;
    alert(`DAILY QUOTA MISSED (${pct}%)!\nPenalty Added:\n${p}`);
  } else {
    state.gold += 80; log.lock_gold_delta = 80;
    alert(`VICTORY DAY LOCKED (${pct}%)! +80 Bonus Gold & Archived.`);
  }
  log.locked = true;
  state.archive_vault = (state.archive_vault || []).filter(v => v.date !== selectedDate);
  state.archive_vault.push({ date: selectedDate, completion_pct: pct, xp_gained: gained, total_xp: state.earned_xp, screen_mins: log.screen_mins });
  renderAll(); persistState();
}

function unlockDay() {
  const log = getDayLog(selectedDate);
  if (isFutureDate(selectedDate) || !log.locked) return;
  if (!confirm(`Unlock ${selectedDate} so you can edit or reset it?`)) return;
  state.gold -= (log.lock_gold_delta || 0); log.lock_gold_delta = 0; log.locked = false;
  state.archive_vault = (state.archive_vault || []).filter(v => v.date !== selectedDate);
  renderAll(); persistState();
}
function servePenalty() {
  if (!state.active_penalties.length) return;
  alert("Punishment Served: " + state.active_penalties.shift());
  renderAll(); persistState();
}

function addCalendarDeadline() {
  const titleEl = document.getElementById("calEventTitle");
  const dateEl = document.getElementById("calEventDate");
  const typeEl = document.getElementById("calEventType");
  const title = titleEl.value.trim();
  const date = dateEl.value;
  const kind = typeEl.value;
  if (!title || !date) return alert("Enter both a title and a target date!");
  if (!state.milestones) state.milestones = [];
  state.milestones.push({
    id: (kind === "boss" ? "m_" : "dl_") + Date.now(),
    title, date, kind,
    reward: kind === "boss" ? "+1000 XP & +500 Gold" : "+300 XP & +150 Gold",
    done: false
  });
  titleEl.value = "";
  renderAll(); persistState();
}

function renderCalendar(scale) {
  const grid = document.getElementById("calendarGrid");
  const titleEl = document.getElementById("calMonthTitle");
  const listEl = document.getElementById("calDeadlinesList");
  if (!grid || !titleEl) return;

  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  titleEl.textContent = `${monthNames[calMonth]} ${calYear}`;
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  let html = days.map(d => `<div class="cal-head">${d}</div>`).join("");

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
  for (let b = 0; b < firstDay; b++) html += `<div></div>`;

  for (let d = 1; d <= totalDays; d++) {
    const mStr = String(calMonth + 1).padStart(2, "0");
    const dStr = String(d).padStart(2, "0");
    const fullDate = `${calYear}-${mStr}-${dStr}`;
    const future = isFutureDate(fullDate);
    const log = state.daily_logs[fullDate];
    const pct = log ? computeCompletion(fullDate, scale) : 0;
    const events = (state.milestones || []).filter(m => m.date === fullDate);

    let cls = "cal-cell";
    if (fullDate === selectedDate) cls += " selected";
    if (future) cls += " future";
    else if (log && log.locked) {
      if (pct >= 100) cls += " over";
      else if (pct >= 70) cls += " win";
      else cls += " miss";
    } else if (pct >= 100) cls += " over";
    else if (pct >= 70) cls += " win";

    const evBadges = events.map(ev => {
      const isBoss = ev.kind === "boss" || !ev.kind;
      const color = ev.done ? "var(--green)" : isBoss ? "var(--gold)" : "var(--pink)";
      const icon = ev.done ? "✔" : isBoss ? "★" : "⏰";
      return `<div style="font-size:0.68rem; font-weight:800; color:${color}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" title="${ev.title}">${icon} ${ev.title}</div>`;
    }).join("");

    let statusBadge = future ? "🔒" : (log && log.locked ? `✔ ${pct}%` : (pct > 0 ? `${pct}%` : ""));
    html += `<div class="${cls}" onclick="pickCalendarDate('${fullDate}')">
      <div style="display:flex; justify-content:space-between; font-weight:900; font-size:0.86rem;">
        <span>${d}</span>
        <span style="font-size:0.72rem; color:var(--cyan);">${statusBadge}</span>
      </div>
      <div>${evBadges}</div>
    </div>`;
  }
  grid.innerHTML = html;

  if (listEl) {
    const sorted = [...(state.milestones || [])].sort((a, b) => a.date.localeCompare(b.date));
    listEl.innerHTML = sorted.length
      ? sorted.map(m => {
          const idx = state.milestones.indexOf(m);
          const isBoss = m.kind === "boss" || !m.kind;
          return `<div class="q-item" style="border-color:${m.done ? "var(--green)" : isBoss ? "var(--gold)" : "var(--pink)"};">
            <div style="display:flex; justify-content:space-between; gap:6px;">
              <strong>${isBoss ? "★" : "⏰"} ${m.title}</strong>
              <span style="color:var(--cyan); font-size:0.8rem; font-weight:800;">${m.date}</span>
            </div>
            <div style="font-size:0.8rem; color:var(--gold); margin:6px 0;">${m.reward}</div>
            <div style="display:flex; gap:6px;">
              <button class="btn ${m.done ? "btn-green" : "btn-cyan"}" onclick="toggleMilestone(${idx})">${m.done ? "COMPLETED" : "Mark Done"}</button>
              <button class="btn btn-red" onclick="deleteMilestone(${idx})">Delete</button>
            </div>
          </div>`;
        }).join("")
      : `<div style="color:var(--muted); font-size:0.85rem;">No milestones or deadline tasks pinned yet.</div>`;
  }
}

function pickCalendarDate(dStr) {
  const dateInput = document.getElementById("calEventDate");
  if (dateInput) dateInput.value = dStr;
  if (isFutureDate(dStr)) {
    const titleInput = document.getElementById("calEventTitle");
    if (titleInput) titleInput.focus();
    return;
  }
  selectedDate = dStr;
  const qBtn = document.querySelector(".tab-btn");
  if (qBtn) openTab("quests", qBtn);
  renderAll();
}
function shiftCalMonth(delta) {
  calMonth += delta;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar(getAgeAndQuota().overloadScale);
}
function resetCalMonth() {
  calYear = Number(TODAY_STR.slice(0, 4));
  calMonth = Number(TODAY_STR.slice(5, 7)) - 1;
  renderCalendar(getAgeAndQuota().overloadScale);
}
function renderArmory() {
  const grid = document.getElementById("armoryGrid");
  if (!grid) return;
  const eq = state.equipped || {};
  grid.innerHTML = (state.armory || []).map((g, idx) => {
    const isEquipped = eq.outfitId === g.id || eq.weaponId === g.id || eq.accId === g.id;
    let actionBtn = "";
    if (!g.owned) {
      actionBtn = `<button class="btn btn-gold" ${state.gold < g.cost ? "disabled" : ""} onclick="buyGear(${idx})">Buy (${g.cost} G)</button>`;
    } else if (isEquipped) {
      actionBtn = `<button class="btn btn-green" onclick="unequipGear('${g.slot}')">Equipped (Unequip)</button>`;
    } else {
      actionBtn = `<button class="btn btn-cyan" onclick="equipGear('${g.id}', '${g.slot}')">Equip</button>`;
    }
    return `<div class="q-item" style="border-color:${isEquipped ? "var(--green)" : "var(--border)"};">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="cat-pill" style="background:${g.color}; color:#090d16;">${g.slot.toUpperCase()}</span>
        <span style="font-size:0.78rem; color:var(--gold); font-weight:800;">${g.irl ? "IRL REAL GEAR" : g.owned ? "OWNED" : g.cost + " G"}</span>
      </div>
      <div style="font-weight:900; margin:8px 0;">${g.name}</div>
      <div style="display:flex; gap:6px;">${actionBtn}</div>
    </div>`;
  }).join("");
}

function buyGear(idx) { const g = state.armory[idx]; if (!g || g.owned || state.gold < g.cost) return; state.gold -= g.cost; g.owned = true; equipGear(g.id, g.slot); }
function equipGear(id, slot) {
  if (!state.equipped) state.equipped = {};
  if (slot === "outfit") state.equipped.outfitId = id;
  else if (slot === "weapon") state.equipped.weaponId = id;
  else state.equipped.accId = id;
  renderAll(); persistState();
}
function unequipGear(slot) {
  if (!state.equipped) return;
  if (slot === "outfit") state.equipped.outfitId = "gear_gi_white";
  else if (slot === "weapon") state.equipped.weaponId = null;
  else state.equipped.accId = null;
  renderAll(); persistState();
}
function addRealLifeGear() {
  const name = document.getElementById("irlItemName").value.trim();
  const slot = document.getElementById("irlItemSlot").value;
  const color = document.getElementById("irlItemColor").value;
  if (!name) return alert("Enter item name!");
  const id = "irl_" + Date.now();
  state.armory.push({ id, name, slot, color, cost: 0, owned: true, irl: true });
  document.getElementById("irlItemName").value = "";
  equipGear(id, slot);
}

function renderMilestonesAndShop(xpDebt) {
  const { overloadScale } = getAgeAndQuota();
  const pct = computeCompletion(selectedDate, overloadScale);
  const cGrid = document.getElementById("chestsGrid");
  const chests = [
    { key: "daily", name: "Daily Loot Chest (85%+ Today)", ok: pct >= 85 && !state.active_penalties.length, reward: "+100 G", g: 100, token: selectedDate },
    { key: "weekly", name: "Weekly Guild Chest (5+ Wins)", ok: Object.values(state.daily_logs).filter(l => l.locked).length >= 5, reward: "+300 G + Treat", g: 300, token: "W_" + Math.floor(Object.keys(state.daily_logs).length / 7) },
    { key: "monthly", name: "Monthly Relic Chest (22+ Wins)", ok: Object.values(state.daily_logs).filter(l => l.locked).length >= 22, reward: "+800 G + Gear", g: 800, token: "M_" + selectedDate.slice(0, 7) }
  ];
  cGrid.innerHTML = chests.map(c => {
    const claimed = (state.chest_claims[c.key] || []).includes(c.token);
    return `<div class="q-item"><strong>${c.name}</strong><div style="font-size:0.84rem; color:var(--gold); margin:6px 0; font-weight:800;">${c.reward}</div>
      <button class="btn ${claimed ? "" : c.ok ? "btn-green" : ""}" ${claimed || !c.ok ? "disabled" : ""} onclick="claimChest('${c.key}','${c.token}',${c.g})">
        ${claimed ? "Claimed" : c.ok ? "Open Chest" : "Locked"}
      </button></div>`;
  }).join("");

  const mGrid = document.getElementById("milestonesGrid");
  mGrid.innerHTML = (state.milestones || []).map((m, idx) => `
    <div class="q-item">
      <div style="display:flex; justify-content:space-between; gap:6px;"><strong>${m.title}</strong><span style="color:var(--cyan); font-size:0.8rem; font-weight:800;">${m.date}</span></div>
      <div style="font-size:0.82rem; color:var(--gold); margin:8px 0;">Reward: ${m.reward}</div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn ${m.done ? "btn-green" : "btn-cyan"}" onclick="toggleMilestone(${idx})">${m.done ? "COMPLETED" : "Complete Boss"}</button>
        <button class="btn" onclick="editMilestone(${idx})">Edit</button>
        <button class="btn btn-red" onclick="deleteMilestone(${idx})">X</button>
      </div>
    </div>`).join("");

  const locked = state.gold < 0 || xpDebt > 0 || (state.active_penalties && state.active_penalties.length > 0);
  document.getElementById("shopGrid").innerHTML = (state.shop_rewards || []).map((r, idx) => `
    <div class="q-item">
      <strong>${r.title}</strong><div style="font-size:0.82rem; color:var(--gold); margin:6px 0; font-weight:800;">${r.cost} G (${r.tier})</div>
      <div style="display:flex; gap:6px;">
        <button class="btn btn-cyan" ${locked || state.gold < r.cost ? "disabled" : ""} onclick="buyReward(${idx})">
          ${locked ? "Locked (Debt/Penalty)" : "Redeem"}
        </button>
        <button class="btn btn-red" onclick="deleteReward(${idx})">X</button>
      </div>
    </div>`).join("");
}

function claimChest(k, tok, g) { state.chest_claims[k].push(tok); state.gold += g; renderAll(); persistState(); }
function toggleMilestone(i) {
  const m = state.milestones[i]; m.done = !m.done;
  const isBoss = m.kind === "boss" || !m.kind;
  if (m.done) {
    state.earned_xp += isBoss ? 1000 : 300;
    state.gold += isBoss ? 500 : 150;
    alert(isBoss ? "BOSS MILESTONE CLEARED! +1000 XP & +500 Gold!" : "DEADLINE COMPLETED! +300 XP & +150 Gold!");
  }
  renderAll(); persistState();
}
function editMilestone(i) {
  const m = state.milestones[i];
  const t = prompt("Title:", m.title); if (!t) return;
  const d = prompt("Target Date (YYYY-MM-DD):", m.date) || m.date;
  const r = prompt("Reward:", m.reward) || m.reward;
  state.milestones[i] = { ...m, title: t, date: d, reward: r }; renderAll(); persistState();
}
function deleteMilestone(i) { state.milestones.splice(i, 1); renderAll(); persistState(); }
function addMilestonePrompt() {
  const title = prompt("New Milestone Title:"); if (!title) return;
  const date = prompt("Target Date (YYYY-MM-DD):", "2027-06-25") || "2027-06-25";
  const reward = prompt("Unlocked Reward:", "+500 Gold & Treat") || "+500 Gold";
  state.milestones.push({ id: "m_" + Date.now(), title, date, kind: "boss", reward, done: false }); renderAll(); persistState();
}
function buyReward(i) { const r = state.shop_rewards[i]; if (state.gold < r.cost) return; state.gold -= r.cost; alert("REWARD UNLOCKED: " + r.title); renderAll(); persistState(); }
function addRewardPrompt() {
  const title = prompt("Custom Reward Name:"); if (!title) return;
  const cost = parseInt(prompt("Gold Cost:", "150"), 10) || 150;
  state.shop_rewards.push({ id: "r_" + Date.now(), title, cost, tier: "Custom" }); renderAll(); persistState();
}
function deleteReward(i) { state.shop_rewards.splice(i, 1); renderAll(); persistState(); }
function renderRadarHexagon(overloadScale) {
  const svg = document.getElementById("radarSvg");
  if (!svg) return;
  const log = getDayLog(selectedDate);
  const catPct = (cat) => {
    const qs = state.quests.filter(q => q.category === cat);
    if (!qs.length) return 0.35;
    let s = 0;
    qs.forEach(q => { const tgt = getScaledTarget(q, overloadScale); s += Math.min(1, (log.progress[q.id] || 0) / tgt); });
    return Math.max(0.18, s / qs.length);
  };
  const mind = catPct("Mind"), body = catPct("Body"), disc = catPct("Discipline"), skill = catPct("Skill");
  const cap = state.screen_time_limit_mins || 90;
  const spirit = log.screen_logged ? (log.screen_mins <= cap ? 1.0 : 0.25) : 0.5;
  const vitality = Math.min(1, ((mind + body + disc + skill) / 4) * 1.15);
  const axes = [
    { label: "MIND", val: mind },
    { label: "BODY", val: body },
    { label: "DISCIPLINE", val: disc },
    { label: "SKILL", val: skill },
    { label: "SPIRIT", val: spirit },
    { label: "VITALITY", val: vitality }
  ];

  const cx = 180, cy = 160, maxR = 105;
  let web = "", spokes = "", labels = "", polyPts = [], dots = "";
  [0.25, 0.5, 0.75, 1.0].forEach(ring => {
    const pts = axes.map((_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return `${cx + Math.cos(a) * maxR * ring},${cy + Math.sin(a) * maxR * ring}`;
    }).join(" ");
    web += `<polygon points="${pts}" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="1.2" />`;
  });
  axes.forEach((ax, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    spokes += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * maxR}" y2="${cy + Math.sin(a) * maxR}" stroke="rgba(56,189,248,0.25)" />`;
    labels += `<text x="${cx + Math.cos(a) * (maxR + 28)}" y="${cy + Math.sin(a) * (maxR + 22)}" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${ax.label}</text>`;
    const vx = cx + Math.cos(a) * maxR * ax.val, vy = cy + Math.sin(a) * maxR * ax.val;
    polyPts.push(`${vx},${vy}`);
    dots += `<circle cx="${vx}" cy="${vy}" r="4.5" fill="#fbbf24" />`;
  });
  svg.innerHTML = web + spokes + `<polygon points="${polyPts.join(" ")}" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="2.5" />` + dots + labels;
  document.getElementById("attributeBars").innerHTML = axes.map(ax =>
    `<div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid rgba(255,255,255,0.08);"><strong>${ax.label}</strong><span style="color:var(--cyan); font-weight:800;">${Math.round(ax.val * 100)}%</span></div>`
  ).join("");
}

function renderStatusAndSettings() {
  const { overloadScale } = getAgeAndQuota();
  renderRadarHexagon(overloadScale);

  const svg = document.getElementById("consistencySvg");
  let pts = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(selectedDate + "T00:00:00"); d.setDate(d.getDate() - i);
    const pct = Math.min(100, computeCompletion(d.toISOString().slice(0, 10), overloadScale));
    pts.push(`${30 + ((29 - i) / 29) * 540},${215 - (pct / 100) * 170}`);
  }
  svg.innerHTML = `<polyline fill="none" stroke="#38bdf8" stroke-width="3.5" points="${pts.join(" ")}" />` + pts.map(p => `<circle cx="${p.split(",")[0]}" cy="${p.split(",")[1]}" r="4" fill="#fbbf24" />`).join("");
  document.getElementById("manageQuestsList").innerHTML = state.quests.map((q, i) =>
    `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #1e293b;"><span>${q.title} (${q.base_target} ${q.unit})</span><button class="btn btn-red" onclick="deleteQuest(${i})">Remove</button></div>`
  ).join("");
  document.getElementById("gistIdInput").value = state.gist_id || "";
  document.getElementById("githubTokenInput").value = state.github_token || "";
  document.getElementById("screenCapInput").value = state.screen_time_limit_mins || 90;
  document.getElementById("overloadInput").value = state.overload_rate_pct || 5;
}

function addQuest() {
  const title = document.getElementById("newQTitle").value.trim();
  const category = document.getElementById("newQCat").value;
  const type = document.getElementById("newQType").value;
  const base_target = parseFloat(document.getElementById("newQTarget").value) || 1;
  const step = parseFloat(document.getElementById("newQStep").value) || 1;
  const unit = document.getElementById("newQUnit").value.trim() || "done";
  if (!title) return;
  state.quests.push({ id: "q_" + Date.now(), title, category, type, base_target, step, unit, xp: 25, gold: 15, scalable: type === "counter", overdrive_max: base_target * 2 });
  renderAll(); persistState();
}
function deleteQuest(i) { state.quests.splice(i, 1); renderAll(); persistState(); }
function setWaterMeasure(ml) { const w = state.quests.find(q => q.id === "q_water"); if (w) { w.step = ml; renderAll(); persistState(); } }
function saveSyncSettings() {
  state.gist_id = document.getElementById("gistIdInput").value.trim();
  state.github_token = document.getElementById("githubTokenInput").value.trim();
  state.screen_time_limit_mins = parseInt(document.getElementById("screenCapInput").value, 10) || 90;
  state.overload_rate_pct = parseFloat(document.getElementById("overloadInput").value) || 5;
  persistState(); alert("Settings Saved & Synced!");
}
async function manualSync() {
  try {
    const res = await fetch("/api/pull"); const d = await res.json();
    state = d.state; document.getElementById("hudSync").textContent = "Sync: " + d.sync_status; renderAll();
  } catch (e) {
    const ok = await pullFromGistDirect();
    document.getElementById("hudSync").textContent = ok ? "Sync: Cloud Gist Pulled" : "Sync: Enter Gist ID & Token";
    renderAll();
  }
}
function changeRegion(val) { state.active_region = val; renderAll(); persistState(); }
function openTab(name, btn) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("tab-" + name).classList.add("active");
  btn.classList.add("active");
}
function shiftDate(delta) {
  const d = new Date(selectedDate + "T00:00:00"); d.setDate(d.getDate() + delta);
  const nextStr = d.toISOString().slice(0, 10);
  if (nextStr > TODAY_STR) return;
  selectedDate = nextStr; renderAll();
}
function goToday() { selectedDate = TODAY_STR; renderAll(); }

function openJournalModal() {
  const j = state.journals[selectedDate] || {};
  document.getElementById("jWin").value = j.win || "";
  document.getElementById("jLeak").value = j.leak || "";
  document.getElementById("jNext").value = j.next || "";
  document.getElementById("journalModal").style.display = "flex";
  saveJournalAndRenderCard();
}
function closeJournalModal() { document.getElementById("journalModal").style.display = "none"; }
function saveJournalAndRenderCard() {
  const win = document.getElementById("jWin").value.trim(), leak = document.getElementById("jLeak").value.trim(), next = document.getElementById("jNext").value.trim();
  state.journals[selectedDate] = { win, leak, next }; persistState();
  const { isPreSprint, daysElapsed, ageLevel, overloadScale } = getAgeAndQuota();
  const pct = computeCompletion(selectedDate, overloadScale);
  const rank = getRankInfo(ageLevel, false);
  const cv = document.getElementById("storyCanvas"), ctx = cv.getContext("2d");
  ctx.fillStyle = "#0b1026"; ctx.fillRect(0, 0, 540, 960);
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 4; ctx.strokeRect(24, 24, 492, 912);
  ctx.fillStyle = "#38bdf8"; ctx.font = "bold 24px Segoe UI"; ctx.fillText("@UNDEAD_MONKEY // SYSTEM LOG", 44, 80);
  ctx.fillStyle = "#fbbf24"; ctx.font = "bold 20px Segoe UI"; ctx.fillText(`${isPreSprint ? "WARMUP" : "DAY " + (daysElapsed + 1)} | AGE LEVEL ${ageLevel.toFixed(2)}`, 44, 122);
  ctx.fillStyle = "#f8fafc"; ctx.font = "17px Segoe UI"; ctx.fillText(rank.title, 44, 156);
  ctx.fillStyle = "#34d399"; ctx.font = "bold 34px Segoe UI"; ctx.fillText(`COMPLETION: ${pct}%`, 44, 224);
  ctx.fillStyle = "#cbd5e1"; ctx.font = "17px Segoe UI"; ctx.fillText(`Total XP: ${state.earned_xp} | Gold: ${state.gold} G`, 44, 260);
  ctx.fillStyle = "#38bdf8"; ctx.font = "bold 17px Segoe UI"; ctx.fillText("BIGGEST WIN:", 44, 330);
  ctx.fillStyle = "#f8fafc"; ctx.fillText((win || "Focused training completed.").slice(0, 44), 44, 358);
  ctx.fillStyle = "#fb7185"; ctx.font = "bold 17px Segoe UI"; ctx.fillText("FOCUS LEAK:", 44, 418);
  ctx.fillStyle = "#f8fafc"; ctx.fillText((leak || "Zero distractions.").slice(0, 44), 44, 446);
  ctx.fillStyle = "#fbbf24"; ctx.font = "bold 17px Segoe UI"; ctx.fillText("TOMORROW #1 MISSION:", 44, 506);
  ctx.fillStyle = "#f8fafc"; ctx.fillText((next || "6 Hrs Focus + Training + Run").slice(0, 44), 44, 534);
}
function downloadStoryCard() { const a = document.createElement("a"); a.download = `undead_monkey_${selectedDate}.png`; a.href = document.getElementById("storyCanvas").toDataURL("image/png"); a.click(); }
function downloadBackup() { const a = document.createElement("a"); a.download = `sprint18_backup_${selectedDate}.json`; a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2)); a.click(); }
window.addEventListener("DOMContentLoaded", initApp);