const STORAGE_LANG = 'wedding-lang';
const CACHE_KEY = 'wedding-hi-cache-v1';

const PHRASES = {
    'Home': 'होम',
    'Our Story': 'हमारी कहानी',
    'Celebrations': 'समारोह',
    'Invitation': 'निमंत्रण',
    'Events': 'कार्यक्रम',
    '+ Upload': '+ अपलोड',
    'Memories': 'यादें',
    'Venue': 'स्थान',
    'Albums': 'एल्बम',
    'Side': 'पक्ष',
    'Date': 'तारीख',
    'Share photos': 'फ़ोटो साझा करें',
    'Account': 'खाता',
    'The invitation': 'निमंत्रण',
    'Share a moment ↗': 'याद साझा करें ↗',
    'Tap a story to play': 'चलाने के लिए एल्बम टैप करें',
    'Tap any photo for full screen.': 'फ़ुल स्क्रीन के लिए फ़ोटो टैप करें।',
    'All families': 'सभी परिवार',
    'Both families & guests': 'दोनों परिवार एवं मेहमान',
    'Groom’s side': 'वर पक्ष',
    'Bride’s side': 'वधू पक्ष',
    'Guest memories': 'मेहमानों की यादें',
    'All days': 'सभी दिन',
    'Every day': 'हर दिन',
    'Through your eyes.': 'आपकी नज़र से।',
    'Through your eyes': 'आपकी नज़र से',
    'From both sides, with love': 'दोनों परिवारों के प्यार के साथ',
    'The preparations, the laughter, the little things in between.': 'तैयारियाँ, हँसी-ठिठोली और बीच के प्यारे पल।',
    'A growing collection of memories from everyone we love.': 'हमारे सभी अपनों की ओर से यादों का बढ़ता संग्रह।',
    'Load more memories': 'और यादें देखें',
    'Retry loading memories': 'यादें फिर से लोड करें',
    'Tarun & Shelu': 'तरुण एवं शेलू',
    'Tarun Gami': 'तरुण गामी',
    'Shelu Patidar': 'शेलू पाटीदार',
    'TWO HEARTS. ONE NEW CHAPTER.': 'दो दिल। एक नया अध्याय।',
    'The celebrations': 'समारोह',
    'THE GROOM': 'दूल्हा',
    'THE BRIDE': 'दुल्हन',
    'A little about Tarun': 'तरुण के बारे में',
    'A little about Shelu': 'शेलू के बारे में',
    'From Ujjain, Madhya Pradesh. A software developer at Appalto Electronics, with an education affiliation at the Institute of Engineering & Technology, DAVV, Indore.': 'उज्जैन, मध्य प्रदेश से। ऐपैल्टो इलेक्ट्रॉनिक्स में सॉफ्टवेयर डेवलपर, और इंस्टीट्यूट ऑफ इंजीनियरिंग एंड टेक्नोलॉजी, डीएवीवी, इंदौर से शिक्षा प्राप्त।',
    'Meet Shelu, as we look forward to celebrating this new chapter with our families and friends.': 'मिलिए शेलू से, जिनके साथ हम अपने परिवारों और दोस्तों के साथ इस नए अध्याय का जश्न मनाने के लिए उत्साहित हैं।',
    'SAVE THESE BEAUTIFUL DAYS': 'इन खूबसूरत दिनों को सहेजें',
    'Let’s celebrate': 'आइए जश्न मनाएं',
    'Let\'s celebrate': 'आइए जश्न मनाएं',
    'Celebration dates coming soon': 'समारोह की तारीखें जल्द आएंगी',
    'OUR FAVOURITE LITTLE MOMENTS': 'हमारे पसंदीदा प्यारे पल',
    'Love, in pictures': 'तस्वीरों में प्यार',
    'All memories': 'सभी यादें',
    'FROM OUR FAMILY & FRIENDS': 'परिवार और दोस्तों की ओर से',
    'Every laugh, every little celebration, every memory from our favourite people. Explore the photographs and daily albums on our dedicated memories page.': 'हर हँसी, हर छोटा जश्न और हमारे अपनों की हर याद। हमारी समर्पित यादों की गैलरी में तस्वीरें और दैनिक एल्बम देखें।',
    'Share a photo': 'फ़ोटो साझा करें',
    'View all shared memories': 'सभी साझा यादें देखें',
    'WE CAN’T WAIT TO SEE YOU': 'हम आपसे मिलने के लिए उत्साहित हैं',
    'Come celebrate with us': 'हमारे साथ जश्न मनाएं',
    'RSVP details': 'उपस्थिति विवरण',
    'Find the venue': 'स्थान मानचित्र',
    'Directions': 'दिशा-निर्देश',
    'View directions': 'रास्ता देखें',
    'With love, always.': 'हमेशा प्यार के साथ।',
    'Two Hearts, One Beautiful Journey': 'दो दिल, एक खूबसूरत सफ़र',
    'Together with our families': 'हमारे परिवारों के साथ',
    'Together with our families, we invite you to celebrate the beginning of our forever.': 'हमारे परिवारों के साथ, हम आपको हमारे हमेशा के सफ़र की शुरुआत का जश्न मनाने के लिए आमंत्रित करते हैं।',
    'Explore the celebrations': 'समारोह देखें',
    'As per invitation': 'निमंत्रण अनुसार',
    'Lavender': 'लैवेंडर',
    'Pista Green': 'पिस्ता हरा',
    'Rajputani Dress': 'राजपूतानी पोशाक',
    'Time to be announced': 'समय जल्द घोषित होगा',
    'Venue to be announced': 'स्थान जल्द घोषित होगा',
    'Venue details coming soon.': 'स्थान का विवरण जल्द आएगा।',
    'Family contact coming soon.': 'परिवार संपर्क विवरण जल्द आएगा।',
    'RSVP details coming soon.': 'आरएसवीपी विवरण जल्द आएगा।',
    'Open RSVP Details below to respond.': 'जवाब देने के लिए नीचे आरएसवीपी विवरण खोलें।',
    'Be Part of Our Forever': 'हमारे इस पावन सफ़र का हिस्सा बनें',
    'Dear family and friends, your presence and blessings would mean the world to us.': 'प्रिय परिवार और मित्रों, आपकी उपस्थिति और आशीर्वाद हमारे लिए अनमोल हैं।',
    'We will share timings, venues, and how to RSVP here soon. Please check back for the invitation details.': 'हम जल्द ही समय, स्थान और उपस्थिति (RSVP) से जुड़ी जानकारी यहाँ साझा करेंगे।',
    'Send your RSVP': 'अपनी उपस्थिति भेजें',
    'Our story, in our own words — coming soon.': 'हमारी कहानी, हमारे शब्दों में — जल्द आ रही है।',
    'A little space for our favourite memories — coming soon.': 'हमारी पसंदीदा यादों की छोटी सी झलक — जल्द आ रही है।',
    'Our favourite photographs will appear here.': 'हमारी पसंदीदा तस्वीरें यहाँ दिखाई देंगी।',
    'Our beautiful moments, gathered with love.': 'हमारे खूबसूरत पल, प्यार से संजोए हुए।',
    'Before the ceremony': 'समारोह से पहले',
    'Little moments, together': 'साथ बिताए प्यारे पल',
    'Shared Memories': 'साझा यादें',
    'A moment to keep.': 'हमेशा संजोने लायक पल।',
    'Play': 'चलाएं',
    'Pause': 'रोकें',
    'Music on': 'संगीत चालू',
    'Music off': 'संगीत बंद'
};

const MONTHS_HI = {
    Jan: 'जन', Feb: 'फ़र', Mar: 'मार्च', Apr: 'अप्रैल', May: 'मई', Jun: 'जून',
    Jul: 'जुलाई', Aug: 'अग', Sep: 'सित', Oct: 'अक्टू', Nov: 'नवं', Dec: 'दिस'
};

const SELECTORS = [
    '.mobile-bottom-nav span',
    '.navigation-menu a',
    '.home-account-links a',
    '.site-eyebrow',
    '.site-section h2',
    '.site-text-link',
    '.site-button',
    '.couple-card summary',
    '.couple-card [data-couple="groom-name"]',
    '.couple-card [data-couple="bride-name"]',
    '.couple-card [data-couple="groom-bio"]',
    '.couple-card [data-couple="bride-bio"]',
    '.couple-card [data-story]',
    '[data-couple-heading]',
    '[data-footer-couple]',
    '.intro-title',
    '.intro-subtitle',
    '.wedding-heading',
    '.wedding-hero-copy',
    '.wedding-hero-link',
    '.bottom-credits',
    '.wedding-loader small',
    '.wedding-footer small',
    '.event-time',
    '.event-venue',
    '.dress-tag',
    '#event-range',
    '.event-picture time span',
    '#public-moments > p',
    '#venue-details',
    '#map-details a',
    '#family-contact a',
    '#rsvp-summary',
    '#rsvp-details',
    '#rsvp-link',
    '.contact-modal .post-title',
    '.wedding-rsvp p',
    '#venue-map h3',
    '#gallery-note',
    '.diary-header nav a',
    '.diary-albums-heading h2',
    '.diary-albums-heading p',
    '.diary-grid-heading h2',
    '.diary-grid-heading p',
    '.diary-intro h1',
    '.diary-intro p',
    '.diary-story-title',
    '.diary-story small',
    '#photo-count',
    '#load-more',
    '.filters option',
    '#slide-title',
    '#previous',
    '#play',
    '#next',
    '#sound'
];

let translationCache = {};
try { translationCache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch (_) {}

function translateDynamicPattern(text) {
    if (PHRASES[text]) return PHRASES[text];
    if (translationCache[text]) return translationCache[text];

    // Photo counts: "7 photos", "1 photo", "15 memories loaded"
    let match = text.match(/^(\d+)\s+photos?$/i);
    if (match) return `${match[1]} फ़ोटो`;
    match = text.match(/^(\d+)\s+memories\s+loaded$/i);
    if (match) return `${match[1]} यादें`;

    // Album day headings: "Wedding Day 1", "Day 1 · Feb 8", "Before the ceremony"
    match = text.match(/^Wedding\s+Day\s+(\d+)$/i);
    if (match) return `विवाह दिवस ${match[1]}`;
    match = text.match(/^Day\s+(\d+)$/i);
    if (match) return `दिन ${match[1]}`;

    // Hero link with arrow & date: "Explore the celebrations ↓ February 2027"
    if (/Explore the celebrations/i.test(text)) {
        return text.replace(/Explore the celebrations/i, 'समारोह देखें').replace(/February/i, 'फ़रवरी');
    }
    if (/Tarun Gami & Shelu Patidar/i.test(text)) {
        return text
            .replace(/Tarun Gami & Shelu Patidar/i, 'तरुण गामी एवं शेलू पाटीदार')
            .replace(/February/i, 'फ़रवरी');
    }
    if (/Join Tarun Gami/i.test(text)) {
        return '8 फ़रवरी को माता पूजन, 9 फ़रवरी को हल्दी, 10 फ़रवरी को मेहंदी, 11 फ़रवरी को गंगा पूजन और 13 फ़रवरी 2027 को महिला संगीत में तरुण गामी एवं शेलू पाटीदार के साथ पधारें।';
    }

    // Short date spans like "Feb 2027" or "8 Feb 2027 – 13 Feb 2027"
    if (/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(text)) {
        return text.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, m => MONTHS_HI[m] || m);
    }
    return null;
}

async function fetchHindiFallback(el, originalText) {
    if (!originalText || !/[a-zA-Z]{2,}/.test(originalText)) return;
    if (/^(https?:|T\s*&\s*S|\d+)/.test(originalText)) return;
    try {
        const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=' + encodeURIComponent(originalText);
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const translated = Array.isArray(data?.[0]) ? data[0].map(part => part?.[0] || '').join('') : '';
        if (translated && document.documentElement.lang === 'hi') {
            translationCache[originalText] = translated;
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(translationCache)); } catch (_) {}
            el.textContent = translated;
        }
    } catch (_) { /* Keep readable fallback offline. */ }
}

function translateElement(el, lang, queue) {
    if (!el) return;
    const current = el.textContent.trim();
    if (el.dataset.enOriginal === undefined || PHRASES[current]) {
        el.dataset.enOriginal = current;
    }
    const orig = el.dataset.enOriginal;
    if (!orig) return;
    if (lang === 'hi') {
        const hi = translateDynamicPattern(orig);
        if (hi) el.textContent = hi;
        else queue.push([el, orig]);
    } else {
        el.textContent = orig;
    }
}

function translateFilterLabels(lang) {
    document.querySelectorAll('.filters label').forEach(label => {
        const textNode = [...label.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
        if (!textNode) return;
        if (label.dataset.enLabel === undefined) label.dataset.enLabel = textNode.textContent.trim();
        const orig = label.dataset.enLabel;
        textNode.textContent = lang === 'hi' ? (PHRASES[orig] || orig) : orig;
    });
}

export function applyLanguage(lang) {
    const targetLang = lang === 'hi' ? 'hi' : 'en';
    document.documentElement.lang = targetLang;
    try { localStorage.setItem(STORAGE_LANG, targetLang); } catch (_) {}

    const pendingRemote = [];
    for (const selector of SELECTORS) {
        document.querySelectorAll(selector).forEach(el => translateElement(el, targetLang, pendingRemote));
    }
    translateFilterLabels(targetLang);

    document.querySelectorAll('.wedding-event').forEach(card => {
        const title = card.querySelector('.event-body h3');
        const hindi = card.querySelector('.event-hindi');
        if (!title || !hindi) return;
        if (title.dataset.enOriginal === undefined) title.dataset.enOriginal = title.textContent.trim();
        if (targetLang === 'hi' && hindi.textContent.trim()) {
            title.textContent = hindi.textContent.trim();
            hindi.hidden = true;
        } else {
            title.textContent = title.dataset.enOriginal;
            hindi.hidden = false;
        }
    });

    // Translate any remaining custom admin text silently with cache.
    if (targetLang === 'hi' && pendingRemote.length) {
        for (const [el, orig] of pendingRemote.slice(0, 20)) {
            fetchHindiFallback(el, orig);
        }
    }

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.setAttribute('aria-pressed', String(targetLang === 'hi'));
        langBtn.querySelector('.fab-badge').textContent = targetLang === 'hi' ? 'EN' : 'अ';
        langBtn.querySelector('.fab-label').textContent = targetLang === 'hi' ? 'English' : 'हिन्दी';
        langBtn.title = targetLang === 'hi' ? 'Switch to English' : 'हिन्दी में देखें';
    }
    updateMusicButtonUI();
}

// ── Wedding Song Audio Engine (custom MP3 URL or warm Indian Raag Bhoopali instrumental) ──
let audioEl = null;
let audioCtx = null;
let songTimer = null;
let droneOsc = [];
let musicPlaying = false;
let configuredUrl = '';
let noteStep = 0;

// Traditional auspicious Raag Bhoopali / Indian wedding melody phrase (in Hz: C4, D4, E4, G4, A4, C5, D5, E5)
const WEDDING_MELODY = [
    [329.63, 0.55], [392.00, 0.55], [440.00, 0.85], [392.00, 0.45],
    [329.63, 0.55], [293.66, 0.55], [261.63, 1.05], [293.66, 0.50],
    [329.63, 0.55], [392.00, 0.55], [440.00, 0.55], [523.25, 0.95],
    [440.00, 0.55], [392.00, 0.55], [329.63, 0.90], [293.66, 0.50],
    [261.63, 0.65], [293.66, 0.55], [329.63, 0.65], [392.00, 0.95],
    [329.63, 0.55], [293.66, 0.55], [261.63, 1.35]
];

function stopBuiltInWeddingSong() {
    if (songTimer) { clearTimeout(songTimer); songTimer = null; }
    for (const node of droneOsc) {
        try { node.stop(); } catch (_) {}
    }
    droneOsc = [];
}

function playMelodyStep() {
    if (!musicPlaying || !audioCtx || audioCtx.state !== 'running') return;
    const [freq, dur] = WEDDING_MELODY[noteStep % WEDDING_MELODY.length];
    noteStep++;

    const now = audioCtx.currentTime;
    // Warm Shehnai / Bansuri lead voice + harmonic overtone
    const lead = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    lead.type = 'triangle';
    lead.frequency.setValueAtTime(freq, now);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.045, now + dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.18);

    const overGain = audioCtx.createGain();
    overGain.gain.value = 0.25;

    lead.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    lead.start(now);
    overtone.start(now);
    lead.stop(now + dur + 0.22);
    overtone.stop(now + dur + 0.22);

    songTimer = setTimeout(playMelodyStep, Math.round(dur * 820));
}

function startBuiltInWeddingSong() {
    stopBuiltInWeddingSong();
    const now = audioCtx.currentTime;
    // Soft Tanpura drone (Sa = C3 130.81Hz, Pa = G3 196.00Hz)
    for (const [hz, vol] of [[130.81, 0.022], [196.00, 0.015]]) {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(vol, now + 0.8);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        droneOsc.push(osc);
    }
    noteStep = 0;
    playMelodyStep();
}

function updateMusicButtonUI() {
    const btn = document.getElementById('music-toggle');
    if (!btn) return;
    const isHi = document.documentElement.lang === 'hi';
    btn.classList.toggle('is-playing', musicPlaying);
    btn.setAttribute('aria-pressed', String(musicPlaying));
    btn.querySelector('.fab-label').textContent = musicPlaying
        ? (isHi ? 'रोकें' : 'Pause')
        : (isHi ? 'गीत' : 'Song');
}

async function toggleMusic() {
    if (musicPlaying) {
        musicPlaying = false;
        audioEl?.pause();
        stopBuiltInWeddingSong();
        updateMusicButtonUI();
        return;
    }
    if (configuredUrl) {
        if (!audioEl) {
            audioEl = new Audio(configuredUrl);
            audioEl.loop = true;
            audioEl.preload = 'none';
        }
        try {
            await audioEl.play();
            musicPlaying = true;
            updateMusicButtonUI();
            return;
        } catch (_) { /* Fall back to built-in wedding instrumental if URL is blocked. */ }
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    musicPlaying = true;
    startBuiltInWeddingSong();
    updateMusicButtonUI();
}

export function mountHomePetals() {
    const home = document.getElementById('home');
    if (!home || home.querySelector('.petal-shower') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.createElement('div');
    layer.className = 'petal-shower';
    layer.setAttribute('aria-hidden', 'true');
    const count = window.innerWidth <= 767 ? 10 : 16;
    const colors = ['#f3b7aa', '#e8be74', '#f7e5cf', '#e99f94'];
    for (let i = 0; i < count; i++) {
        const petal = document.createElement('span');
        petal.className = 'flower-petal';
        petal.style.left = ((i * (100 / count)) + (i % 3) * 2.5) % 98 + '%';
        petal.style.animationDelay = ((i * 0.85) % 8).toFixed(2) + 's';
        petal.style.animationDuration = (7 + (i % 5) * 1.4).toFixed(1) + 's';
        petal.style.setProperty('--petal-color', colors[i % colors.length]);
        petal.style.setProperty('--petal-size', (10 + (i % 4) * 2.5) + 'px');
        layer.append(petal);
    }
    home.append(layer);
}

export const DEFAULT_WEDDING_SONG = 'img/about/full-video-song--sridevi--english-vinglish--sunidhi-chauhan-swanand-kirkire.mp3';

export function initializeExtras(settings = {}) {
    configuredUrl = settings.musicUrl || DEFAULT_WEDDING_SONG;
    mountHomePetals();

    if (!document.getElementById('lang-toggle')) {
        const langBtn = document.createElement('button');
        langBtn.type = 'button';
        langBtn.id = 'lang-toggle';
        langBtn.className = 'fab-pill fab-left';
        langBtn.setAttribute('aria-pressed', 'false');
        langBtn.title = 'हिन्दी में देखें';
        langBtn.innerHTML = `<span class="fab-badge" aria-hidden="true">अ</span><span class="fab-label">हिन्दी</span>`;
        langBtn.onclick = () => applyLanguage(document.documentElement.lang === 'hi' ? 'en' : 'hi');
        document.body.append(langBtn);
    }

    if (!document.getElementById('music-toggle')) {
        const musicBtn = document.createElement('button');
        musicBtn.type = 'button';
        musicBtn.id = 'music-toggle';
        musicBtn.className = 'fab-pill fab-right';
        musicBtn.setAttribute('aria-pressed', 'false');
        musicBtn.title = 'Play wedding song';
        musicBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span class="fab-label">Song</span>`;
        musicBtn.onclick = () => { toggleMusic(); };
        document.body.append(musicBtn);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && musicPlaying) toggleMusic();
        });
    }

    let saved = 'en';
    try { saved = localStorage.getItem(STORAGE_LANG) || 'en'; } catch (_) {}
    if (saved === 'hi') applyLanguage('hi');
    else updateMusicButtonUI();
}
