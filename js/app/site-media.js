export const PHOTO_SLOTS = [
    {name: 'couplePhoto', title: 'Tarun & Shelu — together', hint: 'The large couple photograph above the two introductions.', anchor: 'about', shape: 'landscape'},
    {name: 'groomPhoto', title: 'The groom — Tarun', hint: 'The portrait on the groom’s introduction card.', anchor: 'about', shape: 'portrait'},
    {name: 'bridePhoto', title: 'The bride — Shelu', hint: 'The portrait on the bride’s introduction card.', anchor: 'about', shape: 'portrait'},
    {name: 'venuePhoto', title: 'Come celebrate with us — venue', hint: 'The venue photograph beside the address and RSVP details.', anchor: 'contact', shape: 'landscape'},
    {name: 'heroPhoto', title: 'Homepage — single background', hint: 'Used only when no photos are selected in Homepage banner.', anchor: 'home', shape: 'landscape', fixed: true},
    {name: 'adminBackground', title: 'Family Studio — background', hint: 'The background of this admin panel.', shape: 'landscape', fixed: true}
];

export function photoDisplay(value) {
    return {fit: value?.fit === 'cover' ? 'cover' : 'contain', position: ['top', 'center', 'bottom'].includes(value?.position) ? value.position : 'center'};
}

// Accept the Share > Embed a map URL or pasted iframe, never arbitrary HTML.
export function mapEmbedUrl(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const source = raw.startsWith('<') ? raw.match(/<iframe\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/i)?.[1] : raw;
    try {
        const url = new URL(source?.replace(/&amp;/g, '&'));
        if (url.protocol === 'https:' && !url.username && !url.password &&
            ['www.google.com', 'maps.google.com'].includes(url.hostname) &&
            /^\/maps\/embed(?:\/|$)/.test(url.pathname)) return url.href;
    } catch (_) {}
    throw Object.assign(new Error('Use Google Maps → Share → Embed a map → Copy HTML, or paste its https://www.google.com/maps/embed URL.'), {status: 400});
}
