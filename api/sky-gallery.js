// Vercel Serverless Function: Shared Multi-Device Cloud Sky Gallery
// Supports Upstash Redis / Vercel KV REST API, Firebase Realtime DB REST, or graceful local fallback.

const GALLERY_KEY = "saizzu_shared_sky_gallery";
const MAX_DRAWINGS = 30;
const MAX_IMAGE_BYTES = 450 * 1024; // 450KB limit for base64 imageData

function getStorageBackend() {
  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (kvUrl && kvToken) {
    return {
      mode: "upstash-kv",
      kvUrl: kvUrl.replace(/\/+$/, ""),
      kvToken,
    };
  }

  const firebaseUrl = process.env.FIREBASE_DB_URL;
  if (firebaseUrl) {
    return {
      mode: "firebase",
      firebaseUrl: firebaseUrl.replace(/\/+$/, ""),
    };
  }

  return { mode: "local-fallback" };
}

function normalizeDrawings(raw) {
  let list = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      list = [];
    }
  }
  if (list && !Array.isArray(list) && typeof list === "object") {
    list = Object.values(list);
  }
  if (!Array.isArray(list)) return [];

  return list
    .filter((item) => item && typeof item.imageData === "string" && item.imageData.startsWith("data:image/"))
    .slice(0, MAX_DRAWINGS);
}

async function readDrawings(backend) {
  if (backend.mode === "upstash-kv") {
    const res = await fetch(backend.kvUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${backend.kvToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["GET", GALLERY_KEY]),
    });
    if (!res.ok) {
      throw new Error(`KV read failed with status ${res.status}`);
    }
    const data = await res.json();
    return normalizeDrawings(data?.result);
  }

  if (backend.mode === "firebase") {
    const res = await fetch(`${backend.firebaseUrl}/sky_gallery.json`);
    if (!res.ok) {
      throw new Error(`Firebase read failed with status ${res.status}`);
    }
    const data = await res.json();
    return normalizeDrawings(data);
  }

  return [];
}

async function writeDrawings(backend, drawings) {
  const capped = drawings.slice(0, MAX_DRAWINGS);

  if (backend.mode === "upstash-kv") {
    const res = await fetch(backend.kvUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${backend.kvToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", GALLERY_KEY, JSON.stringify(capped)]),
    });
    if (!res.ok) {
      throw new Error(`KV write failed with status ${res.status}`);
    }
    return capped;
  }

  if (backend.mode === "firebase") {
    const res = await fetch(`${backend.firebaseUrl}/sky_gallery.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(capped),
    });
    if (!res.ok) {
      throw new Error(`Firebase write failed with status ${res.status}`);
    }
    return capped;
  }

  return capped;
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return typeof req.body === "object" ? req.body : {};
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store, max-age=0");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const backend = getStorageBackend();

  if (req.method === "GET") {
    if (backend.mode === "local-fallback") {
      return res.status(200).json({
        drawings: [],
        storageMode: "local-fallback",
      });
    }

    try {
      const drawings = await readDrawings(backend);
      return res.status(200).json({
        drawings,
        storageMode: backend.mode,
      });
    } catch (err) {
      return res.status(200).json({
        drawings: [],
        storageMode: "local-fallback",
        warning: err.message,
      });
    }
  }

  if (req.method === "POST") {
    const payload = parseBody(req);
    const { id, imageData, caption, artist, createdAt } = payload;

    if (typeof imageData !== "string" || !/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(imageData)) {
      return res.status(400).json({
        error: "Invalid imageData. Expected a base64 data:image/ URL.",
      });
    }

    const byteLength = Buffer.byteLength(imageData, "utf8");
    if (byteLength > MAX_IMAGE_BYTES) {
      return res.status(413).json({
        error: "Drawing image exceeds the 450KB cloud storage limit.",
      });
    }

    const newDrawing = {
      id: String(id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`).slice(0, 80),
      imageData,
      caption: String(caption || "Drawn by Saizzu ✨").trim().slice(0, 140) || "Drawn by Saizzu ✨",
      artist: String(artist || "Saizzu").trim().slice(0, 40) || "Saizzu",
      createdAt: createdAt ? String(createdAt) : new Date().toISOString(),
    };

    if (backend.mode === "local-fallback") {
      return res.status(200).json({
        success: true,
        drawings: [newDrawing],
        storageMode: "local-fallback",
      });
    }

    try {
      const existing = await readDrawings(backend);
      const deduped = existing.filter((item) => String(item.id) !== String(newDrawing.id));
      const updated = await writeDrawings(backend, [newDrawing, ...deduped].slice(0, MAX_DRAWINGS));

      return res.status(200).json({
        success: true,
        drawings: updated,
        storageMode: backend.mode,
      });
    } catch (err) {
      return res.status(500).json({
        error: `Unable to save drawing to cloud gallery: ${err.message}`,
      });
    }
  }

  if (req.method === "DELETE") {
    const payload = parseBody(req);
    const targetId = req.query?.id || payload?.id;
    if (!targetId) {
      return res.status(400).json({ error: "Missing drawing id." });
    }

    if (backend.mode === "local-fallback") {
      return res.status(200).json({
        success: true,
        drawings: [],
        storageMode: "local-fallback",
      });
    }

    try {
      const existing = await readDrawings(backend);
      const updated = await writeDrawings(
        backend,
        existing.filter((item) => String(item.id) !== String(targetId))
      );
      return res.status(200).json({
        success: true,
        drawings: updated,
        storageMode: backend.mode,
      });
    } catch (err) {
      return res.status(500).json({
        error: `Unable to delete drawing: ${err.message}`,
      });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
