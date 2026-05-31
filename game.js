const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");

const holeLabel = document.querySelector("#hole-label");
const parLabel = document.querySelector("#par-label");
const strokesLabel = document.querySelector("#strokes-label");
const scoreLabel = document.querySelector("#score-label");
const musicToggleButton = document.querySelector("#music-toggle");
const musicToggleLabel = document.querySelector("#music-toggle-label");

const overlay = document.querySelector("#overlay");
const overlayKicker = document.querySelector("#overlay-kicker");
const overlayTitle = document.querySelector("#overlay-title");
const overlayCopy = document.querySelector("#overlay-copy");
const overlayButton = document.querySelector("#overlay-button");
const menuPanel = document.querySelector("#menu-panel");
const menuPlayerName = document.querySelector("#menu-player-name");
const customizeButton = document.querySelector("#customize-button");
const settingsButton = document.querySelector("#settings-button");
const menuButton = document.querySelector("#menu-button");
const draftPanel = document.querySelector("#draft-panel");
const customizationPanel = document.querySelector("#customization-panel");
const settingsPanel = document.querySelector("#settings-panel");
const playerNameInput = document.querySelector("#player-name");
const playerSkinSelect = document.querySelector("#player-skin");
const playerJerseySelect = document.querySelector("#player-jersey");
const playerAccentSelect = document.querySelector("#player-accent");
const playerHairSelect = document.querySelector("#player-hair");
const playerNumberInput = document.querySelector("#player-number");
const ballStyleSelect = document.querySelector("#ball-style");
const musicStyleSelect = document.querySelector("#music-style");
const musicVolumeInput = document.querySelector("#music-volume");

const resetHoleButton = document.querySelector("#reset-hole");
const nextHoleButton = document.querySelector("#next-hole");
const pauseButton = document.querySelector("#pause-button");

const WORLD = { width: 1280, height: 720 };
const BALL_RADIUS = 18;
const GOLF_BALL_RADIUS = 11;
const MAX_DRAG = 220;
const POWER_SCALE = 0.18;
const GRAVITY = 0.42;
const FLOOR_BOUNCE = 0.6;
const WALL_BOUNCE = 0.72;
const ROLL_FRICTION = 0.985;
const STOP_SPEED = 1.1;
const COLLISION_STEP_SIZE = 6;
const MAX_PHYSICS_SUBSTEPS = 24;
const RIM_BOUNCE = 0.72;
const PEG_BOUNCE = 0.8;
const PLAYER_JUMP_VELOCITY = 17.5;
const PLAYER_JUMP_GRAVITY = 0.72;
const TENNIS_SERVE_FRAMES = 18;
const GOLF_SWING_FRAMES = 14;
const FOOTBALL_THROW_FRAMES = 18;
const META_STORAGE_KEY = "freeThrowFairwayMeta";
const BOSS_HOLE_INTERVAL = 4;

const ROGUE_UPGRADES = [
  {
    id: "long-read",
    name: "Long Read",
    label: "Upgrade",
    description: "Aim preview travels farther, making bank shots easier to plan.",
    effects: { previewSteps: 14 },
  },
  {
    id: "bankers-touch",
    name: "Banker's Touch",
    label: "Upgrade",
    description: "Wall bounces keep more speed.",
    effects: { wallBounce: 0.1 },
  },
  {
    id: "soft-cup",
    name: "Soft Cup",
    label: "Upgrade",
    description: "Golf cups accept slightly faster and wider rolls.",
    effects: { cupSpeed: 3, cupRadius: 4 },
  },
  {
    id: "power-core",
    name: "Power Core",
    label: "Upgrade",
    description: "Maximum drag and shot power both increase.",
    effects: { maxDrag: 22, powerScale: 0.022 },
  },
  {
    id: "sand-wedge",
    name: "Sand Wedge",
    label: "Upgrade",
    description: "Sand steals less speed from your ball.",
    effects: { sandFriction: 0.06, sandBounce: 0.08 },
  },
  {
    id: "steady-roll",
    name: "Steady Roll",
    label: "Upgrade",
    description: "Ground rolls carry a little farther after each bounce.",
    effects: { rollFriction: 0.007 },
  },
];

const ROGUE_CURSES = [
  {
    id: "fog-line",
    name: "Fog Line",
    label: "Curse",
    description: "Aim preview is shorter.",
    effects: { previewSteps: -10 },
  },
  {
    id: "dead-rails",
    name: "Dead Rails",
    label: "Curse",
    description: "Wall bounces lose more speed.",
    effects: { wallBounce: -0.08 },
  },
  {
    id: "sticky-turf",
    name: "Sticky Turf",
    label: "Curse",
    description: "Ground rolls slow down sooner.",
    effects: { rollFriction: -0.012 },
  },
  {
    id: "heavy-air",
    name: "Heavy Air",
    label: "Curse",
    description: "Air drag cuts a little more speed from flight.",
    effects: { airFriction: -0.003 },
  },
  {
    id: "tight-cup",
    name: "Tight Cup",
    label: "Curse",
    description: "Golf cups are less forgiving.",
    effects: { cupSpeed: -2, cupRadius: -3 },
  },
  {
    id: "power-leak",
    name: "Power Leak",
    label: "Curse",
    description: "Maximum drag and shot power are reduced.",
    effects: { maxDrag: -16, powerScale: -0.016 },
  },
];

const BOSS_TRAITS = [
  {
    id: "boss-dead-rails",
    name: "Boss: Dead Rails",
    label: "Boss",
    description: "This hole's wall bounces are harsher.",
    effects: { wallBounce: -0.08 },
  },
  {
    id: "boss-fog-line",
    name: "Boss: Fog Line",
    label: "Boss",
    description: "This hole hides part of your aim preview.",
    effects: { previewSteps: -12 },
  },
  {
    id: "boss-power-leak",
    name: "Boss: Power Leak",
    label: "Boss",
    description: "This hole reduces maximum drag and shot power.",
    effects: { maxDrag: -18, powerScale: -0.014 },
  },
];

const holes = [
  {
    name: "Baseline Bank",
    par: 3,
    targetType: "hoop",
    tee: { x: 140, y: 614 },
    hoop: { x: 1030, y: 260, rimRadius: 28, cupDepth: 36, boardWidth: 15.75, boardHeight: 168.75, boardOffset: 45 },
    guide: "Pull down and back to launch upward. Use the backboard if the direct line feels too flat.",
    floorY: 640,
    walls: [
      { x: 430, y: 470, w: 28, h: 170, color: "#f08f4c" },
      { x: 720, y: 400, w: 22, h: 240, color: "#f08f4c" },
    ],
    pegs: [{ x: 600, y: 350, r: 28, color: "#80dcff" }],
    sand: [{ x: 240, y: 622, w: 160, h: 18 }],
  },
  {
    name: "Defender Float",
    par: 4,
    targetType: "hoop",
    tee: { x: 120, y: 614 },
    hoop: { x: 1085, y: 215, rimRadius: 28, cupDepth: 36, boardWidth: 15.75, boardHeight: 191.25, boardOffset: 42.75 },
    guide: "A softer floater clears the lane. The paint strips kill bounce if you land on them.",
    floorY: 640,
    walls: [
      { x: 315, y: 520, w: 24, h: 120, color: "#e56d52" },
      { x: 520, y: 450, w: 24, h: 190, color: "#e56d52" },
      { x: 760, y: 370, w: 24, h: 270, color: "#e56d52" },
    ],
    pegs: [
      { x: 420, y: 340, r: 25, color: "#b8ff8f" },
      { x: 650, y: 280, r: 32, color: "#ffcd72" },
    ],
    sand: [
      { x: 210, y: 622, w: 140, h: 18 },
      { x: 560, y: 622, w: 140, h: 18 },
    ],
  },
  {
    name: "Skyline Finish",
    par: 5,
    targetType: "hoop",
    tee: { x: 120, y: 614 },
    hoop: { x: 1110, y: 175, rimRadius: 28, cupDepth: 36, boardWidth: 15.75, boardHeight: 213.75, boardOffset: 45 },
    guide: "This one needs a real arc. Chain the platforms, keep the bounce alive, and drop it softly.",
    floorY: 640,
    walls: [
      { x: 270, y: 560, w: 24, h: 80, color: "#f08f4c" },
      { x: 470, y: 480, w: 24, h: 160, color: "#f08f4c" },
      { x: 690, y: 390, w: 24, h: 250, color: "#f08f4c" },
      { x: 915, y: 300, w: 24, h: 340, color: "#f08f4c" },
    ],
    pegs: [
      { x: 360, y: 300, r: 34, color: "#80dcff" },
      { x: 585, y: 220, r: 28, color: "#b8ff8f" },
      { x: 815, y: 150, r: 24, color: "#ffcd72" },
    ],
    sand: [{ x: 770, y: 622, w: 160, h: 18 }],
  },
  {
    name: "Putting Green",
    par: 4,
    targetType: "golf",
    tee: { x: 130, y: 614 },
    cup: { x: 1095, y: 644, radius: 24, depth: 22, flagHeight: 130 },
    guide: "One last twist: bounce the shot, kill the speed, and drop the ball into the mini-golf cup.",
    floorY: 640,
    walls: [
      { x: 360, y: 540, w: 24, h: 100, color: "#f08f4c" },
      { x: 590, y: 470, w: 24, h: 170, color: "#f08f4c" },
      { x: 830, y: 400, w: 24, h: 240, color: "#f08f4c" },
    ],
    pegs: [
      { x: 460, y: 360, r: 28, color: "#80dcff" },
      { x: 710, y: 305, r: 24, color: "#b8ff8f" },
      { x: 955, y: 250, r: 22, color: "#ffcd72" },
    ],
    sand: [
      { x: 250, y: 622, w: 120, h: 18 },
      { x: 960, y: 622, w: 110, h: 18 },
    ],
  },
  {
    name: "Upper 90",
    par: 4,
    targetType: "soccer",
    tee: { x: 120, y: 614 },
    goal: { x: 1035, y: 640, width: 156, height: 120, depth: 86, postSize: 10 },
    guide: "Bend the shot past the blockers and drive it into the soccer net for the finish.",
    floorY: 640,
    walls: [
      { x: 300, y: 548, w: 22, h: 92, color: "#f08f4c" },
      { x: 520, y: 470, w: 22, h: 170, color: "#f08f4c" },
      { x: 760, y: 390, w: 22, h: 250, color: "#f08f4c" },
    ],
    pegs: [
      { x: 415, y: 335, r: 26, color: "#80dcff" },
      { x: 655, y: 255, r: 30, color: "#b8ff8f" },
      { x: 885, y: 200, r: 24, color: "#ffcd72" },
    ],
    sand: [{ x: 210, y: 622, w: 135, h: 18 }],
  },
  {
    name: "Looks Free",
    par: 5,
    targetType: "box",
    tee: { x: 118, y: 614 },
    hoop: { x: 1088, y: 142, rimRadius: 26, cupDepth: 35, boardWidth: 15.75, boardHeight: 214, boardOffset: 45 },
    goalBox: { x: 664, y: 146, w: 152, h: 86 },
    guide: "It looks like a free lane. It is not. Try weird angles.",
    floorY: 640,
    walls: [
      { x: 360, y: 522, w: 22, h: 118, color: "#f08f4c" },
      { x: 540, y: 458, w: 22, h: 182, color: "#e56d52" },
      { x: 640, y: 118, w: 20, h: 448, color: "#f08f4c" },
      { x: 820, y: 118, w: 20, h: 448, color: "#f08f4c" },
      { x: 640, y: 118, w: 200, h: 20, color: "#e56d52" },
      { x: 640, y: 546, w: 124, h: 20, color: "#e56d52" },
      { x: 760, y: 430, w: 80, h: 18, color: "#f08f4c" },
      { x: 900, y: 250, w: 22, h: 390, color: "#e56d52" },
    ],
    pegs: [],
    sand: [
      { x: 210, y: 622, w: 155, h: 18 },
      { x: 850, y: 622, w: 110, h: 18 },
    ],
  },
  {
    name: "No Chance",
    par: 8,
    targetType: "hoop",
    tee: { x: 110, y: 614 },
    hoop: { x: 1160, y: 118, rimRadius: 24, cupDepth: 34, boardWidth: 15.75, boardHeight: 236, boardOffset: 44 },
    guide: "Everything about this hole is rude. Find the one impossible line and somehow keep the bounce alive.",
    floorY: 640,
    walls: [
      { x: 210, y: 564, w: 20, h: 76, color: "#e56d52" },
      { x: 330, y: 505, w: 20, h: 135, color: "#f08f4c" },
      { x: 470, y: 445, w: 20, h: 195, color: "#e56d52" },
      { x: 620, y: 370, w: 20, h: 270, color: "#f08f4c" },
      { x: 790, y: 292, w: 20, h: 348, color: "#e56d52" },
      { x: 970, y: 214, w: 20, h: 426, color: "#f08f4c" },
    ],
    pegs: [
      { x: 285, y: 360, r: 26, color: "#80dcff" },
      { x: 430, y: 278, r: 30, color: "#ffcd72" },
      { x: 585, y: 212, r: 26, color: "#b8ff8f" },
      { x: 748, y: 154, r: 24, color: "#80dcff" },
      { x: 915, y: 146, r: 22, color: "#ffcd72" },
    ],
    sand: [
      { x: 150, y: 622, w: 125, h: 18 },
      { x: 515, y: 622, w: 150, h: 18 },
      { x: 875, y: 622, w: 150, h: 18 },
    ],
  },
];

const state = {
  currentHoleIndex: 0,
  strokes: 0,
  totalScore: 0,
  roundStarted: false,
  holeFinished: false,
  paused: false,
  run: {
    upgrades: [],
    curses: [],
    bossTraitsByHole: {},
    currentBossTrait: null,
    pendingNextHoleIndex: null,
    pendingCurse: null,
    draftChoices: [],
  },
  meta: loadMetaProgress(),
  dragging: false,
  pointerId: null,
  ball: createBall(holes[0].tee.x, holes[0].tee.y),
  dragStart: null,
  dragCurrent: null,
  messageOpen: true,
  previousBallX: holes[0].tee.x,
  previousBallY: holes[0].tee.y,
  enteredHoopFromAbove: false,
  hoopEntryGraceFrames: 0,
  shotHistory: [],
  activeShotFrames: null,
  activeShotStyle: null,
  activeShotRadius: null,
  replayActive: false,
  replayFrame: 0,
  replayDuration: 0,
  replayGoalExplosion: null,
  replayGoalExplosionTemplate: null,
  replayGoalExplosionPlayed: false,
  goalExplosion: null,
  replayQueuedAfterExplosion: false,
  playerBaseX: holes[0].tee.x - 46,
  playerJumpOffset: 0,
  playerJumpVelocity: 0,
  overlayMode: "start",
  tennisServe: null,
  golfSwing: null,
  footballThrow: null,
  musicEnabled: true,
  musicStyle: "arcade",
  musicVolume: 1,
  audioContext: null,
  musicGain: null,
  musicStarted: false,
  musicScheduler: null,
  musicNextNoteTime: 0,
  musicStep: 0,
  playerProfile: {
    name: "Rookie Ray",
    skin: "#f0b78a",
    jersey: "#1d3557",
    accent: "#f4d35e",
    hair: "buzz",
    number: "7",
    ballStyle: "classic",
  },
};

function getBallRadiusForStyle(style = "classic") {
  return style === "golf" ? GOLF_BALL_RADIUS : BALL_RADIUS;
}

function createBall(x, y, style = "classic") {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    radius: getBallRadiusForStyle(style),
    rotation: 0,
    moving: false,
    resting: true,
  };
}

function loadMetaProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(META_STORAGE_KEY) || "{}");
    return {
      runsCompleted: Number(saved.runsCompleted) || 0,
      bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : null,
      xp: Number(saved.xp) || 0,
    };
  } catch {
    return {
      runsCompleted: 0,
      bestScore: null,
      xp: 0,
    };
  }
}

function saveMetaProgress() {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(state.meta));
  } catch {
    // Meta progress is optional; the run should still finish if storage is unavailable.
  }
}

function getMetaRank() {
  return Math.floor(state.meta.xp / 60) + 1;
}

function getDraftChoiceCount() {
  return Math.min(5, 3 + Math.floor((getMetaRank() - 1) / 3));
}

function currentHole() {
  return holes[state.currentHoleIndex];
}

function getPlayerFloorY() {
  return currentHole().floorY - state.playerJumpOffset;
}

function getPlayerHandPosition(baseX, floorY, shotAngle, scale = 1) {
  const shoulderY = floorY - 92 * scale;
  const armAngle = clamp(shotAngle, -Math.PI * 0.95, Math.PI * 0.15);
  return {
    x: baseX + Math.cos(armAngle) * 46 * scale,
    y: shoulderY + 4 * scale + Math.sin(armAngle) * 46 * scale,
  };
}

function getTennisRacketPose(baseX, floorY, facing, scale = 1) {
  const shoulderY = floorY - 92 * scale;
  const serveProgress = state.tennisServe ? 1 - state.tennisServe.framesLeft / TENNIS_SERVE_FRAMES : 0;
  const swingLift = serveProgress > 0.55 ? ((serveProgress - 0.55) / 0.45) * 54 * scale : 0;
  const handX = baseX + (8 + serveProgress * 18) * scale * facing;
  const handY = shoulderY + (22 + serveProgress * 6) * scale - swingLift;
  return {
    handX,
    handY,
    headX: handX + 12 * scale * facing,
    headY: handY + 62 * scale - swingLift * 0.55,
    headRotation: 0.12 * facing - serveProgress * 0.48 * facing,
  };
}

function getGolfBallSetPosition(baseX, floorY, facing, scale = 1) {
  return {
    x: baseX + 40 * scale * facing,
    y: floorY - getBallRadiusForStyle("golf"),
  };
}

function getGolfClubPose(baseX, floorY, facing, scale = 1) {
  const shoulderY = floorY - 92 * scale;
  const swingProgress = state.golfSwing ? 1 - state.golfSwing.framesLeft / GOLF_SWING_FRAMES : 0;
  const handX = baseX + (12 - swingProgress * 12) * scale * facing;
  const handY = shoulderY + (38 + swingProgress * 18) * scale;
  const shaftLength = 78 * scale;
  const shaftAngle = (1.08 - swingProgress * 1.04) * facing;
  const headX = handX - Math.cos(shaftAngle) * shaftLength;
  const headY = handY + Math.sin(shaftAngle) * shaftLength;
  return {
    handX,
    handY,
    headX,
    headY,
    shaftAngle,
  };
}

function getTargetAimPoint(hole) {
  if (hole.targetType === "golf") return hole.cup;
  if (hole.targetType === "soccer") {
    return {
      x: hole.goal.x + hole.goal.depth * 0.55,
      y: hole.goal.y - hole.goal.height * 0.42,
    };
  }
  if (hole.targetType === "box") {
    return {
      x: hole.goalBox.x + hole.goalBox.w * 0.5,
      y: hole.goalBox.y + hole.goalBox.h * 0.32,
    };
  }
  return hole.hoop;
}

function getStandingAimAngle(baseX) {
  const hole = currentHole();
  const shoulderY = getPlayerFloorY() - 92;
  const target = getTargetAimPoint(hole);
  return Math.atan2(target.y - shoulderY, target.x - baseX);
}

function syncBallToPlayerRestPosition() {
  const floorY = getPlayerFloorY();
  const facing = Math.cos(getStandingAimAngle(state.playerBaseX)) >= 0 ? 1 : -1;
  if (state.playerProfile.ballStyle === "golf") {
    const lie = getGolfBallSetPosition(state.playerBaseX, floorY, facing);
    state.ball.x = lie.x;
    state.ball.y = lie.y;
  } else {
    const hand = getPlayerHandPosition(state.playerBaseX, floorY, getStandingAimAngle(state.playerBaseX));
    state.ball.x = hand.x;
    state.ball.y = hand.y;
  }
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.rotation = 0;
  state.ball.moving = false;
  state.ball.resting = true;
}

function resetBallToTee() {
  const hole = currentHole();
  state.ball = createBall(hole.tee.x, hole.tee.y, state.playerProfile.ballStyle);
  state.playerBaseX = hole.tee.x - 46;
  state.playerJumpOffset = 0;
  state.playerJumpVelocity = 0;
  state.dragging = false;
  state.pointerId = null;
  state.dragStart = null;
  state.dragCurrent = null;
  syncBallToPlayerRestPosition();
  state.previousBallX = state.ball.x;
  state.previousBallY = state.ball.y;
  state.enteredHoopFromAbove = false;
  state.hoopEntryGraceFrames = 0;
  state.tennisServe = null;
  state.golfSwing = null;
  state.footballThrow = null;
}

function stopReplay() {
  state.replayActive = false;
  state.replayFrame = 0;
  state.replayDuration = 0;
  state.replayGoalExplosion = null;
  state.replayGoalExplosionPlayed = false;
}

function clearGoalExplosion() {
  state.goalExplosion = null;
  state.replayGoalExplosion = null;
  state.replayGoalExplosionTemplate = null;
  state.replayGoalExplosionPlayed = false;
  state.replayQueuedAfterExplosion = false;
}

function resetHoleProgress() {
  stopReplay();
  clearGoalExplosion();
  state.shotHistory = [];
  state.activeShotFrames = null;
  state.activeShotStyle = null;
  state.activeShotRadius = null;
}

function loadHole(index, keepScore = true) {
  state.currentHoleIndex = index;
  state.strokes = 0;
  state.holeFinished = false;
  if (!keepScore) {
    state.totalScore = 0;
  }
  resetHoleProgress();
  state.run.pendingNextHoleIndex = null;
  state.run.pendingCurse = null;
  state.run.draftChoices = [];
  setCurrentBossTrait();
  resetBallToTee();
  updateHud();
  const bossCopy = state.run.currentBossTrait ? ` Boss trait: ${state.run.currentBossTrait.name}.` : "";
  showMessage(
    holes[index].name,
    isBossHole(index) ? `Boss Hole ${index + 1}` : `Hole ${index + 1}`,
    `${holes[index].guide}${bossCopy}`,
    index === 0 ? "Start Hole" : "Play Hole",
  );
}

function updateHud() {
  const hole = currentHole();
  holeLabel.textContent = `${state.currentHoleIndex + 1} / ${holes.length}${isBossHole(state.currentHoleIndex) ? " Boss" : ""}`;
  parLabel.textContent = `${hole.par}`;
  strokesLabel.textContent = `${state.strokes}`;
  const diff = state.totalScore;
  scoreLabel.textContent = diff === 0 ? "Even" : diff > 0 ? `+${diff}` : `${diff}`;
}

function getHoleTargetPoint(hole) {
  return getTargetAimPoint(hole);
}

function showMessage(title, kicker, copy, buttonText) {
  state.overlayMode = "message";
  state.paused = false;
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayCopy.textContent = copy;
  overlayButton.textContent = buttonText;
  overlayButton.hidden = false;
  menuPanel.hidden = true;
  draftPanel.hidden = true;
  customizeButton.hidden = true;
  customizationPanel.hidden = true;
  settingsButton.hidden = true;
  settingsPanel.hidden = true;
  menuButton.hidden = true;
  overlay.hidden = false;
  state.messageOpen = true;
}

function hideMessage() {
  overlay.hidden = true;
  state.messageOpen = false;
}

function openStartScreen() {
  state.overlayMode = "start";
  state.paused = false;
  overlayKicker.textContent = "Tip Off";
  overlayTitle.textContent = "Free Throw Fairway";
  const bestScore = state.meta.bestScore === null ? "none yet" : state.meta.bestScore === 0 ? "even par" : state.meta.bestScore > 0 ? `+${state.meta.bestScore}` : `${state.meta.bestScore}`;
  overlayCopy.textContent =
    `Rank ${getMetaRank()} runner. Best score: ${bestScore}. Draft upgrades, survive curses, and clear the boss holes.`;
  overlayButton.textContent = state.roundStarted ? "Resume Round" : "Start Round";
  overlayButton.hidden = false;
  menuPlayerName.textContent = state.playerProfile.name;
  menuPanel.hidden = false;
  draftPanel.hidden = true;
  customizeButton.hidden = false;
  customizationPanel.hidden = true;
  settingsButton.hidden = false;
  settingsPanel.hidden = true;
  menuButton.hidden = true;
  overlay.hidden = false;
  state.messageOpen = true;
}

function openCustomizer() {
  state.overlayMode = "customize";
  state.paused = false;
  overlayKicker.textContent = "Player Creator";
  overlayTitle.textContent = "Customize your shooter.";
  overlayCopy.textContent = "Tune the name, jersey colors, skin tone, and hair style, then lock in your look.";
  overlayButton.textContent = "Done";
  overlayButton.hidden = false;
  menuPanel.hidden = true;
  draftPanel.hidden = true;
  customizeButton.hidden = true;
  customizationPanel.hidden = false;
  settingsButton.hidden = false;
  settingsPanel.hidden = true;
  menuButton.hidden = false;
  menuButton.textContent = "Main Menu";
  overlay.hidden = false;
  state.messageOpen = true;
}

function openSettings(fromPause = false) {
  state.overlayMode = "settings";
  state.paused = fromPause;
  overlayKicker.textContent = fromPause ? "Paused" : "Settings";
  overlayTitle.textContent = fromPause ? "Game paused." : "Settings";
  overlayCopy.textContent = fromPause
    ? "Resume play, go back to the main menu, or review the current controls and game setup."
    : "Review the current setup, then head back to the menu or start the round.";
  overlayButton.textContent = fromPause ? "Resume" : "Back";
  overlayButton.hidden = false;
  menuPanel.hidden = true;
  draftPanel.hidden = true;
  customizeButton.hidden = true;
  customizationPanel.hidden = true;
  settingsButton.hidden = true;
  settingsPanel.hidden = false;
  menuButton.hidden = false;
  menuButton.textContent = "Main Menu";
  overlay.hidden = false;
  state.messageOpen = true;
}

function openDraftScreen(result, diff) {
  const nextHoleIndex = state.currentHoleIndex + 1;
  state.overlayMode = "draft";
  state.paused = false;
  state.run.pendingNextHoleIndex = nextHoleIndex;
  state.run.pendingCurse = shouldAddCurseForNextHole(nextHoleIndex)
    ? pickFromPool(ROGUE_CURSES, state.run.curses.map((curse) => curse.id))
    : null;
  state.run.draftChoices = generateDraftChoices();

  overlayKicker.textContent = "Draft";
  overlayTitle.textContent = `${result} on ${currentHole().name}`;
  overlayCopy.textContent =
    diff <= 0
      ? "Choose one upgrade for the rest of the run."
      : "Choose one upgrade to recover momentum before the next hole.";
  overlayButton.hidden = true;
  menuPanel.hidden = true;
  draftPanel.hidden = false;
  customizeButton.hidden = true;
  customizationPanel.hidden = true;
  settingsButton.hidden = true;
  settingsPanel.hidden = true;
  menuButton.hidden = true;
  renderDraftPanel();
  overlay.hidden = false;
  state.messageOpen = true;
}

function renderDraftPanel() {
  draftPanel.replaceChildren();

  if (state.run.pendingCurse) {
    const warning = document.createElement("div");
    warning.className = "menu-highlight";
    const label = document.createElement("span");
    label.className = "menu-label";
    label.textContent = isBossHole(state.run.pendingNextHoleIndex) ? "Boss Curse Incoming" : "Curse Incoming";
    const title = document.createElement("strong");
    title.textContent = state.run.pendingCurse.name;
    const copy = document.createElement("p");
    copy.textContent = state.run.pendingCurse.description;
    warning.append(label, title, copy);
    draftPanel.append(warning);
  }

  state.run.draftChoices.forEach((choice) => {
    const button = document.createElement("button");
    button.className = "draft-card";
    button.type = "button";
    button.dataset.choiceId = choice.id;

    const label = document.createElement("span");
    label.textContent = choice.label;
    const title = document.createElement("strong");
    title.textContent = choice.name;
    const copy = document.createElement("p");
    copy.textContent = choice.description;

    button.append(label, title, copy);
    draftPanel.append(button);
  });
}

function applyDraftChoice(choiceId) {
  const choice = state.run.draftChoices.find((draftChoice) => draftChoice.id === choiceId);
  if (!choice || state.run.pendingNextHoleIndex === null) return;

  state.run.upgrades.push(choice);
  if (state.run.pendingCurse) {
    state.run.curses.push(state.run.pendingCurse);
  }

  const nextHoleIndex = state.run.pendingNextHoleIndex;
  state.run.pendingNextHoleIndex = null;
  state.run.pendingCurse = null;
  state.run.draftChoices = [];
  loadHole(nextHoleIndex, true);
}

function syncCustomizerInputs() {
  playerNameInput.value = state.playerProfile.name;
  playerSkinSelect.value = state.playerProfile.skin;
  playerJerseySelect.value = state.playerProfile.jersey;
  playerAccentSelect.value = state.playerProfile.accent;
  playerHairSelect.value = state.playerProfile.hair;
  playerNumberInput.value = state.playerProfile.number;
  ballStyleSelect.value = state.playerProfile.ballStyle;
}

function applyCustomization() {
  state.playerProfile.name = playerNameInput.value.trim() || "Rookie Ray";
  state.playerProfile.skin = playerSkinSelect.value;
  state.playerProfile.jersey = playerJerseySelect.value;
  state.playerProfile.accent = playerAccentSelect.value;
  state.playerProfile.hair = playerHairSelect.value;
  const sanitizedNumber = String(playerNumberInput.value).replace(/\D/g, "").slice(0, 2);
  state.playerProfile.number = sanitizedNumber || "7";
  state.playerProfile.ballStyle = ballStyleSelect.value;
  menuPlayerName.textContent = state.playerProfile.name;

  if (!state.ball.moving && !state.replayActive) {
    state.ball.radius = getBallRadiusForStyle(state.playerProfile.ballStyle);
    syncBallToPlayerRestPosition();
    state.previousBallX = state.ball.x;
    state.previousBallY = state.ball.y;
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function length(x, y) {
  return Math.hypot(x, y);
}

function getShotVectorFromDrag(start, current) {
  return {
    x: start.x - current.x,
    y: start.y - current.y,
  };
}

function usesAutoJumpShot(style = state.playerProfile.ballStyle) {
  return style === "classic" || style === "neon" || style === "eight" || style === "mint";
}

function scoreLabelForHole(diff) {
  if (diff <= -3) return "Albatross";
  if (diff === -2) return "Eagle";
  if (diff === -1) return "Birdie";
  if (diff === 0) return "Par";
  if (diff === 1) return "Bogey";
  return `${diff > 0 ? "+" : ""}${diff}`;
}

function isBossHole(index) {
  return index === holes.length - 1 || (index + 1) % BOSS_HOLE_INTERVAL === 0;
}

function resetRunState() {
  state.run.upgrades = [];
  state.run.curses = [];
  state.run.bossTraitsByHole = {};
  state.run.currentBossTrait = null;
  state.run.pendingNextHoleIndex = null;
  state.run.pendingCurse = null;
  state.run.draftChoices = [];
}

function startNewRun() {
  resetRunState();
  state.totalScore = 0;
  state.currentHoleIndex = 0;
  state.strokes = 0;
  state.holeFinished = false;
  resetHoleProgress();
  resetBallToTee();
  setCurrentBossTrait();
  updateHud();
}

function modifierSum(items, key) {
  return items.reduce((total, item) => total + (item.effects?.[key] || 0), 0);
}

function getRunModifier(key) {
  const run = state.run;
  return (
    modifierSum(run.upgrades, key) +
    modifierSum(run.curses, key) +
    (run.currentBossTrait?.effects?.[key] || 0)
  );
}

function getMaxDrag() {
  return clamp(MAX_DRAG + getRunModifier("maxDrag"), 150, 280);
}

function getPowerScale() {
  return clamp(POWER_SCALE + getRunModifier("powerScale"), 0.12, 0.25);
}

function getWallBounce() {
  return clamp(WALL_BOUNCE + getRunModifier("wallBounce"), 0.48, 0.9);
}

function getRollFriction() {
  return clamp(ROLL_FRICTION + getRunModifier("rollFriction"), 0.94, 0.995);
}

function getAirFriction() {
  return clamp(0.999 + getRunModifier("airFriction"), 0.992, 1);
}

function getSandFriction() {
  return clamp(0.9 + getRunModifier("sandFriction"), 0.78, 0.98);
}

function getSandBounce() {
  return clamp(0.4 + getRunModifier("sandBounce"), 0.28, 0.58);
}

function getGolfCupSpeedLimit() {
  return clamp(9.5 + getRunModifier("cupSpeed"), 5, 15);
}

function getGolfCupRadiusBonus() {
  return getRunModifier("cupRadius");
}

function pickFromPool(pool, blockedIds = []) {
  const available = pool.filter((item) => !blockedIds.includes(item.id));
  const source = available.length > 0 ? available : pool;
  return source[Math.floor(Math.random() * source.length)];
}

function setCurrentBossTrait() {
  if (!isBossHole(state.currentHoleIndex)) {
    state.run.currentBossTrait = null;
    return;
  }

  if (!state.run.bossTraitsByHole[state.currentHoleIndex]) {
    state.run.bossTraitsByHole[state.currentHoleIndex] = pickFromPool(BOSS_TRAITS);
  }
  state.run.currentBossTrait = state.run.bossTraitsByHole[state.currentHoleIndex];
}

function shouldAddCurseForNextHole(nextHoleIndex) {
  return nextHoleIndex > 0 && (nextHoleIndex % 2 === 0 || isBossHole(nextHoleIndex));
}

function generateDraftChoices() {
  const blockedIds = state.run.upgrades.map((upgrade) => upgrade.id);
  const choices = [];
  while (choices.length < getDraftChoiceCount() && choices.length < ROGUE_UPGRADES.length) {
    const choice = pickFromPool(
      ROGUE_UPGRADES,
      blockedIds.concat(choices.map((upgrade) => upgrade.id)),
    );
    if (!choices.some((upgrade) => upgrade.id === choice.id)) {
      choices.push(choice);
    }
  }
  return choices;
}

function completeMetaRun() {
  const score = state.totalScore;
  const xpGain = Math.max(12, 34 - score * 3);
  state.meta.runsCompleted += 1;
  state.meta.xp += xpGain;
  state.meta.bestScore = state.meta.bestScore === null ? score : Math.min(state.meta.bestScore, score);
  saveMetaProgress();
  return xpGain;
}

function updateMusicUi() {
  musicToggleLabel.textContent = state.musicEnabled ? "Music On" : "Music Off";
  if (musicStyleSelect) {
    musicStyleSelect.value = state.musicStyle;
  }
  if (musicVolumeInput) {
    musicVolumeInput.value = String(Math.round(state.musicVolume * 100));
  }
}

function applyMusicVolume() {
  if (!state.musicGain) return;
  state.musicGain.gain.value = 0.05 * state.musicVolume;
}

function ensureAudioContext() {
  if (state.audioContext) return state.audioContext;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  const ctx = new AudioCtor();
  const gain = ctx.createGain();
  gain.gain.value = 0.05 * state.musicVolume;
  gain.connect(ctx.destination);
  state.audioContext = ctx;
  state.musicGain = gain;
  return ctx;
}

function playMusicTone(time, frequency, duration, type, volume) {
  const ctx = state.audioContext;
  if (!ctx || !state.musicGain) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(type === "triangle" ? 1200 : 1800, time);
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, time);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(state.musicGain);
  osc.start(time);
  osc.stop(time + duration + 0.04);
}

function getMusicProfile() {
  if (state.musicStyle === "blockdrop") {
    return {
      stepLength: 0.24,
      bassPattern: [98.0, 130.81, 146.83, 110.0, 123.47, 164.81, 146.83, 110.0],
      leadPattern: [392.0, 329.63, 349.23, 293.66, 329.63, 440.0, 392.0, 349.23],
      bassType: "square",
      leadType: "triangle",
      bassVolume: 0.034,
      leadVolume: 0.021,
      bassDuration: 0.18,
      leadDuration: 0.13,
    };
  }
  if (state.musicStyle === "chill") {
    return {
      stepLength: 0.42,
      bassPattern: [130.81, 146.83, 164.81, 146.83, 110.0, 123.47, 130.81, 123.47],
      leadPattern: [261.63, 293.66, 329.63, 349.23, 329.63, 293.66, 261.63, 220.0],
      bassType: "sine",
      leadType: "triangle",
      bassVolume: 0.032,
      leadVolume: 0.02,
      bassDuration: 0.3,
      leadDuration: 0.24,
    };
  }
  if (state.musicStyle === "retro") {
    return {
      stepLength: 0.26,
      bassPattern: [164.81, 164.81, 220.0, 196.0, 174.61, 196.0, 220.0, 246.94],
      leadPattern: [329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66, 329.63],
      bassType: "square",
      leadType: "square",
      bassVolume: 0.03,
      leadVolume: 0.016,
      bassDuration: 0.18,
      leadDuration: 0.12,
    };
  }
  if (state.musicStyle === "hype") {
    return {
      stepLength: 0.22,
      bassPattern: [146.83, 196.0, 220.0, 246.94, 220.0, 196.0, 174.61, 196.0],
      leadPattern: [440.0, 493.88, 523.25, 587.33, 523.25, 493.88, 440.0, 392.0],
      bassType: "triangle",
      leadType: "sawtooth",
      bassVolume: 0.052,
      leadVolume: 0.026,
      bassDuration: 0.16,
      leadDuration: 0.11,
    };
  }
  return {
    stepLength: 0.32,
    bassPattern: [146.83, 146.83, 174.61, 196.0, 220.0, 196.0, 174.61, 164.81],
    leadPattern: [293.66, 329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63],
    bassType: "triangle",
    leadType: "sine",
    bassVolume: 0.045,
    leadVolume: 0.028,
    bassDuration: 0.24,
    leadDuration: 0.18,
  };
}

function scheduleMusicStep(time, step) {
  const profile = getMusicProfile();
  const bass = profile.bassPattern[step % profile.bassPattern.length];
  const lead = profile.leadPattern[step % profile.leadPattern.length];
  playMusicTone(time, bass, profile.bassDuration, profile.bassType, profile.bassVolume);
  if (step % 2 === 0) {
    playMusicTone(time + 0.04, lead, profile.leadDuration, profile.leadType, profile.leadVolume);
  } else {
    playMusicTone(time + 0.06, lead * 0.5, Math.max(profile.leadDuration - 0.04, 0.08), "square", profile.leadVolume * 0.5);
  }
}

function pumpMusicScheduler() {
  const ctx = state.audioContext;
  if (!ctx || !state.musicEnabled) return;
  const profile = getMusicProfile();
  while (state.musicNextNoteTime < ctx.currentTime + 0.28) {
    scheduleMusicStep(state.musicNextNoteTime, state.musicStep);
    state.musicNextNoteTime += profile.stepLength;
    state.musicStep += 1;
  }
}

function startMusicPlayback() {
  const ctx = ensureAudioContext();
  if (!ctx || !state.musicEnabled) return;
  if (ctx.state === "suspended") {
    ctx.resume();
  }
  if (!state.musicStarted) {
    state.musicNextNoteTime = ctx.currentTime + 0.08;
    state.musicStep = 0;
    state.musicStarted = true;
  }
  if (!state.musicScheduler) {
    state.musicScheduler = window.setInterval(pumpMusicScheduler, 120);
  }
}

function stopMusicPlayback() {
  if (state.musicScheduler) {
    window.clearInterval(state.musicScheduler);
    state.musicScheduler = null;
  }
  if (state.audioContext && state.audioContext.state === "running") {
    state.audioContext.suspend();
  }
}

function ensureMusicStarted() {
  if (!state.musicEnabled) return;
  startMusicPlayback();
}

function toggleMusic() {
  state.musicEnabled = !state.musicEnabled;
  updateMusicUi();
  if (state.musicEnabled) {
    startMusicPlayback();
  } else {
    stopMusicPlayback();
  }
}

function setMusicVolume(value) {
  state.musicVolume = clamp(value, 0, 2);
  applyMusicVolume();
  updateMusicUi();
}

function setMusicStyle(style) {
  state.musicStyle = style;
  if (state.audioContext) {
    state.musicNextNoteTime = state.audioContext.currentTime + 0.08;
    state.musicStep = 0;
  }
  updateMusicUi();
}

function worldPointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = WORLD.width / rect.width;
  const scaleY = WORLD.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function canDragBall(point) {
  const dx = point.x - state.ball.x;
  const dy = point.y - state.ball.y;
  return (
    length(dx, dy) <= state.ball.radius * 2.2 &&
    !state.ball.moving &&
    !state.holeFinished &&
    !state.messageOpen &&
    !state.paused &&
    !state.tennisServe &&
    !state.golfSwing &&
    !state.replayActive
  );
}

function canPlayerJump() {
  return !state.messageOpen && !state.replayActive && !state.holeFinished && state.playerJumpOffset === 0;
}

function jumpPlayer() {
  if (!canPlayerJump()) return;
  state.playerJumpVelocity = PLAYER_JUMP_VELOCITY;
}

function beginDrag(event) {
  ensureMusicStarted();
  const point = worldPointFromEvent(event);
  if (!canDragBall(point)) return;

  state.dragging = true;
  state.pointerId = event.pointerId;
  state.dragStart = { x: state.ball.x, y: state.ball.y };
  state.dragCurrent = point;
  canvas.setPointerCapture(event.pointerId);
}

function moveDrag(event) {
  if (!state.dragging || event.pointerId !== state.pointerId) return;
  state.dragCurrent = worldPointFromEvent(event);
}

function releasePointer(event) {
  if (canvas.hasPointerCapture(event.pointerId)) {
    canvas.releasePointerCapture(event.pointerId);
  }
}

function endDrag(event) {
  if (!state.dragging || event.pointerId !== state.pointerId) return;

  const point = worldPointFromEvent(event);
  const shotVector = getShotVectorFromDrag(state.dragStart, point);
  const dragX = shotVector.x;
  const dragY = shotVector.y;
  const dragLen = Math.min(length(dragX, dragY), getMaxDrag());

  if (dragLen > 8) {
    const scale = dragLen * getPowerScale();
    const nx = dragX / Math.max(length(dragX, dragY), 1);
    const ny = dragY / Math.max(length(dragX, dragY), 1);
    if (usesAutoJumpShot()) {
      jumpPlayer();
    }
    state.strokes += 1;
    state.activeShotStyle = state.playerProfile.ballStyle;
    state.activeShotRadius = state.ball.radius;
    state.activeShotFrames = [
      {
        x: state.ball.x,
        y: state.ball.y,
      },
    ];
    if (state.playerProfile.ballStyle === "tennis") {
      state.tennisServe = {
        framesLeft: TENNIS_SERVE_FRAMES,
        targetVx: nx * scale,
        targetVy: ny * scale,
      };
      state.ball.vx = 0;
      state.ball.vy = 0;
      state.ball.moving = true;
      state.ball.resting = false;
    } else if (state.playerProfile.ballStyle === "golf") {
      const facing = nx >= 0 ? 1 : -1;
      const lie = getGolfBallSetPosition(state.playerBaseX, getPlayerFloorY(), facing);
      state.golfSwing = {
        framesLeft: GOLF_SWING_FRAMES,
        targetVx: nx * scale,
        targetVy: ny * scale,
        facing,
        launchX: lie.x,
        launchY: lie.y,
      };
      state.ball.x = lie.x;
      state.ball.y = lie.y;
      state.ball.vx = 0;
      state.ball.vy = 0;
      state.ball.moving = true;
      state.ball.resting = false;
    } else {
      if (state.playerProfile.ballStyle === "football") {
        state.footballThrow = {
          framesLeft: FOOTBALL_THROW_FRAMES,
          totalFrames: FOOTBALL_THROW_FRAMES,
          direction: nx >= 0 ? 1 : -1,
        };
      }
      state.ball.vx = nx * scale;
      state.ball.vy = ny * scale;
      state.ball.moving = true;
      state.ball.resting = false;
    }
    updateHud();
  }

  releasePointer(event);
  state.dragging = false;
  state.pointerId = null;
  state.dragStart = null;
  state.dragCurrent = null;
}

function pointInRect(pointX, pointY, rect) {
  return pointX >= rect.x && pointX <= rect.x + rect.w && pointY >= rect.y && pointY <= rect.y + rect.h;
}

function ballOnSand(ball, patches, floorY) {
  const footY = ball.y + ball.radius;
  return patches.some((patch) => footY >= floorY - 4 && pointInRect(ball.x, footY, patch));
}

function reflectBallFromRect(ball, rect) {
  const nearestX = clamp(ball.x, rect.x, rect.x + rect.w);
  const nearestY = clamp(ball.y, rect.y, rect.y + rect.h);
  const dx = ball.x - nearestX;
  const dy = ball.y - nearestY;
  if (dx * dx + dy * dy > ball.radius * ball.radius) return;

  const overlapX = ball.radius - Math.abs(dx);
  const overlapY = ball.radius - Math.abs(dy);

  if (overlapX < overlapY) {
    ball.x += dx >= 0 ? overlapX : -overlapX;
    ball.vx *= -getWallBounce();
  } else {
    ball.y += dy >= 0 ? overlapY : -overlapY;
    ball.vy *= -FLOOR_BOUNCE;
    if (Math.abs(ball.vy) < STOP_SPEED) {
      ball.vy = 0;
    }
  }
}

function simulateRectCollision(simBall, rect, bounceX = getWallBounce(), bounceY = FLOOR_BOUNCE) {
  const nearestX = clamp(simBall.x, rect.x, rect.x + rect.w);
  const nearestY = clamp(simBall.y, rect.y, rect.y + rect.h);
  const dx = simBall.x - nearestX;
  const dy = simBall.y - nearestY;
  if (dx * dx + dy * dy > simBall.radius * simBall.radius) return false;

  const overlapX = simBall.radius - Math.abs(dx);
  const overlapY = simBall.radius - Math.abs(dy);

  if (overlapX < overlapY) {
    simBall.x += dx >= 0 ? overlapX : -overlapX;
    simBall.vx *= -bounceX;
  } else {
    simBall.y += dy >= 0 ? overlapY : -overlapY;
    simBall.vy *= -bounceY;
    if (Math.abs(simBall.vy) < STOP_SPEED) {
      simBall.vy = 0;
    }
  }

  return true;
}

function simulateCircleCollision(simBall, peg) {
  const dx = simBall.x - peg.x;
  const dy = simBall.y - peg.y;
  const dist = Math.hypot(dx, dy);
  const minDist = simBall.radius + peg.r;
  if (dist >= minDist || dist === 0) return false;

  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  simBall.x += nx * overlap;
  simBall.y += ny * overlap;

  const dot = simBall.vx * nx + simBall.vy * ny;
  simBall.vx -= 2 * dot * nx;
  simBall.vy -= 2 * dot * ny;
  simBall.vx *= PEG_BOUNCE;
  simBall.vy *= PEG_BOUNCE;
  return true;
}

function simulateRimCollision(simBall, rimX, rimY, rimRadius) {
  const dx = simBall.x - rimX;
  const dy = simBall.y - rimY;
  const dist = Math.hypot(dx, dy);
  const minDist = simBall.radius + rimRadius;
  if (dist >= minDist || dist === 0) return false;

  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  simBall.x += nx * overlap;
  simBall.y += ny * overlap;

  const dot = simBall.vx * nx + simBall.vy * ny;
  simBall.vx -= 2 * dot * nx;
  simBall.vy -= 2 * dot * ny;
  simBall.vx *= RIM_BOUNCE;
  simBall.vy *= RIM_BOUNCE;
  return true;
}

function getPhysicsSubstepCount(ball) {
  const projectedSpeed = Math.hypot(ball.vx, ball.vy + GRAVITY);
  return clamp(Math.ceil(projectedSpeed / COLLISION_STEP_SIZE), 1, MAX_PHYSICS_SUBSTEPS);
}

function getPreviewShotStart(angle) {
  if (state.playerProfile.ballStyle === "golf") {
    const facing = Math.cos(angle) >= 0 ? 1 : -1;
    const lie = getGolfBallSetPosition(state.playerBaseX, getPlayerFloorY(), facing);
    return {
      x: lie.x,
      y: lie.y,
      radius: getBallRadiusForStyle("golf"),
    };
  }

  return {
    x: state.dragStart?.x ?? state.ball.x,
    y: state.dragStart?.y ?? state.ball.y,
    radius: state.ball.radius,
  };
}

function buildAimPreview(hole, angle, len, startPoint = getPreviewShotStart(angle)) {
  const points = [];
  const simBall = {
    x: startPoint.x,
    y: startPoint.y,
    vx: Math.cos(angle) * len * getPowerScale(),
    vy: Math.sin(angle) * len * getPowerScale(),
    radius: startPoint.radius ?? state.ball.radius,
  };
  const board = hole.hoop
    ? {
        x: hole.hoop.x + hole.hoop.boardOffset,
        y: hole.hoop.y - hole.hoop.boardHeight + 10,
        w: hole.hoop.boardWidth,
        h: hole.hoop.boardHeight,
      }
    : null;
  let collisionPoint = null;
  let collisionNormal = null;

  const previewSteps = clamp(42 + getRunModifier("previewSteps"), 18, 82);
  for (let i = 0; i < previewSteps; i += 1) {
    const substeps = getPhysicsSubstepCount(simBall);
    let stopPreview = false;

    for (let step = 0; step < substeps; step += 1) {
      simBall.vy += GRAVITY / substeps;
      simBall.x += simBall.vx / substeps;
      simBall.y += simBall.vy / substeps;

      if (simBall.x < simBall.radius) {
        simBall.x = simBall.radius;
        simBall.vx *= -getWallBounce();
        if (!collisionPoint) {
          collisionPoint = { x: simBall.x, y: simBall.y };
          collisionNormal = { x: 1, y: 0 };
        }
      } else if (simBall.x > WORLD.width - simBall.radius) {
        simBall.x = WORLD.width - simBall.radius;
        simBall.vx *= -getWallBounce();
        if (!collisionPoint) {
          collisionPoint = { x: simBall.x, y: simBall.y };
          collisionNormal = { x: -1, y: 0 };
        }
      }

      if (simBall.y < simBall.radius) {
        simBall.y = simBall.radius;
        simBall.vy *= -getWallBounce();
      }

      for (const wall of hole.walls) {
        const beforeVx = simBall.vx;
        const beforeVy = simBall.vy;
        if (simulateRectCollision(simBall, wall, getWallBounce(), FLOOR_BOUNCE) && !collisionPoint) {
          collisionPoint = { x: simBall.x, y: simBall.y };
          collisionNormal =
            Math.abs(simBall.vx - beforeVx) > Math.abs(simBall.vy - beforeVy)
              ? { x: beforeVx > 0 ? -1 : 1, y: 0 }
              : { x: 0, y: beforeVy > 0 ? -1 : 1 };
        }
      }

      for (const peg of hole.pegs) {
        if (simulateCircleCollision(simBall, peg) && !collisionPoint) {
          const nx = simBall.x - peg.x;
          const ny = simBall.y - peg.y;
          const dist = Math.hypot(nx, ny) || 1;
          collisionPoint = { x: simBall.x, y: simBall.y };
          collisionNormal = { x: nx / dist, y: ny / dist };
        }
      }

      if (board) {
        simulateRectCollision(simBall, board, getWallBounce(), FLOOR_BOUNCE);
        simulateRimCollision(simBall, hole.hoop.x - hole.hoop.rimRadius, hole.hoop.y, 6);
        simulateRimCollision(simBall, hole.hoop.x + hole.hoop.rimRadius, hole.hoop.y, 6);
      }

      if (simBall.y + simBall.radius >= hole.floorY) {
        simBall.y = hole.floorY - simBall.radius;
        const sanded = ballOnSand(simBall, hole.sand, hole.floorY);
        simBall.vy *= sanded ? -getSandBounce() : -FLOOR_BOUNCE;
        if (Math.abs(simBall.vy) < STOP_SPEED) {
          simBall.vy = 0;
        }
        simBall.vx *= Math.pow(sanded ? getSandFriction() : getRollFriction(), 1 / substeps);
        if (hole.targetType === "golf" && hole.cup && canGolfCupCapture(simBall, hole.cup, hole.floorY)) {
          simBall.x = hole.cup.x;
          simBall.y = hole.cup.y - hole.cup.depth * 0.45;
          stopPreview = true;
        }
        if (!collisionPoint) {
          collisionPoint = { x: simBall.x, y: simBall.y };
          collisionNormal = { x: 0, y: -1 };
        }
      } else {
        simBall.vx *= Math.pow(getAirFriction(), 1 / substeps);
      }

      if (stopPreview || simBall.y > WORLD.height + 40) break;
    }

    points.push({ x: simBall.x, y: simBall.y });
    if (stopPreview) break;
    if (simBall.y > WORLD.height + 40) break;
  }

  return { points, collisionPoint, collisionNormal };
}

function reflectBallFromCircle(ball, peg) {
  const dx = ball.x - peg.x;
  const dy = ball.y - peg.y;
  const dist = Math.hypot(dx, dy);
  const minDist = ball.radius + peg.r;
  if (dist >= minDist || dist === 0) return;

  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  ball.x += nx * overlap;
  ball.y += ny * overlap;

  const dot = ball.vx * nx + ball.vy * ny;
  ball.vx -= 2 * dot * nx;
  ball.vy -= 2 * dot * ny;
  ball.vx *= PEG_BOUNCE;
  ball.vy *= PEG_BOUNCE;
}

function reflectBallFromRim(ball, rimX, rimY, rimRadius) {
  const dx = ball.x - rimX;
  const dy = ball.y - rimY;
  const dist = Math.hypot(dx, dy);
  const minDist = ball.radius + rimRadius;
  if (dist >= minDist || dist === 0) return false;

  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  ball.x += nx * overlap;
  ball.y += ny * overlap;

  const dot = ball.vx * nx + ball.vy * ny;
  ball.vx -= 2 * dot * nx;
  ball.vy -= 2 * dot * ny;
  ball.vx *= RIM_BOUNCE;
  ball.vy *= RIM_BOUNCE;
  return true;
}

function handleHoopCollision(ball, hoop, allowScore = true, graceStep = 1) {
  const board = {
    x: hoop.x + hoop.boardOffset,
    y: hoop.y - hoop.boardHeight + 10,
    w: hoop.boardWidth,
    h: hoop.boardHeight,
  };

  reflectBallFromRect(ball, board);
  const leftRimX = hoop.x - hoop.rimRadius;
  const rightRimX = hoop.x + hoop.rimRadius;
  const rimY = hoop.y;

  const openingLeft = leftRimX + ball.radius * 0.35;
  const openingRight = rightRimX - ball.radius * 0.35;
  const previousX = state.previousBallX;
  const previousY = state.previousBallY;
  const currentX = ball.x;
  const currentY = ball.y;
  const segmentDy = currentY - previousY;
  const crossedRimPlane = previousY <= rimY && currentY >= rimY && ball.vy > 0.5;
  let crossingX = currentX;

  if (crossedRimPlane) {
    const t = (rimY - previousY) / Math.max(segmentDy, 0.0001);
    crossingX = previousX + (currentX - previousX) * t;
  }

  if (crossedRimPlane && crossingX > openingLeft && crossingX < openingRight) {
    state.enteredHoopFromAbove = true;
    state.hoopEntryGraceFrames = 30;
  }

  const netBottom = rimY + hoop.cupDepth + ball.radius * 1.5;
  const segmentMinX = Math.min(previousX, currentX);
  const segmentMaxX = Math.max(previousX, currentX);
  const segmentMinY = Math.min(previousY, currentY);
  const segmentMaxY = Math.max(previousY, currentY);
  const segmentCrossesCylinderX = segmentMaxX >= openingLeft && segmentMinX <= openingRight;
  const segmentCrossesCylinderY = segmentMaxY >= rimY + 2 && segmentMinY <= netBottom;
  const continuingDownward = ball.vy > 0 && ball.vy < 16;

  if (
    allowScore &&
    state.enteredHoopFromAbove &&
    segmentCrossesCylinderX &&
    segmentCrossesCylinderY &&
    (continuingDownward || segmentDy > hoop.cupDepth * 0.5)
  ) {
    finishHole();
    return;
  }

  reflectBallFromRim(ball, leftRimX, rimY, 6);
  reflectBallFromRim(ball, rightRimX, rimY, 6);

  if (state.hoopEntryGraceFrames > 0) {
    state.hoopEntryGraceFrames = Math.max(0, state.hoopEntryGraceFrames - graceStep);
  }

  if (
    state.hoopEntryGraceFrames <= 0 &&
    (ball.y + ball.radius < rimY - 6 || ball.x <= leftRimX - ball.radius || ball.x >= rightRimX + ball.radius)
  ) {
    state.enteredHoopFromAbove = false;
  }
}

function canGolfCupCapture(ball, cup, floorY) {
  const closeEnoughX = Math.abs(ball.x - cup.x) < cup.radius + getGolfCupRadiusBonus() - ball.radius * 0.15;
  const onCupPlane = ball.y + ball.radius >= floorY - 2;
  const controllableSpeed = Math.hypot(ball.vx, ball.vy) < getGolfCupSpeedLimit();
  return closeEnoughX && onCupPlane && controllableSpeed;
}

function handleGolfCupCollision(ball, cup, floorY) {
  if (canGolfCupCapture(ball, cup, floorY)) {
    ball.x = cup.x;
    ball.y = cup.y - cup.depth * 0.45;
    finishHole();
    return true;
  }

  return false;
}

function handleBoxGoalCollision(ball, goalBox) {
  const insideBox =
    ball.x > goalBox.x + ball.radius * 0.4 &&
    ball.x < goalBox.x + goalBox.w - ball.radius * 0.4 &&
    ball.y > goalBox.y + ball.radius * 0.4 &&
    ball.y < goalBox.y + goalBox.h - ball.radius * 0.4;

  if (insideBox) {
    ball.x = goalBox.x + goalBox.w * 0.5;
    ball.y = goalBox.y + goalBox.h * 0.5;
    finishHole();
    return true;
  }

  return false;
}

function handleSoccerGoalCollision(ball, goal, floorY) {
  const post = goal.postSize ?? 10;
  const openingTop = goal.y - goal.height + post;
  const openingBottom = floorY - ball.radius * 0.35;
  const crossedFrontPlane =
    state.previousBallX + ball.radius <= goal.x &&
    ball.x + ball.radius >= goal.x &&
    ball.vx > 0.4;
  const centerInsideOpening = ball.y > openingTop + ball.radius * 0.2 && ball.y < openingBottom;

  if (crossedFrontPlane && centerInsideOpening) {
    ball.x = Math.min(goal.x + goal.depth * 0.32, goal.x + goal.depth - ball.radius - post);
    finishHole();
    return true;
  }

  const crossbar = { x: goal.x, y: goal.y - goal.height, w: goal.depth, h: post };
  const backFrame = { x: goal.x + goal.depth - post, y: goal.y - goal.height, w: post, h: goal.height };
  reflectBallFromRect(ball, crossbar);
  reflectBallFromRect(ball, backFrame);
  return false;
}

function settleBallIfStopped(ball, floorY) {
  const speed = Math.hypot(ball.vx, ball.vy);
  const onFloor = ball.y + ball.radius >= floorY - 0.5;
  if (onFloor && speed < STOP_SPEED) {
    state.playerBaseX = ball.x - 46;
    syncBallToPlayerRestPosition();
  }
}

function updatePlayerJump() {
  if (state.playerJumpOffset === 0 && state.playerJumpVelocity === 0) return;

  state.playerJumpOffset = Math.max(0, state.playerJumpOffset + state.playerJumpVelocity);
  state.playerJumpVelocity -= PLAYER_JUMP_GRAVITY;

  if (state.playerJumpOffset <= 0 && state.playerJumpVelocity < 0) {
    state.playerJumpOffset = 0;
    state.playerJumpVelocity = 0;
  }

  if (!state.ball.moving) {
    syncBallToPlayerRestPosition();
    state.previousBallX = state.ball.x;
    state.previousBallY = state.ball.y;
  }
}

function recordActiveShotFrame() {
  if (!state.activeShotFrames) return;
  state.activeShotFrames.push({
    x: state.ball.x,
    y: state.ball.y,
  });
}

function finalizeActiveShot() {
  if (!state.activeShotFrames || state.activeShotFrames.length === 0) return;

  const frames = state.activeShotFrames.slice();
  state.shotHistory.push({
    frames,
    ballStyle: state.activeShotStyle || state.playerProfile.ballStyle,
    ballRadius: state.activeShotRadius || state.ball.radius,
    color: `hsla(${22 + state.shotHistory.length * 34}, 92%, 63%, 0.72)`,
  });
  state.activeShotFrames = null;
  state.activeShotStyle = null;
  state.activeShotRadius = null;
}

function createGoalExplosion(x, y, burstStyle = state.playerProfile.ballStyle) {
  const sparks = [];
  const burstShards = [];
  for (let i = 0; i < 26; i += 1) {
    const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.18;
    const speed = 5 + Math.random() * 8;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      radius: 5 + Math.random() * 7,
      life: 20 + Math.floor(Math.random() * 10),
      maxLife: 20 + Math.floor(Math.random() * 10),
      hue: 24 + Math.random() * 90,
    });
  }
  if (usesAutoJumpShot(burstStyle)) {
    for (let i = 0; i < 20; i += 1) {
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.55;
      const speed = 8 + Math.random() * 10;
      burstShards.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.68,
        size: 16 + Math.random() * 14,
        life: 28 + Math.floor(Math.random() * 14),
        maxLife: 28 + Math.floor(Math.random() * 14),
      });
    }
  }
  return {
    x,
    y,
    framesLeft: 28,
    maxFrames: 28,
    sparks,
    burstShards,
    burstStyle,
  };
}

function cloneGoalExplosion(explosion) {
  return {
    ...explosion,
    sparks: explosion.sparks.map((spark) => ({ ...spark })),
    burstShards: (explosion.burstShards || []).map((shard) => ({ ...shard })),
  };
}

function startGoalExplosion(x, y) {
  const explosion = createGoalExplosion(x, y);
  state.goalExplosion = cloneGoalExplosion(explosion);
  state.replayGoalExplosionTemplate = cloneGoalExplosion(explosion);
}

function updateGoalExplosionInstance(explosion) {
  if (!explosion) return false;
  explosion.framesLeft -= 1;
  explosion.sparks.forEach((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vx *= 0.97;
    spark.vy += 0.22;
    spark.life -= 1;
  });
  explosion.burstShards?.forEach((shard) => {
    shard.x += shard.vx;
    shard.y += shard.vy;
    shard.vx *= 0.992;
    shard.vy += 0.12;
    shard.rotation += shard.spin;
    shard.life -= 1;
  });
  explosion.sparks = explosion.sparks.filter((spark) => spark.life > 0);
  if (explosion.burstShards) {
    explosion.burstShards = explosion.burstShards.filter((shard) => shard.life > 0);
  }
  return explosion.framesLeft > 0;
}

function updateGoalExplosion() {
  if (!state.goalExplosion) return;
  if (!updateGoalExplosionInstance(state.goalExplosion)) {
    state.goalExplosion = null;
    if (state.replayQueuedAfterExplosion && state.shotHistory.length > 0) {
      state.replayQueuedAfterExplosion = false;
      startReplay();
    }
  }
}

function updateFootballThrow() {
  if (!state.footballThrow) return;
  state.footballThrow.framesLeft -= 1;
  if (state.footballThrow.framesLeft <= 0) {
    state.footballThrow = null;
  }
}

function stepBallPhysics(ball, hole, substeps) {
  state.previousBallX = ball.x;
  state.previousBallY = ball.y;

  ball.vy += GRAVITY / substeps;
  ball.x += ball.vx / substeps;
  ball.y += ball.vy / substeps;

  if (ball.x < ball.radius) {
    ball.x = ball.radius;
    ball.vx *= -getWallBounce();
  } else if (ball.x > WORLD.width - ball.radius) {
    ball.x = WORLD.width - ball.radius;
    ball.vx *= -getWallBounce();
  }

  if (ball.y < ball.radius) {
    ball.y = ball.radius;
    ball.vy *= -getWallBounce();
  }

  hole.walls.forEach((wall) => reflectBallFromRect(ball, wall));
  hole.pegs.forEach((peg) => reflectBallFromCircle(ball, peg));
  if (hole.hoop) {
    handleHoopCollision(ball, hole.hoop, hole.targetType === "hoop", 1 / substeps);
    if (state.holeFinished) return true;
  } else if (hole.targetType === "soccer" && handleSoccerGoalCollision(ball, hole.goal, hole.floorY)) {
    return true;
  }

  if (state.holeFinished) {
    return true;
  }

  if (hole.targetType === "box" && handleBoxGoalCollision(ball, hole.goalBox)) {
    return true;
  }

  if (ball.y + ball.radius >= hole.floorY) {
    ball.y = hole.floorY - ball.radius;
    const sanded = ballOnSand(ball, hole.sand, hole.floorY);
    ball.vy *= sanded ? -getSandBounce() : -FLOOR_BOUNCE;

    if (Math.abs(ball.vy) < STOP_SPEED) {
      ball.vy = 0;
    }

    ball.vx *= Math.pow(sanded ? getSandFriction() : getRollFriction(), 1 / substeps);

    if (hole.targetType === "golf" && handleGolfCupCollision(ball, hole.cup, hole.floorY)) {
      return true;
    }
  } else {
    ball.vx *= Math.pow(getAirFriction(), 1 / substeps);
  }

  return false;
}

function updateBall() {
  const hole = currentHole();
  const ball = state.ball;
  if (!ball.moving) return;

  if (state.tennisServe) {
    state.previousBallX = ball.x;
    state.previousBallY = ball.y;
    ball.vy += GRAVITY;
    ball.x += ball.vx;
    ball.y += ball.vy;
    ball.rotation += 0.22;
    state.tennisServe.framesLeft -= 1;

    if (state.tennisServe.framesLeft <= 0) {
      const facing = Math.cos(getAimAngle()) >= 0 ? 1 : -1;
      const racketPose = getTennisRacketPose(state.playerBaseX, getPlayerFloorY(), facing);
      ball.x = racketPose.headX;
      ball.y = racketPose.headY;
      ball.vx = state.tennisServe.targetVx;
      ball.vy = state.tennisServe.targetVy;
      state.tennisServe = null;
    }

    recordActiveShotFrame();
    return;
  }

  if (state.golfSwing) {
    const facing = state.golfSwing.facing;
    const lie = getGolfBallSetPosition(state.playerBaseX, getPlayerFloorY(), facing);
    state.previousBallX = ball.x;
    state.previousBallY = ball.y;
    ball.x = lie.x;
    ball.y = lie.y;
    ball.vx = 0;
    ball.vy = 0;
    state.golfSwing.framesLeft -= 1;

    if (state.golfSwing.framesLeft <= 0) {
      ball.x = state.golfSwing.launchX;
      ball.y = state.golfSwing.launchY;
      ball.vx = state.golfSwing.targetVx;
      ball.vy = state.golfSwing.targetVy;
      state.golfSwing = null;
    }

    recordActiveShotFrame();
    return;
  }

  const previousX = ball.x;
  const substeps = getPhysicsSubstepCount(ball);

  for (let step = 0; step < substeps; step += 1) {
    if (stepBallPhysics(ball, hole, substeps)) {
      return;
    }
  }

  const onGround = ball.y + ball.radius >= hole.floorY - 0.5 && Math.abs(ball.vy) < 1.5;
  if (onGround) {
    ball.rotation += (ball.x - previousX) / Math.max(ball.radius, 1);
  } else {
    ball.rotation += ball.vx / Math.max(ball.radius * 2.8, 1);
  }

  settleBallIfStopped(ball, hole.floorY);
  recordActiveShotFrame();

  if (!ball.moving) {
    finalizeActiveShot();
  }
}

function finishHole() {
  if (state.holeFinished) return;
  state.holeFinished = true;
  recordActiveShotFrame();
  finalizeActiveShot();
  state.enteredHoopFromAbove = false;
  state.hoopEntryGraceFrames = 0;
  state.tennisServe = null;
  state.golfSwing = null;
  state.footballThrow = null;
  state.ball.moving = false;
  state.ball.vx = 0;
  state.ball.vy = 0;
  startGoalExplosion(state.ball.x, state.ball.y);

  const hole = currentHole();
  const diff = state.strokes - hole.par;
  state.totalScore += diff;
  updateHud();

  const lastHole = state.currentHoleIndex === holes.length - 1;
  const result = scoreLabelForHole(diff);
  if (lastHole) {
    const xpGain = completeMetaRun();
    showMessage(
      `${result}! Round complete at ${state.totalScore === 0 ? "even par" : state.totalScore > 0 ? `+${state.totalScore}` : state.totalScore}.`,
      "Final Card",
      `Rank ${getMetaRank()} runner. +${xpGain} XP, best score ${state.meta.bestScore === 0 ? "even par" : state.meta.bestScore > 0 ? `+${state.meta.bestScore}` : state.meta.bestScore}. Instant replay is running now.`,
      "Play Again",
    );
  } else {
    openDraftScreen(result, diff);
  }

  if (state.shotHistory.length > 0) {
    state.replayQueuedAfterExplosion = true;
    overlay.hidden = true;
    state.messageOpen = false;
  }
}

function startReplay() {
  if (state.shotHistory.length === 0) return;
  stopReplay();
  state.replayActive = true;
  state.replayFrame = 0;
  state.replayDuration = state.shotHistory.reduce((max, shot) => Math.max(max, shot.frames.length), 0);
  state.replayGoalExplosionPlayed = false;
  hideMessage();
}

function updateReplay() {
  if (!state.replayActive) return;
  state.replayFrame += 1;
  const finalShot = state.shotHistory[state.shotHistory.length - 1];
  if (
    !state.replayGoalExplosion &&
    !state.replayGoalExplosionPlayed &&
    state.replayGoalExplosionTemplate &&
    finalShot &&
    state.replayFrame >= finalShot.frames.length - 1
  ) {
    state.replayGoalExplosion = cloneGoalExplosion(state.replayGoalExplosionTemplate);
    state.replayGoalExplosionPlayed = true;
  }
  if (state.replayGoalExplosion && !updateGoalExplosionInstance(state.replayGoalExplosion)) {
    state.replayGoalExplosion = null;
  }
  if (state.replayFrame > state.replayDuration + 24) {
    stopReplay();
    if (state.holeFinished) {
      overlay.hidden = false;
      state.messageOpen = true;
    }
  }
}

function drawGoalExplosionInstance(blast) {
  if (!blast) return;
  const progress = 1 - blast.framesLeft / blast.maxFrames;
  const ringRadius = 28 + progress * 140;
  const flashRadius = 22 + progress * 54;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const flash = ctx.createRadialGradient(blast.x, blast.y, 0, blast.x, blast.y, flashRadius);
  flash.addColorStop(0, "rgba(255, 248, 220, 0.95)");
  flash.addColorStop(0.35, "rgba(255, 193, 92, 0.85)");
  flash.addColorStop(1, "rgba(255, 120, 60, 0)");
  ctx.fillStyle = flash;
  ctx.beginPath();
  ctx.arc(blast.x, blast.y, flashRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(255, 218, 110, ${0.75 - progress * 0.55})`;
  ctx.lineWidth = 12 - progress * 7;
  ctx.beginPath();
  ctx.arc(blast.x, blast.y, ringRadius, 0, Math.PI * 2);
  ctx.stroke();

  blast.sparks.forEach((spark) => {
    const alpha = spark.life / spark.maxLife;
    ctx.fillStyle = `hsla(${spark.hue}, 100%, 64%, ${alpha * 0.95})`;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.radius * alpha, 0, Math.PI * 2);
    ctx.fill();
  });

  blast.burstShards?.forEach((shard) => {
    const alpha = shard.life / shard.maxLife;
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(shard.rotation);
    const shardBall = {
      x: 0,
      y: 0,
      radius: shard.size * 0.5 * alpha,
      rotation: shard.rotation * 1.4,
      vx: shard.vx,
      vy: shard.vy,
      moving: true,
    };
    drawBall(shardBall, {
      alpha: alpha * 0.92,
      lineAlpha: alpha * 0.65,
      scale: 0.55,
      style: blast.burstStyle,
    });
    ctx.restore();
  });

  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = `rgba(255, 247, 224, ${0.9 - progress * 0.7})`;
  ctx.font = "700 44px 'Barlow Condensed'";
  ctx.textAlign = "center";
  ctx.fillText("BOOM!", blast.x, blast.y - 64 - progress * 26);
  ctx.restore();
}

function drawGoalExplosion() {
  drawGoalExplosionInstance(state.goalExplosion);
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  sky.addColorStop(0, "#244b78");
  sky.addColorStop(0.55, "#456f97");
  sky.addColorStop(1, "#f09553");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.fillStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.arc(140 + i * 170, 90 + (i % 2) * 38, 54, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(hole) {
  if (hole.targetType === "golf") {
    ctx.fillStyle = "#2f5f2d";
    ctx.fillRect(0, hole.floorY, WORLD.width, WORLD.height - hole.floorY);

    const turf = ctx.createLinearGradient(0, hole.floorY - 30, 0, hole.floorY + 30);
    turf.addColorStop(0, "#7fc96f");
    turf.addColorStop(0.55, "#58a84e");
    turf.addColorStop(1, "#2f5f2d");
    ctx.fillStyle = turf;
    ctx.fillRect(0, hole.floorY - 30, WORLD.width, 30);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x < WORLD.width; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, hole.floorY - 26);
      ctx.lineTo(x + 18, hole.floorY);
      ctx.stroke();
    }

    return;
  }

  ctx.fillStyle = "#5c3426";
  ctx.fillRect(0, hole.floorY, WORLD.width, WORLD.height - hole.floorY);

  const wood = ctx.createLinearGradient(0, hole.floorY - 30, 0, hole.floorY);
  wood.addColorStop(0, "#d27842");
  wood.addColorStop(1, "#ab5538");
  ctx.fillStyle = wood;
  ctx.fillRect(0, hole.floorY - 30, WORLD.width, 30);

  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 2;
  for (let x = 0; x < WORLD.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, hole.floorY - 30);
    ctx.lineTo(x, hole.floorY);
    ctx.stroke();
  }
}

function drawSand(patches) {
  patches.forEach((patch) => {
    ctx.fillStyle = "rgba(255, 222, 132, 0.8)";
    ctx.fillRect(patch.x, patch.y, patch.w, patch.h);
    ctx.strokeStyle = "rgba(255, 246, 210, 0.8)";
    ctx.lineWidth = 2;
    ctx.strokeRect(patch.x, patch.y, patch.w, patch.h);
  });
}

function drawWalls(walls) {
  walls.forEach((wall) => {
    ctx.fillStyle = wall.color;
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 3;
    ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
  });
}

function drawPegs(pegs) {
  pegs.forEach((peg) => {
    const grad = ctx.createRadialGradient(peg.x - peg.r * 0.3, peg.y - peg.r * 0.3, 4, peg.x, peg.y, peg.r);
    grad.addColorStop(0, "#fff5d4");
    grad.addColorStop(1, peg.color);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawHoop(hoop) {
  const boardX = hoop.x + hoop.boardOffset;
  const boardY = hoop.y - hoop.boardHeight + 10;

  ctx.fillStyle = "#dbe9f3";
  ctx.fillRect(boardX, boardY, hoop.boardWidth, hoop.boardHeight);

  ctx.fillStyle = "#f75345";
  ctx.fillRect(boardX - 75, hoop.y - 4, 82, 8);

  ctx.strokeStyle = "#f75345";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hoop.x - hoop.rimRadius, hoop.y);
  ctx.lineTo(hoop.x + hoop.rimRadius, hoop.y);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 2;
  for (let i = -18; i <= 18; i += 9) {
    ctx.beginPath();
    ctx.moveTo(hoop.x + i, hoop.y + 1);
    ctx.lineTo(hoop.x + i * 0.7, hoop.y + hoop.cupDepth);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(20, 10, 10, 0.2)";
  ctx.fillRect(hoop.x - hoop.rimRadius + 3, hoop.y + 3, hoop.rimRadius * 2 - 6, hoop.cupDepth);
}

function drawGolfCup(cup, floorY) {
  ctx.save();
  ctx.fillStyle = "#79a85b";
  ctx.fillRect(cup.x - cup.radius - 30, floorY - 10, cup.radius * 2 + 60, 12);

  ctx.fillStyle = "rgba(10, 8, 8, 0.5)";
  ctx.beginPath();
  ctx.ellipse(cup.x, floorY + 1, cup.radius, cup.radius * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0f160c";
  ctx.beginPath();
  ctx.ellipse(cup.x, floorY + 3, cup.radius - 4, cup.radius * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(238, 246, 220, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cup.x, floorY - 1, cup.radius + 1, cup.radius * 0.38, 0, Math.PI, 0);
  ctx.stroke();

  ctx.strokeStyle = "#f1f4f8";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cup.x, floorY - 1);
  ctx.lineTo(cup.x, floorY - cup.flagHeight);
  ctx.stroke();

  ctx.fillStyle = "#ff6f59";
  ctx.beginPath();
  ctx.moveTo(cup.x, floorY - cup.flagHeight);
  ctx.lineTo(cup.x + 52, floorY - cup.flagHeight + 14);
  ctx.lineTo(cup.x, floorY - cup.flagHeight + 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGoalBox(goalBox) {
  ctx.save();
  ctx.strokeStyle = "rgba(255, 246, 204, 0.8)";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(goalBox.x, goalBox.y, goalBox.w, goalBox.h);
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255, 224, 122, 0.08)";
  ctx.fillRect(goalBox.x, goalBox.y, goalBox.w, goalBox.h);
  ctx.restore();
}

function drawSoccerGoal(goal) {
  const post = goal.postSize ?? 10;
  ctx.save();

  ctx.strokeStyle = "rgba(240, 248, 255, 0.98)";
  ctx.lineWidth = post;
  ctx.beginPath();
  ctx.moveTo(goal.x, goal.y);
  ctx.lineTo(goal.x, goal.y - goal.height);
  ctx.lineTo(goal.x + goal.depth, goal.y - goal.height);
  ctx.lineTo(goal.x + goal.depth, goal.y);
  ctx.stroke();

  ctx.strokeStyle = "rgba(240, 248, 255, 0.42)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    const netX = goal.x + goal.depth * t;
    ctx.beginPath();
    ctx.moveTo(netX, goal.y - goal.height + post);
    ctx.lineTo(netX, goal.y - post * 0.5);
    ctx.stroke();
  }
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    const netY = goal.y - goal.height + t * goal.height;
    ctx.beginPath();
    ctx.moveTo(goal.x + post * 0.4, netY);
    ctx.lineTo(goal.x + goal.depth - post * 0.6, netY);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(235, 244, 255, 0.12)";
  ctx.beginPath();
  ctx.moveTo(goal.x + post * 0.5, goal.y - goal.height + post * 0.5);
  ctx.lineTo(goal.x + goal.depth - post * 0.5, goal.y - goal.height + post * 0.5);
  ctx.lineTo(goal.x + goal.depth - post * 0.5, goal.y - post * 0.5);
  ctx.lineTo(goal.x + post * 0.5, goal.y - post * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTee(tee) {
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.strokeRect(tee.x - 36, tee.y - 40, 72, 52);
  ctx.setLineDash([]);
}

function getPlayerBaseX() {
  if (state.dragStart) {
    return state.dragStart.x - 46;
  }

  return state.playerBaseX;
}

function getAimAngle() {
  if (state.dragging && state.dragStart && state.dragCurrent) {
    return Math.atan2(state.dragStart.y - state.dragCurrent.y, state.dragStart.x - state.dragCurrent.x);
  }

  if (state.tennisServe || state.golfSwing) {
    return Math.atan2(state.ball.vy, state.ball.vx || 1);
  }

  return getStandingAimAngle(state.playerBaseX);
}

function drawPlayerShadow(baseX, floorY, scale = 1, alpha = 1) {
  const jumpProgress = clamp(state.playerJumpOffset / 130, 0, 1);
  const shadowWidth = (30 - jumpProgress * 10) * scale;
  const shadowHeight = (9 - jumpProgress * 3) * scale;
  ctx.save();
  ctx.globalAlpha = alpha * (0.18 - jumpProgress * 0.08);
  ctx.fillStyle = "#091018";
  ctx.beginPath();
  ctx.ellipse(baseX + 4 * scale, floorY + 2 * scale, shadowWidth, shadowHeight, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(baseX, floorY, options = {}) {
  const {
    alpha = 1,
    scale = 1,
    shotAngle = getAimAngle(),
    tint = state.playerProfile.jersey,
    accent = state.playerProfile.accent,
    skin = state.playerProfile.skin,
    hairStyle = state.playerProfile.hair,
    heldBall = null,
  } = options;

  const footY = floorY;
  const jumpProgress = clamp(state.playerJumpOffset / 130, 0, 1);
  const risingJump = state.playerJumpOffset > 0 && state.playerJumpVelocity >= 0;
  const airborne = state.playerJumpOffset > 0;
  const extraLift = jumpProgress * 12 * scale;
  const hipY = footY - 46 * scale - extraLift * 0.35;
  const shoulderY = footY - 92 * scale - extraLift * 0.72;
  const headY = footY - 122 * scale - extraLift;
  const facing = Math.cos(shotAngle) >= 0 ? 1 : -1;
  const footballThrowProgress = state.footballThrow
    ? 1 - state.footballThrow.framesLeft / Math.max(state.footballThrow.totalFrames, 1)
    : 0;
  const footballThrowOffset =
    state.playerProfile.ballStyle === "football" && state.footballThrow
      ? footballThrowProgress < 0.45
        ? 0.95 * facing
        : (0.95 - ((footballThrowProgress - 0.45) / 0.55) * 1.45) * facing
      : 0;
  const activeShotPose = state.dragging || state.tennisServe || state.golfSwing || state.footballThrow;
  const armAngle = clamp(
    shotAngle - (airborne && activeShotPose ? 0.08 : 0) + jumpProgress * 0.06 * facing - footballThrowOffset,
    -Math.PI * 0.95,
    Math.PI * 0.15,
  );
  const rearArmAngle = armAngle - 0.45 * facing + jumpProgress * 0.08 * facing + footballThrowOffset * 0.35;
  const frontLegAngle = airborne ? (risingJump ? 1.08 : 0.82) * facing : activeShotPose ? 0.65 * facing : 0.35 * facing;
  const backLegAngle = airborne ? (risingJump ? -0.86 : -0.58) * facing : -0.32 * facing;
  const frontFootY = footY - (airborne ? (risingJump ? 16 : 9) * jumpProgress * scale : 0);
  const backFootY = footY - (airborne ? (risingJump ? 22 : 12) * jumpProgress * scale : 0);
  const waistX = baseX + 1.5 * scale * facing;
  const chestX = baseX + 3.5 * scale * facing;
  const chestY = shoulderY + 10 * scale;
  const neckY = headY + 14 * scale;
  const frontKneeX = baseX + Math.cos(frontLegAngle) * 13 * scale;
  const frontKneeY = hipY + 24 * scale + jumpProgress * 3 * scale;
  const backKneeX = baseX + Math.cos(backLegAngle) * -9 * scale;
  const backKneeY = hipY + 27 * scale + jumpProgress * 4 * scale;
  const golfClubPose = state.playerProfile.ballStyle === "golf" ? getGolfClubPose(baseX, floorY, facing, scale) : null;
  const leadHandX = golfClubPose ? golfClubPose.handX : baseX + Math.cos(armAngle) * 46 * scale;
  const leadHandY = golfClubPose ? golfClubPose.handY : shoulderY + Math.sin(armAngle) * 46 * scale;
  const trailHandX = golfClubPose ? golfClubPose.handX + 9 * scale * facing : baseX + Math.cos(rearArmAngle) * 28 * scale;
  const trailHandY = golfClubPose ? golfClubPose.handY - 10 * scale : shoulderY + 10 * scale + Math.sin(rearArmAngle) * 28 * scale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.strokeStyle = "rgba(26, 16, 10, 0.32)";
  ctx.lineWidth = 14 * scale;
  ctx.beginPath();
  ctx.moveTo(waistX, hipY + 5 * scale);
  ctx.quadraticCurveTo(baseX + 5 * scale * facing, hipY + 18 * scale, frontKneeX, frontKneeY);
  ctx.quadraticCurveTo(
    frontKneeX + 4 * scale * facing,
    frontKneeY + 13 * scale,
    baseX + Math.cos(frontLegAngle) * 26 * scale,
    frontFootY,
  );
  ctx.moveTo(waistX - 4 * scale * facing, hipY + 3 * scale);
  ctx.quadraticCurveTo(baseX - 9 * scale * facing, hipY + 20 * scale, backKneeX, backKneeY);
  ctx.quadraticCurveTo(
    backKneeX - 3 * scale * facing,
    backKneeY + 11 * scale,
    baseX + Math.cos(backLegAngle) * -18 * scale,
    backFootY,
  );
  ctx.stroke();

  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(baseX - 17 * scale, shoulderY - 2 * scale);
  ctx.bezierCurveTo(
    baseX - 24 * scale,
    shoulderY + 20 * scale,
    baseX - 20 * scale,
    hipY + 8 * scale,
    waistX - 12 * scale,
    hipY + 14 * scale,
  );
  ctx.bezierCurveTo(
    waistX - 2 * scale,
    hipY + 18 * scale,
    waistX + 12 * scale,
    hipY + 18 * scale,
    waistX + 18 * scale,
    hipY + 10 * scale,
  );
  ctx.bezierCurveTo(
    chestX + 23 * scale,
    shoulderY + 22 * scale,
    chestX + 22 * scale,
    shoulderY - 4 * scale,
    chestX + 10 * scale,
    shoulderY - 8 * scale,
  );
  ctx.bezierCurveTo(
    baseX + 1 * scale,
    shoulderY - 13 * scale,
    baseX - 12 * scale,
    shoulderY - 12 * scale,
    baseX - 17 * scale,
    shoulderY - 2 * scale,
  );
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(baseX - 13 * scale, shoulderY + 10 * scale);
  ctx.bezierCurveTo(baseX - 5 * scale, shoulderY + 2 * scale, baseX + 7 * scale, shoulderY + 2 * scale, baseX + 13 * scale, shoulderY + 10 * scale);
  ctx.lineTo(baseX + 9 * scale, shoulderY + 30 * scale);
  ctx.bezierCurveTo(baseX + 3 * scale, shoulderY + 28 * scale, baseX - 3 * scale, shoulderY + 28 * scale, baseX - 9 * scale, shoulderY + 30 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 11 * scale;
  ctx.beginPath();
  ctx.moveTo(chestX - 5 * scale * facing, shoulderY + 6 * scale);
  ctx.quadraticCurveTo(
    chestX + 10 * scale * facing,
    shoulderY + 6 * scale,
    leadHandX,
    leadHandY,
  );
  ctx.moveTo(baseX - 6 * scale * facing, shoulderY + 11 * scale);
  ctx.quadraticCurveTo(
    baseX + 2 * scale * facing,
    shoulderY + 18 * scale,
    trailHandX,
    trailHandY,
  );
  ctx.stroke();

  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(leadHandX, leadHandY, 5.3 * scale, 0, Math.PI * 2);
  ctx.arc(trailHandX, trailHandY, 5 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(baseX + 1 * scale * facing, headY, 15 * scale, 17 * scale, -0.04 * facing, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(baseX - 6 * scale, neckY);
  ctx.quadraticCurveTo(baseX, shoulderY - 2 * scale, baseX + 6 * scale, neckY);
  ctx.lineTo(baseX + 4 * scale, shoulderY + 6 * scale);
  ctx.quadraticCurveTo(baseX, shoulderY + 3 * scale, baseX - 4 * scale, shoulderY + 6 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#22150d";
  if (hairStyle === "buzz") {
    ctx.beginPath();
    ctx.ellipse(baseX, headY - 8 * scale, 13 * scale, 7 * scale, 0, Math.PI, 0);
    ctx.fill();
  } else if (hairStyle === "fade") {
    ctx.beginPath();
    ctx.ellipse(baseX + 2 * scale, headY - 9 * scale, 14 * scale, 9 * scale, -0.18, Math.PI, 0);
    ctx.fill();
  } else if (hairStyle === "curls") {
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(baseX + i * 5.2 * scale, headY - 10 * scale + Math.abs(i % 2) * 2 * scale, 5.5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hairStyle === "headband") {
    ctx.beginPath();
    ctx.ellipse(baseX, headY - 4 * scale, 15 * scale, 5 * scale, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(baseX - 14 * scale, headY - 6 * scale, 28 * scale, 5 * scale);
  }

  ctx.fillStyle = "#f7f3eb";
  ctx.beginPath();
  ctx.roundRect(baseX - 9 * scale, shoulderY + 8 * scale, 18 * scale, 20 * scale, 6 * scale);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(baseX - 9 * scale, shoulderY + 24 * scale, 18 * scale, 6 * scale, 3 * scale);
  ctx.fill();
  ctx.fillStyle = tint;
  ctx.font = `${700 * scale} 12px 'Barlow Condensed'`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.playerProfile.number, baseX, shoulderY + 18 * scale);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";

  const hand = golfClubPose
    ? { x: leadHandX, y: leadHandY }
    : getPlayerHandPosition(baseX, floorY, shotAngle, scale);

  if (state.playerProfile.ballStyle === "golf") {
    ctx.save();
    ctx.strokeStyle = "#d7dde4";
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(golfClubPose.handX, golfClubPose.handY);
    ctx.lineTo(golfClubPose.headX, golfClubPose.headY);
    ctx.stroke();
    ctx.strokeStyle = "#8c97a3";
    ctx.lineWidth = 5 * scale;
    ctx.beginPath();
    ctx.moveTo(golfClubPose.headX, golfClubPose.headY);
    ctx.lineTo(golfClubPose.headX - 13 * scale * facing, golfClubPose.headY + 6 * scale);
    ctx.stroke();
    ctx.restore();
  } else if (state.playerProfile.ballStyle === "tennis") {
    const racketPose = getTennisRacketPose(baseX, floorY, facing, scale);
    const racketHandX = racketPose.handX;
    const racketHandY = racketPose.handY;
    ctx.save();
    ctx.strokeStyle = "#f4f7fb";
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.moveTo(racketHandX, racketHandY);
    ctx.lineTo(racketHandX + 10 * scale * facing, racketHandY + 42 * scale);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
      racketPose.headX,
      racketPose.headY,
      18 * scale,
      24 * scale,
      racketPose.headRotation,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
    ctx.strokeStyle = "rgba(244, 247, 251, 0.55)";
    ctx.lineWidth = 1.2 * scale;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      racketPose.headX,
      racketPose.headY,
      15.5 * scale,
      21.5 * scale,
      racketPose.headRotation,
      0,
      Math.PI * 2,
    );
    ctx.clip();
    ctx.beginPath();
    for (let i = -2; i <= 2; i += 1) {
      const xOffset = i * 7 * scale * facing;
      ctx.moveTo(racketPose.headX + xOffset, racketPose.headY - 22 * scale);
      ctx.lineTo(racketPose.headX + xOffset, racketPose.headY + 22 * scale);
    }
    for (let i = -2; i <= 2; i += 1) {
      const yOffset = i * 9 * scale;
      ctx.moveTo(racketPose.headX - 22 * scale * facing, racketPose.headY + yOffset);
      ctx.lineTo(racketPose.headX + 22 * scale * facing, racketPose.headY + yOffset);
    }
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  if (heldBall && !state.tennisServe) {
    let heldBallX = hand.x;
    let heldBallY = hand.y;
    if (state.playerProfile.ballStyle === "tennis") {
      heldBallX = hand.x + 10 * scale * facing;
      heldBallY = hand.y - 2 * scale;
    }
    drawBall(
      { x: heldBallX, y: heldBallY, radius: heldBall.radius ?? BALL_RADIUS },
      { alpha: alpha * 0.98, lineAlpha: alpha * 0.62, scale: 1 },
    );
  }

  ctx.restore();
}

function drawBall(ball, options = {}) {
  const { alpha = 1, lineAlpha = alpha, scale = 1, style = state.playerProfile.ballStyle } = options;
  const radius = ball.radius * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(ball.x, ball.y);
  if (style === "football") {
    const speed = Math.hypot(ball.vx || 0, ball.vy || 0);
    const length = radius * 2.15;
    const width = radius * 1.3;
    const flightAngle = speed > 0.35 ? Math.atan2(ball.vy || 0, ball.vx || 1) : ball.rotation || 0;
    const wobble = ball.moving ? Math.sin((ball.rotation || 0) * 2.6) * Math.max(0.01, 0.14 - speed * 0.01) : 0;
    const laceSpin = Math.cos((ball.rotation || 0) * 2.8);
    const seamOffset = laceSpin * width * 0.16;
    ctx.rotate(flightAngle + wobble);
    const footballGrad = ctx.createLinearGradient(-length * 0.5, -width * 0.5, length * 0.5, width * 0.5);
    footballGrad.addColorStop(0, "#8b552d");
    footballGrad.addColorStop(1, "#512a14");
    ctx.fillStyle = footballGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, length * 0.5, width * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(44, 22, 10, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, seamOffset, length * 0.42, width * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.82)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-width * 0.22, seamOffset);
    ctx.lineTo(width * 0.22, seamOffset);
    ctx.stroke();
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 3, seamOffset - 4 * Math.abs(laceSpin));
      ctx.lineTo(i * 3, seamOffset + 4 * Math.abs(laceSpin));
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  ctx.rotate(ball.rotation || 0);
  const grad = ctx.createRadialGradient(-5, -5, 3, 0, 0, ball.radius);
  let seamColor = "rgba(90, 32, 0, 0.55)";
  if (style === "classic") {
    grad.addColorStop(0, "#ffdca6");
    grad.addColorStop(1, "#d66d22");
  } else if (style === "golf") {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(1, "#d6dde4");
    seamColor = "rgba(180, 188, 196, 0.65)";
  } else if (style === "soccer") {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(1, "#d9dee5");
    seamColor = "rgba(25, 30, 36, 0.65)";
  } else if (style === "tennis") {
    grad.addColorStop(0, "#fbffb2");
    grad.addColorStop(1, "#b7d62f");
    seamColor = "rgba(245, 255, 224, 0.92)";
  } else if (style === "neon") {
    grad.addColorStop(0, "#fff6b8");
    grad.addColorStop(0.45, "#ff7a5c");
    grad.addColorStop(1, "#9327d6");
    seamColor = "rgba(40, 12, 62, 0.62)";
  } else if (style === "mint") {
    grad.addColorStop(0, "#f3fff7");
    grad.addColorStop(0.5, "#8ef0c8");
    grad.addColorStop(1, "#1b9aaa");
    seamColor = "rgba(9, 78, 84, 0.58)";
  } else if (style === "eight") {
    grad.addColorStop(0, "#606060");
    grad.addColorStop(1, "#0f0f0f");
    seamColor = "rgba(255, 255, 255, 0.35)";
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = lineAlpha;
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 2;
  if (style === "golf") {
    ctx.fillStyle = "rgba(210, 217, 224, 0.8)";
    for (let row = -2; row <= 2; row += 1) {
      for (let col = -2; col <= 2; col += 1) {
        const dx = col * radius * 0.24 + (row % 2) * radius * 0.1;
        const dy = row * radius * 0.22;
        if (dx * dx + dy * dy < radius * radius * 0.72) {
          ctx.beginPath();
          ctx.arc(dx, dy, radius * 0.06, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (style === "soccer") {
    ctx.fillStyle = "#151515";
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.28);
    ctx.lineTo(radius * 0.22, -radius * 0.08);
    ctx.lineTo(radius * 0.14, radius * 0.2);
    ctx.lineTo(-radius * 0.14, radius * 0.2);
    ctx.lineTo(-radius * 0.22, -radius * 0.08);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 5; i += 1) {
      const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * radius * 0.52, Math.sin(angle) * radius * 0.52, radius * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === "tennis") {
    ctx.beginPath();
    ctx.arc(-radius * 0.25, 0, radius * 0.62, -0.8, 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.25, 0, radius * 0.62, Math.PI - 0.8, Math.PI + 0.8);
    ctx.stroke();
  } else if (style === "eight") {
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.font = "700 13px 'Instrument Sans'";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("8", 0, 1);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, -0.9, 2.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-radius * 0.9, 0);
    ctx.quadraticCurveTo(0, radius * 0.3, radius * 0.95, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawReplayGhosts() {
  if (!state.replayActive) return;

  for (let i = 0; i < state.shotHistory.length; i += 1) {
    const shot = state.shotHistory[i];
    const shotStyle = shot.ballStyle || state.playerProfile.ballStyle;
    const shotRadius = shot.ballRadius || getBallRadiusForStyle(shotStyle);
    const ghostIndex = Math.min(state.replayFrame, shot.frames.length - 1);
    if (ghostIndex < 0) continue;
    const ghost = shot.frames[ghostIndex];
    const trailStart = Math.max(0, ghostIndex - 18);

    ctx.save();
    for (let j = trailStart; j <= ghostIndex; j += 1) {
      const point = shot.frames[j];
      const intensity = (j - trailStart + 1) / (ghostIndex - trailStart + 1 || 1);
      ctx.globalAlpha = 0.08 + intensity * 0.2;
      ctx.fillStyle = shot.color;
      ctx.beginPath();
      ctx.arc(point.x, point.y, shotRadius * (0.28 + intensity * 0.1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const firstFrame = shot.frames[0];
    const secondFrame = shot.frames[Math.min(1, shot.frames.length - 1)] || firstFrame;
    const shotAngle = Math.atan2(secondFrame.y - firstFrame.y, secondFrame.x - firstFrame.x || 1);
    drawPlayer(firstFrame.x - 46, currentHole().floorY, {
      alpha: i === state.shotHistory.length - 1 ? 0.42 : 0.22,
      scale: i === state.shotHistory.length - 1 ? 0.98 : 0.92,
      shotAngle,
      tint: "rgba(27, 53, 87, 0.92)",
      accent: shot.color,
    });

    drawBall(
      { x: ghost.x, y: ghost.y, radius: shotRadius },
      {
        alpha: i === state.shotHistory.length - 1 ? 0.95 : 0.52,
        lineAlpha: 0.45,
        scale: i === state.shotHistory.length - 1 ? 1 : 0.94,
        style: shotStyle,
      },
    );
  }

  ctx.save();
  ctx.fillStyle = "rgba(7, 15, 24, 0.55)";
  ctx.fillRect(32, 124, 242, 52);
  ctx.fillStyle = "#f8f4eb";
  ctx.font = "700 24px 'Barlow Condensed'";
  ctx.fillText("INSTANT REPLAY", 48, 156);
  ctx.font = "500 15px 'Instrument Sans'";
  ctx.fillStyle = "rgba(248, 244, 235, 0.76)";
  ctx.fillText("Every shot plays at once", 48, 173);
  ctx.restore();
}

function drawAimLine() {
  if (!state.dragging || !state.dragStart || !state.dragCurrent) return;

  const hole = currentHole();
  const shotVector = getShotVectorFromDrag(state.dragStart, state.dragCurrent);
  const dx = shotVector.x;
  const dy = shotVector.y;
  const len = Math.min(length(dx, dy), getMaxDrag());
  const angle = Math.atan2(dy, dx);
  const shotStart = getPreviewShotStart(angle);
  const endX = shotStart.x + Math.cos(angle) * len;
  const endY = shotStart.y + Math.sin(angle) * len;
  const preview = buildAimPreview(hole, angle, len, shotStart);

  ctx.save();
  ctx.strokeStyle = "rgba(140, 242, 138, 0.92)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(shotStart.x, shotStart.y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  for (let i = 0; i < preview.points.length; i += 1) {
    const point = preview.points[i];
    ctx.beginPath();
    ctx.arc(point.x, point.y, Math.max(2, 6 - i * 0.09), 0, Math.PI * 2);
    ctx.fill();
  }

  if (preview.collisionPoint && preview.collisionNormal) {
    const tangent = { x: -preview.collisionNormal.y, y: preview.collisionNormal.x };
    const markerSize = 28;

    ctx.strokeStyle = "rgba(255, 214, 102, 0.95)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(
      preview.collisionPoint.x - tangent.x * markerSize,
      preview.collisionPoint.y - tangent.y * markerSize,
    );
    ctx.lineTo(
      preview.collisionPoint.x + tangent.x * markerSize,
      preview.collisionPoint.y + tangent.y * markerSize,
    );
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 214, 102, 0.95)";
    ctx.beginPath();
    ctx.arc(preview.collisionPoint.x, preview.collisionPoint.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTitle(hole) {
  ctx.save();
  ctx.fillStyle = "rgba(11, 21, 31, 0.42)";
  ctx.fillRect(32, 32, 340, 106);
  ctx.fillStyle = "#f8f4eb";
  ctx.font = "700 34px 'Barlow Condensed'";
  ctx.fillText(hole.name, 52, 68);
  ctx.fillStyle = "rgba(248, 244, 235, 0.75)";
  ctx.font = "500 18px 'Instrument Sans'";
  ctx.fillText(hole.guide, 52, 92, 275);
  ctx.font = "600 16px 'Instrument Sans'";
  ctx.fillStyle = state.playerProfile.accent;
  ctx.fillText(state.playerProfile.name, 52, 116, 220);
  if (state.run.currentBossTrait || state.run.upgrades.length > 0 || state.run.curses.length > 0) {
    ctx.fillStyle = "rgba(248, 244, 235, 0.78)";
    ctx.font = "600 14px 'Instrument Sans'";
    const bossText = state.run.currentBossTrait ? ` | ${state.run.currentBossTrait.name}` : "";
    ctx.fillText(`Upgrades ${state.run.upgrades.length} | Curses ${state.run.curses.length}${bossText}`, 52, 134, 270);
  }
  ctx.restore();
}

function render() {
  const hole = currentHole();
  ctx.clearRect(0, 0, WORLD.width, WORLD.height);

  drawBackground();
  drawGround(hole);
  drawSand(hole.sand);
  drawWalls(hole.walls);
  drawPegs(hole.pegs);
  if (hole.targetType === "hoop") {
    drawHoop(hole.hoop);
  } else if (hole.targetType === "golf") {
    drawGolfCup(hole.cup, hole.floorY);
  } else if (hole.targetType === "soccer") {
    drawSoccerGoal(hole.goal);
  } else {
    drawHoop(hole.hoop);
  }
  drawTee(hole.tee);
  drawPlayerShadow(getPlayerBaseX(), currentHole().floorY);
  drawPlayer(getPlayerBaseX(), getPlayerFloorY(), {
    alpha: state.replayActive ? 0.12 : 1,
    scale: 1,
    heldBall: !state.replayActive && !state.ball.moving && state.playerProfile.ballStyle !== "golf" ? state.ball : null,
  });
  drawAimLine();
  if (state.replayActive) {
    drawReplayGhosts();
    drawGoalExplosionInstance(state.replayGoalExplosion);
  } else if (state.ball.moving || state.playerProfile.ballStyle === "golf") {
    drawBall(state.ball);
  }
  drawGoalExplosion();
  drawTitle(hole);
}

function frame() {
  if (state.replayActive) {
    updateReplay();
  } else if (!state.paused) {
    updatePlayerJump();
    updateBall();
    updateFootballThrow();
    updateGoalExplosion();
  }
  render();
  requestAnimationFrame(frame);
}

overlayButton.addEventListener("click", () => {
  ensureMusicStarted();
  if (state.overlayMode === "settings") {
    if (state.paused) {
      hideMessage();
      state.paused = false;
    } else {
      openStartScreen();
    }
    return;
  }

  if (state.overlayMode === "customize") {
    applyCustomization();
    openStartScreen();
    return;
  }

  if (!state.roundStarted) {
    applyCustomization();
    startNewRun();
    state.roundStarted = true;
    hideMessage();
    return;
  }

  if (state.holeFinished) {
    if (state.currentHoleIndex === holes.length - 1) {
      startNewRun();
      state.roundStarted = true;
      hideMessage();
    } else {
      loadHole(state.currentHoleIndex + 1, true);
    }
  } else {
    hideMessage();
  }
});

customizeButton.addEventListener("click", () => {
  ensureMusicStarted();
  syncCustomizerInputs();
  openCustomizer();
});

settingsButton.addEventListener("click", () => {
  ensureMusicStarted();
  openSettings(state.paused);
});

menuButton.addEventListener("click", () => {
  ensureMusicStarted();
  state.paused = false;
  stopReplay();
  openStartScreen();
});

draftPanel.addEventListener("click", (event) => {
  const card = event.target.closest(".draft-card");
  if (!card) return;
  ensureMusicStarted();
  applyDraftChoice(card.dataset.choiceId);
});

musicToggleButton.addEventListener("click", () => {
  toggleMusic();
});

musicVolumeInput.addEventListener("input", () => {
  setMusicVolume(Number(musicVolumeInput.value) / 50);
});

musicStyleSelect.addEventListener("change", () => {
  setMusicStyle(musicStyleSelect.value);
});

playerNameInput.addEventListener("input", applyCustomization);
playerSkinSelect.addEventListener("change", applyCustomization);
playerJerseySelect.addEventListener("change", applyCustomization);
playerAccentSelect.addEventListener("change", applyCustomization);
playerHairSelect.addEventListener("change", applyCustomization);
playerNumberInput.addEventListener("input", applyCustomization);
ballStyleSelect.addEventListener("change", applyCustomization);
playerNumberInput.addEventListener("blur", () => {
  if (!playerNumberInput.value.trim()) {
    playerNumberInput.value = "7";
  } else {
    playerNumberInput.value = String(playerNumberInput.value).replace(/\D/g, "").slice(0, 2);
  }
  applyCustomization();
});

resetHoleButton.addEventListener("click", () => {
  ensureMusicStarted();
  state.paused = false;
  stopReplay();
  loadHole(state.currentHoleIndex, true);
});

nextHoleButton.addEventListener("click", () => {
  ensureMusicStarted();
  state.paused = false;
  stopReplay();
  if (state.currentHoleIndex === holes.length - 1) {
    startNewRun();
    hideMessage();
    return;
  }
  loadHole(state.currentHoleIndex + 1, true);
});

canvas.addEventListener("pointerdown", beginDrag);
canvas.addEventListener("pointermove", moveDrag);
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);
pauseButton.addEventListener("click", () => {
  ensureMusicStarted();
  if (state.messageOpen || state.replayActive || state.holeFinished) return;
  state.paused = true;
  openSettings(true);
});
window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" || event.key === " " || event.code === "Space") {
    if (usesAutoJumpShot()) {
      return;
    }
    ensureMusicStarted();
    event.preventDefault();
    jumpPlayer();
  }
});

syncCustomizerInputs();
updateMusicUi();
loadHole(0, false);
openStartScreen();
frame();
