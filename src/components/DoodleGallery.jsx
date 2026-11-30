import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

const KEY = 'saizzu_doodle_gallery';
const MAX = 12;

export function loadGallery() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function persist(list) {
  let next = list;
  while (next.length) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    } catch {
      next = next.slice(0, -1);
    }
  }
  localStorage.removeItem(KEY);
  return next;
}

export function addToGallery(canvas) {
  const thumb = document.createElement('canvas');
  const w = Math.min(640, canvas.width);
  thumb.width = w;
  thumb.height = Math.round((canvas.height / canvas.width) * w);
  thumb.getContext('2d').drawImage(canvas, 0, 0, thumb.width, thumb.height);
  const item = { id: Date.now(), ts: Date.now(), src: thumb.toDataURL('image/jpeg', 0.82) };
  return persist([item, ...loadGallery()].slice(0, MAX));
}

export function removeFromGallery(id) {
  return persist(loadGallery().filter((d) => d.id !== id));
}

const fmt = (ts) => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function Viewer({ item, onClose, onDelete }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      data-testid="doodle-gallery-viewer"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-3xl p-4 bg-stone-950/95 border border-rose-400/30 text-white">
        <img src={item.src} alt="Saved sky doodle" className="w-full rounded-2xl border border-rose-400/20" />
        <p className="text-xs font-mono text-white/60 mt-3">Drawn on {fmt(item.ts)}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          <a href={item.src} download={`sky-doodle-${item.id}.jpg`} data-testid="doodle-gallery-viewer-download" className="flex-1 text-center px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm font-medium">Download 📥</a>
          <button type="button" data-testid="doodle-gallery-viewer-delete" onClick={() => onDelete(item.id)} className="flex-1 px-3 py-2.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-sm font-medium">Delete 🗑️</button>
          <button type="button" data-testid="doodle-gallery-viewer-close" onClick={onClose} className="flex-1 px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm font-medium">Close ✕</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const SLIDE_MS = 3800;

function Slideshow({ items, onClose }) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % items.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [idx, playing, items.length]);

  const item = items[idx];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="doodle-slideshow"
      className="fixed inset-0 z-50 bg-[#050816]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 text-white"
    >
      <p className="font-hand text-2xl sm:text-3xl text-amber-200 mb-4">Our Sky, Note by Note ✨</p>
      <div className="relative w-full max-w-2xl aspect-[1/0.62] rounded-3xl overflow-hidden border border-rose-400/30 shadow-[0_0_60px_rgba(251,113,133,0.35)]">
        <AnimatePresence>
          <motion.img
            key={item.id}
            src={item.src}
            alt={`Sky doodle ${idx + 1}`}
            data-testid="doodle-slideshow-image"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
      </div>
      <p data-testid="doodle-slideshow-counter" className="text-xs font-mono text-white/60 mt-3">{idx + 1} / {items.length} • {fmt(item.ts)}</p>
      <div className="flex gap-1.5 mt-3">
        {items.map((d, i) => (
          <button key={d.id} type="button" aria-label={`Go to doodle ${i + 1}`} onClick={() => setIdx(i)} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-6 bg-rose-400' : 'w-1.5 bg-white/30'}`} />
        ))}
      </div>
      <div className="flex gap-2 mt-5">
        <button type="button" data-testid="doodle-slideshow-prev" onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)} className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm">◀</button>
        <button type="button" data-testid="doodle-slideshow-toggle" onClick={() => setPlaying((p) => !p)} className="px-5 py-2.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-sm font-medium min-w-[96px]">{playing ? 'Pause ❚❚' : 'Play ▶'}</button>
        <button type="button" data-testid="doodle-slideshow-next" onClick={() => setIdx((i) => (i + 1) % items.length)} className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm">▶</button>
        <button type="button" data-testid="doodle-slideshow-close" onClick={onClose} className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm">Close ✕</button>
      </div>
    </motion.div>
  );
}

export default function DoodleGallery({ items, onChange }) {
  const [open, setOpen] = useState(null);
  const [showSlides, setShowSlides] = useState(false);

  const remove = (id) => {
    onChange(removeFromGallery(id));
    setOpen(null);
  };

  return (
    <div data-testid="doodle-gallery" className="w-full mt-6 rounded-3xl p-4 sm:p-5 text-left bg-stone-950/75 backdrop-blur-md text-white dark:bg-slate-900/75 dark:text-rose-100 border border-white/20 dark:border-indigo-400/25">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-mono uppercase tracking-wider font-bold text-amber-200">Our Sky Gallery 🖼️</p>
        <div className="flex items-center gap-3">
          {items.length > 0 && (
            <button type="button" data-testid="doodle-gallery-slideshow" onClick={() => setShowSlides(true)} className="px-3 py-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-500 text-white text-xs font-medium active:scale-95 transition-transform">
              Play Slideshow ▶
            </button>
          )}
          <span data-testid="doodle-gallery-count" className="text-[11px] font-mono text-white/60">{items.length} saved</span>
        </div>
      </div>
      {items.length === 0 ? (
        <p data-testid="doodle-gallery-empty" className="text-sm text-white/70 py-4 text-center">No doodles saved yet. Finish a sky note and tap “Save to Gallery” ✨</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x" data-lenis-prevent data-testid="doodle-gallery-strip">
          {items.map((d, i) => (
            <button
              key={d.id}
              type="button"
              data-testid={`doodle-gallery-item-${i}`}
              onClick={() => setOpen(d)}
              className="shrink-0 snap-start w-32 sm:w-40 rounded-xl overflow-hidden border border-rose-400/30 hover:border-rose-300 hover:scale-[1.03] transition-transform"
            >
              <img src={d.src} alt={`Sky doodle ${i + 1}`} className="w-full aspect-[1/0.62] object-cover" />
              <span className="block text-[10px] font-mono text-white/60 py-1 bg-black/40">{fmt(d.ts)}</span>
            </button>
          ))}
        </div>
      )}
      {createPortal(<AnimatePresence>{open && <Viewer key="viewer" item={open} onClose={() => setOpen(null)} onDelete={remove} />}{showSlides && items.length > 0 && <Slideshow key="slides" items={items} onClose={() => setShowSlides(false)} />}</AnimatePresence>, document.body)}
    </div>
  );
}
