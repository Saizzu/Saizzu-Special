// Vercel Serverless Function: Live Occasion-Based Urdu Shayari Fetcher
// Supports ?occasion=nov15 | monthly15 | sunday&seed=...

const FALLBACK_SHAYARIS = {
  nov15: [
    {
      id: "nov15-1",
      urduText: "ہزاروں چہروں میں اک تم ہی پر دل آ گیا ہے\nپندرھویں نومبر نے میری دنیا کو سجا دیا ہے",
      poet: "مدثر (برائے سائضو)"
    },
    {
      id: "nov15-2",
      urduText: "تم مری روح میں یوں اتر گئے ہو جیسے دعا\nہر پندرھویں نومبر دل دیتا ہے شکرانے کی صدا",
      poet: "مدثر"
    },
    {
      id: "nov15-3",
      urduText: "تیرے آنے سے بدل گئی مری قسمت کی ہر اک لکیر\nتو مری روحِ من ہے، تو ہی مری سب سے حسیں تقدیر",
      poet: "انتخابِ عشق"
    },
    {
      id: "nov15-4",
      urduText: "دل کی دھڑکن بھی تری یاد سے اب چلتی ہے\nیہ محبت ہے جو ہر روز نیا روپ بدلتی ہے",
      poet: "پروین شاکر"
    },
    {
      id: "nov15-5",
      urduText: "ہم نے ہر لمحہ ترے نام محبت لکھی\nاپنے جینے کی ترے دم سے ضرورت لکھی",
      poet: "محسن نقوی"
    }
  ],
  monthly15: [
    {
      id: "pamper-1",
      urduText: "تیری ہر اک تھکن مری باہوں میں ڈھل جائے\nدعا ہے مری کہ ترے لبوں پر ہنسی کھل جائے",
      poet: "سکونِ جاں"
    },
    {
      id: "pamper-2",
      urduText: "غم نہ کر جان، میں ہر پل ترے سنگ رہتا ہوں\nتیری خاموشیوں کا بھی درد سمجھتا ہوں",
      poet: "مدثر"
    },
    {
      id: "pamper-3",
      urduText: "ہاتھوں میں ہاتھ لیے خواب ترا بن جاؤں\nتو تھکے جب بھی تری روح کا درماں بن جاؤں",
      poet: "انتخابِ راحت"
    },
    {
      id: "pamper-4",
      urduText: "تجھ سے ہی سارا سکوں، تجھ سے ہی آرام مرا\nتیری مسکان رہے سلامت، یہی ہر صبح و شام مرا",
      poet: "وفا کا سندیسہ"
    },
    {
      id: "pamper-5",
      urduText: "آنکھیں بند کر کے ترے درد چرانے آؤں\nتجھ کو دنیا کی ہر اک فکر بھلانے آؤں",
      poet: "عزمِ محبت"
    }
  ],
  sunday: [
    {
      id: "sun-1",
      urduText: "اتوار کی دھوپ بھی تجھ سے ہی حسیں لگتی ہے\nتیری مسکان مری روح کو چین بخشتی ہے",
      poet: "مدثر"
    },
    {
      id: "sun-2",
      urduText: "ہفتے بھر کی تھکن پل میں اتر جاتی ہے\nجب تری میٹھی سی آواز ادھر آتی ہے",
      poet: "بزمِ اتوار"
    },
    {
      id: "sun-3",
      urduText: "نہ کوئی فکر نہ دنیا کا کوئی شور رہے\nکاش اتوار کا یہ وقت ترے نام رہے",
      poet: "احمد فراز"
    },
    {
      id: "sun-4",
      urduText: "تیرے ہی دم سے ہے اس چھٹی کی رونق قائم\nتجھ کو تکتے ہوئے گذرے مرا اتوار دائم",
      poet: "انتخابِ محبت"
    },
    {
      id: "sun-5",
      urduText: "اک مسکراہٹ تری سو رنگ جگا دیتی ہے\nویران سے آنگن کو گلزار بنا دیتی ہے",
      poet: "فیض احمد فیض"
    }
  ]
};

const URL_SOURCES = {
  nov15: [
    "https://www.rekhta.org/tags/ishq-shayari/couplets?lang=ur",
    "https://www.rekhta.org/tags/mohabbat-shayari/couplets?lang=ur"
  ],
  monthly15: [
    "https://www.rekhta.org/tags/sukoon-shayari/couplets?lang=ur",
    "https://www.urdupoint.com/poetry/romantic-poetry.html"
  ],
  sunday: [
    "https://www.rekhta.org/tags/mohabbat-shayari/couplets?lang=ur",
    "https://www.urdupoint.com/poetry/romantic-poetry.html"
  ]
};

function cleanUrduText(html) {
  return html
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function extractUrduCouplets(html) {
  const couplets = [];
  // Match potential Urdu blocks
  const urduRegex = /[\u0600-\u06FF\s،۔؟!؛]+/g;
  
  // Rekhta couplet pattern search
  const cMatches = html.match(/<div[^>]*class="[^"]*c-s[^"]*"[^>]*>([\s\S]*?)<\/div>/gi) ||
                   html.match(/<p[^>]*class="[^"]*c-c[^"]*"[^>]*>([\s\S]*?)<\/p>/gi) ||
                   html.match(/<div[^>]*class="[^"]*sher[^"]*"[^>]*>([\s\S]*?)<\/div>/gi);

  if (cMatches && cMatches.length > 0) {
    for (const block of cMatches) {
      const text = cleanUrduText(block);
      const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 8 && /[\u0600-\u06FF]/.test(l));
      if (lines.length >= 2) {
        couplets.push({
          urduText: `${lines[0]}\n${lines[1]}`,
          poet: "ریختہ لائیو"
        });
      }
    }
  }

  return couplets;
}

export default async function handler(req, res) {
  // CORS & caching headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const occasion = (req.query?.occasion || "nov15").toLowerCase();
  const validOccasion = ["nov15", "monthly15", "sunday"].includes(occasion) ? occasion : "nov15";
  const fallbacks = FALLBACK_SHAYARIS[validOccasion] || FALLBACK_SHAYARIS.nov15;

  let liveCouplets = [];
  const sources = URL_SOURCES[validOccasion] || [];

  for (const targetUrl of sources) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4500);

      const response = await fetch(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "ur,en;q=0.9"
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const html = await response.text();
        const extracted = extractUrduCouplets(html);
        if (extracted && extracted.length > 0) {
          liveCouplets.push(...extracted);
          break; // Got live couplets
        }
      }
    } catch (err) {
      // Continue to next or fallback
    }
  }

  const combined = liveCouplets.length > 0 ? liveCouplets : fallbacks;
  
  // Format result
  const shayaris = combined.map((item, idx) => ({
    id: item.id || `${validOccasion}-live-${idx}`,
    urduText: item.urduText,
    poet: item.poet || "شاعرِ رومان"
  }));

  return res.status(200).json({
    occasion: validOccasion,
    source: liveCouplets.length > 0 ? "live_rekhta_urdupoint" : "curated_nastaliq_vault",
    count: shayaris.length,
    shayaris
  });
}
