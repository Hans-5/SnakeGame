// Main — v1.4.0
const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');
const W = 560, H = 624;

const State = { SPLASH:'splash', LOBBY:'lobby', CLASSIC:'classic', SURVIVAL:'survival', CONFIRM:'confirm' };
let currentState = State.SPLASH;
let selectedIndex = 0;
const MENU_ITEMS = ['classic','survival'];

const scores = {
  classic:  parseInt(localStorage.getItem('hs_classic')  || '0'),
  survival: parseInt(localStorage.getItem('hs_survival') || '0')
};

// Audio toggles — persisted
const audioSettings = {
  music: localStorage.getItem('audio_music') !== 'false',
  sfx:   localStorage.getItem('audio_sfx')   !== 'false'
};

// Expose toggles so Audio module can read them
function isMusicOn() { return audioSettings.music; }
function isSfxOn()   { return audioSettings.sfx; }

let clickTargets = []; // { x,y,w,h, action, hoverIdx? }
let modeTargetStart = 0; // index in clickTargets where mode buttons begin

// ── Canvas mouse ──────────────────────────────────────────────────────────────

function getCanvasXY(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top)  * (H / r.height)
  };
}

canvas.addEventListener('click', e => {
  const {x,y} = getCanvasXY(e);
  for (const t of clickTargets) {
    if (x>=t.x && x<=t.x+t.w && y>=t.y && y<=t.y+t.h) { t.action(); return; }
  }
});

canvas.addEventListener('mousemove', e => {
  const {x,y} = getCanvasXY(e);
  const anyHit = clickTargets.some(t => x>=t.x && x<=t.x+t.w && y>=t.y && y<=t.y+t.h);
  canvas.style.cursor = anyHit ? 'pointer' : 'default';

  if (currentState === State.LOBBY) {
    // only mode buttons change selectedIndex — they start at modeTargetStart
    let hit = -1;
    clickTargets.slice(modeTargetStart, modeTargetStart + MENU_ITEMS.length).forEach((t, i) => {
      if (x>=t.x && x<=t.x+t.w && y>=t.y && y<=t.y+t.h) hit = i;
    });
    if (hit !== -1 && hit !== selectedIndex) { selectedIndex = hit; drawLobby(); }
  }

  if (currentState === State.CONFIRM || currentState === State.LOBBY) return;

  // Result screen hover — redraw to update highlight
  if (currentState === 'result') {
    let hit = -1;
    clickTargets.forEach((t,i) => {
      if (x>=t.x && x<=t.x+t.w && y>=t.y && y<=t.y+t.h) hit = i;
    });
    if (hit !== -1 && hit !== _resultSel) { _resultSel = hit; _resultDraw && _resultDraw(); }
  }
});

// ── Audio settings panel ──────────────────────────────────────────────────────

function drawAudioButtons(targets) {
  const btns = [
    { key:'music', label: Lang.t('bgm') },
    { key:'sfx',   label: Lang.t('sfx') }
  ];
  btns.forEach((b, i) => {
    const bx=8+i*66, by=8, bw=58, bh=26;
    const on = audioSettings[b.key];
    ctx.fillStyle   = on ? '#003300' : '#1a0000';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = on ? '#33ff33' : '#550000';
    ctx.lineWidth   = 1;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle   = on ? '#33ff33' : '#883333';
    ctx.font        = '11px "Courier New"';
    ctx.textAlign   = 'center';
    ctx.fillText(b.label + ' ' + (on ? Lang.t('on') : Lang.t('off')), bx+bw/2, by+17);
    const key = b.key;
    targets.push({ x:bx, y:by, w:bw, h:bh, action: () => {
      audioSettings[key] = !audioSettings[key];
      localStorage.setItem('audio_'+key, audioSettings[key]);
      if (key==='music' && !audioSettings.music) Audio.stop();
      if (key==='music' &&  audioSettings.music && currentState===State.LOBBY) { Audio.start('lobby'); Audio.setTempo(110); }
      Audio.playConfirm();
      drawLobby();
    }});
  });
  ctx.textAlign = 'left';
}

// ── Language buttons ──────────────────────────────────────────────────────────

function drawLangButtons(targets) {
  const langs = [{code:'en',label:'🇺🇸 EN'},{code:'zh',label:'🇨🇳 中文'}];
  langs.forEach((l, i) => {
    const bx = W - 130 + i*64, by = 8, bw = 58, bh = 26;
    const active = Lang.get() === l.code;
    ctx.fillStyle   = active ? '#003300' : '#111';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = active ? '#33ff33' : '#444';
    ctx.lineWidth   = active ? 2 : 1;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle   = active ? '#33ff33' : '#666';
    ctx.font        = '11px "Courier New"';
    ctx.textAlign   = 'center';
    ctx.fillText(l.label, bx + bw/2, by + 17);
    const code = l.code;
    targets.push({ x:bx, y:by, w:bw, h:bh, action: () => {
      if (Lang.get() === code) return;
      showLangConfirm(code);
    }});
  });
  ctx.textAlign = 'left';
}

// ── Language confirm ──────────────────────────────────────────────────────────

function showLangConfirm(targetLang) {
  const prevState = currentState;
  currentState = State.CONFIRM;
  document.onkeydown = null;

  ctx.fillStyle = 'rgba(0,0,0,0.78)';
  ctx.fillRect(0, 0, W, H);

  const bx=120, by=210, bw=320, bh=180;
  ctx.fillStyle = '#001500';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = '#33ff33'; ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  const msg = targetLang === 'zh' ? '切换到中文？' : 'Switch to English?';
  ctx.fillStyle = '#33ff33';
  ctx.font = Lang.font(16, true);
  ctx.textAlign = 'center';
  ctx.fillText(msg, W/2, by + 60);

  clickTargets = [];
  const btnY = by+112, btnH = 42;

  // YES
  ctx.fillStyle='#002200'; ctx.fillRect(bx+30,btnY,110,btnH);
  ctx.strokeStyle='#33ff33'; ctx.lineWidth=2; ctx.strokeRect(bx+30,btnY,110,btnH);
  ctx.fillStyle='#33ff33'; ctx.font=Lang.font(14,true);
  ctx.fillText('YES', bx+85, btnY+27);
  // NO
  ctx.fillStyle='#220000'; ctx.fillRect(bx+180,btnY,110,btnH);
  ctx.strokeStyle='#ff4444'; ctx.strokeRect(bx+180,btnY,110,btnH);
  ctx.fillStyle='#ff4444';
  ctx.fillText('NO', bx+235, btnY+27);

  ctx.textAlign = 'left';

  clickTargets.push({x:bx+30, y:btnY, w:110, h:btnH, action:() => {
    Lang.set(targetLang); Audio.playConfirm(); currentState=prevState; clickTargets=[]; showLobby();
  }});
  clickTargets.push({x:bx+180, y:btnY, w:110, h:btnH, action:() => {
    Audio.playSelect(); currentState=prevState; clickTargets=[]; showLobby();
  }});

  document.onkeydown = e => {
    if (e.key==='Enter'||e.key==='y'||e.key==='Y') {
      Lang.set(targetLang); currentState=prevState; document.onkeydown=null; clickTargets=[]; showLobby();
    }
    if (e.key==='Escape'||e.key==='n'||e.key==='N') {
      currentState=prevState; document.onkeydown=null; clickTargets=[]; showLobby();
    }
    e.preventDefault();
  };
}

// ── Lobby ─────────────────────────────────────────────────────────────────────

function drawLobby() {
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);

  clickTargets = [];
  drawAudioButtons(clickTargets); // indices 0,1
  drawLangButtons(clickTargets);  // indices 2,3
  modeTargetStart = clickTargets.length; // mode buttons start here

  ctx.textAlign = 'center';
  ctx.shadowColor='#33ff33'; ctx.shadowBlur=20;
  ctx.fillStyle='#33ff33';
  ctx.font=Lang.font(52,true);
  ctx.fillText(Lang.t('title'), W/2, 120);
  ctx.shadowBlur=0;

  ctx.fillStyle='#007700';
  ctx.font=Lang.font(16,false);
  ctx.fillText(Lang.t('selectMode'), W/2, 162);

  MENU_ITEMS.forEach((key,i) => {
    const bx=60, bw=440, bh=96, by=200+i*116;
    const sel = i===selectedIndex;
    ctx.fillStyle   = sel ? '#001f00' : '#000e00';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = sel ? '#33ff33' : '#004400';
    ctx.lineWidth   = sel ? 2 : 1;
    ctx.strokeRect(bx, by, bw, bh);
    if (sel) {
      // arrow indicator
      ctx.fillStyle='#33ff33';
      ctx.font='bold 18px "Courier New"';
      ctx.textAlign='left';
      ctx.fillText('▶', bx+10, by+bh/2+6);
      ctx.shadowColor='#33ff33'; ctx.shadowBlur=8;
    }
    ctx.fillStyle = sel ? '#33ff33' : '#007700';
    ctx.font=Lang.font(20,true);
    ctx.textAlign='center';
    ctx.fillText(Lang.t(key), W/2, by+30);
    ctx.shadowBlur=0;
    ctx.fillStyle = sel ? '#00bb00' : '#005500';
    ctx.font=Lang.font(13,false);
    Lang.t(key+'Desc').split('\n').forEach((line,li) => ctx.fillText(line, W/2, by+54+li*17));

    const idx=i;
    clickTargets.push({x:bx, y:by, w:bw, h:bh, action:() => {
      document.onkeydown=null; Audio.stop();
      if (idx===0) startClassic(); else startSurvival();
    }});
  });

  ctx.fillStyle='#555'; ctx.font=Lang.font(13,false);
  ctx.fillText(Lang.t('bestClassic')+':  '+String(scores.classic).padStart(4,'0'), W/2, 464);
  ctx.fillText(Lang.t('bestSurvive')+':  '+String(scores.survival).padStart(4,'0')+'s', W/2, 488);
  ctx.fillStyle='#2a2a2a'; ctx.font=Lang.font(11,false);
  ctx.fillText(Lang.t('controls'), W/2, 534);
  ctx.fillStyle='#1a3a1a'; ctx.font='10px "Courier New"';
  ctx.fillText(Lang.t('version'), W/2, 610);
  ctx.textAlign='left';
}

function lobbyKeyHandler(e) {
  if (e.key==='ArrowUp'||e.key==='ArrowLeft')
    { selectedIndex=(selectedIndex-1+MENU_ITEMS.length)%MENU_ITEMS.length; Audio.playSelect(); drawLobby(); }
  if (e.key==='ArrowDown'||e.key==='ArrowRight')
    { selectedIndex=(selectedIndex+1)%MENU_ITEMS.length; Audio.playSelect(); drawLobby(); }
  if (e.key==='Enter'||e.key===' ') {
    document.onkeydown=null; Audio.playConfirm(); Audio.stop();
    if (selectedIndex===0) startClassic(); else startSurvival();
  }
  e.preventDefault();
}

function showLobby() {
  currentState=State.LOBBY; selectedIndex=0; canvas.style.cursor='default';
  // Always reset CRT border to green (survival mode may have changed it)
  const crt = document.querySelector('.crt-wrapper');
  if (crt) {
    crt.style.borderColor = '#33ff33';
    crt.style.boxShadow = '0 0 24px rgba(51,255,51,1), 0 0 48px rgba(51,255,51,0.4), inset 0 0 20px #00000080';
  }
  if (audioSettings.music) { Audio.start('lobby'); Audio.setTempo(110); }
  drawLobby();
  document.onkeydown=lobbyKeyHandler;
}

// ── Mode launchers ────────────────────────────────────────────────────────────

function startClassic() {
  currentState=State.CLASSIC; clickTargets=[]; canvas.style.cursor='default';
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  Classic.init(ctx, finalScore => {
    if (finalScore>scores.classic) { scores.classic=finalScore; localStorage.setItem('hs_classic',finalScore); }
    showResultScreen('CLASSIC', finalScore, scores.classic, false);
  });
}

function startSurvival() {
  currentState=State.SURVIVAL; clickTargets=[]; canvas.style.cursor='default';
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  Survival.init(ctx, (finalTime, playerWon) => {
    if (finalTime>scores.survival) { scores.survival=finalTime; localStorage.setItem('hs_survival',finalTime); }
    showResultScreen('SURVIVAL', finalTime, scores.survival, playerWon);
  });
}

// ── Result screen ─────────────────────────────────────────────────────────────

let _resultSel = 0;
let _resultDraw = null;

function showResultScreen(mode, score, best, playerWon) {
  _resultSel = 0;
  currentState = 'result';

  function draw() {
    ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
    ctx.textAlign='center';

    ctx.fillStyle='#555'; ctx.font=Lang.font(14,false);
    ctx.fillText(mode==='CLASSIC' ? Lang.t('classicMode') : Lang.t('survivalMode'), W/2, 90);

    ctx.shadowColor=playerWon?'#ffdd00':'#ff3333'; ctx.shadowBlur=14;
    ctx.fillStyle  =playerWon?'#ffdd00':'#ff3333';
    ctx.font=Lang.font(34,true);
    ctx.fillText(playerWon ? Lang.t('youWin') : (mode==='SURVIVAL' ? Lang.t('caught') : Lang.t('gameOver')), W/2, 170);
    ctx.shadowBlur=0;

    ctx.fillStyle='#33ff33'; ctx.font=Lang.font(20,true);
    ctx.fillText((mode==='SURVIVAL'?Lang.t('time'):Lang.t('score'))+': '+score+(mode==='SURVIVAL'?'s':''), W/2, 252);

    const isNew=score>=best&&score>0;
    ctx.fillStyle=isNew?'#ffdd00':'#555'; ctx.font=Lang.font(14,false);
    ctx.fillText(isNew ? Lang.t('newBest') : Lang.t('best')+': '+best+(mode==='SURVIVAL'?'s':''), W/2, 288);

    clickTargets=[];
    const btns=[
      {label:Lang.t('playAgain'),col:'#33ff33'},
      {label:Lang.t('mainMenu'), col:'#22aa22'}
    ];
    const actions=[
      ()=>{ clickTargets=[]; document.onkeydown=null; _resultDraw=null; if(mode==='CLASSIC') startClassic(); else startSurvival(); },
      ()=>{ clickTargets=[]; document.onkeydown=null; _resultDraw=null; showLobby(); }
    ];
    btns.forEach((btn,i) => {
      const bx=70, bw=420, bh=56, by=360+i*76;
      const sel=i===_resultSel;
      ctx.fillStyle=sel?'#002800':'#001200'; ctx.fillRect(bx,by,bw,bh);
      ctx.strokeStyle=sel?btn.col:'#004400'; ctx.lineWidth=sel?2:1;
      ctx.strokeRect(bx,by,bw,bh);
      if (sel) {
        ctx.fillStyle='#33ff33'; ctx.font='bold 16px "Courier New"'; ctx.textAlign='left';
        ctx.fillText('▶', bx+10, by+bh/2+6);
        ctx.shadowColor=btn.col; ctx.shadowBlur=8;
      }
      ctx.fillStyle=sel?btn.col:'#004400'; ctx.font=Lang.font(16,true); ctx.textAlign='center';
      ctx.fillText(btn.label, bx+bw/2, by+bh/2+6);
      ctx.shadowBlur=0;
      clickTargets.push({x:bx,y:by,w:bw,h:bh,action:actions[i]});
    });

    ctx.fillStyle='#2a2a2a'; ctx.font=Lang.font(11,false);
    ctx.fillText('↑↓  ENTER: confirm   ESC: menu', W/2, 540);
    ctx.textAlign='left';
  }

  _resultDraw = draw;
  draw();

  document.onkeydown = e => {
    if (e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='w'||e.key==='W'||e.key==='a'||e.key==='A')
      { _resultSel=(_resultSel-1+2)%2; Audio.playSelect(); draw(); }
    else if (e.key==='ArrowDown'||e.key==='ArrowRight'||e.key==='s'||e.key==='S'||e.key==='d'||e.key==='D')
      { _resultSel=(_resultSel+1)%2; Audio.playSelect(); draw(); }
    else if (e.key==='Enter'||e.key===' ')
      { document.onkeydown=null; clickTargets=[]; _resultDraw=null; Audio.playConfirm();
        if(_resultSel===0){if(mode==='CLASSIC')startClassic();else startSurvival();}else showLobby(); }
    else if (e.key==='Escape')
      { document.onkeydown=null; clickTargets=[]; _resultDraw=null; Audio.playSelect(); showLobby(); }
    e.preventDefault();
  };
}

// ── Splash ────────────────────────────────────────────────────────────────────

function drawSplash() {
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  // lang buttons only — no audio buttons yet, no mode hover
  clickTargets=[];
  drawLangButtons(clickTargets);

  ctx.textAlign='center';
  ctx.shadowColor='#33ff33'; ctx.shadowBlur=24;
  ctx.fillStyle='#33ff33'; ctx.font=Lang.font(60,true);
  ctx.fillText(Lang.t('title'), W/2, 220);
  ctx.shadowBlur=0;
  ctx.fillStyle='#007700'; ctx.font=Lang.font(13,false);
  ctx.fillText(Lang.t('pressStart'), W/2, 310);
  if (Math.floor(Date.now()/500)%2===0) {
    ctx.fillStyle='#33ff33'; ctx.fillRect(W/2-40, 326, 80, 3);
  }
  ctx.fillStyle='#1a3a1a'; ctx.font='11px "Courier New"';
  ctx.fillText(Lang.t('version'), W/2, 610);
  ctx.textAlign='left';
}

// ── Boot ──────────────────────────────────────────────────────────────────────

window.addEventListener('load', () => {
  currentState = State.SPLASH;
  const blinkInterval = setInterval(drawSplash, 500);
  drawSplash();

  const onFirstInteract = e => {
    if (e.type==='click') {
      const {x,y}=getCanvasXY(e);
      const hit=clickTargets.find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h);
      if (hit) { hit.action(); return; } // lang button — don't start game
    }
    clearInterval(blinkInterval);
    document.removeEventListener('keydown', onFirstInteract);
    canvas.removeEventListener('click', onFirstInteract);
    Audio.init();
    showLobby();
  };
  document.addEventListener('keydown', onFirstInteract);
  canvas.addEventListener('click', onFirstInteract);
});
