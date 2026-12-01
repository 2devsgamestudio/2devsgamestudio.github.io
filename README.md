# 2Devs Game Studio

Official interactive 3D studio website for **2Devs Game Studio**, co-founded by **Omar AbdElzaher Sleam** ([omar92.github.io](https://omar92.github.io/)) and **Mohamed Hamdy** ([m-hamdy23.github.io](https://m-hamdy23.github.io/)).

Contact: `info@2devsstudio.com`

## Pages
- **3D Interactive Studio World (`index.html`)** — Full-viewport (`100vw × 100dvh`) Three.js game studio diorama built with real low-poly 3D GLB props from [Polyfork](https://polyfork.dev), featuring free OrbitControls, `Day / Golden / Night` lighting modes, projected 3D zone pins, current flagship preview (**Gaming Lounge Simulator**), confidential teaser for **Project 02**, leadership, careers, and company contact.
- **Gaming Lounge Simulator (`games/gaming-lounge-simulator.html`)** — Unified dedicated game page sharing `css/theme.css`, with gameplay pillars, 4-tab shop terminal gallery, pauseable 12-genre sign reel, and light-dismiss preview dialog.

## Structure
```text
2devsgamestudio.github.io/
├── index.html                           # Full-3D studio floor world
├── games/
│   └── gaming-lounge-simulator.html     # Dedicated game page
├── css/
│   └── theme.css                        # Unified Day / Golden / Night theme system
├── js/
│   ├── world-3d.js                      # Three.js + OrbitControls + GLTFLoader studio world
│   └── main.js                          # Accessible tabs, reel toggle, theme switcher & lightbox
└── assets/
    ├── models/                          # 17 Polyfork GLB 3D studio props & characters
    ├── screenshots/                     # Original Gaming Lounge Simulator UI screens
    └── signs/                           # 12 genre category badges
```

## 3D Asset Attribution
Low-poly 3D studio models by [Polyfork](https://polyfork.dev), licensed under CC BY 4.0.
