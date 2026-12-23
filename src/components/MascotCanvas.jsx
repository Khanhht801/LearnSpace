import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMascotModel, disposeMascot } from './mascotModel.js';

export default function MascotCanvas({ renderRef, isWaving, isJumping, isPetted, isHappy, isBlinking, particleBurstId, onWaveEnd, onJumpEnd, onPetEnd }) {
  const hostRef = useRef(null);
  const motion = useRef({ wave: -Infinity, jump: -Infinity, pet: -Infinity, burst: -Infinity });
  const state = useRef({});
  const [unavailable, setUnavailable] = useState(false);
  const [artworkReady, setArtworkReady] = useState(false);
  useEffect(() => { state.current = { isHappy, isBlinking, onWaveEnd, onJumpEnd, onPetEnd }; });
  useEffect(() => { if (isWaving) motion.current.wave = performance.now(); }, [isWaving]);
  useEffect(() => { if (isJumping) motion.current.jump = performance.now(); }, [isJumping]);
  useEffect(() => { if (isPetted) motion.current.pet = performance.now(); }, [isPetted]);
  useEffect(() => { if (particleBurstId) motion.current.burst = performance.now(); }, [particleBurstId]);

  useEffect(() => {
    const host = hostRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      let cancelled = false;
      queueMicrotask(() => { if (!cancelled) setUnavailable(true); });
      return () => { cancelled = true; };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.domElement.setAttribute('aria-label', 'Chú gà vàng 3D với mào ba múi, chân ba ngón, khăn đỏ chữ L và ba lô');
    renderer.domElement.setAttribute('role', 'img');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const createEnvironment = () => {
      const environmentScene = new RoomEnvironment();
      const environmentGenerator = new THREE.PMREMGenerator(renderer);
      const result = environmentGenerator.fromScene(environmentScene, 0.04);
      environmentScene.dispose();
      environmentGenerator.dispose();
      return result;
    };
    let environment = createEnvironment();
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.22;
    let disposed = false;
    let portraitDisposed = false;
    let model;
    const portrait = new THREE.TextureLoader().load('/mascot.png', () => {
      if (disposed) { disposePortrait(); return; }
      model.enablePortrait();
      setArtworkReady(true);
    }, undefined, () => { if (!disposed) setUnavailable(true); });
    const disposePortrait = () => {
      if (!portraitDisposed) { portrait.dispose(); portraitDisposed = true; }
    };
    portrait.colorSpace = THREE.SRGBColorSpace;
    portrait.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    model = createMascotModel({ portrait });
    scene.add(model.root);
    scene.add(new THREE.HemisphereLight('#fff8eb', '#c89b6c', 1.2));
    const key = new THREE.DirectionalLight('#fff6e6', 3);
    key.position.set(-3, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 6, bottom: -3, near: 0.1, far: 20 });
    key.shadow.normalBias = 0.035;
    key.shadow.bias = -0.0002;
    key.shadow.radius = 3;
    scene.add(key);
    const rim = new THREE.DirectionalLight('#fff9f3', 1.8);
    rim.position.set(3, 5, -4);
    scene.add(rim);
    const fill = new THREE.DirectionalLight('#ffffff', 0.7);
    fill.position.set(3, 2, 5);
    scene.add(fill);

    const platform = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.61, 0.13, 80), new THREE.MeshStandardMaterial({ color: '#e8a59b', roughness: 0.65 }));
    platform.position.y = -0.085;
    platform.rotation.x = 0.14;
    platform.receiveShadow = true;
    scene.add(platform);
    const particles = new THREE.Group();
    for (let index = 0; index < 10; index++) {
      const particle = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), new THREE.MeshStandardMaterial({ color: index % 2 ? '#ff5348' : '#ffcb32', roughness: 0.35 }));
      particles.add(particle);
    }
    model.root.add(particles);
    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 40);
    camera.position.set(0, 2.2, 10);
    camera.lookAt(0, 2.2, 0);
    let aspect = 1;
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      aspect = Math.max(width, 1) / Math.max(height, 1);
      renderer.setSize(Math.max(width, 1), Math.max(height, 1));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let contextLost = false;
    const handleContextLost = (event) => {
      event.preventDefault();
      contextLost = true;
      setUnavailable(true);
    };
    const handleContextRestored = () => {
      environment.dispose();
      environment = createEnvironment();
      scene.environment = environment.texture;
      contextLost = false;
      setUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
    const bounds = new THREE.Box3();
    const degrees = Math.PI / 180;
    const render = (physics, now) => {
      if (document.hidden || contextLost) return;
      const { wave, jump, pet, burst } = motion.current;
      const waveTime = (now - wave) / 1000;
      const jumpTime = (now - jump) / 1000;
      const petTime = (now - pet) / 1000;
      model.root.rotation.set(-physics.rx * degrees, physics.ry * degrees, 0, 'XYZ');
      // Rotate about the character's centre, rather than orbiting its feet.
      model.root.position.set(0, 2.1, 0);
      model.root.position.add(new THREE.Vector3(0, -2.1, 0).applyEuler(model.root.rotation));
      const jumpAmount = jumpTime < 0.82 ? Math.max(0, Math.sin((jumpTime / 0.82) * Math.PI)) : 0;
      model.character.position.y = jumpAmount * 0.55;
      model.character.scale.set(1, 1, 1);
      model.character.rotation.z = petTime < 0.56 ? Math.sin(petTime * 28) * 0.045 : 0;
      model.head.rotation.set(-physics.headRx * degrees, physics.headRy * degrees, 0);
      model.leftWing.rotation.z = waveTime < 1.6 ? Math.sin(waveTime * Math.PI * 5) * -0.28 : 0;
      model.rightWing.rotation.z = waveTime < 1.6 ? Math.sin(waveTime * Math.PI * 5) * 0.15 : 0;
      for (const eye of model.eyes) eye.scale.y = state.current.isBlinking ? 0.08 : state.current.isHappy ? 0.82 : 1;
      for (const pupil of model.pupils) pupil.position.set(physics.eyeX * 0.008, -physics.eyeY * 0.008, 0);
      if (waveTime >= 1.6 && Number.isFinite(wave)) { motion.current.wave = -Infinity; state.current.onWaveEnd(false); }
      if (jumpTime >= 0.82 && Number.isFinite(jump)) { motion.current.jump = -Infinity; state.current.onJumpEnd(false); }
      if (petTime >= 0.56 && Number.isFinite(pet)) { motion.current.pet = -Infinity; state.current.onPetEnd(false); }
      const burstTime = (now - burst) / 1000;
      particles.visible = burstTime < 1.05 && !reducedMotion.matches;
      if (particles.visible) particles.children.forEach((particle, index) => {
        const angle = index * Math.PI * 2 / 10;
        particle.position.set(Math.cos(angle) * (0.6 + burstTime), 2.4 + Math.sin(angle) * (0.5 + burstTime) + burstTime * 0.7, 1);
        particle.scale.setScalar(Math.max(0, 1 - burstTime / 1.05));
        particle.rotation.set(burstTime * 3, index, burstTime * 2);
      });
      // Fit the actual rotated silhouette even at maximum zoom, on narrow
      // phones, during a jump and when tilted. Zoom never slices the crown.
      model.root.updateWorldMatrix(true, true);
      bounds.setFromObject(model.character);
      bounds.expandByObject(platform);
      const halfHeight = Math.max(2.7 / physics.zoom, (bounds.max.y - 2.2) + 0.16, (2.2 - bounds.min.y) + 0.16, Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)) / aspect + 0.16);
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    renderRef.current = render;
    return () => {
      disposed = true;
      if (renderRef.current === render) renderRef.current = null;
      observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposeMascot(scene);
      disposePortrait();
      environment.dispose();
      key.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [renderRef]);

  return <div className="m3d-canvas-host" ref={hostRef}>
    {(unavailable || !artworkReady) && <div className="m3d-render-fallback" role="status"><img src="/mascot.png" alt="Linh vật gà LearnSpace" /><p>{unavailable ? 'Thiết bị chưa hiển thị được 3D. Bạn vẫn có thể xem thiết kế gốc.' : 'Đang dựng mô hình từ ảnh mẫu…'}</p></div>}
  </div>;
}
