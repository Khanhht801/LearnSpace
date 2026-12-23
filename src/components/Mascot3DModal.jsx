import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Box, Eye, Hand, RotateCw, Sparkles, X } from 'lucide-react';
import './mascot-3d-modal.css';
const MascotCanvas = lazy(() => import('./MascotCanvas.jsx'));

const QUICK_VIEWS = [
  { id: 'hero', label: 'Góc mẫu gốc', rotX: 0, rotY: 0 },
  { id: 'quarter-right', label: 'Nghiêng 45°', rotX: 0, rotY: 45 },
  { id: 'quarter-left', label: 'Nghiêng 315°', rotX: 0, rotY: 315 },
  { id: 'side', label: 'Góc ngang 90°', rotX: 0, rotY: 90 },
  { id: 'other-side', label: 'Góc ngang 270°', rotX: 0, rotY: 270 },
  { id: 'back', label: 'Mặt sau & Ba lô', rotX: 0, rotY: 180 },
  { id: 'top', label: 'Góc trên', rotX: -30, rotY: 0 },
  { id: 'bottom', label: 'Góc dưới', rotX: 30, rotY: 0 },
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
  const renderRef = useRef(null);
  const anglePillRef = useRef(null);
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const greetingIndexRef = useRef(0);
  const speechTimerRef = useRef(null);
  const happyTimerRef = useRef(null);
  const autoRotateRef = useRef(false);

  // The reference image's three-quarter pose is the reconstructed rest pose.
  const physRef = useRef({
    rx: 0,
    ry: 0,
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
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const controls = [...(dialogRef.current?.querySelectorAll('button, input, [tabindex="0"]') || [])];
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const viewport = viewportRef.current;
    const handleWheel = (event) => {
      event.preventDefault();
      const delta = event.deltaY > 0 ? -0.08 : 0.08;
      const next = Math.max(0.75, Math.min(1.45, Math.round((physRef.current.targetZoom + delta) * 100) / 100));
      physRef.current.targetZoom = next;
      setZoomUI(next);
    };
    viewport?.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport?.removeEventListener('wheel', handleWheel);
  }, [open]);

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
          p.rx += -p.rx * Math.min(1, dt * 4);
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

      renderRef.current?.(p, now);

      if (anglePillRef.current) {
        const yaw = ((Math.round(p.ry) % 360) + 360) % 360;
        const label = `Y ${yaw}° · X ${Math.round(p.rx)}°`;
        if (anglePillRef.current.textContent !== label) anglePillRef.current.textContent = label;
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
    p.targetHeadRx = 0;
    p.targetHeadRy = 0;
    p.targetEyeX = 0;
    p.targetEyeY = 0;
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
        ref={dialogRef}
        className="m3d-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mascot-3d-title"
      >
        <header className="m3d-header">
          <div className="m3d-title-wrap">
            <span className="m3d-badge"><Box size={14} aria-hidden="true" /> 3D</span>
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
                Y 0° · X 0°
              </span>
            </div>

            {speech && (
              <div className="m3d-speech" role="status">
                {speech}
              </div>
            )}

            <div
              ref={viewportRef}
              className={`m3d-viewport${isDragging ? ' is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                physRef.current.dragging = false;
                setIsDragging(false);
              }}
              onPointerLeave={handlePointerLeave}
              aria-label="Khung tương tác 3D chú gà LearnSpace, kéo để xoay"
            >
              {showRef && (
                <div className="m3d-ref-card" aria-hidden="true">
                  <img src="/mascot.png" alt="" width="128" height="128" />
                  <span>Thiết kế gốc</span>
                </div>
              )}
              <Suspense fallback={<div className="m3d-render-fallback" role="status"><img src="/mascot.png" alt="" /><p>Đang dựng mô hình 3D…</p></div>}>
                <MascotCanvas
                  renderRef={renderRef}
                  isWaving={isWaving} isJumping={isJumping} isPetted={isPetted}
                  isHappy={isHappy} isBlinking={isBlinking} particleBurstId={particleBurstId}
                  onWaveEnd={setIsWaving} onJumpEnd={setIsJumping} onPetEnd={setIsPetted}
                />
              </Suspense>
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
              <h3 className="m3d-section-title">Chi tiết mô hình</h3>
              <ul className="m3d-notes">
                <li>Đầu và thân bầu tròn, mào đỏ ba múi lệch theo ảnh mẫu; mỏ mở với lưỡi san hô.</li>
                <li>Cánh có chiều dày, chân bè ba ngón hướng trước và cổ chân ngắn; xoay ngang vẫn đầy đặn.</li>
                <li>Khăn đỏ chữ L, nút thắt sau gáy và ba lô đeo lệch có quai, túi và khóa trắng.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
