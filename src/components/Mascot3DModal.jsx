import { useEffect, useRef, useState } from 'react';
import { Box, Eye, Hand, RotateCw, Sparkles, X } from 'lucide-react';
import './mascot-3d-modal.css';

// Seamless 360° billboard puff clusters: zero slice stepping at any angle (including 90° side profile)
const COMB_PUFFS = [
  // Front-left lobe
  { x: -36, y: 18, z: 4, w: 34, h: 30 },
  { x: -24, y: 12, z: 8, w: 42, h: 36 },
  // Center tallest lobe
  { x: -14, y: 6, z: 6, w: 44, h: 40 },
  { x: -6, y: -4, z: 4, w: 54, h: 48 },
  // Back-right lobe
  { x: 18, y: 6, z: -6, w: 38, h: 42 },
  { x: 22, y: 16, z: -10, w: 30, h: 34 },
];

const LEFT_WING_PUFFS = [
  { x: -4, y: -4, z: 0, w: 34, h: 32 },
  { x: -20, y: -18, z: 4, w: 34, h: 30 },
  { x: -34, y: -38, z: 6, w: 26, h: 24 },
  { x: -42, y: -24, z: 6, w: 26, h: 24 },
  { x: -38, y: -10, z: 4, w: 24, h: 22 },
];

const RIGHT_WING_PUFFS = [
  { x: 4, y: -2, z: 0, w: 34, h: 32 },
  { x: 22, y: -6, z: 4, w: 34, h: 30 },
  { x: 38, y: -18, z: 6, w: 25, h: 23 },
  { x: 44, y: -5, z: 6, w: 26, h: 23 },
  { x: 38, y: 8, z: 4, w: 24, h: 22 },
];

const FOOT_PUFFS = [
  { x: 0, y: -6, z: 2, w: 22, h: 24 },
  { x: 0, y: 8, z: 6, w: 26, h: 22 },
  { x: -14, y: 12, z: 16, w: 20, h: 19 },
  { x: 0, y: 12, z: 22, w: 22, h: 20 },
  { x: 14, y: 12, z: 16, w: 20, h: 19 },
];

const SCARF_RING_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const QUICK_VIEWS = [
  { id: 'front', label: 'Chính diện', rotX: -6, rotY: 0 },
  { id: 'hero', label: 'Góc 3/4', rotX: -8, rotY: -22 },
  { id: 'side', label: 'Góc ngang 90°', rotX: -6, rotY: 90 },
  { id: 'back', label: 'Mặt sau & Ba lô', rotX: -6, rotY: 180 },
  { id: 'top', label: 'Góc trên', rotX: -28, rotY: -16 },
];

const PALETTE_SWATCHES = [
  { name: 'Mào đỏ', hex: '#F51D18' },
  { name: 'Lông vàng sáng', hex: '#FCE785' },
  { name: 'Thân vàng đậm', hex: '#FDCA2E' },
  { name: 'Bụng kem', hex: '#FAE2C6' },
  { name: 'Má hồng', hex: '#FD998C' },
  { name: 'Mỏ & chân cam', hex: '#FDBA07' },
  { name: 'Khăn đỏ L', hex: '#EC0F16' },
  { name: 'Ba lô đỏ', hex: '#E62012' },
];

const GREETINGS = [
  'Chào bạn! Cùng khám phá LearnSpace nhé!',
  'Xoay mình 360° kể cả góc ngang 90° cũng mượt lắm đó!',
  'Hôm nay bạn muốn học chủ đề nào nào?',
  'Cảm ơn đã vuốt ve mình, học cùng nhau vui lắm!',
];

const PARTICLE_PRESETS = [
  { char: '✦', px: '-68px', py: '-64px', pz: '56px', pr: '-24deg', heart: false },
  { char: '♥', px: '62px', py: '-74px', pz: '64px', pr: '18deg', heart: true },
  { char: '★', px: '-12px', py: '-92px', pz: '72px', pr: '28deg', heart: false },
  { char: '✦', px: '74px', py: '-30px', pz: '48px', pr: '-16deg', heart: false },
  { char: '♥', px: '-58px', py: '-22px', pz: '52px', pr: '22deg', heart: true },
];

function shortestAngleDelta(from, to) {
  let diff = ((to - from + 180) % 360 + 360) % 360 - 180;
  if (diff < -180) diff += 360;
  return diff;
}

export default function Mascot3DModal({ open, onClose }) {
  const [zoomUI, setZoomUI] = useState(1);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [isPetted, setIsPetted] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [showRef, setShowRef] = useState(true);
  const [activeView, setActiveView] = useState('hero');
  const [speech, setSpeech] = useState('');
  const [particleBurstId, setParticleBurstId] = useState(0);

  const viewportRef = useRef(null);
  const anglePillRef = useRef(null);
  const closeButtonRef = useRef(null);
  const greetingIndexRef = useRef(0);
  const speechTimerRef = useRef(null);
  const happyTimerRef = useRef(null);
  const autoRotateRef = useRef(false);

  const physRef = useRef({
    rx: -8,
    ry: -22,
    targetRx: null,
    targetRy: null,
    velX: 0,
    velY: 0,
    zoom: 1,
    targetZoom: 1,
    headRx: 0,
    headRy: 0,
    targetHeadRx: 0,
    targetHeadRy: 0,
    eyeX: 0,
    eyeY: 0,
    targetEyeX: 0,
    targetEyeY: 0,
    dragging: false,
    moved: false,
    lastClientX: 0,
    lastClientY: 0,
  });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    let blinkTimer = 0;
    let closeTimer = 0;
    let doubleTimer = 0;

    const scheduleBlink = () => {
      const delay = 2400 + Math.random() * 2800;
      blinkTimer = window.setTimeout(() => {
        setIsBlinking(true);
        closeTimer = window.setTimeout(() => {
          setIsBlinking(false);
          if (Math.random() < 0.25) {
            doubleTimer = window.setTimeout(() => {
              setIsBlinking(true);
              closeTimer = window.setTimeout(() => {
                setIsBlinking(false);
                scheduleBlink();
              }, 110);
            }, 130);
          } else {
            scheduleBlink();
          }
        }, 125);
      }, delay);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(doubleTimer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = physRef.current;

      if (!p.dragging) {
        if (autoRotateRef.current) {
          p.ry += dt * 36;
          p.rx += (-8 - p.rx) * Math.min(1, dt * 4);
          p.velX = 0;
          p.velY = 0;
        } else if (p.targetRx !== null && p.targetRy !== null) {
          const dY = shortestAngleDelta(p.ry, p.targetRy);
          const dX = p.targetRx - p.rx;
          const ease = Math.min(1, dt * 9);
          p.ry += dY * ease;
          p.rx += dX * ease;
          if (Math.abs(dY) < 0.08 && Math.abs(dX) < 0.08) {
            p.ry = p.targetRy;
            p.rx = p.targetRx;
            p.targetRx = null;
            p.targetRy = null;
          }
        } else {
          p.ry += p.velY * dt * 60;
          p.rx = Math.max(-42, Math.min(34, p.rx + p.velX * dt * 60));
          const damping = Math.pow(0.91, dt * 60);
          p.velY *= damping;
          p.velX *= damping;
          if (Math.abs(p.velY) < 0.01) p.velY = 0;
          if (Math.abs(p.velX) < 0.01) p.velX = 0;
        }
      }

      const trackEase = Math.min(1, dt * 10);
      p.zoom += (p.targetZoom - p.zoom) * Math.min(1, dt * 12);
      p.headRx += (p.targetHeadRx - p.headRx) * trackEase;
      p.headRy += (p.targetHeadRy - p.headRy) * trackEase;
      p.eyeX += (p.targetEyeX - p.eyeX) * Math.min(1, dt * 14);
      p.eyeY += (p.targetEyeY - p.eyeY) * Math.min(1, dt * 14);

      const yawRad = (p.ry * Math.PI) / 180;
      const pitchRad = (p.rx * Math.PI) / 180;
      const lightX = Math.round(44 - Math.sin(yawRad) * 18);
      const lightY = Math.round(26 + Math.sin(pitchRad) * 14);

      const vp = viewportRef.current;
      if (vp) {
        vp.style.setProperty('--rx', `${p.rx.toFixed(2)}deg`);
        vp.style.setProperty('--ry', `${p.ry.toFixed(2)}deg`);
        vp.style.setProperty('--zoom', p.zoom.toFixed(3));
        vp.style.setProperty('--light-x', `${lightX}%`);
        vp.style.setProperty('--light-y', `${lightY}%`);
        vp.style.setProperty('--head-rx', `${p.headRx.toFixed(2)}deg`);
        vp.style.setProperty('--head-ry', `${p.headRy.toFixed(2)}deg`);
        vp.style.setProperty('--eye-x', `${p.eyeX.toFixed(2)}px`);
        vp.style.setProperty('--eye-y', `${p.eyeY.toFixed(2)}px`);
      }

      if (anglePillRef.current) {
        const yaw = ((Math.round(p.ry) % 360) + 360) % 360;
        anglePillRef.current.textContent = `Y ${yaw}° · X ${Math.round(p.rx)}°`;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

  useEffect(() => () => {
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
  }, []);

  if (!open) return null;

  const triggerHappy = (duration = 1900) => {
    setIsHappy(true);
    if (happyTimerRef.current) window.clearTimeout(happyTimerRef.current);
    happyTimerRef.current = window.setTimeout(() => setIsHappy(false), duration);
  };

  const triggerParticles = () => {
    setParticleBurstId((prev) => prev + 1);
  };

  const triggerWave = () => {
    setIsWaving(false);
    window.requestAnimationFrame(() => setIsWaving(true));
  };

  const triggerJump = () => {
    setIsJumping(false);
    window.requestAnimationFrame(() => setIsJumping(true));
    triggerHappy(1500);
    triggerParticles();
  };

  const triggerGreeting = (withPet = false) => {
    const nextText = GREETINGS[greetingIndexRef.current % GREETINGS.length];
    greetingIndexRef.current += 1;
    setSpeech(nextText);
    triggerWave();
    triggerHappy(2200);
    triggerParticles();
    if (withPet) {
      setIsPetted(false);
      window.requestAnimationFrame(() => setIsPetted(true));
    }
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => setSpeech(''), 3400);
  };

  const applyView = (view) => {
    setAutoRotate(false);
    setActiveView(view.id);
    const p = physRef.current;
    p.velX = 0;
    p.velY = 0;
    p.targetRx = view.rotX;
    p.targetRy = view.rotY;
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setAutoRotate(false);
    setIsDragging(true);
    setActiveView('');
    const p = physRef.current;
    p.dragging = true;
    p.moved = false;
    p.targetRx = null;
    p.targetRy = null;
    p.velX = 0;
    p.velY = 0;
    p.lastClientX = event.clientX;
    p.lastClientY = event.clientY;
  };

  const handlePointerMove = (event) => {
    const p = physRef.current;

    if (p.dragging) {
      const dx = event.clientX - p.lastClientX;
      const dy = event.clientY - p.lastClientY;
      p.lastClientX = event.clientX;
      p.lastClientY = event.clientY;
      if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) {
        p.moved = true;
      }
      const dRy = dx * 0.58;
      const dRx = -dy * 0.42;
      p.ry += dRy;
      p.rx = Math.max(-42, Math.min(34, p.rx + dRx));
      p.velY = dRy * 0.65;
      p.velX = dRx * 0.55;
      return;
    }

    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    p.targetHeadRy = Math.max(-11, Math.min(11, nx * 11));
    p.targetHeadRx = Math.max(-7, Math.min(7, -ny * 7));
    p.targetEyeX = Math.max(-3.6, Math.min(3.6, nx * 3.6));
    p.targetEyeY = Math.max(-2.6, Math.min(2.6, ny * 2.6));
  };

  const handlePointerUp = () => {
    const p = physRef.current;
    if (!p.dragging) return;
    const wasTap = !p.moved;
    p.dragging = false;
    setIsDragging(false);
    if (wasTap) {
      triggerGreeting(true);
    }
  };

  const handlePointerLeave = () => {
    const p = physRef.current;
    p.targetHeadRx = 0;
    p.targetHeadRy = 0;
    p.targetEyeX = 0;
    p.targetEyeY = 0;
  };

  const handleWheel = (event) => {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.08 : 0.08;
    const next = Math.max(0.75, Math.min(1.45, Math.round((physRef.current.targetZoom + delta) * 100) / 100));
    physRef.current.targetZoom = next;
    setZoomUI(next);
  };

  const handleZoomSlider = (event) => {
    const val = Number(event.target.value);
    physRef.current.targetZoom = val;
    setZoomUI(val);
  };

  return (
    <div
      className="m3d-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="m3d-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mascot-3d-title"
      >
        <header className="m3d-header">
          <div className="m3d-title-wrap">
            <span className="m3d-badge"><Box size={14} aria-hidden="true" /> CSS 3D</span>
            <h2 id="mascot-3d-title">Linh vật gà LearnSpace — Mô hình 3D tương tác</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="m3d-close"
            aria-label="Đóng mô hình 3D"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="m3d-body">
          {/* Interactive 3D Viewport */}
          <div className="m3d-stage-col">
            <div className="m3d-stage-toolbar">
              <span className="m3d-hint-pill">Kéo mượt có quán tính · Chạm vào gà để vuốt ve</span>
              <span ref={anglePillRef} className="m3d-angle-pill" aria-live="off">
                Y 338° · X -8°
              </span>
            </div>

            {speech && (
              <div className="m3d-speech" role="status">
                {speech}
              </div>
            )}

            {showRef && (
              <div className="m3d-ref-card" aria-hidden="true">
                <img src="/mascot.png" alt="" width="128" height="128" />
                <span>Thiết kế gốc</span>
              </div>
            )}

            <div
              ref={viewportRef}
              className={`m3d-viewport${isDragging ? ' is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerLeave}
              onWheel={handleWheel}
              aria-label="Khung tương tác 3D chú gà LearnSpace, kéo để xoay"
            >
              <div className="m3d-studio-ring" aria-hidden="true" />

              <div className="m3d-world">
                {/* 3D Pedestal Platform + Dynamic Contact Shadow */}
                <div className="m3d-platform-wrap" aria-hidden="true">
                  <div className="m3d-platform-shadow" />
                  <div className="m3d-platform-disc layer-5" />
                  <div className="m3d-platform-disc layer-4" />
                  <div className="m3d-platform-disc layer-3" />
                  <div className="m3d-platform-disc layer-2" />
                  <div className="m3d-platform-disc layer-1" />
                  <div className="m3d-platform-disc" />
                  <div className={`m3d-contact-shadow${isJumping ? ' is-jumping' : ''}`} />
                </div>

                {/* Animated Chicken Rig */}
                <div
                  className={`m3d-mascot-rig${isJumping ? ' is-jumping' : ''}${isPetted ? ' is-petted' : ''}`}
                  onAnimationEnd={(event) => {
                    if (event.animationName === 'm3d-jump-celebrate') setIsJumping(false);
                    if (event.animationName === 'm3d-pet-giggle') setIsPetted(false);
                  }}
                >
                  {/* 3D Celebration Particles */}
                  {particleBurstId > 0 && (
                    <div key={particleBurstId} className="m3d-particles" aria-hidden="true">
                      {PARTICLE_PRESETS.map((pt, idx) => (
                        <span
                          key={idx}
                          className={`m3d-particle${pt.heart ? ' is-heart' : ''}`}
                          style={{
                            '--px': pt.px,
                            '--py': pt.py,
                            '--pz': pt.pz,
                            '--pr': pt.pr,
                            animationDelay: `${idx * 45}ms`,
                          }}
                        >
                          {pt.char}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 3 Floating Energy Sparks */}
                  <div className="m3d-sparks" aria-hidden="true">
                    <span className="m3d-spark-ray r1" />
                    <span className="m3d-spark-ray r2" />
                    <span className="m3d-spark-ray r3" />
                  </div>

                  {/* Waving Motion Arcs */}
                  <div className="m3d-wave-arcs" aria-hidden="true">
                    <span />
                    <span />
                  </div>

                  {/* Watertight Sculpted 3D Red Backpack */}
                  <div className="m3d-backpack" aria-hidden="true">
                    <div className="m3d-bp-handle" />
                    <div className="m3d-bp-face m3d-bp-front" />
                    <div className="m3d-bp-mid" />
                    <div className="m3d-bp-face m3d-bp-back" />
                    <div className="m3d-bp-face m3d-bp-left" />
                    <div className="m3d-bp-face m3d-bp-right" />
                    <div className="m3d-bp-face m3d-bp-top" />
                    <div className="m3d-bp-face m3d-bp-bottom" />
                    <div className="m3d-bp-flap" />
                    <div className="m3d-bp-keeper" />
                    <div className="m3d-bp-buckle" />
                  </div>

                  {/* Seamless 360° Billboard Lower Body */}
                  <div className="m3d-body-group" aria-hidden="true">
                    <div className="m3d-body-sphere" />
                    <div className="m3d-belly" />
                  </div>

                  {/* Curved 12-Segment Red Scarf + 3D "L" Badge + Swaying Back Knot */}
                  <div className="m3d-scarf-group" aria-hidden="true">
                    {SCARF_RING_ANGLES.map((deg) => (
                      <div
                        key={`ring-${deg}`}
                        className="m3d-scarf-ring-seg"
                        style={{ transform: `rotateY(${deg}deg) translateZ(54px)` }}
                      />
                    ))}
                    <div className="m3d-scarf-bib depth-back" />
                    <div className="m3d-scarf-bib" />
                    <div className="m3d-badge-l">
                      <span className="m3d-badge-l-layer depth" />
                      <span className="m3d-badge-l-layer mid" />
                      <span className="m3d-badge-l-layer front" />
                    </div>
                    <div className="m3d-scarf-knot">
                      <span className="m3d-knot-tail left" />
                      <span className="m3d-knot-tail right" />
                      <span className="m3d-knot-center" />
                    </div>
                  </div>

                  {/* Plump 3D Billboard Wings (Left & Right) */}
                  <div
                    className={`m3d-wing-pivot left${isWaving ? ' is-waving' : ''}`}
                    aria-hidden="true"
                    onAnimationEnd={() => setIsWaving(false)}
                  >
                    {LEFT_WING_PUFFS.map((pf, idx) => (
                      <div
                        key={`lw-${idx}`}
                        className="m3d-wing-puff-anchor"
                        style={{ transform: `translate3d(${pf.x}px, ${pf.y}px, ${pf.z}px)` }}
                      >
                        <span
                          className="m3d-wing-puff"
                          style={{
                            width: `${pf.w}px`,
                            height: `${pf.h}px`,
                            marginLeft: `${-pf.w / 2}px`,
                            marginTop: `${-pf.h / 2}px`,
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className={`m3d-wing-pivot right${isWaving ? ' is-waving' : ''}`} aria-hidden="true">
                    {RIGHT_WING_PUFFS.map((pf, idx) => (
                      <div
                        key={`rw-${idx}`}
                        className="m3d-wing-puff-anchor"
                        style={{ transform: `translate3d(${pf.x}px, ${pf.y}px, ${pf.z}px)` }}
                      >
                        <span
                          className="m3d-wing-puff"
                          style={{
                            width: `${pf.w}px`,
                            height: `${pf.h}px`,
                            marginLeft: `${-pf.w / 2}px`,
                            marginTop: `${-pf.h / 2}px`,
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Seamless 360° Billboard Head + 3-Lobed Comb + Living Face */}
                  <div className="m3d-head-group" aria-hidden="true">
                    <div className="m3d-head-sphere" />

                    {/* 3-Lobed Red Comb built from seamless 3D billboard puffs */}
                    <div className="m3d-comb">
                      {COMB_PUFFS.map((pf, idx) => (
                        <div
                          key={`comb-${idx}`}
                          className="m3d-comb-puff-anchor"
                          style={{ transform: `translate3d(${pf.x}px, ${pf.y}px, ${pf.z}px)` }}
                        >
                          <span
                            className="m3d-comb-puff"
                            style={{
                              width: `${pf.w}px`,
                              height: `${pf.h}px`,
                              marginLeft: `${-pf.w / 2}px`,
                              marginTop: `${-pf.h / 2}px`,
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Living Facial Features */}
                    <div className={`m3d-face${isHappy ? ' is-happy' : ''}`}>
                      <span className="m3d-brow left" />
                      <span className="m3d-brow right" />

                      <div className={`m3d-eye left${isBlinking ? ' is-blinking' : ''}`}>
                        <div className="m3d-pupil">
                          <span className="m3d-catchlight-lg" />
                          <span className="m3d-catchlight-sm" />
                        </div>
                      </div>
                      <div className={`m3d-eye right${isBlinking ? ' is-blinking' : ''}`}>
                        <div className="m3d-pupil">
                          <span className="m3d-catchlight-lg" />
                          <span className="m3d-catchlight-sm" />
                        </div>
                      </div>

                      <span className="m3d-eye-happy left" />
                      <span className="m3d-eye-happy right" />

                      <span className="m3d-cheek left" />
                      <span className="m3d-cheek right" />

                      {/* Sculpted 3D Protruding Beak */}
                      <div className="m3d-beak-group">
                        <div className="m3d-beak-lower-anchor">
                          <span className="m3d-beak-lower-puff" />
                        </div>
                        <div className="m3d-beak-mouth">
                          <span className="m3d-tongue" />
                        </div>
                        <div className="m3d-beak-upper-puff-anchor">
                          <span className="m3d-beak-upper-puff" />
                        </div>
                        <div className="m3d-beak-tip-anchor">
                          <span className="m3d-beak-tip-puff" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Two Chubby 3-Toed Orange Feet (Billboard 3D spheres) */}
                  {['left', 'right'].map((side) => (
                    <div key={side} className={`m3d-foot-anchor ${side}`} aria-hidden="true">
                      {FOOT_PUFFS.map((pf, idx) => (
                        <div
                          key={`${side}-${idx}`}
                          className="m3d-foot-puff-anchor"
                          style={{ transform: `translate3d(${pf.x}px, ${pf.y}px, ${pf.z}px)` }}
                        >
                          <span
                            className="m3d-foot-puff"
                            style={{
                              width: `${pf.w}px`,
                              height: `${pf.h}px`,
                              marginLeft: `${-pf.w / 2}px`,
                              marginTop: `${-pf.h / 2}px`,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="m3d-quick-views" role="group" aria-label="Góc nhìn nhanh">
              {QUICK_VIEWS.map((view) => (
                <button
                  key={view.id}
                  type="button"
                  className={`m3d-chip${activeView === view.id ? ' is-active' : ''}`}
                  onClick={() => applyView(view)}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Inspector Panel */}
          <aside className="m3d-panel" aria-label="Điều khiển và bảng màu nhân vật">
            <div>
              <h3 className="m3d-section-title">Tương tác nhân vật</h3>
              <div className="m3d-action-grid">
                <button type="button" className="m3d-action-btn" onClick={() => triggerGreeting(false)}>
                  <Hand size={16} aria-hidden="true" /> Vẫy chào
                </button>
                <button type="button" className="m3d-action-btn" onClick={triggerJump}>
                  <Sparkles size={16} aria-hidden="true" /> Nhảy vui
                </button>
                <button
                  type="button"
                  className={`m3d-action-btn${autoRotate ? ' is-active' : ''}`}
                  aria-pressed={autoRotate}
                  onClick={() => setAutoRotate((prev) => !prev)}
                >
                  <RotateCw size={16} aria-hidden="true" /> Tự xoay 360°
                </button>
                <button
                  type="button"
                  className={`m3d-action-btn${showRef ? ' is-active' : ''}`}
                  aria-pressed={showRef}
                  onClick={() => setShowRef((prev) => !prev)}
                >
                  <Eye size={16} aria-hidden="true" /> Ảnh gốc
                </button>
              </div>
            </div>

            <div className="m3d-zoom-row">
              <label htmlFor="m3d-zoom-slider">Thu phóng</label>
              <input
                id="m3d-zoom-slider"
                type="range"
                min="0.75"
                max="1.45"
                step="0.05"
                value={zoomUI}
                onChange={handleZoomSlider}
              />
              <span className="m3d-zoom-val">{Math.round(zoomUI * 100)}%</span>
            </div>

            <div>
              <h3 className="m3d-section-title">Bảng màu chuẩn từ thiết kế gốc</h3>
              <div className="m3d-palette-grid">
                {PALETTE_SWATCHES.map((swatch) => (
                  <div className="m3d-swatch" key={swatch.name}>
                    <span className="m3d-swatch-dot" style={{ background: swatch.hex }} aria-hidden="true" />
                    <div className="m3d-swatch-info">
                      <strong>{swatch.name}</strong>
                      <code>{swatch.hex}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="m3d-section-title">Cấu trúc & chuyển động 3D</h3>
              <ul className="m3d-notes">
                <li>Khối cầu hướng camera (billboard 3D) cho đầu, thân, mào, cánh và chân — liền khối hoàn toàn ở mọi góc kể cả góc ngang 90°.</li>
                <li>Quán tính xoay 60fps, ánh sáng động trượt theo góc nhìn, mắt & đầu liếc theo con trỏ chuột.</li>
                <li>Khăn đỏ 12 đoạn cong ôm cổ, chữ <strong>L</strong> nổi 3D và ba lô đỏ 6 mặt kín khối có khóa <code>#EEE7E5</code>.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
