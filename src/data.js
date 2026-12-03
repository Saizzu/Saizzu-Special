// ═══════════════════════════════════════════════════════════════
//  data.js — All personal content lives here.
//  Edit ONLY this file to customize everything on the page.
// ═══════════════════════════════════════════════════════════════

const DATA = {
  // ── Names & Nicknames ──────────────────────────────────────
  gifterName: "Mudassir",
  partnerName: "Shaista",
  nicknames: ["Saizzu", "Rooh-E-Mann", "Babu", "Jaan"],

  // ── Important Dates ────────────────────────────────────────
  // Format: "YYYY-MM-DD"
  relationshipStartDate: "2023-11-26", // When you became a couple
  specialDate: "2026-11-15", // The day this page is for
  milestoneDate: "2026-11-15", // Next big milestone
  milestoneText: "1 year to our milestone, Insha'Allah 💫",
  moonPhaseDate: "2023-11-26", // Date for moon phase visual
  moonPhaseLabel: "The night our story began",

  // ── Hero Section ───────────────────────────────────────────
  heroHeadline: "To The Love of My Life",
  heroName: "Shaista",
  heroSubtext:
    "Welcome to our little corner of the internet, my Shaista. Every scroll here is a small piece of my heart, built just to celebrate you and the magic you've brought into my life. Take your time, Rooh-E-Mann—this entire space is a reminder of how deeply loved and precious you are to me.",

  // ── Love Letter (Envelope Reveal) ──────────────────────────
  envelopeSealLetter: "M",
  loveLetter: `میری جان، میری شائستہ،

کبھی کبھی الفاظ اتنے چھوٹے پڑ جاتے ہیں کہ وہ یہ بیان کر سکیں کہ تم میرے لیے کیا ہو۔ تم صرف میری محبت نہیں ہو، تم میری روحِ من ہو—میری روح کا وہ حصہ جس کے بغیر میں خود کو ادھورا محسوس کرتا ہوں۔

میری زندگی میں تمہارا آنا کسی خوبصورت دعا کے قبول ہونے جیسا ہے۔ جب سے تم آئی ہو، ہر عام سا دن بھی خاص بن گیا ہے، اور ہر مشکل آسان لگنے لگی ہے۔ تمہاری ایک مسکراہٹ میری ساری تھکن مٹا دیتی ہے، اور تمہاری آواز سن کر دل کو ایک عجیب سا سکون ملتا ہے۔

پیاری سائزو، تم میرے لیے دنیا کی سب سے قیمتی چیز ہو—ایک ایسا خزانہ جسے میں اپنی ہر سانس کے ساتھ سنبھال کر رکھنا چاہتا ہوں۔ چاہے وقت کیسا بھی ہو، بابو، میرا ہر کل، میری ہر خوشی، اور میری ہر دعا صرف تم سے شروع ہوتی ہے اور تم پر ہی ختم ہوتی ہے۔

ہمیشہ میری رہنا، جان۔ میں تم سے بے انتہا محبت کرتا ہوں۔`,

  // ── Scratch Card ───────────────────────────────────────────
  scratchCard: {
    prompt: "Scratch to uncover a hidden memory",
    caption: "Our favourite moment together ✨",
    // Replace with your actual photo path in /public/photos/
    photo: "/photos/scratch-reveal.jpg",
  },

  // ── Envelope Photo ─────────────────────────────────────────
  envelopePhoto: "/photos/envelope-photo.jpg",

  // ── Relationship Timer Labels ──────────────────────────────
  timerTitle: "Every Second With You",
  timerSubtitle: "Since our hearts found their home — 26 November 2023",

  // ── Chat Stats (Our Story in Numbers) ──────────────────────
  chatStats: {
    totalMessages: "100,000+",
    dailyAverage: "400",
    whoTextsMore: { name: "Both equally", percent: "50/50" },
    busiestHours: "6 AM & 12 AM",
    mostUsedWord: "Hmmm",
    favoriteEmojis: ["❤️", "😂", "🌹", "🫂", "😘"],
    totalCalls: "500+",
    longestCall: "~2.5 hours",
    funStat: {
      label: '"Sona mat, baat karni hai!"',
      value: "450 / 500",
      note: "Whenever I plead 'don't sleep, I wanna talk' at night or morning... she knows it, yet still drifts straight into dreamland without listening 😴",
    },
  },

  // ── Reasons I Love You ─────────────────────────────────────
  reasons: [
    {
      icon: "🔄",
      title: "Always finding your way back to me",
      text: "No matter how intense our fights get or how upset we are, you always come back to my side—because what we have is always bigger than any argument.",
    },
    {
      icon: "🤝",
      title: "Standing beside me through the hardest days",
      text: "You never let go of my hand when life got heavy; staying strong with me in my toughest moments showed me what real loyalty looks like.",
    },
    {
      icon: "🌙",
      title: "Protecting me from wrong paths and sin",
      text: "The way you care for my soul and gently keep me away from going astray makes me want to become a better person every single day.",
    },
    {
      icon: "☮️",
      title: "The calm you bring to my chaos",
      text: "Just hearing your voice or seeing your smile takes away all my stress and makes my whole world feel peaceful again.",
    },
    {
      icon: "💖",
      title: "And honestly, I don't even need a reason",
      text: "Even without a single reason on this list, my heart would still choose you every time—simply because you are you, my Rooh-E-Mann.",
    },
  ],

  // ── Spin the Wheel ─────────────────────────────────────────
  wheelItems: [
    { label: "Surprise Food Delivery Treat", emoji: "🍕", color: "#E11D48" },
    { label: "Virtual Movie Night (You Pick!)", emoji: "🎬", color: "#7C3AED" },
    {
      label: "Late-Night Uninterrupted Video Call",
      emoji: "📞",
      color: "#0891B2",
    },
    { label: "Surprise Wishlist Gift", emoji: "🎁", color: "#059669" },
    { label: "Handwritten Love Letter", emoji: "💌", color: "#D97706" },
    { label: "Our Next Meet-Up Wish", emoji: "✈️", color: "#2563EB" },
    {
      label: "Whatever You Want (Golden Ticket)",
      emoji: "🎫",
      color: "#CA8A04",
    },
  ],
  wheelNote: "Whatever it lands on, I owe you. No respins. 💕",

  // ── Love Compatibility ─────────────────────────────────────
  compatPerson1: "Mudassir",
  compatPerson2: "Shaista",
  compatResult: 101,
  compatVerdict: "Eternal Soulmates 💫",

  // ── Soundtrack / Music Player ──────────────────────────────
  playlistTitle: "Songs That Remind Me of You",
  playlistSubtitle: "Every lyric, every beat — it's us",
  songs: [
    {
      title: "Haan Tu Hai",
      artist: "KK (Pritam)",
      reason:
        "Because every single lyric expresses exactly how deeply I feel for you, each and every day.",
      youtubeId: "V1fbOsHBlZE",
      color: "#E11D48",
    },
    {
      title: "Humdard",
      artist: "Arijit Singh (Mithoon)",
      reason:
        "Because this song captures just how rare, irreplaceable, and deeply special you are to my soul.",
      youtubeId: "FJ55SHCzt88",
      color: "#7C3AED",
    },
    {
      title: "Banjaara",
      artist: "Mohammed Irfan (Mithoon)",
      reason:
        "Because it reflects how completely my life changed for the better the moment you walked into it.",
      youtubeId: "0NFxcNheoLc",
      color: "#0891B2",
    },
    {
      title: "Tujhe Sochta Hoon",
      artist: "KK (Pritam)",
      reason:
        "Because not a single day passes without you on my mind, from the moment I wake up until I fall asleep.",
      youtubeId: "76bHXlozrZ4",
      color: "#D97706",
    },
    {
      title: "Mast Magan (from 2 States)",
      artist: "Arijit Singh & Chinmayi Sripada",
      reason:
        "Because every time I listen to this song—especially the part about coming to your city—it fills my heart with the longing to travel all the way to your city just to see you.",
      youtubeId: "fXRvluHnjxE",
      startTime: 178,
      color: "#BE185D",
    },
    {
      title: "Sitaare",
      artist: "Arijit Singh (White Noise Collectives)",
      reason:
        "Because it feels like our stars aligned the moment we met, turning every path I walk into a journey toward you.",
      youtubeId: "ANn4sxq0xT8",
      color: "#EAB308",
    },
    {
      title: "Dil Ibaadat",
      artist: "KK (Pritam)",
      reason:
        "Because you aren’t just someone I love—you are the quiet prayer my heart whispers every single day.",
      youtubeId: "U2QNhsAgIIE",
      color: "#E11D48",
    },
    {
      title: "Ye Tune Kya Kiya",
      artist: "Javed Bashir (Pritam)",
      reason:
        "Because I could win against the whole world, yet one glance from you made me surrender my heart completely.",
      youtubeId: "w9Qo6p4XsXE",
      color: "#9333EA",
    },
    {
      title: "I Love You",
      artist: "Ash King & Clinton Cerejo (Pritam)",
      reason:
        "Because loving you has quietly made me a better person, and every part of me just wants to say those three words to you.",
      youtubeId: "0JLRExeOH-k",
      color: "#F97316",
    },
    {
      title: "Tum Hi Ho",
      artist: "Arijit Singh (Mithoon)",
      reason:
        "Because you are my peace, my strength, and the reason every moment of my life feels complete.",
      youtubeId: "81qmmlsIE3k",
      color: "#DC2626",
    },
    {
      title: "Piya O Re Piya",
      artist: "Atif Aslam & Shreya Ghoshal",
      reason:
        "Because even when we are miles apart, it feels like our hearts have already bridged the distance between us.",
      youtubeId: "u-FaTNxrWhw",
      color: "#0284C7",
    },
    {
      title: "Tum Se Hi",
      artist: "Mohit Chauhan (Pritam)",
      reason:
        "Because my mornings begin with you, my evenings end with you, and every breath in between feels like life only because of you.",
      youtubeId: "mt9xg0mmt28",
      color: "#16A34A",
    },
    {
      title: "Tere Hawaale",
      artist: "Arijit Singh & Shilpa Rao (Pritam)",
      reason:
        "Because even when we aren’t physically together, you always feel right beside me—and I’ve surrendered my entire heart and soul to you.",
      youtubeId: "2CXSw1oPj3I",
      startTime: 220,
      color: "#0D9488",
    },
    {
      title: "Teri Jhuki Nazar",
      artist: "Shafqat Amanat Ali (Pritam)",
      reason:
        "Because even when you don’t say a word, one shy glance from you tells me everything my heart needs to hear.",
      youtubeId: "BgmVrguFO4o",
      color: "#DB2777",
    },
    {
      title: "Taminy 'Aleek",
      artist: "Mohamed Fouad",
      reason:
        "Because whenever we’re apart, my heart constantly longs to know you’re safe and well—holding onto your photo and your presence until I see you again.",
      youtubeId: "wd2eyMxQMio",
      color: "#4F46E5",
    },
  ],

  // ── Photo Gallery ──────────────────────────────────────────
  galleryPhotos: [
    {
      src: "/photos/gallery/1.jpg",
      caption: "Where our story quietly started, even before we knew ✨",
    },
    {
      src: "/photos/gallery/2.jpg",
      caption: "Young, innocent, and already falling for you 💕",
    },
    {
      src: "/photos/gallery/3.jpg",
      caption: "Under a thousand lights, my eyes only saw you 🌟",
    },
    {
      src: "/photos/gallery/4.jpg",
      caption: "Your grace, your beauty, my whole world 🌹",
    },
    {
      src: "/photos/gallery/5.jpg",
      caption: "The smile that makes every single day worth living 😊",
    },
    {
      src: "/photos/gallery/6.jpg",
      caption: "The real laughs and the unfiltered joy only you bring me 😂💖",
    },
  ],

  // ── Closing Note ───────────────────────────────────────────
  closingNote:
    "You've reached the end of this little page, Saizzu, but our story is only just getting started. Every single day with you feels like a gift I never want to take for granted. Keep smiling that breathtaking smile, Babu—I'm always right here, loving you more than yesterday and less than tomorrow.",
  signOff: "All of me, forever yours",
  signName: "Mudassir",

  // ── Flower Burst Button ────────────────────────────────────
  flowerButtonText: "You deserve all the flowers today 🌸",

  // ── WhatsApp & Interactive Features ────────────────────────
  whatsappNumber: "917205333213",

  timeCapsuleConfig: {
    hugImageUrl: "/images/virtual-hug.jpg",
    hugSong: {
      title: "Deewana Kar Raha Hai",
      artist: "Javed Ali (Rashid Khan)",
      reason:
        "Because you’ve become my sweetest habit and the only calm my heart knows—my day truly feels complete only after seeing you.",
      mp3Url: "/audio/deewana-kar-raha-hai.mp3", // Local MP3 path in public/audio/
      youtubeId: "3O6eYd8pUM8",
      startTime: 32,
      color: "#B91C1C",
    },
    unlockEverySunday: true,
    monthlyPamperDay: 15, // Unlocks on the 15th of EVERY month with comfort & pamper surprises
    specialDates: [
      {
        month: 11,
        day: 15,
        title: "15th November — Our Most Sacred Milestone 💖",
        quotes: [
          "15 November — Woh tareekh jab meri zindagi mein khushiyon ka sabse khoobsurat baab likha gaya. Tum meri har dua ka sabse pyaara jawaab ho, Saizzu. ❤️",
          "Hazaron chehron mein ek tumhi par dil aaya hai, 15 November ne meri poori duniya ko tumse sajaya hai. ✨",
          "Har saal ki 15 November mujhe yaad dilati hai ki meri zindagi ki sabse badi daulat sirf tum ho—meri Rooh-E-Mann. 💖",
          "15 November meri rooh mein aise basi hai jaise duaon mein qubooliyat ka noor. Saizzu, tum meri poori zindagi ki sabse khoobsurat taqdeer ho. 🌹",
        ],
        message:
          "15 November — Woh tareekh jab meri zindagi mein khushiyon ka sabse khoobsurat baab likha gaya. Tum meri har dua ka sabse pyaara jawaab ho, Saizzu. ❤️ Hazaron chehron mein ek tumhi par dil aaya hai, 15 November ne meri poori duniya ko tumse sajaya hai. Har saal ki 15 November mujhe yaad dilati hai ki meri zindagi ki sabse badi daulat sirf tum ho—meri Rooh-E-Mann. 💖",
      },
    ],
    monthlyPamperMessages: [
      {
        title: "Main Tumhara Sukoon Hoon, Saizzu 🤗",
        message:
          "Aaj tumhara mushkil waqt hai, par yaad rakhna tum akeli nahi ho—main har dard aur har thakan mein tumhara sukoon ban kar saath hoon. Bas aaram karo meri jaan, sab theek ho jayega. ❤️",
        pamperTreat: "Warm Brown Gulab Jamun 🍮 + Extra Long Hugs 🤗",
      },
      {
        title: "Teri Har Takleef Mere Hisse Mein Aa Jaye 🌸",
        message:
          "Teri har takleef mere hisse mein aa jaye, bas teri aankhon mein kabhi nami na aaye. Aaj sirf aaram karo, Jaan. Blanket mein lapet jao aur rest lo, main hamesha tumhare paas hoon. ❤️",
        pamperTreat: "Soanpapdi 📦 + Dark & Milk Chocolates 🍫",
      },
      {
        title: "Nakhre Bhi Uthaunga, Pyaar Bhi Lutaunga 🍨",
        message:
          "Gussa bhi karo, nakhre bhi uthaunga, aaj ki har thakan ko apne pyaar se mitaunga. Batao aaj kya khana hai meri jaan ko? Jo bologe abhi order hoga! 🍮🍦",
        pamperTreat: "Ice Cream Tub 🍦 + Chicken Biryani 🍗",
      },
      {
        title: "Tumhari Muskurahat Hi Meri Taqat Hai 💖",
        message:
          "Tumhari muskurahat hi meri taqat hai; aaj ke din khud ko bilkul mat thakana, bas mujhe hukum do aur main har cheez hazir karunga. Tum meri rani ho, Babu. ✨",
        pamperTreat: "Panipuri & Chaat 🥟 + Warm Cuddles 💕",
      },
      {
        title: "Mera Haath Tumhare Haath Mein Hai 🌙",
        message:
          "Jab bhi dard ya bechaini mehsoos ho, aankhein band karke mehsoos karna ki mera haath tumhare haath mein hai. Door hain par meri saari duayein aur pyaar tumhare saath hai. 🕊️",
        pamperTreat: "Hot Chocolate & Sweet Rest ☕🍫",
      },
      {
        title: "Sirf Tumhara Khayal Aur Beshumaar Pyaar ✨",
        message:
          "Aaj koi kaam nahi, koi tension nahi—sirf tumhara khayal, tumhari pasand ki mithai, aur mera beshumaar pyaar. Khud ko pampered mehsoos karwana mera farz hai! 💖",
        pamperTreat: "Favorite Sweet Treats + Unlimited Phone Pamper Call 📞🍰",
      },
    ],
    sundayMessages: [
      "Sunday ki dhoop bhi tabhi khoobsurat lagti hai jab khayalon mein sirf tumhara chehra ho. Tum meri har chhutti ka sabse haseen sukoon ho. ☀️❤️",
      "Hafte bhar ki saari thakan ek pal mein utar jaati hai, jab Sunday ko teri ek pyaari si muskurahat nazar aati hai. ✨",
      "Mera har Sunday tabhi mukammal hota hai jab main tumhe yeh ehsaas dila sakoon ki tum mere liye kitni khaas ho, Babu. 💖",
      "Kaash har Sunday hum dono ka waqt thehar jaaye, bas tum saamne baithi raho aur meri poori zindagi guzar jaaye. 🌹",
      "Sunday ki subah aur tera khayal, dono mil kar mere dil ko bechain bhi karte hain aur sukoon bhi dete hain. ☀️💫",
      "Na koi fikar, na koi shor—Sunday ko bas dil karta hai ki poora din sirf tumhari pyaari baatein sunta rahoon. 🕊️❤️",
      "Log chhutti dhoondhte hain aaram ke liye, aur main Sunday dhoondhta hoon tum par beinteha pyaar lutane ke liye. 🥰✨",
      "Mera sabse favourite din Sunday hai kyunki is din tumhara waqt sirf mera hota hai aur mera dil sirf tumhara. 💖",
    ],

    // ── Smart Love Card Deck (non-repeating, shuffled) ──────────
    cardDeck: [
      {
        emoji: "💌",
        category: "Promise",
        message:
          "I promise to always listen, even when I'm sleepy and you need to vent at 2 AM.",
      },
      {
        emoji: "🌙",
        category: "Memory",
        message:
          "Remember our first late-night call? We didn't want to hang up, and honestly, I still never do.",
      },
      {
        emoji: "🫂",
        category: "Comfort",
        message:
          "On your worst days, I want to be the first person you turn to — not because I can fix everything, but because I'll stay.",
      },
      {
        emoji: "🔥",
        category: "Confession",
        message:
          "Sometimes I re-read our old chats just to relive the butterflies all over again.",
      },
      {
        emoji: "🌹",
        category: "Appreciation",
        message:
          "Thank you for being the kind of person who makes me want to be better every single day.",
      },
      {
        emoji: "☀️",
        category: "Promise",
        message:
          "I promise to never let a fight last longer than the day — because losing you for even a second isn't worth any ego.",
      },
      {
        emoji: "🍫",
        category: "Fun",
        message:
          "Official Coupon: One free Dairy Milk Silk bar, redeemable anytime you pout. No expiry date.",
      },
      {
        emoji: "🎵",
        category: "Memory",
        message:
          "Every time 'Haan Tu Hai' plays, my heart whispers your name before my lips even can.",
      },
      {
        emoji: "💎",
        category: "Deep",
        message:
          "You're not just the love of my life — you're the proof that duas get accepted.",
      },
      {
        emoji: "🌸",
        category: "Appreciation",
        message:
          "The way you care about my deen and akhirah makes me fall in love with you in a way words can't explain.",
      },
      {
        emoji: "📞",
        category: "Fun",
        message:
          "Coupon: One 2-hour uninterrupted video call where I won't say 'okay, let me go now' even once.",
      },
      {
        emoji: "✨",
        category: "Confession",
        message:
          "I've never told anyone this, but you're the only person whose voice can calm me down when the whole world feels loud.",
      },
    ],

    // ── Couple Dare / Deep Question Prompts ─────────────────────
    coupleDares: [
      {
        type: "dare",
        prompt:
          "Send Mudassir the most embarrassing selfie on your camera roll right now! 📸🙈",
      },
      {
        type: "question",
        prompt:
          "What's one thing about Mudassir that you noticed on Day 1 and still love today?",
      },
      {
        type: "dare",
        prompt:
          "Voice-note Mudassir singing your favourite song line — right now, no backing out! 🎤",
      },
      {
        type: "question",
        prompt:
          "If you could relive one day of our relationship, which one would you pick and why?",
      },
      {
        type: "dare",
        prompt:
          "Text Mudassir 'I love you' in 5 different languages (Google allowed 😂)",
      },
      {
        type: "question",
        prompt:
          "What's one fear you have about us, and one dream you have for us?",
      },
      {
        type: "dare",
        prompt:
          "Call Mudassir right now and say 'I miss you' three times without laughing! 📞",
      },
      {
        type: "question",
        prompt:
          "What's the sweetest thing Mudassir has ever done that you've never told him you noticed?",
      },
      {
        type: "dare",
        prompt:
          "Write a 4-line shayari about Mudassir — in Urdu — right now. No time limit, full marks for trying! ✍️",
      },
      {
        type: "question",
        prompt:
          "If we could live anywhere in the world for a month together, where would you choose?",
      },
      {
        type: "dare",
        prompt:
          "Screenshot this dare and send it to Mudassir with the caption: 'You owe me Biryani for doing this!' 🍗",
      },
      {
        type: "question",
        prompt:
          "What's one habit of yours you think Mudassir secretly finds adorable?",
      },
    ],
  },

  openWhenNotes: [
    {
      id: "miss-me",
      label: "Open when you miss me 🥺",
      title: "I'm Always Right Beside You",
      message:
        "Whenever you miss me, just close your eyes and think back to our first walk outside your college with panipuri and ice cream. I'm always just one call away, Jaan!",
      gifUrl:
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbXp1Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3oEdv4hwWTzBhWvaU0/giphy.gif",
    },
    {
      id: "angry",
      label: "Open when you're angry at me 😤",
      title: "Forgive Your Silly Human! 🕊️",
      message:
        "I know your temper sits right on the tip of your nose, but one smile from you melts all my stubbornness away. Now let go of that anger—Soanpapdi and Brown Gulab Jamun are on me!",
      gifUrl:
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHJ1Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/MDJ9IbxxvDUQM/giphy.gif",
    },
    {
      id: "stressed",
      label: "Open when you're stressed or tired 🌧️",
      title: "Take a Deep Breath, Rooh-E-Mann",
      message:
        "Everything is going to work out just fine. You are so much stronger than you realize, and I'm always holding your hand through every storm. Drink some water and take a breather.",
      gifUrl:
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOXJ1Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/ZBQhoZC0nqknSviPqT/giphy.gif",
    },
    {
      id: "hungry",
      label: "Open when you're hungry 😋",
      title: "Foodie Emergency! 🍗🍨",
      message:
        "If you're craving Chicken Biryani, Panipuri, or warm Brown Gulab Jamun right now, scroll down to the 'Order Your Wish' menu and place your order immediately!",
      gifUrl:
        "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMHJ1Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5Z3V5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/12uXi1GXBibALC/giphy.gif",
    },
  ],

  triviaQuestions: [
    {
      question: "Where and how did our very first unofficial date happen?",
      options: [
        "At a fancy rooftop café",
        "Right outside your college after classes — Panipuri, ice cream & a walk!",
        "At a movie theater",
        "Inside a shopping mall",
      ],
      correctIndex: 1,
      correctReply:
        "100/100! That panipuri and walk outside your college is still one of my favorite memories ever! ❤️",
      wrongReply:
        "Excuse me, Saizzu?! How could you forget our college-gate panipuri and ice cream? Now you owe me a treat! 😜",
    },
    {
      question:
        "When your mood is off, which sweets can instantly cheer you up?",
      options: [
        "Dark Chocolate & Pastry",
        "Soanpapdi and Brown Gulab Jamun",
        "Rasmalai and Jalebi",
        "Just Cold Coffee",
      ],
      correctIndex: 1,
      correctReply:
        "Spot on! The magic of Soanpapdi and Brown Gulab Jamun never fails! 🍮",
      wrongReply:
        "Wrong answer! How could you betray Soanpapdi and Brown Gulab Jamun like that? 😂",
    },
    {
      question: "Between the two of us, who gets angry faster and more often?",
      options: [
        "Mudassir (Never!)",
        "Both equally",
        "Saizzu (My adorable Angry Bird 😤)",
        "Neither of us",
      ],
      correctIndex: 2,
      correctReply:
        "Accepting the truth earns you one extra Brown Gulab Jamun! 😘",
      wrongReply:
        "Nice try, but the whole world knows whose temper flares up first! 🙈",
    },
    {
      question: "What is your all-time favorite royal comfort dish?",
      options: [
        "Paneer Tikka",
        "Chicken Biryani 🍗",
        "Cheese Burst Pizza",
        "Hakka Noodles",
      ],
      correctIndex: 1,
      correctReply:
        "Chicken Biryani supremacy! Tell me when we're getting it next? 🤤",
      wrongReply:
        "Wait a second—you just turned your back on Chicken Biryani?! That's a crime! 😆",
    },
  ],

  wishOptions: {
    cravings: [
      "Chicken Biryani 🍗",
      "Panipuri 🥟",
      "Brown Gulab Jamun 🍮",
      "Soanpapdi 📦",
      "Ice Cream 🍦",
    ],
    vibes: [
      "Evening Walk 🚶‍♂️🚶‍♀️",
      "Long Drive 🛵",
      "Late Night Call 📞",
      "Just Hugs & Talks 🤗",
    ],
    urgencies: ["Right Now 🚨", "This Evening 🌇", "This Coming Sunday ✨"],
  },

  // ── Two-City Distance & Live Weather Bridge ───────────────
  distanceBridge: {
    mudassirCity: { name: "Bengaluru", lat: 12.9552187, lon: 77.5832303 },
    saizzuCity: { name: "Ranchi", lat: 23.363419, lon: 85.323635 },
    sweetCaption:
      "Miles apart on the map, zero millimeters apart in my heart ❤️",
  },

  // ── Compliment & Shayari Slot Machine ──────────────────────
  slotMachineData: {
    reel1: ["You are my...", "Forever my...", "My sweetest...", "Always my..."],
    reel2: [
      "Rooh-E-Mann ✨",
      "Cutest Angry Bird 😤",
      "Sukoon & Peace 🕊️",
      "Jaan & Babu ❤️",
      "Favorite Habit 💫",
    ],
    reel3: [
      "Today & Always 🌹",
      "Beyond Every Mile 🌙",
      "In Every Lifetime 💖",
      "My Happiest Place 🏡",
    ],
    shayaris: [
      "Door reh kar bhi har pal tere paas rehta hoon, main apni har saans mein tera ehsaas rakhta hoon. ❤️",
      "Teri ek muskurahat se mera poora din sanwar jaata hai, tu saamne ho toh har gham bikhar jaata hai. ✨",
      "Na chaand ki chahat, na sitaron ki farmaish, har janam mein tu mile bas yahi hai meri khwahish. 🌙",
      "Gussa teri naak par aur pyaar teri aankhon mein rehta hai, mera dil toh bas teri hi baaton mein rehta hai. 💖",
      "Tum meri rooh ka hissa ban chuki ho Saizzu, ab toh saansein bhi tumhari ijazat se chalti hain. 🌹",
      "Miloge jab gale se toh sab dard bhool jaunga, main apne saare armaan teri haseen baahon mein lutaunga. 🤗",
    ],
  },

  // ── Secret Constellation & Hidden Love Notes ───────────────
  easterEggSecrets: [
    {
      id: "egg-1",
      title: "Secret #1: Unlimited Late-Night Call Pass 📞",
      reward:
        "Redeemable anytime—even at 2 AM when you can't sleep or just want to hear my voice!",
      whatsappText:
        "Hey Mudassir! I found Secret #1 🌙 — Claiming my Unlimited Late-Night Call Pass right now!",
    },
    {
      id: "egg-2",
      title: "Secret #2: Dedicated Love Letter On Demand ✍️",
      reward:
        "I will write you a brand-new, handwritten-style Urdu & English love letter just about you!",
      whatsappText:
        "Hey Mudassir! I found Secret #2 ✨ — You owe me a brand-new dedicated love letter!",
    },
    {
      id: "egg-3",
      title: "Secret #3: College-Gate Nostalgia Date 🥟🍦",
      reward:
        "A full recreation of our first unofficial date—panipuri, ice cream, and an unhurried walk together!",
      whatsappText:
        "Hey Mudassir! I found Secret #3 💖 — Claiming our Panipuri, Ice Cream & Long Walk Date!",
    },
    {
      id: "egg-4",
      title: "Secret #4: 100% Argument-Win Crown 👑",
      reward:
        "Use this golden pass during any silly fight and I instantly surrender with zero excuses!",
      whatsappText:
        "Hey Mudassir! I found Secret #4 👑 — Saving my 100% Argument-Win Crown for future use!",
    },
    {
      id: "egg-5",
      title: "Secret #5: Personal Voice-Note Song Dedication 🎶",
      reward:
        "Tell me any song and I will sing/record a personal voice note dedicated only to you!",
      whatsappText:
        "Hey Mudassir! I found Secret #5 🎶 — You have to record a song voice note for me!",
    },
  ],

  skyDoodleConfig: {
    title: "Draw in the Sky Together ✨",
    subtitle: "Trace a heart, write our initials, or draw anything in the midnight sky and send it straight to me!",
    defaultCaption: "Drawn by Saizzu ✨",
    signature: "Saizzu ♥ Mudassir ✨",
    brushColors: [
      { name: "Rose Gold", hex: "#fb7185" },
      { name: "Starlight Gold", hex: "#fde047" },
      { name: "Lavender Mist", hex: "#c084fc" },
      { name: "Pure Moonlight", hex: "#ffffff" },
    ],
    stickers: [
      { name: "Star", emoji: "⭐", glow: "#fde047" },
      { name: "Heart", emoji: "❤️", glow: "#fb7185" },
      { name: "Moon", emoji: "🌙", glow: "#fef3c7" },
    ],
  },

  angryBirdSliderConfig: {
    title: "Angry Bird Mood Meter 😤➡️🥰",
    subtitle: "Slide to show how mad you are right now so I know how many treats I owe you!",
    levels: [
      { max: 20, emoji: "🥰", label: "Pure Angel Mode", reaction: "0% gussa! My sweetest Saizzu is all smiles today ✨" },
      { max: 45, emoji: "🥺", label: "Slightly Pouty", reaction: "Tiny pout detected—sending an instant forehead kiss & warm hug! 🤗" },
      { max: 70, emoji: "😒", label: "Mini Angry Bird", reaction: "Warning: Cute eyebrows frowning! Deploying emergency Ice Cream & Panipuri! 🍦🥟" },
      { max: 89, emoji: "😤", label: "Full Angry Bird Mode", reaction: "Red Alert! Cutest Angry Bird is mad—I officially surrender with zero excuses! 🏳️❤️" },
      { max: 100, emoji: "🌋", label: "Maximum Gussa Overdrive", reaction: "EMERGENCY BRIBE UNLOCKED: Unlimited Brown Gulab Jamun + Soanpapdi + 100% Argument-Win Pass! 🍮👑" },
    ],
  },

  sameMoonConfig: {
    title: "Same Moon Tonight 🌙",
    city1: "Bengaluru",
    city2: "Ranchi",
    urduCouplet: "شہر الگ ہیں، فاصلے ہزار ہیں، مگر آج رات بھی ہم دونوں ایک ہی چاند کے نیچے ہیں۔ 🌙❤️",
    englishCaption: "1,412 km apart between Bengaluru and Ranchi, yet looking up at the exact same moon tonight.",
  },

  particleRoseConfig: {
    badge: "✨ A Little Magic Just For You",
    sealedTitle: "Surprise For You, Saizzu 🌹",
    sealedSubtitle: "Tap below to watch thousands of glowing particles come together just for you...",
    ctaLabel: "Tap to Open Your Surprise ✨",
    dedicationHeading: "Even made of stardust, every particle leads back to you ❤️",
    dedicationMessage:
      "Just like thousands of tiny sparks come together to form this rose, every little moment with you comes together to make my whole world complete. No matter the miles between Bengaluru and Ranchi, you will always be my favorite miracle, Saizzu. 🌹✨",
    whatsappText:
      "Mudassir!! 🌹✨ I just opened the 3D Particle Rose Surprise on our page and my heart is melting! Thank you for making me feel so special, I love you so much! ❤️",
  },
};

export default DATA;
