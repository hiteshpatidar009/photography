import test from 'node:test';
import assert from 'node:assert/strict';
import {mapEmbedUrl} from '../js/app/site-media.js';
import {validateSettings, validateDemoSettings} from '../js/app/domain.js';

const base={startDate:'2027-02-08',events:[]};
test('Google Maps iframe paste extracts only the trusted embed source',()=>{
    const source='https://www.google.com/maps/embed?pb=example&language=en';
    assert.equal(mapEmbedUrl(`<iframe src="${source.replace('&','&amp;')}" width="600" onload="bad()"></iframe><script>bad()</script>`),source);
    assert.equal(validateSettings({...base,mapEmbedUrl:source}).mapEmbedUrl,source);
    assert.equal(mapEmbedUrl(''),'');
    for(const value of ['https://evil.test/maps/embed','https://www.google.com.evil.test/maps/embed','http://www.google.com/maps/embed','https://user:secret@www.google.com/maps/embed','https://www.google.com/url?url=https://evil.test','https://maps.app.goo.gl/short','javascript:alert(1)','<iframe srcdoc="bad()"></iframe>'])assert.throws(()=>mapEmbedUrl(value),/Google Maps/);
});
test('photo framing persists per section and event with full-image defaults',()=>{
    const result=validateSettings({...base,photoDisplay:{groomPhoto:{fit:'cover',position:'top'},bridePhoto:{fit:'contain',position:'bottom'}},events:[{name:'Haldi',date:'2027-02-09',photo:'https://i.ibb.co/event.jpg',photoDisplay:{fit:'cover',position:'bottom'}}]});
    assert.deepEqual(result.photoDisplay.groomPhoto,{fit:'cover',position:'top'});
    assert.deepEqual(result.photoDisplay.couplePhoto,{fit:'contain',position:'center'});
    assert.deepEqual(result.events[0].photoDisplay,{fit:'cover',position:'bottom'});
    assert.deepEqual(validateSettings({...base,photoDisplay:{groomPhoto:{fit:'invalid',position:'url(evil)'}}}).photoDisplay.groomPhoto,{fit:'contain',position:'center'});
});
test('only known local demo images bypass HTTPS without weakening production validation',()=>{
    const src='data:image/jpeg;base64,cGhvdG8=',input={...base,groomPhoto:src,events:[{name:'Later',date:'2027-02-10',photo:src},{name:'Earlier',date:'2027-02-08'}]};
    assert.throws(()=>validateSettings(input),/https/);
    assert.throws(()=>validateDemoSettings(input,[]),/https/);
    const saved=validateDemoSettings(input,[{src}]);
    assert.equal(saved.groomPhoto,src);assert.equal(saved.events[1].name,'Later');assert.equal(saved.events[1].photo,src);assert.equal(saved.events[0].photo,'');
});
