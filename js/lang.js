// Language system — EN / ZH
const Lang = (() => {
  let current = 'en';

  const strings = {
    en: {
      title:        'SNAKE',
      pressStart:   'PRESS ANY KEY OR CLICK TO START',
      selectMode:   'SELECT MODE',
      classic:      'CLASSIC',
      survival:     'SURVIVAL',
      classicDesc:  'Eat food. Grow longer.\nDon\'t hit walls or yourself.',
      survivalDesc: 'YOU are the food.\nOutrun the snake. Trap it to win.',
      bestClassic:  'BEST CLASSIC',
      bestSurvive:  'BEST SURVIVE',
      controls:     'ARROWS/WASD + CLICK TO NAVIGATE',
      score:        'SCORE',
      time:         'TIME',
      length:       'LEN',
      survive:      'SURVIVE',
      wasdHint:     'WASD / ARROWS',
      gameOver:     'GAME OVER',
      snakeDied:    'SNAKE DIED!',
      youWin:       'YOU WIN!',
      caught:       'CAUGHT!',
      survived:     'SURVIVED',
      newBest:      '*** NEW BEST! ***',
      best:         'BEST',
      playAgain:    'PLAY AGAIN',
      mainMenu:     'MAIN MENU',
      enterPlay:    'ENTER: play again',
      escMenu:      'ESC: menu',
      classicMode:  'CLASSIC MODE',
      survivalMode: 'SURVIVAL MODE',
      langConfirm:  'Switch to English?',
      yes:          'YES',
      no:           'NO',
      version:      'v1.5.0',
      bgm:          'BGM',
      sfx:          'SFX',
      on:           'ON',
      off:          'OFF',
    },
    zh: {
      title:        'SNAKE',
      pressStart:   '按任意键或点击开始',
      selectMode:   '选择模式',
      classic:      '经典模式',
      survival:     '生存模式',
      classicDesc:  '吃食物，变得更长。\n不要撞墙或撞到自己。',
      survivalDesc: '你就是食物。\n躲开蛇，诱使它撞死自己。',
      bestClassic:  '最高经典',
      bestSurvive:  '最长生存',
      controls:     '方向键/WASD + 点击导航',
      score:        '分数',
      time:         '时间',
      length:       '长度',
      survive:      '生存',
      wasdHint:     'WASD / 方向键',
      gameOver:     '游戏结束',
      snakeDied:    '蛇死了！',
      youWin:       '你赢了！',
      caught:       '被抓住了！',
      survived:     '存活',
      newBest:      '*** 新纪录！***',
      best:         '最佳',
      playAgain:    '再玩一次',
      mainMenu:     '主菜单',
      enterPlay:    'ENTER: 再玩一次',
      escMenu:      'ESC: 菜单',
      classicMode:  '经典模式',
      survivalMode: '生存模式',
      langConfirm:  '切换到中文？',
      yes:          '是',
      no:           '否',
      version:      'v1.5.0',
      bgm:          '音乐',
      sfx:          '音效',
      on:           '开',
      off:          '关',
    }
  };

  function t(key) {
    return strings[current][key] || strings['en'][key] || key;
  }

  function get() { return current; }

  function set(lang) { current = lang; }

  // Returns font string — larger sizes for ZH for readability
  function font(size, bold) {
    const b = bold ? 'bold ' : '';
    const family = current === 'zh'
      ? '"Microsoft YaHei", "SimHei", sans-serif'
      : '"Courier New", Courier, monospace';
    return `${b}${size}px ${family}`;
  }

  return { t, get, set, font };
})();
