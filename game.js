// Iron & Pines — Slovenia Asymmetric Wargame Prototype v0.8
const MAX_SABOTAGE_MARKERS = 6;

const TOWNS_CONFIG = {
  jesenice:    { id: 'jesenice',    name: 'Jesenice',        role: 'Austria Entry',    isSupplySource: true,  isBorderAnchor: true,  x: 268, y: 224 },
  maribor:     { id: 'maribor',     name: 'Maribor',         role: 'Austria Entry',    isSupplySource: true,  isBorderAnchor: true,  x: 824, y: 152 },
  gorica:      { id: 'gorica',      name: 'Tolmin / Gorica', role: 'Soča Valley',      isSupplySource: false, isBorderAnchor: false, x: 108, y: 344 },
  ljubljana:   { id: 'ljubljana',   name: 'Ljubljana',       role: 'Capital Hub',      isSupplySource: false, isBorderAnchor: false, x: 452, y: 336 },
  celje:       { id: 'celje',       name: 'Celje',           role: 'Savinja Hub',      isSupplySource: false, isBorderAnchor: false, x: 744, y: 260 },
  zidani_most: { id: 'zidani_most', name: 'Zidani Most',     role: 'Balkans Junction', isSupplySource: false, isBorderAnchor: true,  x: 728, y: 378 },
  postojna:    { id: 'postojna',    name: 'Postojna',        role: 'Adriatic Exit',    isSupplySource: false, isBorderAnchor: true,  x: 258, y: 562 },
  novo_mesto:  { id: 'novo_mesto',  name: 'Novo Mesto',      role: 'Dolenjska',        isSupplySource: false, isBorderAnchor: false, x: 602, y: 472 },
};

const RAILS_CONFIG = [
  { id: 'r_jes_lju', a: 'jesenice',  b: 'ljubljana',   label: 'Jesenice–Ljubljana' },
  { id: 'r_jes_gor', a: 'jesenice',  b: 'gorica',      label: 'Jesenice–Tolmin' },
  { id: 'r_gor_pos', a: 'gorica',    b: 'postojna',    label: 'Tolmin–Postojna' },
  { id: 'r_lju_pos', a: 'ljubljana', b: 'postojna',    label: 'Ljubljana–Postojna' },
  { id: 'r_lju_zid', a: 'ljubljana', b: 'zidani_most', label: 'Ljubljana–Zidani Most' },
  { id: 'r_lju_nov', a: 'ljubljana', b: 'novo_mesto',  label: 'Ljubljana–Novo Mesto' },
  { id: 'r_nov_zid', a: 'novo_mesto',b: 'zidani_most', label: 'Novo Mesto–Zidani Most' },
  { id: 'r_mar_cel', a: 'maribor',   b: 'celje',       label: 'Maribor–Celje' },
  { id: 'r_cel_zid', a: 'celje',     b: 'zidani_most', label: 'Celje–Zidani Most' },
];

const WILDERNESS_CONFIG = {
  w_alps:    { id: 'w_alps',    name: 'Julian Alps',          x: 286, y: 328, towns: ['jesenice', 'gorica', 'ljubljana'],       rails: ['r_jes_lju', 'r_jes_gor'] },
  w_cerkno:  { id: 'w_cerkno',  name: 'Cerkljansko & Trnovo', x: 268, y: 404, towns: ['gorica', 'postojna', 'ljubljana'],       rails: ['r_gor_pos', 'r_lju_pos'] },
  w_karst:   { id: 'w_karst',   name: 'Notranjska & Snežnik', x: 426, y: 514, towns: ['postojna', 'ljubljana', 'novo_mesto'],   rails: ['r_lju_pos', 'r_lju_nov'] },
  w_kocevje: { id: 'w_kocevje', name: 'Kočevski Rog',         x: 596, y: 568, towns: ['ljubljana', 'novo_mesto', 'zidani_most'],rails: ['r_lju_zid', 'r_lju_nov', 'r_nov_zid'] },
  w_pohorje: { id: 'w_pohorje', name: 'Pohorje & Savinja',    x: 586, y: 200, towns: ['maribor', 'celje', 'zidani_most'],       rails: ['r_mar_cel', 'r_cel_zid'] },
};

const AXIS_ORDERS = [
  { id: 'rail_transit', name: '🚂 Rail Transit',       short: 'Rail Transit', desc: 'Deploy +1 Reserve Garrison at an Axis Austria entry (if held) & move Garrisons along any unbroken rail segments.' },
  { id: 'sweep',        name: '🔦 Sweep Woods',        short: 'Sweep',        desc: 'March 1–3 Garrisons from any Axis Town into adjacent Woods; expose tokens, clear Decoys/Fake Bases & overrun unguarded Institutions.' },
  { id: 'assault',      name: '⚔️ Assault',            short: 'Assault',      desc: 'Attack revealed Partisans in Woods or a contested Town, OR march 1–3 Garrisons from an adjacent Axis Town into a Partisan Town or revealed Woods.' },
  { id: 'engineer',     name: '🔧 Engineer & Fortify', short: 'Engineer',     desc: 'Spend up to 2 points: each point repairs 1 Cut Rail adjacent to a supplied Axis Town OR builds 1 🛡️ Bunker in a supplied Axis Town.' },
];

const PARTISAN_ORDERS = [
  { id: 'muster_slip',  name: '🌲 Muster & Slip',      short: 'Muster & Slip', desc: 'Place up to 2 Reserve Round Discs into different Woods, then Slip 2 Round Discs (+1 with Base 20) between Woods.' },
  { id: 'sabotage',     name: '💥 Sabotage Rail',      short: 'Sabotage',      desc: 'Cut up to 2 unbroken Rails from 2 DIFFERENT Brigade-occupied Wildernesses (max 1 rail per forest; max 6 Sabotage markers on map).' },
  { id: 'ambush',       name: '⚡ Ambush',             short: 'Ambush',        desc: 'Attack Axis in a Wilderness or adjacent Town with up to 3 Brigades (+1 surprise hit before rolling!), or occupy an empty Town.' },
  { id: 'regroup',      name: '🪂 Regroup & Resupply', short: 'Regroup',       desc: 'In clear Woods: flip all exposed Round Discs face-down AND recover 1 lost Brigade (or drop 1 Reserve disc, or Slip 1 disc if both empty).' },
];

let state = null;
let aiTimer = null;

function createDisc(id, kind) {
  const templates = {
    brigade:     { label: 'Brigade',        icon: '★1',  strength: 1, shape: 'disc', isBase: false, isInstitution: false },
    shock:       { label: 'Shock Brigade',  icon: '★★2', strength: 2, shape: 'disc', isBase: false, isInstitution: false },
    decoy:       { label: 'Decoy',          icon: '💨0', strength: 0, shape: 'disc', isBase: false, isInstitution: false },
    inst_franja: { label: 'Franja Hospital',icon: '🏥',  strength: 0, shape: 'base', isBase: true,  isInstitution: true  },
    inst_base20: { label: 'Base 20 HQ',     icon: '📻',  strength: 0, shape: 'base', isBase: true,  isInstitution: true  },
    inst_press:  { label: 'Printing Press', icon: '📰',  strength: 0, shape: 'base', isBase: true,  isInstitution: true  },
    fake_base:   { label: 'Fake Base',      icon: '🏚️',  strength: 0, shape: 'base', isBase: true,  isInstitution: false },
  };
  const t = templates[kind];
  return {
    id,
    kind,
    label: t.label,
    icon: t.icon,
    strength: t.strength,
    shape: t.shape,
    isBase: t.isBase,
    isInstitution: t.isInstitution,
    revealed: false,
  };
}

function initGame() {
  if (aiTimer) clearTimeout(aiTimer);
  const mode = document.getElementById('mode-select').value;
  const cooldownRule = document.getElementById('rule-cooldown').value;
  const combatRule = document.getElementById('rule-combat').value;
  const supplyRuleEl = document.getElementById('rule-supply');
  const supplyRule = supplyRuleEl ? supplyRuleEl.value : 'attrition6';
  const aiPaceEl = document.getElementById('ai-pace');
  const aiPace = aiPaceEl ? aiPaceEl.value : 'step';

  const supplyPresets = {
    attrition6:  { start: 6, max: 6, regen: false },
    attrition5:  { start: 5, max: 5, regen: false },
    attrition7:  { start: 7, max: 7, regen: false },
    tight_regen: { start: 6, max: 8, regen: true },
    classic:     { start: 8, max: 10, regen: true },
  };
  const supCfg = supplyPresets[supplyRule] || supplyPresets.attrition6;

  const towns = {};
  Object.values(TOWNS_CONFIG).forEach(cfg => {
    towns[cfg.id] = { ...cfg, garrisons: 0, bunker: false, partisans: [] };
  });

  const wilderness = {};
  Object.values(WILDERNESS_CONFIG).forEach(cfg => {
    wilderness[cfg.id] = { ...cfg, garrisons: 0, discs: [] };
  });

  const rails = {};
  RAILS_CONFIG.forEach(cfg => {
    rails[cfg.id] = { ...cfg, cut: false };
  });

  // Initial Axis Setup (11 Garrisons total: 9 on board + 2 Reserve; 3 Bunkers: Ljubljana starts fortified + 2 Reserve)
  towns.ljubljana.garrisons = 3;
  towns.ljubljana.bunker = true;
  towns.maribor.garrisons = 2;
  towns.jesenice.garrisons = 1;
  towns.postojna.garrisons = 1;
  towns.zidani_most.garrisons = 1;
  towns.celje.garrisons = 1;

  // Create 10 Round Mobile Discs + 5 Square Immovable Base Tiles
  let dId = 1;
  const b1 = createDisc(`d${dId++}`, 'brigade');
  const b2 = createDisc(`d${dId++}`, 'brigade');
  const b3 = createDisc(`d${dId++}`, 'brigade');
  const b4 = createDisc(`d${dId++}`, 'brigade');
  const b5 = createDisc(`d${dId++}`, 'brigade');
  const s1 = createDisc(`d${dId++}`, 'shock');
  const s2 = createDisc(`d${dId++}`, 'shock');
  const dec1 = createDisc(`d${dId++}`, 'decoy');
  const dec2 = createDisc(`d${dId++}`, 'decoy');
  const dec3 = createDisc(`d${dId++}`, 'decoy');

  const baseTiles = [
    createDisc(`d${dId++}`, 'inst_franja'),
    createDisc(`d${dId++}`, 'inst_base20'),
    createDisc(`d${dId++}`, 'inst_press'),
    createDisc(`d${dId++}`, 'fake_base'),
    createDisc(`d${dId++}`, 'fake_base'),
  ];
  shuffleArray(baseTiles);

  // Place 1 Square Base Tile + 1 Round Disc in EVERY Wilderness (100% uniform fog-of-war at Round 1!)
  // All 3 real Institutions start guarded by a Brigade; 4th Brigade guards one Fake Base, 1 Decoy sits in the other Fake Base.
  const wildIds = Object.keys(wilderness);
  const startBrigades = [b1, b2, b3, b4];
  let fakeSeen = 0;
  wildIds.forEach((wId, idx) => {
    const base = baseTiles[idx];
    wilderness[wId].discs.push(base);
    if (base.isInstitution) {
      wilderness[wId].discs.push(startBrigades.shift());
    } else {
      fakeSeen++;
      if (fakeSeen === 1) wilderness[wId].discs.push(startBrigades.pop());
      else wilderness[wId].discs.push(dec1);
    }
  });

  const partisanReserve = [s1, s2, b5, dec2, dec3];

  state = {
    mode,
    peek: false,
    aiPace,
    rules: { cooldown: cooldownRule, combat: combatRule, supply: supplyRule, supplyRegen: supCfg.regen },
    round: 1,
    maxRounds: 8,
    supply: supCfg.start,
    maxSupply: supCfg.max,
    liberation: 0,
    targetLiberation: 17,
    franjaUsedThisRound: false,
    gameOver: false,
    winner: null,

    towns,
    wilderness,
    rails,

    axisReserveGarrisons: 2,
    axisReserveBunkers: 2,
    partisanReserve,
    partisanEliminated: [],
    institutionsDestroyed: [],
    fakeBasesCleared: 0,

    // Order queues & cooldowns (Queue 2 of 3 available; Slot #2 auto-cooldown by default)
    axisSlots: [null, null],
    partisanSlots: [null, null],
    axisCooldown: null,
    partisanCooldown: null,
    axisLocked: false,
    partisanLocked: false,

    // Phase: 'plot' | 'execute' | 'cooldown' | 'gameover'
    phase: 'plot',
    hotseatPlotter: 'axis',
    execStep: 0, // 0..3 (2 slots per faction per round)
    sub: null,   // Interactive sub-state during an order execution
    aiHighlight: null, // Active visual highlight & recap after an AI order
    lastRoundSummary: '',
    cooldownQueue: [], // [{ picker: 'axis'|'partisan', targetFaction: 'axis'|'partisan' }]

    logs: [],
  };

  document.getElementById('btn-peek').textContent = '👁️ Peek: OFF';
  addLog('system', '<strong>Round 1 Begins.</strong> Axis holds the rail hubs; 5 hidden Partisan Square Bases &amp; 5 Round Discs lurk across the forests.');
  startPlotPhase();
}

// ============================================================================
// GRAPH & SUPPLY HELPERS
// ============================================================================

function isTownPartisanControlled(tId) {
  const t = state.towns[tId];
  return t.partisans.length > 0 && t.garrisons === 0;
}

function isTownContested(tId) {
  const t = state.towns[tId];
  return t.partisans.length > 0 && t.garrisons > 0;
}

function hasPartisansInTown(tId) {
  return state.towns[tId].partisans.length > 0;
}

function isTownAxisControlled(tId) {
  const t = state.towns[tId];
  return t.garrisons > 0 && t.partisans.length === 0;
}

function isTownEmpty(tId) {
  const t = state.towns[tId];
  return t.garrisons === 0 && t.partisans.length === 0;
}

function getRailMidpoint(railId) {
  const r = state.rails[railId];
  const ta = state.towns[r.a];
  const tb = state.towns[r.b];
  return { x: (ta.x + tb.x) / 2, y: (ta.y + tb.y) / 2 };
}

function getTownNeighborsViaOpenRail(tId) {
  const out = [];
  Object.values(state.rails).forEach(r => {
    if (r.cut) return;
    if (r.a === tId && !hasPartisansInTown(r.b)) out.push({ townId: r.b, railId: r.id });
    if (r.b === tId && !hasPartisansInTown(r.a)) out.push({ townId: r.a, railId: r.id });
  });
  return out;
}

function getSuppliedTowns() {
  const visited = new Set();
  const queue = [];
  ['jesenice', 'maribor'].forEach(src => {
    if (!hasPartisansInTown(src)) {
      visited.add(src);
      queue.push(src);
    }
  });
  while (queue.length > 0) {
    const curr = queue.shift();
    for (const nxt of getTownNeighborsViaOpenRail(curr)) {
      if (!visited.has(nxt.townId)) {
        visited.add(nxt.townId);
        queue.push(nxt.townId);
      }
    }
  }
  return visited;
}

function getConnectedTownComponent(startTownId) {
  const visited = new Set([startTownId]);
  const queue = [startTownId];
  while (queue.length > 0) {
    const curr = queue.shift();
    for (const nxt of getTownNeighborsViaOpenRail(curr)) {
      if (!visited.has(nxt.townId)) {
        visited.add(nxt.townId);
        queue.push(nxt.townId);
      }
    }
  }
  return visited;
}

function isLjubljanaSevered() {
  // Strict rail-encirclement check: Ljubljana must have zero unbroken rail links to any clear (non-Partisan, non-Contested) Border Anchor
  const reach = getConnectedTownComponent('ljubljana');
  const anchors = ['jesenice', 'maribor', 'postojna', 'zidani_most'];
  return !anchors.some(a => reach.has(a) && !hasPartisansInTown(a));
}

function areWildernessNeighbors(w1, w2) {
  if (w1 === w2) return false;
  const t1 = WILDERNESS_CONFIG[w1].towns;
  const t2 = WILDERNESS_CONFIG[w2].towns;
  return t1.some(t => t2.includes(t));
}

function isInstitutionAliveOnMap(kind) {
  for (const w of Object.values(state.wilderness)) {
    if (w.discs.some(d => d.kind === kind)) return true;
  }
  return false;
}

function countAliveInstitutionsTotal() {
  return 3 - state.institutionsDestroyed.length;
}

function countHiddenBasesOnMap() {
  let n = 0;
  Object.values(state.wilderness).forEach(w => {
    w.discs.forEach(d => {
      if (d.isBase && !d.revealed) n++;
    });
  });
  return n;
}

function isHumanFaction(faction) {
  if (state.mode === 'pvp_hotseat') return true;
  if (state.mode === 'pve_partisan') return faction === 'partisan';
  if (state.mode === 'pve_axis') return faction === 'axis';
  return true;
}

function getFirstFactionThisRound() {
  return (state.round % 2 === 1) ? 'axis' : 'partisan';
}

function getFactionForExecStep(step) {
  const first = getFirstFactionThisRound();
  const second = first === 'axis' ? 'partisan' : 'axis';
  return (step % 2 === 0) ? first : second;
}

function getExecStepForSlot(faction, slotIdx) {
  const isFirst = getFirstFactionThisRound() === faction;
  return slotIdx * 2 + (isFirst ? 0 : 1);
}

function canSeePartisanSecrets() {
  if (state.peek || state.gameOver) return true;
  if (state.mode === 'pve_partisan') return true;
  if (state.mode === 'pve_axis') return false;
  // Hotseat: show secrets only when Partisan is actively acting/plotting
  if (state.phase === 'plot') return state.hotseatPlotter === 'partisan';
  if (state.phase === 'execute') return getFactionForExecStep(state.execStep) === 'partisan';
  return false;
}

function canSeeFactionOrderSlot(faction, slotIdx) {
  if (state.peek || state.gameOver) return true;
  if (state.phase === 'execute') {
    const stepForSlot = getExecStepForSlot(faction, slotIdx);
    if (stepForSlot <= state.execStep) return true;
  }
  if (state.phase === 'cooldown') return true;
  // Base 20 HQ intelligence perk: Partisan human sees ONLY Axis Slot #1 (keeping Slot #2 hidden!)
  if (faction === 'axis' && slotIdx === 0 && isInstitutionAliveOnMap('inst_base20') && isHumanFaction('partisan') && state.mode !== 'pvp_hotseat') {
    return true;
  }
  if (state.mode === 'pvp_hotseat') {
    return state.phase === 'plot' && state.hotseatPlotter === faction;
  }
  return isHumanFaction(faction);
}

// ============================================================================
// LOGGING & VICTORY CHECKS
// ============================================================================

function addLog(type, html) {
  state.logs.unshift({ type, html });
  renderLog();
}

function checkImmediateVictory() {
  if (state.gameOver) return true;
  if (state.liberation >= state.targetLiberation) {
    endGame('partisan', `Liberation reached ${state.liberation} / ${state.targetLiberation}! Slovenia rises!`);
    return true;
  }
  if (state.supply <= 0) {
    endGame('partisan', 'Reich Supply collapsed to 0! Axis logistics shattered!');
    return true;
  }
  if (state.institutionsDestroyed.length >= 3) {
    endGame('axis', 'All 3 Partisan Institutions destroyed! The resistance leadership is broken.');
    return true;
  }
  return false;
}

function endGame(winner, reason) {
  state.gameOver = true;
  state.winner = winner;
  state.phase = 'gameover';
  state.sub = null;
  const badge = winner === 'partisan' ? '★ PARTISAN VICTORY!' : '⬛ AXIS VICTORY!';
  addLog(winner, `<strong>${badge}</strong> ${reason}`);
  renderAll();
}

// ============================================================================
// PHASE 1: PLOT ORDERS
// ============================================================================

function startPlotPhase() {
  state.phase = 'plot';
  state.franjaUsedThisRound = false;
  state.axisSlots = [null, null];
  state.partisanSlots = [null, null];
  state.axisLocked = false;
  state.partisanLocked = false;
  state.sub = null;

  if (!isHumanFaction('axis')) {
    aiPlotOrders('axis');
    state.axisLocked = true;
  }
  if (!isHumanFaction('partisan')) {
    aiPlotOrders('partisan');
    state.partisanLocked = true;
  }

  if (state.mode === 'pvp_hotseat') {
    state.hotseatPlotter = 'axis';
  }

  renderAll();
}

function clickOrderCard(faction, orderId) {
  if (state.phase !== 'plot' || state.gameOver) return;
  if (!isHumanFaction(faction)) return;
  if (state.mode === 'pvp_hotseat' && state.hotseatPlotter !== faction) return;

  const cooldown = faction === 'axis' ? state.axisCooldown : state.partisanCooldown;
  if (cooldown === orderId) return;

  const slots = faction === 'axis' ? state.axisSlots : state.partisanSlots;
  if (slots.includes(orderId)) return;

  const emptyIdx = slots.indexOf(null);
  if (emptyIdx === -1) return;
  slots[emptyIdx] = orderId;
  renderAll();
}

function clickOrderSlot(faction, slotIdx) {
  if (state.gameOver) return;
  if (state.phase === 'plot') {
    if (!isHumanFaction(faction)) return;
    if (state.mode === 'pvp_hotseat' && state.hotseatPlotter !== faction) return;
    const locked = faction === 'axis' ? state.axisLocked : state.partisanLocked;
    if (locked) return;
    const slots = faction === 'axis' ? state.axisSlots : state.partisanSlots;
    slots[slotIdx] = null;
    renderAll();
  } else if (state.phase === 'cooldown') {
    handleCooldownSlotClick(faction, slotIdx);
  }
}

function lockHumanOrders(faction) {
  const slots = faction === 'axis' ? state.axisSlots : state.partisanSlots;
  if (slots.includes(null)) return;

  if (faction === 'axis') state.axisLocked = true;
  else state.partisanLocked = true;

  if (state.mode === 'pvp_hotseat' && !state.partisanLocked) {
    state.hotseatPlotter = 'partisan';
    renderAll();
    return;
  }

  if (state.axisLocked && state.partisanLocked) {
    startExecutePhase();
  }
}

// ============================================================================
// PHASE 2: REVEAL & EXECUTE ORDERS
// ============================================================================

function startExecutePhase() {
  state.phase = 'execute';
  state.execStep = -1;
  advanceExecuteStep();
}

function advanceExecuteStep() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
  state.aiHighlight = null;
  if (checkImmediateVictory()) return;
  state.sub = null;
  state.execStep++;

  if (state.execStep >= 4) {
    runEndOfRound();
    return;
  }

  const faction = getFactionForExecStep(state.execStep);
  const isAxisStep = faction === 'axis';
  const slotIdx = Math.floor(state.execStep / 2);
  const orderId = isAxisStep ? state.axisSlots[slotIdx] : state.partisanSlots[slotIdx];
  const orderObj = (isAxisStep ? AXIS_ORDERS : PARTISAN_ORDERS).find(o => o.id === orderId);

  addLog(faction, `<strong>${isAxisStep ? 'Axis' : 'Partisans'} Order #${slotIdx + 1}:</strong> ${orderObj.name}`);

  if (!isHumanFaction(faction) && !state.gameOver) {
    state.sub = { type: 'ai_thinking', faction, orderId, orderName: orderObj.name, slotIdx };
    renderAll();
    const thinkMs = state.aiPace === 'fast' ? 220 : 480;
    aiTimer = setTimeout(() => aiExecuteCurrentOrder(faction, orderId, orderObj), thinkMs);
    return;
  }

  setupOrderExecution(faction, orderId);
  renderAll();
}

function passCurrentOrder(faction) {
  addLog(faction, '— Passed (no action taken).');
  advanceExecuteStep();
}

function finishAiAction(faction, orderObj, summary, { towns = [], wilds = [], rails = [], callouts = [], isCombat = false } = {}) {
  if (checkImmediateVictory()) return;
  state.sub = null;
  state.aiHighlight = {
    faction,
    orderName: orderObj.name,
    slotIdx: Math.floor(state.execStep / 2),
    summary,
    towns: new Set(towns),
    wilds: new Set(wilds),
    rails: new Set(rails),
    callouts,
    isCombat,
  };
  renderAll();

  if (state.aiPace === 'normal') {
    aiTimer = setTimeout(acknowledgeAiAction, 2400);
  } else if (state.aiPace === 'fast') {
    aiTimer = setTimeout(acknowledgeAiAction, 800);
  }
}

function acknowledgeAiAction() {
  if (!state.aiHighlight) return;
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
  state.aiHighlight = null;
  advanceExecuteStep();
}

function setupOrderExecution(faction, orderId) {
  if (faction === 'axis') {
    if (orderId === 'rail_transit') {
      state.sub = { type: 'rail_transit', deployedReserve: false, selectedSource: null };
    } else if (orderId === 'sweep') {
      state.sub = { type: 'sweep', sourceTown: null, count: 3 };
    } else if (orderId === 'assault') {
      state.sub = { type: 'assault', sourceTown: null, count: 3 };
    } else if (orderId === 'engineer') {
      state.sub = { type: 'engineer', pointsLeft: 2 };
    }
  } else {
    if (orderId === 'muster_slip') {
      const maxSlips = isInstitutionAliveOnMap('inst_base20') ? 3 : 2;
      const mobileRes = state.partisanReserve.filter(d => !d.isBase);
      state.sub = {
        type: 'muster_slip',
        stage: mobileRes.length > 0 ? 'muster' : 'slip',
        selectedReserveId: mobileRes[0] ? mobileRes[0].id : null,
        musteredSpaces: [],
        slipsLeft: maxSlips,
        slipSourceWild: null,
        slipDiscId: null,
      };
    } else if (orderId === 'sabotage') {
      state.sub = { type: 'sabotage', cutRails: [] };
    } else if (orderId === 'ambush') {
      state.sub = { type: 'ambush', sourceWild: null };
    } else if (orderId === 'regroup') {
      const mobileRes = state.partisanReserve.filter(d => !d.isBase);
      state.sub = {
        type: 'regroup',
        stage: 'choose', // 'choose' | 'slip_fallback'
        selectedReserveId: mobileRes[0] ? mobileRes[0].id : null,
        slipSourceWild: null,
        slipDiscId: null,
      };
    }
  }
}

// ============================================================================
// VALID CLICK TARGETS & MAP CLICK HANDLERS
// ============================================================================

function getClickableTargets() {
  const res = { towns: new Set(), wilds: new Set(), rails: new Set() };
  if (state.phase !== 'execute' || !state.sub || state.gameOver) return res;
  const faction = getFactionForExecStep(state.execStep);
  if (!isHumanFaction(faction)) return res;

  const supplied = getSuppliedTowns();
  const sub = state.sub;

  if (sub.type === 'rail_transit') {
    if (!sub.selectedSource) {
      // Any clear Axis town with Garrisons (can ride any unbroken rails, even inside an Isolated pocket!), OR wilderness with Axis garrisons bordering a clear town
      Object.values(state.towns).forEach(t => {
        if (t.garrisons > 0 && !hasPartisansInTown(t.id)) res.towns.add(t.id);
      });
      Object.values(state.wilderness).forEach(w => {
        if (w.garrisons > 0 && w.towns.some(t => !hasPartisansInTown(t))) res.wilds.add(w.id);
      });
    } else if (sub.selectedSource.startsWith('w_')) {
      WILDERNESS_CONFIG[sub.selectedSource].towns.forEach(tId => {
        if (!hasPartisansInTown(tId)) res.towns.add(tId);
      });
    } else {
      const comp = getConnectedTownComponent(sub.selectedSource);
      comp.forEach(tId => {
        if (tId !== sub.selectedSource && !hasPartisansInTown(tId)) res.towns.add(tId);
      });
    }
  } else if (sub.type === 'sweep') {
    if (!sub.sourceTown) {
      Object.keys(state.towns).forEach(tId => {
        if (state.towns[tId].garrisons > 0) res.towns.add(tId);
      });
    } else {
      Object.values(WILDERNESS_CONFIG).forEach(w => {
        if (w.towns.includes(sub.sourceTown)) res.wilds.add(w.id);
      });
    }
  } else if (sub.type === 'assault') {
    if (!sub.sourceTown) {
      // Wilderness where Axis garrisons AND revealed Partisan tokens already coexist (attack in place)
      Object.values(state.wilderness).forEach(w => {
        if (w.garrisons > 0 && w.discs.some(d => d.revealed)) res.wilds.add(w.id);
      });
      // Contested Towns (attack in place) OR clear Axis towns bordering a Partisan Town OR a Revealed Wilderness!
      Object.values(state.towns).forEach(t => {
        if (t.garrisons > 0 && (
          t.partisans.length > 0 ||
          getAdjacentPartisanTowns(t.id).length > 0 ||
          getAdjacentRevealedWilds(t.id).length > 0
        )) {
          res.towns.add(t.id);
        }
      });
    } else {
      // Target adjacent Partisan-held towns AND adjacent Wildernesses with revealed Partisans/Institutions
      getAdjacentPartisanTowns(sub.sourceTown).forEach(tId => res.towns.add(tId));
      getAdjacentRevealedWilds(sub.sourceTown).forEach(wId => res.wilds.add(wId));
    }
  } else if (sub.type === 'engineer') {
    if (sub.pointsLeft > 0) {
      Object.values(state.rails).forEach(r => {
        if (r.cut && isRailAdjacentToSuppliedAxis(r.id, supplied)) res.rails.add(r.id);
      });
      if (state.axisReserveBunkers > 0) {
        supplied.forEach(tId => {
          const t = state.towns[tId];
          if (!t.bunker && t.garrisons > 0) res.towns.add(tId);
        });
      }
    }
  } else if (sub.type === 'muster_slip') {
    if (sub.stage === 'muster' && sub.selectedReserveId && sub.musteredSpaces.length < 2) {
      Object.keys(state.wilderness).forEach(wId => {
        if (!sub.musteredSpaces.includes(wId)) res.wilds.add(wId);
      });
    } else if (sub.stage === 'slip' && sub.slipsLeft > 0) {
      if (!sub.slipSourceWild) {
        // Only Round Mobile Discs (!d.isBase) can Slip!
        Object.values(state.wilderness).forEach(w => {
          if (w.discs.some(d => !d.isBase)) res.wilds.add(w.id);
        });
      } else {
        Object.keys(state.wilderness).forEach(wId => {
          if (areWildernessNeighbors(sub.slipSourceWild, wId)) res.wilds.add(wId);
        });
      }
    }
  } else if (sub.type === 'sabotage') {
    if (countCutRails() < MAX_SABOTAGE_MARKERS) {
      if (sub.cutRails.length === 0) {
        Object.values(state.rails).forEach(r => {
          if (canSabotageRail(r.id)) res.rails.add(r.id);
        });
      } else if (sub.cutRails.length === 1) {
        const firstRail = sub.cutRails[0];
        Object.values(state.rails).forEach(r => {
          if (!r.cut && canSabotageRailPair(firstRail, r.id)) res.rails.add(r.id);
        });
      }
    }
  } else if (sub.type === 'ambush') {
    if (!sub.sourceWild) {
      Object.values(state.wilderness).forEach(w => {
        const hasBrigade = w.discs.some(d => d.strength > 0);
        const hasTarget = w.garrisons > 0 || w.towns.some(tId => !isTownPartisanControlled(tId));
        if (hasBrigade && hasTarget) res.wilds.add(w.id);
      });
    } else {
      const w = state.wilderness[sub.sourceWild];
      if (w.garrisons > 0) res.wilds.add(w.id);
      w.towns.forEach(tId => {
        if (!isTownPartisanControlled(tId)) res.towns.add(tId);
      });
    }
  } else if (sub.type === 'regroup') {
    if (sub.stage === 'slip_fallback') {
      if (!sub.slipSourceWild) {
        Object.values(state.wilderness).forEach(w => {
          if (w.discs.some(d => !d.isBase)) res.wilds.add(w.id);
        });
      } else {
        Object.keys(state.wilderness).forEach(wId => {
          if (areWildernessNeighbors(sub.slipSourceWild, wId)) res.wilds.add(wId);
        });
      }
    } else {
      Object.values(state.wilderness).forEach(w => {
        if (w.garrisons === 0) res.wilds.add(w.id);
      });
    }
  }

  return res;
}

function isRailAdjacentToSuppliedAxis(railId, suppliedSet) {
  const r = state.rails[railId];
  const aOk = suppliedSet.has(r.a) && isTownAxisControlled(r.a);
  const bOk = suppliedSet.has(r.b) && isTownAxisControlled(r.b);
  return aOk || bOk;
}

function hasAdjacentAxisGarrison(targetTownId) {
  return RAILS_CONFIG.some(r => {
    const other = r.a === targetTownId ? r.b : (r.b === targetTownId ? r.a : null);
    return other && state.towns[other].garrisons > 0;
  });
}

function getAdjacentPartisanTowns(axisTownId) {
  const out = [];
  RAILS_CONFIG.forEach(r => {
    const other = r.a === axisTownId ? r.b : (r.b === axisTownId ? r.a : null);
    if (other && state.towns[other].partisans.length > 0) out.push(other);
  });
  return out;
}

function getAdjacentRevealedWilds(axisTownId) {
  return Object.values(state.wilderness)
    .filter(w => w.towns.includes(axisTownId) && w.discs.some(d => d.revealed))
    .map(w => w.id);
}

function countCutRails() {
  return Object.values(state.rails).filter(r => r.cut).length;
}

function getBrigadeWildsForRail(railId) {
  return Object.values(state.wilderness)
    .filter(w => w.rails.includes(railId) && w.discs.some(d => d.strength > 0))
    .map(w => w.id);
}

function canSabotageRail(railId) {
  const r = state.rails[railId];
  if (r.cut || countCutRails() >= MAX_SABOTAGE_MARKERS) return false;
  return getBrigadeWildsForRail(railId).length > 0;
}

function canSabotageRailPair(railId1, railId2) {
  if (railId1 === railId2 || countCutRails() >= MAX_SABOTAGE_MARKERS) return false;
  const w1s = getBrigadeWildsForRail(railId1);
  const w2s = getBrigadeWildsForRail(railId2);
  for (const a of w1s) {
    for (const b of w2s) {
      if (a !== b) return true;
    }
  }
  return false;
}

// ============================================================================
// EXECUTING CLICKS ON MAP NODES & RAILS
// ============================================================================

function handleTownClick(townId) {
  const targets = getClickableTargets();
  const sub = state.sub;
  if (!sub) return;

  // Deselect if clicking current source
  if (sub.type === 'rail_transit' && sub.selectedSource === townId) {
    sub.selectedSource = null;
    renderAll();
    return;
  }
  if (sub.type === 'sweep' && sub.sourceTown === townId) {
    sub.sourceTown = null;
    renderAll();
    return;
  }
  if (sub.type === 'assault' && sub.sourceTown === townId) {
    sub.sourceTown = null;
    renderAll();
    return;
  }

  if (!targets.towns.has(townId)) return;

  if (sub.type === 'rail_transit') {
    if (!sub.selectedSource) {
      sub.selectedSource = townId;
    } else {
      if (sub.selectedSource.startsWith('w_')) {
        state.wilderness[sub.selectedSource].garrisons--;
        state.towns[townId].garrisons++;
        addLog('axis', `Withdrew 1 Garrison from ${state.wilderness[sub.selectedSource].name} to ${state.towns[townId].name}.`);
      } else {
        const src = state.towns[sub.selectedSource];
        const dst = state.towns[townId];
        if (src.garrisons > 0) {
          src.garrisons--;
          dst.garrisons++;
          addLog('axis', `Garrison moved by rail from ${src.name} to ${dst.name}.`);
        }
      }
      sub.selectedSource = null;
    }
    renderAll();
  } else if (sub.type === 'sweep') {
    sub.sourceTown = townId;
    sub.count = Math.min(3, state.towns[townId].garrisons);
    renderAll();
  } else if (sub.type === 'assault') {
    if (!sub.sourceTown) {
      const t = state.towns[townId];
      if (t.garrisons > 0 && t.partisans.length > 0) {
        // Fight directly inside a contested Town!
        resolveCombat({ locationType: 'town', id: townId, attacker: 'axis', ambush: false });
        advanceExecuteStep();
      } else {
        sub.sourceTown = townId;
        sub.count = Math.min(3, t.garrisons);
        renderAll();
      }
    } else {
      executeTownAssault(sub.sourceTown, townId, sub.count);
      advanceExecuteStep();
    }
  } else if (sub.type === 'engineer' && sub.pointsLeft > 0 && state.axisReserveBunkers > 0) {
    state.towns[townId].bunker = true;
    state.axisReserveBunkers--;
    sub.pointsLeft--;
    addLog('axis', `🛡️ Built a fortified Bunker in <strong>${state.towns[townId].name}</strong>.`);
    const nextTargets = getClickableTargets();
    if (sub.pointsLeft <= 0 || (nextTargets.rails.size === 0 && nextTargets.towns.size === 0)) advanceExecuteStep();
    else renderAll();
  } else if (sub.type === 'ambush' && sub.sourceWild) {
    resolvePartisanAmbush(sub.sourceWild, 'town', townId);
    advanceExecuteStep();
  }
}

function handleWildernessClick(wildId) {
  const targets = getClickableTargets();
  const sub = state.sub;
  if (!sub) return;

  if (sub.type === 'rail_transit' && sub.selectedSource === wildId) {
    sub.selectedSource = null;
    renderAll();
    return;
  }

  if (!targets.wilds.has(wildId)) return;

  if (sub.type === 'rail_transit') {
    sub.selectedSource = wildId;
    renderAll();
  } else if (sub.type === 'sweep' && sub.sourceTown) {
    executeSweep(sub.sourceTown, wildId, sub.count);
    advanceExecuteStep();
  } else if (sub.type === 'assault') {
    if (sub.sourceTown) {
      executeWildernessAssault(sub.sourceTown, wildId, sub.count);
    } else {
      resolveCombat({ locationType: 'wilderness', id: wildId, attacker: 'axis', ambush: false });
    }
    advanceExecuteStep();
  } else if (sub.type === 'muster_slip') {
    if (sub.stage === 'muster' && sub.selectedReserveId) {
      const idx = state.partisanReserve.findIndex(d => d.id === sub.selectedReserveId && !d.isBase);
      if (idx !== -1) {
        const [disc] = state.partisanReserve.splice(idx, 1);
        disc.revealed = false;
        state.wilderness[wildId].discs.push(disc);
        sub.musteredSpaces.push(wildId);
        addLog('partisan', `Mustered a hidden Round Disc into <strong>${state.wilderness[wildId].name}</strong>.`);
        const nextRes = state.partisanReserve.find(d => !d.isBase);
        sub.selectedReserveId = nextRes ? nextRes.id : null;
        if (sub.musteredSpaces.length >= 2 || !sub.selectedReserveId) {
          sub.stage = 'slip';
        }
        renderAll();
      }
    } else if (sub.stage === 'slip') {
      if (!sub.slipSourceWild) {
        sub.slipSourceWild = wildId;
        const mobile = state.wilderness[wildId].discs.filter(d => !d.isBase);
        sub.slipDiscId = mobile[0] ? mobile[0].id : null;
        renderAll();
      } else {
        const srcW = state.wilderness[sub.slipSourceWild];
        const dIdx = srcW.discs.findIndex(d => d.id === sub.slipDiscId && !d.isBase);
        if (dIdx !== -1) {
          const [disc] = srcW.discs.splice(dIdx, 1);
          disc.revealed = false;
          state.wilderness[wildId].discs.push(disc);
          sub.slipsLeft--;
          addLog('partisan', `Slipped a hidden Round Disc from ${srcW.name} to <strong>${state.wilderness[wildId].name}</strong>.`);
        }
        sub.slipSourceWild = null;
        sub.slipDiscId = null;
        if (sub.slipsLeft <= 0) advanceExecuteStep();
        else renderAll();
      }
    }
  } else if (sub.type === 'ambush') {
    if (!sub.sourceWild) {
      sub.sourceWild = wildId;
      renderAll();
    } else if (sub.sourceWild === wildId && state.wilderness[wildId].garrisons > 0) {
      resolvePartisanAmbush(wildId, 'wilderness', wildId);
      advanceExecuteStep();
    }
  } else if (sub.type === 'regroup') {
    if (sub.stage === 'slip_fallback') {
      if (!sub.slipSourceWild) {
        sub.slipSourceWild = wildId;
        const mobile = state.wilderness[wildId].discs.filter(d => !d.isBase);
        sub.slipDiscId = mobile[0] ? mobile[0].id : null;
        renderAll();
      } else {
        const srcW = state.wilderness[sub.slipSourceWild];
        const dIdx = srcW.discs.findIndex(d => d.id === sub.slipDiscId && !d.isBase);
        if (dIdx !== -1) {
          const [disc] = srcW.discs.splice(dIdx, 1);
          disc.revealed = false;
          state.wilderness[wildId].discs.push(disc);
          addLog('partisan', `🪂 Regroup fallback: slipped a hidden Round Disc from ${srcW.name} to <strong>${state.wilderness[wildId].name}</strong>.`);
        }
        advanceExecuteStep();
      }
    } else {
      const needFallback = state.partisanEliminated.length === 0 && !state.partisanReserve.some(d => !d.isBase);
      if (needFallback) {
        const hiddenCount = hideExposedRoundDiscsInClearWoods();
        if (hiddenCount > 0) {
          addLog('partisan', `🪂 Regroup: re-hid ${hiddenCount} exposed Round Disc(s) in clear Woods.`);
        }
        const anyMobile = Object.values(state.wilderness).some(w => w.discs.some(d => !d.isBase));
        if (anyMobile) {
          sub.stage = 'slip_fallback';
          const clickedMobile = state.wilderness[wildId].discs.filter(d => !d.isBase);
          if (clickedMobile.length > 0) {
            sub.slipSourceWild = wildId;
            sub.slipDiscId = clickedMobile[0].id;
          }
          renderAll();
        } else {
          if (hiddenCount === 0) addLog('partisan', '🪂 Regroup: Partisan bands consolidated quietly.');
          advanceExecuteStep();
        }
      } else {
        executeRegroup(wildId, sub.selectedReserveId);
        advanceExecuteStep();
      }
    }
  }
}

function handleRailClick(railId) {
  const targets = getClickableTargets();
  if (!targets.rails.has(railId)) return;
  const sub = state.sub;

  if (sub.type === 'engineer' && sub.pointsLeft > 0) {
    state.rails[railId].cut = false;
    sub.pointsLeft--;
    addLog('axis', `🔧 Repaired railway <strong>${state.rails[railId].label}</strong>.`);
    const nextTargets = getClickableTargets();
    if (sub.pointsLeft <= 0 || (nextTargets.rails.size === 0 && nextTargets.towns.size === 0)) advanceExecuteStep();
    else renderAll();
  } else if (sub.type === 'sabotage') {
    state.rails[railId].cut = true;
    sub.cutRails.push(railId);
    addLog('partisan', `💥 <strong>SABOTAGE!</strong> Partisans blew the <strong>${state.rails[railId].label}</strong> rail line!`);
    const nextTargets = getClickableTargets();
    if (sub.cutRails.length >= 2 || nextTargets.rails.size === 0) advanceExecuteStep();
    else renderAll();
  }
}

function executeTownAssault(fromTownId, targetTownId, count) {
  const src = state.towns[fromTownId];
  const dst = state.towns[targetTownId];
  const isAdj = RAILS_CONFIG.some(r => (r.a === fromTownId && r.b === targetTownId) || (r.b === fromTownId && r.a === targetTownId));
  if (!isAdj || !src || !dst || src.garrisons <= 0 || dst.partisans.length === 0) return null;
  const moveCount = Math.min(3, Math.max(1, count || 1), src.garrisons);
  src.garrisons -= moveCount;
  dst.garrisons += moveCount;
  addLog('axis', `⚔️ Marched ${moveCount} Garrison(s) from <strong>${src.name}</strong> to assault <strong>${dst.name}</strong>!`);
  return resolveCombat({ locationType: 'town', id: targetTownId, attacker: 'axis', ambush: false });
}

function executeWildernessAssault(fromTownId, targetWildId, count) {
  const src = state.towns[fromTownId];
  const w = state.wilderness[targetWildId];
  if (!src || !w || !w.towns.includes(fromTownId) || src.garrisons <= 0 || !w.discs.some(d => d.revealed)) return null;
  const moveCount = Math.min(3, Math.max(1, count || 1), src.garrisons);
  src.garrisons -= moveCount;
  w.garrisons += moveCount;
  addLog('axis', `⚔️ Marched ${moveCount} Garrison(s) from <strong>${src.name}</strong> to assault revealed Partisans in <strong>${w.name}</strong>!`);
  return resolveCombat({ locationType: 'wilderness', id: targetWildId, attacker: 'axis', ambush: false });
}

// ============================================================================
// CORE ACTION & COMBAT RESOLVERS
// ============================================================================

function executeSweep(townId, wildId, count) {
  const t = state.towns[townId];
  const w = state.wilderness[wildId];
  const moved = Math.min(count, t.garrisons, 3);
  t.garrisons -= moved;
  w.garrisons += moved;

  let decoysCleared = 0;
  let fakeBaseCleared = false;
  const kept = [];
  w.discs.forEach(d => {
    if (d.kind === 'decoy') {
      d.revealed = false;
      state.partisanReserve.push(d);
      decoysCleared++;
    } else if (d.kind === 'fake_base') {
      // Fake Base is permanently removed, narrowing the Axis hunt!
      state.fakeBasesCleared++;
      fakeBaseCleared = true;
    } else {
      d.revealed = true;
      kept.push(d);
    }
  });
  w.discs = kept;

  // Sweep immediately destroys any UNGUARDED real Institution (0 Brigades in that Wilderness)!
  const hasBrigade = w.discs.some(d => d.strength > 0);
  const destroyedInst = [];
  if (!hasBrigade && w.garrisons > 0) {
    const unguarded = w.discs.filter(d => d.isInstitution);
    unguarded.forEach(inst => {
      w.discs = w.discs.filter(d => d.id !== inst.id);
      state.institutionsDestroyed.push(inst);
      destroyedInst.push(inst.label);
    });
    if (destroyedInst.length > 0) {
      state.liberation = Math.max(0, state.liberation - destroyedInst.length * 2);
    }
  }

  const foundNames = w.discs.map(d => d.label).join(', ') || 'nothing';
  const clearedParts = [];
  if (decoysCleared > 0) clearedParts.push(`${decoysCleared} Decoy(s)`);
  if (fakeBaseCleared) clearedParts.push('1 Fake Base 🏚️');
  const clearedStr = clearedParts.length > 0 ? `cleared ${clearedParts.join(' & ')}, ` : '';

  let msg = `Swept ${w.name} from ${t.name} with ${moved} Garrison(s): ${clearedStr}exposed ${foundNames}.`;
  let logHtml = `🔦 Swept <strong>${w.name}</strong> with ${moved} Garrison(s): ${clearedStr}exposed <strong>${foundNames}</strong>!`;
  if (destroyedInst.length > 0) {
    msg += ` Overran unguarded ${destroyedInst.join(', ')} (-${destroyedInst.length * 2} Lib)!`;
    logHtml += ` <strong>🔥 Overran unguarded ${destroyedInst.join(', ')} (-${destroyedInst.length * 2} Liberation morale shock)!</strong>`;
  }
  addLog('axis', logHtml);
  return msg;
}

function hideExposedRoundDiscsInClearWoods() {
  let hiddenCount = 0;
  Object.values(state.wilderness).forEach(w => {
    if (w.garrisons > 0) return;
    let changed = false;
    w.discs.forEach(d => {
      if (!d.isBase && d.revealed) {
        d.revealed = false;
        hiddenCount++;
        changed = true;
      }
    });
    if (changed) shuffleMobileDiscs(w);
  });
  return hiddenCount;
}

function shuffleMobileDiscs(w) {
  const bases = w.discs.filter(d => d.isBase);
  const mobile = w.discs.filter(d => !d.isBase);
  shuffleArray(mobile);
  w.discs = [...bases, ...mobile];
}

function executeRegroup(wildId, preferredReserveId, fallbackSlip) {
  const w = state.wilderness[wildId];
  const hiddenCount = hideExposedRoundDiscsInClearWoods();
  let unitMsg = '';
  let plainUnitMsg = '';

  if (state.partisanEliminated.length > 0) {
    // Recover strongest lost Brigade (Shock before regular) back to Reserve
    state.partisanEliminated.sort((a, b) => a.strength - b.strength);
    const rec = state.partisanEliminated.pop();
    rec.revealed = false;
    state.partisanReserve.push(rec);
    unitMsg = `recovered 1 lost <strong>${rec.label}</strong> to Reserve`;
    plainUnitMsg = `recovered 1 lost Brigade to Reserve`;
  } else {
    let resIdx = preferredReserveId
      ? state.partisanReserve.findIndex(d => d.id === preferredReserveId && !d.isBase)
      : -1;
    if (resIdx === -1) {
      resIdx = state.partisanReserve.findIndex(d => !d.isBase && d.strength > 0);
    }
    if (resIdx === -1) {
      resIdx = state.partisanReserve.findIndex(d => !d.isBase);
    }
    if (resIdx !== -1) {
      const [dep] = state.partisanReserve.splice(resIdx, 1);
      dep.revealed = false;
      w.discs.push(dep);
      unitMsg = `dropped 1 hidden Round Disc into <strong>${w.name}</strong>`;
      plainUnitMsg = `dropped 1 hidden Round Disc into ${w.name}`;
    } else if (fallbackSlip && typeof fallbackSlip === 'object' && fallbackSlip.fromWild && fallbackSlip.toWild && areWildernessNeighbors(fallbackSlip.fromWild, fallbackSlip.toWild)) {
      const srcW = state.wilderness[fallbackSlip.fromWild];
      const dIdx = srcW.discs.findIndex(d => !d.isBase && (!fallbackSlip.kind || d.kind === fallbackSlip.kind));
      if (dIdx !== -1) {
        const [disc] = srcW.discs.splice(dIdx, 1);
        disc.revealed = false;
        state.wilderness[fallbackSlip.toWild].discs.push(disc);
        unitMsg = `slipped 1 Round Disc from ${srcW.name} to <strong>${state.wilderness[fallbackSlip.toWild].name}</strong>`;
        plainUnitMsg = `slipped 1 Round Disc from ${srcW.name} to ${state.wilderness[fallbackSlip.toWild].name}`;
      }
    } else if (fallbackSlip === 'auto') {
      // Automatic heuristic AI fallback slip ONLY when explicitly requested ('auto'); never force-slip away from guarded Institutions!
      const donor = Object.values(state.wilderness).find(src => {
        const mobile = src.discs.filter(d => !d.isBase);
        const brigs = src.discs.filter(d => d.strength > 0).length;
        const guardsInst = src.discs.some(d => d.isInstitution);
        if (mobile.length === 0) return false;
        if (guardsInst && brigs <= 1) return false;
        return src.garrisons > 0 || src.rails.every(r => state.rails[r].cut);
      }) || Object.values(state.wilderness).find(src => src.discs.filter(d => !d.isBase).length > 1);
      if (donor) {
        const dst = Object.values(state.wilderness).find(cand =>
          areWildernessNeighbors(donor.id, cand.id) && cand.garrisons === 0
        ) || Object.values(state.wilderness).find(cand => areWildernessNeighbors(donor.id, cand.id));
        if (dst) {
          const guardsInst = donor.discs.some(d => d.isInstitution) && donor.discs.filter(d => d.strength > 0).length <= 1;
          const dIdx = donor.discs.findIndex(d => !d.isBase && (!guardsInst || d.strength === 0));
          if (dIdx !== -1) {
            const [disc] = donor.discs.splice(dIdx, 1);
            disc.revealed = false;
            dst.discs.push(disc);
            unitMsg = `slipped 1 Round Disc from ${donor.name} to <strong>${dst.name}</strong>`;
            plainUnitMsg = `slipped 1 Round Disc from ${donor.name} to ${dst.name}`;
          }
        }
      }
    }
  }

  const hidePart = hiddenCount > 0 ? `re-hid ${hiddenCount} exposed disc(s)` : '';
  const parts = [hidePart, unitMsg].filter(Boolean);
  const plainParts = [hidePart, plainUnitMsg].filter(Boolean);
  const body = parts.length > 0 ? parts.join(' & ') : 'bands consolidated quietly';
  const plainBody = plainParts.length > 0 ? plainParts.join(' & ') : 'bands consolidated quietly';

  addLog('partisan', `🪂 Regroup &amp; Resupply (${w.name}): ${body}.`);
  return `Regroup & Resupply (${w.name}): ${plainBody}.`;
}

function resolvePartisanAmbush(wildId, targetType, targetId) {
  const w = state.wilderness[wildId];
  const combatDiscs = w.discs.filter(d => d.strength > 0);
  if (combatDiscs.length === 0) return null;

  // Marching into an undefended empty Town liberates it immediately without combat!
  if (targetType === 'town' && isTownEmpty(targetId)) {
    const t = state.towns[targetId];
    const occupier = [...combatDiscs].sort((a, b) => a.strength - b.strength)[0];
    w.discs = w.discs.filter(d => d.id !== occupier.id);
    occupier.revealed = true;
    t.partisans.push(occupier);
    t.bunker = false;
    addLog('partisan', `★ Partisans marched from <strong>${w.name}</strong> into undefended <strong>${t.name}</strong> and liberated it!`);
    return {
      isCombat: false,
      liberated: true,
      summary: `Marched from ${w.name} into undefended ${t.name} and liberated it!`,
      callout: '★ LIBERATED!',
    };
  }

  // Pick up to 3 strongest combat units in that wilderness
  const fighters = [...combatDiscs].sort((a, b) => b.strength - a.strength).slice(0, 3);
  fighters.forEach(d => { d.revealed = true; });

  if (targetType === 'wilderness') {
    return resolveCombat({
      locationType: 'wilderness',
      id: wildId,
      attacker: 'partisan',
      ambush: true,
      activeFighters: fighters,
    });
  } else {
    // Attacking adjacent Axis-occupied Town from Wilderness
    return resolveCombat({
      locationType: 'town_ambush',
      id: targetId,
      sourceWildId: wildId,
      attacker: 'partisan',
      ambush: true,
      activeFighters: fighters,
    });
  }
}

function rollBattleDice(atkCap, defCap) {
  if (state.rules.combat === 'diceless') {
    const atkRoll = Math.min(3, Math.max(1, Math.ceil(atkCap * 0.75)));
    const defRoll = Math.min(2, Math.floor(defCap * 0.5));
    return { dHigh: atkRoll, dLow: defRoll, text: `Diceless (${atkRoll} / ${defRoll})` };
  }
  const r1 = Math.floor(Math.random() * 4); // 0..3
  const r2 = Math.floor(Math.random() * 4); // 0..3
  const dHigh = Math.max(r1, r2);
  const dLow = Math.min(r1, r2);
  return { dHigh, dLow, text: `Rolled [${dHigh}, ${dLow}]` };
}

function resolveCombat({ locationType, id, sourceWildId, attacker, ambush, activeFighters }) {
  let cover = 0;
  let partisanCombatants = [];
  let locName = '';

  if (locationType === 'wilderness') {
    const w = state.wilderness[id];
    locName = w.name;
    partisanCombatants = activeFighters || w.discs.filter(d => d.revealed && d.strength > 0);
  } else if (locationType === 'town') {
    const t = state.towns[id];
    locName = t.name;
    partisanCombatants = t.partisans.filter(d => d.strength > 0);
  } else if (locationType === 'town_ambush') {
    const t = state.towns[id];
    locName = t.name;
    cover = 1 + (t.bunker ? 1 : 0);
    partisanCombatants = activeFighters;
  }

  let preHitsToAxis = ambush ? 1 : 0;
  let coverAbsorbed = Math.min(cover, preHitsToAxis);
  cover -= coverAbsorbed;
  preHitsToAxis -= coverAbsorbed;

  let axisKilledPre = applyHitsToAxis(locationType === 'wilderness' ? state.wilderness[id] : state.towns[id], preHitsToAxis);

  // Recompute surviving Axis strength for dice roll
  const currAxisNode = locationType === 'wilderness' ? state.wilderness[id] : state.towns[id];
  const axisStr = currAxisNode.garrisons;
  const partStr = partisanCombatants.reduce((s, d) => s + d.strength, 0);

  const atkCap = attacker === 'partisan' ? partStr : axisStr;
  const defCap = attacker === 'partisan' ? axisStr : partStr;
  const dice = rollBattleDice(atkCap, defCap);

  let rawHitsToAxis = attacker === 'partisan' ? Math.min(dice.dHigh, partStr) : Math.min(dice.dLow, partStr);
  let rawHitsToPart = attacker === 'axis' ? Math.min(dice.dHigh, axisStr) : Math.min(dice.dLow, axisStr);

  // Remaining Town/Bunker cover absorbs rolled hits against Axis
  const rolledAbsorbed = Math.min(cover, rawHitsToAxis);
  rawHitsToAxis -= rolledAbsorbed;

  const axisKilledRoll = applyHitsToAxis(currAxisNode, rawHitsToAxis);
  const totalAxisKilled = axisKilledPre + axisKilledRoll;

  // Apply hits to Partisans (Franja Hospital saves 1 Brigade/round in Wilderness battles only, when it actually prevents a loss!)
  let partKilled = 0;
  let franjaSaved = false;
  if (
    locationType === 'wilderness' &&
    rawHitsToPart > 0 &&
    partisanCombatants.length > 0 &&
    rawHitsToPart <= partisanCombatants.length &&
    isInstitutionAliveOnMap('inst_franja') &&
    !state.franjaUsedThisRound
  ) {
    rawHitsToPart--;
    state.franjaUsedThisRound = true;
    franjaSaved = true;
  }

  // Sort weakest combat brigades first for casualties
  const casualtyOrder = [...partisanCombatants].sort((a, b) => a.strength - b.strength);
  for (let i = 0; i < rawHitsToPart && casualtyOrder.length > 0; i++) {
    const victim = casualtyOrder.shift();
    removePartisanCombatant(locationType, id, sourceWildId, victim);
    partKilled++;
  }

  // Check Institution destruction or Town liberation (NO auto-hide after Ambush — fighters stay revealed until Regroup or Slip!)
  let instDestroyedNames = [];
  let liberatedTownName = null;
  if (locationType === 'wilderness') {
    const w = state.wilderness[id];
    const remainingBrigades = w.discs.filter(d => d.strength > 0).length;
    if (w.garrisons > 0 && remainingBrigades === 0) {
      const exposedInst = w.discs.filter(d => d.isInstitution && d.revealed);
      exposedInst.forEach(inst => {
        w.discs = w.discs.filter(d => d.id !== inst.id);
        state.institutionsDestroyed.push(inst);
        instDestroyedNames.push(inst.label);
      });
      if (instDestroyedNames.length > 0) {
        state.liberation = Math.max(0, state.liberation - instDestroyedNames.length * 2);
      }
    }
  } else if (locationType === 'town_ambush') {
    const t = state.towns[id];
    const w = state.wilderness[sourceWildId];
    const survivors = w.discs.filter(d => activeFighters.some(f => f.id === d.id));
    if (t.garrisons === 0 && survivors.length > 0) {
      // Liberate the Town! Move 1 surviving Brigade in; remaining attackers stay revealed in Wilderness until Regroup/Slip
      const occupier = [...survivors].sort((a, b) => a.strength - b.strength)[0];
      w.discs = w.discs.filter(d => d.id !== occupier.id);
      occupier.revealed = true;
      t.partisans.push(occupier);
      t.bunker = false;
      liberatedTownName = t.name;
    }
  }

  let summary = `⚔️ <strong>Battle at ${locName}</strong> (${dice.text}): Axis lost <strong>${totalAxisKilled}</strong>, Partisans lost <strong>${partKilled}</strong>.`;
  if (coverAbsorbed + rolledAbsorbed > 0) summary += ` (Town/Bunker absorbed ${coverAbsorbed + rolledAbsorbed}).`;
  if (franjaSaved) summary += ` <strong>🏥 Franja Hospital saved 1 Brigade!</strong>`;
  if (instDestroyedNames.length > 0) {
    summary += ` <strong>🔥 Destroyed: ${instDestroyedNames.join(', ')} (-${instDestroyedNames.length * 2} Liberation morale shock)!</strong>`;
  }
  addLog('combat', summary);

  // Log Town liberation AFTER battle so newest-at-top reads chronologically!
  if (liberatedTownName) {
    addLog('partisan', `★ Partisans liberated <strong>${liberatedTownName}</strong>!`);
  }

  let plainSummary = `Battle at ${locName} (${dice.text}): Axis -${totalAxisKilled}, Partisans -${partKilled}.`;
  if (franjaSaved) plainSummary += ' Franja saved 1!';
  if (instDestroyedNames.length > 0) plainSummary += ` Destroyed ${instDestroyedNames.join(', ')} (-${instDestroyedNames.length * 2} Lib)!`;
  if (liberatedTownName) plainSummary += ` Liberated ${liberatedTownName}!`;

  return {
    isCombat: true,
    liberated: !!liberatedTownName,
    summary: plainSummary,
    callout: liberatedTownName ? '★ LIBERATED!' : `⚔️ -${totalAxisKilled}A / -${partKilled}P`,
  };
}

function applyHitsToAxis(node, hits) {
  let killed = 0;
  while (hits > 0 && node.garrisons > 0) {
    node.garrisons--;
    state.axisReserveGarrisons++;
    hits--;
    killed++;
  }
  return killed;
}

function removePartisanCombatant(locationType, id, sourceWildId, victim) {
  victim.revealed = false;
  state.partisanEliminated.push(victim);
  if (locationType === 'wilderness') {
    state.wilderness[id].discs = state.wilderness[id].discs.filter(d => d.id !== victim.id);
  } else if (locationType === 'town') {
    state.towns[id].partisans = state.towns[id].partisans.filter(d => d.id !== victim.id);
  } else if (locationType === 'town_ambush') {
    state.wilderness[sourceWildId].discs = state.wilderness[sourceWildId].discs.filter(d => d.id !== victim.id);
  }
}

// ============================================================================
// PHASE 3: END OF ROUND & COOLDOWN SELECTION
// ============================================================================

function runEndOfRound() {
  if (checkImmediateVictory()) return;

  const supplied = getSuppliedTowns();
  const adriaticOpen = supplied.has('postojna');
  const balkanOpen = supplied.has('zidani_most');

  let supplyDelta = 0;
  let libDelta = 0;
  const notes = [];

  if (!adriaticOpen) {
    supplyDelta -= 1;
    libDelta += 1;
    notes.push('Adriatic Rail CUT (-1 Supply, +1 Lib)');
  }
  if (!balkanOpen) {
    supplyDelta -= 1;
    libDelta += 1;
    notes.push('Balkan Rail CUT (-1 Supply, +1 Lib)');
  }
  if (adriaticOpen && balkanOpen) {
    if (state.rules.supplyRegen) {
      supplyDelta += 1;
      notes.push('Both Corridors OPEN (+1 Supply)');
    } else {
      notes.push('Both Corridors OPEN (Supply holds)');
    }
  }

  if (isInstitutionAliveOnMap('inst_press')) {
    libDelta += 1;
    notes.push('📰 Printing Press (+1 Lib)');
  }

  const heldTowns = Object.values(state.towns).filter(t => isTownPartisanControlled(t.id));
  if (heldTowns.length > 0) {
    libDelta += 1;
    notes.push(`Liberated Town${heldTowns.length > 1 ? 's' : ''}: ${heldTowns.map(t => t.name).join(', ')} (+1 Lib cap)`);
  }

  state.supply = Math.max(0, Math.min(state.maxSupply, state.supply + supplyDelta));
  state.liberation = Math.min(state.targetLiberation, state.liberation + libDelta);
  state.lastRoundSummary = notes.join(' • ');

  addLog('system', `<strong>End of Round ${state.round}:</strong> ${state.lastRoundSummary}`);

  if (checkImmediateVictory()) return;

  if (isLjubljanaSevered()) {
    endGame('partisan', 'Ljubljana is completely severed from all Border Anchors at round end!');
    return;
  }

  if (state.round >= state.maxRounds) {
    endGame('axis', `End of Round ${state.maxRounds}: Axis held the Slovenia rail corridors with Supply at ${state.supply}!`);
    return;
  }

  // Enter Cooldown Selection Phase
  startCooldownPhase();
}

function startCooldownPhase() {
  if (state.rules.cooldown === 'slot2' || state.rules.cooldown === 'slot3' || state.rules.cooldown === 'slot1') {
    const idx = state.rules.cooldown === 'slot1' ? 0 : 1;
    const slotNum = idx + 1;
    state.axisCooldown = state.axisSlots[idx];
    state.partisanCooldown = state.partisanSlots[idx];
    const aName = AXIS_ORDERS.find(o => o.id === state.axisCooldown).short;
    const pName = PARTISAN_ORDERS.find(o => o.id === state.partisanCooldown).short;
    addLog('system', `❄️ Slot #${slotNum} Auto-Cooldown: Axis rested <strong>${aName}</strong>, Partisans rested <strong>${pName}</strong> for Round ${state.round + 1}.`);
    state.round++;
    const initWho = getFirstFactionThisRound() === 'axis' ? '⬛ Axis acts first' : '★ Partisans act first';
    addLog('system', `<strong>Round ${state.round} Begins</strong> (${initWho}).`);
    startPlotPhase();
    return;
  }

  state.phase = 'cooldown';
  const opponentPicks = state.rules.cooldown === 'opponent';
  state.cooldownQueue = [
    { picker: opponentPicks ? 'partisan' : 'axis', targetFaction: 'axis' },
    { picker: opponentPicks ? 'axis' : 'partisan', targetFaction: 'partisan' },
  ];
  processNextCooldownQueue();
}

function processNextCooldownQueue() {
  if (state.cooldownQueue.length === 0) {
    state.round++;
    const initWho = getFirstFactionThisRound() === 'axis' ? '⬛ Axis acts first' : '★ Partisans act first';
    addLog('system', `<strong>Round ${state.round} Begins</strong> (${initWho}).`);
    startPlotPhase();
    return;
  }

  const current = state.cooldownQueue[0];
  renderAll();

  if (!isHumanFaction(current.picker)) {
    aiTimer = setTimeout(() => {
      const slots = current.targetFaction === 'axis' ? state.axisSlots : state.partisanSlots;
      const anyCut = Object.values(state.rails).some(r => r.cut);
      // If picking own cooldown, rest least essential; if opponent's, lock strongest!
      const priority = current.targetFaction === 'axis'
        ? (anyCut ? ['engineer', 'sweep', 'assault', 'rail_transit'] : ['sweep', 'engineer', 'assault', 'rail_transit'])
        : ['sabotage', 'ambush', 'muster_slip', 'regroup'];
      let chosen = slots[0];
      if (current.picker === current.targetFaction) {
        // Self picks: pick lowest priority (last in priority list)
        chosen = [...slots].sort((a, b) => priority.indexOf(b) - priority.indexOf(a))[0];
      } else {
        // Opponent locks: pick highest priority (first in priority list)
        chosen = [...slots].sort((a, b) => priority.indexOf(a) - priority.indexOf(b))[0];
      }
      applyCooldownChoice(current.targetFaction, chosen);
    }, 550);
  }
}

function handleCooldownSlotClick(faction, slotIdx) {
  if (state.phase !== 'cooldown' || state.cooldownQueue.length === 0) return;
  const current = state.cooldownQueue[0];
  if (current.targetFaction !== faction || !isHumanFaction(current.picker)) return;

  const slots = faction === 'axis' ? state.axisSlots : state.partisanSlots;
  const chosenOrder = slots[slotIdx];
  if (!chosenOrder) return;
  applyCooldownChoice(faction, chosenOrder);
}

function applyCooldownChoice(targetFaction, orderId) {
  if (targetFaction === 'axis') state.axisCooldown = orderId;
  else state.partisanCooldown = orderId;

  const orderList = targetFaction === 'axis' ? AXIS_ORDERS : PARTISAN_ORDERS;
  const name = orderList.find(o => o.id === orderId).short;
  addLog(targetFaction, `❄️ <strong>${name}</strong> placed on Cooldown for Round ${state.round + 1}.`);

  state.cooldownQueue.shift();
  processNextCooldownQueue();
}

// ============================================================================
// TACTICAL AI OPPONENT (AXIS & PARTISANS)
// ============================================================================

function aiPlotOrders(faction) {
  if (faction === 'axis') {
    const avail = AXIS_ORDERS.map(o => o.id).filter(id => id !== state.axisCooldown);
    const cutCount = Object.values(state.rails).filter(r => r.cut).length;
    const revealedInWoods = Object.values(state.wilderness).some(w =>
      w.discs.some(d => d.revealed) && (w.garrisons > 0 || w.towns.some(tId => state.towns[tId].garrisons > 0))
    );
    const partisanTowns = Object.values(state.towns).filter(t => hasPartisansInTown(t.id)).length;
    const scored = avail.map(id => {
      let s = Math.random() * 2;
      if (id === 'engineer' && cutCount > 0) s += 8 + cutCount * 2;
      if (id === 'assault' && (revealedInWoods || partisanTowns > 0)) s += 9 + partisanTowns * 2;
      if (id === 'sweep') s += 6.5;
      if (id === 'rail_transit') s += 5 + (state.axisReserveGarrisons > 0 ? 2.5 : 0);
      if (id === 'assault' && !revealedInWoods && partisanTowns === 0) s += 1;
      return { id, s };
    }).sort((a, b) => b.s - a.s);

    const picked = scored.slice(0, 2).map(x => x.id);
    const seqOrder = ['rail_transit', 'sweep', 'assault', 'engineer'];
    picked.sort((a, b) => seqOrder.indexOf(a) - seqOrder.indexOf(b));
    if (state.rules.cooldown === 'slot2' && cutCount === 0 && picked[1] === 'engineer') {
      picked.reverse();
    }
    state.axisSlots = picked;
  } else {
    const avail = PARTISAN_ORDERS.map(o => o.id).filter(id => id !== state.partisanCooldown);
    const exposedAny = Object.values(state.wilderness).some(w => w.garrisons === 0 && w.discs.some(d => !d.isBase && d.revealed));
    const uncutRails = Object.values(state.rails).filter(r => canSabotageRail(r.id)).length;

    const scored = avail.map(id => {
      let s = Math.random() * 2;
      if (id === 'sabotage' && uncutRails > 0) s += 9;
      if (id === 'ambush') s += 6.5;
      if (id === 'muster_slip') s += 6.5;
      if (id === 'regroup' && (state.partisanEliminated.length > 0 || exposedAny)) s += 7.5;
      return { id, s };
    }).sort((a, b) => b.s - a.s);

    const picked = scored.slice(0, 2).map(x => x.id);
    const seqOrder = ['muster_slip', 'regroup', 'sabotage', 'ambush'];
    picked.sort((a, b) => seqOrder.indexOf(a) - seqOrder.indexOf(b));
    state.partisanSlots = picked;
  }
}

function aiExecuteCurrentOrder(faction, orderId, orderObj) {
  if (state.gameOver || state.phase !== 'execute') return;
  const supplied = getSuppliedTowns();
  const hl = { towns: [], wilds: [], rails: [], callouts: [], isCombat: false };
  let summary = '';

  const addTownCallout = (tId, text, kind) => {
    const t = state.towns[tId];
    hl.towns.push(tId);
    hl.callouts.push({ x: t.x, y: Math.max(24, t.y - 44), text, kind });
  };
  const addWildCallout = (wId, text, kind) => {
    const w = state.wilderness[wId];
    hl.wilds.push(wId);
    hl.callouts.push({ x: w.x, y: Math.max(24, w.y - 54), text, kind });
  };
  const addRailCallout = (rId, text, kind) => {
    const mid = getRailMidpoint(rId);
    hl.rails.push(rId);
    hl.callouts.push({ x: mid.x, y: Math.max(24, mid.y - 24), text, kind });
  };

  if (faction === 'axis') {
    if (orderId === 'rail_transit') {
      const actions = [];
      if (state.axisReserveGarrisons > 0) {
        const entry = !hasPartisansInTown('jesenice') ? 'jesenice' : (!hasPartisansInTown('maribor') ? 'maribor' : null);
        if (entry) {
          state.axisReserveGarrisons--;
          state.towns[entry].garrisons++;
          addLog('axis', `Deployed +1 Reserve Garrison at <strong>${state.towns[entry].name}</strong>.`);
          actions.push(`+1 Garrison at ${state.towns[entry].name}`);
          addTownCallout(entry, '+1 GARRISON', 'axis');
        }
      }
      // Pull back garrisons idle in empty wilderness
      Object.values(state.wilderness).forEach(w => {
        if (w.garrisons > 0 && w.discs.length === 0) {
          const dst = w.towns.find(t => !hasPartisansInTown(t));
          if (dst) {
            state.towns[dst].garrisons += w.garrisons;
            addLog('axis', `Withdrew ${w.garrisons} Garrison(s) from ${w.name} to ${state.towns[dst].name}.`);
            actions.push(`withdrew to ${state.towns[dst].name}`);
            addTownCallout(dst, '🚂 REINFORCED', 'axis');
            w.garrisons = 0;
          }
        }
      });
      // Pass 1: Ensure every Border Anchor & Ljubljana has at least 1 defender (works along any unbroken rails!)
      const coreHubs = ['ljubljana', 'jesenice', 'maribor', 'postojna', 'zidani_most'];
      Object.keys(state.towns).forEach(tId => {
        if (hasPartisansInTown(tId)) return;
        const minKeep = tId === 'ljubljana' ? 2 : 1;
        while (state.towns[tId].garrisons > minKeep) {
          const comp = getConnectedTownComponent(tId);
          const emptyCore = coreHubs.find(h => h !== tId && comp.has(h) && !hasPartisansInTown(h) && state.towns[h].garrisons === 0);
          if (!emptyCore) break;
          state.towns[tId].garrisons--;
          state.towns[emptyCore].garrisons++;
          addLog('axis', `Shifted 1 Garrison by rail from ${state.towns[tId].name} to ${state.towns[emptyCore].name}.`);
          actions.push(`${state.towns[tId].name} → ${state.towns[emptyCore].name}`);
          addTownCallout(emptyCore, '🚂 GARRISONED', 'axis');
        }
      });
      // Pass 2: Build 2–3 Garrison sweep/defense stacks at Ljubljana, Zidani Most, Postojna from 3+ stacks
      Object.keys(state.towns).forEach(tId => {
        if (hasPartisansInTown(tId)) return;
        const minKeep = tId === 'ljubljana' ? 3 : 2;
        while (state.towns[tId].garrisons > minKeep) {
          const comp = getConnectedTownComponent(tId);
          const needy = ['ljubljana', 'zidani_most', 'postojna', 'jesenice', 'maribor'].find(h => h !== tId && comp.has(h) && !hasPartisansInTown(h) && state.towns[h].garrisons < 2);
          if (!needy) break;
          state.towns[tId].garrisons--;
          state.towns[needy].garrisons++;
          addLog('axis', `Shifted 1 Garrison by rail from ${state.towns[tId].name} to ${state.towns[needy].name}.`);
          actions.push(`${state.towns[tId].name} → ${state.towns[needy].name}`);
          addTownCallout(needy, '🚂 SHIFTED', 'axis');
        }
      });
      summary = actions.length > 0 ? actions.join('; ') + '.' : 'Held rail positions.';
    } else if (orderId === 'sweep') {
      let best = null;
      let bestScore = -1;
      Object.keys(state.towns).forEach(tId => {
        const t = state.towns[tId];
        // Always keep at least 1 Garrison in Ljubljana (prefer 2) and 1 on Border Anchors
        const keep = (t.id === 'ljubljana' || (t.isBorderAnchor && t.garrisons > 1)) ? 1 : 0;
        const sendable = Math.min(3, t.garrisons - keep);
        if (sendable <= 0) return;
        Object.values(state.wilderness).forEach(w => {
          if (!w.towns.includes(tId) || w.discs.length === 0) return;
          const hiddenBaseBonus = w.discs.some(d => d.isBase && !d.revealed) ? 8 : 0;
          const hiddenCount = w.discs.filter(d => !d.revealed).length;
          const anchorPenalty = (t.isBorderAnchor && t.garrisons === sendable) ? -8 : 0;
          const score = hiddenBaseBonus + hiddenCount * 3 + w.discs.length + sendable * 6 + anchorPenalty;
          if (score > bestScore) {
            bestScore = score;
            best = { tId, wId: w.id, count: sendable };
          }
        });
      });
      if (best) {
        summary = executeSweep(best.tId, best.wId, best.count);
        hl.towns.push(best.tId);
        addWildCallout(best.wId, '🔦 SWEPT!', 'axis');
      } else {
        addLog('axis', 'No valid Sweep targets available.');
        summary = 'No valid Sweep targets available.';
      }
    } else if (orderId === 'assault') {
      // Prioritize exposed Institutions (in-place OR marched from adjacent Axis Town!), contested Towns, Partisan Towns, or revealed Brigades
      const contestedTown = Object.values(state.towns).find(t => t.garrisons > 0 && t.partisans.length > 0);
      const pTown = Object.values(state.towns)
        .filter(t => t.partisans.length > 0 && t.garrisons === 0 && hasAdjacentAxisGarrison(t.id))
        .sort((a, b) => (b.isSupplySource ? 1 : 0) - (a.isSupplySource ? 1 : 0))[0];
      const targetWInPlace = Object.values(state.wilderness)
        .filter(w => w.garrisons > 0 && w.discs.some(d => d.revealed))
        .sort((a, b) => {
          const aInst = a.discs.some(d => d.isInstitution && d.revealed) ? 1 : 0;
          const bInst = b.discs.some(d => d.isInstitution && d.revealed) ? 1 : 0;
          if (bInst !== aInst) return bInst - aInst;
          return b.garrisons - a.garrisons;
        })[0];
      // Also check launching a fresh Assault from an adjacent Axis Town into a Revealed Wilderness (especially one with a revealed Institution!)
      let adjWildStrike = null;
      Object.values(state.wilderness)
        .filter(w => w.discs.some(d => d.revealed))
        .sort((a, b) => (b.discs.some(d => d.isInstitution && d.revealed) ? 1 : 0) - (a.discs.some(d => d.isInstitution && d.revealed) ? 1 : 0))
        .forEach(w => {
          if (adjWildStrike) return;
          let bestT = null; let bestSend = 0;
          w.towns.forEach(tId => {
            const t = state.towns[tId];
            if (hasPartisansInTown(tId) || t.garrisons <= 0) return;
            const keep = (t.id === 'ljubljana' || (t.isBorderAnchor && t.garrisons > 1)) ? 1 : 0;
            const send = Math.min(3, t.garrisons - keep);
            if (send > bestSend) { bestSend = send; bestT = tId; }
          });
          if (bestT && bestSend >= 2) adjWildStrike = { fromTown: bestT, wildId: w.id, count: bestSend, hasInst: w.discs.some(d => d.isInstitution && d.revealed) };
        });

      const hasExposedInstInPlace = targetWInPlace && targetWInPlace.discs.some(d => d.isInstitution && d.revealed);
      if (hasExposedInstInPlace) {
        const res = resolveCombat({ locationType: 'wilderness', id: targetWInPlace.id, attacker: 'axis', ambush: false });
        summary = res.summary;
        hl.isCombat = true;
        addWildCallout(targetWInPlace.id, res.callout, 'combat');
      } else if (adjWildStrike && adjWildStrike.hasInst) {
        const res = executeWildernessAssault(adjWildStrike.fromTown, adjWildStrike.wildId, adjWildStrike.count);
        summary = res ? res.summary : `Assaulted ${state.wilderness[adjWildStrike.wildId].name}.`;
        hl.isCombat = true;
        hl.towns.push(adjWildStrike.fromTown);
        addWildCallout(adjWildStrike.wildId, res ? res.callout : '⚔️ ASSAULT', 'combat');
      } else if (contestedTown) {
        const res = resolveCombat({ locationType: 'town', id: contestedTown.id, attacker: 'axis', ambush: false });
        summary = res.summary;
        hl.isCombat = true;
        addTownCallout(contestedTown.id, res.callout, 'combat');
      } else if (pTown) {
        const res = handleTownClickForAI_Assault(pTown.id);
        summary = res ? res.summary : `Assaulted ${pTown.name}.`;
        hl.isCombat = true;
        addTownCallout(pTown.id, res ? res.callout : '⚔️ ASSAULT', 'combat');
      } else if (targetWInPlace) {
        const res = resolveCombat({ locationType: 'wilderness', id: targetWInPlace.id, attacker: 'axis', ambush: false });
        summary = res.summary;
        hl.isCombat = true;
        addWildCallout(targetWInPlace.id, res.callout, 'combat');
      } else if (adjWildStrike) {
        const res = executeWildernessAssault(adjWildStrike.fromTown, adjWildStrike.wildId, adjWildStrike.count);
        summary = res ? res.summary : `Assaulted ${state.wilderness[adjWildStrike.wildId].name}.`;
        hl.isCombat = true;
        hl.towns.push(adjWildStrike.fromTown);
        addWildCallout(adjWildStrike.wildId, res ? res.callout : '⚔️ ASSAULT', 'combat');
      } else {
        addLog('axis', 'No exposed Partisan forces in range for Assault.');
        summary = 'No exposed Partisan forces in range for Assault.';
      }
    } else if (orderId === 'engineer') {
      const acts = [];
      let pts = 2;
      while (pts > 0) {
        const curSup = getSuppliedTowns();
        const cutRail = Object.values(state.rails).find(r => r.cut && isRailAdjacentToSuppliedAxis(r.id, curSup));
        if (cutRail) {
          cutRail.cut = false;
          pts--;
          addLog('axis', `🔧 Repaired railway <strong>${cutRail.label}</strong>.`);
          addRailCallout(cutRail.id, '🔧 REPAIRED', 'axis');
          acts.push(`repaired ${cutRail.label}`);
          continue;
        }
        if (state.axisReserveBunkers > 0) {
          const fortTarget = ['postojna', 'zidani_most', 'ljubljana', 'celje', 'jesenice', 'maribor'].find(
            tId => curSup.has(tId) && !state.towns[tId].bunker && isTownAxisControlled(tId)
          );
          if (fortTarget) {
            state.towns[fortTarget].bunker = true;
            state.axisReserveBunkers--;
            pts--;
            addLog('axis', `🛡️ Built a Bunker in <strong>${state.towns[fortTarget].name}</strong>.`);
            addTownCallout(fortTarget, '🛡️ BUNKER', 'axis');
            acts.push(`built Bunker in ${state.towns[fortTarget].name}`);
            continue;
          }
        }
        break;
      }
      summary = acts.length > 0 ? acts.join('; ') + '.' : 'No rails to repair or Bunkers to build.';
    }
  } else {
    // Partisan AI
    if (orderId === 'muster_slip') {
      const acts = [];
      const mobileRes = state.partisanReserve.filter(d => !d.isBase).sort((a, b) => b.strength - a.strength);
      // Prioritize reinforcing Wildernesses with exposed or lightly guarded real Institutions, then uncut rail zones
      const safeWilds = Object.values(state.wilderness).sort((a, b) => {
        const aNeedGuard = a.discs.some(d => d.isInstitution) && a.discs.filter(d => d.strength > 0).length < 2 ? 1 : 0;
        const bNeedGuard = b.discs.some(d => d.isInstitution) && b.discs.filter(d => d.strength > 0).length < 2 ? 1 : 0;
        if (bNeedGuard !== aNeedGuard) return bNeedGuard - aNeedGuard;
        if (a.garrisons !== b.garrisons) return a.garrisons - b.garrisons;
        const aUncut = a.rails.filter(rId => !state.rails[rId].cut).length;
        const bUncut = b.rails.filter(rId => !state.rails[rId].cut).length;
        if (bUncut !== aUncut) return bUncut - aUncut;
        return a.discs.length - b.discs.length;
      });
      for (let i = 0; i < 2 && mobileRes.length > 0 && i < safeWilds.length; i++) {
        const disc = mobileRes.shift();
        state.partisanReserve = state.partisanReserve.filter(d => d.id !== disc.id);
        disc.revealed = false;
        safeWilds[i].discs.push(disc);
        addLog('partisan', `Mustered a hidden Round Disc in <strong>${safeWilds[i].name}</strong>.`);
        acts.push(`mustered in ${safeWilds[i].name}`);
        addWildCallout(safeWilds[i].id, '🌲 MUSTERED', 'partisan');
      }

      let slipsLeft = isInstitutionAliveOnMap('inst_base20') ? 3 : 2;
      // 1) Reinforce any threatened/exposed real Institution by slipping a Brigade INTO it (Square Bases NEVER move!)
      const threatenedInstW = Object.values(state.wilderness).find(w =>
        w.discs.some(d => d.isInstitution) &&
        (w.garrisons > 0 || w.discs.some(d => d.isInstitution && d.revealed)) &&
        w.discs.filter(d => d.strength > 0).length < 2
      );
      if (slipsLeft > 0 && threatenedInstW) {
        const donor = Object.values(state.wilderness).find(w =>
          areWildernessNeighbors(w.id, threatenedInstW.id) &&
          w.discs.filter(d => d.strength > 0).length > (w.discs.some(d => d.isInstitution) ? 1 : 0)
        );
        if (donor) {
          const brig = donor.discs.find(d => !d.isBase && d.strength > 0);
          if (brig) {
            donor.discs = donor.discs.filter(d => d.id !== brig.id);
            brig.revealed = false;
            threatenedInstW.discs.push(brig);
            slipsLeft--;
            addLog('partisan', `Slipped a hidden Round Disc from ${donor.name} to reinforce ${threatenedInstW.name}.`);
            acts.push(`slipped ${donor.name} → ${threatenedInstW.name}`);
            addWildCallout(threatenedInstW.id, '🌲 SLIPPED', 'partisan');
          }
        }
      }
      // 2) Reposition idle Brigade from a Wilderness with no uncut rails to one bordering uncut rails
      if (slipsLeft > 0) {
        const deadZone = Object.values(state.wilderness).find(w =>
          w.garrisons === 0 &&
          w.discs.filter(d => d.strength > 0).length > (w.discs.some(d => d.isInstitution) ? 1 : 0) &&
          w.rails.every(rId => state.rails[rId].cut)
        );
        if (deadZone) {
          const activeNeighbor = Object.values(state.wilderness).find(w =>
            areWildernessNeighbors(deadZone.id, w.id) &&
            w.garrisons === 0 &&
            w.rails.some(rId => !state.rails[rId].cut)
          );
          if (activeNeighbor) {
            const brig = deadZone.discs.find(d => !d.isBase && d.strength > 0);
            if (brig) {
              deadZone.discs = deadZone.discs.filter(d => d.id !== brig.id);
              brig.revealed = false;
              activeNeighbor.discs.push(brig);
              slipsLeft--;
              addLog('partisan', `Slipped a hidden Round Disc from ${deadZone.name} into ${activeNeighbor.name}.`);
              acts.push(`slipped ${deadZone.name} → ${activeNeighbor.name}`);
              addWildCallout(activeNeighbor.id, '🌲 SLIPPED', 'partisan');
            }
          }
        }
      }
      summary = acts.length > 0 ? acts.join('; ') + '.' : 'Partisan bands shifted quietly.';
    } else if (orderId === 'sabotage') {
      const priorityRails = ['r_lju_pos', 'r_gor_pos', 'r_lju_zid', 'r_cel_zid', 'r_jes_lju', 'r_mar_cel', 'r_nov_zid', 'r_lju_nov', 'r_jes_gor'];
      const pick1 = priorityRails.find(rId => canSabotageRail(rId));
      if (pick1) {
        state.rails[pick1].cut = true;
        addLog('partisan', `💥 <strong>SABOTAGE!</strong> Partisans cut <strong>${state.rails[pick1].label}</strong>!`);
        addRailCallout(pick1, '💥 SABOTAGED!', 'combat');
        const cutNames = [state.rails[pick1].label];
        const pick2 = priorityRails.find(rId => !state.rails[rId].cut && canSabotageRailPair(pick1, rId));
        if (pick2) {
          state.rails[pick2].cut = true;
          addLog('partisan', `💥 <strong>COORDINATED SABOTAGE!</strong> Partisans also cut <strong>${state.rails[pick2].label}</strong>!`);
          addRailCallout(pick2, '💥 SABOTAGED!', 'combat');
          cutNames.push(state.rails[pick2].label);
        }
        summary = `Cut ${cutNames.join(' & ')}!`;
      } else {
        addLog('partisan', 'No valid rail segments in reach to Sabotage.');
        summary = 'No valid rail segments in reach to Sabotage.';
      }
    } else if (orderId === 'ambush') {
      // 1) First check for any undefended EMPTY Town bordering a Wilderness with a Brigade!
      const townPriority = ['ljubljana', 'postojna', 'zidani_most', 'jesenice', 'maribor', 'celje', 'gorica', 'novo_mesto'];
      let done = false;
      for (const tId of townPriority) {
        if (!isTownEmpty(tId)) continue;
        const srcW = Object.values(state.wilderness).find(w =>
          w.towns.includes(tId) &&
          w.discs.filter(d => d.strength > 0).length > (w.discs.some(d => d.isInstitution) ? 1 : 0)
        ) || Object.values(state.wilderness).find(w => w.towns.includes(tId) && w.discs.some(d => d.strength > 0));
        if (srcW) {
          const res = resolvePartisanAmbush(srcW.id, 'town', tId);
          summary = res.summary;
          hl.wilds.push(srcW.id);
          addTownCallout(tId, res.callout, 'partisan');
          done = true;
          break;
        }
      }
      // 2) Otherwise ambush Garrisons in Wilderness or lightly held Towns
      if (!done) {
        for (const w of Object.values(state.wilderness)) {
          const str = w.discs.reduce((s, d) => s + d.strength, 0);
          if (str === 0) continue;
          if (w.garrisons > 0 && str >= w.garrisons) {
            const res = resolvePartisanAmbush(w.id, 'wilderness', w.id);
            summary = res.summary;
            hl.isCombat = true;
            addWildCallout(w.id, res.callout, 'combat');
            done = true;
            break;
          }
          const weakTown = w.towns.find(tId => {
            const t = state.towns[tId];
            return t.garrisons > 0 && t.garrisons <= str;
          });
          if (weakTown) {
            const res = resolvePartisanAmbush(w.id, 'town', weakTown);
            summary = res.summary;
            hl.isCombat = true;
            hl.wilds.push(w.id);
            addTownCallout(weakTown, res.callout, res.liberated ? 'partisan' : 'combat');
            done = true;
            break;
          }
        }
      }
      if (!done) {
        addLog('partisan', 'Partisans held back from Ambush (targets too heavily fortified).');
        summary = 'Held back from Ambush (targets too heavily fortified).';
      }
    } else if (orderId === 'regroup') {
      const clearW = Object.values(state.wilderness)
        .filter(w => w.garrisons === 0)
        .sort((a, b) => {
          const aInst = a.discs.some(d => d.isInstitution) ? 1 : 0;
          const bInst = b.discs.some(d => d.isInstitution) ? 1 : 0;
          if (bInst !== aInst) return bInst - aInst;
          return a.discs.length - b.discs.length;
        })[0];
      if (clearW) {
        summary = executeRegroup(clearW.id, null, 'auto');
        addWildCallout(clearW.id, '🪂 REGROUP!', 'partisan');
      } else {
        addLog('partisan', 'No Axis-free Wilderness available for Regroup & Resupply.');
        summary = 'No Axis-free Wilderness available for Regroup & Resupply.';
      }
    }
  }

  finishAiAction(faction, orderObj, summary, hl);
}

function handleTownClickForAI_Assault(townId) {
  let bestOther = null;
  let bestSend = 0;
  RAILS_CONFIG.forEach(r => {
    const other = r.a === townId ? r.b : (r.b === townId ? r.a : null);
    if (other && state.towns[other].garrisons > 0) {
      const ot = state.towns[other];
      const keep = (ot.id === 'ljubljana' || (ot.isBorderAnchor && ot.garrisons > 1)) ? 1 : 0;
      const sendable = Math.min(3, ot.garrisons - keep);
      if (sendable > bestSend) {
        bestSend = sendable;
        bestOther = other;
      }
    }
  });
  // Fallback breakout: if attacking a captured Austria Supply Source and only 1-garrison neighbors exist, commit 1 Garrison!
  if (!bestOther && state.towns[townId].isSupplySource) {
    RAILS_CONFIG.forEach(r => {
      const other = r.a === townId ? r.b : (r.b === townId ? r.a : null);
      if (other && state.towns[other].garrisons > 0) {
        bestOther = other;
        bestSend = 1;
      }
    });
  }
  if (bestOther && bestSend > 0) {
    return executeTownAssault(bestOther, townId, bestSend);
  }
  return null;
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ============================================================================
// RENDERING: SVG BOARD, FACTION MATS, PROMPT BANNER & LOG
// ============================================================================

function renderAll() {
  renderTopStats();
  renderFactionMats();
  renderPromptBanner();
  renderMap();
  renderLog();
}

function renderTopStats() {
  document.getElementById('stat-round').textContent = `${state.round} / ${state.maxRounds}`;
  document.getElementById('stat-supply').textContent = `${state.supply} / ${state.maxSupply}`;
  document.getElementById('stat-liberation').textContent = `${state.liberation} / ${state.targetLiberation}`;
  document.getElementById('institution-status').textContent =
    `Institutions: ${countAliveInstitutionsTotal()}/3 • Hidden Bases: ${countHiddenBasesOnMap()} • Cut Rails: ${countCutRails()}/${MAX_SABOTAGE_MARKERS}`;

  const supplied = getSuppliedTowns();
  const adEl = document.getElementById('corridor-adriatic');
  const baEl = document.getElementById('corridor-balkan');

  const adOpen = supplied.has('postojna');
  adEl.textContent = `Adriatic Rail: ${adOpen ? 'OPEN' : 'CUT'}`;
  adEl.className = `corridor-tag ${adOpen ? 'open' : 'cut'}`;

  const baOpen = supplied.has('zidani_most');
  baEl.textContent = `Balkan Rail: ${baOpen ? 'OPEN' : 'CUT'}`;
  baEl.className = `corridor-tag ${baOpen ? 'open' : 'cut'}`;
}

function renderFactionMats() {
  document.getElementById('axis-reserve').textContent =
    `Reserve: ${state.axisReserveGarrisons} Garrison, ${state.axisReserveBunkers} Bunker`;
  document.getElementById('partisan-reserve').textContent =
    `Reserve: ${state.partisanReserve.length} | Lost: ${state.partisanEliminated.length}`;

  const fp = document.querySelector('.factions-panel');
  if (fp) {
    fp.classList.toggle('human-partisan', state.mode === 'pve_partisan');
  }

  renderMatSlots('axis', AXIS_ORDERS, state.axisSlots, state.axisCooldown);
  renderMatSlots('partisan', PARTISAN_ORDERS, state.partisanSlots, state.partisanCooldown);

  renderOrdersPool('axis', AXIS_ORDERS, state.axisSlots, state.axisCooldown, state.axisLocked);
  renderOrdersPool('partisan', PARTISAN_ORDERS, state.partisanSlots, state.partisanCooldown, state.partisanLocked);

  renderPartisanReserveTray();
}

function renderMatSlots(faction, catalog, slots, cooldownId) {
  const autoCoolIdx = (state.rules.cooldown === 'slot2' || state.rules.cooldown === 'slot3') ? 1 : (state.rules.cooldown === 'slot1' ? 0 : -1);
  for (let i = 0; i < 2; i++) {
    const el = document.getElementById(`${faction}-slot-${i}`);
    const orderId = slots[i];
    const stepIdx = getExecStepForSlot(faction, i);

    let classes = ['order-slot'];
    if (orderId) classes.push('filled');
    if (state.phase === 'execute' && state.execStep === stepIdx) classes.push('active-step');
    if (state.phase === 'execute' && stepIdx < state.execStep) classes.push('resolved');

    const isCooldownTarget = state.phase === 'cooldown' &&
      state.cooldownQueue[0] &&
      state.cooldownQueue[0].targetFaction === faction &&
      isHumanFaction(state.cooldownQueue[0].picker);
    if (isCooldownTarget) classes.push('cooldown-pickable');

    el.className = classes.join(' ');
    const isCoolSlot = i === autoCoolIdx;

    if (!orderId) {
      el.innerHTML = `<span>#${i + 1}${isCoolSlot ? ' ❄️' : ''}</span>`;
    } else if (canSeeFactionOrderSlot(faction, i)) {
      const obj = catalog.find(o => o.id === orderId);
      el.innerHTML = `<span>${obj.name}${isCoolSlot ? ' ❄️' : ''}</span>`;
    } else {
      el.innerHTML = `<span>🔒 #${i + 1}${isCoolSlot ? ' ❄️' : ''}</span>`;
    }
    el.onclick = () => clickOrderSlot(faction, i);
  }

  const coolEl = document.getElementById(`${faction}-cooldown`);
  if (cooldownId) {
    const obj = catalog.find(o => o.id === cooldownId);
    coolEl.innerHTML = `<span class="cooldown-label">❄️ ${obj.short}</span>`;
  } else {
    coolEl.innerHTML = `<span>❄️ None</span>`;
  }
}

function renderOrdersPool(faction, catalog, slots, cooldownId, locked) {
  const container = document.getElementById(`${faction}-orders-pool`);
  container.innerHTML = '';
  const canEdit = state.phase === 'plot' && isHumanFaction(faction) && !locked &&
    (state.mode !== 'pvp_hotseat' || state.hotseatPlotter === faction);

  catalog.forEach(ord => {
    const isUsed = slots.includes(ord.id) || cooldownId === ord.id;
    const card = document.createElement('div');
    card.className = `order-card ${(!canEdit || isUsed) ? 'disabled' : ''}`;
    const tag = cooldownId === ord.id ? '❄️ Cooldown' : (slots.includes(ord.id) ? `#${slots.indexOf(ord.id) + 1}` : '');
    card.innerHTML = `
      <div class="order-card-title"><span>${ord.name}</span><span class="order-card-tag">${tag}</span></div>
      <div class="order-card-desc">${ord.desc}</div>
    `;
    if (canEdit && !isUsed) {
      card.onclick = () => clickOrderCard(faction, ord.id);
    }
    container.appendChild(card);
  });
}

function renderPartisanReserveTray() {
  const tray = document.getElementById('partisan-reserve-tray');
  tray.innerHTML = '';
  const show = canSeePartisanSecrets();
  if (!show) {
    tray.innerHTML = `<span class="tray-hidden-count">${state.partisanReserve.length} unplaced disc(s) in Reserve</span>`;
    return;
  }

  state.partisanReserve.forEach(disc => {
    const pill = document.createElement('span');
    let selected = false;
    if (state.sub && (state.sub.type === 'muster_slip' || state.sub.type === 'regroup') && state.sub.selectedReserveId === disc.id) selected = true;

    pill.className = `tray-disc ${selected ? 'selected' : ''}`;
    pill.textContent = `${disc.icon} ${disc.label}`;
    pill.onclick = () => {
      if (!state.sub) return;
      if (state.sub.type === 'muster_slip' && state.sub.stage === 'muster' && !disc.isBase) {
        state.sub.selectedReserveId = disc.id;
        renderAll();
      } else if (state.sub.type === 'regroup' && state.partisanEliminated.length === 0 && !disc.isBase) {
        state.sub.selectedReserveId = disc.id;
        renderAll();
      }
    };
    tray.appendChild(pill);
  });
}

function renderPromptBanner() {
  const bannerEl = document.getElementById('prompt-banner');
  const textEl = document.getElementById('prompt-text');
  const actEl = document.getElementById('prompt-actions');
  actEl.innerHTML = '';
  bannerEl.className = 'prompt-banner';

  const addBtn = (label, cls, onClick, disabled = false) => {
    const b = document.createElement('button');
    b.className = cls;
    b.textContent = label;
    b.disabled = disabled;
    b.onclick = onClick;
    actEl.appendChild(b);
  };

  if (state.gameOver) {
    textEl.innerHTML = state.winner === 'partisan'
      ? '🏆 <strong>PARTISANS WIN!</strong> Click "New Game" to test another match or toggle designer rules.'
      : '🏆 <strong>AXIS WINS!</strong> Click "New Game" to test another match or toggle designer rules.';
    addBtn('↻ Play Again', 'btn-primary', initGame);
    return;
  }

  if (state.phase === 'plot') {
    const initStr = getFirstFactionThisRound() === 'axis'
      ? '⬛ Axis first → ★ Partisans last'
      : '★ Partisans first → ⬛ Axis last';
    const coolTip = (state.rules.cooldown === 'slot2' || state.rules.cooldown === 'slot3')
      ? ' <span class="ai-step-hint">(Slot #2 ❄️ goes on Cooldown next round)</span>'
      : (state.rules.cooldown === 'slot1'
        ? ' <span class="ai-step-hint">(Slot #1 ❄️ goes on Cooldown next round)</span>' : '');
    if (state.mode === 'pvp_hotseat') {
      const f = state.hotseatPlotter;
      const slots = f === 'axis' ? state.axisSlots : state.partisanSlots;
      textEl.innerHTML = `<strong>Round ${state.round} (${initStr}) — Hotseat Plot (${f.toUpperCase()}):</strong> Pick 2 Orders.${coolTip}`;
      addBtn(`Lock ${f.toUpperCase()} Orders →`, 'btn-primary', () => lockHumanOrders(f), slots.includes(null));
    } else {
      const human = state.mode === 'pve_partisan' ? 'partisan' : 'axis';
      const slots = human === 'axis' ? state.axisSlots : state.partisanSlots;
      const base20Intel = human === 'partisan' && isInstitutionAliveOnMap('inst_base20')
        ? ' <span class="intel-tag">(📻 Base 20 reveals Axis Slot #1!)</span>' : '';
      textEl.innerHTML = `<strong>Round ${state.round} (${initStr}):</strong> Pick 2 Orders for Slots 1–2.${coolTip}${base20Intel}`;
      addBtn('Lock Orders & Reveal →', 'btn-action', () => lockHumanOrders(human), slots.includes(null));
    }
    return;
  }

  if (state.phase === 'cooldown') {
    const curr = state.cooldownQueue[0];
    if (!curr) return;
    const roundNote = state.lastRoundSummary
      ? `<span class="ai-step-hint">End of Rd ${state.round}: ${state.lastRoundSummary}</span><br>`
      : '';
    if (!isHumanFaction(curr.picker)) {
      textEl.innerHTML = `${roundNote}❄️ AI is choosing Cooldown for ${curr.targetFaction.toUpperCase()}...`;
    } else {
      const msg = curr.picker === curr.targetFaction
        ? `${roundNote}❄️ <strong>Cooldown Phase:</strong> Click <strong>1 of your 2 played Orders</strong> (highlighted in red) to rest next round.`
        : `${roundNote}❄️ <strong>Opponent Cooldown Lock!</strong> Click <strong>1 of ${curr.targetFaction.toUpperCase()}'s 2 played Orders</strong> to lock out next round!`;
      textEl.innerHTML = msg;
    }
    return;
  }

  // Phase === 'execute' — Active AI Action Recap Banner
  if (state.aiHighlight) {
    const hl = state.aiHighlight;
    const who = hl.faction === 'axis' ? '⬛ Axis AI' : '★ Partisan AI';
    bannerEl.className = `prompt-banner ${hl.isCombat ? 'ai-combat-banner' : (hl.faction === 'axis' ? 'ai-axis-banner' : 'ai-partisan-banner')}`;
    const paceHint = state.aiPace === 'step'
      ? '<span class="ai-step-hint">(Click Continue or press Space)</span>'
      : '<span class="ai-step-hint">(Auto-advancing...)</span>';
    textEl.innerHTML = `<strong>${who} — Order #${hl.slotIdx + 1} (${hl.orderName}):</strong> ${hl.summary} ${paceHint}`;
    addBtn(state.aiPace === 'step' ? 'Continue →' : 'Next →', 'btn-primary', acknowledgeAiAction);
    return;
  }

  const faction = getFactionForExecStep(state.execStep);
  const isAxis = faction === 'axis';
  if (!isHumanFaction(faction)) {
    const subThink = state.sub && state.sub.type === 'ai_thinking' ? state.sub : null;
    bannerEl.className = `prompt-banner ${isAxis ? 'ai-axis-banner' : 'ai-partisan-banner'}`;
    textEl.innerHTML = subThink
      ? `⏳ <strong>${isAxis ? '⬛ Axis AI' : '★ Partisan AI'} — Order #${subThink.slotIdx + 1}:</strong> Resolving <strong>${subThink.orderName}</strong>...`
      : `⏳ <strong>${isAxis ? 'Axis' : 'Partisan'} AI</strong> is executing Order #${Math.floor(state.execStep / 2) + 1}...`;
    return;
  }

  const sub = state.sub;
  const targets = getClickableTargets();

  if (sub.type === 'rail_transit') {
    textEl.innerHTML = sub.selectedSource
      ? `<strong>🚂 Rail Transit:</strong> Click any highlighted connected Town to move 1 <strong>Garrison</strong> there along unbroken rails.`
      : `<strong>🚂 Rail Transit:</strong> Click any Axis space to move Garrisons along unbroken rails (even inside Isolated pockets), or deploy +1 Reserve Garrison at an Axis Austria entry.`;

    if (!sub.deployedReserve && state.axisReserveGarrisons > 0) {
      ['jesenice', 'maribor'].forEach(entry => {
        if (!hasPartisansInTown(entry)) {
          addBtn(`+1 Garrison → ${state.towns[entry].name}`, 'btn-gold', () => {
            state.axisReserveGarrisons--;
            state.towns[entry].garrisons++;
            sub.deployedReserve = true;
            addLog('axis', `Deployed +1 Reserve Garrison at <strong>${state.towns[entry].name}</strong>.`);
            renderAll();
          });
        }
      });
    }
    addBtn('Finish Rail Transit ✓', 'btn-primary', advanceExecuteStep);
  } else if (sub.type === 'sweep') {
    if (!sub.sourceTown) {
      textEl.innerHTML = `<strong>🔦 Sweep:</strong> Click any Axis Town with Garrisons to launch a sweep.`;
    } else {
      const maxG = Math.min(3, state.towns[sub.sourceTown].garrisons);
      textEl.innerHTML = `<strong>🔦 Sweep from ${state.towns[sub.sourceTown].name}:</strong> Sending <strong>${sub.count}</strong> Garrison(s). Click an adjacent Wilderness!`;
      for (let c = 1; c <= maxG; c++) {
        addBtn(`${c} Garrison${c > 1 ? 's' : ''}`, sub.count === c ? 'btn-primary' : 'btn-secondary', () => {
          sub.count = c;
          renderAll();
        });
      }
    }
    addBtn('Skip / Pass', 'btn-secondary', () => passCurrentOrder('axis'));
  } else if (sub.type === 'assault') {
    if (!sub.sourceTown) {
      const anyTarget = targets.wilds.size > 0 || targets.towns.size > 0;
      textEl.innerHTML = anyTarget
        ? `<strong>⚔️ Assault:</strong> Click a highlighted Wilderness/Contested Town to fight in place, OR click an Axis Town to march 1–3 Garrisons into an adjacent Partisan Town or revealed Woods!`
        : `<strong>⚔️ Assault:</strong> No revealed Partisans in range or reachable Partisan Towns.`;
      addBtn(anyTarget ? 'Pass Order' : 'Continue →', 'btn-secondary', () => passCurrentOrder('axis'));
    } else {
      const maxG = Math.min(3, state.towns[sub.sourceTown].garrisons);
      textEl.innerHTML = `<strong>⚔️ Assault from ${state.towns[sub.sourceTown].name}:</strong> Sending <strong>${sub.count}</strong> Garrison(s). Click a glowing adjacent Partisan Town or revealed Wilderness!`;
      for (let c = 1; c <= maxG; c++) {
        addBtn(`${c} Garrison${c > 1 ? 's' : ''}`, sub.count === c ? 'btn-primary' : 'btn-secondary', () => {
          sub.count = c;
          renderAll();
        });
      }
      addBtn('Change Town', 'btn-secondary', () => { sub.sourceTown = null; renderAll(); });
    }
  } else if (sub.type === 'engineer') {
    const canBunker = sub.pointsLeft > 0 && state.axisReserveBunkers > 0 && targets.towns.size > 0;
    const canRepair = sub.pointsLeft > 0 && targets.rails.size > 0;
    const ptLabel = `${sub.pointsLeft} pt${sub.pointsLeft === 1 ? '' : 's'} left`;
    if (canRepair && canBunker) {
      textEl.innerHTML = `<strong>🔧 Engineer &amp; Fortify (${ptLabel}):</strong> Click a glowing <strong>Cut Rail</strong> to repair (1 pt) OR a glowing <strong>Supplied Town</strong> to build a 🛡️ Bunker (1 pt).`;
    } else if (canRepair) {
      textEl.innerHTML = `<strong>🔧 Engineer &amp; Fortify (${ptLabel}):</strong> Click a glowing <strong>Cut Rail</strong> to repair (1 pt).`;
    } else if (canBunker) {
      textEl.innerHTML = `<strong>🛡️ Engineer &amp; Fortify (${ptLabel}):</strong> Click a glowing <strong>Supplied Town</strong> to build a 🛡️ Bunker (1 pt).`;
    } else {
      textEl.innerHTML = `<strong>🔧 Engineer &amp; Fortify:</strong> No repairable Cut Rails or unfortified Supplied Towns available.`;
    }
    addBtn(sub.pointsLeft < 2 ? 'Finish Engineering ✓' : 'Pass Order', sub.pointsLeft < 2 ? 'btn-primary' : 'btn-secondary', () => {
      if (sub.pointsLeft < 2) advanceExecuteStep();
      else passCurrentOrder('axis');
    });
  } else if (sub.type === 'muster_slip') {
    if (sub.stage === 'muster') {
      textEl.innerHTML = `<strong>🌲 Muster (${2 - sub.musteredSpaces.length} left):</strong> Select a Round Disc in your Reserve Tray, then click a Wilderness.`;
      addBtn('Proceed to Slip →', 'btn-action', () => { sub.stage = 'slip'; renderAll(); });
    } else {
      if (!sub.slipSourceWild) {
        textEl.innerHTML = `<strong>🌲 Slip (${sub.slipsLeft} move${sub.slipsLeft > 1 ? 's' : ''} left):</strong> Click a Wilderness with Round Discs to move underground (Square Bases never move).`;
      } else {
        const w = state.wilderness[sub.slipSourceWild];
        const mobile = w.discs.filter(d => !d.isBase);
        textEl.innerHTML = `<strong>🌲 Slip from ${w.name}:</strong> Choose which Round Disc below, then click an adjacent Wilderness.`;
        mobile.forEach(d => {
          addBtn(`${d.icon} ${d.label}`, sub.slipDiscId === d.id ? 'btn-gold' : 'btn-secondary', () => {
            sub.slipDiscId = d.id;
            renderAll();
          });
        });
        addBtn('Cancel Source', 'btn-secondary', () => { sub.slipSourceWild = null; renderAll(); });
      }
      addBtn('Finish Slip ✓', 'btn-primary', advanceExecuteStep);
    }
  } else if (sub.type === 'sabotage') {
    const any = targets.rails.size > 0;
    if (sub.cutRails.length === 0) {
      textEl.innerHTML = any
        ? `<strong>💥 Sabotage (Cut #1 of 2):</strong> Click a highlighted unbroken Rail Segment bordering a Brigade (you may cut a 2nd rail from a different forest!).`
        : `<strong>💥 Sabotage:</strong> No eligible unbroken Rail Segments adjacent to your Brigades.`;
      addBtn('Pass Order', 'btn-secondary', () => passCurrentOrder('partisan'));
    } else {
      textEl.innerHTML = any
        ? `<strong>💥 Coordinated Sabotage (Cut #2 of 2):</strong> Click a 2nd glowing Rail Segment from a <strong>different</strong> Brigade-occupied forest, or finish now.`
        : `<strong>💥 Sabotage:</strong> No 2nd eligible Rail Segment from another forest.`;
      addBtn('Finish Sabotage ✓', 'btn-primary', advanceExecuteStep);
    }
  } else if (sub.type === 'ambush') {
    if (!sub.sourceWild) {
      textEl.innerHTML = targets.wilds.size > 0
        ? `<strong>⚡ Ambush:</strong> Click a Wilderness containing Partisan Brigades to attack Axis troops or march into an empty Town.`
        : `<strong>⚡ Ambush:</strong> No Brigades in range of Axis forces or undefended Towns.`;
    } else {
      textEl.innerHTML = `<strong>⚡ Ambush from ${state.wilderness[sub.sourceWild].name}:</strong> Click a glowing target (same Wilderness, adjacent Axis Town, or empty Town to liberate)!`;
      addBtn('Change Woods', 'btn-secondary', () => { sub.sourceWild = null; renderAll(); });
    }
    addBtn('Pass Order', 'btn-secondary', () => passCurrentOrder('partisan'));
  } else if (sub.type === 'regroup') {
    if (sub.stage === 'slip_fallback') {
      if (!sub.slipSourceWild) {
        textEl.innerHTML = `<strong>🪂 Regroup Fallback Slip:</strong> Lost &amp; Reserve are empty—click any Wilderness with Round Discs to Slip 1 disc underground.`;
      } else {
        const w = state.wilderness[sub.slipSourceWild];
        const mobile = w.discs.filter(d => !d.isBase);
        textEl.innerHTML = `<strong>🪂 Regroup Slip from ${w.name}:</strong> Pick a Round Disc below, then click an adjacent Wilderness.`;
        mobile.forEach(d => {
          addBtn(`${d.icon} ${d.label}`, sub.slipDiscId === d.id ? 'btn-gold' : 'btn-secondary', () => {
            sub.slipDiscId = d.id;
            renderAll();
          });
        });
        addBtn('Cancel Source', 'btn-secondary', () => { sub.slipSourceWild = null; renderAll(); });
      }
      addBtn('Finish Regroup ✓', 'btn-primary', advanceExecuteStep);
    } else {
      const hasLost = state.partisanEliminated.length > 0;
      const hasRes = state.partisanReserve.some(d => !d.isBase);
      if (hasLost) {
        textEl.innerHTML = `<strong>🪂 Regroup &amp; Resupply:</strong> Click any Axis-free Wilderness to flip all exposed Round Discs in clear Woods face-down AND recover 1 lost Brigade to Reserve.`;
      } else if (hasRes) {
        textEl.innerHTML = `<strong>🪂 Regroup &amp; Resupply:</strong> Select a Reserve Round Disc &amp; click any Axis-free Wilderness to re-hide exposed Round Discs AND drop 1 hidden disc there.`;
      } else {
        textEl.innerHTML = `<strong>🪂 Regroup &amp; Resupply:</strong> Click any Axis-free Wilderness to re-hide exposed Round Discs AND Slip 1 Round Disc underground (Lost &amp; Reserve empty).`;
      }
      addBtn('Pass Order', 'btn-secondary', () => passCurrentOrder('partisan'));
    }
  }
}

function renderMap() {
  const NS = 'http://www.w3.org/2000/svg';
  const linksG = document.getElementById('layer-wilderness-links');
  const railsG = document.getElementById('layer-rails');
  const wildG  = document.getElementById('layer-wilderness');
  const townsG = document.getElementById('layer-towns');
  const calloutsG = document.getElementById('layer-callouts');

  linksG.innerHTML = '';
  railsG.innerHTML = '';
  wildG.innerHTML = '';
  townsG.innerHTML = '';
  if (calloutsG) calloutsG.innerHTML = '';

  const supplied = getSuppliedTowns();
  const targets = getClickableTargets();
  const showSecrets = canSeePartisanSecrets();
  const hl = state.aiHighlight;

  // 1. Wilderness-to-Town dotted trails
  Object.values(state.wilderness).forEach(w => {
    w.towns.forEach(tId => {
      const t = state.towns[tId];
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', w.x);
      line.setAttribute('y1', w.y);
      line.setAttribute('x2', t.x);
      line.setAttribute('y2', t.y);
      line.setAttribute('class', 'wild-link');
      linksG.appendChild(line);
    });
  });

  // 2. Rail Segments
  Object.values(state.rails).forEach(r => {
    const ta = state.towns[r.a];
    const tb = state.towns[r.b];
    const g = document.createElementNS(NS, 'g');
    const isSup = !r.cut && supplied.has(r.a) && supplied.has(r.b);
    const isClick = targets.rails.has(r.id);
    const isAiActed = hl && hl.rails.has(r.id);

    g.setAttribute('class', `rail-group ${r.cut ? 'cut' : (isSup ? 'supplied' : '')} ${isClick ? 'clickable' : ''} ${isAiActed ? 'ai-acted' : ''}`);

    const base = document.createElementNS(NS, 'line');
    base.setAttribute('x1', ta.x); base.setAttribute('y1', ta.y);
    base.setAttribute('x2', tb.x); base.setAttribute('y2', tb.y);
    base.setAttribute('class', 'rail-line-base');

    const inner = document.createElementNS(NS, 'line');
    inner.setAttribute('x1', ta.x); inner.setAttribute('y1', ta.y);
    inner.setAttribute('x2', tb.x); inner.setAttribute('y2', tb.y);
    inner.setAttribute('class', 'rail-line-inner');

    const hit = document.createElementNS(NS, 'line');
    hit.setAttribute('x1', ta.x); hit.setAttribute('y1', ta.y);
    hit.setAttribute('x2', tb.x); hit.setAttribute('y2', tb.y);
    hit.setAttribute('class', 'rail-hit-area');

    g.appendChild(base);
    g.appendChild(inner);

    if (r.cut) {
      const mx = (ta.x + tb.x) / 2;
      const my = (ta.y + tb.y) / 2;
      const badge = document.createElementNS(NS, 'rect');
      badge.setAttribute('x', mx - 24); badge.setAttribute('y', my - 11);
      badge.setAttribute('width', 48); badge.setAttribute('height', 22);
      badge.setAttribute('rx', 6);
      badge.setAttribute('class', 'rail-cut-badge');

      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', mx); txt.setAttribute('y', my + 4);
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('class', 'rail-cut-text');
      txt.textContent = '💥 CUT';
      g.appendChild(badge);
      g.appendChild(txt);
    }

    g.appendChild(hit);
    g.onclick = () => handleRailClick(r.id);
    railsG.appendChild(g);
  });

  // 3. Wilderness Sanctuaries (Rounded Organic Capsules — zero text clipping!)
  Object.values(state.wilderness).forEach(w => {
    const g = document.createElementNS(NS, 'g');
    const isClick = targets.wilds.has(w.id);
    const isSelected = state.sub && (state.sub.selectedSource === w.id || state.sub.slipSourceWild === w.id || state.sub.sourceWild === w.id);
    const isAiActed = hl && hl.wilds.has(w.id);
    g.setAttribute('class', `node-group wild-node ${isClick ? 'clickable' : ''} ${isSelected ? 'selected-source' : ''} ${isAiActed ? 'ai-acted' : ''}`);

    const pw = 148;
    const ph = 66;
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('x', w.x - pw / 2);
    el.setAttribute('y', w.y - ph / 2);
    el.setAttribute('width', pw);
    el.setAttribute('height', ph);
    el.setAttribute('rx', 24);
    el.setAttribute('ry', 24);
    el.setAttribute('class', 'wild-bg');
    g.appendChild(el);

    const title = document.createElementNS(NS, 'text');
    title.setAttribute('x', w.x); title.setAttribute('y', w.y - 12);
    title.setAttribute('text-anchor', 'middle');
    title.setAttribute('class', 'wild-title');
    title.textContent = `🌲 ${w.name}`;
    g.appendChild(title);

    // Render Partisan Square Bases (first) & Round Mobile Discs inside Wilderness
    const orderedTokens = [...w.discs].sort((a, b) => (b.isBase ? 1 : 0) - (a.isBase ? 1 : 0));
    const totalItems = orderedTokens.length + (w.garrisons > 0 ? 1 : 0);
    const spacing = totalItems >= 5 ? 24 : 28;
    let startX = w.x - ((totalItems - 1) * spacing) / 2;

    orderedTokens.forEach((d, idx) => {
      const cx = startX + idx * spacing;
      const cy = w.y + 11;
      if (d.isBase) {
        const sq = document.createElementNS(NS, 'rect');
        sq.setAttribute('x', cx - 11.5); sq.setAttribute('y', cy - 11.5);
        sq.setAttribute('width', 23); sq.setAttribute('height', 23);
        sq.setAttribute('rx', 4);
        if (d.revealed) {
          sq.setAttribute('class', 'base-tile revealed-inst');
        } else {
          sq.setAttribute('class', `base-tile hidden-base ${showSecrets ? 'hidden-peek' : ''}`);
        }
        g.appendChild(sq);

        const dt = document.createElementNS(NS, 'text');
        dt.setAttribute('x', cx); dt.setAttribute('y', cy + 4);
        dt.setAttribute('text-anchor', 'middle');
        dt.setAttribute('class', 'disc-text');
        dt.textContent = (d.revealed || showSecrets) ? d.icon : '⌂';
        g.appendChild(dt);
      } else {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', cx); c.setAttribute('cy', cy);
        c.setAttribute('r', 12);

        if (d.revealed) {
          c.setAttribute('class', 'disc-circle revealed-unit');
        } else {
          c.setAttribute('class', `disc-circle hidden-disc ${showSecrets ? 'hidden-peek' : ''}`);
        }
        g.appendChild(c);

        const dt = document.createElementNS(NS, 'text');
        dt.setAttribute('x', cx); dt.setAttribute('y', cy + 4);
        dt.setAttribute('text-anchor', 'middle');
        dt.setAttribute('class', 'disc-text');
        dt.textContent = (d.revealed || showSecrets) ? d.icon : '?';
        g.appendChild(dt);
      }
    });

    if (w.garrisons > 0) {
      const gx = startX + orderedTokens.length * spacing - 13;
      const gy = w.y - 1;
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', gx); rect.setAttribute('y', gy);
      rect.setAttribute('width', 26); rect.setAttribute('height', 24);
      rect.setAttribute('rx', 5);
      rect.setAttribute('class', 'wild-garrison-box');
      g.appendChild(rect);

      const gt = document.createElementNS(NS, 'text');
      gt.setAttribute('x', gx + 13); gt.setAttribute('y', gy + 16);
      gt.setAttribute('text-anchor', 'middle');
      gt.setAttribute('class', 'wild-garrison-text');
      gt.textContent = `⬛${w.garrisons}`;
      g.appendChild(gt);
    }

    g.onclick = () => handleWildernessClick(w.id);
    wildG.appendChild(g);
  });

  // 4. Rail Towns
  Object.values(state.towns).forEach(t => {
    const g = document.createElementNS(NS, 'g');
    const isClick = targets.towns.has(t.id);
    const isSelected = state.sub && (state.sub.selectedSource === t.id || state.sub.sourceTown === t.id);
    const isSup = supplied.has(t.id);
    const partHeld = isTownPartisanControlled(t.id);
    const isContested = isTownContested(t.id);
    const isIsolated = !isSup && !partHeld && !isContested && (t.garrisons > 0);
    const isAiActed = hl && hl.towns.has(t.id);

    const townClasses = ['node-group', 'town-node'];
    if (partHeld) townClasses.push('town-partisan');
    else if (isContested || isIsolated) townClasses.push('town-isolated');
    else if (isSup) townClasses.push('town-supplied');
    else townClasses.push('town-unsupplied');

    if (t.isBorderAnchor) townClasses.push('town-anchor');
    if (t.id === 'ljubljana') townClasses.push('town-capital');
    if (isClick) townClasses.push('clickable');
    if (isSelected) townClasses.push('selected-source');
    if (isAiActed) townClasses.push('ai-acted');

    g.setAttribute('class', townClasses.join(' '));

    const w = 122;
    const h = 58;
    const box = document.createElementNS(NS, 'rect');
    box.setAttribute('x', t.x - w / 2);
    box.setAttribute('y', t.y - h / 2);
    box.setAttribute('width', w);
    box.setAttribute('height', h);
    box.setAttribute('rx', 9);
    box.setAttribute('class', 'town-box');
    g.appendChild(box);

    const nameT = document.createElementNS(NS, 'text');
    nameT.setAttribute('x', t.x);
    nameT.setAttribute('y', t.y - 11);
    nameT.setAttribute('text-anchor', 'middle');
    nameT.setAttribute('class', 'town-name');
    nameT.textContent = t.name;
    g.appendChild(nameT);

    const subT = document.createElementNS(NS, 'text');
    subT.setAttribute('x', t.x);
    subT.setAttribute('y', t.y + 1);
    subT.setAttribute('text-anchor', 'middle');
    subT.setAttribute('class', `town-role ${(isIsolated || isContested) ? 'isolated' : ''}`);
    subT.textContent = isContested ? '⚔️ CONTESTED' : (isIsolated ? '⚠️ ISOLATED' : t.role);
    g.appendChild(subT);

    // Units row inside Town
    const badges = [];
    if (t.garrisons > 0) badges.push(`⬛×${t.garrisons}`);
    if (t.bunker) badges.push(`🛡️`);
    if (t.partisans.length > 0) badges.push(`★×${t.partisans.length}`);

    const unitT = document.createElementNS(NS, 'text');
    unitT.setAttribute('x', t.x);
    unitT.setAttribute('y', t.y + 18);
    unitT.setAttribute('text-anchor', 'middle');
    unitT.setAttribute('class', `town-units ${badges.length === 0 ? 'empty-town' : ''}`);
    unitT.textContent = badges.length > 0 ? badges.join('  ') : 'undefended';
    g.appendChild(unitT);

    g.onclick = () => handleTownClick(t.id);
    townsG.appendChild(g);
  });

  // 5. Floating AI Action Callout Badges
  if (calloutsG && hl && hl.callouts.length > 0) {
    hl.callouts.forEach(co => {
      const cg = document.createElementNS(NS, 'g');
      const pillW = Math.max(92, co.text.length * 7.2 + 20);
      const pillH = 24;
      const cx = Math.max(pillW / 2 + 10, Math.min(1160 - pillW / 2 - 10, co.x));
      const cy = Math.max(20, Math.min(655, co.y));

      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', cx - pillW / 2);
      rect.setAttribute('y', cy - pillH / 2);
      rect.setAttribute('width', pillW);
      rect.setAttribute('height', pillH);
      rect.setAttribute('rx', 12);
      rect.setAttribute('class', `map-callout-bg kind-${co.kind || 'axis'}`);

      const txt = document.createElementNS(NS, 'text');
      txt.setAttribute('x', cx);
      txt.setAttribute('y', cy + 4);
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('class', 'map-callout-text');
      txt.textContent = co.text;

      cg.appendChild(rect);
      cg.appendChild(txt);
      calloutsG.appendChild(cg);
    });
  }
}

function renderLog() {
  const container = document.getElementById('log-entries');
  container.innerHTML = '';
  state.logs.forEach(entry => {
    const div = document.createElement('div');
    div.className = `log-item ${entry.type}`;
    div.innerHTML = entry.html;
    container.appendChild(div);
  });
}

// ============================================================================
// UI EVENT LISTENERS (THEME, SIDEBAR TABS, FULL RULEBOOK & CONTROLS)
// ============================================================================

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  const btn = document.getElementById('btn-theme');
  if (btn) {
    btn.textContent = next === 'light' ? '🌙 Dark' : '☀️ Light';
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', next === 'light' ? '#f3f0e8' : '#0f172a');
  }
  try {
    localStorage.setItem('iron_pines_theme', next);
  } catch (_) {
    // Ignore storage errors in restricted contexts
  }
}

function initTheme() {
  let saved = 'light';
  try {
    const stored = localStorage.getItem('iron_pines_theme');
    if (stored === 'light' || stored === 'dark') saved = stored;
  } catch (_) {
    saved = 'light';
  }
  applyTheme(saved);
}

document.getElementById('btn-theme').addEventListener('click', () => {
  const curr = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(curr === 'light' ? 'dark' : 'light');
});

function switchSideTab(tab) {
  const isLog = tab === 'log';
  document.getElementById('tab-btn-log').classList.toggle('active', isLog);
  document.getElementById('tab-btn-log').setAttribute('aria-selected', String(isLog));
  document.getElementById('tab-btn-rules').classList.toggle('active', !isLog);
  document.getElementById('tab-btn-rules').setAttribute('aria-selected', String(!isLog));

  document.getElementById('pane-log').classList.toggle('hidden', !isLog);
  document.getElementById('pane-rules').classList.toggle('hidden', isLog);
}

document.getElementById('tab-btn-log').addEventListener('click', () => switchSideTab('log'));
document.getElementById('tab-btn-rules').addEventListener('click', () => switchSideTab('rules'));

function openRulesModal() {
  document.getElementById('rules-modal').classList.remove('hidden');
}

function closeRulesModal() {
  document.getElementById('rules-modal').classList.add('hidden');
}

document.getElementById('btn-rules').addEventListener('click', openRulesModal);
document.getElementById('btn-expand-rules').addEventListener('click', openRulesModal);
document.getElementById('btn-close-rules').addEventListener('click', closeRulesModal);

document.getElementById('rules-modal').addEventListener('click', e => {
  if (e.target.id === 'rules-modal') closeRulesModal();
});

document.addEventListener('keydown', e => {
  const modalOpen = !document.getElementById('rules-modal').classList.contains('hidden');
  if (e.key === 'Escape' && modalOpen) {
    closeRulesModal();
    return;
  }
  if (!modalOpen && state && state.aiHighlight && (e.key === ' ' || e.key === 'Enter')) {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag !== 'SELECT' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      acknowledgeAiAction();
    }
  }
});

document.querySelectorAll('.rules-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-rule-tab');
    document.querySelectorAll('.rules-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.rule-section').forEach(sec => {
      const match = target === 'all' || sec.getAttribute('data-section') === target;
      sec.classList.toggle('hidden', !match);
    });
    const body = document.querySelector('#rules-modal .modal-body');
    if (body) body.scrollTop = 0;
  });
});

document.getElementById('mode-select').addEventListener('change', e => {
  const mob = document.getElementById('mode-select-mobile');
  if (mob) mob.value = e.target.value;
  initGame();
});
const mobModeSel = document.getElementById('mode-select-mobile');
if (mobModeSel) {
  mobModeSel.addEventListener('change', e => {
    document.getElementById('mode-select').value = e.target.value;
    initGame();
  });
}

// Mobile Options Drawer Toggle
const btnMobOpts = document.getElementById('btn-mobile-options');
if (btnMobOpts) {
  btnMobOpts.addEventListener('click', () => {
    const bar = document.getElementById('designer-bar');
    if (!bar) return;
    const isOpen = bar.classList.toggle('mobile-open');
    btnMobOpts.setAttribute('aria-expanded', String(isOpen));
    btnMobOpts.textContent = isOpen ? '✕ Close' : '⚙️ Options';
  });
}

// Mobile Bottom View Tabs (Orders / Log / Rules)
function setMobileTab(tab) {
  const ws = document.getElementById('workspace');
  if (ws) ws.setAttribute('data-mobile-tab', tab);
  document.querySelectorAll('.mob-tab-btn').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-mob-tab') === tab);
  });
  if (tab === 'log') switchSideTab('log');
  else if (tab === 'rules') switchSideTab('rules');
}
document.querySelectorAll('.mob-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => setMobileTab(btn.getAttribute('data-mob-tab')));
});

// Interactive Map Zoom (Buttons + Pinch-to-Zoom) with center-anchored panning
let mapZoom = 1;
const ZOOM_STEPS = [1, 1.5, 2.0, 2.5];
function applyMapZoom(nextZoom) {
  const clamped = Math.max(1, Math.min(2.6, nextZoom));
  const wrapper = document.getElementById('map-wrapper');
  const inner = document.getElementById('map-pan-inner');
  const labelBtn = document.getElementById('btn-zoom-reset');

  if (wrapper && inner) {
    const viewW = wrapper.clientWidth || 1;
    const viewH = wrapper.clientHeight || 1;
    const oldW = inner.offsetWidth || viewW;
    const oldH = inner.offsetHeight || viewH;
    const centerFracX = (wrapper.scrollLeft + viewW / 2) / oldW;
    const centerFracY = (wrapper.scrollTop + viewH / 2) / oldH;

    mapZoom = clamped;
    if (mapZoom <= 1.01) {
      mapZoom = 1;
      inner.style.width = '100%';
      inner.style.height = '100%';
      wrapper.scrollLeft = 0;
      wrapper.scrollTop = 0;
    } else {
      const newW = Math.round(viewW * mapZoom);
      const newH = Math.round(viewH * mapZoom);
      inner.style.width = `${newW}px`;
      inner.style.height = `${newH}px`;
      wrapper.scrollLeft = Math.max(0, Math.round(centerFracX * newW - viewW / 2));
      wrapper.scrollTop = Math.max(0, Math.round(centerFracY * newH - viewH / 2));
    }
  } else {
    mapZoom = clamped;
  }

  if (labelBtn) {
    labelBtn.textContent = mapZoom === 1 ? '1×' : `${mapZoom.toFixed(1)}×`;
  }
}

const btnZIn = document.getElementById('btn-zoom-in');
const btnZOut = document.getElementById('btn-zoom-out');
const btnZReset = document.getElementById('btn-zoom-reset');
if (btnZIn) {
  btnZIn.addEventListener('click', () => {
    const idx = ZOOM_STEPS.findIndex(z => z > mapZoom + 0.05);
    applyMapZoom(idx !== -1 ? ZOOM_STEPS[idx] : ZOOM_STEPS[ZOOM_STEPS.length - 1]);
  });
}
if (btnZOut) {
  btnZOut.addEventListener('click', () => {
    let prev = ZOOM_STEPS[0];
    for (const z of ZOOM_STEPS) {
      if (z < mapZoom - 0.05) prev = z;
    }
    applyMapZoom(prev);
  });
}
if (btnZReset) {
  btnZReset.addEventListener('click', () => applyMapZoom(1));
}

// Two-finger pinch-to-zoom on touch screens
const mapWrapperEl = document.getElementById('map-wrapper');
if (mapWrapperEl) {
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  mapWrapperEl.addEventListener('touchstart', e => {
    if (e.touches && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist = Math.hypot(dx, dy);
      pinchStartZoom = mapZoom;
    }
  }, { passive: true });
  mapWrapperEl.addEventListener('touchmove', e => {
    if (e.touches && e.touches.length === 2 && pinchStartDist > 10) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      applyMapZoom(pinchStartZoom * (dist / pinchStartDist));
    }
  }, { passive: false });
  mapWrapperEl.addEventListener('touchend', () => {
    pinchStartDist = 0;
  }, { passive: true });
}

document.getElementById('btn-reset').addEventListener('click', initGame);

document.getElementById('btn-peek').addEventListener('click', () => {
  state.peek = !state.peek;
  document.getElementById('btn-peek').textContent = `👁️ Peek: ${state.peek ? 'ON' : 'OFF'}`;
  renderAll();
});

document.getElementById('rule-cooldown').addEventListener('change', e => {
  state.rules.cooldown = e.target.value;
  addLog('system', `⚙️ Designer Toggle: Cooldown set to <strong>${e.target.options[e.target.selectedIndex].text}</strong>.`);
  renderAll();
});

document.getElementById('rule-combat').addEventListener('change', e => {
  state.rules.combat = e.target.value;
  addLog('system', `⚙️ Designer Toggle: Combat set to <strong>${e.target.options[e.target.selectedIndex].text}</strong>.`);
});

document.getElementById('rule-supply').addEventListener('change', e => {
  const preset = e.target.value;
  const presets = {
    attrition6:  { start: 6, max: 6, regen: false },
    attrition5:  { start: 5, max: 5, regen: false },
    attrition7:  { start: 7, max: 7, regen: false },
    tight_regen: { start: 6, max: 8, regen: true },
    classic:     { start: 8, max: 10, regen: true },
  };
  const cfg = presets[preset] || presets.attrition6;
  state.rules.supply = preset;
  state.rules.supplyRegen = cfg.regen;
  state.maxSupply = cfg.max;
  if (state.round === 1 && state.phase === 'plot') {
    state.supply = cfg.start;
  } else {
    state.supply = Math.min(state.supply, cfg.max);
  }
  addLog('system', `⚙️ Designer Toggle: Supply Track set to <strong>${e.target.options[e.target.selectedIndex].text}</strong>.`);
  renderTopStats();
});

document.getElementById('ai-pace').addEventListener('change', e => {
  state.aiPace = e.target.value;
  if (state.aiHighlight) {
    if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
    if (state.aiPace === 'normal') aiTimer = setTimeout(acknowledgeAiAction, 2400);
    else if (state.aiPace === 'fast') aiTimer = setTimeout(acknowledgeAiAction, 800);
    renderPromptBanner();
  }
});

document.getElementById('btn-clear-log').addEventListener('click', () => {
  state.logs = [];
  renderLog();
});

// Boot Prototype
initTheme();
initGame();
