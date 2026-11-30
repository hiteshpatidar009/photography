import {demoMode} from './config.js';
import {api, defaults} from './store.js';
import {albumLabel} from './domain.js';
import {initializeExtras, applyLanguage, pickRandomSong, startBuiltInWeddingSong, stopBuiltInWeddingSong} from './extras.js';
const $ = s => document.querySelector(s), esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let photos=[],albums=[],settings=defaults(),cursor='',slides=[],index=0,timer=null,playing=false,loading=false;
$('#demo-banner').hidden=!demoMode;
function filtered(){return photos.filter(p=>($('#side').value==='all'||p.side===$('#side').value)&&($('#date').value==='all'||p.date===$('#date').value));}
function render(){
    const list=filtered(),dates=[...new Set(list.map(p=>p.date))].sort().reverse();
    $('#diary-albums').innerHTML=dates.map(date=>{const album=albums.find(a=>a.date===date),items=list.filter(p=>p.date===date),cover=items.find(p=>p.featured)||items[0],label=album?.title||albumLabel(date,settings.startDate);return `<button type="button" class="diary-story" data-album="${esc(date)}" aria-label="Open ${esc(label)} album (${items.length} photos)"><span class="diary-story-ring"><span class="diary-story-inner"><img loading="lazy" src="${esc(cover.thumbnail||cover.src)}" alt="${esc(label)}"></span></span><strong class="diary-story-title">${esc(label)}</strong><small>${items.length} ${items.length===1?'photo':'photos'}</small></button>`;}).join('')||'<div class="empty"><h3>The best moments are on their way.</h3><p>Family photographs will appear here as they are shared. <a href="admin.html">Be the first to add a memory.</a></p></div>';
    $('#diary-photos').innerHTML=list.map(p=>`<button type="button" class="diary-photo" data-memory-photo="${esc(p.id)}" aria-label="Open ${esc(p.caption||'wedding memory')}"><img src="${esc(p.thumbnail||p.src)}" alt="${esc(p.caption||'Wedding memory')}" loading="lazy" decoding="async"><span>${esc(p.caption||p.date)}</span></button>`).join('');
    $('#photo-count').textContent=list.length+' memories loaded';$('#load-more').hidden=!cursor;$('#load-more').textContent='Load more memories';
    if(document.documentElement.lang==='hi')applyLanguage('hi');
}
async function load(){
    if(loading)return;loading=true;
    $('#load-more').disabled=true;
    try{const data=await api('/public'+(cursor?'?cursor='+encodeURIComponent(cursor):''));settings={...defaults(),...(data.settings||{})};document.querySelectorAll('[data-footer-couple]').forEach(el=>el.textContent=settings.coupleNames||'Tarun & Shelu');albums=data.albums;photos=[...new Map([...photos,...data.photos].map(p=>[p.id,p])).values()];cursor=data.cursor;
        const selected=$('#date').value;$('#date').innerHTML='<option value="all">All days</option>'+[...new Set(photos.map(p=>p.date))].sort().reverse().map(date=>`<option>${date}</option>`).join('');$('#date').value=selected;render();
        $('#notice').hidden=true;
    }catch(error){$('#notice').textContent=error.message;$('#notice').hidden=false;render();$('#load-more').hidden=false;$('#load-more').textContent='Retry loading memories';}finally{loading=false;$('#load-more').disabled=false;}
}
$('#load-more').onclick=load;$('#side').onchange=render;$('#date').onchange=render;
function syncLang(){updateSongBadge();if(document.documentElement.lang==='hi')applyLanguage('hi');}
const FRAMES=['frame-gold','frame-polaroid','frame-editorial','frame-soft','frame-full'];
const TRANSITIONS=['trans-zoom','trans-slide-up','trans-slide-left','trans-fade'];
let currentTrack=null,soundActive=false;

function renderProgress(){
    const bar=$('#slide-progress');if(!bar)return;
    const count=Math.min(slides.length,30);
    bar.innerHTML=Array.from({length:count},(_,i)=>{
        const state=i<index?'done':i===index?(playing?'active playing':'active'):'';
        return `<span class="progress-seg ${state}"><i></i></span>`;
    }).join('');
}

function updateSongBadge(){
    const badge=$('#slide-song');if(!badge)return;
    const isHi=document.documentElement.lang==='hi';
    const label=currentTrack?(isHi?(currentTrack.hi||currentTrack.title):currentTrack.title):(isHi?'गीत बदलें':'Change Song');
    badge.textContent='♪ '+label;
}

function show(){
    const p=slides[index],frameEl=$('#slide-frame');
    $('#slide-photo').src=p.src;$('#slide-photo').alt=p.caption||'Wedding memory';
    $('#slide-backdrop').src=p.src;
    $('#slide-caption').textContent=p.caption||'A moment to keep.';
    $('#position').textContent=`${index+1} / ${slides.length}`;
    if(frameEl){
        const frame=FRAMES[index%FRAMES.length],trans=TRANSITIONS[index%TRANSITIONS.length];
        frameEl.className='slide-frame '+frame;
        void frameEl.offsetWidth;
        frameEl.classList.add(trans);
    }
    renderProgress();
    syncLang();
}
function pause(){clearInterval(timer);timer=null;playing=false;$('#play').textContent='Play';renderProgress();syncLang();}
function play(){pause();playing=true;$('#play').textContent='Pause';renderProgress();syncLang();timer=setInterval(()=>{index=(index+1)%slides.length;show();},4500);}
function stopAllSlideAudio(){
    soundActive=false;
    $('#music').pause();
    stopBuiltInWeddingSong();
    $('#sound').textContent='Music off';
    syncLang();
}
async function playTrack(track){
    const fab=$('#music-toggle');if(fab?.classList.contains('is-playing'))fab.click();
    stopBuiltInWeddingSong();
    $('#music').pause();$('#music').removeAttribute('src');$('#music').load();
    currentTrack=track||pickRandomSong(currentTrack?.id);
    updateSongBadge();
    if(currentTrack.src){
        $('#music').src=currentTrack.src;
        try{await $('#music').play();soundActive=true;$('#sound').textContent='Music on';$('#music-status').textContent='';syncLang();return;}
        catch(_){/* Fall back to built-in instrumental */}
    }
    if(currentTrack.notes){
        soundActive=await startBuiltInWeddingSong(currentTrack);
        $('#sound').textContent=soundActive?'Music on':'Music off';
        $('#music-status').textContent='';
        syncLang();
    }
}
document.addEventListener('click',event=>{
    const button=event.target.closest('[data-album],[data-memory-photo]');if(!button)return;
    const date=button.dataset.album;
    slides=filtered().filter(p=>!date||p.date===date).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
    if(!slides.length)return;
    index=button.dataset.memoryPhoto?slides.findIndex(photo=>photo.id===button.dataset.memoryPhoto):0;
    if(index<0)return;
    const album=date?albums.find(a=>a.date===date):null;
    delete $('#slide-title').dataset.enOriginal;
    $('#slide-title').textContent=date?(album?.title||albumLabel(date,settings.startDate)):'Shared Memories';
    const customUrl=album?.musicUrl||settings.musicUrl;
    const chosen=customUrl?{id:'custom',title:'Album Song',hi:'एल्बम गीत',src:customUrl}:pickRandomSong(currentTrack?.id);
    currentTrack=chosen;
    updateSongBadge();
    $('#music-status').textContent='';$('#sound').hidden=false;$('#sound').textContent='Music off';
    show();$('#slideshow').showModal();
    if(date){play();playTrack(chosen);}else pause();
    syncLang();
});
$('#slide-song').onclick=()=>{playTrack(pickRandomSong(currentTrack?.id));};
$('#play').onclick=()=>{if(playing){pause();stopAllSlideAudio();}else{play();if(!soundActive)playTrack(currentTrack);}};
$('#next').onclick=()=>{index=(index+1)%slides.length;show();if(playing)play();};
$('#previous').onclick=()=>{index=(index-1+slides.length)%slides.length;show();if(playing)play();};
$('#sound').onclick=()=>{if(soundActive)stopAllSlideAudio();else playTrack(currentTrack);};
$('#slideshow .dialog-close').onclick=()=>$('#slideshow').close();
$('#slideshow').addEventListener('close',()=>{pause();stopAllSlideAudio();});
let touchStartX=0,touchStartY=0;
$('.slide-stage').addEventListener('touchstart',e=>{touchStartX=e.changedTouches[0]?.clientX||0;touchStartY=e.changedTouches[0]?.clientY||0;},{passive:true});
$('.slide-stage').addEventListener('touchend',e=>{
    const dx=(e.changedTouches[0]?.clientX||0)-touchStartX;
    const dy=(e.changedTouches[0]?.clientY||0)-touchStartY;
    if(Math.abs(dx)>40||Math.abs(dy)>45){
        const forward=Math.abs(dy)>Math.abs(dx)?dy<0:dx<0;
        (forward?$('#next'):$('#previous')).click();
        return;
    }
    const rect=$('.slide-stage').getBoundingClientRect();
    const x=(e.changedTouches[0]?.clientX||0)-rect.left;
    (x<rect.width*0.3?$('#previous'):$('#next')).click();
},{passive:true});
document.addEventListener('keydown',event=>{if(!$('#slideshow').open)return;if(event.key==='ArrowRight'||event.key==='ArrowDown')$('#next').click();if(event.key==='ArrowLeft'||event.key==='ArrowUp')$('#previous').click();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();stopAllSlideAudio();}});
window.addEventListener('wedding:uploaded',()=>{load();});
await load();
initializeExtras(settings);
