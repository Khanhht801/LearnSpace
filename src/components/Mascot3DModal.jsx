import { useEffect, useRef, useState } from 'react';
import { Box, Eye, Hand, RotateCw, Sparkles, X } from 'lucide-react';
import './mascot-3d-modal.css';

// Internal billboard spheres tucked inside sculpted SVG shells so 90° side view stays plump & seamless
const COMB_INTERNAL_CORES = [
  { x: 34, y: 54, z: 2, w: 36, h: 32 },
  { x: 58, y: 46, z: 3, w: 40, h: 36 },
  { x: 76, y: 26, z: 2, w: 48, h: 44 },
  { x: 92, y: 50, z: 0, w: 38, h: 36 },
  { x: 112, y: 38, z: -4, w: 34, h: 34 },
];

const LEFT_WING_CORES = [
  { x: 72, y: 78, z: 0, w: 32, h: 32 },
  { x: 56, y: 62, z: 1, w: 30, h: 30 },
  { x: 40, y: 44, z: 2, w: 28, h: 28 },
  { x: 26, y: 26, z: 2, w: 24, h: 24 },
];

const RIGHT_WING_CORES = [
  { x: 18, y: 38, z: 0, w: 30, h: 30 },
  { x: 38, y: 35, z: 1, w: 30, h: 30 },
  { x: 58, y: 32, z: 2, w: 26, h: 26 },
];

// Wide A-stance angled legs & chunky overlapping 3-toed feet matching mascot.png
const LEFT_FOOT_PUFFS = [
  { x: 54, y: -2, z: 0, w: 23, h: 23 },
  { x: 46, y: 10, z: 2, w: 23, h: 23 },
  { x: 37, y: 22, z: 6, w: 28, h: 24 },
  { x: 15, y: 30, z: 15, w: 25, h: 23 },
  { x: 33, y: 33, z: 21, w: 27, h: 24 },
  { x: 51, y: 31, z: 14, w: 24, h: 22 },
];

const RIGHT_FOOT_PUFFS = [
  { x: 24, y: -2, z: 0, w: 23, h: 23 },
  { x: 32, y: 10, z: 2, w: 23, h: 23 },
  { x: 41, y: 22, z: 6, w: 28, h: 24 },
  { x: 27, y: 31, z: 14, w: 24, h: 22 },
  { x: 45, y: 33, z: 21, w: 27, h: 24 },
  { x: 63, y: 30, z: 15, w: 25, h: 23 },
];

const SCARF_RING_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const QUICK_VIEWS = [
  { id: 'hero', label: 'Góc mẫu gốc', rotX: -4, rotY: 12 },
  { id: 'front', label: 'Chính diện', rotX: -4, rotY: 0 },
  { id: 'side', label: 'Góc ngang 90°', rotX: -4, rotY: 90 },
  { id: 'back', label: 'Mặt sau & Ba lô', rotX: -4, rotY: 195 },
  { id: 'top', label: 'Góc trên', rotX: -26, rotY: 10 },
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
  'Mình đeo ba lô đỏ sẵn sàng đi học cùng bạn nè!',
  'Xoay mình 360° kể cả góc ngang 90° cũng mượt lắm đó!',
  'Cảm ơn đã vuốt ve mình, học cùng nhau vui lắm!',
];

const PARTICLE_PRESETS = [
  { char: '✦', px: '-74px', py: '-68px', pz: '64px', pr: '-24deg', heart: false },
  { char: '♥', px: '68px', py: '-78px', pz: '72px', pr: '18deg', heart: true },
  { char: '★', px: '-12px', py: '-96px', pz: '80px', pr: '28deg', heart: false },
  { char: '✦', px: '82px', py: '-32px', pz: '56px', pr: '-16deg', heart: false },
  { char: '♥', px: '-66px', py: '-24px', pz: '60px', pr: '22deg', heart: true },
];

function shortestAngleDelta(from, to) {
  let diff = ((to - from + 180) % 360 + 360) % 360 - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function CombSvg({ className, idSuffix }) {
  return (
    <svg className={`m3d-comb-svg ${className}`} viewBox="0 0 144 86" aria-hidden="true">
      <defs>
        <radialGradient id={`comb-l1-${idSuffix}`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ff6e62" />
          <stop offset="32%" stopColor="#fc2f27" />
          <stop offset="72%" stopColor="#e51510" />
          <stop offset="100%" stopColor="#b00603" />
        </radialGradient>
        <radialGradient id={`comb-l2-${idSuffix}`} cx="38%" cy="22%" r="74%">
          <stop offset="0%" stopColor="#ff766a" />
          <stop offset="28%" stopColor="#fc2f27" />
          <stop offset="68%" stopColor="#f01914" />
          <stop offset="100%" stopColor="#bc0804" />
        </radialGradient>
        <radialGradient id={`comb-l3-${idSuffix}`} cx="42%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#ff6559" />
          <stop offset="35%" stopColor="#f51d18" />
          <stop offset="100%" stopColor="#a80603" />
        </radialGradient>
      </defs>
      {/* Back-right tucked lobe */}
      <path
        d="M 96 76 C 102 52, 102 22, 114 18 C 127 14, 136 32, 127 54 C 121 68, 109 77, 101 81 Z"
        fill={`url(#comb-l3-${idSuffix})`}
      />
      {/* Bottom-left sweeping teardrop lobe */}
      <path
        d="M 97 78 C 68 82, 18 82, 10 60 C 3 41, 26 27, 56 35 C 76 40, 90 58, 100 79 Z"
        fill={`url(#comb-l1-${idSuffix})`}
      />
      {/* Big bold center crown lobe tapering down into neat forehead V-tip */}
      <path
        d="M 101 82 C 84 65, 38 42, 42 18 C 46 -3, 86 -2, 106 28 C 116 44, 113 67, 101 82 Z"
        fill={`url(#comb-l2-${idSuffix})`}
      />
    </svg>
  );
}

function LeftWingSvg({ className, idSuffix }) {
  return (
    <svg className={`m3d-wing-svg ${className}`} viewBox="0 0 96 102" aria-hidden="true">
      <defs>
        <linearGradient id={`lw-grad-${idSuffix}`} x1="18%" y1="10%" x2="84%" y2="92%">
          <stop offset="0%" stopColor="#fce984" />
          <stop offset="48%" stopColor="#fdd746" />
          <stop offset="86%" stopColor="#fbbd16" />
          <stop offset="100%" stopColor="#ef9c03" />
        </linearGradient>
      </defs>
      {/* Sleek 3-fingered waving wing matching mascot.png */}
      <path
        d="M 88 68
           C 78 46, 58 18, 38 7
           C 25 0, 17 10, 26 23
           C 12 15, 2 25, 13 40
           C 2 38, -2 50, 12 61
           C 28 74, 54 90, 82 95
           C 92 96, 94 82, 88 68 Z"
        fill={`url(#lw-grad-${idSuffix})`}
      />
      {/* Subtle warm feather finger creases */}
      <path
        d="M 26 23 C 33 28, 40 34, 45 40 M 13 40 C 22 45, 30 50, 37 55"
        stroke="#ea9604"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.45"
        fill="none"
      />
    </svg>
  );
}

function RightWingSvg({ className, idSuffix }) {
  return (
    <svg className={`m3d-wing-svg ${className}`} viewBox="0 0 88 68" aria-hidden="true">
      <defs>
        <linearGradient id={`rw-grad-${idSuffix}`} x1="15%" y1="20%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#fce883" />
          <stop offset="52%" stopColor="#fdd644" />
          <stop offset="90%" stopColor="#f9b510" />
          <stop offset="100%" stopColor="#ea9402" />
        </linearGradient>
      </defs>
      {/* Sleek 3-fingered extended right wing matching mascot.png */}
      <path
        d="M 6 24
           C 24 14, 52 6, 70 8
           C 81 9, 82 20, 70 24
           C 85 23, 89 36, 73 40
           C 84 43, 82 55, 67 56
           C 46 58, 22 58, 6 50
           C -1 46, -1 30, 6 24 Z"
        fill={`url(#rw-grad-${idSuffix})`}
      />
      <path
        d="M 70 24 C 61 25, 53 27, 47 29 M 73 40 C 63 41, 55 42, 48 42"
        stroke="#e89302"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.42"
        fill="none"
      />
    </svg>
  );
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

  // Default pose matches mascot.png exact 3/4 right-facing gaze (rotY: 12°, rotX: -4°)
  const physRef = useRef({
    rx: -4,
    ry: 12,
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
          p.rx += (-4 - p.rx) * Math.min(1, dt * 4);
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
      const lightY = Math.round(25 + Math.sin(pitchRad) * 14);
      const xyShellOpacity = Math.min(1, Math.max(0, (Math.abs(Math.cos(yawRad)) - 0.14) / 0.22));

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
        vp.style.setProperty('--xy-shell-opacity', xyShellOpacity.toFixed(3));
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
    p.targetEyeX = Math.max(-3.2, Math.min(3.2, nx * 3.2));
    p.targetEyeY = Math.max(-2.4, Math.min(2.4, ny * 2.4));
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
              <span className="m3d-hint-pill">Kéo mượt 360° · Chạm vào gà để vuốt ve</span>
              <span ref={anglePillRef} className="m3d-angle-pill" aria-live="off">
                Y 12° · X -4°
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

                  {/* 3 Bold Floating Energy Sparks (Top-Right) */}
                  <div className="m3d-sparks" aria-hidden="true">
                    <span className="m3d-spark-ray r1" />
                    <span className="m3d-spark-ray r2" />
                    <span className="m3d-spark-ray r3" />
                  </div>

                  {/* 2 Golden Curved Waving Motion Arcs (Top-Left above waving wing) */}
                  <svg className="m3d-wave-arcs" viewBox="0 0 40 36" aria-hidden="true">
                    <path d="M 4 24 C 8 10, 20 4, 34 5" stroke="#fbbb01" strokeWidth="5" strokeLinecap="round" fill="none" />
                    <path d="M 10 31 C 14 20, 23 15, 35 16" stroke="#fbbb01" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                  </svg>

                  {/* Side-Slung 3D Red Backpack (Peeking on viewer's LEFT just like mascot.png!) */}
                  <div className="m3d-backpack is-oriented" aria-hidden="true">
                    <div className="m3d-bp-handle" />
                    <div className="m3d-bp-face m3d-bp-front" />
                    <div className="m3d-bp-mid" />
                    <div className="m3d-bp-face m3d-bp-back" />
                    <div className="m3d-bp-face m3d-bp-left" />
                    <div className="m3d-bp-face m3d-bp-right" />
                    <div className="m3d-bp-face m3d-bp-top" />
                    <div className="m3d-bp-face m3d-bp-bottom" />
                    <div className="m3d-bp-flap-front" />
                    <div className="m3d-bp-keeper-front" />
                    <div className="m3d-bp-buckle-front" />
                  </div>

                  {/* Curved Red Shoulder Strap looping over left shoulder (signature mascot.png detail) */}
                  <div className="m3d-bp-strap-rig" aria-hidden="true">
                    <svg className="m3d-bp-strap-svg back" viewBox="0 0 34 82">
                      <path d="M 12 2 C 28 12, 32 46, 15 80 L 2 73 C 16 45, 14 18, 1 7 Z" fill="#a80905" />
                    </svg>
                    <svg className="m3d-bp-strap-svg" viewBox="0 0 34 82">
                      <defs>
                        <linearGradient id="bp-strap-g" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fc3c32" />
                          <stop offset="52%" stopColor="#e61c12" />
                          <stop offset="100%" stopColor="#b30a06" />
                        </linearGradient>
                      </defs>
                      <path d="M 12 2 C 28 12, 32 46, 15 80 L 2 73 C 16 45, 14 18, 1 7 Z" fill="url(#bp-strap-g)" />
                    </svg>
                  </div>

                  {/* Unified Plump Lower Torso + Large Warm Cream Belly */}
                  <div className="m3d-body-group" aria-hidden="true">
                    <div className="m3d-body-sphere" />
                    <div className="m3d-belly" />
                  </div>

                  {/* Wide Draped Red Bandana Scarf + Tilted 3D "L" + 12-Segment Collar + Rear Knot */}
                  <div className="m3d-scarf-group" aria-hidden="true">
                    {SCARF_RING_ANGLES.map((deg) => (
                      <div
                        key={`ring-${deg}`}
                        className="m3d-scarf-ring-seg"
                        style={{ transform: `rotateY(${deg}deg) translateZ(64px)` }}
                      />
                    ))}

                    <svg className="m3d-scarf-bib-svg depth" viewBox="0 0 144 84">
                      <path d="M 4 6 Q 72 20 140 6 Q 118 48 77 78 Q 72 82 67 78 Q 26 48 4 6 Z" fill="#9e070c" />
                    </svg>

                    <svg className="m3d-scarf-bib-svg" viewBox="0 0 144 84">
                      <defs>
                        <linearGradient id="scarf-bib-g" x1="25%" y1="0%" x2="75%" y2="100%">
                          <stop offset="0%" stopColor="#fb2c33" />
                          <stop offset="48%" stopColor="#ec0f16" />
                          <stop offset="88%" stopColor="#c4080f" />
                          <stop offset="100%" stopColor="#9d0b0f" />
                        </linearGradient>
                      </defs>
                      <path d="M 4 6 Q 72 20 140 6 Q 118 48 77 78 Q 72 82 67 78 Q 26 48 4 6 Z" fill="url(#scarf-bib-g)" />
                      {/* Soft fabric fold highlights matching mascot.png */}
                      <path d="M 18 14 Q 44 26 68 24 M 126 14 Q 100 25 76 24" stroke="#ff5d63" strokeWidth="2.4" strokeLinecap="round" opacity="0.38" fill="none" />
                    </svg>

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

                  {/* Sleek 3-Fingered Waving Left Wing (Hybrid SVG Shell + Hidden Billboard Core) */}
                  <div
                    className={`m3d-wing-rig left${isWaving ? ' is-waving' : ''}`}
                    aria-hidden="true"
                    onAnimationEnd={() => setIsWaving(false)}
                  >
                    <LeftWingSvg className="back" idSuffix="b" />
                    <LeftWingSvg className="mid" idSuffix="m" />
                    {LEFT_WING_CORES.map((c, idx) => (
                      <div
                        key={`lwc-${idx}`}
                        className="m3d-wing-core-anchor"
                        style={{ transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px)` }}
                      >
                        <span
                          className="m3d-wing-core-puff"
                          style={{
                            width: `${c.w}px`,
                            height: `${c.h}px`,
                            marginLeft: `${-c.w / 2}px`,
                            marginTop: `${-c.h / 2}px`,
                          }}
                        />
                      </div>
                    ))}
                    <LeftWingSvg className="front" idSuffix="f" />
                  </div>

                  {/* Sleek 3-Fingered Extended Right Wing */}
                  <div className={`m3d-wing-rig right${isWaving ? ' is-waving' : ''}`} aria-hidden="true">
                    <RightWingSvg className="back" idSuffix="b" />
                    <RightWingSvg className="mid" idSuffix="m" />
                    {RIGHT_WING_CORES.map((c, idx) => (
                      <div
                        key={`rwc-${idx}`}
                        className="m3d-wing-core-anchor"
                        style={{ transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px)` }}
                      >
                        <span
                          className="m3d-wing-core-puff"
                          style={{
                            width: `${c.w}px`,
                            height: `${c.h}px`,
                            marginLeft: `${-c.w / 2}px`,
                            marginTop: `${-c.h / 2}px`,
                          }}
                        />
                      </div>
                    ))}
                    <RightWingSvg className="front" idSuffix="f" />
                  </div>

                  {/* Wide Chubby Chick Head + Large Sculpted 3-Lobe Red Comb + Exact Face */}
                  <div className="m3d-head-group" aria-hidden="true">
                    <div className="m3d-head-sphere" />

                    {/* Large 3-Lobed Red Comb (Sculpted SVG Crown + Internal Billboard Spheres) */}
                    <div className="m3d-comb-rig">
                      <CombSvg className="back" idSuffix="b" />
                      <CombSvg className="mid-b" idSuffix="mb" />
                      {COMB_INTERNAL_CORES.map((c, idx) => (
                        <div
                          key={`cc-${idx}`}
                          className="m3d-comb-core-anchor"
                          style={{ transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px)` }}
                        >
                          <span
                            className="m3d-comb-core-puff"
                            style={{
                              width: `${c.w}px`,
                              height: `${c.h}px`,
                              marginLeft: `${-c.w / 2}px`,
                              marginTop: `${-c.h / 2}px`,
                            }}
                          />
                        </div>
                      ))}
                      <CombSvg className="mid-a" idSuffix="ma" />
                      <CombSvg className="front" idSuffix="f" />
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

                      {/* Exact Winged Smiling Open Beak with Nostrils & Coral Tongue */}
                      <div className="m3d-beak-group">
                        <span className="m3d-beak-core-lower" />
                        <span className="m3d-beak-core-upper" />
                        <span className="m3d-beak-core-tip" />
                        <svg className="m3d-beak-svg" viewBox="0 0 54 54">
                          <defs>
                            <linearGradient id="beak-upper-g" x1="30%" y1="0%" x2="70%" y2="100%">
                              <stop offset="0%" stopColor="#ffe474" />
                              <stop offset="48%" stopColor="#fdba07" />
                              <stop offset="100%" stopColor="#e58300" />
                            </linearGradient>
                            <linearGradient id="beak-tongue-g" x1="35%" y1="10%" x2="65%" y2="100%">
                              <stop offset="0%" stopColor="#ff958f" />
                              <stop offset="55%" stopColor="#fc6e67" />
                              <stop offset="100%" stopColor="#df4942" />
                            </linearGradient>
                          </defs>
                          {/* Deep U-shaped open mouth rimmed in golden-orange */}
                          <path
                            d="M 11 22 C 12 39, 19 48, 27 48 C 35 48, 42 39, 43 22 Z"
                            fill="#750901"
                            stroke="#f39800"
                            strokeWidth="4.4"
                            strokeLinejoin="round"
                          />
                          {/* Plump pink-coral tongue inside mouth */}
                          <path
                            d="M 16 33 C 19 28, 35 28, 38 33 C 38 42, 33 46, 27 46 C 21 46, 16 42, 16 33 Z"
                            fill="url(#beak-tongue-g)"
                          />
                          {/* Winged arched upper beak with upturned smiling corners */}
                          <path
                            d="M 4 24
                               C 9 16, 17 7, 27 7
                               C 37 7, 45 16, 50 24
                               C 44 25, 38 20, 27 20
                               C 16 20, 10 25, 4 24 Z"
                            fill="url(#beak-upper-g)"
                          />
                          {/* Nostrils */}
                          <circle cx="23.5" cy="13.5" r="1.1" fill="#c76800" opacity="0.7" />
                          <circle cx="30.5" cy="13.5" r="1.1" fill="#c76800" opacity="0.7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Wide A-Stance Angled Legs & Splayed 3-Toed Orange Feet */}
                  <div className="m3d-foot-rig left" aria-hidden="true">
                    {LEFT_FOOT_PUFFS.map((pf, idx) => (
                      <div
                        key={`lf-${idx}`}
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

                  <div className="m3d-foot-rig right" aria-hidden="true">
                    {RIGHT_FOOT_PUFFS.map((pf, idx) => (
                      <div
                        key={`rf-${idx}`}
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
              <h3 className="m3d-section-title">Thiết kế chuẩn bản gốc</h3>
              <ul className="m3d-notes">
                <li>Tỷ lệ đầu–thân bầu tròn liền khối, mắt chữ D tròng trắng lưỡi liềm, mỏ cánh chim có lỗ mũi & lưỡi san hô.</li>
                <li>Cánh 3 ngón lông mượt kết hợp lõi cầu 3D bên trong giúp xoay góc ngang 90° vẫn tròn đầy.</li>
                <li>Ba lô đỏ đeo lệch vai trái kèm quai vòng qua vai và khóa cài <code>#EEE7E5</code> đúng như ảnh gốc.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
