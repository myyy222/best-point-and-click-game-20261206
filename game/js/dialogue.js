/* The Last Light of Gull Rock — dialogue.js. One job: the dialogue box.
   It shows one line at a time, queues the rest, and lets the player click
   through. The speaker's name is always shown, so the story reads. */
'use strict';

const Dialogue = (() => {
  let queue = [];
  let current = null;
  let onDone = null;

  const lineEl = () => document.getElementById('line');
  const speakerEl = () => document.getElementById('speaker');
  const continueEl = () => document.getElementById('continue');

  function show(speaker, text) {
    speakerEl().textContent = speaker;
    lineEl().textContent = text;
  }

  function advance() {
    if (queue.length > 0) {
      current = queue.shift();
      show(current[0], current[1]);
      continueEl().style.visibility = queue.length > 0 ? 'visible' : 'hidden';
    } else {
      current = null;
      const cb = onDone;
      onDone = null;
      continueEl().style.visibility = 'hidden';
      if (cb) cb();
    }
  }

  function say(lines, done) {
    if (!lines || lines.length === 0) { if (done) done(); return; }
    queue = lines.slice(1);
    onDone = done || null;
    current = lines[0];
    show(current[0], current[1]);
    continueEl().style.visibility = queue.length > 0 ? 'visible' : 'hidden';
  }

  function sayOne(speaker, text, done) { say([[speaker, text]], done); }

  function busy() { return current !== null || queue.length > 0; }

  function click() {
    if (busy()) advance();
  }

  return { say, sayOne, busy, click, show };
})();
