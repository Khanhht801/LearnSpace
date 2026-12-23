import { useEffect, useRef, useState } from 'react';
import { Box, Eye, Hand, RotateCw, Sparkles, X } from 'lucide-react';
import './mascot-3d-modal.css';

// Volumetric Z-slice helper: generates concentric ellipsoid slices for true 3D depth in CSS
function buildEllipsoidSlices(count, maxDepth) {
  const slices = [];
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // -1 .. +1
    const z = Math.round(t * maxDepth * 10) / 10;
    const scale = Math.round(Math.sqrt(Math.max(0.18, 1 - t * t * 0.88)) * 1000) / 1000;
    slices.push({ z, scale });
  }
  return slices;
}

const HEAD_SLICES = buildEllipsoidSlices(13, 56);
const BODY_SLICES = buildEllipsoidSlices(13, 48);
const COMB_SLICES = buildEllipsoidSlices(5, 11);
const WING_DEPTHS = [-5, 0, 5];
const TOE_DEPTHS = [-4, 0, 4];

const QUICK_VIEWS = [
  { id: 'front', label: 'Chính diện', rotX: -6, rotY: 0 },
  { id: 'hero', label: 'Góc 3/4', rotX: -8, rotY: -22 },
  { id: 'back', label: 'Mặt sau & Ba lô', rotX: -6, rotY: 162 },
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
  'Xoay mình 360° để xem chiếc ba lô đỏ phía sau nha!',
  'Hôm nay bạn muốn học chủ đề nào nào?',
  'Mỗi ngày một tài liệu hay, học nhẹ nhàng hơn!',
];

export default function Mascot3DModal({ open, onClose }) {
  const [rotX, setRotX] = useState(-8);
  const [rotY, setRotY] = useState(-20);
  const [zoom, setZoom] = useState(1);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSmooth, setIsSmooth] = useState(true);
  const [isWaving, setIsWaving] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [showRef, setShowRef] = useState(true);
  const [activeView, setActiveView] = useState('hero');
  const [speech, setSpeech] = useState('');

  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });
  const greetingIndexRef = useRef(0);
  const speechTimerRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Close on Escape + lock body scroll while open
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

  // Auto-rotate turntable loop
  useEffect(() => {
    if (!open || !autoRotate || isDragging) return undefined;
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setRotY((prev) => (prev + dt * 42) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, autoRotate, isDragging]);

  useEffect(() => () => {
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
  }, []);

  if (!open) return null;

  const triggerWave = () => {
    setIsWaving(false);
    window.requestAnimationFrame(() => setIsWaving(true));
  };

  const triggerJump = () => {
    setIsJumping(false);
    window.requestAnimationFrame(() => setIsJumping(true));
  };

  const triggerGreeting = () => {
    const nextText = GREETINGS[greetingIndexRef.current % GREETINGS.length];
    greetingIndexRef.current += 1;
    setSpeech(nextText);
    triggerWave();
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => setSpeech(''), 3400);
  };

  const applyView = (view) => {
    setAutoRotate(false);
    setIsSmooth(true);
    setActiveView(view.id);
    setRotX(view.rotX);
    setRotY(view.rotY);
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setAutoRotate(false);
    setIsSmooth(false);
    setIsDragging(true);
    setActiveView('');
    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      baseX: rotX,
      baseY: rotY,
    };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setRotY(dragRef.current.baseY + dx * 0.65);
    setRotX(Math.max(-42, Math.min(34, dragRef.current.baseX - dy * 0.45)));
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const wasTap = !dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);
    if (wasTap) {
      triggerGreeting();
    }
  };

  const handleWheel = (event) => {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.06 : 0.06;
    setZoom((prev) => Math.max(0.75, Math.min(1.45, Math.round((prev + delta) * 100) / 100)));
  };

  const normalizedYaw = ((Math.round(rotY) % 360) + 360) % 360;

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
              <span className="m3d-hint-pill">Kéo để xoay 360° · Chạm vào gà để chào</span>
              <span className="m3d-angle-pill" aria-live="off">
                Y {normalizedYaw}° · X {Math.round(rotX)}°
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
              className={`m3d-viewport${isDragging ? ' is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              aria-label="Khung tương tác 3D chú gà LearnSpace, kéo để xoay"
            >
              <div className="m3d-studio-ring" aria-hidden="true" />

              <div
                className={`m3d-world${isSmooth && !autoRotate && !isDragging ? ' is-smooth' : ''}`}
                style={{
                  transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                }}
              >
                {/* 3D Pedestal Platform */}
                <div className="m3d-platform-wrap" aria-hidden="true">
                  <div className="m3d-platform-shadow" />
                  <div className="m3d-platform-disc layer-4" />
                  <div className="m3d-platform-disc layer-3" />
                  <div className="m3d-platform-disc layer-2" />
                  <div className="m3d-platform-disc layer-1" />
                  <div className="m3d-platform-disc" />
                </div>

                {/* Animated Chicken Rig */}
                <div
                  className={`m3d-mascot-rig${isJumping ? ' is-jumping' : ''}`}
                  onAnimationEnd={(event) => {
                    if (event.animationName === 'm3d-jump-celebrate') setIsJumping(false);
                  }}
                >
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

                  {/* 3D Red Backpack (Back-Left) */}
                  <div className="m3d-backpack" aria-hidden="true">
                    <div className="m3d-bp-handle" />
                    <div className="m3d-bp-face m3d-bp-front" />
                    <div className="m3d-bp-face m3d-bp-back" />
                    <div className="m3d-bp-face m3d-bp-left" />
                    <div className="m3d-bp-face m3d-bp-right" />
                    <div className="m3d-bp-face m3d-bp-top" />
                    <div className="m3d-bp-face m3d-bp-bottom" />
                    <div className="m3d-bp-flap" />
                    <div className="m3d-bp-buckle" />
                  </div>
                  <div className="m3d-bp-strap" aria-hidden="true" />

                  {/* Volumetric Lower Body */}
                  <div className="m3d-body-group" aria-hidden="true">
                    {BODY_SLICES.map((slice, index) => (
                      <div
                        key={`body-${index}`}
                        className="m3d-slice"
                        style={{ transform: `translateZ(${slice.z}px) scale(${slice.scale})` }}
                      />
                    ))}
                    <div className="m3d-belly" />
                  </div>

                  {/* Red Triangular Scarf + 3D "L" Badge + Back Knot */}
                  <div className="m3d-scarf-group" aria-hidden="true">
                    <div className="m3d-scarf-collar front" />
                    <div className="m3d-scarf-collar back" />
                    <div className="m3d-scarf-collar side-l" />
                    <div className="m3d-scarf-collar side-r" />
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

                  {/* Left Waving Wing & Right Extended Wing */}
                  <div
                    className={`m3d-wing m3d-wing-left${isWaving ? ' is-waving' : ''}`}
                    aria-hidden="true"
                    onAnimationEnd={() => setIsWaving(false)}
                  >
                    {WING_DEPTHS.map((z) => (
                      <div key={`wl-${z}`} className="m3d-wing-layer" style={{ transform: `translateZ(${z}px)` }}>
                        <span className="m3d-feather f1" />
                        <span className="m3d-feather f2" />
                        <span className="m3d-feather f3" />
                      </div>
                    ))}
                  </div>

                  <div className={`m3d-wing m3d-wing-right${isWaving ? ' is-waving' : ''}`} aria-hidden="true">
                    {WING_DEPTHS.map((z) => (
                      <div key={`wr-${z}`} className="m3d-wing-layer" style={{ transform: `translateZ(${z}px)` }}>
                        <span className="m3d-feather f1" />
                        <span className="m3d-feather f2" />
                        <span className="m3d-feather f3" />
                      </div>
                    ))}
                  </div>

                  {/* Volumetric Head + 3-Lobed Red Comb + Face */}
                  <div className="m3d-head-group" aria-hidden="true">
                    {HEAD_SLICES.map((slice, index) => (
                      <div
                        key={`head-${index}`}
                        className="m3d-head-slice"
                        style={{ transform: `translateZ(${slice.z}px) scale(${slice.scale})` }}
                      />
                    ))}

                    {/* 3-Lobed Red Comb */}
                    <div className="m3d-comb">
                      {['lobe-1', 'lobe-2', 'lobe-3'].map((lobeClass) => (
                        <div key={lobeClass} className={`m3d-comb-lobe ${lobeClass}`}>
                          {COMB_SLICES.map((slice, idx) => (
                            <span
                              key={`${lobeClass}-${idx}`}
                              style={{ transform: `translateZ(${slice.z}px) scale(${slice.scale})` }}
                            />
                          ))}
                        </div>
                      ))}
                    </div>

                    {/* Facial Features */}
                    <div className="m3d-face">
                      <span className="m3d-brow left" />
                      <span className="m3d-brow right" />

                      <div className="m3d-eye left">
                        <div className="m3d-pupil">
                          <span className="m3d-catchlight-lg" />
                          <span className="m3d-catchlight-sm" />
                        </div>
                      </div>
                      <div className="m3d-eye right">
                        <div className="m3d-pupil">
                          <span className="m3d-catchlight-lg" />
                          <span className="m3d-catchlight-sm" />
                        </div>
                      </div>

                      <span className="m3d-cheek left" />
                      <span className="m3d-cheek right" />

                      <div className="m3d-beak-group">
                        <div className="m3d-beak-mouth">
                          <span className="m3d-tongue" />
                        </div>
                        <div className="m3d-beak-top" />
                        <div className="m3d-beak-tip" />
                      </div>
                    </div>
                  </div>

                  {/* Two 3-Toed Orange Feet */}
                  {['left', 'right'].map((side) => (
                    <div key={side} className={`m3d-foot ${side}`} aria-hidden="true">
                      <span className="m3d-leg l-back" />
                      <span className="m3d-leg l-front" />
                      {TOE_DEPTHS.map((z) => (
                        <div key={`${side}-${z}`} className="m3d-toes" style={{ transform: `translateZ(${z}px)` }}>
                          <span className="m3d-toe t1" />
                          <span className="m3d-toe t2" />
                          <span className="m3d-toe t3" />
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
                <button type="button" className="m3d-action-btn" onClick={triggerGreeting}>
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
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
              />
              <span className="m3d-zoom-val">{Math.round(zoom * 100)}%</span>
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
              <h3 className="m3d-section-title">Cấu trúc CSS 3D</h3>
              <ul className="m3d-notes">
                <li>Đầu, thân và mào 3 thùy dựng từ các lát cắt nổi <code>translateZ</code> tạo khối tròn 360°.</li>
                <li>Khăn quàng tam giác đỏ có chữ <strong>L</strong> nổi 3D và nút thắt phía sau cổ.</li>
                <li>Ba lô đỏ 6 mặt 3D kèm nắp gập, khóa cài <code>#EEE7E5</code> và quai đeo vai.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
