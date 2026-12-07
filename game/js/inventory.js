/* The Last Light of Gull Rock — inventory.js. One job: the inventory strip.
   It holds what Wren carries, draws each item's icon, and lets the player
   pick an item up to use it on the world. */
'use strict';

const Inventory = (() => {
  let items = [];
  let selected = null;

  const stripEl = () => document.getElementById('inventory');

  function render() {
    const strip = stripEl();
    strip.innerHTML = '';
    const label = document.createElement('span');
    label.className = 'inv-label';
    label.textContent = items.length === 0 ? 'Inventory — empty' : 'Inventory';
    strip.appendChild(label);
    for (const id of items) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot' + (selected === id ? ' selected' : '');
      slot.dataset.item = id;
      const c = document.createElement('canvas');
      c.width = 38; c.height = 38;
      ART.drawIcon(c, id);
      slot.appendChild(c);
      const nm = document.createElement('span');
      nm.className = 'inv-name';
      nm.textContent = ITEMS[id].name;
      slot.appendChild(nm);
      slot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        select(selected === id ? null : id);
      });
      strip.appendChild(slot);
    }
  }

  function add(id) {
    if (!items.includes(id)) items.push(id);
    render();
  }

  function remove(id) {
    items = items.filter((i) => i !== id);
    if (selected === id) selected = null;
    render();
  }

  function has(id) { return items.includes(id); }

  function select(id) {
    selected = id;
    render();
    if (id) Dialogue.show('Wren', ITEMS[id].name + ' — selected. Click something in the scene to use it.');
  }

  function getSelected() { return selected; }

  function list() { return items.slice(); }

  function reset() { items = []; selected = null; render(); }

  return { add, remove, has, select, getSelected, list, reset, render };
})();
