/* The Last Light of Gull Rock — art.js. One job: paint everything the player sees.
   Every background, character and icon is drawn in code on canvas: no image files,
   no borrowed art. The look is a painted dusk: layered gradients, soft shapes,
   a little grain and a vignette. */
'use strict';

const ART = (() => {
  const W = 1280, H = 600;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function grain(ctx, seed) {
    ctx.save();
    ctx.globalAlpha = 0.05;
    let s = seed;
    for (let i = 0; i < 900; i++) {
      s = (s * 16807) % 2147483647;
      const x = (s % W), y = ((s >> 3) % H);
      ctx.fillStyle = (i % 2) ? '#000' : '#fff';
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  }

  function vignette(ctx) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(10,5,20,0.5)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function duskSky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    g.addColorStop(0, '#2a1b4d');
    g.addColorStop(0.45, '#6b3a6e');
    g.addColorStop(0.75, '#c65f3c');
    g.addColorStop(1, '#f2a35e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H * 0.62);
    // low sun
    const sg = ctx.createRadialGradient(300, 330, 10, 300, 330, 180);
    sg.addColorStop(0, 'rgba(255,236,170,0.95)');
    sg.addColorStop(0.35, 'rgba(255,190,90,0.55)');
    sg.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(80, 120, 440, 420);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(300, 330, 42, 0, Math.PI * 2); ctx.fill();
    // clouds
    ctx.fillStyle = 'rgba(58,28,74,0.75)';
    for (const [cx, cy, cw] of [[620, 90, 260], [900, 150, 320], [150, 70, 200]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw / 2, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 60, cy + 12, cw / 3, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // stars creeping in
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 173) % W, y = (i * 97) % 110;
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.0006 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  function sea(ctx, t, x0, y0, w, h) {
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#e08a4e');
    g.addColorStop(0.4, '#7a4a72');
    g.addColorStop(1, '#2c2145');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, w, h);
    // sun glitter path
    ctx.fillStyle = 'rgba(255,220,140,0.35)';
    for (let i = 0; i < 14; i++) {
      const yy = y0 + 8 + i * ((h - 16) / 14);
      const ww = 60 + 90 * Math.sin(t * 0.001 + i * 1.7);
      ctx.fillRect(300 - ww / 2, yy, ww, 3);
    }
    // wave lines
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const yy = y0 + 14 + i * ((h - 20) / 6);
      ctx.beginPath();
      for (let x = x0; x <= x0 + w; x += 16) {
        const y = yy + 3 * Math.sin(x * 0.02 + t * 0.0012 + i);
        if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // the ship on the horizon
    ctx.fillStyle = '#1c1230';
    ctx.fillRect(1120, y0 + 6, 70, 8);
    ctx.fillRect(1148, y0 - 16, 4, 24);
    ctx.fillStyle = 'rgba(255,220,140,0.8)';
    ctx.fillRect(1128, y0 + 2, 3, 3);
    ctx.fillRect(1160, y0 + 2, 3, 3);
  }

  function lighthouse(ctx, x, baseY, hgt, lit, t) {
    // striped tower
    const wTop = 64, wBot = 96;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - wBot / 2, baseY);
    ctx.lineTo(x - wTop / 2, baseY - hgt);
    ctx.lineTo(x + wTop / 2, baseY - hgt);
    ctx.lineTo(x + wBot / 2, baseY);
    ctx.closePath();
    ctx.clip();
    const bands = 5;
    for (let i = 0; i < bands; i++) {
      ctx.fillStyle = (i % 2 === 0) ? '#f2e8d5' : '#b8433a';
      ctx.fillRect(x - wBot, baseY - hgt * (i + 1) / bands, wBot * 2, hgt / bands + 1);
    }
    // shading
    const sg = ctx.createLinearGradient(x - wBot / 2, 0, x + wBot / 2, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0.35)');
    sg.addColorStop(0.5, 'rgba(0,0,0,0)');
    sg.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - wBot, baseY - hgt, wBot * 2, hgt);
    ctx.restore();
    // gallery + lamp room
    ctx.fillStyle = '#2c2145';
    ctx.fillRect(x - 52, baseY - hgt - 26, 104, 26);
    ctx.fillStyle = lit ? '#ffe9a8' : '#3a2c55';
    rr(ctx, x - 34, baseY - hgt - 78, 68, 52, 6); ctx.fill();
    ctx.strokeStyle = '#1c1230'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#1c1230';
    ctx.beginPath(); ctx.moveTo(x - 40, baseY - hgt - 78); ctx.lineTo(x, baseY - hgt - 108); ctx.lineTo(x + 40, baseY - hgt - 78); ctx.closePath(); ctx.fill();
    if (lit) {
      const lg = ctx.createRadialGradient(x, baseY - hgt - 52, 8, x, baseY - hgt - 52, 150);
      lg.addColorStop(0, 'rgba(255,233,168,0.9)');
      lg.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(x - 160, baseY - hgt - 210, 320, 320);
    }
    // door
    ctx.fillStyle = '#4a2c1c';
    rr(ctx, x - 26, baseY - 74, 52, 74, 8); ctx.fill();
    ctx.strokeStyle = '#2c1a10'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(x + 16, baseY - 38, 4, 0, Math.PI * 2); ctx.fill();
  }

  function paintCliff(ctx, t, state) {
    duskSky(ctx, t);
    sea(ctx, t, 0, 340, W, 130);
    // distant headlands, left and right
    ctx.fillStyle = '#3a2350';
    ctx.beginPath();
    ctx.moveTo(0, 380); ctx.lineTo(180, 330); ctx.lineTo(330, 380); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1280, 390); ctx.lineTo(1120, 340); ctx.lineTo(980, 390); ctx.lineTo(1280, 430); ctx.closePath(); ctx.fill();
    // cliff ground
    const gg = ctx.createLinearGradient(0, 420, 0, H);
    gg.addColorStop(0, '#5a4632');
    gg.addColorStop(0.5, '#453524');
    gg.addColorStop(1, '#2e2118');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.bezierCurveTo(300, 430, 700, 480, 1280, 450);
    ctx.lineTo(1280, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // rocks + grass tufts
    ctx.fillStyle = '#3a2c20';
    for (const [rx, ry, rw] of [[120, 500, 60], [420, 540, 80], [760, 520, 55], [1180, 540, 70]]) {
      ctx.beginPath(); ctx.ellipse(rx, ry, rw, 18, 0, Math.PI, 0); ctx.fill();
    }
    ctx.strokeStyle = '#6b8f4a'; ctx.lineWidth = 2;
    for (const [gx, gy] of [[200, 500], [520, 545], [880, 535], [1080, 560]]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx - 5, gy - 14); ctx.moveTo(gx, gy); ctx.lineTo(gx + 4, gy - 16); ctx.moveTo(gx, gy); ctx.lineTo(gx + 9, gy - 10);
      ctx.stroke();
    }
    lighthouse(ctx, 1060, 470, 300, state.lampLit, t);
    // rowboat on the beach, left
    ctx.save();
    ctx.translate(150, 500);
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.moveTo(-90, 0); ctx.lineTo(90, 0); ctx.lineTo(60, 26); ctx.lineTo(-60, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3418';
    ctx.fillRect(-70, 2, 140, 6);
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath(); ctx.arc(40, -8, 12, 0, Math.PI * 2); ctx.fill(); // bucket
    ctx.fillStyle = '#3a2c20'; ctx.fillRect(34, -20, 12, 12);
    ctx.restore();
    // gull's nest rock
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath(); ctx.ellipse(420, 505, 70, 26, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#8a6b3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(420, 478, 34, 10, 0, 0, Math.PI * 2); ctx.stroke();
    // driftwood
    ctx.strokeStyle = '#7a5c3a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(600, 545); ctx.quadraticCurveTo(660, 520, 730, 542); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(650, 532); ctx.lineTo(640, 505); ctx.stroke();
    // lit beam sweeping the sky when the lamp is lit
    if (state.lampLit) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#ffe9a8';
      const ang = Math.sin(t * 0.0004) * 0.5;
      ctx.translate(1060, 470 - 300 - 52);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-420, -60); ctx.lineTo(-420, 60); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    grain(ctx, 12345);
    vignette(ctx);
  }

  function paintLampRoom(ctx, t, state) {
    // warm dark interior
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2c1e3a'); g.addColorStop(0.6, '#3a2418'); g.addColorStop(1, '#241812');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // stone wall blocks
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (let y = 60; y < 470; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      for (let x = (y % 120 === 0) ? 0 : 90; x < W; x += 180) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke();
      }
    }
    // round window with the dusk sea
    ctx.save();
    ctx.beginPath(); ctx.arc(1050, 170, 90, 0, Math.PI * 2); ctx.clip();
    const wg = ctx.createLinearGradient(0, 80, 0, 260);
    wg.addColorStop(0, '#6b3a6e'); wg.addColorStop(0.6, '#c65f3c'); wg.addColorStop(1, '#2c2145');
    ctx.fillStyle = wg; ctx.fillRect(960, 80, 180, 180);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(1000, 130, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2145'; ctx.fillRect(960, 210, 180, 50);
    ctx.restore();
    ctx.strokeStyle = '#1c1230'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(1050, 170, 90, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1050, 80); ctx.lineTo(1050, 260); ctx.moveTo(960, 170); ctx.lineTo(1140, 170); ctx.stroke();
    // the great lamp: brass base + domed cap + Fresnel lens
    const lx = 640, ly = 300;
    // domed cap
    ctx.fillStyle = '#8a6420';
    ctx.beginPath(); ctx.arc(lx, ly - 60, 70, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#6b4a1a';
    ctx.fillRect(lx - 90, ly - 64, 180, 10);
    // brass base
    ctx.fillStyle = '#6b4a1a';
    ctx.fillRect(lx - 70, ly + 120, 140, 40);
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(lx - 50, ly + 80, 100, 44);
    // glass: dark backing, then Fresnel rings around the burner
    ctx.fillStyle = state.lampLit ? '#7a5a28' : '#241d33';
    rr(ctx, lx - 90, ly - 60, 180, 150, 20); ctx.fill();
    ctx.save();
    rr(ctx, lx - 90, ly - 60, 180, 150, 20); ctx.clip();
    ctx.strokeStyle = state.lampLit ? 'rgba(255,214,120,0.9)' : 'rgba(180,160,200,0.35)';
    ctx.lineWidth = 3;
    for (let r = 18; r <= 90; r += 18) {
      ctx.beginPath(); ctx.arc(lx, ly + 15, r, 0, Math.PI * 2); ctx.stroke();
    }
    // central burner: a dark wick while unlit, a flickering flame once lit
    if (state.lampLit) {
      const fg = ctx.createRadialGradient(lx, ly + 15, 4, lx, ly + 15, 34);
      fg.addColorStop(0, 'rgba(255,250,220,1)');
      fg.addColorStop(0.5, 'rgba(255,190,80,0.9)');
      fg.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(lx, ly + 15, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath(); ctx.ellipse(lx, ly + 12, 8, 14 + Math.sin(t * 0.008) * 2, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#1c1626';
      ctx.beginPath(); ctx.ellipse(lx, ly + 15, 10, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // brass frame + crossbars over the glass
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 6;
    rr(ctx, lx - 90, ly - 60, 180, 150, 20); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,100,32,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, ly - 60); ctx.lineTo(lx, ly + 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx - 90, ly + 15); ctx.lineTo(lx + 90, ly + 15); ctx.stroke();
    if (state.lampLit) {
      const lg = ctx.createRadialGradient(lx, ly + 15, 10, lx, ly + 15, 260);
      lg.addColorStop(0, 'rgba(255,233,168,0.85)');
      lg.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = lg; ctx.fillRect(lx - 280, ly - 240, 560, 520);
    }
    // oil stain / dry wick note under the lamp
    if (!state.lampOiled) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.ellipse(lx, ly + 175, 60, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    // workbench, left
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(80, 420, 260, 22);
    ctx.fillStyle = '#3a2210';
    ctx.fillRect(95, 442, 16, 90); ctx.fillRect(310, 442, 16, 90);
    // brass plaque / manual on the wall (plate here, text in drawLabels)
    ctx.fillStyle = '#c9a44a';
    rr(ctx, 180, 120, 130, 90, 6); ctx.fill();
    ctx.strokeStyle = '#6b4a1a'; ctx.lineWidth = 3; ctx.stroke();
    // stairs down, right: stone steps descending into the dark
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(1170, 412 + i * 20, 100 - i * 10, 18);
      ctx.fillStyle = '#6b4a30';
      ctx.fillRect(1170, 412 + i * 20, 100 - i * 10, 4);
    }
    ctx.fillStyle = '#241812';
    ctx.fillRect(1170, 512, 100, 18);
    // floor
    ctx.fillStyle = '#2e2118'; ctx.fillRect(0, 530, W, 70);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 530); ctx.lineTo(x - 20, 600); ctx.stroke(); }
    grain(ctx, 777);
    vignette(ctx);
  }

  function paintStoreroom(ctx, t, state) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#241a2e'); g.addColorStop(0.6, '#33241a'); g.addColorStop(1, '#1e140e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (let y = 60; y < 470; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // porthole
    ctx.save();
    ctx.beginPath(); ctx.arc(150, 140, 70, 0, Math.PI * 2); ctx.clip();
    const wg = ctx.createLinearGradient(0, 70, 0, 210);
    wg.addColorStop(0, '#4a2c66'); wg.addColorStop(0.6, '#a04a3c'); wg.addColorStop(1, '#2c2145');
    ctx.fillStyle = wg; ctx.fillRect(80, 70, 140, 140);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(120, 110, 14, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(150, 140, 70, 0, Math.PI * 2); ctx.stroke();
    // shelf with the flint
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(880, 200, 280, 16);
    ctx.fillRect(895, 216, 12, 60); ctx.fillRect(1130, 216, 12, 60);
    // rope coil, jar, tin on the shelf
    ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(930, 188, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7a6a4a'; ctx.fillRect(1000, 168, 26, 32);
    ctx.fillStyle = '#5a6a7a'; ctx.fillRect(1060, 172, 30, 28);
    // the flint, glinting (bigger than the clutter, so it reads as usable)
    if (!state.hasFlint && !state.flintOnFloor) {
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath(); ctx.moveTo(1096, 202); ctx.lineTo(1132, 186); ctx.lineTo(1140, 202); ctx.lineTo(1106, 206); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(1112, 190, 6, 6);
      ctx.fillStyle = '#c9a44a';
      ctx.fillRect(1108, 200, 2, 2);
    }
    // flint knocked to the floor by the cat
    if (state.flintOnFloor && !state.hasFlint) {
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath(); ctx.moveTo(628, 528); ctx.lineTo(656, 516); ctx.lineTo(662, 528); ctx.lineTo(634, 532); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(642, 520, 5, 5);
    }
    // big oil barrel with tap
    ctx.fillStyle = '#5a3418';
    rr(ctx, 300, 300, 150, 220, 14); ctx.fill();
    ctx.strokeStyle = '#2c1a10'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#2c1a10'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(300, 360); ctx.lineTo(450, 360); ctx.moveTo(300, 460); ctx.lineTo(450, 460); ctx.stroke();
    // barrel label is drawn in drawLabels (after the hotspot glow)
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(440, 430, 30, 12);
    ctx.beginPath(); ctx.arc(472, 436, 6, 0, Math.PI * 2); ctx.fill();
    // crate (pushable)
    const cx = state.crateMoved ? 980 : 860;
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(cx, 420, 110, 100);
    ctx.strokeStyle = '#3a2c10'; ctx.lineWidth = 4; ctx.strokeRect(cx, 420, 110, 100);
    ctx.beginPath(); ctx.moveTo(cx, 420); ctx.lineTo(cx + 110, 520); ctx.moveTo(cx + 110, 420); ctx.lineTo(cx, 520); ctx.stroke();
    // rope and sacks
    ctx.strokeStyle = '#8a6b3a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(620, 480, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(620, 480, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7a6a4a';
    ctx.beginPath(); ctx.ellipse(120, 500, 70, 30, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(210, 510, 55, 24, 0, Math.PI, 0); ctx.fill();
    // floor
    ctx.fillStyle = '#2e2118'; ctx.fillRect(0, 530, W, 70);
    // the cat, asleep on a sack
    drawCat(ctx, 700, 500, t);
    grain(ctx, 4242);
    vignette(ctx);
  }

  function drawWren(ctx, x, y, facing, walkPhase, moving) {
    const bob = moving ? Math.sin(walkPhase * 10) * 2 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing, 1);
    // legs
    ctx.strokeStyle = '#2c2145'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const swing = moving ? Math.sin(walkPhase * 10) * 8 : 0;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-6 + swing, 0); ctx.moveTo(0, -34); ctx.lineTo(6 - swing, 0); ctx.stroke();
    // red coat
    ctx.fillStyle = '#b8433a';
    ctx.beginPath();
    ctx.moveTo(-14, -58); ctx.lineTo(14, -58); ctx.lineTo(18, -28); ctx.lineTo(-18, -28); ctx.closePath(); ctx.fill();
    // satchel
    ctx.fillStyle = '#6b4a26'; ctx.fillRect(-20, -46, 10, 14);
    // arms
    ctx.strokeStyle = '#b8433a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-12, -52); ctx.lineTo(-18 + swing, -36); ctx.moveTo(12, -52); ctx.lineTo(18 - swing, -36); ctx.stroke();
    // head + hair
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath(); ctx.arc(2, -68, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2418';
    ctx.beginPath(); ctx.arc(0, -70, 11, Math.PI, 0); ctx.fill();
    ctx.fillRect(-11, -72, 6, 16);
    // little brass lantern in hand
    ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 2;
    ctx.strokeRect(14, -44, 8, 10);
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ctx.fillRect(16, -42, 4, 6);
    ctx.restore();
  }

  function drawBram(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // legs + long blue coat
    ctx.fillStyle = '#2c4a6b';
    ctx.beginPath();
    ctx.moveTo(-18, -84); ctx.lineTo(18, -84); ctx.lineTo(22, 0); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1c3245'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(0, -6); ctx.stroke();
    // arms, one holding a lantern
    ctx.strokeStyle = '#2c4a6b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -76); ctx.lineTo(-26, -46); ctx.moveTo(16, -76); ctx.lineTo(28, -52); ctx.stroke();
    ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 2;
    ctx.strokeRect(24, -52, 10, 13);
    ctx.fillStyle = 'rgba(255,233,168,0.85)'; ctx.fillRect(26, -50, 6, 8);
    // white beard + head
    ctx.fillStyle = '#f2e8d5';
    ctx.beginPath(); ctx.arc(0, -96, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -90); ctx.quadraticCurveTo(0, -62, 10, -90); ctx.quadraticCurveTo(0, -80, -10, -90);
    ctx.fill();
    // cap
    ctx.fillStyle = '#2c4a6b';
    ctx.beginPath(); ctx.arc(0, -102, 12, Math.PI, 0); ctx.fill();
    ctx.fillRect(-12, -104, 24, 4);
    ctx.restore();
  }

  function drawGull(ctx, x, y, gone, t) {
    if (gone) return;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 0.002) * 2);
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -8, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a33c';
    ctx.beginPath(); ctx.moveTo(18, -9); ctx.lineTo(26, -6); ctx.lineTo(18, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c1230';
    ctx.beginPath(); ctx.arc(14, -10, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-16, -16, -24, -6); ctx.stroke();
    ctx.restore();
  }

  function drawCat(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#7a6248';
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 14, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(28, -10, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -18); ctx.lineTo(22, -28); ctx.lineTo(27, -19); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, -19); ctx.lineTo(34, -28); ctx.lineTo(37, -18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-48, -8, -38, -22); ctx.stroke();
    // breathing
    const br = 1 + Math.sin(t * 0.001) * 0.03;
    ctx.scale(br, 1);
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(24, -12, 6, 1);
    ctx.restore();
  }

  // Object labels, drawn AFTER the hotspot glow so the glow never washes
  // text out (the plaque and the barrel label used to sit under it).
  function drawLabels(ctx, scene) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 4;
    if (scene === 'lamp') {
      ctx.fillStyle = '#3a2c10';
      ctx.font = 'bold 15px Georgia';
      ctx.fillText('LAMP MANUAL', 245, 145);
      ctx.font = '12px Georgia';
      ctx.fillText('oil first,', 245, 168);
      ctx.fillText('then a spark', 245, 186);
    } else if (scene === 'store') {
      ctx.fillStyle = '#c9a44a';
      ctx.font = 'bold 20px Georgia';
      ctx.fillText('OIL', 375, 420);
    }
    ctx.restore();
  }

  function drawHotspotGlow(ctx, hs, t, hovered) {
    const cx = hs.x + hs.w / 2, cy = hs.y + hs.h / 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 0.002 + hs.x);
    ctx.save();
    if (hovered) {
      ctx.strokeStyle = 'rgba(255,217,138,0.95)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 0.02;
      rr(ctx, hs.x - 6, hs.y - 6, hs.w + 12, hs.h + 12, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = `rgba(255,233,168,${0.25 + 0.35 * pulse})`;
      ctx.beginPath(); ctx.arc(cx, cy, 5 + 2 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,233,168,${0.15 + 0.25 * pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 12 + 4 * pulse, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // Small inventory icons, drawn on 38x38 canvases by inventory.js.
  function drawIcon(c, id) {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 38, 38);
    ctx.save();
    ctx.translate(19, 19);
    if (id === 'fish') {
      ctx.fillStyle = '#7a9ab0';
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(19, -6); ctx.lineTo(19, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c1230'; ctx.beginPath(); ctx.arc(-8, -2, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'spectacles') {
      ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(-7, 0, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, 0, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 0); ctx.moveTo(-14, -2); ctx.lineTo(-19, -5); ctx.moveTo(14, -2); ctx.lineTo(19, -5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(1, 0); ctx.stroke();
    } else if (id === 'key') {
      ctx.strokeStyle = '#c9a44a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-6, -4, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, 1); ctx.lineTo(12, 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(12, 4); ctx.moveTo(11, 11); ctx.lineTo(15, 7); ctx.stroke();
    } else if (id === 'oilcan') {
      ctx.fillStyle = '#8a6420';
      ctx.fillRect(-10, -4, 18, 14);
      ctx.fillRect(-14, 2, 6, 6);
      ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(16, -12); ctx.lineTo(18, -8); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c9a44a'; ctx.fillRect(-4, -10, 6, 6);
    } else if (id === 'flint') {
      ctx.fillStyle = '#3a3a44';
      ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(0, -12); ctx.lineTo(14, 6); ctx.lineTo(4, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(-2, -6, 3, 3);
    }
    ctx.restore();
  }

  return { W, H, paintCliff, paintLampRoom, paintStoreroom, drawWren, drawBram, drawGull, drawCat, drawHotspotGlow, drawLabels, drawIcon };
})();
