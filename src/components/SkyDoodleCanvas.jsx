import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DATA from '../data.js';
import DoodleGallery, {
  loadLocalGallery,
  persistLocalGallery,
  mergeDrawings,
  removeLocalFromGallery,
} from './DoodleGallery';

const BG = '#070b19';
const SIZES = { fine: 3, thick: 9 };
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
  return {
    x: Math.abs(r(1)),
    y: Math.abs(r(2)),
    s: 0.4 + Math.abs(r(3)) * 1.2,
    a: 0.25 + Math.abs(r(4)) * 0.55,
  };
});

function paintSticker(ctx, item, w, h) {
  let px = Math.round(w * (item.big ? 0.13 : 0.06) * (item.text ? 1.25 : 1));
  const setFont = () => {
    ctx.font = item.text
      ? `700 ${px}px "Caveat", cursive`
      : `${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  };
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont();
  const textW = () => {
    const m = ctx.measureText(item.sticker);
    return Math.max(m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0));
  };
  const maxW = w * 0.84;
  const measured = textW();
  if (measured > maxW && measured > 0) {
    px = Math.floor((px * maxW) / measured);
    setFont();
  }
  const half = textW() / 2 + w * 0.05;
  const x = Math.min(Math.max(item.x * w, half), w - half);
  ctx.fillStyle = item.glow;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = item.glow;
  ctx.shadowBlur = 18;
  ctx.fillText(item.sticker, x, item.y * h);
}

function paintStroke(ctx, stroke, w, h) {
  const pts = stroke.points;
  if (!pts.length) return;
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineWidth = stroke.size;
  ctx.shadowColor = stroke.color;
  ctx.shadowBlur = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x * w, pts[0].y * h, stroke.size / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x * w, pts[0].y * h);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = ((pts[i].x + pts[i + 1].x) / 2) * w;
    const my = ((pts[i].y + pts[i + 1].y) / 2) * h;
    ctx.quadraticCurveTo(pts[i].x * w, pts[i].y * h, mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x * w, last.y * h);
  ctx.stroke();
}

function renderSkyScene(ctx, w, h, strokes, { scaleReferenceWidth, includeSignature = false, signatureText = 'Saizzu ♥ Mudassir ✨' } = {}) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);

  STARS.forEach((s) => {
    ctx.fillStyle = `rgba(255,255,255,${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.s * (w / 600), 0, Math.PI * 2);
    ctx.fill();
  });

  const refW = scaleReferenceWidth || w;
  const scale = w / refW;
  strokes.forEach((st) =>
    st.sticker
      ? paintSticker(ctx, st, w, h)
      : paintStroke(ctx, { ...st, size: st.size * scale }, w, h)
  );

  if (includeSignature) {
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(251, 113, 133, 0.45)';
    const sigPx = Math.max(12, Math.round(w * 0.026));
    ctx.font = `600 ${sigPx}px "Caveat", cursive, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(253, 230, 138, 0.78)';
    ctx.fillText(signatureText, w - w * 0.028, h - h * 0.032);
  }

  ctx.restore();
}

export default function SkyDoodleCanvas() {
  const config = DATA.skyDoodleConfig;
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const strokesRef = useRef([]);
  const drawingRef = useRef(null);
  const savedRef = useRef(true);
  const toastTimerRef = useRef(null);

  const [color, setColor] = useState(config.brushColors[0].hex);
  const [size, setSize] = useState('fine');
  const [strokeCount, setStrokeCount] = useState(0);
  const [status, setStatus] = useState('');
  const [toast, setToast] = useState('');
  const [sticker, setSticker] = useState(null);
  const [stickerBig, setStickerBig] = useState(false);
  const [customText, setCustomText] = useState('');
  const [caption, setCaption] = useState('');
  const [artist, setArtist] = useState('Saizzu');
  const [gallery, setGallery] = useState(() => loadLocalGallery());
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [refreshingGallery, setRefreshingGallery] = useState(false);
  const [savingToCloud, setSavingToCloud] = useState(false);
  const [storageMode, setStorageMode] = useState('cloud');

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fetchSharedGallery = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshingGallery(true);
    try {
      const res = await fetch('/api/sky-gallery', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const mode = data?.storageMode || 'cloud';
      setStorageMode(mode);

      const localItems = loadLocalGallery();
      if (mode === 'local-fallback') {
        const merged = mergeDrawings(data?.drawings || [], localItems);
        setGallery(merged);
      } else {
        const cloudItems = mergeDrawings(data?.drawings || []);
        setGallery(cloudItems);
        persistLocalGallery(cloudItems);
      }
      if (isManualRefresh) {
        showToast('Shared Sky Gallery synced! ☁️✨');
      }
    } catch {
      setStorageMode('local-fallback');
      setGallery(loadLocalGallery());
      if (isManualRefresh) {
        showToast('Loaded saved local sky memories ✨');
      }
    } finally {
      setLoadingGallery(false);
      setRefreshingGallery(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchSharedGallery(false);
  }, [fetchSharedGallery]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    renderSkyScene(ctx, canvas.width, canvas.height, strokesRef.current, {
      scaleReferenceWidth: canvas.clientWidth || canvas.width,
      includeSignature: false,
    });
  }, []);

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = wrap.clientWidth;
      const cssH = Math.round(cssW * 0.62);
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      redraw();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redraw]);

  const buildCompositedCanvas = useCallback((targetWidth = 600) => {
    const liveCanvas = canvasRef.current;
    const ratio = liveCanvas && liveCanvas.width ? liveCanvas.height / liveCanvas.width : 0.62;
    const offscreen = document.createElement('canvas');
    offscreen.width = targetWidth;
    offscreen.height = Math.round(targetWidth * ratio);
    const ctx = offscreen.getContext('2d');
    renderSkyScene(ctx, offscreen.width, offscreen.height, strokesRef.current, {
      scaleReferenceWidth: liveCanvas?.clientWidth || targetWidth,
      includeSignature: true,
      signatureText: config.signature || 'Saizzu ♥ Mudassir ✨',
    });
    return offscreen;
  }, [config.signature]);

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1),
      y: Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1),
    };
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    setStatus('');
    if (sticker) {
      strokesRef.current.push({ ...sticker, big: stickerBig, ...getPoint(e) });
      savedRef.current = false;
      setStrokeCount(strokesRef.current.length);
      redraw();
      return;
    }
    canvasRef.current.setPointerCapture(e.pointerId);
    const stroke = { color, size: SIZES[size], points: [getPoint(e)] };
    drawingRef.current = stroke;
    savedRef.current = false;
    strokesRef.current.push(stroke);
    redraw();
  };

  const onPointerMove = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    drawingRef.current.points.push(getPoint(e));
    redraw();
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = null;
    setStrokeCount(strokesRef.current.length);
  };

  const undo = () => {
    setStatus('');
    strokesRef.current.pop();
    savedRef.current = !strokesRef.current.length;
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const clear = () => {
    setStatus('');
    strokesRef.current = [];
    savedRef.current = true;
    setStrokeCount(0);
    redraw();
  };

  const downloadToPhone = async () => {
    const offscreen = buildCompositedCanvas(1200);
    const blob = await new Promise((res) => offscreen.toBlob(res, 'image/jpeg', 0.92));
    if (!blob) return;

    const file = new File([blob], 'Saizzu-Sky-Doodle.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Saizzu ♥ Mudassir Sky Doodle',
        });
        setStatus('Saved / shared to your phone! 📥✨');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'Saizzu-Sky-Doodle.jpg';
    link.href = blobUrl;
    link.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    setStatus('Downloaded Saizzu-Sky-Doodle.jpg! 📥');
  };

  const saveToSharedGallery = async () => {
    if (!strokeCount || savingToCloud) return false;
    if (savedRef.current) {
      setStatus('Already saved to Our Shared Sky Gallery! 💖');
      return false;
    }

    setSavingToCloud(true);
    const offscreen = buildCompositedCanvas(600);
    const imageData = offscreen.toDataURL('image/jpeg', 0.85);
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      imageData,
      caption: caption.trim() || (artist === 'Saizzu' ? config.defaultCaption || 'Drawn by Saizzu ✨' : `Drawn by ${artist} ✨`),
      artist,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/sky-gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Could not save to cloud gallery');
      }

      const mode = data?.storageMode || 'cloud';
      setStorageMode(mode);

      if (mode === 'local-fallback') {
        const updated = persistLocalGallery(mergeDrawings([entry], loadLocalGallery()));
        setGallery(updated);
      } else {
        const updated = mergeDrawings(data?.drawings || [entry]);
        setGallery(updated);
        persistLocalGallery(updated);
      }
    } catch {
      // Fallback gracefully so no drawing is ever lost
      const updated = persistLocalGallery(mergeDrawings([entry], loadLocalGallery()));
      setGallery(updated);
    } finally {
      savedRef.current = true;
      setCaption('');
      setStatus('Saved to Our Shared Sky Gallery! 💖');
      showToast('Saved to Our Shared Sky Gallery! 💖');
      setSavingToCloud(false);
    }
    return true;
  };

  const handleDeleteDrawing = async (id) => {
    const nextLocal = removeLocalFromGallery(id);
    setGallery((prev) => prev.filter((item) => String(item.id) !== String(id)));
    if (storageMode !== 'local-fallback') {
      try {
        const res = await fetch(`/api/sky-gallery?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.drawings)) {
            const synced = mergeDrawings(data.drawings);
            setGallery(synced);
            persistLocalGallery(synced);
            return;
          }
        }
      } catch {
        // Keep optimistic local removal
      }
    } else {
      setGallery(nextLocal);
    }
  };

  const sendToWhatsApp = async () => {
    if (!savedRef.current && strokeCount) {
      await saveToSharedGallery();
    }
    const text = `Hey Mudassir! ✨🌙 I just drew a secret sky note for you in our Shared Midnight Sky Gallery! Open our special page or check out the doodle I'm sending 💌`;
    const offscreen = buildCompositedCanvas(1000);
    const blob = await new Promise((res) => offscreen.toBlob(res, 'image/jpeg', 0.9));
    if (blob) {
      const file = new File([blob], 'Saizzu-Sky-Doodle.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text, title: 'A Sky Doodle for You ✨' });
          setStatus('Sky doodle shared! 💌');
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
        }
      }
    }
    await downloadToPhone();
    setStatus('Doodle saved! Attach it in WhatsApp 📎');
    window.open(
      `https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const btn =
    'px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed';
  const btnIdle = 'bg-white/10 border-white/20 text-white hover:bg-white/20';

  return (
    <section
      id="sky-doodle"
      data-testid="sky-doodle-section"
      className="section-dark py-14 sm:py-24 px-3 sm:px-6 relative overflow-hidden text-center scroll-mt-12"
    >
      <div className="max-w-3xl mx-auto relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-2 sm:mb-3"
        >
          <span className="pill-badge pill-badge-rose text-xs">
            <span>🖌️</span> MIDNIGHT SKY DOODLE PAD
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white dark:text-gradient-gold mb-2 sm:mb-3 drop-shadow-sm"
        >
          {config.title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="font-hand text-lg sm:text-xl text-white/90 dark:text-warm-200 mb-8 sm:mb-10 max-w-lg"
        >
          {config.subtitle}
        </motion.p>

        <div className="w-full rounded-3xl p-4 sm:p-6 bg-stone-950/75 backdrop-blur-md text-white dark:bg-slate-900/75 dark:text-rose-100 border border-white/20 dark:border-indigo-400/25 shadow-2xl relative">
          {/* Floating Confirmation Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                data-testid="sky-doodle-toast"
                className="mb-4 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500/90 via-pink-500/90 to-amber-500/90 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-rose-950/40 border border-white/30"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5" data-testid="sky-doodle-colors">
              {config.brushColors.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  aria-label={c.name}
                  data-testid={`sky-doodle-color-${c.name.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => {
                    setColor(c.hex);
                    setSticker(null);
                  }}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-transform ${
                    !sticker && color === c.hex
                      ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-stone-950'
                      : 'hover:scale-105'
                  }`}
                  style={{ background: c.hex, boxShadow: `0 0 14px ${c.hex}` }}
                />
              ))}
            </div>
            <div
              className="flex rounded-xl overflow-hidden border border-white/20"
              data-testid="sky-doodle-size-toggle"
            >
              {[
                ['fine', 'Fine'],
                ['thick', 'Glow Thick'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`sky-doodle-size-${key}`}
                  onClick={() => setSize(key)}
                  className={`px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                    size === key
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-4" data-testid="sky-doodle-stickers">
            <span className="text-xs font-mono uppercase tracking-wider text-white/60 mr-1">
              Stickers
            </span>
            {config.stickers.map((st) => (
              <button
                key={st.name}
                type="button"
                title={`Place ${st.name}`}
                aria-label={`Place ${st.name}`}
                data-testid={`sky-doodle-sticker-${st.name.toLowerCase()}`}
                onClick={() =>
                  setSticker(
                    sticker?.sticker === st.emoji ? null : { sticker: st.emoji, glow: st.glow }
                  )
                }
                className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all active:scale-90 ${
                  sticker?.sticker === st.emoji
                    ? 'bg-rose-500/80 border-rose-300 scale-110 shadow-lg shadow-rose-500/40'
                    : 'bg-white/10 border-white/20 hover:bg-white/20'
                }`}
              >
                {st.emoji}
              </button>
            ))}
            <div
              className="flex rounded-xl overflow-hidden border border-white/20 ml-auto"
              data-testid="sky-doodle-sticker-size-toggle"
            >
              {[
                [false, 'Small'],
                [true, 'Big'],
              ].map(([big, label]) => (
                <button
                  key={label}
                  type="button"
                  data-testid={`sky-doodle-sticker-size-${label.toLowerCase()}`}
                  onClick={() => setStickerBig(big)}
                  className={`px-3 py-2 text-xs font-medium transition-colors ${
                    stickerBig === big
                      ? 'bg-amber-400 text-stone-950'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4" data-testid="sky-doodle-text-sticker">
            <input
              type="text"
              maxLength={14}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Type our initials, e.g. S ❤️ M"
              data-testid="sky-doodle-text-input"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 text-sm focus:outline-none focus:border-rose-300"
            />
            <button
              type="button"
              data-testid="sky-doodle-text-place"
              disabled={!customText.trim()}
              onClick={() => setSticker({ sticker: customText.trim(), glow: color, text: true })}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                sticker?.text
                  ? 'bg-rose-500/80 border-rose-300 text-white'
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }`}
            >
              Place Text ✍️
            </button>
          </div>

          <div ref={wrapRef} className="w-full">
            <canvas
              ref={canvasRef}
              data-testid="sky-doodle-canvas"
              className={`block w-full bg-[#070b19] rounded-2xl border border-rose-400/30 touch-none select-none ${
                sticker ? 'cursor-copy' : 'cursor-crosshair'
              }`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onPointerLeave={onPointerUp}
            />
          </div>

          {/* Optional Memory Caption & Artist Selector */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-4">
            <input
              type="text"
              maxLength={80}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a sweet caption (default: Drawn by Saizzu ✨)"
              data-testid="sky-doodle-caption-input"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 text-xs sm:text-sm focus:outline-none focus:border-rose-300"
            />
            <div
              className="flex rounded-xl overflow-hidden border border-white/20 shrink-0 self-center sm:self-auto"
              title="Who is drawing?"
            >
              {['Saizzu', 'Mudassir'].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setArtist(name)}
                  className={`px-3 py-2 text-xs font-medium transition-colors ${
                    artist === name
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 text-white/75 hover:bg-white/20'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
            <button
              type="button"
              data-testid="sky-doodle-undo"
              onClick={undo}
              disabled={!strokeCount}
              className={`${btn} ${btnIdle}`}
            >
              ↩️ Undo Stroke
            </button>
            <button
              type="button"
              data-testid="sky-doodle-clear"
              onClick={clear}
              disabled={!strokeCount}
              className={`${btn} ${btnIdle}`}
            >
              Clear Sky 🗑️
            </button>
            <button
              type="button"
              data-testid="sky-doodle-save-gallery"
              onClick={saveToSharedGallery}
              disabled={!strokeCount || savingToCloud}
              className={`${btn} bg-gradient-to-r from-rose-500 to-pink-600 border-rose-300/60 text-white hover:from-rose-400 hover:to-pink-500 shadow-lg shadow-rose-900/30`}
            >
              {savingToCloud ? 'Saving to Cloud ✨...' : 'Save to Gallery ✨'}
            </button>
            <button
              type="button"
              data-testid="sky-doodle-download"
              onClick={downloadToPhone}
              className={`${btn} ${btnIdle}`}
            >
              Download to Phone 📥
            </button>
          </div>

          <button
            type="button"
            data-testid="sky-doodle-send-whatsapp"
            onClick={sendToWhatsApp}
            disabled={!strokeCount}
            className="w-full mt-4 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm sm:text-base shadow-xl shadow-emerald-900/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send Sky Doodle to Mudassir on WhatsApp 💌
          </button>

          <p
            data-testid="sky-doodle-status"
            className="text-xs text-white/75 dark:text-rose-100/75 mt-2 min-h-[1rem]"
          >
            {status ||
              (strokeCount
                ? `${strokeCount} glowing mark${strokeCount > 1 ? 's' : ''} in the sky ✨`
                : sticker
                  ? `Tap anywhere in the sky to place ${sticker.sticker}`
                  : 'Start drawing with your finger or mouse ✨')}
          </p>
        </div>

        <DoodleGallery
          items={gallery}
          loading={loadingGallery}
          refreshing={refreshingGallery}
          storageMode={storageMode}
          onRefresh={() => fetchSharedGallery(true)}
          onDelete={handleDeleteDrawing}
        />
      </div>
    </section>
  );
}
