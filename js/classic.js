// Classic Snake — v1.3.0
const Classic = (() => {
  const CELL = 20;
  const COLS = 28;
  const ROWS = 28;
  const HUD  = 64;  // HUD panel height
  const W = COLS * CELL;
  const H = ROWS * CELL;

  let snake, dir, nextDir, food, score, speed, loop, onEndCb;

  function init(ctx, onEnd) {
    snake = [{x:14,y:14},{x:13,y:14},{x:12,y:14}];
    dir = {x:1,y:0};
    nextDir = {x:1,y:0};
    food = spawnFood();
    score = 0;
    speed = 150;
    onEndCb = onEnd;
    Audio.start('game');
    Audio.setTempo(140);
    clearInterval(loop);
    loop = setInterval(() => tick(ctx), speed);
    document.addEventListener('keydown', keyHandler);
  }

  function keyHandler(e) {
    switch(e.key) {
      case 'ArrowUp':   case 'w': case 'W': if(dir.y===0) nextDir={x:0,y:-1}; break;
      case 'ArrowDown': case 's': case 'S': if(dir.y===0) nextDir={x:0,y:1};  break;
      case 'ArrowLeft': case 'a': case 'A': if(dir.x===0) nextDir={x:-1,y:0}; break;
      case 'ArrowRight':case 'd': case 'D': if(dir.x===0) nextDir={x:1,y:0};  break;
    }
    e.preventDefault();
  }

  function spawnFood() {
    let pos;
    do {
      pos = {x:Math.floor(Math.random()*COLS), y:Math.floor(Math.random()*ROWS)};
    } while (snake && snake.some(s=>s.x===pos.x&&s.y===pos.y));
    return pos;
  }

  function tick(ctx) {
    dir = nextDir;
    const head = {x:snake[0].x+dir.x, y:snake[0].y+dir.y};
    if (head.x<0||head.x>=COLS||head.y<0||head.y>=ROWS) return end(ctx);
    if (snake.some(s=>s.x===head.x&&s.y===head.y))      return end(ctx);
    snake.unshift(head);
    if (head.x===food.x && head.y===food.y) {
      score++;
      Audio.playEat();
      food = spawnFood();
      Audio.playSpawn();
      if (score % 5 === 0) {
        speed = Math.max(60, speed - 10);
        clearInterval(loop);
        loop = setInterval(() => tick(ctx), speed);
      }
    } else {
      snake.pop();
    }
    draw(ctx);
  }

  function end(ctx) {
    clearInterval(loop);
    document.removeEventListener('keydown', keyHandler);
    Audio.stop();
    Audio.playDead();
    drawGameOver(ctx);
    setTimeout(() => onEndCb(score), 1800);
  }

  function drawHUD(ctx) {
    // HUD panel background
    ctx.fillStyle = '#050f05';
    ctx.fillRect(0, 0, W, HUD);
    // separator line
    ctx.strokeStyle = '#33ff33';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, HUD); ctx.lineTo(W, HUD); ctx.stroke();

    ctx.fillStyle = '#33ff33';
    ctx.font = 'bold 20px "Courier New"';
    ctx.textAlign = 'left';
    ctx.fillText(Lang.t('score'), 20, 38);
    ctx.fillText(String(score).padStart(4,'0'), 150, 38);
    ctx.fillStyle = '#444';
    ctx.font = '13px "Courier New"';
    ctx.fillText(Lang.t('wasdHint'), 340, 38);
  }

  function draw(ctx) {
    // game area
    ctx.fillStyle = '#000';
    ctx.fillRect(0, HUD, W, H);

    drawHUD(ctx);

    // grid dots
    ctx.fillStyle = '#0a1a0a';
    for (let c=0;c<COLS;c++) for (let r=0;r<ROWS;r++)
      ctx.fillRect(c*CELL+CELL-1, HUD+r*CELL+CELL-1, 1, 1);

    // snake
    snake.forEach((seg, i) => {
      ctx.fillStyle = i===0 ? '#00ff00' : '#00cc00';
      ctx.fillRect(seg.x*CELL+1, HUD+seg.y*CELL+1, CELL-2, CELL-2);
      if (i===0) {
        ctx.fillStyle = '#000';
        const ex=dir.x, ey=dir.y;
        ctx.fillRect(seg.x*CELL+4+ey*3, HUD+seg.y*CELL+4+ex*3, 3, 3);
        ctx.fillRect(seg.x*CELL+13+ey*3, HUD+seg.y*CELL+13-ex*3, 3, 3);
      }
    });

    // food always on top
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 6;
    ctx.fillRect(food.x*CELL+3, HUD+food.y*CELL+3, CELL-6, CELL-6);
    ctx.shadowBlur = 0;
  }

  function drawGameOver(ctx) {
    draw(ctx);
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(0, HUD, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3333';
    ctx.font = 'bold 32px "Courier New"';
    ctx.fillText(Lang.t('gameOver'), W/2, HUD+H/2 - 24);
    ctx.fillStyle = '#33ff33';
    ctx.font = 'bold 18px "Courier New"';
    ctx.fillText(Lang.t('score')+': '+score, W/2, HUD+H/2+20);
    ctx.textAlign = 'left';
  }

  return { init };
})();
