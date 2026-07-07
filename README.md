# SNAKE 贪吃蛇

A retro browser snake game with two game modes, procedural chiptune music, and a full CRT aesthetic. No backend, no dependencies — open `index.html` and play.

🔗 **Live Demo → [hans-5.github.io/SnakeGame](https://hans-5.github.io/SnakeGame/)**

<img width="638" height="873" alt="image" src="https://github.com/user-attachments/assets/3c8eea95-7d2d-4c4f-9f01-b72a42fbcd72" />

---

## What This Project Does

SNAKE is a retro-styled browser game built entirely with HTML, CSS, and vanilla JavaScript. It features two distinct game modes with different mechanics, a dynamic color system, procedural 8-bit music generated in real time via the Web Audio API, and full bilingual support in English and Chinese.

---

## Game Modes

| Mode | Description |
|---|---|
| Classic | Control the snake, eat food, grow longer. Speed increases every 5 food eaten. Don't hit walls or yourself. |
| Survival | You control the food. The AI snake hunts you. Survive by outrunning it and trapping it into killing itself. |

---

## Features

| Feature | Details |
|---|---|
| Procedural BGM | Chiptune music generated via Web Audio API — no audio files needed |
| Dynamic SFX | Eat, spawn, select, confirm, game over, and win sound effects |
| Survival color theme | Entire interface transitions from green to red as the snake grows — HUD, grid, snake, CRT border glow |
| CRT aesthetic | Scanlines, vignette, and phosphor border glow |
| Bilingual | EN / ZH toggle with confirmation popup, persisted across sessions |
| Audio toggles | BGM and SFX can be toggled on/off independently, persisted via localStorage |
| Mouse + keyboard | Full WASD / arrow key navigation and mouse/click support throughout all menus |
| High scores | Best scores for each mode saved via localStorage |
| Fully offline | No external dependencies, no network requests after page load |

---

## Tech Stack

| Layer | Choice |
|---|---|
| Language | Vanilla JavaScript (ES6+) |
| Audio | Web Audio API — procedural oscillator-based chiptune |
| Rendering | HTML5 Canvas 2D |
| Styling | CSS3 with CRT scanline and vignette effects |
| Storage | localStorage for scores and settings |
| Deployment | GitHub Pages (static, no build step) |

---

## Project Structure

```
SnakeGame/
├── index.html        # Entry point — canvas, D-pad, script load order
├── style.css         # CRT wrapper, scanlines, vignette, D-pad layout
└── js/
    ├── lang.js       # Bilingual string system (EN/ZH) + font helper
    ├── audio.js      # Procedural chiptune engine + all SFX
    ├── classic.js    # Classic snake game logic and rendering
    ├── survival.js   # Survival mode logic, AI, and dynamic color theme
    └── main.js       # State machine — splash, lobby, result screen, routing
```

---

## How to Play Locally

**Step 1 — Clone the repository**

```bash
git clone https://github.com/Hans-5/SnakeGame.git
cd SnakeGame
```

**Step 2 — Open the game**

Open `index.html` in any modern browser. No server, no install, no build step required.

---

## Controls

| Action | Keyboard | Mouse |
|---|---|---|
| Navigate menus | Arrow keys / WASD | Click / hover |
| Confirm selection | Enter / Space | Click |
| Back to menu | Escape | Click Main Menu |
| Move (in game) | Arrow keys / WASD | D-pad buttons |

---

## Deployment

This project is deployed via GitHub Pages directly from the `main` branch with no build step.

To deploy your own fork:

1. Go to **Settings → Pages** in your GitHub repository
2. Under **Source**, select **Deploy from a branch**
3. Set the branch to **main** and the folder to **/ (root)**
4. Click **Save**

The live link will be `https://<your-username>.github.io/SnakeGame/` after a few seconds.

---

## Version History

| Version | Description |
|---|---|
| v1.0.0 | Classic and Survival modes, procedural BGM, CRT aesthetic, keyboard controls |
| v1.1.0 | Larger canvas, louder audio, mouse support, WASD controls, survival rebalance |
| v1.2.0 | EN/ZH language toggle with confirmation popup, game over and win SFX, mode descriptions |
| v1.3.0 | Snake body solid in survival, arrow key nav on result screen, HUD panel separated from grid |
| v1.4.0 | Splash screen fix, lobby hover fix, audio BGM/SFX toggles, survival dynamic color theme |
| v1.5.0 | Translated audio buttons, eat/spawn/select/confirm SFX, full CRT border dynamic glow |

---

## License

MIT
