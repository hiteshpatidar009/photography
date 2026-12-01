import {demoMode} from './config.js';
import {initializeAuth, currentUser, googleLogin, demoLogin, api} from './store.js';
import {indiaDay} from './domain.js';
import {optimizePhoto} from './images.js';

const STORAGE_LANG = 'wedding-lang';
const CACHE_KEY = 'wedding-hi-cache-v1';

const PHRASES = {
    'Home': 'होम',
    'Profile': 'प्रोफ़ाइल',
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
    'Music off': 'संगीत बंद',
    'Loading wedding memories…': 'विवाह की यादें लोड हो रही हैं…',
    'Ready · Tap to enjoy with music': 'तैयार · संगीत के साथ खोलने के लिए टैप करें',
    'Open Invitation · Play Music ♪': 'निमंत्रण खोलें · संगीत के साथ ♪',
    'Continue without sound': 'बिना संगीत आगे बढ़ें',
    'TARUN & SHELU · FEB 2027': 'तरुण एवं शेलू · फ़रवरी 2027',
    'Quick Photo Upload': 'तुरंत फ़ोटो अपलोड',
    'Sign in once to share photos from your camera or gallery.': 'कैमरा या गैलरी से फ़ोटो साझा करने के लिए एक बार साइन इन करें।',
    'Continue with Google': 'Google से जारी रखें',
    'Use email / open Studio →': 'ईमेल या स्टूडियो खोलें →',
    'Camera': 'कैमरा',
    'Gallery': 'गैलरी',
    'I have permission to share publicly': 'सार्वजनिक साझा करने की अनुमति है',
    'Upload & Publish': 'अपलोड और प्रकाशित करें',
    'Open full Studio →': 'पूरा स्टूडियो खोलें →',
    'View Memories →': 'यादें देखें →',
    'SHUBH PATRIKA · SAVE THE DATE': 'शुभ पत्रिका · तिथि सहेजें',
    'WITH THE BLESSINGS OF OUR FAMILIES': 'परिवारों के आशीर्वाद के साथ',
    'With family · Venue details below': 'परिवार सहित · स्थान विवरण नीचे देखें',
    'Pull down or tap to unroll patrika': 'पत्रिका खोलने के लिए नीचे खींचें या टैप करें',
    'Counting down to the celebrations': 'उत्सव की उलटी गिनती',
    'The wedding celebrations are here!': 'विवाह उत्सव आरंभ हो चुका है!',
    'DAYS': 'दिन',
    'HRS': 'घंटे',
    'MIN': 'मिनट',
    'SEC': 'सेकंड',
    'Add to Calendar': 'कैलेंडर में जोड़ें',
    'Google Calendar ↗': 'Google कैलेंडर ↗',
    'Previous celebration': 'पिछला समारोह',
    'Next celebration': 'अगला समारोह'
};

const DATE_WORDS_HI = {
    Jan: 'जन', Feb: 'फ़र', Mar: 'मार्च', Apr: 'अप्रैल', May: 'मई', Jun: 'जून',
    Jul: 'जुलाई', Aug: 'अग', Sep: 'सित', Oct: 'अक्टू', Nov: 'नवं', Dec: 'दिस',
    January: 'जनवरी', February: 'फ़रवरी', March: 'मार्च', April: 'अप्रैल',
    June: 'जून', July: 'जुलाई', August: 'अगस्त', September: 'सितंबर',
    October: 'अक्टूबर', November: 'नवंबर', December: 'दिसंबर',
    Monday: 'सोमवार', Tuesday: 'मंगलवार', Wednesday: 'बुधवार', Thursday: 'गुरुवार',
    Friday: 'शुक्रवार', Saturday: 'शनिवार', Sunday: 'रविवार',
    'Auspicious Week': 'शुभ विवाह सप्ताह', 'Auspicious Celebration': 'शुभ समारोह'
};

const SELECTORS = [
    '.mobile-bottom-nav span',
    '.navigation-menu a',
    '.top-profile-btn span',
    '.diary-profile-pill span',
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
    '#sound',
    '.loader-couple',
    '#loader-status',
    '#enter-with-music',
    '#enter-silent',
    '.qu-title',
    '.qu-auth-note',
    '#qu-google span',
    '.qu-studio-link',
    '.qu-cam-label',
    '.qu-gal-label',
    '.qu-consent-text',
    '#qu-submit',
    '#qu-view-memories',
    '.patrika-kicker',
    '.patrika-eyebrow',
    '.patrika-couple',
    '#scroll-main-date',
    '#scroll-main-day',
    '#scroll-main-venue',
    '.pull-label',
    '.dr-date',
    '#countdown-heading',
    '.countdown-box span',
    '#add-to-calendar-btn',
    '#gcal-link'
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

    // Short/long dates & weekdays like "Feb 8", "8 – 13 February 2027", "Monday to Saturday · Auspicious Week"
    if (/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Auspicious Week|Auspicious Celebration)\b/.test(text)) {
        return text
            .replace(/Auspicious Week|Auspicious Celebration|January|February|March|April|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/g, m => DATE_WORDS_HI[m] || m)
            .replace(/\s+to\s+/g, ' से ');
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

    document.querySelectorAll('.dr-event').forEach(chip => {
        const nameEl = chip.querySelector('.dr-name');
        if (!nameEl) return;
        const enName = chip.dataset.enName || nameEl.dataset.enOriginal || nameEl.textContent.trim();
        nameEl.dataset.enOriginal = enName;
        nameEl.textContent = targetLang === 'hi' ? (chip.dataset.hiName || enName) : enName;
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

export const DEFAULT_WEDDING_SONG = 'img/about/full-video-song--sridevi--english-vinglish--sunidhi-chauhan-swanand-kirkire.mp3';

// ── Wedding Song Playlist (MP3 + 5 distinct Indian Wedding Raga Instrumentals) ──
export const WEDDING_PLAYLIST = [
    {id: 'navrai', title: 'Navrai Majhi', hi: 'नवराई माझी', src: DEFAULT_WEDDING_SONG},
    {
        id: 'bhoopali', title: 'Mangalam Shehnai', hi: 'मंगलम शहनाई', tempo: 820, drone: [130.81, 196.00],
        notes: [[329.63,0.55],[392.00,0.55],[440.00,0.85],[392.00,0.45],[329.63,0.55],[293.66,0.55],[261.63,1.05],[293.66,0.5],[329.63,0.55],[392.00,0.55],[440.00,0.55],[523.25,0.95],[440.00,0.55],[392.00,0.55],[329.63,0.9],[293.66,0.5],[261.63,1.25]]
    },
    {
        id: 'yaman', title: 'Sangeet Evening', hi: 'संगीत संध्या', tempo: 780, drone: [146.83, 220.00],
        notes: [[293.66,0.6],[329.63,0.55],[369.99,0.75],[440.00,0.65],[493.88,0.85],[440.00,0.5],[369.99,0.65],[329.63,0.55],[293.66,0.95],[369.99,0.55],[440.00,0.6],[554.37,0.85],[587.33,1.0],[493.88,0.55],[440.00,0.8]]
    },
    {
        id: 'pahadi', title: 'Haldi Morning', hi: 'हल्दी की धुन', tempo: 660, drone: [130.81, 196.00],
        notes: [[261.63,0.45],[329.63,0.45],[392.00,0.6],[440.00,0.45],[392.00,0.55],[329.63,0.45],[293.66,0.55],[261.63,0.7],[293.66,0.45],[329.63,0.45],[392.00,0.75],[523.25,0.75],[440.00,0.5],[392.00,0.65],[329.63,0.8]]
    },
    {
        id: 'desh', title: 'Baraat Joy', hi: 'बारात उत्सव', tempo: 640, drone: [146.83, 220.00],
        notes: [[293.66,0.45],[329.63,0.45],[392.00,0.65],[440.00,0.5],[493.88,0.65],[440.00,0.45],[392.00,0.55],[349.23,0.45],[329.63,0.6],[293.66,0.85],[392.00,0.45],[440.00,0.5],[587.33,0.85],[493.88,0.5],[440.00,0.75]]
    },
    {
        id: 'shivranjani', title: 'Forever Together', hi: 'सदा साथ', tempo: 840, drone: [130.81, 196.00],
        notes: [[261.63,0.65],[293.66,0.55],[311.13,0.8],[392.00,0.6],[440.00,0.9],[392.00,0.55],[311.13,0.65],[293.66,0.55],[261.63,1.1],[392.00,0.55],[440.00,0.65],[523.25,0.95],[440.00,0.6],[392.00,0.85],[311.13,0.6],[261.63,1.2]]
    }
];

export function pickRandomSong(excludeId) {
    const pool = WEDDING_PLAYLIST.filter(song => song.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || WEDDING_PLAYLIST[0];
}

let audioEl = null;
let audioCtx = null;
let songTimer = null;
let droneOsc = [];
let musicPlaying = false;
let configuredUrl = '';
let noteStep = 0;
let activeSynthSong = WEDDING_PLAYLIST[1];

export function stopBuiltInWeddingSong() {
    if (songTimer) { clearTimeout(songTimer); songTimer = null; }
    for (const node of droneOsc) {
        try { node.stop(); } catch (_) {}
    }
    droneOsc = [];
}

function playMelodyStep() {
    if (!songTimer && !droneOsc.length) return;
    if (!audioCtx || audioCtx.state !== 'running') return;
    const notes = activeSynthSong.notes;
    const [freq, dur] = notes[noteStep % notes.length];
    noteStep++;

    const now = audioCtx.currentTime;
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

    songTimer = setTimeout(playMelodyStep, Math.round(dur * (activeSynthSong.tempo || 820)));
}

export async function startBuiltInWeddingSong(track) {
    stopBuiltInWeddingSong();
    activeSynthSong = track?.notes ? track : WEDDING_PLAYLIST[1];
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    const now = audioCtx.currentTime;
    for (const [hz, vol] of [[activeSynthSong.drone[0], 0.022], [activeSynthSong.drone[1], 0.015]]) {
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
    return true;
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
        } catch (_) { /* Fall back to built-in wedding instrumental if URL fails. */ }
    }
    musicPlaying = await startBuiltInWeddingSong(pickRandomSong());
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

function dismissPreloader() {
    const preloader = document.getElementById('preloader');
    const bg = document.querySelector('.preloader-bg');
    window.dispatchEvent(new CustomEvent('wedding:entering'));
    setTimeout(() => {
        preloader?.classList.add('is-leaving');
        bg?.classList.add('is-leaving');
        // signal cinema.js to start hero text entrance as card parts
        window.dispatchEvent(new CustomEvent('wedding:entered'));
    }, 160);
    setTimeout(() => {
        if (preloader) preloader.style.display = 'none';
        if (bg) bg.style.display = 'none';
    }, 920);
}

async function tryAutoplayMusic() {
    if (!configuredUrl) return false;
    if (!audioEl) {
        audioEl = new Audio(configuredUrl);
        audioEl.loop = true;
        audioEl.preload = 'auto';
    }
    try {
        await audioEl.play();
        musicPlaying = true;
        updateMusicButtonUI();
        return true;
    } catch (_) {
        return false;
    }
}

function gateLoaderUntilImagesReady() {
    const preloader = document.getElementById('preloader');
    const fill = document.getElementById('loader-progress-fill');
    const status = document.getElementById('loader-status');
    const actions = document.getElementById('loader-actions');
    if (!preloader || preloader.style.display === 'none') return;

    window.__weddingLoaderControlled = true;
    const candidates = [
        ...document.querySelectorAll('#wall img'),
        ...document.querySelectorAll('[data-site-photo="couplePhoto"],[data-site-photo="groomPhoto"],[data-site-photo="bridePhoto"],#selected-gallery img')
    ].filter(img => img.getAttribute('src'));

    let loaded = 0;
    const total = Math.max(1, candidates.length);
    const updateProgress = () => {
        const pct = Math.min(100, Math.round(20 + (loaded / total) * 80));
        if (fill) fill.style.width = pct + '%';
    };

    const waitAll = new Promise(resolve => {
        if (!candidates.length) { updateProgress(); resolve(); return; }
        let pending = candidates.length;
        const done = () => {
            loaded++;
            updateProgress();
            if (--pending <= 0) resolve();
        };
        for (const img of candidates) {
            if (img.complete) done();
            else {
                img.addEventListener('load', done, {once: true});
                img.addEventListener('error', done, {once: true});
            }
        }
    });

    const minBeat = new Promise(resolve => setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1250));
    const ceiling = new Promise(resolve => setTimeout(resolve, 5500));
    Promise.race([Promise.all([waitAll, minBeat]), ceiling]).then(async () => {
        if (fill) fill.style.width = '100%';
        const autoStarted = await tryAutoplayMusic();
        if (autoStarted) {
            dismissPreloader();
            return;
        }
        if (status) {
            delete status.dataset.enOriginal;
            status.textContent = 'Ready · Tap to enjoy with music';
        }
        if (actions) actions.hidden = false;
        if (document.documentElement.lang === 'hi') applyLanguage('hi');
    });

    document.getElementById('enter-with-music')?.addEventListener('click', async () => {
        if (!musicPlaying) await toggleMusic();
        dismissPreloader();
    }, {once: true});
    document.getElementById('enter-silent')?.addEventListener('click', () => {
        dismissPreloader();
    }, {once: true});
}

const escHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let quickAuthInitPromise = null;
let quickPicked = [];
let quickUrls = [];

function renderQuickQueue() {
    const queue = document.getElementById('qu-queue');
    if (!queue) return;
    quickUrls.forEach(URL.revokeObjectURL);
    quickUrls = [];
    queue.innerHTML = quickPicked.map((file, i) => {
        const url = URL.createObjectURL(file);
        quickUrls.push(url);
        return `<div class="qu-thumb"><img src="${url}" alt="${escHtml(file.name)}"><button type="button" class="qu-remove" data-qu-remove="${i}" aria-label="Remove">×</button></div>`;
    }).join('');
    queue.hidden = !quickPicked.length;
    const details = document.getElementById('qu-details');
    if (details) details.hidden = !quickPicked.length;
}

function updateQuickAuthView(user) {
    const authBox = document.getElementById('qu-auth');
    const formBox = document.getElementById('qu-form');
    const checking = document.getElementById('qu-checking');
    if (checking) checking.hidden = true;
    if (authBox) authBox.hidden = Boolean(user);
    if (formBox) formBox.hidden = !user;
}

function mountQuickUpload() {
    if (document.getElementById('quick-upload-dialog')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'quick-upload-dialog';
    dialog.className = 'quick-upload-dialog';
    dialog.setAttribute('aria-label', 'Quick Photo Upload');
    dialog.innerHTML = `
      <div class="qu-head">
        <strong class="qu-title">Quick Photo Upload</strong>
        <button type="button" class="qu-close" aria-label="Close">×</button>
      </div>
      <p id="qu-checking" class="qu-status">Checking access…</p>
      <div id="qu-auth" class="qu-auth" hidden>
        <p class="qu-auth-note">Sign in once to share photos from your camera or gallery.</p>
        <button type="button" id="qu-google" class="qu-google-btn"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#fff" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5a4.7 4.7 0 0 1-2 3.1v2.6h3.2c1.9-1.8 3.1-4.4 3.1-7.5z"/><path fill="#fff" opacity=".88" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.2-2.6c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.3H3v2.7A10 10 0 0 0 12 22z"/><path fill="#fff" opacity=".75" d="M6.3 13.7A6 6 0 0 1 6 12c0-.6.1-1.2.3-1.7V7.6H3a10 10 0 0 0 0 8.8l3.3-2.7z"/><path fill="#fff" opacity=".95" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9A10 10 0 0 0 3 7.6l3.3 2.7C7.1 7.8 9.3 6 12 6z"/></svg><span>Continue with Google</span></button>
        <div id="qu-demo-row" class="qu-demo-row" hidden><button type="button" data-qu-demo="guest">Demo Guest</button><button type="button" data-qu-demo="admin">Demo Admin</button></div>
        <p id="qu-auth-error" class="qu-error" hidden></p>
        <a href="admin.html#upload" class="qu-studio-link">Use email / open Studio →</a>
      </div>
      <form id="qu-form" class="qu-form" hidden>
        <div class="qu-pick-grid">
          <label class="qu-pick-card qu-pick-cam"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span class="qu-cam-label">Camera</span><input id="qu-camera" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"></label>
          <label class="qu-pick-card qu-pick-gal"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="9" r="1.4"/></svg><span class="qu-gal-label">Gallery</span><input id="qu-gallery" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>
        </div>
        <div id="qu-queue" class="qu-queue" hidden></div>
        <div id="qu-details" class="qu-details" hidden>
          <div class="qu-row"><input id="qu-caption" type="text" maxlength="500" placeholder="Add a short note (optional)…"><input id="qu-date" type="date" required></div>
          <label class="qu-consent"><input id="qu-consent" type="checkbox" checked required><span class="qu-consent-text">I have permission to share publicly</span></label>
          <button type="submit" id="qu-submit" class="qu-submit-btn">Upload &amp; Publish</button>
        </div>
        <progress id="qu-progress" max="100" value="0" hidden></progress>
        <p id="qu-status" class="qu-status" role="status"></p>
        <div class="qu-foot"><a id="qu-view-memories" href="diary.html" hidden>View Memories →</a><a href="admin.html#upload" class="qu-studio-link">Open full Studio →</a></div>
      </form>`;
    document.body.append(dialog);

    const dateInput = dialog.querySelector('#qu-date');
    dateInput.value = indiaDay();
    dateInput.max = indiaDay();

    const addPicked = files => {
        if (!files?.length) return;
        quickPicked = [...quickPicked, ...files].slice(0, 30);
        dialog.querySelector('#qu-status').textContent = '';
        dialog.querySelector('#qu-view-memories').hidden = true;
        renderQuickQueue();
    };
    dialog.querySelector('#qu-camera').onchange = e => { addPicked(e.target.files); e.target.value = ''; };
    dialog.querySelector('#qu-gallery').onchange = e => { addPicked(e.target.files); e.target.value = ''; };
    dialog.querySelector('#qu-queue').onclick = e => {
        const rm = e.target.closest('[data-qu-remove]');
        if (!rm) return;
        quickPicked = quickPicked.filter((_, i) => i !== Number(rm.dataset.quRemove));
        renderQuickQueue();
    };
    dialog.querySelector('.qu-close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

    dialog.querySelector('#qu-demo-row').hidden = !demoMode;
    dialog.querySelectorAll('[data-qu-demo]').forEach(btn => {
        btn.onclick = () => demoLogin(btn.dataset.quDemo);
    });
    dialog.querySelector('#qu-google').onclick = async () => {
        const errEl = dialog.querySelector('#qu-auth-error');
        errEl.hidden = true;
        const btn = dialog.querySelector('#qu-google');
        btn.disabled = true;
        try { await googleLogin(); }
        catch (err) { errEl.textContent = err.message; errEl.hidden = false; }
        finally { btn.disabled = false; }
    };

    dialog.querySelector('#qu-form').onsubmit = async e => {
        e.preventDefault();
        if (!quickPicked.length) return;
        const submitBtn = dialog.querySelector('#qu-submit');
        const progress = dialog.querySelector('#qu-progress');
        const status = dialog.querySelector('#qu-status');
        submitBtn.disabled = true;
        progress.hidden = false;
        progress.value = 0;
        const caption = dialog.querySelector('#qu-caption').value.trim();
        const memDate = dateInput.value || indiaDay();
        const batch = [...quickPicked], failed = [];
        let okCount = 0;
        for (let i = 0; i < batch.length; i++) {
            status.textContent = `Uploading ${i + 1} / ${batch.length}…`;
            try {
                const img = await optimizePhoto(batch[i]);
                const form = new FormData();
                form.set('image', img.blob, 'memory.jpg');
                form.set('width', img.width);
                form.set('height', img.height);
                form.set('date', memDate);
                form.set('caption', caption);
                form.set('side', 'guest');
                await api('/upload', form);
                okCount++;
            } catch (err) {
                failed.push(err.message);
            }
            progress.value = Math.round(((i + 1) / batch.length) * 100);
        }
        quickPicked = [];
        renderQuickQueue();
        progress.hidden = true;
        submitBtn.disabled = false;
        dialog.querySelector('#qu-caption').value = '';
        status.textContent = okCount
            ? `${okCount} photo(s) published!${failed.length ? ' (' + failed[0] + ')' : ''}`
            : (failed[0] || 'Upload failed.');
        if (okCount) {
            dialog.querySelector('#qu-view-memories').hidden = false;
            window.dispatchEvent(new CustomEvent('wedding:uploaded'));
        }
    };

    document.addEventListener('click', async e => {
        const trigger = e.target.closest('.nav-upload, #public-moments .site-button:not(.secondary)');
        if (!trigger) return;
        e.preventDefault();
        dialog.showModal();
        if (document.documentElement.lang === 'hi') applyLanguage('hi');
        if (!quickAuthInitPromise) {
            quickAuthInitPromise = initializeAuth(user => updateQuickAuthView(user))
                .catch(err => {
                    updateQuickAuthView(null);
                    const errEl = dialog.querySelector('#qu-auth-error');
                    errEl.textContent = err.message;
                    errEl.hidden = false;
                });
        } else {
            updateQuickAuthView(currentUser());
        }
    });
}

export function initializeExtras(settings = {}) {
    configuredUrl = settings.musicUrl || DEFAULT_WEDDING_SONG;
    mountHomePetals();
    gateLoaderUntilImagesReady();
    mountQuickUpload();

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

    window.addEventListener('wedding:cinemaReady', () => {
        if (document.documentElement.lang === 'hi') applyLanguage('hi');
    }, {once: true});
}
