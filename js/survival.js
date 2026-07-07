// Survival mode — v1.4.0
const Survival = (() => {
  const CELL = 20;
  const COLS = 28;
  const ROWS = 28;
  const HUD  = 64;
  const W = COLS * CELL;
  const H = ROWS * CELL;
  const BASE_TEMPO     = 140;
  const FOOD_INTERVAL  = 80;
  const SNAKE_INTERVAL = 280;
  const MAX_LEN = 20; // snake length at which theme is fully red

  let snake, food, survivalTime, snakeLoop, foodLoop, timerLoop, onEndCb;
  let keys = {};
  let snakeSpeed = SNAKE_INTERVAL;

  // ── Color theme ──────────────────────────────────────────────────────────────
  // t=0 → green, t=1 → red
  function themeT() {
    return Math.min(1, (snake.length - 3) / (MAX_LEN - 3));
  }

  function lerp(a, b, t) { return Math.round(a + (b - a) * t); }

  function themeColor(rStart, gStart, bStart, rEnd, gEnd, bEnd, t) {
    return `rgb(${lerp(rStart,rEnd,t)},${lerp(gStart,gEnd,t)},${lerp(bStart,bEnd,t)})`;
  }

  // Main accent: green → red
  function accent(t)      { return themeColor(0x33,0xff,0x33, 0xff,0x22,0x22, t); }
  // Snake head: bright green → bright red
  function snakeHead(t)   { return themeColor(0x00,0xff,0x00, 0xff,0x00,0x00, t); }
  // Snake body: mid green → dark red
  function snakeBody(t)   { return themeColor(0x00,0xcc,0x00, 0xcc,0x11,0x11, t); }
  // HUD bg: dark green → dark red
  function hudBg(t)       { return themeColor(0x05,0x0f,0x05, 0x14,0x03,0x03, t); }
  // HUD border
  function hudBorder(t)   { return themeColor(0x33,0xff,0x33, 0xff,0x44,0x00, t); }
  // Grid dot
  function gridDot(t)     { return themeColor(0x0a,0x0a,0x00, 0x18,0x04,0x04, t); }
  // rgba version of accent for CSS box-shadow glow
  function accentRgba(t, alpha) {
    return `rgba(${lerp(0x33,0xff,t)},${lerp(0xff,0x22,t)},${lerp(0x33,0x22,t)},${alpha})`;
  }
  // Text on dark bg: readable bright green → bright red-orange
  function textColor(t)   { return themeColor(0x33,0xff,0x33, 0xff,0x55,0x11, t); }
  // Dim text: tinted but still legible
  function dimText(t)     { return themeColor(0x00,0x99,0x00, 0xaa,0x22,0x00, t); }
  // BG fill
  function bgFill(t)      { return themeColor(0x00,0x00,0x00, 0x08,0x01,0x01, t); }

  // ── Init ─────────────────────────────────────────────────────────────────────

  function init(ctx, onEnd) {
    snake = [{x:14,y:14},{x:13,y:14},{x:12,y:14}];
    food  = {x:4, y:4};
    Audio.playSpawn();
    survivalTime = 0;
    snakeSpeed = SNAKE_INTERVAL;
    onEndCb = onEnd;
    keys = {};
    Audio.start('game');
    Audio.setTempo(BASE_TEMPO);
    clearInterval(snakeLoop);
    clearInterval(foodLoop);
    clearInterval(timerLoop);
    foodLoop  = setInterval(() => tickFood(ctx),  FOOD_INTERVAL);
    snakeLoop = setInterval(() => tickSnake(ctx), snakeSpeed);
    timerLoop = setInterval(() => {
      survivalTime++;
      if (survivalTime % 10 === 0) growSnake(ctx);
    }, 1000);
    document.addEventListener('keydown', keyDn);
    document.addEventListener('keyup',   keyUp);
  }

  const keyDn = e => { keys[e.key] = true; e.preventDefault(); };
  const keyUp = e => { keys[e.key] = false; };

  function growSnake(ctx) {
    snake.push({...snake[snake.length-1]});
    snakeSpeed = Math.max(100, snakeSpeed - 15);
    clearInterval(snakeLoop);
    snakeLoop = setInterval(() => tickSnake(ctx), snakeSpeed);
    Audio.setTempo(BASE_TEMPO + Math.floor((snake.length - 3) * 4));
  }

  function moveFood() {
    let dx=0, dy=0;
    if (keys['ArrowUp']   ||keys['w']||keys['W']) dy=-1;
    if (keys['ArrowDown'] ||keys['s']||keys['S']) dy= 1;
    if (keys['ArrowLeft'] ||keys['a']||keys['A']) dx=-1;
    if (keys['ArrowRight']||keys['d']||keys['D']) dx= 1;
    const nx = Math.max(0, Math.min(COLS-1, food.x+dx));
    const ny = Math.max(0, Math.min(ROWS-1, food.y+dy));
    // snake body is solid
    if (!snake.some(s => s.x===nx && s.y===ny)) food = {x:nx, y:ny};
  }

  function moveSnake() {
    const head = snake[0];
    const dx = food.x - head.x;
    const dy = food.y - head.y;
    const tryDirs = Math.abs(dx) >= Math.abs(dy)
      ? [{x:Math.sign(dx),y:0},{x:0,y:Math.sign(dy)}]
      : [{x:0,y:Math.sign(dy)},{x:Math.sign(dx),y:0}];
    let chosen;
    for (const d of tryDirs) {
      if (!d.x && !d.y) continue;
      const nx=head.x+d.x, ny=head.y+d.y;
      if (nx<0||nx>=COLS||ny<0||ny>=ROWS) continue;
      if (snake.slice(0,-1).some(s=>s.x===nx&&s.y===ny)) continue;
      chosen=d; break;
    }
    if (!chosen) return 'snakeDead';
    const newHead={x:head.x+chosen.x, y:head.y+chosen.y};
    if (newHead.x<0||newHead.x>=COLS||newHead.y<0||newHead.y>=ROWS) return 'snakeDead';
    if (snake.slice(0,-1).some(s=>s.x===newHead.x&&s.y===newHead.y)) return 'snakeDead';
    snake.unshift(newHead);
    snake.pop();
    if (newHead.x===food.x && newHead.y===food.y) return 'caught';
    return 'ok';
  }

  function tickFood(ctx) { moveFood(); draw(ctx); }

  function tickSnake(ctx) {
    const result = moveSnake();
    if (result==='caught')    return end(ctx, false);
    if (result==='snakeDead') return end(ctx, true);
    draw(ctx);
  }

  function end(ctx, playerWon) {
    clearInterval(snakeLoop);
    clearInterval(foodLoop);
    clearInterval(timerLoop);
    document.removeEventListener('keydown', keyDn);
    document.removeEventListener('keyup',   keyUp);
    Audio.stop();
    if (playerWon) Audio.playWin(); else Audio.playDead();
    drawEndScreen(ctx, playerWon);
    setTimeout(() => onEndCb(survivalTime, playerWon), 2000);
  }

  // ── Drawing ───────────────────────────────────────────────────────────────────

  function drawHUD(ctx, t) {
    ctx.fillStyle = hudBg(t);
    ctx.fillRect(0, 0, W, HUD);
    ctx.strokeStyle = hudBorder(t);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0,HUD); ctx.lineTo(W,HUD); ctx.stroke();

    ctx.font = 'bold 20px "Courier New"';
    ctx.textAlign = 'left';
    ctx.fillStyle = textColor(t);
    ctx.fillText(Lang.t('survive'), 20, 38);
    ctx.fillStyle = textColor(t);
    ctx.fillText(Lang.t('time')+': '+survivalTime+'s', 200, 38);
    ctx.fillStyle = accent(t);
    ctx.fillText(Lang.t('length')+': '+snake.length, 390, 38);
  }

  function draw(ctx) {
    const t = themeT();

    // Update CRT border + glow to match theme
    const borderCol = accent(t);
    const crt = document.querySelector('.crt-wrapper');
    if (crt) {
      crt.style.borderColor = borderCol;
      crt.style.boxShadow = `0 0 24px ${accentRgba(t,1)}, 0 0 48px ${accentRgba(t,0.4)}, inset 0 0 20px #00000080`;
    }

    ctx.fillStyle = bgFill(t);
    ctx.fillRect(0, HUD, W, H);

    drawHUD(ctx, t);

    // grid dots
    ctx.fillStyle = gridDot(t);
    for (let c=0;c<COLS;c++) for (let r=0;r<ROWS;r++)
      ctx.fillRect(c*CELL+CELL-1, HUD+r*CELL+CELL-1, 1, 1);

    // snake
    snake.forEach((seg, i) => {
      ctx.fillStyle = i===0 ? snakeHead(t) : snakeBody(t);
      ctx.fillRect(seg.x*CELL+1, HUD+seg.y*CELL+1, CELL-2, CELL-2);
    });

    // player food — always white/bright
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 10;
    ctx.fillRect(food.x*CELL+4, HUD+food.y*CELL+4, CELL-8, CELL-8);
    ctx.shadowBlur = 0;
  }

  function drawEndScreen(ctx, playerWon) {
    const t = themeT();
    draw(ctx);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, HUD, W, H);
    ctx.textAlign = 'center';
    if (playerWon) {
      ctx.fillStyle = '#ffdd00';
      ctx.font = 'bold 30px "Courier New"';
      ctx.fillText(Lang.t('snakeDied'), W/2, HUD+H/2-34);
      ctx.fillStyle = '#33ff33';
      ctx.font = 'bold 20px "Courier New"';
      ctx.fillText(Lang.t('youWin'), W/2, HUD+H/2+10);
    } else {
      ctx.fillStyle = accent(t);
      ctx.font = 'bold 30px "Courier New"';
      ctx.fillText(Lang.t('caught'), W/2, HUD+H/2-10);
    }
    ctx.fillStyle = '#aaa';
    ctx.font = '16px "Courier New"';
    ctx.fillText(Lang.t('survived')+': '+survivalTime+'s', W/2, HUD+H/2+54);
    ctx.textAlign = 'left';
  }

  return { init };
})();
