/* The Last Light of Gull Rock — engine.js. One job: run the game.
   Scene state, Wren's walk, hotspot hit-testing, the puzzle chain and the win.
   It reads its data from scenes.js and paints through art.js. */
'use strict';

const Engine = (() => {
  const WALK_SPEED = 300; // px per second — brisk, never leaves you waiting
  const canvas = () => document.getElementById('scene');
  const ctx = () => canvas().getContext('2d');

  let scene = 'cliff';
  let wren = { x: 620, facing: 1, moving: false, targetX: null, phase: 0 };
  let flags = {};
  let pending = null; // { hotspot, item } waiting for Wren to arrive
  let hovered = null;
  let started = false;
  let won = false;
  let steps = 0;
  let startTime = 0;
  let lastT = 0;

  function freshFlags() {
    return {
      metBram: false, hasFish: false, gaveFish: false, gullGone: false,
      hasSpecs: false, gaveSpecs: false, hasKey: false, doorOpen: false,
      hasOilCan: false, oilFull: false, hasFlint: false, crateMoved: false,
      flintOnFloor: false, lampOiled: false, lampLit: false, pettedCat: false,
    };
  }
  let bramNag = 0; // cycles Bram's waiting lines so repeats never feel stiff

  function reset() {
    scene = 'cliff';
    wren = { x: 620, facing: 1, moving: false, targetX: null, phase: 0 };
    flags = freshFlags();
    pending = null; hovered = null; won = false; steps = 0;
    startTime = performance.now();
    Inventory.reset();
    document.getElementById('win-overlay').hidden = true;
    document.getElementById('title-overlay').hidden = false;
    started = false;
  }

  function begin() {
    started = true;
    document.getElementById('title-overlay').hidden = true;
    AudioSys.ensure();
    AudioSys.startAmbience();
    startTime = performance.now();
    Dialogue.say(LINES.intro, () => {});
  }

  function currentScene() { return SCENES[scene]; }

  function goToScene(id, enterX) {
    scene = id;
    const sc = SCENES[id];
    wren.x = (enterX !== undefined) ? enterX : sc.startX;
    wren.moving = false; wren.targetX = null;
    pending = null;
  }

  function hotspotAt(x, y) {
    for (const hs of currentScene().hotspots) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  function walkTo(x, then) {
    const clamped = Math.max(30, Math.min(1250, x));
    if (Math.abs(wren.x - clamped) < 14) {
      if (then) then();
      return;
    }
    wren.targetX = clamped;
    wren.moving = true;
    wren.facing = clamped > wren.x ? 1 : -1;
    pending = then ? { run: then } : null;
  }

  function interact(hs, item) {
    // Walk to the hotspot first, then act — walking and using answer at once.
    const run = () => doAction(hs, item);
    walkTo(hs.approachX, run);
  }

  function doAction(hs, item) {
    steps++;
    if (item) return useItemOn(hs, item);
    switch (hs.action) {
      case 'talk-bram': return talkBram();
      case 'door':
        if (flags.doorOpen) { AudioSys.doorCreak(); goToScene('lamp', 900); Dialogue.sayOne('Wren', 'Up the winding stair, into the lamp room.'); return; }
        if (flags.hasKey) {
          flags.doorOpen = true;
          AudioSys.doorCreak();
          Dialogue.say(LINES.doorUnlock, () => { goToScene('lamp', 900); });
          return;
        }
        Dialogue.say(LINES.doorLocked);
        return;
      case 'boat':
        if (!flags.hasFish) {
          flags.hasFish = true;
          Inventory.add('fish');
          AudioSys.pickup();
          Dialogue.say(LINES.boatFirst);
        } else Dialogue.say(LINES.boatEmpty);
        return;
      case 'nest':
        if (!flags.gullGone) {
          if (flags.hasSpecs) { Dialogue.say(LINES.nestSpecs); return; }
          Dialogue.say(LINES.nestGull);
          return;
        }
        if (!flags.hasSpecs) {
          flags.hasSpecs = true;
          Inventory.add('spectacles');
          AudioSys.pickup();
          Dialogue.say(LINES.nestSpecs);
        } else Dialogue.say(LINES.nestEmpty);
        return;
      case 'examine-driftwood': Dialogue.say(LINES.driftwood); return;
      case 'examine-lamp': Dialogue.say(LINES.lampDark); return;
      case 'examine-ship': Dialogue.say(LINES.ship); return;
      case 'greatlamp':
        if (flags.lampLit) { Dialogue.sayOne('Wren', 'The great lamp burns steady, turning the night into day.'); return; }
        if (!flags.lampOiled) { Dialogue.say(LINES.lampDry); return; }
        if (!flags.hasFlint) { Dialogue.say(LINES.lampNoFlint); return; }
        lightLamp();
        return;
      case 'bench':
        if (!flags.hasOilCan) {
          flags.hasOilCan = true;
          Inventory.add('oilcan');
          AudioSys.pickup();
          Dialogue.say(LINES.benchCan);
        } else Dialogue.say(LINES.benchEmpty);
        return;
      case 'plaque': Dialogue.say(LINES.plaque); return;
      case 'stairs-down': AudioSys.click(); goToScene('store', 1100); Dialogue.sayOne('Wren', 'Down into the storeroom — oil, rope, and the smell of tar.'); return;
      case 'examine-window': Dialogue.say(LINES.windowLamp); return;
      case 'barrel':
        if (!flags.hasOilCan) { Dialogue.say(LINES.barrelEmpty); return; }
        if (flags.oilFull) { Dialogue.sayOne('Wren', 'The can is already full.'); return; }
        flags.oilFull = true;
        AudioSys.pickup();
        Dialogue.say(LINES.barrelFill);
        return;
      case 'shelf':
        if (flags.hasFlint) { Dialogue.say(LINES.shelfEmpty); return; }
        if (flags.flintOnFloor) {
          flags.hasFlint = true;
          Inventory.add('flint');
          AudioSys.pickup();
          Dialogue.say(LINES.shelfFlintFloor);
          return;
        }
        if (!flags.crateMoved) { Dialogue.say(LINES.shelfHigh); return; }
        flags.hasFlint = true;
        Inventory.add('flint');
        AudioSys.pickup();
        Dialogue.say(LINES.shelfFlint);
        return;
      case 'crate':
        if (flags.crateMoved) { Dialogue.say(LINES.crateDone); return; }
        flags.crateMoved = true;
        AudioSys.thud();
        Dialogue.say(LINES.cratePush);
        return;
      case 'cat':
        if (flags.lampLit) { Dialogue.say(LINES.catAwake); return; }
        // Petting the cat before the flint is taken: she leaps onto the
        // shelf and knocks the flint to the floor — the crate is no longer
        // needed. An optional shortcut for a curious player.
        if (!flags.hasFlint && !flags.flintOnFloor) {
          flags.flintOnFloor = true;
          flags.pettedCat = true;
          AudioSys.thud();
          Dialogue.say(LINES.catKnocks);
          return;
        }
        flags.pettedCat = true;
        AudioSys.click();
        Dialogue.say(LINES.catSleep);
        return;
      case 'examine-porthole': Dialogue.say(LINES.porthole); return;
      case 'stairs-up': AudioSys.click(); goToScene('lamp', 1150); Dialogue.sayOne('Wren', 'Back up to the lamp room.'); return;
      default: Dialogue.say(LINES.useWrong); return;
    }
  }

  function useItemOn(hs, item) {
    const wrong = () => Dialogue.say(LINES.useWrong);
    if (item === 'fish' && hs.id === 'nest') {
      if (flags.gullGone) { wrong(); return; }
      flags.gaveFish = true;
      flags.gullGone = true;
      Inventory.remove('fish');
      AudioSys.gullCry();
      Dialogue.say(LINES.gullFed);
      return;
    }
    if (item === 'spectacles' && hs.id === 'bram') {
      if (flags.gaveSpecs) { wrong(); return; }
      flags.gaveSpecs = true;
      flags.hasKey = true;
      Inventory.remove('spectacles');
      Inventory.add('key');
      AudioSys.success();
      Dialogue.say(LINES.bramSpecs);
      return;
    }
    if (item === 'key' && hs.id === 'door') {
      if (flags.doorOpen) { goToScene('lamp', 900); return; }
      flags.doorOpen = true;
      AudioSys.doorCreak();
      Dialogue.say(LINES.doorUnlock, () => { goToScene('lamp', 900); });
      return;
    }
    if (item === 'oilcan' && hs.id === 'barrel') { doAction(SCENES.store.hotspots.find((h) => h.id === 'barrel'), null); return; }
    if (item === 'oilcan' && hs.id === 'greatlamp') {
      if (!flags.oilFull) { Dialogue.sayOne('Wren', 'The can is empty — it needs filling at the storeroom barrel.'); return; }
      if (flags.lampOiled) { Dialogue.sayOne('Wren', 'The lamp is already oiled.'); return; }
      flags.lampOiled = true;
      flags.oilFull = false;
      AudioSys.pickup();
      Dialogue.say(LINES.lampOil);
      return;
    }
    if (item === 'flint' && hs.id === 'greatlamp') {
      if (!flags.lampOiled) { Dialogue.say(LINES.lampDry); return; }
      lightLamp();
      return;
    }
    wrong();
  }

  function talkBram() {
    if (flags.lampLit) { Dialogue.say(LINES.bramLit); return; }
    if (!flags.metBram) {
      flags.metBram = true;
      Dialogue.say(LINES.bramFirst);
      return;
    }
    if (!flags.gaveSpecs) {
      const nag = LINES.bramNags[bramNag % LINES.bramNags.length];
      bramNag++;
      Dialogue.say(nag);
      return;
    }
    if (!flags.doorOpen) { Dialogue.say(LINES.bramKey); return; }
    Dialogue.say(LINES.bramKey);
  }

  function lightLamp() {
    flags.lampLit = true;
    AudioSys.strike();
    AudioSys.ignite();
    AudioSys.success();
    Dialogue.say(LINES.lampLit, () => showWin());
  }

  function showWin() {
    won = true;
    const secs = Math.round((performance.now() - startTime) / 1000);
    const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
    document.getElementById('win-text').textContent =
      'The beam sweeps out over the black water, and far off, the ship answers with her horn. Gull Rock will not go dark tonight — not while Wren keeps the light.';
    document.getElementById('win-stats').textContent =
      steps > 0
        ? 'Finished in ' + mm + ':' + ss + '  ·  ' + steps + ' actions  ·  Gull Rock, 6 December'
        : 'Gull Rock, 6 December';
    document.getElementById('win-overlay').hidden = false;
  }

  function update(dt) {
    if (wren.moving && wren.targetX !== null) {
      const dx = wren.targetX - wren.x;
      const step = WALK_SPEED * dt;
      if (Math.abs(dx) <= step) {
        wren.x = wren.targetX;
        wren.moving = false;
        wren.targetX = null;
        const p = pending;
        pending = null;
        if (p && p.run) p.run();
      } else {
        wren.x += Math.sign(dx) * step;
        wren.phase += dt;
      }
    }
  }

  function render(t) {
    const c = ctx();
    const sc = currentScene();
    if (sc.paint === 'cliff') ART.paintCliff(c, t, flags);
    else if (sc.paint === 'lamp') ART.paintLampRoom(c, t, flags);
    else ART.paintStoreroom(c, t, flags);
    // hotspots shimmer so they look usable
    for (const hs of sc.hotspots) {
      ART.drawHotspotGlow(c, hs, t, hovered === hs);
    }
    // labels last, so the glow never washes out text
    ART.drawLabels(c, scene);
    // characters
    if (scene === 'cliff') {
      ART.drawGull(c, 420, 468, flags.gullGone, t);
      ART.drawBram(c, 865, 540);
    }
    if (scene === 'store') ART.drawCat(c, 700, 500, t);
    ART.drawWren(c, wren.x, sc.groundY, wren.facing, wren.phase, wren.moving);
  }

  function loop(t) {
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    update(dt);
    render(t);
    requestAnimationFrame(loop);
  }

  function start() {
    reset();
    Inventory.render();
    Dialogue.show('Wren', 'Click anywhere to begin.');
    requestAnimationFrame(loop);
  }

  function canvasPos(ev) {
    const r = canvas().getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas().width / r.width),
      y: (ev.clientY - r.top) * (canvas().height / r.height),
    };
  }

  function onCanvasClick(ev) {
    if (!started) return;
    if (Dialogue.busy()) { Dialogue.click(); return; }
    const p = canvasPos(ev);
    const hs = hotspotAt(p.x, p.y);
    if (hs) {
      AudioSys.click();
      interact(hs, Inventory.getSelected());
      Inventory.select(null);
      return;
    }
    // walk to open ground
    if (p.y > currentScene().groundY - 60) {
      walkTo(p.x, null);
      AudioSys.click();
    }
  }

  function onCanvasMove(ev) {
    if (!started) { hovered = null; return; }
    const p = canvasPos(ev);
    const hs = hotspotAt(p.x, p.y);
    hovered = hs;
    const tip = document.getElementById('tooltip');
    if (hs) {
      const sel = Inventory.getSelected();
      tip.textContent = sel ? ('Use ' + ITEMS[sel].name + ' on ' + hs.label) : (hs.verb + ' ' + hs.label);
      tip.hidden = false;
      const r = canvas().getBoundingClientRect();
      tip.style.left = (ev.clientX - r.left + 14) + 'px';
      tip.style.top = (ev.clientY - r.top + 14) + 'px';
      canvas().style.cursor = 'pointer';
    } else {
      tip.hidden = true;
      canvas().style.cursor = 'default';
    }
  }

  function onKey(ev) {
    if (ev.key === 'Escape') { Inventory.select(null); return; }
    if (ev.key === ' ' || ev.key === 'Enter') {
      if (Dialogue.busy()) { Dialogue.click(); ev.preventDefault(); }
      return;
    }
    if (!started) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'a') { walkTo(wren.x - 90, null); }
    if (ev.key === 'ArrowRight' || ev.key === 'd') { walkTo(wren.x + 90, null); }
  }

  // Test hooks: used by ?autotest=1 and by the screenshot presets.
  function getState() {
    return { scene, x: Math.round(wren.x), flags: Object.assign({}, flags), inventory: Inventory.list(), won, steps };
  }

  function setState(s) {
    if (s.scene) goToScene(s.scene, s.x);
    if (s.flags) flags = Object.assign(freshFlags(), s.flags);
    if (s.inventory) { Inventory.reset(); s.inventory.forEach((id) => Inventory.add(id)); }
    if (s.won) { flags.lampLit = true; }
  }

  return {
    start, begin, reset, onCanvasClick, onCanvasMove, onKey, interact, doAction,
    getState, setState, showWin,
    get started() { return started; },
    get won() { return won; },
  };
})();
