/* ═══════════════════════════════════════════════════════════════════════
   2Devs Game Studio — Interactive 3D WebGL Experience (Three.js)
   1) Fixed scroll-choreographed 3D background stage (#studio-webgl-canvas)
   2) Interactive 3D helical game-case spiral (#spiral-canvas)
   ═══════════════════════════════════════════════════════════════════════ */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const SPIRAL_GAMES = [
  {
    title: 'Call of Doody',
    genre: 'Action · $60',
    image: 'assets/covers/call-of-doody.png',
    description: 'Fight through a globe-spanning campaign where every mission reshapes the balance of power.'
  },
  {
    title: 'Door Infernal',
    genre: 'Action · $80',
    image: 'assets/covers/door-infernal.png',
    description: 'Rip through demonic legions across hellish arenas with an arsenal of brutal weapons.'
  },
  {
    title: 'The Snitcher 3',
    genre: 'RPG · $80',
    image: 'assets/covers/the-snitcher-3.png',
    description: 'Hunt monsters and shape the fate of kingdoms as a professional beast slayer.'
  },
  {
    title: 'Dark Bowls',
    genre: 'Souls · $80',
    image: 'assets/covers/dark-bowls.png',
    description: 'Persevere through a dying world where every death teaches a lesson.'
  },
  {
    title: 'President Evil',
    genre: 'Horror · $80',
    image: 'assets/covers/president-evil.png',
    description: 'Escape a mansion overrun by biohazard monsters with scarce ammo.'
  },
  {
    title: 'Whirled of Wart-Craft',
    genre: 'MMO · $80',
    image: 'assets/covers/whirled-of-wart-craft.png',
    description: 'Quest, raid, and explore a vast persistent fantasy realm.'
  },
  {
    title: 'Kittenfall 2',
    genre: 'Action · $60',
    image: 'assets/covers/kittenfall-2.png',
    description: 'Pilot a towering mech alongside a nimble pilot in fast, vertical firefights.'
  },
  {
    title: 'Shelf-Life 2',
    genre: 'Action · $80',
    image: 'assets/covers/shelf-life-2.png',
    description: 'Resist an oppressive regime through physics-driven puzzles and desperate firefights.'
  },
  {
    title: 'God of Wall',
    genre: 'Action · $80',
    image: 'assets/covers/god-of-wall.png',
    description: 'Rage across mythic realms as a vengeful warrior facing gods and monsters.'
  },
  {
    title: 'The Older Scroll V',
    genre: 'RPG · $80',
    image: 'assets/covers/the-older-scroll-v.png',
    description: 'Explore a frozen province filled with dragons, factions, and endless quests.'
  },
  {
    title: 'The Shrimps',
    genre: 'Simulation · $80',
    image: 'assets/covers/the-shrimps.png',
    description: 'Build homes and steer the daily lives of simulated people.'
  },
  {
    title: 'Feefa',
    genre: 'Sports · $80',
    image: 'assets/covers/feefa.png',
    description: "Manage and play as the world's greatest football clubs and national teams."
  }
];

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function createCoverMaterials(textureLoader, imageUrl) {
  const plasticEdge = new THREE.MeshStandardMaterial({
    color: 0x131722,
    roughness: 0.45,
    metalness: 0.25
  });

  const frontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.32,
    metalness: 0.08
  });

  const backMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.06
  });

  const spineMat = new THREE.MeshStandardMaterial({
    color: 0xedf1f7,
    roughness: 0.4,
    metalness: 0.05
  });

  textureLoader.load(
    imageUrl,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;

      const frontTex = tex.clone();
      frontTex.needsUpdate = true;
      frontTex.repeat.set(0.473, 1);
      frontTex.offset.set(0, 0);

      const spineTex = tex.clone();
      spineTex.needsUpdate = true;
      spineTex.repeat.set(0.054, 1);
      spineTex.offset.set(0.473, 0);

      const backTex = tex.clone();
      backTex.needsUpdate = true;
      backTex.repeat.set(0.473, 1);
      backTex.offset.set(0.527, 0);

      frontMat.map = frontTex;
      frontMat.needsUpdate = true;

      spineMat.map = spineTex;
      spineMat.needsUpdate = true;

      backMat.map = backTex;
      backMat.needsUpdate = true;
    },
    undefined,
    () => {
      frontMat.color.setHex(0x202535);
      backMat.color.setHex(0x151b28);
    }
  );

  // BoxGeometry face order: +X, -X (spine), +Y, -Y, +Z (front), -Z (back)
  return [plasticEdge, spineMat, plasticEdge, plasticEdge, frontMat, backMat];
}

/* ─── 1. FIXED SCROLL-CHOREOGRAPHED 3D STAGE ──────────────────────────── */
function initBackgroundStage() {
  const canvas = document.getElementById('studio-webgl-canvas');
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070911, 0.044);

  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(0, 0.6, 8.8);

  // Lighting
  const ambient = new THREE.AmbientLight(0xd9e4ff, 0.75);
  const keyLight = new THREE.DirectionalLight(0xffd269, 2.2);
  keyLight.position.set(5, 7, 6);

  const cyanRim = new THREE.PointLight(0x00f5c4, 3.6, 24);
  cyanRim.position.set(-4.5, 2.2, 3.5);

  const goldFill = new THREE.PointLight(0xffc21a, 2.8, 24);
  goldFill.position.set(4.5, -2.5, 2.5);

  const monolithGlow = new THREE.PointLight(0x00f5c4, 4.2, 18);
  monolithGlow.position.set(-3.2, -5.8, -5.0);

  scene.add(ambient, keyLight, cyanRim, goldFill, monolithGlow);

  const textureLoader = new THREE.TextureLoader();

  // ── Hero 3D Architect Core + Floating Game Cases ──
  const heroGroup = new THREE.Group();
  heroGroup.position.set(2.4, 0.1, 0);
  scene.add(heroGroup);

  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshStandardMaterial({
      color: 0x151b28,
      metalness: 0.85,
      roughness: 0.18,
      emissive: 0x1a2638,
      emissiveIntensity: 0.55
    })
  );

  const wireCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.32, 1),
    new THREE.MeshBasicMaterial({
      color: 0xffc21a,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    })
  );

  const ringGold = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.03, 16, 96),
    new THREE.MeshStandardMaterial({
      color: 0xffc21a,
      emissive: 0xffa40b,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.2
    })
  );
  ringGold.rotation.set(Math.PI * 0.36, 0.25, 0);

  const ringCyan = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.022, 16, 96),
    new THREE.MeshStandardMaterial({
      color: 0x00f5c4,
      emissive: 0x00f5c4,
      emissiveIntensity: 0.4,
      metalness: 0.6,
      roughness: 0.25
    })
  );
  ringCyan.rotation.set(-Math.PI * 0.28, -0.4, 0.2);

  heroGroup.add(innerCore, wireCage, ringGold, ringCyan);

  const heroCaseConfigs = [
    { src: 'assets/covers/call-of-doody.png', pos: [-2.1, 1.15, 0.85], rot: [0.14, 0.45, -0.08] },
    { src: 'assets/covers/the-snitcher-3.png', pos: [2.25, -0.95, 0.65], rot: [-0.12, -0.52, 0.1] },
    { src: 'assets/covers/door-infernal.png', pos: [-1.4, -1.65, -0.6], rot: [0.18, 0.28, 0.12] }
  ];

  const heroCases = heroCaseConfigs.map((cfg) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.35, 0.12),
      createCoverMaterials(textureLoader, cfg.src)
    );
    mesh.position.set(...cfg.pos);
    mesh.rotation.set(...cfg.rot);
    mesh.userData.baseY = cfg.pos[1];
    mesh.userData.baseRotY = cfg.rot[1];
    heroGroup.add(mesh);
    return mesh;
  });

  // ── Upcoming Unique Project Monolith (Mid-scroll waypoint) ──
  const monolithGroup = new THREE.Group();
  monolithGroup.position.set(-2.9, -5.8, -5.2);
  scene.add(monolithGroup);

  const monolithCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.35, 0),
    new THREE.MeshStandardMaterial({
      color: 0x0f1628,
      metalness: 0.92,
      roughness: 0.12,
      emissive: 0x005c4b,
      emissiveIntensity: 0.65
    })
  );

  const monolithWire = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.72, 0),
    new THREE.MeshBasicMaterial({
      color: 0x00f5c4,
      wireframe: true,
      transparent: true,
      opacity: 0.48
    })
  );

  const monolithRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.024, 12, 84),
    new THREE.MeshBasicMaterial({
      color: 0xffc21a,
      transparent: true,
      opacity: 0.45
    })
  );
  monolithRing.rotation.x = Math.PI * 0.42;

  monolithGroup.add(monolithCore, monolithWire, monolithRing);

  const shards = [];
  const shardGeo = new THREE.TetrahedronGeometry(0.18, 0);
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x00f5c4,
    emissive: 0x00f5c4,
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.25
  });
  for (let i = 0; i < 8; i += 1) {
    const shard = new THREE.Mesh(shardGeo, shardMat);
    const angle = (i / 8) * Math.PI * 2;
    shard.position.set(Math.cos(angle) * 2.2, (i % 2 === 0 ? 0.5 : -0.5), Math.sin(angle) * 2.2);
    shard.userData.angle = angle;
    monolithGroup.add(shard);
    shards.push(shard);
  }

  // ── Atmospheric Particle Field ──
  const particleCount = 650;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const colorGold = new THREE.Color(0xffc21a);
  const colorCyan = new THREE.Color(0x00f5c4);

  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 28 - 4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 22 - 3;

    const c = i % 3 === 0 ? colorCyan : colorGold;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(particles);

  // ── Scroll Camera Choreography Waypoints ──
  const waypoints = [
    { pos: new THREE.Vector3(0.0, 0.5, 8.8), look: new THREE.Vector3(1.1, 0.1, 0.0) },
    { pos: new THREE.Vector3(-0.9, -2.1, 6.8), look: new THREE.Vector3(0.2, -2.4, -1.5) },
    { pos: new THREE.Vector3(-0.6, -5.4, 2.2), look: new THREE.Vector3(-2.4, -5.8, -5.0) },
    { pos: new THREE.Vector3(1.8, -8.5, -1.2), look: new THREE.Vector3(-0.5, -8.2, -6.5) },
    { pos: new THREE.Vector3(0.0, -11.2, -3.5), look: new THREE.Vector3(0.0, -10.8, -10.5) }
  ];

  const targetCamPos = new THREE.Vector3().copy(waypoints[0].pos);
  const targetLook = new THREE.Vector3().copy(waypoints[0].look);
  const currentLook = new THREE.Vector3().copy(waypoints[0].look);

  let pointerX = 0;
  let pointerY = 0;
  let motionEnabled = !reducedMotionQuery.matches;
  let rafId = 0;
  const clock = new THREE.Clock();

  function sampleWaypoints() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const t = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const scaled = t * (waypoints.length - 1);
    const idx = Math.min(waypoints.length - 2, Math.floor(scaled));
    const frac = scaled - idx;

    targetCamPos.lerpVectors(waypoints[idx].pos, waypoints[idx + 1].pos, frac);
    targetLook.lerpVectors(waypoints[idx].look, waypoints[idx + 1].look, frac);

    if (motionEnabled) {
      targetCamPos.x += pointerX * 0.45;
      targetCamPos.y += pointerY * 0.3;
    }
  }

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if (!motionEnabled) {
      sampleWaypoints();
      camera.position.copy(targetCamPos);
      camera.lookAt(targetLook);
      renderer.render(scene, camera);
    }
  }
  window.addEventListener('resize', onResize);

  function renderFrame() {
    const elapsed = clock.getElapsedTime();
    sampleWaypoints();

    if (motionEnabled) {
      camera.position.lerp(targetCamPos, 0.065);
      currentLook.lerp(targetLook, 0.065);
      camera.lookAt(currentLook);

      innerCore.rotation.y = elapsed * 0.24;
      innerCore.rotation.x = Math.sin(elapsed * 0.35) * 0.16;
      wireCage.rotation.y = -elapsed * 0.18;
      ringGold.rotation.z = elapsed * 0.22;
      ringCyan.rotation.z = -elapsed * 0.16;

      heroCases.forEach((mesh, i) => {
        mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 1.15 + i * 2.1) * 0.16;
        mesh.rotation.y = mesh.userData.baseRotY + Math.sin(elapsed * 0.65 + i) * 0.18;
      });

      monolithCore.rotation.y = elapsed * 0.3;
      monolithWire.rotation.y = -elapsed * 0.22;
      monolithRing.rotation.z = elapsed * 0.28;
      shards.forEach((shard, i) => {
        const a = shard.userData.angle + elapsed * 0.4;
        shard.position.x = Math.cos(a) * 2.25;
        shard.position.z = Math.sin(a) * 2.25;
        shard.rotation.x = elapsed * 0.7 + i;
        shard.rotation.y = elapsed * 0.5;
      });

      particles.rotation.y = elapsed * 0.025;
    } else {
      camera.position.copy(targetCamPos);
      camera.lookAt(targetLook);
    }

    renderer.render(scene, camera);

    if (motionEnabled && !document.hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  }

  function start() {
    if (!motionEnabled || document.hidden || rafId) return;
    clock.getDelta();
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Initial draw
  renderFrame();

  window.addEventListener('scroll', () => {
    if (!motionEnabled) {
      renderFrame();
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  return {
    isMotionEnabled: () => motionEnabled,
    setMotionEnabled: (enabled) => {
      motionEnabled = Boolean(enabled);
      if (motionEnabled) {
        start();
      } else {
        stop();
        renderFrame();
      }
    }
  };
}

/* ─── 2. INTERACTIVE 3D SPIRAL SHOWCASE ───────────────────────────────── */
function initSpiralShowcase() {
  const section = document.getElementById('spiral-showcase');
  const stage = document.getElementById('spiral-stage');
  const canvas = document.getElementById('spiral-canvas');
  if (!section || !stage || !canvas) return null;

  const titleEl = document.getElementById('spiral-title');
  const genreEl = document.getElementById('spiral-genre');
  const descEl = document.getElementById('spiral-desc');
  const counterEl = document.getElementById('spiral-counter');
  const prevBtn = document.getElementById('spiral-prev');
  const nextBtn = document.getElementById('spiral-next');
  const inspectBtn = document.getElementById('spiral-inspect');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  const getStageSize = () => ({
    width: Math.max(300, stage.clientWidth),
    height: Math.max(380, stage.clientHeight)
  });

  const initialSize = getStageSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(initialSize.width, initialSize.height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, initialSize.width / initialSize.height, 0.1, 60);
  camera.position.set(0, 0.5, 8.6);
  camera.lookAt(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 1.05);
  const frontSpot = new THREE.DirectionalLight(0xffe49e, 1.85);
  frontSpot.position.set(2.5, 4, 7);
  const cyanBack = new THREE.PointLight(0x00f5c4, 3.0, 20);
  cyanBack.position.set(-4, -1.5, 4);
  scene.add(ambient, frontSpot, cyanBack);

  const spiralGroup = new THREE.Group();
  scene.add(spiralGroup);

  const textureLoader = new THREE.TextureLoader();
  const radius = 4.35;
  const count = SPIRAL_GAMES.length;
  const stepAngle = (Math.PI * 2) / count;
  const caseGeo = new THREE.BoxGeometry(1.18, 1.68, 0.14);

  const caseMeshes = SPIRAL_GAMES.map((game, i) => {
    const angle = i * stepAngle;
    const mesh = new THREE.Mesh(caseGeo, createCoverMaterials(textureLoader, game.image));
    mesh.position.set(
      Math.sin(angle) * radius,
      Math.sin(angle * 2) * 0.42,
      Math.cos(angle) * radius
    );
    mesh.rotation.y = angle;
    mesh.userData = { index: i, angle, baseY: mesh.position.y };
    spiralGroup.add(mesh);
    return mesh;
  });

  // Ground halo ring under the spiral
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.5, radius + 0.5, 72),
    new THREE.MeshBasicMaterial({
      color: 0xffc21a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.12
    })
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = -1.45;
  spiralGroup.add(baseRing);

  let targetRotation = 0;
  let currentRotation = 0;
  let activeIndex = 0;
  let isPausedMotion = reducedMotionQuery.matches;
  let isOffscreen = false;
  let rafId = 0;
  const clock = new THREE.Clock();

  function updateHud(index) {
    const game = SPIRAL_GAMES[index];
    if (!game) return;
    if (titleEl) titleEl.textContent = game.title;
    if (genreEl) genreEl.textContent = game.genre;
    if (descEl) descEl.textContent = game.description;
    if (counterEl) counterEl.textContent = `${String(index + 1).padStart(2, '0')} / ${count}`;
    if (inspectBtn) {
      inspectBtn.dataset.lightboxSrc = game.image;
      inspectBtn.dataset.lightboxTitle = `${game.title} (${game.genre})`;
      inspectBtn.dataset.lightboxCaption = `${game.description} — Full physical case wrap-around artwork.`;
      inspectBtn.dataset.lightboxWidth = '1262';
      inspectBtn.dataset.lightboxHeight = '848';
    }
  }
  updateHud(0);

  function snapToIndex(nextIdx) {
    const normalized = ((nextIdx % count) + count) % count;
    const delta = ((normalized - activeIndex + count + count / 2) % count) - count / 2;
    targetRotation -= delta * stepAngle;
    activeIndex = normalized;
    updateHud(activeIndex);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => snapToIndex(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => snapToIndex(activeIndex + 1));
  }

  // Drag-to-spin & click raycasting
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isDragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragMoved = 0;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragLastX = e.clientX;
    dragMoved = 0;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    dragMoved += Math.abs(e.clientX - dragStartX);
    targetRotation += dx * 0.0065;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released
    }

    if (dragMoved < 8) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(caseMeshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index;
        if (hitIdx === activeIndex && inspectBtn) {
          inspectBtn.click();
        } else {
          snapToIndex(hitIdx);
        }
      }
    }
  });

  function computeClosestIndex(rotY) {
    let bestIdx = 0;
    let bestZ = -Infinity;
    for (let i = 0; i < caseMeshes.length; i += 1) {
      const a = caseMeshes[i].userData.angle + rotY;
      const z = Math.cos(a);
      if (z > bestZ) {
        bestZ = z;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function renderSpiral() {
    const elapsed = clock.getElapsedTime();

    if (!isDragging && !isPausedMotion) {
      targetRotation -= 0.0014;
    }

    currentRotation += (targetRotation - currentRotation) * (isPausedMotion ? 0.25 : 0.08);
    spiralGroup.rotation.y = currentRotation;

    const closest = computeClosestIndex(currentRotation);
    if (closest !== activeIndex) {
      activeIndex = closest;
      updateHud(activeIndex);
    }

    caseMeshes.forEach((mesh, i) => {
      const isActive = i === activeIndex;
      const targetScale = isActive ? 1.15 : 0.94;
      mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      if (!isPausedMotion) {
        mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 1.4 + i * 0.7) * 0.07;
      }
    });

    renderer.render(scene, camera);

    if (!isOffscreen && !document.hidden) {
      rafId = window.requestAnimationFrame(renderSpiral);
    } else {
      rafId = 0;
    }
  }

  function startSpiral() {
    if (isOffscreen || document.hidden || rafId) return;
    clock.getDelta();
    rafId = window.requestAnimationFrame(renderSpiral);
  }

  function stopSpiral() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function resizeSpiral() {
    const { width, height } = getStageSize();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (isOffscreen) return;
    renderer.render(scene, camera);
  }
  window.addEventListener('resize', resizeSpiral);

  // Efficient Background Processing: contentvisibilityautostatechange + IO fallback
  section.addEventListener('contentvisibilityautostatechange', (event) => {
    isOffscreen = event.skipped;
    if (isOffscreen) stopSpiral();
    else startSpiral();
  });

  if (!('contentVisibility' in document.documentElement.style)) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isOffscreen = !entry.isIntersecting;
          if (isOffscreen) stopSpiral();
          else startSpiral();
        });
      },
      { rootMargin: '200px' }
    );
    observer.observe(section);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSpiral();
    else startSpiral();
  });

  startSpiral();

  return {
    setMotionEnabled: (enabled) => {
      isPausedMotion = !enabled;
      if (!isOffscreen) startSpiral();
    }
  };
}

/* ─── BOOTSTRAP & GLOBAL MOTION TOGGLE ────────────────────────────────── */
const bgController = initBackgroundStage();
const spiralController = initSpiralShowcase();

const motionToggleBtn = document.getElementById('scene-motion-toggle');
if (motionToggleBtn && (bgController || spiralController)) {
  let active = bgController ? bgController.isMotionEnabled() : !reducedMotionQuery.matches;
  motionToggleBtn.textContent = active ? 'Pause 3D' : 'Play 3D';

  motionToggleBtn.addEventListener('click', () => {
    active = !active;
    motionToggleBtn.textContent = active ? 'Pause 3D' : 'Play 3D';
    if (bgController) bgController.setMotionEnabled(active);
    if (spiralController) spiralController.setMotionEnabled(active);
  });
}
