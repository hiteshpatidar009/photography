import {demoMode} from './config.js';
import {api, defaults, initializeAuth, demoLogin, login, register, googleLogin, logout, resetPassword, resendVerification, allRecords, photoDownload} from './store.js';
import {indiaDay, albumLabel} from './domain.js';
import {optimizePhoto, saveJSON, zipFiles} from './images.js';
import {PHOTO_SLOTS, mapEmbedUrl} from './site-media.js';
import {mediaEditor, mountMediaEditors} from './media-editor.js';
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let profile, settings = defaults(), photos = [], albums = [], users = [], audit = [], selected = [], queueUrls = [], activeView = location.hash === '#upload' ? 'upload' : 'overview';
let siteImages = [], mediaUploads = 0;
function notice(message, error = false) { const el = $('#notice'); el.textContent = message; el.className = 'notice' + (error ? ' error' : ''); el.hidden = false; if (error) el.scrollIntoView({behavior:'smooth',block:'nearest'}); }
async function run(action, button) { if (button) button.disabled = true; try { return await action(); } catch (error) { notice(error.message, true); } finally { if (button) button.disabled = button.id === 'upload-button' && !settings.uploadsEnabled; } }
function setView(name) {
    if (mediaUploads) return notice('Please wait for the photo upload to finish.');
    if (['settings','people','archive','banner','love'].includes(name) && profile?.role !== 'admin') return;
    activeView = name;
    document.body.classList.remove('mobile-menu-open');
    $('#mobile-more')?.setAttribute('aria-expanded','false');
    document.querySelectorAll('[data-view]').forEach(el=>{if(el.dataset.view===name)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
    document.querySelectorAll('[data-panel]').forEach(el => el.hidden = el.dataset.panel !== name);
    document.querySelectorAll('[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === name));
    if (name === 'settings') renderSettings();
    if (name === 'banner') renderBanner();
    if (name === 'love') renderLove();
    $('#workspace').scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('[data-view],[data-go]').forEach(el => el.addEventListener('click', () => { if (profile) setView(el.dataset.view || el.dataset.go); }));
$('#demo-banner').hidden = !demoMode; $('#demo-logins').hidden = !demoMode; $('#live-login').hidden = demoMode;
document.querySelectorAll('[data-demo]').forEach(button => button.onclick = () => run(() => demoLogin(button.dataset.demo),button));
$('#signout').onclick = () => run(logout); $('#login-signout').onclick = () => run(logout);
$('#login-form').onsubmit = event => { event.preventDefault(); const data = new FormData(event.target); run(() => login(data.get('email'),data.get('password')), $('#email-login')); };
$('#google-login').onclick = () => run(googleLogin, $('#google-login'));
$('#register').onclick = event => run(async () => { if (!$('#login-form').reportValidity()) return; const data = new FormData($('#login-form')); notice(await register(data.get('email'),data.get('password'))); },event.target);
$('#reset-password').onclick = event => run(async () => { const email = $('#login-form [name=email]'); if (!email.reportValidity()) return; await resetPassword(email.value); notice('Password reset requested. Check your email.'); },event.target);
$('#resend-verification').onclick = event => run(async () => { await resendVerification(); notice('Verification email sent. Verify, then sign out and sign in again.'); },event.target);
async function refresh() {
    const me = await api('/me'); profile = me.user;
    const publicState = await api(profile.role === 'admin' ? '/public?view=settings' : '/public'); settings = {...defaults(), ...(publicState.settings || {})};
    if (profile.role === 'admin') [photos,albums,users,audit,siteImages] = await Promise.all(['photos','albums','users','audit','site-images'].map(allRecords));
    else { photos = (await api('/my-photos')).items; albums = publicState.albums; users = []; audit = []; }
    photos.sort((a,b) => b.createdAt.localeCompare(a.createdAt)); audit.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    $('#identity').textContent = profile.name + ' · ' + (profile.role === 'admin' ? 'Admin' : profile.role === 'guest' ? 'Guest' : profile.role + '’s side');
    document.querySelectorAll('[data-admin]').forEach(el => el.hidden = profile.role !== 'admin');
    $('#upload-side-label').hidden = profile.role !== 'admin';
    $('#library-description').textContent = profile.role === 'admin' ? 'Manage all family photos. Hiding removes a photo from the website, not from its image host.' : 'Up to 100 of your uploads. Contact the admin if a photo needs to be removed.';
    $('#upload-note').textContent = settings.uploadsEnabled ? 'Share your photos whenever you like. There is no daily upload limit.' : 'New uploads are currently paused by the admin.';
    $('#upload-button').disabled = !settings.uploadsEnabled;
    if (!publicState.settings && profile.role === 'admin') { activeView = 'settings'; notice('First setup: add your website photos and details, then save to open shared photo uploads.'); }
    applyStudioBackground(settings);
    render();
}
function photoCard(photo) {
    return `<article class="photo-card"><button class="photo-image" data-open="${esc(photo.id)}" aria-label="View ${esc(photo.caption || 'photo')}"><img src="${esc(photo.thumbnail || photo.src || 'img/wedding/blessings.svg')}" loading="lazy" alt="${esc(photo.caption || 'Wedding memory')}"></button><div class="photo-info"><span class="pill ${esc(photo.side)}">${esc(photo.side === 'guest' ? 'Guest memories' : photo.side + '’s side')}</span> <span class="pill ${esc(photo.status)}">${esc(photo.status)}</span><p>${esc(photo.caption || 'A little moment, kept forever.')}</p><small>${esc(photo.date)}${photo.featured ? ' · Featured' : ''}</small>${profile.role === 'admin' && ['published','hidden'].includes(photo.status) ? `<div class="card-actions"><button class="text-button" data-photo="${esc(photo.id)}" data-action="visibility">${photo.status === 'hidden' ? 'Restore' : 'Hide photo'}</button><button class="text-button" data-photo="${esc(photo.id)}" data-action="feature">${photo.featured ? 'Unfeature' : 'Feature'}</button><button class="text-button" data-add-to-banner="${esc(photo.id)}">Add to moving banner</button><button class="text-button" data-add-to-love="${esc(photo.id)}">Add to Love, in pictures</button><button class="text-button" data-background="heroPhoto" data-id="${esc(photo.id)}">Use as single home background</button><button class="text-button" data-background="couplePhoto" data-id="${esc(photo.id)}">Use for couple introduction</button><button class="text-button" data-background="groomPhoto" data-id="${esc(photo.id)}">Use for groom</button><button class="text-button" data-background="bridePhoto" data-id="${esc(photo.id)}">Use for bride</button><button class="text-button" data-background="venuePhoto" data-id="${esc(photo.id)}">Use for venue</button><button class="text-button" data-background="adminBackground" data-id="${esc(photo.id)}">Use as admin background</button>${photo.deleteUrl ? `<a class="text-button" href="${esc(photo.deleteUrl)}" target="_blank" rel="noopener noreferrer">Delete at host ↗</a>` : ''}</div>` : ''}</div></article>`;
}
function applyStudioBackground(value) {
    const url = value?.adminBackground;
    document.body.classList.toggle('has-studio-background', Boolean(url));
    document.body.style.setProperty('--studio-background', url ? `url(${JSON.stringify(url)})` : 'none');
}
api('/public?view=settings').then(data => applyStudioBackground(data.settings)).catch(() => {});
const empty = (title, description) => `<div class="empty"><h3>${esc(title)}</h3><p>${esc(description)}</p></div>`;
function renderPhotos() {
    const filter = $('#photo-filter').value;
    const list = photos.filter(p => filter === 'all' || (filter === 'hidden' ? p.status === 'hidden' : filter === 'featured' ? p.featured : p.side === filter));
    $('#photo-library').innerHTML = list.length ? list.map(photoCard).join('') : empty('A little room for memories.','Upload your first preparation photos, and they’ll appear here.');
    $('#recent-photos').innerHTML = photos.length ? photos.slice(0,3).map(photoCard).join('') : empty('The story starts with you.','Share a photo from today’s preparations to begin the diary.');
}
function albumCard(date) {
    const album = albums.find(a => a.date === date) || {date};
    const entries = photos.filter(p => p.date === date && p.status === 'published');
    const cover = entries.find(p => p.featured) || entries[0];
    return `<article class="album-card">${cover ? `<img class="album-cover" src="${esc(cover.thumbnail || cover.src)}" alt="${esc(cover.caption)}" loading="lazy">` : ''}<span class="eyebrow">${esc(albumLabel(date, settings.startDate))} · ${esc(date)}</span><h2>${esc(album.title || 'Little moments, together')}</h2><p>${entries.length} published photo${entries.length === 1 ? '' : 's'}${album.archived ? ' · Archived' : ''}</p>${profile.role === 'admin' ? `<form data-album="${esc(date)}"><label>Album title<input name="title" value="${esc(album.title)}" maxlength="120" placeholder="Preparations begin"></label><label>Music URL (licensed HTTPS audio)<input name="musicUrl" type="url" value="${esc(album.musicUrl)}" placeholder="https://…/our-music.mp3"></label><label class="checkbox"><input type="checkbox" name="archived" ${album.archived ? 'checked' : ''}>Archive this album</label><button class="button secondary">Save album</button></form><div class="card-actions">${Array.from({length:Math.ceil(entries.length/20)},(_,i) => `<button class="text-button" data-download="${esc(date)}" data-batch="${i}">Download photos ${i*20+1}–${Math.min((i+1)*20,entries.length)} ↓</button>`).join('')}</div>` : '<a class="text-button" href="diary.html">See the public diary ↗</a>'}</article>`;
}
function render() {
    const visible = photos.filter(p => p.status === 'published');
    const dates = [...new Set([...photos.map(p => p.date),...albums.map(a => a.date)])].sort().reverse();
    const loveCount = settings.lovePhotoIds?.length ? settings.lovePhotoIds.filter(id => visible.some(p => p.id === id)).length : visible.filter(p=>p.featured).length;
    $('#stats').innerHTML = [['Published photos',visible.length,'Automatically shared'],['Daily albums',dates.length,'A chapter for each day'],['Love, in pictures',loveCount,'Homepage gallery'],['Your access',profile.role,'Assigned by the admin']].map(([label,value,note]) => `<div class="stat"><span>${esc(label)}</span><strong>${esc(value)}</strong><span>${esc(note)}</span></div>`).join('');
    renderPhotos();
    $('#album-list').innerHTML = dates.filter(date => !albums.some(a => a.date===date && a.archived)).map(albumCard).join('') || empty('Your first album is waiting.','Albums appear automatically when you upload photos.');
    $('#archived-albums').innerHTML = dates.filter(date => albums.some(a => a.date===date && a.archived)).map(albumCard).join('') || empty('Nothing archived yet.','Archive a day from Daily albums. You can restore it at any time.');
    $('#people-list').innerHTML = users.map(u => `<form class="person-row" data-user="${esc(u.uid)}"><div><strong>${esc(u.name)}</strong><small>${esc(u.email)}</small></div><select name="role" aria-label="Role for ${esc(u.name)}" ${u.uid===profile.uid ? 'disabled' : ''}>${['admin','groom','bride','guest'].map(role => `<option ${u.role===role?'selected':''}>${role}</option>`).join('')}</select><label class="checkbox"><input type="checkbox" name="disabled" ${u.disabled?'checked':''} ${u.uid===profile.uid?'disabled':''}>Disabled</label><button class="button secondary" ${u.uid===profile.uid?'disabled':''}>Save</button></form>`).join('');
    $('#audit-list').innerHTML = audit.slice(0,50).map(a => `<div class="audit-row"><strong>${esc(a.name)}</strong> · ${esc(a.action)}<small>${esc(a.createdAt)} · ${esc(a.target)}</small></div>`).join('') || '<p>No changes recorded yet.</p>';
    if (activeView === 'banner') renderBannerPhotos();
    if (activeView === 'love') renderLovePhotos();
}
const settingFields = [['couplePhoto','Couple introduction photo URL','url'],['groomPhoto','Groom portrait URL','url'],['bridePhoto','Bride portrait URL','url'],['venuePhoto','Venue / celebration photo URL','url'],['coupleNames','Couple display names'],['headline','Main heading'],['groomName','Groom’s full name'],['brideName','Bride’s full name'],['groomBio','Groom’s introduction','textarea'],['brideBio','Bride’s introduction','textarea'],['welcome','Welcome message','textarea'],['story.meeting','How we met','textarea'],['story.memories','Favourite memories','textarea'],['venue','Venue / location summary'],['mapUrl','Google Maps URL','url'],['contactName','Contact person'],['contactPhone','Contact number'],['rsvpUrl','RSVP form URL','url'],['rsvpMessage','RSVP instructions','textarea'],['heroPhoto','Homepage background photo URL','url'],['adminBackground','Admin panel background photo URL','url'],['musicUrl','Default licensed music URL','url'],['startDate','Diary Day 1','date']];
function field(name,label,value,type='text') { return `<label>${esc(label)}${type==='textarea' ? `<textarea name="${esc(name)}" rows="3" maxlength="3000">${esc(value)}</textarea>` : `<input name="${esc(name)}" type="${type}" value="${esc(value)}" ${type==='date'?'required':''}>`}</label>`; }
const mediaOptions = {
    library: () => [...siteImages, ...photos.filter(photo => photo.status === 'published' && !albums.some(album => album.date === photo.date && album.archived))],
    upload: async (file, caption) => {
        const image = await optimizePhoto(file), form = new FormData();
        form.set('image', image.blob, 'website.jpg'); form.set('width', image.width); form.set('height', image.height); form.set('caption', caption);
        const {photo} = await api('/admin/site-image', form);
        siteImages = [photo, ...siteImages.filter(item => item.id !== photo.id)];
        return photo;
    },
    busy: change => {
        mediaUploads += change;
        $('#settings-form .save-bar button').disabled = mediaUploads > 0;
    }
};
function renderSettings() {
    const imageNames = new Set(PHOTO_SLOTS.map(slot => slot.name));
    $('#settings-fields').innerHTML = '<h2>Photos on your website</h2><p>Choose the section below, upload a photo and check its preview. Save website changes to apply your choices. Website uploads are kept separate from shared memories.</p><div class="media-editor-grid">'+PHOTO_SLOTS.map(slot => mediaEditor(slot, settings[slot.name], settings.photoDisplay?.[slot.name])).join('')+'</div><h2>The couple & invitation</h2><div class="form-grid">'+settingFields.filter(([name]) => !imageNames.has(name)).map(([name,label,type]) => field(name,label,name.startsWith('story.') ? settings.story?.[name.split('.')[1]] : settings[name],type)).join('')+'</div><section class="venue-map-editor"><h2>Come celebrate with us — venue map</h2><p>In Google Maps, choose Share, then Embed a map and Copy HTML. Paste it below. Keep the Google Maps URL above for the directions link.</p>'+field('mapEmbedUrl','Google Maps embed URL or iframe',settings.mapEmbedUrl,'textarea')+'<p id="map-preview-status" role="status"></p><iframe id="map-preview" title="Venue map preview" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" hidden></iframe></section><label class="checkbox"><input type="checkbox" name="uploadsEnabled" '+(settings.uploadsEnabled?'checked':'')+'>Allow new uploads</label><p class="download-note">Feature up to six photos from Photo library for Love, in pictures. All shared photos are available on the Through your eyes page.</p>';
    mountMediaEditors($('#settings-fields'), mediaOptions);
    const mapInput = $('#settings-form').elements.namedItem('mapEmbedUrl');
    const updateMap = () => {
        try {
            const source = mapEmbedUrl(mapInput.value), frame = $('#map-preview');
            mapInput.setCustomValidity(''); $('#map-preview-status').textContent = '';
            frame.hidden = !source;
            if (source) frame.src = source; else frame.removeAttribute('src');
        } catch (error) { mapInput.setCustomValidity(error.message); $('#map-preview-status').textContent = error.message; $('#map-preview').hidden = true; $('#map-preview').removeAttribute('src'); }
    };
    mapInput.oninput = updateMap; updateMap();
    $('#event-fields').innerHTML = ''; settings.events.forEach(addEventEditor);
}
function addEventEditor(e = {}) {
    const el = document.createElement('fieldset'); el.className='panel event-editor'; el.innerHTML='<legend>'+esc(e.name || 'New celebration')+'</legend>'+mediaEditor({name:'photo',title:(e.name || 'Celebration')+' — event photo',hint:'Appears on this event card in Let’s celebrate.',anchor:'services'},e.photo,e.photoDisplay)+'<div class="form-grid">'+[['name','Event name'],['hindi','Hindi name'],['date','Date','date'],['time','Time / timing note'],['theme','Dress code / theme'],['venue','Venue'],['mapUrl','Map URL','url']].map(([name,label,type]) => field(name,label,e[name],type)).join('')+`<label>Illustration when no photo is selected<select name="image">${['blessings','haldi','mehendi','ganga','sangeet'].map(name => `<option ${e.image===name?'selected':''}>${name}</option>`).join('')}</select></label></div><button type="button" class="text-button remove-event">Remove event</button>`;
    el.querySelector('.remove-event').onclick=()=>{if(!mediaUploads)el.remove();}; $('#event-fields').append(el);
    mountMediaEditors(el, mediaOptions);
    el.querySelector('[name=name]').oninput = event => { el.querySelector('legend').textContent = event.target.value || 'New celebration'; el.querySelector('.media-editor h3').textContent = (event.target.value || 'Celebration')+' — event photo'; };
}
$('#add-event').onclick=()=>{ if ($('#event-fields').children.length < 20) addEventEditor(); else notice('Maximum 20 events.',true); };
$('#settings-form').onsubmit=event=>{event.preventDefault();run(async()=>{
    if (mediaUploads) throw new Error('Wait for your photos to finish uploading.');
    const data={...settings,story:{...settings.story}};
    for(const [name,,type] of settingFields){const value=event.target.elements.namedItem(name).value;if(name.startsWith('story.'))data.story[name.split('.')[1]]=value;else data[name]=type==='number'?Number(value):value;}
    data.uploadsEnabled=event.target.elements.namedItem('uploadsEnabled').checked;
    data.mapEmbedUrl=mapEmbedUrl(event.target.elements.namedItem('mapEmbedUrl').value);
    data.photoDisplay=Object.fromEntries(PHOTO_SLOTS.filter(slot=>!slot.fixed).map(({name})=>[name,{fit:event.target.elements.namedItem(name+'.fit').value,position:event.target.elements.namedItem(name+'.position').value}]));
    data.events=[...document.querySelectorAll('.event-editor')].map(el=>{
        const item=Object.fromEntries([...el.querySelectorAll('input[name],select[name]')].map(input=>[input.name,input.value]));
        item.photoDisplay={fit:item['photo.fit'],position:item['photo.position']};delete item['photo.fit'];delete item['photo.position'];return item;
    });
    await api('/admin/settings',data);await refresh();renderSettings();notice('Website photos, content, venue map and event details saved.');
},event.submitter);};
$('#photo-filter').onchange=renderPhotos;$('#refresh').onclick=event=>run(async()=>{await refresh();notice('Library refreshed.');},event.target);
function setFiles(files) {
    queueUrls.forEach(URL.revokeObjectURL); queueUrls=[]; selected=[...files].slice(0,30);
    $('#queue').innerHTML=selected.map((file,index)=>{const url=URL.createObjectURL(file);queueUrls.push(url);return `<div class="queue-item"><img src="${url}" alt="Selected photo"><span>${esc(file.name)}</span><button type="button" data-remove="${index}">Remove</button></div>`;}).join('');
    if(files.length>30)notice('Choose up to 30 photos per batch. You can upload another batch afterward.',true);
}
$('#files').onchange=event=>setFiles(event.target.files);
$('#camera-file').onchange=event=>{if(event.target.files?.length){setFiles([...selected,...event.target.files]);event.target.value='';}};
window.addEventListener('hashchange',()=>{if(location.hash==='#upload'&&profile)setView('upload');});
$('#dropzone').ondragover=event=>{event.preventDefault();$('#dropzone').classList.add('dragging');};
$('#dropzone').ondragleave=()=>$('#dropzone').classList.remove('dragging');
$('#dropzone').ondrop=event=>{event.preventDefault();$('#dropzone').classList.remove('dragging');setFiles(event.dataTransfer.files);};
$('#memory-date').value=indiaDay();$('#memory-date').max=indiaDay();
$('#upload-form').onsubmit=event=>{event.preventDefault();run(async()=>{
    if(!selected.length)throw new Error('Choose at least one photo.');
    const batch=[...selected],failed=[],memoryDate=$('#memory-date').value,caption=$('#caption').value,side=$('#upload-side').value;let successful=0;$('#upload-progress').hidden=false;
    for(let i=0;i<batch.length;i++){
        $('#upload-status').textContent=`Preparing and uploading photo ${i+1} of ${batch.length}…`;
        try{const image=await optimizePhoto(batch[i]);const form=new FormData();form.set('image',image.blob,'memory.jpg');form.set('width',image.width);form.set('height',image.height);form.set('date',memoryDate);form.set('caption',caption);form.set('side',side);await api('/upload',form);successful++;}
        catch(error){failed.push({file:batch[i],reason:error.message});}
        $('#upload-progress').value=Math.round((i+1)/batch.length*100);
    }
    setFiles(failed.map(x=>x.file));await refresh();
    $('#upload-status').textContent=`${successful} photo(s) published.${failed.length?' '+failed.map(x=>x.file.name+': '+x.reason).join(' | '):' Your daily album is ready.'}`;
    notice(successful+' photo(s) published'+(failed.length?'; '+failed.length+' failed. '+failed.map(x=>x.file.name+': '+x.reason).join(' | '):'.'),failed.length>0);
},$('#upload-button'));};
document.addEventListener('click',event=>{
    const target=event.target.closest('button');if(!target)return;
    if(target.dataset.remove!==undefined){setFiles(selected.filter((_,i)=>i!==Number(target.dataset.remove)));return;}
    if(target.dataset.open){const p=photos.find(x=>x.id===target.dataset.open);if(!p?.src)return;const dialog=$('#photo-dialog');dialog.querySelector('img').src=p.src;dialog.querySelector('img').alt=p.caption||'Wedding memory';dialog.querySelector('p').textContent=p.caption;dialog.showModal();}
    if(target.dataset.addToBanner)run(async()=>{
        const id=target.dataset.addToBanner;
        const current=settings.bannerPhotoIds||[];
        if(current.includes(id))return notice('This photo is already in the moving banner.');
        if(current.length>=24)return notice('Moving banner has reached the 24-photo maximum.',true);
        const updated=[...current,id];
        await api('/admin/settings',{...settings,bannerPhotoIds:updated,heroPhoto:''});
        await refresh();notice('Photo added to moving banner! Reload homepage to see it.');
    },target);
    if(target.dataset.addToLove)run(async()=>{
        const id=target.dataset.addToLove;
        const current=settings.lovePhotoIds||[];
        if(current.includes(id))return notice('This photo is already in Love, in pictures.');
        if(current.length>=5)return notice('Love, in pictures uses 5 photos for this style. Remove one from Love, in pictures first.',true);
        const updated=[...current,id];
        await api('/admin/settings',{...settings,lovePhotoIds:updated});
        await refresh();notice('Photo added to Love, in pictures! Reload homepage to see it.');
    },target);
    if(target.dataset.background)run(async()=>{const p=photos.find(x=>x.id===target.dataset.id);await api('/admin/settings',{...settings,[target.dataset.background]:p.src,...(target.dataset.background==='heroPhoto'?{bannerPhotoIds:[]}: {})});await refresh();notice('Background saved. Reload the homepage to see it.');},target);
    if(target.dataset.photo)run(async()=>{const p=photos.find(x=>x.id===target.dataset.photo);await api('/admin/photo',{id:p.id,status:target.dataset.action==='visibility'?(p.status==='hidden'?'published':'hidden'):p.status,featured:target.dataset.action==='feature'?!p.featured:p.featured});await refresh();notice('Photo updated.');},target);
    if(target.dataset.download)run(()=>downloadAlbum(target.dataset.download,Number(target.dataset.batch)),target);
});
document.addEventListener('submit',event=>{
    if(event.target.dataset.album){event.preventDefault();run(async()=>{const data=new FormData(event.target);await api('/admin/album',{date:event.target.dataset.album,title:data.get('title'),musicUrl:data.get('musicUrl'),archived:data.has('archived')});await refresh();notice('Album saved.');},event.submitter);}
    if(event.target.dataset.user){event.preventDefault();run(async()=>{const data=new FormData(event.target);await api('/admin/role',{uid:event.target.dataset.user,role:data.get('role'),disabled:data.has('disabled')});await refresh();notice('Account access updated.');},event.submitter);}
});
$('#photo-dialog .dialog-close').onclick=()=>$('#photo-dialog').close();
async function downloadAlbum(date,batch) {
    const list=photos.filter(p=>p.date===date && p.status==='published').slice(batch*20,batch*20+20),files=[],failures=[];
    notice('Preparing photo download. Keep this page open.');
    for(let i=0;i<list.length;i++) {const p=list[i];try{const response=await photoDownload(p);if(!response.ok)throw new Error();const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>3*1024*1024)throw new Error();files.push({name:`${date}-${batch*20+i+1}.jpg`,data:bytes});}catch(_){failures.push({caption:p.caption,url:p.src});}}
    files.push({name:'album-records.json',data:new TextEncoder().encode(JSON.stringify({date,photos:list,failedDownloads:failures},null,2))});
    const url=URL.createObjectURL(zipFiles(files));const a=document.createElement('a');a.href=url;a.download=`${date}-batch-${batch+1}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
    notice(failures.length?`${failures.length} photo(s) could not be downloaded, possibly due to image-host restrictions. Their URLs are included in the ZIP for manual download.`:'Photo ZIP downloaded.',failures.length>0);
}
$('#export').onclick=event=>run(async()=>{await refresh();saveJSON('wedding-records-'+indiaDay()+'.json',{exportedAt:new Date().toISOString(),settings,photos,siteImages,albums,users,audit});notice('Records exported. Download photo ZIPs separately for an image backup.');},event.target);

let bannerDraft = [];
function bannerEligible(photo) { return photo.status === 'published' && !albums.some(a => a.date === photo.date && a.archived); }
function renderBanner() {
    bannerDraft = [...(settings.bannerPhotoIds || [])];
    const form = $('#banner-form');
    for (const key of ['bannerKicker','bannerLinkText','bannerOverlay']) form.elements[key].value = settings[key];
    form.elements.bannerMotion.checked = settings.bannerMotion !== false;
    renderBannerPhotos();
}
function renderBannerPhotos() {
    $('#banner-selected').innerHTML = bannerDraft.map((id,index) => {
        const p = photos.find(p => p.id === id);
        return `<article class="photo-card">${p?.src ? `<img class="banner-thumb" src="${esc(p.src)}" alt="${esc(p.caption || 'Banner photograph')}" loading="lazy">` : ''}<div class="photo-info"><strong>Photo ${index+1}</strong><p>${p && bannerEligible(p) ? esc(p.caption || 'Wedding memory') : 'Unavailable: hidden, archived or removed. This photo will not appear.'}</p><div class="card-actions"><button type="button" class="text-button" data-banner-move="${index}" data-step="-1" ${index===0?'disabled':''}>Earlier</button><button type="button" class="text-button" data-banner-move="${index}" data-step="1" ${index===bannerDraft.length-1?'disabled':''}>Later</button><button type="button" class="text-button" data-banner-remove="${index}">Remove</button></div></div></article>`;
    }).join('') || '<p>No banner photos selected. Add several photos below to create the collage.</p>';
    $('#banner-library').innerHTML = photos.filter(p => bannerEligible(p) && !bannerDraft.includes(p.id)).map(p => `<button type="button" class="banner-choice" data-banner-add="${esc(p.id)}"><img src="${esc(p.thumbnail || p.src)}" loading="lazy" alt="${esc(p.caption || 'Wedding photograph')}"><span>+ Add to banner</span></button>`).join('') || '<p>No more published photos available. Upload photos above.</p>';
    updateBannerPreview();
}
function updateBannerPreview() {
    const preview = $('#banner-preview'), form = $('#banner-form');
    const chosen = bannerDraft.map(id => photos.find(p => p.id === id)).filter(p => p && bannerEligible(p));
    const sources = chosen.length ? chosen : settings.heroPhoto && !bannerDraft.length ? [{src:settings.heroPhoto}] : window.WEDDING.placeholders;
    preview.innerHTML = `<div class="banner-preview-grid">${Array.from({length:10},(_,i)=>`<img src="${esc(sources[i%sources.length].src)}" alt="">`).join('')}</div><div class="banner-preview-shade"></div><div class="banner-preview-copy"><small>${esc(form.elements.bannerKicker.value)}</small><h2>${esc(settings.coupleNames)}</h2><h3>${esc(settings.headline)}</h3></div>`;
    preview.querySelector('.banner-preview-shade').style.backgroundColor = `rgba(0,0,0,${Number(form.elements.bannerOverlay.value)/100})`;
    preview.classList.toggle('animated', form.elements.bannerMotion.checked);
}
$('#banner-form').oninput = updateBannerPreview;
$('#banner-form').onclick = event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.bannerAdd) {
        if (bannerDraft.length >= 24) return notice('This banner can contain up to 24 photos. Remove one before adding another.',true);
        bannerDraft.push(button.dataset.bannerAdd);
    } else if (button.dataset.bannerRemove !== undefined) bannerDraft.splice(Number(button.dataset.bannerRemove),1);
    else if (button.dataset.bannerMove !== undefined) {
        const from=Number(button.dataset.bannerMove), to=from+Number(button.dataset.step);
        if(to>=0 && to<bannerDraft.length) [bannerDraft[from],bannerDraft[to]]=[bannerDraft[to],bannerDraft[from]];
    } else return;
    renderBannerPhotos();
};
$('#banner-form').onsubmit = event => { event.preventDefault(); run(async()=>{
    const form = event.target;
    await api('/admin/settings',{...settings,bannerPhotoIds:bannerDraft,bannerKicker:form.elements.bannerKicker.value,bannerLinkText:form.elements.bannerLinkText.value,bannerMotion:form.elements.bannerMotion.checked,bannerOverlay:Number(form.elements.bannerOverlay.value),heroPhoto:bannerDraft.length ? '' : settings.heroPhoto});
    await refresh(); renderBanner(); notice('Homepage banner saved. Open Preview homepage to see the animated collage.');
},event.submitter); };
$('#banner-upload').onclick = event => run(async()=>{
    const files = [...$('#banner-files').files];
    if (!files.length) throw new Error('Choose photographs first.');
    if (files.length + bannerDraft.length > 24) throw new Error('Choose fewer files: the banner has room for '+(24-bannerDraft.length)+' more photos.');
    const failures = []; let count = 0;
    const saveButton = $('#banner-form button[type=submit]') || $('#banner-form .save-bar button');
    saveButton.disabled = true;
    try {
        for (const file of files) {
            $('#banner-upload-status').textContent = 'Uploading '+file.name+'...';
            try {
                const image = await optimizePhoto(file), form = new FormData();
                form.set('image',image.blob,'banner.jpg');form.set('date',indiaDay());form.set('caption','');form.set('side','guest');
                const {photo} = await api('/upload',form); bannerDraft.push(photo.id); count++;
            } catch(error) { failures.push(file.name+': '+error.message); }
        }
        if (count > 0) {
            const form = $('#banner-form');
            await api('/admin/settings', {
                ...settings,
                bannerPhotoIds: bannerDraft,
                bannerKicker: form.elements.bannerKicker?.value || settings.bannerKicker || '',
                bannerLinkText: form.elements.bannerLinkText?.value || settings.bannerLinkText || '',
                bannerMotion: form.elements.bannerMotion ? form.elements.bannerMotion.checked : (settings.bannerMotion !== false),
                bannerOverlay: form.elements.bannerOverlay ? Number(form.elements.bannerOverlay.value) : (settings.bannerOverlay ?? 45),
                heroPhoto: ''
            });
        }
        await refresh(); renderBannerPhotos(); $('#banner-files').value='';
        $('#banner-upload-status').textContent = count+' photo(s) uploaded and saved to moving banner! '+(failures.length?failures.join(' | '):'Reload homepage to see them.');
        notice(count + ' photo(s) uploaded and saved to homepage banner!');
    } finally { saveButton.disabled = false; }
},event.target);

let loveDraft = [];
function loveEligible(photo) { return photo.status === 'published' && !albums.some(a => a.date === photo.date && a.archived); }
const LOVE_SLOT_LABELS = [
    'Photo 1 · Large portrait (Left)',
    'Photo 2 · Top-left (Right grid)',
    'Photo 3 · Top-right (Right grid)',
    'Photo 4 · Bottom-left (Right grid)',
    'Photo 5 · Bottom-right (Right grid)'
];
function renderLove() {
    loveDraft = [...(settings.lovePhotoIds || [])].slice(0, 5);
    if (!loveDraft.length) {
        if (photos.some(p => p.featured && loveEligible(p))) {
            loveDraft = photos.filter(p => p.featured && loveEligible(p)).slice(0, 5).map(p => p.id);
        } else if (settings.bannerPhotoIds?.length) {
            loveDraft = settings.bannerPhotoIds.filter(id => photos.some(p => p.id === id && loveEligible(p))).slice(0, 5);
        }
    }
    const form = $('#love-form');
    form.elements.loveEyebrow.value = settings.loveEyebrow || 'OUR FAVOURITE LITTLE MOMENTS';
    form.elements.loveHeading.value = settings.loveHeading || 'Love, in pictures';
    form.elements.loveNote.value = settings.loveNote || '';
    renderLovePhotos();
}
function renderLovePhotos() {
    const counter = $('#love-count');
    if (counter) counter.textContent = String(loveDraft.length);
    $('#love-selected').innerHTML = loveDraft.map((id,index) => {
        const p = photos.find(p => p.id === id);
        const slotLabel = LOVE_SLOT_LABELS[index] || `Photo ${index+1}`;
        return `<article class="photo-card">${p?.src ? `<img class="banner-thumb" src="${esc(p.src)}" alt="${esc(p.caption || 'Love in pictures photograph')}" loading="lazy">` : ''}<div class="photo-info"><strong>${esc(slotLabel)}</strong><p>${p && loveEligible(p) ? esc(p.caption || 'Wedding memory') : 'Unavailable: hidden, archived or removed. This photo will not appear.'}</p><div class="card-actions"><button type="button" class="text-button" data-love-move="${index}" data-step="-1" ${index===0?'disabled':''}>Earlier</button><button type="button" class="text-button" data-love-move="${index}" data-step="1" ${index===loveDraft.length-1?'disabled':''}>Later</button><button type="button" class="text-button" data-love-remove="${index}">Remove</button></div></div></article>`;
    }).join('') || '<p>No photos selected yet for Love, in pictures. Add 5 photos below to complete this layout.</p>';
    $('#love-library').innerHTML = photos.filter(p => loveEligible(p) && !loveDraft.includes(p.id)).map(p => `<button type="button" class="banner-choice love-choice" data-love-add="${esc(p.id)}"><img src="${esc(p.thumbnail || p.src)}" loading="lazy" alt="${esc(p.caption || 'Wedding photograph')}"><span>+ Add to Love, in pictures</span></button>`).join('') || '<p>No more published photos available. Upload photos above.</p>';
    updateLovePreview();
}
function updateLovePreview() {
    const preview = $('#love-preview'), form = $('#love-form');
    const chosen = loveDraft.map(id => photos.find(p => p.id === id)).filter(p => p && loveEligible(p)).slice(0, 5);
    const sources = chosen.length ? chosen : (settings.photos?.length ? settings.photos.slice(0, 5) : window.WEDDING.placeholders.slice(0, 3));
    const eyebrow = form.elements.loveEyebrow.value || 'OUR FAVOURITE LITTLE MOMENTS';
    const heading = form.elements.loveHeading.value || 'Love, in pictures';
    const note = form.elements.loveNote.value || (chosen.length ? 'Our beautiful moments, gathered with love.' : 'Our favourite photographs will appear here.');
    preview.innerHTML = `<div class="love-preview-header"><span class="site-eyebrow">${esc(eyebrow)}</span><h2>${esc(heading)}</h2></div><div class="love-preview-gallery">${sources.map(s => `<div class="love-preview-item"><img src="${esc(s.thumbnail || s.src)}" alt="${esc(s.caption || 'Wedding memory')}"></div>`).join('')}</div><p class="love-preview-note">${esc(note)}</p>`;
}
$('#love-form').oninput = updateLovePreview;
$('#love-form').onclick = event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.loveAdd) {
        if (loveDraft.length >= 5) return notice('Love, in pictures uses exactly 5 photos for this style (1 large photo on the left and 4 in the grid on the right). Remove a photo first.', true);
        loveDraft.push(button.dataset.loveAdd);
    } else if (button.dataset.loveRemove !== undefined) loveDraft.splice(Number(button.dataset.loveRemove), 1);
    else if (button.dataset.loveMove !== undefined) {
        const from = Number(button.dataset.loveMove), to = from + Number(button.dataset.step);
        if (to >= 0 && to < loveDraft.length) [loveDraft[from], loveDraft[to]] = [loveDraft[to], loveDraft[from]];
    } else return;
    renderLovePhotos();
};
$('#love-form').onsubmit = event => { event.preventDefault(); run(async () => {
    const form = event.target;
    await api('/admin/settings', {
        ...settings,
        lovePhotoIds: loveDraft.slice(0, 5),
        loveEyebrow: form.elements.loveEyebrow.value,
        loveHeading: form.elements.loveHeading.value,
        loveNote: form.elements.loveNote.value
    });
    await refresh(); renderLove(); notice('Love, in pictures saved (5 photos applied). Check the homepage to see your gallery.');
}, event.submitter); };
$('#love-upload').onclick = event => run(async () => {
    const files = [...$('#love-files').files];
    if (!files.length) throw new Error('Choose photographs first.');
    if (files.length + loveDraft.length > 5) throw new Error('Choose fewer files: this layout has room for ' + (5 - loveDraft.length) + ' more photo(s).');
    const failures = []; let count = 0;
    const saveButton = $('#love-form button[type=submit]') || $('#love-form .save-bar button');
    saveButton.disabled = true;
    try {
        for (const file of files) {
            $('#love-upload-status').textContent = 'Uploading ' + file.name + '...';
            try {
                const image = await optimizePhoto(file), form = new FormData();
                form.set('image', image.blob, 'love.jpg'); form.set('date', indiaDay()); form.set('caption', ''); form.set('side', 'guest');
                const {photo} = await api('/upload', form); loveDraft.push(photo.id); count++;
            } catch (error) { failures.push(file.name + ': ' + error.message); }
        }
        if (count > 0) {
            const form = $('#love-form');
            await api('/admin/settings', {
                ...settings,
                lovePhotoIds: loveDraft.slice(0, 5),
                loveEyebrow: form.elements.loveEyebrow?.value || settings.loveEyebrow || '',
                loveHeading: form.elements.loveHeading?.value || settings.loveHeading || '',
                loveNote: form.elements.loveNote?.value || settings.loveNote || ''
            });
        }
        await refresh(); renderLovePhotos(); $('#love-files').value = '';
        $('#love-upload-status').textContent = count + ' photo(s) uploaded and added to Love, in pictures! ' + (failures.length ? failures.join(' | ') : 'Reload homepage to see them.');
        notice(count + ' photo(s) uploaded and saved to Love, in pictures!');
    } finally { saveButton.disabled = false; }
}, event.target);

await run(async()=>{
    await initializeAuth(async user=>{
        $('#mobile-studio-nav').hidden=true;$('#workspace').hidden=true;$('#login-panel').hidden=!(!user);$('#signout').hidden=!user;
        if(!user){profile=null;$('#identity').textContent='Family access';$('#login-panel').hidden=false;return;}
        try{await refresh();$('#login-panel').hidden=true;$('#workspace').hidden=false;$('#mobile-studio-nav').hidden=false;setView(activeView);}
        catch(error){$('#login-panel').hidden=false;$('#resend-verification').hidden=demoMode || user.emailVerified !== false;$('#login-signout').hidden=false;notice(error.message,true);}
    });
    ['#email-login','#google-login','#register','#reset-password'].forEach(selector=>$(selector).disabled=false);
});
