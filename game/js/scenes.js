/* The Last Light of Gull Rock — scenes.js. One job: the game's data.
   Three scenes, their hotspots, the story's dialogue lines and the items.
   No logic lives here; engine.js reads this and runs the game. */
'use strict';

const ITEMS = {
  fish: { id: 'fish', name: 'Smoked fish' },
  spectacles: { id: 'spectacles', name: "Bram's spectacles" },
  key: { id: 'key', name: 'Lighthouse key' },
  oilcan: { id: 'oilcan', name: 'Oil can' },
  flint: { id: 'flint', name: 'Flint' },
};

const SCENES = {
  cliff: {
    name: 'Cliff Path',
    groundY: 540,
    startX: 620,
    paint: 'cliff',
    hotspots: [
      { id: 'bram', x: 830, y: 380, w: 70, h: 160, approachX: 780, label: 'Old Bram', verb: 'Talk', action: 'talk-bram' },
      { id: 'door', x: 1022, y: 330, w: 80, h: 140, approachX: 990, label: 'Lighthouse door', verb: 'Open', action: 'door' },
      { id: 'boat', x: 60, y: 460, w: 190, h: 70, approachX: 170, label: 'Rowboat', verb: 'Search', action: 'boat' },
      { id: 'nest', x: 380, y: 440, w: 90, h: 60, approachX: 420, label: "Gull's nest", verb: 'Look', action: 'nest' },
      { id: 'driftwood', x: 590, y: 505, w: 150, h: 40, approachX: 660, label: 'Driftwood', verb: 'Examine', action: 'examine-driftwood' },
      { id: 'lamp', x: 1020, y: 60, w: 80, h: 110, approachX: 990, label: 'The dark lamp', verb: 'Examine', action: 'examine-lamp' },
      { id: 'ship', x: 1100, y: 330, w: 110, h: 40, approachX: 1000, label: 'Ship on the horizon', verb: 'Examine', action: 'examine-ship' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    groundY: 540,
    startX: 900,
    paint: 'lamp',
    hotspots: [
      { id: 'greatlamp', x: 550, y: 220, w: 180, h: 190, approachX: 640, label: 'The great lamp', verb: 'Use', action: 'greatlamp' },
      { id: 'bench', x: 80, y: 400, w: 260, h: 60, approachX: 210, label: 'Workbench', verb: 'Take', action: 'bench' },
      { id: 'plaque', x: 180, y: 110, w: 130, h: 100, approachX: 245, label: 'Brass plaque', verb: 'Read', action: 'plaque' },
      { id: 'stairs-down', x: 1160, y: 400, w: 110, h: 130, approachX: 1150, label: 'Stairs down', verb: 'Go', action: 'stairs-down' },
      { id: 'window', x: 960, y: 80, w: 180, h: 180, approachX: 1000, label: 'Round window', verb: 'Look', action: 'examine-window' },
    ],
  },
  store: {
    name: 'Storeroom',
    groundY: 540,
    startX: 640,
    paint: 'store',
    hotspots: [
      { id: 'barrel', x: 300, y: 300, w: 150, h: 220, approachX: 375, label: 'Oil barrel', verb: 'Fill', action: 'barrel' },
      { id: 'shelf', x: 880, y: 160, w: 280, h: 60, approachX: 1020, label: 'High shelf', verb: 'Reach', action: 'shelf' },
      { id: 'crate', x: 860, y: 420, w: 110, h: 100, approachX: 900, label: 'Wooden crate', verb: 'Push', action: 'crate' },
      { id: 'cat', x: 660, y: 470, w: 90, h: 50, approachX: 700, label: 'Sleeping cat', verb: 'Pet', action: 'cat' },
      { id: 'porthole', x: 80, y: 70, w: 140, h: 140, approachX: 200, label: 'Porthole', verb: 'Look', action: 'examine-porthole' },
      { id: 'stairs-up', x: 1160, y: 400, w: 110, h: 130, approachX: 1150, label: 'Stairs up', verb: 'Go', action: 'stairs-up' },
    ],
  },
};

// Dialogue and narration. Bram remembers what you have done: his lines change
// with the story flags, and the gull and the cat remember too.
const LINES = {
  intro: [
    ['Wren', 'Gull Rock. Last boat of the day, and the lighthouse lamp is dark.'],
    ['Wren', 'A ship is due before nightfall. I have to get that light burning.'],
    ['Bram', 'You must be the new apprentice. Wren, is it? Come here, lad — we have a problem.'],
  ],
  bramFirst: [
    ['Bram', "The lamp's dead, the oil's gone, and there's a ship due before dark."],
    ['Bram', "And I've lost my spectacles somewhere on this cliff. Without them I can't read the lamp manual — and I won't hand the door key to anyone who can't follow it."],
    ['Wren', 'Then I will find your spectacles, Bram.'],
  ],
  bramWaitingSpecs: [
    ['Bram', 'My spectacles, lad. Check the cliff — that thieving gull has been at my things all week.'],
  ],
  // Bram's waiting lines cycle, so repeat clicks never repeat the same line.
  bramNags: [
    [['Bram', 'My spectacles, lad. Check the cliff — that thieving gull has been at my things all week.']],
    [['Bram', 'No spectacles, no key. The gull took them, and the gull keeps them — unless you have something she wants.']],
    [['Bram', 'The ship will not wait for my eyesight, Wren. Hurry.']],
  ],
  bramSpecs: [
    ['Bram', 'My spectacles! You found them! Put them here — ah, yes, now I can see again.'],
    ['Bram', "The manual says: oil first, then a spark. The oil is in the storeroom below, and the flint sits on the high shelf — you'll need to shift that crate to reach it."],
    ['Bram', 'Take the door key. And Wren — mind the lamp. She is older than both of us.'],
    ['Wren', 'Oil first, then a spark. I have it.'],
  ],
  bramKey: [
    ['Bram', 'The door is open to you now. Oil first, then a spark — the storeroom is down the stairs.'],
  ],
  bramLit: [
    ['Bram', 'Look at her burn! The whole sea will see Gull Rock tonight.'],
    ['Bram', "You've got a keeper's hands, Wren. The lamp is yours to mind now."],
  ],
  doorLocked: [
    ['Wren', 'Locked. The key is with Bram — and he will not hand it over until he can read his manual.'],
  ],
  doorUnlock: [
    ['Wren', 'The key turns. Salt air, brass, and the smell of old oil — the lamp room is open.'],
  ],
  boatFirst: [
    ['Wren', 'A bucket in the rowboat — one smoked fish left, wrapped in cloth. The gull has been eyeing it all afternoon.'],
  ],
  boatEmpty: [
    ['Wren', 'Nothing left in the bucket but salt and a smell of fish.'],
  ],
  nestGull: [
    ['Wren', "The gull is sitting on the nest, glaring at me. Something glints under her — a pair of spectacles!"],
    ['Wren', "She won't move while she's hungry. That smoked fish might change her mind."],
  ],
  nestSpecs: [
    ['Wren', "The gull is gone. In the nest: Bram's spectacles, a little bent, but whole."],
  ],
  nestEmpty: [
    ['Wren', 'An empty nest, lined with sea grass and one white feather.'],
  ],
  gullFed: [
    ['Wren', 'The gull snatches the fish and wheels away over the sea, crying once. The nest is mine now.'],
  ],
  gullHungry: [
    ['Wren', 'The gull snaps at my hand. She is hungry — and she is not moving.'],
  ],
  driftwood: [
    ['Wren', 'Driftwood, smoothed by the sea. Someone carved a little gull into it, long ago.'],
  ],
  lampDark: [
    ['Wren', 'The lamp room is dark. No light has burned up there in three days.'],
  ],
  ship: [
    ['Wren', 'A ship on the horizon, making for the rocks. She will be here by nightfall — she needs the light.'],
  ],
  benchCan: [
    ['Wren', 'An empty oil can on the workbench. It will need filling at the storeroom barrel.'],
  ],
  benchEmpty: [
    ['Wren', 'The workbench holds a rag, a brass funnel and nothing else I need.'],
  ],
  plaque: [
    ['Wren', 'The brass plaque reads: LAMP MANUAL — oil first, then a spark.'],
  ],
  windowLamp: [
    ['Wren', 'Through the round window the sea is turning the colour of bruised plums. Night is coming.'],
  ],
  barrelEmpty: [
    ['Wren', 'The oil barrel, half full. I need the oil can first — it is on the lamp room workbench.'],
  ],
  barrelFill: [
    ['Wren', 'The can fills, dark and slow. That should be enough for one night of light.'],
  ],
  shelfHigh: [
    ['Wren', 'The flint is up on the high shelf, just out of reach. If only that crate were under the shelf...'],
  ],
  shelfFlint: [
    ['Wren', 'Standing on the crate, I can just reach it — the flint, cold and sharp.'],
  ],
  catKnocks: [
    ['Wren', 'The cat stretches, leaps up onto the shelf — and knocks the flint clean off! It clatters to the floor by my feet.'],
  ],
  shelfFlintFloor: [
    ['Wren', 'There it is, on the floor where the cat knocked it — the flint, cold and sharp.'],
  ],
  shelfEmpty: [
    ['Wren', 'The shelf holds a rope coil, a jar and a tin. Nothing else I need.'],
  ],
  cratePush: [
    ['Wren', 'I shove the crate across the floor until it stands under the high shelf.'],
  ],
  crateDone: [
    ['Wren', 'The crate is already where I need it.'],
  ],
  catSleep: [
    ['Wren', 'The storeroom cat, asleep on a sack. She opens one eye, decides I am not a rat, and goes back to sleep.'],
  ],
  catAwake: [
    ['Wren', 'The cat stretches, pads over, and winds once around my ankles. The lamp is lit — even she knows it.'],
  ],
  porthole: [
    ['Wren', 'Through the porthole, the cliff and the darkening sea. Somewhere out there, a ship is looking for our light.'],
  ],
  lampDry: [
    ['Wren', 'The great lamp is dry as bone. It needs oil before anything else.'],
  ],
  lampOil: [
    ['Wren', 'I pour the oil in, slow and steady. The wick drinks it up. Now — a spark.'],
  ],
  lampNoFlint: [
    ['Wren', 'The lamp is oiled, but I have nothing to light it with. The flint is on the storeroom shelf.'],
  ],
  lampLit: [
    ['Wren', 'The flint strikes — and the great lamp catches. Light floods the room, spills out over the sea.'],
    ['Wren', 'The light is lit. The ship will see Gull Rock tonight.'],
  ],
  useWrong: [
    ['Wren', 'That does not belong here.'],
  ],
};
