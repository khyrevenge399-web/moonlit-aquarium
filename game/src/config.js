// Moonlit Aquarium — layout constants and the six twin tanks.
//
// Every scene is painted twice by art.js: once as the original and once as
// its twin, where a handful of quiet changes are hiding. Each difference
// below names where it sits in panel coordinates (584 x 480), how generous
// its click radius is, and the words the game speaks when you ring it.

export const VIEW = { width: 1280, height: 720 };
export const PANEL = { width: 584, height: 480, top: 148, left: 36, right: 660 };
export const HINTS_PER_SCENE = 3;
export const MISS_PENALTY_SECONDS = 5;

const diff = (x, y, r, label) => ({ x, y, r, label });

export const SCENES = [
  {
    id: 'reef',
    name: 'Coral Reef',
    tagline: 'Sunlight and coral towers.',
    seconds: 110,
    differences: [
      diff(118, 148, 42, 'the little fish turned orange'),
      diff(458, 92, 36, 'a bubble quietly vanished'),
      diff(302, 398, 40, 'the starfish changed its coat'),
      diff(502, 326, 44, 'a coral branch went missing'),
      diff(208, 272, 40, 'the seahorse blushed pink'),
    ],
  },
  {
    id: 'kelp',
    name: 'Kelp Forest',
    tagline: 'Green ribbons, sleepy current.',
    seconds: 125,
    differences: [
      diff(96, 112, 42, 'the striped fish lost its stripes'),
      diff(252, 182, 40, 'a baby jelly drifted in'),
      diff(424, 138, 40, 'the crab swapped its shell colour'),
      diff(162, 362, 42, 'the clam opened to show its pearl'),
      diff(482, 302, 44, 'a kelp leaf slipped away'),
      diff(332, 88, 36, 'a ring of bubbles appeared'),
    ],
  },
  {
    id: 'galleon',
    name: 'Sunken Galleon',
    tagline: 'A wreck still guarding its gold.',
    seconds: 140,
    differences: [
      diff(148, 118, 42, 'the flag changed its colours'),
      diff(302, 212, 38, 'a porthole lamp went dark'),
      diff(456, 158, 40, 'the mast lantern is gone'),
      diff(122, 352, 48, 'the treasure chest swung open'),
      diff(382, 382, 44, 'the octopus tucked a tentacle away'),
      diff(506, 332, 40, 'one cannonball rolled off'),
      diff(242, 302, 40, 'one fish left the school'),
    ],
  },
  {
    id: 'jelly',
    name: 'Jellyfish Drift',
    tagline: 'Slow bells of light in violet water.',
    seconds: 140,
    differences: [
      diff(132, 132, 52, 'the great jelly turned violet'),
      diff(302, 92, 40, 'a small jelly drifted away'),
      diff(452, 182, 48, 'the spotted jelly lost its spots'),
      diff(202, 302, 46, 'a tentacle grew longer'),
      diff(402, 342, 38, 'a plankton star began to glow'),
      diff(92, 392, 42, 'the mushroom coral turned teal'),
      diff(512, 92, 36, 'the bubble column doubled'),
    ],
  },
  {
    id: 'cove',
    name: 'Turtle Cove',
    tagline: 'Warm sand, slow swimmers.',
    seconds: 155,
    differences: [
      diff(202, 172, 56, 'a spot faded from the turtle shell'),
      diff(422, 122, 44, 'the baby turtle swam off'),
      diff(112, 322, 42, 'the crab raised both claws'),
      diff(332, 362, 40, 'an extra starfish arrived'),
      diff(502, 262, 40, 'the sea flower closed'),
      diff(262, 82, 40, 'the lead fish turned silver'),
      diff(462, 402, 40, 'the shell hid its pearl'),
      diff(152, 432, 38, 'the sand dollar flipped over'),
    ],
  },
  {
    id: 'trench',
    name: 'Midnight Trench',
    tagline: 'Where the only lamps are alive.',
    seconds: 155,
    differences: [
      diff(142, 142, 50, 'the anglerfish lure turned green'),
      diff(322, 102, 44, 'a lantern jelly went dark'),
      diff(472, 192, 44, 'the vent plume thinned away'),
      diff(212, 302, 44, 'the white crab turned rose'),
      diff(402, 362, 46, 'a crystal grew in the cluster'),
      diff(96, 382, 42, 'the tube worms changed colour'),
      diff(514, 332, 38, 'a pair of eyes opened in the dark'),
      diff(286, 208, 42, 'the glow fish lost its stripes'),
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences.length, 0);
