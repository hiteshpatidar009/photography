import {initializeExperience} from './experience.js';
import {runtime, demoMode} from './config.js';
import {api, defaults} from './store.js';
import {mountCollage} from './collage.js';
import {initializeLoaderCinema, initializeCinema} from './cinema.js';
const fallbackPhotos = [1,3,4,5,6,7,8,9,10,11,12,13,14,15,16].map(n=>'img/heroimgs/web/img'+n+'.jpg');
const collage = mountCollage(document.getElementById('viewport'),document.getElementById('wall'),fallbackPhotos);
initializeLoaderCinema();
window.WEDDING = defaults();
// Load editable content before starting the template, with a short offline fallback.
try {
    if(runtime.apiBase || demoMode){
        const data=await api('/public?home=1');
        if(data.settings){
            const original=window.WEDDING;window.WEDDING={...original,...data.settings};
            const curated = data.featured?.length ? data.featured : (data.banner?.length ? data.banner : original.photos);
            window.WEDDING.photos = curated.slice(0, 5);
            window.WEDDING.backgroundPhotos = data.banner?.length ? data.banner : (data.settings.heroPhoto ? [{src:data.settings.heroPhoto,caption:data.settings.coupleNames}] : null);

        }
    }
}catch(error){
    console.info('Showing the saved invitation while live content is unavailable.');
}
const settings = window.WEDDING;
collage.update(settings.backgroundPhotos, settings.bannerMotion !== false);
const overlay = document.querySelector('.overlay-home-wall') || document.querySelector('.hpg-overlay');
if (overlay) overlay.style.backgroundColor = `rgba(0,0,0,${(settings.bannerOverlay ?? 45)/100})`;
const fields={'.intro-subtitle':'bannerKicker','.wedding-hero-link':'bannerLinkText','.intro-title':'coupleNames','.wedding-heading':'headline','.wedding-hero-copy':'welcome','[data-couple="groom-name"]':'groomName','[data-couple="bride-name"]':'brideName','[data-couple="groom-bio"]':'groomBio','[data-couple="bride-bio"]':'brideBio','[data-love-eyebrow]':'loveEyebrow','[data-love-heading]':'loveHeading'};
for(const [selector,key] of Object.entries(fields)){const el=document.querySelector(selector);if(el&&typeof settings[key]==='string')el.textContent=settings[key];}
document.title=(settings.coupleNames||'Tarun & Shelu')+' | Wedding Celebrations';
for(const src of ['js/wedding.js','js/basex-wall.js']){
    if (document.querySelector(`script[src="${src}"]`)) continue;
    await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.body.append(script);}).catch(()=>{
        document.querySelector('#preloader').style.display='none';document.querySelector('.preloader-bg').style.display='none';
    });
}

initializeExperience(window.WEDDING);
// Bootstrap cinematic animations and dynamic date reveal
initializeCinema(window.WEDDING);
