/* ═══════════════════════════════════════════════════════════════════════
   2Devs Game Studio — Full-Viewport Interactive 3D Studio World
   Powered by Three.js + Polyfork CC BY 4.0 low-poly 3D studio assets
   ═══════════════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { animate as animateCharacter } from './clips.js';

const MODEL_IDS = [
  'arcade-console-ec27c2',
  'sit-stand-desk-3ff7b8',
  'monitor-arm-609448',
  'desk-keyboard-6cd4d9',
  'desk-mouse-2c7d42',
  'laptop-e775ba',
  'task-chair-ccd944',
  'breakout-sofa-module-1bb15e',
  'acoustic-planter-divider-3e9130',
  'floor-houseplant-8fad17',
  'meeting-room-display-fddfc3',
  'whiteboard-ea98f7',
  'small-server-rack-8ae0a4',
  'reception-counter-module-7a9c01',
  'office-coffee-machine-9da5e6',
  'seated-office-worker-854671',
  'standing-worker-on-a-8a0f9a'
];

const STATIONS = {
  overview: {
    pos: new THREE.Vector3(10.6, 8.8, 12.0),
    target: new THREE.Vector3(-1.9, 0.85, -0.4),
    pinPos: new THREE.Vector3(0.4, 2.5, 1.3),
    pinLabel: '2Devs Floor'
  },
  game: {
    pos: new THREE.Vector3(-0.8, 2.9, 1.2),
    target: new THREE.Vector3(-4.2, 1.4, -4.1),
    pinPos: new THREE.Vector3(-4.2, 2.8, -3.9),
    pinLabel: 'Gaming Lounge'
  },
  upcoming: {
    pos: new THREE.Vector3(1.2, 3.1, 1.8),
    target: new THREE.Vector3(4.7, 1.2, -3.5),
    pinPos: new THREE.Vector3(4.8, 2.5, -3.6),
    pinLabel: 'Project 02'
  },
  team: {
    pos: new THREE.Vector3(-4.8, 3.6, 5.4),
    target: new THREE.Vector3(-2.4, 0.9, 1.2),
    pinPos: new THREE.Vector3(-2.4, 2.35, -0.2),
    pinLabel: 'Team & Dev Floor'
  },
  contact: {
    pos: new THREE.Vector3(7.4, 3.0, 6.8),
    target: new THREE.Vector3(4.0, 1.0, 2.4),
    pinPos: new THREE.Vector3(4.2, 2.1, 2.4),
    pinLabel: 'Reception'
  }
};

const TIME_PRESETS = {
  day: {
    bg: 0xe6edf6,
    fog: 0xe6edf6,
    hemiSky: 0xffffff,
    hemiGround: 0xd9cfc1,
    hemiInt: 1.4,
    sunColor: 0xfff5e4,
    sunInt: 2.0,
    sunPos: new THREE.Vector3(11, 16, 9),
    rimColor: 0xcbe0ff,
    rimInt: 0.75,
    lampInt: 0.25
  },
  golden: {
    bg: 0x2b2438,
    fog: 0x3b2d3c,
    hemiSky: 0xffd19c,
    hemiGround: 0x45343f,
    hemiInt: 1.15,
    sunColor: 0xff9f45,
    sunInt: 2.3,
    sunPos: new THREE.Vector3(-12, 6, 10),
    rimColor: 0x7b9cff,
    rimInt: 0.9,
    lampInt: 1.6
  },
  night: {
    bg: 0x0d1220,
    fog: 0x0d1220,
    hemiSky: 0x4a6399,
    hemiGround: 0x131724,
    hemiInt: 0.85,
    sunColor: 0x8fb3ff,
    sunInt: 0.65,
    sunPos: new THREE.Vector3(-8, 13, 8),
    rimColor: 0x3b5b9e,
    rimInt: 0.6,
    lampInt: 3.4
  }
};

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const STATION_KEYS = Object.keys(STATIONS);

function deg(d) {
  return (d * Math.PI) / 180;
}

function enableShadows(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function buildStudioArchitecture(scene, textureLoader) {
  const arch = new THREE.Group();

  // Main elevated studio slab (14m x 10m), top surface at exactly y = 0
  const slabGeo = new THREE.BoxGeometry(14.4, 0.44, 10.4);
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x252833, roughness: 0.8 });
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.position.set(0, -0.22, 0);
  slab.receiveShadow = true;
  arch.add(slab);

  // Warm oak floor (Dev + Lounge half)
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc9a87c, roughness: 0.72 });
  const oakFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 10.0), oakMat);
  oakFloor.rotation.x = -Math.PI / 2;
  oakFloor.position.set(-2.9, 0.002, 0);
  oakFloor.receiveShadow = true;
  arch.add(oakFloor);

  // Slate tile floor (R&D + Reception half)
  const tileMat = new THREE.MeshStandardMaterial({ color: 0x454b5c, roughness: 0.65 });
  const tileFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 10.0), tileMat);
  tileFloor.rotation.x = -Math.PI / 2;
  tileFloor.position.set(4.1, 0.002, 0);
  tileFloor.receiveShadow = true;
  arch.add(tileFloor);

  // Rug beneath breakout lounge
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x1b4dff, roughness: 0.85 });
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.02, 2.8), rugMat);
  rug.position.set(0.5, 0.01, 2.5);
  rug.receiveShadow = true;
  arch.add(rug);

  // Cutaway Back & Left Architectural Walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xeae5db, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e222d, roughness: 0.6 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.4, 3.2, 0.24), wallMat);
  backWall.position.set(0, 1.6, -5.08);
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 10.4), wallMat);
  leftWall.position.set(-7.08, 1.6, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;

  const wallCapBack = new THREE.Mesh(new THREE.BoxGeometry(14.44, 0.1, 0.28), trimMat);
  wallCapBack.position.set(0, 3.25, -5.08);
  const wallCapLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 10.44), trimMat);
  wallCapLeft.position.set(-7.08, 3.25, 0);

  arch.add(backWall, leftWall, wallCapBack, wallCapLeft);

  // Gaming Lounge Simulator Showcase Billboard mounted on Back-Left Wall
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.38, 1.98, 0.1), trimMat);
  frame.position.set(-3.6, 1.72, -4.92);
  frame.castShadow = true;
  arch.add(frame);

  const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  textureLoader.load('assets/screenshots/main-menu.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    screenMat.map = tex;
    screenMat.needsUpdate = true;
  });

  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 1.78), screenMat);
  screenMesh.position.set(-3.6, 1.72, -4.86);
  arch.add(screenMesh);

  scene.add(arch);
}

async function loadModels() {
  const loader = new GLTFLoader();
  const entries = await Promise.all(
    MODEL_IDS.map(
      (id) =>
        new Promise((resolve, reject) => {
          loader.load(
            `assets/models/${id}.glb`,
            (gltf) => {
              enableShadows(gltf.scene);
              resolve([id, gltf.scene]);
            },
            undefined,
            (err) => reject(new Error(`Failed to load ${id}: ${err?.message || err}`))
          );
        })
    )
  );
  return Object.fromEntries(entries);
}

async function populateStudioWorld(scene, models) {
  const worldGroup = new THREE.Group();
  const animatedSticks = [];
  const characterAnimators = [];

  const place = (id, x, y, z, rotYDeg = 0, skinned = false) => {
    const template = models[id];
    if (!template) return null;
    const obj = skinned ? cloneSkinned(template) : template.clone(true);
    obj.position.set(x, y, z);
    obj.rotation.y = deg(rotYDeg);
    worldGroup.add(obj);
    return obj;
  };

  // 1) Arcade & Gaming Lounge Showcase Corner (Back-Left)
  const arcade1 = place('arcade-console-ec27c2', -5.9, 0, -4.1, 20);
  const arcade2 = place('arcade-console-ec27c2', -1.3, 0, -4.1, -20);
  [arcade1, arcade2].forEach((cab) => {
    if (!cab) return;
    ['stick-1', 'stick-2'].forEach((name) => {
      const stick = cab.getObjectByName(name);
      if (stick) animatedSticks.push(stick);
    });
  });
  place('floor-houseplant-8fad17', -6.3, 0, -2.5, 15);

  // 2) Dev Workstation Clusters (Center-Left)
  const desks = [
    { x: -4.2, z: 0.4, ry: 0 },
    { x: -2.2, z: 0.4, ry: 0 },
    { x: -4.2, z: 2.4, ry: 180 },
    { x: -2.2, z: 2.4, ry: 180 }
  ];

  desks.forEach((d, idx) => {
    place('sit-stand-desk-3ff7b8', d.x, 0, d.z, d.ry);
    const dir = d.ry === 0 ? 1 : -1;
    place('monitor-arm-609448', d.x, 0, d.z - 0.2 * dir, d.ry);
    place('desk-keyboard-6cd4d9', d.x, 0.72, d.z + 0.08 * dir, d.ry);
    place('desk-mouse-2c7d42', d.x + 0.36 * dir, 0.72, d.z + 0.08 * dir, d.ry);
    if (idx % 2 === 0) {
      place('laptop-e775ba', d.x - 0.48 * dir, 0.72, d.z + 0.05 * dir, d.ry + 14);
    }
    place('task-chair-ccd944', d.x, 0, d.z + 0.65 * dir, d.ry + 180);
  });

  // Two seated developers working at desks
  const seated1 = place('seated-office-worker-854671', -4.2, 0, 1.05, 180, true);
  const seated2 = place('seated-office-worker-854671', -2.2, 0, 1.75, 0, true);

  // 3) Breakout Lounge & Coffee Bar (Center-Front)
  place('breakout-sofa-module-1bb15e', 0.5, 0, 1.6, 0);
  place('breakout-sofa-module-1bb15e', 1.7, 0, 2.8, -90);
  place('acoustic-planter-divider-3e9130', -0.6, 0, -1.6, 0);
  place('acoustic-planter-divider-3e9130', 1.2, 0, -1.6, 0);
  place('sit-stand-desk-3ff7b8', -0.4, 0, 3.8, 180);
  place('office-coffee-machine-9da5e6', -0.6, 0.72, 3.8, 180);
  const standing1 = place('standing-worker-on-a-8a0f9a', 0.5, 0, 2.9, 30, true);

  // 4) Secret R&D Lab Corner — Project 02 (Back-Right)
  place('small-server-rack-8ae0a4', 5.8, 0, -4.3, 0);
  place('small-server-rack-8ae0a4', 5.1, 0, -4.3, 0);
  place('whiteboard-ea98f7', 2.9, 0, -4.85, 0);
  place('meeting-room-display-fddfc3', 5.6, 0, -2.5, -90);
  place('sit-stand-desk-3ff7b8', 3.6, 0, -3.1, 0);
  place('laptop-e775ba', 3.6, 0.72, -3.05, 15);
  place('task-chair-ccd944', 3.6, 0, -2.35, 180);

  // 5) Studio Reception Desk (Front-Right)
  place('reception-counter-module-7a9c01', 4.1, 0, 2.4, -20);
  place('laptop-e775ba', 4.05, 0.78, 2.38, -20);
  place('floor-houseplant-8fad17', 5.6, 0, 3.1, 0);

  scene.add(worldGroup);

  // Animate humanoids out of T-pose using Polyfork CC0 clips
  try {
    const [animSeated1, animSeated2, animStand1] = await Promise.all([
      seated1 ? animateCharacter(seated1, { clips: ['Sitting'], inPlace: false }) : null,
      seated2 ? animateCharacter(seated2, { clips: ['Sitting'], inPlace: false }) : null,
      standing1 ? animateCharacter(standing1, { clips: ['Idle'], inPlace: true }) : null
    ]);
    if (animSeated1) { animSeated1.play('Sitting'); characterAnimators.push(animSeated1); }
    if (animSeated2) { animSeated2.play('Sitting'); characterAnimators.push(animSeated2); }
    if (animStand1) { animStand1.play('Idle'); characterAnimators.push(animStand1); }
  } catch (err) {
    console.warn('Character animation clips unavailable:', err);
  }

  return { worldGroup, animatedSticks, characterAnimators };
}

function initWorld() {
  const canvas = document.getElementById('world-canvas');
  const loaderEl = document.getElementById('world-loader');
  const pinsRoot = document.getElementById('world-pins');
  const panelEl = document.getElementById('station-panel');
  const panelToggleBtn = document.getElementById('panel-toggle');
  const motionToggleBtn = document.getElementById('scene-motion-toggle');

  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    if (loaderEl) loaderEl.hidden = true;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Polyfork models are authored for no tone mapping
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.copy(STATIONS.overview.pos);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minDistance = 3.5;
  controls.maxDistance = 26;
  controls.target.copy(STATIONS.overview.target);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd9cfc1, 1.4);
  const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.0);
  sunLight.position.set(11, 16, 9);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 42;
  sunLight.shadow.camera.left = -10;
  sunLight.shadow.camera.right = 10;
  sunLight.shadow.camera.top = 10;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.0005;

  const rimLight = new THREE.DirectionalLight(0xcbe0ff, 0.75);
  rimLight.position.set(-10, 8, -8);

  // Interior zone lamps (shine warmly during Golden & Night)
  const arcadeLamp = new THREE.PointLight(0xffc815, 0.25, 8);
  arcadeLamp.position.set(-3.6, 2.5, -3.5);
  const devLamp = new THREE.PointLight(0xeef5ff, 0.25, 9);
  devLamp.position.set(-3.2, 2.6, 1.4);
  const labLamp = new THREE.PointLight(0xff5a3c, 0.25, 8);
  labLamp.position.set(4.5, 2.4, -3.5);
  const receptionLamp = new THREE.PointLight(0xffe19c, 0.25, 8);
  receptionLamp.position.set(4.1, 2.4, 2.4);

  scene.add(hemiLight, sunLight, rimLight, arcadeLamp, devLamp, labLamp, receptionLamp);

  function applyTimePreset(key) {
    const p = TIME_PRESETS[key] || TIME_PRESETS.day;
    document.documentElement.dataset.time = key;
    scene.background = new THREE.Color(p.bg);
    scene.fog = new THREE.FogExp2(p.fog, 0.016);
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiInt;
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunInt;
    sunLight.position.copy(p.sunPos);
    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimInt;
    [arcadeLamp, devLamp, labLamp, receptionLamp].forEach((l) => {
      l.intensity = p.lampInt;
    });

    document.querySelectorAll('[data-time-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.timeBtn === key);
    });
  }
  applyTimePreset('day');

  // Build architecture immediately
  const texLoader = new THREE.TextureLoader();
  buildStudioArchitecture(scene, texLoader);

  // Hotspot Pins projected onto 3D viewport
  const pinElements = {};
  if (pinsRoot) {
    STATION_KEYS.forEach((key, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-pin';
      btn.dataset.station = key;
      btn.innerHTML = `<span class="world-pin-num">0${idx + 1}</span><span>${STATIONS[key].pinLabel}</span>`;
      btn.addEventListener('click', () => goToStation(key));
      pinsRoot.appendChild(btn);
      pinElements[key] = btn;
    });
  }

  let activeStation = 'overview';
  let isTransitioning = false;
  const desiredCamPos = new THREE.Vector3().copy(STATIONS.overview.pos);
  const desiredTarget = new THREE.Vector3().copy(STATIONS.overview.target);

  function updateStationUI(key) {
    document.querySelectorAll('.dock-btn[data-station]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.station === key);
    });
    document.querySelectorAll('.world-pin[data-station]').forEach((pin) => {
      pin.classList.toggle('is-active', pin.dataset.station === key);
    });
    document.querySelectorAll('.station-card[data-panel]').forEach((card) => {
      card.hidden = card.dataset.panel !== key;
    });
    if (panelEl && panelEl.classList.contains('is-collapsed')) {
      panelEl.classList.remove('is-collapsed');
      if (panelToggleBtn) panelToggleBtn.textContent = 'Hide Info';
    }
  }

  function goToStation(key) {
    if (!STATIONS[key]) return;
    activeStation = key;
    desiredCamPos.copy(STATIONS[key].pos);
    desiredTarget.copy(STATIONS[key].target);
    isTransitioning = true;
    updateStationUI(key);
  }
  updateStationUI('overview');

  // Yield camera immediately when user grabs OrbitControls
  controls.addEventListener('start', () => {
    isTransitioning = false;
  });

  document.querySelectorAll('.dock-btn[data-station]').forEach((btn) => {
    btn.addEventListener('click', () => goToStation(btn.dataset.station));
  });

  document.querySelectorAll('[data-jump-station]').forEach((btn) => {
    btn.addEventListener('click', () => goToStation(btn.dataset.jumpStation));
  });

  document.querySelectorAll('[data-time-btn]').forEach((btn) => {
    btn.addEventListener('click', () => applyTimePreset(btn.dataset.timeBtn));
  });

  if (panelToggleBtn && panelEl) {
    panelToggleBtn.addEventListener('click', () => {
      const collapsed = panelEl.classList.toggle('is-collapsed');
      panelToggleBtn.textContent = collapsed ? 'Show Info' : 'Hide Info';
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const idx = STATION_KEYS.indexOf(activeStation);
    if (e.key === 'ArrowRight') {
      goToStation(STATION_KEYS[(idx + 1) % STATION_KEYS.length]);
    } else if (e.key === 'ArrowLeft') {
      goToStation(STATION_KEYS[(idx - 1 + STATION_KEYS.length) % STATION_KEYS.length]);
    }
  });

  let motionEnabled = !reducedMotionQuery.matches;
  if (motionToggleBtn) {
    motionToggleBtn.textContent = motionEnabled ? 'Pause 3D' : 'Play 3D';
    motionToggleBtn.addEventListener('click', () => {
      motionEnabled = !motionEnabled;
      motionToggleBtn.textContent = motionEnabled ? 'Pause 3D' : 'Play 3D';
    });
  }

  let animatedSticks = [];
  let characterAnimators = [];
  loadModels()
    .then((models) => populateStudioWorld(scene, models))
    .then((built) => {
      animatedSticks = built.animatedSticks;
      characterAnimators = built.characterAnimators;
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      if (loaderEl) loaderEl.classList.add('is-ready');
    });

  const projVec = new THREE.Vector3();
  function updatePins() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    STATION_KEYS.forEach((key) => {
      const el = pinElements[key];
      if (!el) return;
      projVec.copy(STATIONS[key].pinPos).project(camera);
      if (projVec.z > 1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }
      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    });
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let rafId = 0;

  function animate() {
    const delta = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (isTransitioning) {
      camera.position.lerp(desiredCamPos, motionEnabled ? 0.065 : 0.28);
      controls.target.lerp(desiredTarget, motionEnabled ? 0.065 : 0.28);
      if (camera.position.distanceTo(desiredCamPos) < 0.03) {
        isTransitioning = false;
      }
    }

    if (motionEnabled) {
      animatedSticks.forEach((stick, i) => {
        stick.rotation.x = Math.sin(t * 2.2 + i) * 0.14;
      });
      characterAnimators.forEach((anim) => anim.update(delta));
    }

    controls.update();
    renderer.render(scene, camera);
    updatePins();

    if (!document.hidden) {
      rafId = window.requestAnimationFrame(animate);
    } else {
      rafId = 0;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && !rafId) {
      clock.getDelta();
      rafId = window.requestAnimationFrame(animate);
    }
  });

  animate();
}

initWorld();
