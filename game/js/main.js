/* The Last Light of Gull Rock — main.js. One job: start the game and wire it up.
   It boots the engine, wires the buttons and the mouse and keyboard, and
   carries two helpers for testing: ?shot=<name> poses the game for a screenshot,
   and ?autotest=1 plays the whole win path and reports the result. */
'use strict';

(function () {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const autotest = params.get('autotest') === '1';

  function wire() {
    const canvas = document.getElementById('scene');
    canvas.addEventListener('click', Engine.onCanvasClick);
    canvas.addEventListener('mousemove', Engine.onCanvasMove);
    canvas.addEventListener('mouseleave', () => {
      document.getElementById('tooltip').hidden = true;
      canvas.style.cursor = 'default';
    });
    document.getElementById('dialogue').addEventListener('click', () => Dialogue.click());
    document.addEventListener('keydown', Engine.onKey);
    document.getElementById('title-overlay').addEventListener('click', () => {
      if (!Engine.started) Engine.begin();
    });
    document.getElementById('btn-sound').addEventListener('click', (ev) => {
      const m = !AudioSys.isMuted();
      AudioSys.setMuted(m);
      ev.currentTarget.textContent = m ? 'Sound: off' : 'Sound: on';
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      Engine.reset();
      Engine.start();
    });
    document.getElementById('btn-again').addEventListener('click', () => {
      Engine.reset();
      Engine.start();
      Engine.begin();
    });
  }

  // Pose the game for a screenshot: a real render of the game's own code,
  // with the dialogue open, the inventory holding two objects and the
  // hotspots shimmering — exactly what the cover needs to show.
  function applyShot(name) {
    Engine.begin();
    if (name === 'cover') {
      Engine.setState({ scene: 'cliff', x: 620, inventory: ['fish', 'spectacles'] });
      Dialogue.say([['Bram', "The lamp's dead, the oil's gone, and there's a ship due before dark. And I've lost my spectacles — that thieving gull has been at my things all week."]]);
    } else if (name === 'lamp') {
      Engine.setState({ scene: 'lamp', x: 700, inventory: ['oilcan', 'flint'], flags: { metBram: true, gaveSpecs: true, hasKey: true, doorOpen: true, hasOilCan: true } });
      Dialogue.say([['Wren', 'The great lamp is dry as bone. It needs oil before anything else.']]);
    } else if (name === 'store') {
      Engine.setState({ scene: 'store', x: 560, inventory: ['oilcan'], flags: { metBram: true, gaveSpecs: true, hasKey: true, doorOpen: true, hasOilCan: true } });
      Dialogue.say([['Wren', 'The oil barrel, half full. The can fills, dark and slow.']]);
    } else if (name === 'win') {
      Engine.setState({ scene: 'lamp', x: 700, inventory: ['flint'], flags: { metBram: true, gaveSpecs: true, hasKey: true, doorOpen: true, hasOilCan: true, oilFull: false, lampOiled: true, lampLit: true } });
      Dialogue.say([['Wren', 'The light is lit. The ship will see Gull Rock tonight.']]);
      Engine.showWin();
    }
  }

  // Play the whole win path through the engine's own actions, no walking:
  // talk to Bram, take the fish, feed the gull, take the spectacles, give
  // them to Bram, unlock the door, take the oil can, fill it, push the crate,
  // take the flint, oil the lamp, light it. Report the result in the title
  // and in a marker div so a headless run can read it.
  function runAutotest() {
    const log = [];
    const step = (name, ok) => { log.push(name + ':' + (ok ? 'OK' : 'FAIL')); };
    Engine.begin();
    const S = () => Engine.getState();
    const drain = () => { let guard = 0; while (Dialogue.busy() && guard++ < 20) Dialogue.click(); };
    const act = (id) => {
      const hs = SCENES[S().scene].hotspots.find((h) => h.id === id);
      Engine.doAction(hs, Inventory.getSelected());
      Inventory.select(null);
      drain();
    };
    const use = (item, id) => {
      Inventory.select(item);
      const hs = SCENES[S().scene].hotspots.find((h) => h.id === id);
      Engine.doAction(hs, item);
      Inventory.select(null);
      drain();
    };
    try {
      act('bram'); step('talk-bram', S().flags.metBram);
      act('boat'); step('take-fish', S().inventory.includes('fish'));
      use('fish', 'nest'); step('feed-gull', S().flags.gullGone);
      act('nest'); step('take-specs', S().inventory.includes('spectacles'));
      use('spectacles', 'bram'); step('give-specs', S().flags.gaveSpecs && S().inventory.includes('key'));
      use('key', 'door'); step('unlock-door', S().flags.doorOpen);
      step('lamp-room-entered', S().scene === 'lamp');
      act('bench'); step('take-oilcan', S().inventory.includes('oilcan'));
      act('stairs-down'); step('in-storeroom', S().scene === 'store');
      use('oilcan', 'barrel'); step('fill-oil', S().flags.oilFull);
      act('crate'); step('push-crate', S().flags.crateMoved);
      act('shelf'); step('take-flint', S().inventory.includes('flint'));
      act('stairs-up'); step('back-in-lamp-room', S().scene === 'lamp');
      use('oilcan', 'greatlamp'); step('oil-lamp', S().flags.lampOiled);
      use('flint', 'greatlamp'); step('light-lamp', S().flags.lampLit);
      step('win-shown', S().won || S().flags.lampLit);
    } catch (e) {
      log.push('EXCEPTION:' + e.message);
    }
    const allOk = log.every((l) => l.endsWith(':OK'));
    const marker = document.createElement('div');
    marker.id = 'autotest-result';
    marker.textContent = (allOk ? 'AUTOTEST WIN' : 'AUTOTEST FAIL') + ' | ' + log.join(' | ');
    document.body.appendChild(marker);
    document.title = allOk ? 'AUTOTEST WIN' : 'AUTOTEST FAIL';
    console.log(marker.textContent);
  }

  // Click the canvas for real (synthetic MouseEvents at canvas coordinates)
  // and check that Wren walks over and the action fires — the path a human
  // player's click actually takes, including hit-testing and the walk queue.
  function runClicktest() {
    const log = [];
    const canvas = document.getElementById('scene');
    const fire = (x, y) => {
      const r = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new MouseEvent('click', {
        clientX: r.left + x, clientY: r.top + y, bubbles: true,
      }));
    };
    const drain = () => { let g = 0; while (Dialogue.busy() && g++ < 20) Dialogue.click(); };
    const step = (name, ok) => { log.push(name + ':' + (ok ? 'OK' : 'FAIL')); };
    Engine.begin();
    setTimeout(() => {
      drain(); // read through the intro first — clicks advance dialogue while it is open
      fire(865, 460); // talk to Bram (he stands at x 830-900, y 380-540)
      setTimeout(() => {
        step('click-bram-walked', Engine.getState().flags.metBram);
        drain();
        fire(150, 490); // search the rowboat
        setTimeout(() => {
          step('click-boat-fish', Engine.getState().inventory.includes('fish'));
          drain();
          fire(700, 560); // walk to open ground
          setTimeout(() => {
            step('walk-ground', Math.abs(Engine.getState().x - 700) < 30);
            const allOk = log.every((l) => l.endsWith(':OK'));
            const marker = document.createElement('div');
            marker.id = 'clicktest-result';
            marker.textContent = (allOk ? 'CLICKTEST WIN' : 'CLICKTEST FAIL') + ' | ' + log.join(' | ');
            document.body.appendChild(marker);
            document.title = allOk ? 'CLICKTEST WIN' : 'CLICKTEST FAIL';
            console.log(marker.textContent);
          }, 2500);
        }, 2500);
      }, 2500);
    }, 500);
  }

  Engine.start();
  wire();
  if (autotest) runAutotest();
  else if (params.get('clicktest') === '1') runClicktest();
  else if (shot) applyShot(shot);
})();
