import {photoDisplay} from './site-media.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function mediaEditor({name, title, hint, anchor, shape = 'landscape', fixed = false}, src, display) {
    const value = photoDisplay(display);
    return `<section class="media-editor" data-media-editor>
        <div class="section-heading"><h3>${esc(title)}</h3>${anchor ? `<a href="index.html#${esc(anchor)}" target="_blank" rel="noopener" class="text-button">View on website</a>` : ''}</div>
        <p>${esc(hint)}</p>
        <div class="media-preview ${esc(shape)}"><img alt="${esc(title)} preview" hidden><span>No photo selected</span></div>
        <label>Choose a photo<input type="file" accept="image/jpeg,image/png,image/webp" data-media-file></label>
        <div class="media-actions"><button type="button" class="button secondary" data-media-upload>Upload & use photo</button><button type="button" class="text-button" data-media-clear>Remove from section</button></div>
        <label>Or choose an uploaded photo<select data-media-library><option value="">Select a photo</option></select></label>
        ${fixed ? '' : `<div class="form-grid"><label>Photo display<select name="${esc(name)}.fit" data-media-fit><option value="contain" ${value.fit === 'contain' ? 'selected' : ''}>Show full photo</option><option value="cover" ${value.fit === 'cover' ? 'selected' : ''}>Fill frame (crop edges)</option></select></label><label>Crop focus<select name="${esc(name)}.position" data-media-position>${['top','center','bottom'].map(position => `<option value="${position}" ${value.position === position ? 'selected' : ''}>${position[0].toUpperCase()+position.slice(1)}</option>`).join('')}</select></label></div>`}
        <details><summary>Use an image URL</summary><label>Direct HTTPS image URL<input name="${esc(name)}" type="url" value="${esc(src)}" data-media-url></label></details>
        <p class="media-status" role="status" aria-live="polite"></p>
    </section>`;
}

export function mountMediaEditors(root, {library, upload, busy}) {
    root.querySelectorAll('[data-media-editor]').forEach(editor => {
        const url = editor.querySelector('[data-media-url]'), image = editor.querySelector('img');
        const empty = editor.querySelector('.media-preview span'), status = editor.querySelector('.media-status');
        const fit = editor.querySelector('[data-media-fit]'), position = editor.querySelector('[data-media-position]');
        const picker = editor.querySelector('[data-media-library]'), file = editor.querySelector('[data-media-file]');
        const update = () => {
            const source = url.value.trim();
            image.hidden = !source; empty.hidden = Boolean(source);
            image.style.objectFit = fit?.value || 'cover'; image.style.objectPosition = position?.value || 'center';
            if (position) position.disabled = fit.value !== 'cover';
            image.onerror = () => { image.hidden = true; empty.hidden = false; empty.textContent = 'Photo could not load. Upload it here or use ImgBB’s direct image link (i.ibb.co).'; };
            image.onload = () => { image.hidden = false; empty.hidden = true; };
            empty.textContent = 'No photo selected';
            if (source) image.src = source; else image.removeAttribute('src');
        };
        const populate = () => {
            picker.replaceChildren(new Option('Select a photo', ''));
            for (const photo of library()) picker.add(new Option(photo.caption || `Photo · ${photo.date || photo.createdAt?.slice(0,10) || 'Website upload'}`, photo.src));
        };
        populate(); picker.onfocus = populate;
        picker.onchange = () => { if (picker.value) { url.value = picker.value; update(); status.textContent = 'Photo selected. Save website changes to apply it.'; } };
        url.oninput = () => { url.setCustomValidity(''); update(); };
        if (fit) fit.onchange = update;
        if (position) position.onchange = update;
        editor.querySelector('[data-media-clear]').onclick = () => { url.value = ''; file.value = ''; update(); status.textContent = 'Photo removed from this draft. Save website changes to apply it.'; };
        editor.querySelector('[data-media-upload]').onclick = async () => {
            if (!file.files.length) { status.textContent = 'Choose a photo first.'; return; }
            const controls = [...editor.querySelectorAll('button,input,select')];
            controls.forEach(control => control.disabled = true); busy(1);
            status.textContent = 'Preparing and uploading your photo…';
            try {
                const photo = await upload(file.files[0], editor.querySelector('h3').textContent);
                url.value = photo.src; file.value = ''; update();
                status.textContent = 'Photo ready. Save website changes to show it in this section.';
            } catch (error) { status.textContent = error.message; }
            finally { controls.forEach(control => control.disabled = false); busy(-1); update(); }
        };
        update();
    });
}
