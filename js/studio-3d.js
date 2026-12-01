/* ═══════════════════════════════════════════════════════════════════════
   2Devs Game Studio — Interactive 3D Tactile Hardware Stage (AD-1 Toybox)
   Bright daylight studio lighting + sculpted glossy 3D game hardware
   ═══════════════════════════════════════════════════════════════════════ */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function makeCrossGeometry(armLength, armWidth, depth) {
  const shape = new THREE.Shape();
  const h = armLength / 2;
  const w = armWidth / 2;

  shape.moveTo(-w, h);
  shape.lineTo(w, h);
  shape.lineTo(w, w);
  shape.lineTo(h, w);
  shape.lineTo(h, -w);
  shape.lineTo(w, -w);
  shape.lineTo(w, -h);
  shape.lineTo(-w, -h);
  shape.lineTo(-w, -w);
  shape.lineTo(-h, -w);
  shape.lineTo(-h, w);
  shape.lineTo(-w, w);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 4
  });
  geo.center();
  return geo;
}

function buildStylizedController() {
  const group = new THREE.Group();

  const cobaltMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b4dff,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });

  const darkMat = new THREE.MeshPhysicalMaterial({
    color: 0x16171c,
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25
  });

  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xff3b30,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xffc815,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x00c28b,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  // Rounded controller body silhouette
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-1.1, 0.72);
  bodyShape.lineTo(1.1, 0.72);
  bodyShape.quadraticCurveTo(1.62, 0.72, 1.72, 0.1);
  bodyShape.quadraticCurveTo(1.82, -0.78, 1.38, -1.06);
  bodyShape.quadraticCurveTo(0.96, -1.24, 0.68, -0.58);
  bodyShape.lineTo(-0.68, -0.58);
  bodyShape.quadraticCurveTo(-0.96, -1.24, -1.38, -1.06);
  bodyShape.quadraticCurveTo(-1.82, -0.78, -1.72, 0.1);
  bodyShape.quadraticCurveTo(-1.62, 0.72, -1.1, 0.72);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 6
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, cobaltMat);
  group.add(bodyMesh);

  // Twin dark analog thumbsticks
  const stickBaseGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.16, 28);
  const stickCapGeo = new THREE.CylinderGeometry(0.26, 0.22, 0.1, 28);
  stickBaseGeo.rotateX(Math.PI / 2);
  stickCapGeo.rotateX(Math.PI / 2);

  [
    [-0.95, 0.22],
    [0.52, -0.24]
  ].forEach(([x, y]) => {
    const base = new THREE.Mesh(stickBaseGeo, darkMat);
    base.position.set(x, y, 0.38);
    const cap = new THREE.Mesh(stickCapGeo, darkMat);
    cap.position.set(x, y, 0.47);
    group.add(base, cap);
  });

  // Cross D-pad (left lower)
  const dpad = new THREE.Mesh(makeCrossGeometry(0.52, 0.18, 0.1), darkMat);
  dpad.position.set(-0.52, -0.22, 0.38);
  group.add(dpad);

  // 4 Primary Action Buttons (right upper)
  const btnGeo = new THREE.CylinderGeometry(0.125, 0.13, 0.1, 24);
  btnGeo.rotateX(Math.PI / 2);
  const buttons = [
    { pos: [0.95, 0.42, 0.38], mat: yellowMat },
    { pos: [1.19, 0.18, 0.38], mat: redMat },
    { pos: [0.95, -0.06, 0.38], mat: mintMat },
    { pos: [0.71, 0.18, 0.38], mat: darkMat }
  ];
  buttons.forEach((b) => {
    const m = new THREE.Mesh(btnGeo, b.mat);
    m.position.set(...b.pos);
    group.add(m);
  });

  // Two small center menu buttons
  const pillGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.08, 16);
  pillGeo.rotateX(Math.PI / 2);
  [-0.18, 0.18].forEach((x) => {
    const p = new THREE.Mesh(pillGeo, darkMat);
    p.position.set(x, 0.16, 0.37);
    group.add(p);
  });

  return group;
}

function buildArcadeJoystick() {
  const group = new THREE.Group();

  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xff3b30,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const darkMat = new THREE.MeshPhysicalMaterial({
    color: 0x16171c,
    roughness: 0.35,
    clearcoat: 0.5
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf0eee9,
    metalness: 0.85,
    roughness: 0.18
  });

  // Sculpted chunky circular arcade base
  const baseGeo = new THREE.CylinderGeometry(0.95, 1.08, 0.42, 48);
  const base = new THREE.Mesh(baseGeo, redMat);
  group.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.1, 32), darkMat);
  collar.position.y = 0.24;
  group.add(collar);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.68, 20), chromeMat);
  shaft.position.y = 0.56;
  group.add(shaft);

  const ballTop = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 32), redMat);
  ballTop.position.y = 0.96;
  group.add(ballTop);

  return group;
}

function buildDpadMedallion() {
  const group = new THREE.Group();

  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xffc815,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6ad00,
    roughness: 0.28,
    clearcoat: 0.8
  });

  const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.32, 48), yellowMat);
  puck.rotation.x = Math.PI / 2;
  group.add(puck);

  const cross = new THREE.Mesh(makeCrossGeometry(1.12, 0.36, 0.14), rimMat);
  cross.position.z = 0.18;
  group.add(cross);

  return group;
}

function initToyboxStage() {
  const container = document.querySelector('.hero-3d-cell');
  const canvas = document.getElementById('hero-3d-canvas');
  if (!container || !canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return;
  }

  const getSize = () => ({
    width: Math.max(280, container.clientWidth),
    height: Math.max(340, container.clientHeight)
  });

  const size = getSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(size.width, size.height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, size.width / size.height, 0.1, 40);
  camera.position.set(0, 0.35, 8.2);
  camera.lookAt(0, 0, 0);

  // Daylight Studio Lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xe8e0d0, 1.35);
  const keyLight = new THREE.DirectionalLight(0xfff7e6, 2.15);
  keyLight.position.set(4.5, 6.5, 6.5);
  const rimLight = new THREE.DirectionalLight(0xdbe6ff, 1.1);
  rimLight.position.set(-5.0, 2.0, 3.0);
  const underFill = new THREE.DirectionalLight(0xfff2cc, 0.65);
  underFill.position.set(0, -4, 4);
  scene.add(hemi, keyLight, rimLight, underFill);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const controller = buildStylizedController();
  controller.position.set(-0.25, 0.85, 0.1);
  controller.rotation.set(0.24, 0.22, 0.14);
  controller.scale.setScalar(0.95);
  controller.userData = { baseY: 0.85, baseRotX: 0.24, baseRotY: 0.22 };

  const joystick = buildArcadeJoystick();
  joystick.position.set(-0.95, -1.15, 0.55);
  joystick.rotation.set(0.45, -0.25, 0.1);
  joystick.scale.setScalar(0.88);
  joystick.userData = { baseY: -1.15, baseRotX: 0.45, baseRotY: -0.25 };

  const dpadMedallion = buildDpadMedallion();
  dpadMedallion.position.set(1.35, -0.78, 0.35);
  dpadMedallion.rotation.set(-0.22, -0.45, -0.18);
  dpadMedallion.scale.setScalar(0.92);
  dpadMedallion.userData = { baseY: -0.78, baseRotX: -0.22, baseRotY: -0.45 };

  const accentSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 36, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0xff3b30,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06
    })
  );
  accentSphere.position.set(1.72, 1.32, -0.25);
  accentSphere.userData = { baseY: 1.32 };

  stageGroup.add(controller, joystick, dpadMedallion, accentSphere);

  let motionEnabled = !reducedMotionQuery.matches;
  let isOffscreen = false;
  let rafId = 0;
  let targetRotY = 0;
  let targetRotX = 0;
  let currentRotY = 0;
  let currentRotX = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  const clock = new THREE.Clock();

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (isDragging) {
      targetRotY += (e.clientX - lastX) * 0.008;
      targetRotX += (e.clientY - lastY) * 0.006;
      targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX));
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (motionEnabled) {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 0.25;
      targetRotX = ny * 0.16;
    }
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already ended
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function renderFrame() {
    const t = clock.getElapsedTime();

    currentRotY += (targetRotY - currentRotY) * 0.08;
    currentRotX += (targetRotX - currentRotX) * 0.08;
    stageGroup.rotation.y = currentRotY;
    stageGroup.rotation.x = currentRotX;

    if (motionEnabled) {
      controller.position.y = controller.userData.baseY + Math.sin(t * 1.1) * 0.12;
      controller.rotation.y = controller.userData.baseRotY + Math.sin(t * 0.65) * 0.12;

      joystick.position.y = joystick.userData.baseY + Math.sin(t * 1.25 + 1.5) * 0.11;
      joystick.rotation.z = 0.1 + Math.sin(t * 0.8) * 0.07;

      dpadMedallion.position.y = dpadMedallion.userData.baseY + Math.sin(t * 1.0 + 3.0) * 0.12;
      dpadMedallion.rotation.y = dpadMedallion.userData.baseRotY + Math.sin(t * 0.55) * 0.14;

      accentSphere.position.y = accentSphere.userData.baseY + Math.sin(t * 1.35 + 2.2) * 0.1;
    }

    renderer.render(scene, camera);

    if ((motionEnabled || isDragging) && !isOffscreen && !document.hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  }

  function start() {
    if (isOffscreen || document.hidden || rafId) return;
    if (!motionEnabled && !isDragging) {
      renderer.render(scene, camera);
      return;
    }
    clock.getDelta();
    rafId = window.requestAnimationFrame(renderFrame);
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function onResize() {
    const s = getSize();
    camera.aspect = s.width / s.height;
    camera.updateProjectionMatrix();
    renderer.setSize(s.width, s.height, false);
    if (!isOffscreen) renderer.render(scene, camera);
  }
  window.addEventListener('resize', onResize);

  // Efficient Background Processing: contentvisibilityautostatechange + IO fallback
  container.addEventListener('contentvisibilityautostatechange', (event) => {
    isOffscreen = event.skipped;
    if (isOffscreen) stop();
    else start();
  });

  if (!('contentVisibility' in document.documentElement.style)) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isOffscreen = !entry.isIntersecting;
          if (isOffscreen) stop();
          else start();
        });
      },
      { rootMargin: '200px' }
    );
    observer.observe(container);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  const toggleBtn = document.getElementById('scene-motion-toggle');
  if (toggleBtn) {
    toggleBtn.textContent = motionEnabled ? 'Pause 3D' : 'Play 3D';
    toggleBtn.addEventListener('click', () => {
      motionEnabled = !motionEnabled;
      toggleBtn.textContent = motionEnabled ? 'Pause 3D' : 'Play 3D';
      if (motionEnabled) start();
      else {
        stop();
        renderer.render(scene, camera);
      }
    });
  }

  renderFrame();
}

initToyboxStage();
