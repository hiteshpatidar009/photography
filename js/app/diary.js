import {demoMode} from './config.js';
import {api, defaults} from './store.js';
import {albumLabel} from './domain.js';
import {initializeExtras, applyLanguage, DEFAULT_WEDDING_SONG} from './extras.js';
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
function syncLang(){if(document.documentElement.lang==='hi')applyLanguage('hi');}
function show(){const p=slides[index];$('#slide-photo').src=p.src;$('#slide-photo').alt=p.caption||'Wedding memory';$('#slide-caption').textContent=p.caption||'A moment to keep.';$('#position').textContent=`${index+1} / ${slides.length}`;syncLang();}
function pause(){clearInterval(timer);timer=null;playing=false;$('#play').textContent='Play';syncLang();}
function play(){pause();playing=true;$('#play').textContent='Pause';syncLang();timer=setInterval(()=>{index=(index+1)%slides.length;show();},4500);}
async function playMusic(){const fab=$('#music-toggle');if(fab?.classList.contains('is-playing'))fab.click();try{await $('#music').play();$('#sound').textContent='Music on';$('#music-status').textContent='';}catch(_){$('#sound').textContent='Music off';$('#music-status').textContent='Music could not play. Check the track URL or try the music button again.';}syncLang();}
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
    show();$('#slideshow').showModal();
    if(date)play();else pause();
    const track=album?.musicUrl||settings.musicUrl||DEFAULT_WEDDING_SONG;
    $('#music-status').textContent='';$('#sound').hidden=!track;$('#music').pause();$('#music').removeAttribute('src');$('#music').load();$('#sound').textContent='Music off';
    if(track){$('#music').src=track;if(date)playMusic();}
    syncLang();
});
$('#play').onclick=()=>{if(playing){pause();$('#music').pause();$('#sound').textContent='Music off';}else play();};
$('#next').onclick=()=>{index=(index+1)%slides.length;show();};$('#previous').onclick=()=>{index=(index-1+slides.length)%slides.length;show();};
$('#sound').onclick=()=>{if($('#music').paused)playMusic();else{$('#music').pause();$('#sound').textContent='Music off';}};
$('#slideshow .dialog-close').onclick=()=>$('#slideshow').close();$('#slideshow').addEventListener('close',()=>{pause();$('#music').pause();});
let touchStartX=0;
$('.slide-stage').addEventListener('touchstart',e=>{touchStartX=e.changedTouches[0]?.clientX||0;},{passive:true});
$('.slide-stage').addEventListener('touchend',e=>{const dx=(e.changedTouches[0]?.clientX||0)-touchStartX;if(Math.abs(dx)>45)(dx<0?$('#next'):$('#previous')).click();},{passive:true});
document.addEventListener('keydown',event=>{if(!$('#slideshow').open)return;if(event.key==='ArrowRight')$('#next').click();if(event.key==='ArrowLeft')$('#previous').click();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();$('#music').pause();$('#sound').textContent='Music off';}});
await load();
initializeExtras(settings);
