/**
 * cinema.js — Cinematic interactive animations for the wedding homepage.
 *
 * Modules:
 *  • Shared canvas particle engine (ambient drift, 3D confetti foil strips & pink rose petals)
 *  • Preloader 3D gatefold invitation card opening + portal burst
 *  • Hero interactive parallax + staggered entrance + couple-name shimmer
 *  • Post-hero Interactive Patrika Scroll Unroll (drag/spring physics, velocity tassel,
 *    blurred depth pink petals, confetti/petal burst, live countdown & .ics Calendar)
 *  • Lightweight scroll reveal choreography
 *
 * Respects prefers-reduced-motion — all motion effects degrade cleanly.
 */

'use strict';

const PALETTE = ['#e8be74', '#f3b7aa', '#f7e5cf', '#d4a86a', '#f9d4c4', '#fff3d9', '#e6c88a'];
const CONFETTI_COLORS = ['#e8be74', '#f3c96b', '#f29ab0', '#f7bac9', '#d19b43', '#ffdce5', '#fff2cc'];
const PETAL_COLORS = ['#f6b3c2', '#f194a9', '#fbd5de', '#ee9eb1'];

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => min + Math.random() * (max - min);
const lerp = (a, b, t) => a + (b - a) * t;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function drawParticleShape(ctx, p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.tilt !== undefined) ctx.scale(1, Math.max(0.2, Math.abs(Math.cos(p.tilt))));

    if (p.kind === 'orb') {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
        g.addColorStop(0, p.color + 'd9');
        g.addColorStop(1, p.color + '00');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
    } else if (p.kind === 'ribbon') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.72, -p.size * 0.34, p.size * 1.44, p.size * 0.68);
    } else if (p.kind === 'petal') {
        const s = p.size * 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.92, -s * 0.45, s * 0.92, s * 0.55, 0, s);
        ctx.bezierCurveTo(-s * 0.92, s * 0.55, -s * 0.92, -s * 0.45, 0, -s);
        ctx.closePath();
        ctx.fill();
    } else {
        const outer = p.size * 1.35;
        const inner = p.size * 0.42;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const radius = i % 2 === 0 ? outer : inner;
            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}

/**
 * Shared Canvas particle system supporting ambient drift and radial/celebration bursts
 * including rectangular gold/pink confetti strips & 3D-tumbling rose petals.
 */
function createParticleField(canvas, options = {}) {
    if (!canvas || reduced()) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const {
        count = 48,
        glowColor = '',
        container = canvas.parentElement,
    } = options;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let paused = false;
    let disposed = false;

    const ambient = [];
    const bursts = [];

    function spawnAmbient(initial = false) {
        return {
            x: rand(0, width || 400),
            y: initial ? rand(0, height || 400) : (height || 400) + 20,
            vx: rand(-0.22, 0.22),
            vy: -rand(0.18, 0.52),
            wave: rand(0, Math.PI * 2),
            waveSpeed: rand(0.008, 0.018),
            size: rand(2.5, 13),
            baseAlpha: rand(0.14, 0.48),
            alpha: 0,
            color: pick(PALETTE),
            kind: Math.random() < 0.5 ? 'orb' : (Math.random() < 0.55 ? 'petal' : 'spark'),
            rot: rand(0, Math.PI * 2),
            rotSpeed: rand(-0.025, 0.025),
            life: initial ? Math.floor(rand(0, 180)) : 0,
            maxLife: Math.floor(rand(220, 460)),
        };
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth || container?.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || container?.clientHeight || window.innerHeight;
        if (!w || !h) return;
        width = w;
        height = h;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    for (let i = 0; i < count; i++) ambient.push(spawnAmbient(true));

    function burst(cx, cy, amount = 72, power = 1) {
        if (!width || !height) resize();
        const originX = Number.isFinite(cx) ? cx : width / 2;
        const originY = Number.isFinite(cy) ? cy : height / 2;
        for (let i = 0; i < amount; i++) {
            const angle = rand(0, Math.PI * 2);
            const speed = rand(1.4, 7.6) * power;
            bursts.push({
                x: originX,
                y: originY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - rand(0.3, 1.4),
                gravity: rand(0.025, 0.07),
                drag: rand(0.955, 0.985),
                sway: 0,
                swaySpeed: 0,
                size: rand(3, 11),
                baseAlpha: rand(0.65, 1),
                alpha: 1,
                color: pick(PALETTE),
                kind: Math.random() < 0.58 ? 'spark' : (Math.random() < 0.65 ? 'petal' : 'orb'),
                rot: rand(0, Math.PI * 2),
                rotSpeed: rand(-0.09, 0.09),
                life: 0,
                maxLife: Math.floor(rand(42, 88)),
            });
        }
    }

    function confettiExplosion(cx, cy, amount = 92) {
        if (!width || !height) resize();
        const originX = Number.isFinite(cx) ? cx : width / 2;
        const originY = Number.isFinite(cy) ? cy : height * 0.45;
        for (let i = 0; i < amount; i++) {
            const isPetal = Math.random() < 0.45;
            const spread = rand(-Math.PI * 0.92, -Math.PI * 0.08);
            const speed = rand(3.2, 11.2);
            bursts.push({
                x: originX + rand(-36, 36),
                y: originY + rand(-14, 14),
                vx: Math.cos(spread) * speed * rand(0.7, 1.35),
                vy: Math.sin(spread) * speed - rand(0.5, 2.2),
                gravity: isPetal ? rand(0.055, 0.1) : rand(0.085, 0.14),
                drag: isPetal ? 0.98 : 0.976,
                sway: rand(0, Math.PI * 2),
                swaySpeed: rand(0.04, 0.09),
                size: isPetal ? rand(6.5, 11.5) : rand(5.5, 9.5),
                baseAlpha: rand(0.78, 1),
                alpha: 1,
                color: isPetal ? pick(PETAL_COLORS) : pick(CONFETTI_COLORS),
                kind: isPetal ? 'petal' : 'ribbon',
                rot: rand(0, Math.PI * 2),
                rotSpeed: rand(-0.09, 0.09),
                tilt: rand(0, Math.PI),
                tiltSpeed: rand(0.06, 0.15),
                life: 0,
                maxLife: Math.floor(rand(110, 195)),
            });
        }
    }

    function tick() {
        if (disposed) return;
        if (paused || document.hidden) {
            rafId = requestAnimationFrame(tick);
            return;
        }
        ctx.clearRect(0, 0, width, height);

        if (glowColor && width && height) {
            const aura = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height) * 0.45);
            aura.addColorStop(0, glowColor);
            aura.addColorStop(1, 'rgba(232, 190, 116, 0)');
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, width, height);
        }

        for (let i = 0; i < ambient.length; i++) {
            const p = ambient[i];
            p.wave += p.waveSpeed;
            p.x += p.vx + Math.sin(p.wave) * 0.38;
            p.y += p.vy;
            p.rot += p.rotSpeed;
            p.life++;
            p.alpha = p.baseAlpha * Math.sin(Math.PI * (p.life / p.maxLife));
            if (p.y < -36 || p.life >= p.maxLife) {
                ambient[i] = spawnAmbient(false);
            }
            drawParticleShape(ctx, p);
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i];
            b.vx *= b.drag;
            b.vy = b.vy * b.drag + b.gravity;
            if (b.swaySpeed) {
                b.sway += b.swaySpeed;
                b.x += Math.sin(b.sway) * 0.65;
            }
            if (b.tiltSpeed) b.tilt += b.tiltSpeed;
            b.x += b.vx;
            b.y += b.vy;
            b.rot += b.rotSpeed;
            b.life++;
            const fadeStart = b.maxLife * 0.65;
            b.alpha = b.life > fadeStart ? b.baseAlpha * (1 - (b.life - fadeStart) / (b.maxLife - fadeStart)) : b.baseAlpha;
            drawParticleShape(ctx, b);
            if (b.life >= b.maxLife || b.y > height + 40) bursts.splice(i, 1);
        }

        rafId = requestAnimationFrame(tick);
    }

    let io;
    if (container && 'IntersectionObserver' in window) {
        io = new IntersectionObserver(entries => {
            paused = !entries[0]?.isIntersecting;
        }, {threshold: 0.02});
        io.observe(container);
    }

    window.addEventListener('resize', resize, {passive: true});
    rafId = requestAnimationFrame(tick);

    return {
        resize,
        burst,
        confettiExplosion,
        destroy() {
            disposed = true;
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            io?.disconnect();
        },
    };
}

// ─── Preloader 3D Gatefold Card Opening + Canvas Sparks ───────────────────────
let loaderField = null;
let loaderInitialized = false;

export function initializeLoaderCinema() {
    if (loaderInitialized) return;
    loaderInitialized = true;

    const bar = document.getElementById('loader-progress-fill');
    if (bar) bar.classList.add('loader-bar-shimmer');
    const couple = document.querySelector('.loader-couple');
    if (couple) couple.classList.add('loader-couple-reveal');
    const em = document.querySelector('.loader-emblem');
    if (em) em.classList.add('loader-emblem-pulse');
    const btn = document.querySelector('.loader-enter-btn');
    if (btn) btn.classList.add('loader-btn-glow');

    const preloader = document.getElementById('preloader');
    const card = document.getElementById('inv-card');
    if (!preloader || getComputedStyle(preloader).display === 'none') return;

    const canvas = document.getElementById('loader-canvas');
    loaderField = createParticleField(canvas, {
        count: 38,
        glowColor: 'rgba(232, 190, 116, .18)',
        container: preloader,
    });

    if (reduced()) {
        card?.classList.add('is-unfolding');
    } else if (card) {
        setTimeout(() => {
            card.classList.add('is-unfolding');
            if (loaderField && canvas) {
                loaderField.burst(canvas.clientWidth / 2, canvas.clientHeight / 2, 46, 0.9);
            }
        }, 320);
    }

    window.addEventListener('wedding:entering', () => {
        card?.classList.add('is-entering');
        if (loaderField && canvas) {
            loaderField.burst(canvas.clientWidth / 2, canvas.clientHeight / 2, 74, 1.25);
        }
    }, {once: true});

    window.addEventListener('wedding:entered', () => {
        setTimeout(() => loaderField?.destroy(), 700);
    }, {once: true});
}

// ─── Hero Particle Canvas + Depth Parallax (preserves collage panning) ────────
function initHeroParallax(section) {
    if (reduced()) return;
    // Transform #viewport (container), never #wall — collage.js owns #wall transforms.
    const viewport = section.querySelector('#viewport');
    const overlay = section.querySelector('.overlay-home-wall');
    const intro = section.querySelector('.intro-wrapper');
    if (!viewport && !intro) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, active = true;

    const io = new IntersectionObserver(entries => {
        active = Boolean(entries[0]?.isIntersecting);
    }, {threshold: 0.05});
    io.observe(section);

    function frame() {
        if (active && !document.hidden) {
            cx = lerp(cx, tx, 0.07);
            cy = lerp(cy, ty, 0.07);
            if (viewport) viewport.style.transform = `translate3d(${cx * -0.02}px,${cy * -0.02}px,0) scale(1.035)`;
            if (overlay) overlay.style.transform = `translate3d(${cx * 0.015}px,${cy * 0.015}px,0)`;
            if (intro) intro.style.transform = `translate3d(${cx * 0.045}px,${cy * 0.045}px,0)`;
        }
        requestAnimationFrame(frame);
    }

    section.addEventListener('mousemove', e => {
        tx = e.clientX - window.innerWidth / 2;
        ty = e.clientY - window.innerHeight / 2;
    }, {passive: true});

    section.addEventListener('touchmove', e => {
        const touch = e.touches[0];
        if (!touch) return;
        tx = touch.clientX - window.innerWidth / 2;
        ty = touch.clientY - window.innerHeight / 2;
    }, {passive: true});

    section.addEventListener('mouseleave', () => { tx = 0; ty = 0; }, {passive: true});
    requestAnimationFrame(frame);
}

// ─── Hero Cinematic Text Entrance ─────────────────────────────────────────────
const ENTRANCE_SELECTORS = [
    '.intro-subtitle',
    '.intro-title',
    '.wedding-heading',
    '.wedding-hero-link',
];

let entrancePrepared = false;
let entranceRan = false;

function prepEntrance() {
    if (entrancePrepared || reduced()) return;
    entrancePrepared = true;
    ENTRANCE_SELECTORS.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => {
            el.dataset.cinemaReady = '1';
            el.style.opacity = '0';
            el.style.transform = 'translateY(26px)';
            el.style.filter = 'blur(6px)';
            el.style.transition = 'opacity .85s cubic-bezier(.22,1,.36,1), transform .85s cubic-bezier(.22,1,.36,1), filter .85s cubic-bezier(.22,1,.36,1)';
        });
    });
}

function runEntrance() {
    if (entranceRan) return;
    entranceRan = true;
    if (reduced()) return;

    let delay = 90;
    ENTRANCE_SELECTORS.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => {
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'none';
                el.style.filter = 'blur(0)';
            }, delay);
            delay += 150;
        });
    });

    setTimeout(() => {
        document.querySelectorAll('.intro-title').forEach(el => el.classList.add('cinema-shimmer'));
    }, delay + 300);
}

// ─── Scroll Reveal Upgrades ───────────────────────────────────────────────────
function initScrollEntrances() {
    if (reduced()) return;
    const targets = document.querySelectorAll(
        '.section-heading-new, .wedding-scroll, .events-carousel, .couple-photo, .couple-card, .selected-gallery a, .contact-section > img, .contact-section > div'
    );
    targets.forEach(el => el.classList.add('site-reveal'));

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
        });
    }, {threshold: 0.04, rootMargin: '0px 0px -16px 0px'});

    targets.forEach(el => io.observe(el));
}

// ─── Ambient Blurred Pink Petals (Parallax Depth Layers) ──────────────────────
function mountAmbientPetals() {
    const host = document.getElementById('scroll-ambient-petals');
    if (!host || host.childElementCount || reduced()) return;

    const layers = [
        {size: [9, 12], blur: '2.4px', dur: [14, 18], op: 0.42, scale: 0.82},
        {size: [13, 16], blur: '1px', dur: [10, 13], op: 0.62, scale: 1},
        {size: [17, 20], blur: '0.2px', dur: [7.5, 9.8], op: 0.78, scale: 1.15},
    ];
    const total = window.innerWidth <= 767 ? 14 : 20;

    for (let i = 0; i < total; i++) {
        const layer = layers[i % layers.length];
        const petal = document.createElement('span');
        petal.className = 'ambient-pink-petal';
        petal.style.left = ((i * (100 / total)) + rand(-2, 3)) % 98 + '%';
        petal.style.setProperty('--ap-size', rand(...layer.size).toFixed(1) + 'px');
        petal.style.setProperty('--ap-blur', layer.blur);
        petal.style.setProperty('--ap-dur', rand(...layer.dur).toFixed(1) + 's');
        petal.style.setProperty('--ap-delay', (-rand(0, 12)).toFixed(2) + 's');
        petal.style.setProperty('--ap-op', String(layer.op));
        petal.style.setProperty('--ap-scale', String(layer.scale));
        petal.style.setProperty('--ap-sway', (rand(18, 44) * (i % 2 ? 1 : -1)).toFixed(0) + 'px');
        host.append(petal);
    }
}

// ─── Patrika Dynamic Data, Countdown & .ICS / Google Calendar ─────────────────
function populatePatrikaData(settings) {
    const events = Array.isArray(settings?.events)
        ? [...settings.events].filter(e => e.date).sort((a, b) => a.date.localeCompare(b.date))
        : [];

    const dateEl = document.getElementById('scroll-main-date');
    const dayEl = document.getElementById('scroll-main-day');
    const venueEl = document.getElementById('scroll-main-venue');
    const grid = document.getElementById('date-reveal-grid');

    if (events.length) {
        const first = new Date(events[0].date + 'T12:00:00+05:30');
        const last = new Date(events.at(-1).date + 'T12:00:00+05:30');
        const fmt = (d, opts) => d.toLocaleDateString('en-GB', {...opts, timeZone: 'Asia/Kolkata'});

        if (dateEl) {
            delete dateEl.dataset.enOriginal;
            dateEl.textContent = events.length > 1
                ? `${fmt(first, {day: 'numeric', month: 'short'})} – ${fmt(last, {day: 'numeric', month: 'short', year: 'numeric'})}`
                : fmt(first, {day: 'numeric', month: 'long', year: 'numeric'});
        }

        if (dayEl) {
            delete dayEl.dataset.enOriginal;
            const d1 = fmt(first, {weekday: 'long'});
            const d2 = fmt(last, {weekday: 'long'});
            dayEl.textContent = events.length > 1 && d1 !== d2
                ? `${d1} to ${d2} · Auspicious Week`
                : `${d1} · Auspicious Celebration`;
        }

        if (grid) {
            grid.innerHTML = events.map((ev, i) => {
                const label = fmt(new Date(ev.date + 'T12:00:00+05:30'), {month: 'short', day: 'numeric'});
                return `<a href="#services" class="dr-event" data-event-index="${i}" data-en-name="${esc(ev.name)}" data-hi-name="${esc(ev.hindi || ev.name)}"><span class="dr-name">${esc(ev.name)}</span><span class="dr-date">${esc(label)}</span></a>`;
            }).join('');
        }
    }

    if (venueEl && settings?.venue) {
        delete venueEl.dataset.enOriginal;
        venueEl.textContent = settings.venue;
    }

    return events;
}

function formatIcsDay(isoDate, addDays = 0) {
    const dt = new Date(isoDate + 'T12:00:00+05:30');
    dt.setUTCDate(dt.getUTCDate() + addDays);
    return dt.toISOString().slice(0, 10).replace(/-/g, '');
}

function escapeIcsText(value) {
    return String(value ?? '').replace(/[\\,;]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
}

function initCountdownAndCalendar(settings, events) {
    const extras = document.getElementById('scroll-unlocked-extras');
    const headingEl = document.getElementById('countdown-heading');
    const cdGrid = document.getElementById('wedding-countdown');
    const daysEl = document.getElementById('cd-days');
    const hrsEl = document.getElementById('cd-hrs');
    const minEl = document.getElementById('cd-min');
    const secEl = document.getElementById('cd-sec');
    const calBtn = document.getElementById('add-to-calendar-btn');
    const gcalLink = document.getElementById('gcal-link');

    const startIso = events[0]?.date || '2027-02-08';
    const endIso = events.at(-1)?.date || startIso;
    const targetMs = Date.parse(`${startIso}T10:00:00+05:30`);
    const pad2 = n => String(Math.max(0, Math.floor(n))).padStart(2, '0');

    let timer = null;
    let inView = false;

    function renderTick() {
        const diff = targetMs - Date.now();
        if (diff <= 0) {
            if (cdGrid) cdGrid.hidden = true;
            if (headingEl) {
                delete headingEl.dataset.enOriginal;
                headingEl.textContent = 'The wedding celebrations are here!';
            }
            if (timer) { clearInterval(timer); timer = null; }
            return;
        }
        const totalSec = Math.floor(diff / 1000);
        if (daysEl) daysEl.textContent = pad2(totalSec / 86400);
        if (hrsEl) hrsEl.textContent = pad2((totalSec % 86400) / 3600);
        if (minEl) minEl.textContent = pad2((totalSec % 3600) / 60);
        if (secEl) secEl.textContent = pad2(totalSec % 60);
    }

    function syncCountdownLoop() {
        const active = Boolean(extras && !extras.hidden && inView && !document.hidden);
        if (active && !timer) {
            renderTick();
            timer = setInterval(renderTick, 1000);
        } else if (!active && timer) {
            clearInterval(timer);
            timer = null;
        }
    }

    if (extras && 'IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            inView = Boolean(entries[0]?.isIntersecting);
            syncCountdownLoop();
        }, {threshold: 0.02}).observe(extras);
    }
    document.addEventListener('visibilitychange', syncCountdownLoop);

    // Calendar integration (.ics download + Google Calendar link)
    const couple = settings?.coupleNames || 'Tarun & Shelu';
    const title = `${couple} — Wedding Celebrations`;
    const locationText = settings?.venue || events.find(e => e.venue)?.venue || 'Wedding Venue';
    const schedule = events.map(e => `${e.name}: ${e.date}${e.time ? ' (' + e.time + ')' : ''}`).join('\n');
    const description = `Join us to celebrate ${couple}.\n${schedule}`;

    if (gcalLink) {
        const params = new URLSearchParams({
            action: 'TEMPLATE',
            text: title,
            dates: `${formatIcsDay(startIso)}/${formatIcsDay(endIso, 1)}`,
            details: description,
            location: locationText,
        });
        gcalLink.href = 'https://calendar.google.com/calendar/render?' + params.toString();
    }

    if (calBtn) {
        calBtn.addEventListener('click', () => {
            const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
            const ics = [
                'BEGIN:VCALENDAR',
                'VERSION:2.0',
                'PRODID:-//Tarun & Shelu//Wedding Patrika//EN',
                'BEGIN:VEVENT',
                `UID:tarun-shelu-${startIso}@wedding`,
                `DTSTAMP:${stamp}`,
                `DTSTART;VALUE=DATE:${formatIcsDay(startIso)}`,
                `DTEND;VALUE=DATE:${formatIcsDay(endIso, 1)}`,
                `SUMMARY:${escapeIcsText(title)}`,
                `LOCATION:${escapeIcsText(locationText)}`,
                `DESCRIPTION:${escapeIcsText(description)}`,
                'END:VEVENT',
                'END:VCALENDAR',
            ].join('\r\n');
            const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'tarun-shelu-wedding.ics';
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
    }

    return function revealExtras() {
        if (!extras) return;
        extras.hidden = false;
        inView = true;
        renderTick();
        requestAnimationFrame(() => extras.classList.add('is-visible'));
        syncCountdownLoop();
    };
}

// ─── Interactive Scroll Unroll + Spring Physics + Velocity Tassel ──────────────
function initPatrikaScroll(settings) {
    const section = document.getElementById('save-the-date');
    const scrollBox = document.getElementById('wedding-scroll');
    const viewport = document.getElementById('scroll-paper-viewport');
    const paperInner = document.getElementById('scroll-paper-inner');
    const rollerBottom = document.getElementById('scroll-roller-bottom');
    const latkan = document.getElementById('scroll-latkan');
    const pullBtn = document.getElementById('date-reveal-btn');
    const canvas = document.getElementById('date-burst-canvas');
    if (!section || !scrollBox || !viewport || !paperInner || !rollerBottom) return;

    mountAmbientPetals();
    const events = populatePatrikaData(settings);
    const revealExtras = initCountdownAndCalendar(settings, events);
    const burstField = createParticleField(canvas, {count: 0, container: section});

    let currentY = 0;
    let springVel = 0;
    let springRaf = 0;
    let dragging = false;
    let unlocked = false;
    let startY = 0;
    let startScrollY = 0;
    let lastMoveY = 0;
    let lastMoveTime = 0;
    let totalTravel = 0;

    const getMaxH = () => Math.max(240, paperInner.scrollHeight || 320);

    function setViewportHeight(px) {
        currentY = Math.max(0, px);
        viewport.style.height = currentY.toFixed(1) + 'px';
    }

    function setTasselTilt(deg) {
        if (!latkan) return;
        const clamped = Math.max(-22, Math.min(22, deg));
        latkan.style.transform = `rotate(${clamped.toFixed(1)}deg)`;
    }

    function stopSpring() {
        if (springRaf) {
            cancelAnimationFrame(springRaf);
            springRaf = 0;
        }
    }

    function animateSpringTo(targetY, {stiffness = 220, damping = 12, onSettled} = {}) {
        stopSpring();
        if (reduced()) {
            setViewportHeight(targetY);
            if (targetY > 0) viewport.style.height = 'auto';
            onSettled?.();
            return;
        }
        let lastT = performance.now();

        function step(now) {
            const dt = Math.min(0.032, Math.max(0.004, (now - lastT) / 1000));
            lastT = now;

            const displacement = currentY - targetY;
            const force = -stiffness * displacement;
            springVel = (springVel + force * dt) * Math.exp(-damping * dt);
            currentY += springVel * dt;

            // Clamp visual height >= 0 while applying subtle overscroll bounce when snapping closed
            if (currentY < 0 && targetY === 0) {
                viewport.style.height = '0px';
                rollerBottom.style.transform = `translateY(${Math.max(-8, currentY * 0.35).toFixed(1)}px)`;
            } else {
                rollerBottom.style.transform = '';
                viewport.style.height = currentY.toFixed(1) + 'px';
            }
            setTasselTilt(-springVel * 0.035);

            if (Math.abs(displacement) < 0.7 && Math.abs(springVel) < 8) {
                currentY = Math.max(0, targetY);
                springVel = 0;
                rollerBottom.style.transform = '';
                viewport.style.height = targetY > 0 ? 'auto' : '0px';
                setTasselTilt(0);
                springRaf = 0;
                onSettled?.();
                return;
            }
            springRaf = requestAnimationFrame(step);
        }
        springRaf = requestAnimationFrame(step);
    }

    function fireCelebration() {
        if (!burstField || !canvas || reduced()) return;
        burstField.resize();
        const rect = scrollBox.getBoundingClientRect();
        const secRect = section.getBoundingClientRect();
        const cx = rect.left - secRect.left + rect.width / 2;
        const cy = rect.top - secRect.top + Math.min(rect.height * 0.48, 220);
        burstField.confettiExplosion(cx, cy, 94);
        setTimeout(() => burstField.confettiExplosion(cx, cy + 20, 48), 260);
    }

    function unlockScroll() {
        const maxH = getMaxH();
        const firstUnlock = !unlocked;
        unlocked = true;
        scrollBox.dataset.unlocked = 'true';
        pullBtn?.setAttribute('aria-expanded', 'true');

        animateSpringTo(maxH, {
            stiffness: 190,
            damping: 13,
        });

        if (firstUnlock) {
            fireCelebration();
            setTimeout(revealExtras, reduced() ? 0 : 280);
            window.dispatchEvent(new CustomEvent('wedding:datesRevealed'));
        }
    }

    rollerBottom.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        stopSpring();
        if (unlocked) currentY = viewport.getBoundingClientRect().height;
        dragging = true;
        startY = e.clientY;
        startScrollY = currentY;
        lastMoveY = e.clientY;
        lastMoveTime = performance.now();
        totalTravel = 0;
        rollerBottom.classList.add('is-dragging');
        rollerBottom.setPointerCapture(e.pointerId);
    });

    rollerBottom.addEventListener('pointermove', e => {
        if (!dragging) return;
        const now = performance.now();
        const maxH = getMaxH();
        const dy = e.clientY - startY;
        totalTravel = Math.max(totalTravel, Math.abs(dy));

        let nextY = startScrollY + dy;
        if (nextY < 0) nextY *= 0.2;
        else if (nextY > maxH) nextY = maxH + (nextY - maxH) * 0.24;
        setViewportHeight(nextY);

        const dt = Math.max(8, now - lastMoveTime);
        const velocity = (e.clientY - lastMoveY) / dt;
        setTasselTilt(-velocity * 18);
        lastMoveY = e.clientY;
        lastMoveTime = now;
    });

    function finishDrag(e) {
        if (!dragging) return;
        dragging = false;
        rollerBottom.classList.remove('is-dragging');
        if (rollerBottom.hasPointerCapture?.(e.pointerId)) {
            rollerBottom.releasePointerCapture(e.pointerId);
        }
        setTasselTilt(0);

        const maxH = getMaxH();
        if (unlocked) {
            animateSpringTo(maxH, {stiffness: 240, damping: 14});
            if (totalTravel > 28) fireCelebration();
            return;
        }

        // Support clean tap/click fallback as well as > 56% drag threshold unlock.
        if (totalTravel < 10 || currentY >= maxH * 0.56) {
            unlockScroll();
        } else {
            animateSpringTo(0, {stiffness: 250, damping: 11});
        }
    }

    rollerBottom.addEventListener('pointerup', finishDrag);
    rollerBottom.addEventListener('pointercancel', finishDrag);

    // Keyboard or synthetic tap activation on the pull pill button.
    pullBtn?.addEventListener('click', () => {
        if (!unlocked) unlockScroll();
    });

    // Smooth jump & carousel select when clicking a milestone chip inside the unrolled patrika.
    document.getElementById('date-reveal-grid')?.addEventListener('click', e => {
        const chip = e.target.closest('.dr-event');
        if (!chip) return;
        e.preventDefault();
        const idx = Number(chip.dataset.eventIndex);
        if (Number.isInteger(idx)) {
            window.dispatchEvent(new CustomEvent('wedding:selectEvent', {detail: idx}));
        }
        document.getElementById('services')?.scrollIntoView({behavior: 'smooth'});
    });
}

// ─── Celebrations Depth-of-Field Infinite Coverflow Carousel ──────────────────
const EVENT_THEMES = {
    haldi: {
        grad: 'linear-gradient(135deg, #f9d959 0%, #eab22b 100%)',
        accent: '#d39512',
        bg: '#fff9e8',
        anim: 'anim-bounce',
        swatch: '#f2c63b',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.3 2 3.5 2 3.5-2 3.5-2"/><circle cx="9.2" cy="10" r=".9" fill="currentColor"/><circle cx="14.8" cy="10" r=".9" fill="currentColor"/></svg>',
    },
    mehendi: {
        grad: 'linear-gradient(135deg, #86d6a2 0%, #44a472 100%)',
        accent: '#2e8b5c',
        bg: '#eefaf2',
        anim: 'anim-swing',
        swatch: '#8ec492',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c4 4 6 8.5 6 12.5a6 6 0 1 1-12 0C6 11.5 8 7 12 3z"/><path d="M12 9v8M9.5 13.5 12 11l2.5 2.5"/></svg>',
    },
    sangeet: {
        grad: 'linear-gradient(135deg, #cb66bd 0%, #7d3699 100%)',
        accent: '#8b36a8',
        bg: '#f9effb',
        anim: 'anim-pulse',
        swatch: '#9f55b8',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>',
    },
    ganga: {
        grad: 'linear-gradient(135deg, #f3a153 0%, #d46931 100%)',
        accent: '#c85c24',
        bg: '#fff4eb',
        anim: 'anim-spin',
        swatch: '#d67d47',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>',
    },
    blessings: {
        grad: 'linear-gradient(135deg, #e06a6d 0%, #a22d37 100%)',
        accent: '#a8323c',
        bg: '#fdf0f2',
        anim: 'anim-bounce',
        swatch: '#bd4b57',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c1.7 2.2 2.2 3.8 1.2 5.3a1.5 1.5 0 0 1-2.4 0C9.8 7.8 10.3 6.2 12 4z"/><path d="M5 13h14c0 4-3 6-7 6s-7-2-7-6z"/><path d="M8 19h8"/></svg>',
    },
};

const DRESS_COLORS = [
    [/lavender|lilac|violet/i, '#b2a0cd'],
    [/pista|mint|green|sage/i, '#95c49b'],
    [/yellow|haldi|mustard|marigold/i, '#efc33f'],
    [/rajputani|crimson|maroon|red|bridal/i, '#b93f4b'],
    [/pink|rose|blush/i, '#eb97ad'],
    [/purple|magenta|plum/i, '#9c52b2'],
    [/gold|champagne|ivory|cream/i, '#d6b170'],
];

const PIN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 1 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';

function resolveTheme(ev = {}) {
    const key = ev.image || (/haldi/i.test(ev.name) ? 'haldi' : /mehendi/i.test(ev.name) ? 'mehendi' : /sangeet/i.test(ev.name) ? 'sangeet' : /ganga/i.test(ev.name) ? 'ganga' : 'blessings');
    return EVENT_THEMES[key] || EVENT_THEMES.blessings;
}

function resolveDressHex(themeText, fallbackHex) {
    for (const [rx, hex] of DRESS_COLORS) {
        if (rx.test(themeText || '')) return hex;
    }
    return fallbackHex;
}

function enhanceEventCard(card, ev = {}) {
    card.classList.remove('site-reveal', 'is-visible');
    const theme = resolveTheme(ev);
    card.style.setProperty('--ev-grad', theme.grad);
    card.style.setProperty('--ev-accent', theme.accent);

    const pic = card.querySelector('.event-picture');
    const body = card.querySelector('.event-body');
    if (pic && body && !card.querySelector('.event-theme-badge')) {
        const badge = document.createElement('div');
        badge.className = `event-theme-badge ${theme.anim}`;
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML = theme.icon;
        body.prepend(badge);
    }

    // Upgrade dress code pill into an interactive tap-to-copy color swatch button.
    const oldDress = card.querySelector('.dress-tag');
    if (oldDress && oldDress.tagName !== 'BUTTON') {
        const dressName = oldDress.textContent.trim();
        const hex = resolveDressHex(dressName, theme.swatch);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dress-tag-btn';
        btn.setAttribute('aria-label', `${dressName} dress color ${hex}`);
        btn.innerHTML = `<span class="dress-swatch-dot" style="background:${hex}"></span><span class="dress-tag">${esc(dressName)}</span><span class="dress-copied-note" hidden></span>`;
        btn.addEventListener('pointerdown', e => e.stopPropagation());
        btn.addEventListener('click', e => {
            e.stopPropagation();
            navigator.clipboard?.writeText(hex).catch(() => {});
            const note = btn.querySelector('.dress-copied-note');
            if (!note) return;
            note.textContent = hex.toUpperCase();
            note.hidden = false;
            clearTimeout(btn._copyTimer);
            btn._copyTimer = setTimeout(() => { note.hidden = true; }, 1800);
        });
        oldDress.replaceWith(btn);
    }

    // Upgrade venue text into a clickable Google Maps pin pill (preserving .event-venue span for Hindi translation).
    const oldDir = card.querySelector('.event-body .site-text-link');
    const venueEl = card.querySelector('.event-venue');
    const mapHref = oldDir?.getAttribute('href') || ev.mapUrl || '';
    if (venueEl && !venueEl.closest('.event-venue-pin')) {
        const venueText = venueEl.textContent.trim();
        const hasRealVenue = venueText && !/to be announced/i.test(venueText);
        const href = mapHref || (hasRealVenue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueText)}` : '');
        const pin = document.createElement(href ? 'a' : 'div');
        pin.className = 'event-venue-pin';
        if (href) {
            pin.href = href;
            pin.target = '_blank';
            pin.rel = 'noopener';
            pin.addEventListener('pointerdown', e => e.stopPropagation());
            pin.addEventListener('click', e => e.stopPropagation());
        }
        pin.innerHTML = PIN_SVG;
        venueEl.replaceWith(pin);
        pin.append(venueEl);
        oldDir?.remove();
    }
}

function wrapDelta(index, pos, length) {
    const raw = ((index - pos) % length + length) % length;
    return raw > length / 2 ? raw - length : raw;
}

function initEventsCarousel(settings) {
    const section = document.getElementById('services');
    const stage = document.getElementById('events-carousel');
    const track = document.getElementById('wedding-events');
    const dotsHost = document.getElementById('events-dots');
    if (!section || !stage || !track) return;

    const originals = [...track.querySelectorAll('.wedding-event')];
    const events = Array.isArray(settings?.events) ? settings.events : [];
    const baseCount = originals.length;
    if (!baseCount) return;

    originals.forEach((card, i) => enhanceEventCard(card, events[i]));

    // Ensure at least 4 cards for smooth circular wraparound unless there is only 1 event.
    const cards = [...originals];
    if (baseCount === 2 || baseCount === 3) {
        originals.forEach((orig, i) => {
            const clone = orig.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            enhanceEventCard(clone, events[i]);
            track.append(clone);
            cards.push(clone);
        });
    }

    const M = cards.length;
    track.classList.add('is-carousel');

    // Pagination dots (1 per real event)
    const dots = [];
    if (dotsHost && baseCount > 1) {
        dotsHost.innerHTML = '';
        for (let i = 0; i < baseCount; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'ev-dot';
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', events[i]?.name || `Celebration ${i + 1}`);
            dot.addEventListener('click', () => {
                goToBaseIndex(i);
                resetAutoplayCooldown();
            });
            dotsHost.append(dot);
            dots.push(dot);
        }
    } else if (dotsHost) {
        stage.querySelector('.events-controls')?.setAttribute('hidden', '');
    }

    let trackPos = 0;
    let targetPos = 0;
    let springVel = 0;
    let springRaf = 0;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let axisLock = '';
    let dragStartPos = 0;
    let lastX = 0;
    let lastT = 0;
    let dragVelX = 0;
    let totalDragX = 0;
    let hoverPaused = false;
    let inView = false;
    let autoTimer = null;
    let cooldownTimer = null;

    const getStepPx = () => (window.innerWidth <= 767 ? Math.min(262, track.clientWidth * 0.68) : Math.min(312, track.clientWidth * 0.36));

    function updateThemeState(activeBase) {
        const ev = events[activeBase] || {};
        const theme = resolveTheme(ev);
        section.style.setProperty('--events-bg', theme.bg);
        stage.style.setProperty('--ev-accent', theme.accent);
        dots.forEach((dot, i) => {
            const active = i === activeBase;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-selected', String(active));
        });
    }

    function renderAt(pos) {
        const stepPx = getStepPx();
        let bestIdx = 0;
        let bestDist = Infinity;

        for (let i = 0; i < M; i++) {
            const delta = wrapDelta(i, pos, M);
            const absD = Math.abs(delta);
            if (absD < bestDist) {
                bestDist = absD;
                bestIdx = i;
            }
            const card = cards[i];
            const tx = delta * stepPx;
            const scale = Math.max(0.84, 1 - absD * 0.11);
            // Gentle depth-of-field blur (0px center -> ~1.05px adjacent, max 1.35px)
            const blur = reduced() ? 0 : Math.min(1.35, Math.max(0, absD - 0.06) * 1.1);
            const opacity = absD > 2.25 ? 0 : Math.max(0.42, 1 - absD * 0.2);

            card.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`;
            card.style.opacity = opacity.toFixed(3);
            card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
            card.style.zIndex = String(Math.round(30 - absD * 6));
            card.style.pointerEvents = opacity > 0.2 ? 'auto' : 'none';
            card.classList.toggle('is-active', absD < 0.35);
        }

        const activeBase = ((bestIdx % baseCount) + baseCount) % baseCount;
        updateThemeState(activeBase);
    }

    function stopSpring() {
        if (springRaf) {
            cancelAnimationFrame(springRaf);
            springRaf = 0;
        }
    }

    function springTo(dest, stiffness = 175, damping = 18) {
        targetPos = dest;
        stopSpring();
        if (reduced()) {
            trackPos = targetPos;
            renderAt(trackPos);
            return;
        }
        let prev = performance.now();
        function frame(now) {
            const dt = Math.min(0.032, Math.max(0.004, (now - prev) / 1000));
            prev = now;
            const diff = trackPos - targetPos;
            springVel = (springVel - stiffness * diff * dt) * Math.exp(-damping * dt);
            trackPos += springVel * dt;
            renderAt(trackPos);
            if (Math.abs(diff) < 0.002 && Math.abs(springVel) < 0.02) {
                trackPos = targetPos;
                springVel = 0;
                renderAt(trackPos);
                springRaf = 0;
                return;
            }
            springRaf = requestAnimationFrame(frame);
        }
        springRaf = requestAnimationFrame(frame);
    }

    function goBy(step) {
        if (M <= 1) return;
        springTo(Math.round(targetPos) + step, 145, 17);
    }

    function goToBaseIndex(index) {
        const curMod = ((Math.round(targetPos) % baseCount) + baseCount) % baseCount;
        let diff = index - curMod;
        if (diff > baseCount / 2) diff -= baseCount;
        if (diff < -baseCount / 2) diff += baseCount;
        goBy(diff);
    }

    function stopAutoplay() {
        if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }

    function startAutoplay() {
        stopAutoplay();
        if (M <= 1 || reduced() || !inView || hoverPaused || dragging || document.hidden) return;
        autoTimer = setInterval(() => {
            goBy(1);
        }, 3800);
    }

    function resetAutoplayCooldown() {
        stopAutoplay();
        clearTimeout(cooldownTimer);
        cooldownTimer = setTimeout(() => startAutoplay(), 1400);
    }

    // Touch & Mouse continuous drag
    track.addEventListener('pointerdown', e => {
        if (M <= 1 || (e.pointerType === 'mouse' && e.button !== 0)) return;
        stopSpring();
        stopAutoplay();
        dragging = true;
        axisLock = '';
        startX = e.clientX;
        startY = e.clientY;
        dragStartPos = trackPos;
        lastX = e.clientX;
        lastT = performance.now();
        dragVelX = 0;
        totalDragX = 0;
        track.classList.add('is-dragging');
        if (e.pointerType === 'mouse') track.setPointerCapture(e.pointerId);
    });

    track.addEventListener('pointermove', e => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!axisLock) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            axisLock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
            if (axisLock === 'y') {
                dragging = false;
                track.classList.remove('is-dragging');
                springTo(Math.round(trackPos));
                return;
            }
        }
        const now = performance.now();
        const stepPx = getStepPx();
        totalDragX = Math.max(totalDragX, Math.abs(dx));
        trackPos = dragStartPos - dx / stepPx;
        renderAt(trackPos);

        const dt = Math.max(8, now - lastT);
        dragVelX = (e.clientX - lastX) / dt;
        lastX = e.clientX;
        lastT = now;
    }, {passive: true});

    function releaseDrag(e) {
        if (!dragging) return;
        dragging = false;
        track.classList.remove('is-dragging');
        if (track.hasPointerCapture?.(e.pointerId)) track.releasePointerCapture(e.pointerId);

        const stepPx = getStepPx();
        const momentum = (dragVelX * 165) / stepPx;
        const clampedMomentum = Math.max(-1.2, Math.min(1.2, momentum));
        springTo(Math.round(trackPos - clampedMomentum), 185, 19);
        resetAutoplayCooldown();
    }

    track.addEventListener('pointerup', releaseDrag);
    track.addEventListener('pointercancel', releaseDrag);

    // Click side card smoothly to bring it to center.
    cards.forEach((card, i) => {
        card.addEventListener('click', () => {
            if (totalDragX > 10) return;
            const delta = wrapDelta(i, trackPos, M);
            if (Math.abs(delta) >= 0.45) {
                goBy(Math.round(delta));
                resetAutoplayCooldown();
            }
        });
    });

    stage.querySelector('.ev-prev')?.addEventListener('click', () => {
        goBy(-1);
        resetAutoplayCooldown();
    });
    stage.querySelector('.ev-next')?.addEventListener('click', () => {
        goBy(1);
        resetAutoplayCooldown();
    });

    stage.addEventListener('mouseenter', () => { hoverPaused = true; stopAutoplay(); });
    stage.addEventListener('mouseleave', () => { hoverPaused = false; startAutoplay(); });
    stage.addEventListener('focusin', () => { hoverPaused = true; stopAutoplay(); });
    stage.addEventListener('focusout', () => { hoverPaused = false; startAutoplay(); });

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            inView = Boolean(entries[0]?.isIntersecting);
            if (inView) startAutoplay();
            else stopAutoplay();
        }, {threshold: 0.15}).observe(stage);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAutoplay();
        else startAutoplay();
    });

    window.addEventListener('wedding:selectEvent', e => {
        const idx = Number(e?.detail);
        if (Number.isInteger(idx) && idx >= 0 && idx < baseCount) {
            goToBaseIndex(idx);
            resetAutoplayCooldown();
        }
    });

    window.addEventListener('resize', () => renderAt(trackPos), {passive: true});
    renderAt(0);
}

// ─── Public API ───────────────────────────────────────────────────────────────
export function initializeCinema(settings = {}) {
    initializeLoaderCinema();

    const homeSection = document.getElementById('home');
    if (homeSection && !reduced()) {
        if (!document.getElementById('wedding-canvas')) {
            const heroCanvas = document.createElement('canvas');
            heroCanvas.id = 'wedding-canvas';
            heroCanvas.setAttribute('aria-hidden', 'true');
            homeSection.style.position = 'relative';
            homeSection.prepend(heroCanvas);
            createParticleField(heroCanvas, {
                count: window.innerWidth <= 767 ? 28 : 48,
                container: homeSection,
            });
        }
        initHeroParallax(homeSection);
    }

    prepEntrance();
    initPatrikaScroll(settings);
    initEventsCarousel(settings);
    window.dispatchEvent(new CustomEvent('wedding:cinemaReady'));
    initScrollEntrances();

    const preloader = document.getElementById('preloader');
    const preloaderGone = !preloader || preloader.classList.contains('is-leaving') || getComputedStyle(preloader).display === 'none';

    if (preloaderGone) {
        runEntrance();
    } else {
        const mo = new MutationObserver(() => {
            if (preloader.classList.contains('is-leaving') || preloader.style.display === 'none') {
                mo.disconnect();
                runEntrance();
            }
        });
        mo.observe(preloader, {attributes: true, attributeFilter: ['class', 'style']});
        window.addEventListener('wedding:entered', runEntrance, {once: true});
    }
}
