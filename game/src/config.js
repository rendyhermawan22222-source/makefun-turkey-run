// GOBBLE RUN — configuration: the world, its characters, its three escape
// routes and the three days before Thanksgiving. All tuning lives here so
// the rest of the game reads like a story, not a spreadsheet.

export const GAME_NAME = 'GOBBLE RUN';
export const GAME_SUBTITLE = 'The Great Thanksgiving Escape';

export const VIEW = { width: 1280, height: 720 };

// The three lanes of the farmyard the turkey can run in (y positions).
export const LANES = [300, 440, 580];
export const TURKEY_HOME_X = 260;

// Days until Thanksgiving. Each day is one run with a distance goal;
// finishing Day 3 reaches the forest gate and the turkey escapes.
export const DAYS = [
  {
    name: 'MONDAY',
    title: 'The Farmer Wakes',
    goalMeters: 900,
    baseSpeed: 300,
    tip: 'Hilda: "Corn fills your belly AND your stamina, dear. Eat everything."',
    sky: ['#ffd9a0', '#ff9e5e', '#7ec8e3'],
  },
  {
    name: 'TUESDAY',
    title: 'Biscuit Is Loose',
    goalMeters: 1200,
    baseSpeed: 340,
    tip: 'Hilda: "The dog dashes in straight lines. Hop sideways when he barks!"',
    sky: ['#ffe6b0', '#ffb347', '#8fd0e8'],
  },
  {
    name: 'WEDNESDAY',
    title: 'Thanksgiving Eve',
    goalMeters: 1500,
    baseSpeed: 385,
    tip: 'Hilda: "The oven is hottest tonight. The forest gate is past the river."',
    sky: ['#ffc98a', '#ff8a4d', '#6fb7dd'],
  },
];

// Named characters — the lesson from the cooking-game loss was that a game
// needs named characters with stories, not anonymous sprites.
export const CHARACTERS = {
  turkey: {
    name: 'Giblet',
    role: 'The turkey. You. 14 pounds of pure determination.',
    color: '#8a5a2b',
  },
  farmer: {
    name: 'Farmer Bram',
    role: 'Owns the farm, the oven and the carving knife. Never skips dinner.',
    color: '#3b6ea5',
  },
  dog: {
    name: 'Biscuit',
    role: 'The farm dog. Fast, loyal, and easily distracted by corn.',
    color: '#a06a35',
  },
  hen: {
    name: 'Old Hen Hilda',
    role: 'The guide. Has escaped Thanksgiving nine times. Gives tips.',
    color: '#e8e0d0',
  },
  critic: {
    name: 'Critic Crow Cawrl',
    role: 'The food critic of the barnyard. Rates every escape for style.',
    color: '#22242e',
  },
  farmhand: {
    name: 'Mabel',
    role: 'The farmhand. Leaves the barn door open. On purpose. Probably.',
    color: '#c25b7a',
  },
};

// The three escape routes, chosen at each fork. Each one changes the
// obstacle mix, the scenery and the risk/reward for the rest of the day.
export const ROUTES = {
  barn: {
    id: 'barn',
    name: 'THE BARN ROUTE',
    blurb: 'Tight rafters, plenty of corn, fences everywhere.',
    cornBonus: 1.6,
    fenceChance: 0.42,
    knifeChance: 0.8,
    speed: 1.0,
    ground: '#b98a4e',
    accent: '#a83232',
  },
  cornfield: {
    id: 'cornfield',
    name: 'THE CORNFIELD',
    blurb: 'Tall corn hides you from Bram. Mud slows everyone down.',
    cornBonus: 2.2,
    fenceChance: 0.25,
    knifeChance: 0.6,
    speed: 0.88,
    ground: '#7d9b3f',
    accent: '#e0a92e',
  },
  river: {
    id: 'river',
    name: 'THE RIVER ROAD',
    blurb: 'Logs to hop, open sky, few knives — but the current is fast.',
    cornBonus: 1.0,
    fenceChance: 0.3,
    knifeChance: 0.45,
    speed: 1.18,
    ground: '#5e8f7b',
    accent: '#3f7fb5',
  },
};

export const TUNING = {
  lives: 3,
  staminaMax: 100,
  sprintDrainPerSec: 34,
  staminaRegenPerSec: 9,
  cornStamina: 14,
  cornScore: 10,
  featherScore: 50,
  nearMissScore: 25,
  meterScore: 1,
  gobbleModeSeconds: 6,
  feathersForGobble: 3,
  invulnerableSeconds: 2.0,
  farmerStartGap: 300,
  farmerCatchGap: 0,
  farmerPatrolSpeed: 210,
  farmerChaseSpeed: 430,
  farmerSuspicionRange: 520,
  dogDashCooldownSec: 7,
  knifeTelegraphSec: 0.9,
  ovenHeatDrainPerSec: 22,
  forkAtFractions: [0.34, 0.67],
};

export const HIGH_SCORE_KEY = 'gobble-run-high-scores-v1';
export const HIGH_SCORE_COUNT = 5;

// Critic Crow's style verdicts, by the run's style score.
export function criticVerdict(style) {
  if (style >= 90) return { stars: 5, line: '"A masterclass. I have seen chefs weep. 5 stars." — Cawrl' };
  if (style >= 70) return { stars: 4, line: '"Bold, buttery, brave. The corn work! 4 stars." — Cawrl' };
  if (style >= 45) return { stars: 3, line: '"A decent escape. Needs more garnish. 3 stars." — Cawrl' };
  if (style >= 20) return { stars: 2, line: '"Technically an escape. The farmer noticed. 2 stars." — Cawrl' };
  return { stars: 1, line: '"I have eaten better escapes. 1 star." — Cawrl' };
}
