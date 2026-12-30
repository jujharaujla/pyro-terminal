import {terminal} from './commands.js';
import {openLink} from './link.js';
import {usbController} from './usb.js';
import {keypad} from './keypad.js';
import {studio} from './studio.js';

const $=id=>document.getElementById(id);
const first=location.hash.slice(1),remote=first==='remote';
const routes=['home','calculator','studio','controller','usb'];
let page,view,presenting=false,timer;
const nav=document.querySelector('.links');
function feedback(message) {
  clearTimeout(timer);
  $('feedback').textContent=message;
  $('feedback').hidden=!message;
  if(message) timer=setTimeout(()=>{$('feedback').hidden=true;},5500);
}
function syncView() {
  if (!link.state || remote || ['home','usb'].includes(page)) return;
  const desired=page==='calculator'?'device':page==='studio'&&!presenting?'desk':'lcd';
  if (desired===view) return;
  view=desired;
  link.send({type:'view',view});
}
function change(state) {
  const ready=state?.on && !state.personal && !state.dialog;
  $('pair-state').textContent=!state?'Disconnected':!state.on?'Calculator off':state.personal?'Personal firmware':
    state.dialog?'Finish the LCD dialog':'Connected';
  $('pad').dataset.state=ready?'ready':'wait';
  $('detach').disabled=!state || state.personal;
  if (!state) view=undefined;
  else syncView();
}
const send=data=>link.send(data);
const album=studio(send,feedback);
const link=openLink({remote,feedback,change,capture:album.capture,detach:$('detach')});
const keyboard=keypad({send,feedback});
const usb=usbController(navigator.usb,(image)=>{
  if (album.capture(image,'Handheld')) feedback('Handheld screen pinned. Open Studio to compare it.');
});
const shell=terminal({boot:$('boot'),connected:()=>link.state?.on});
const labels={home:'Terminal',calculator:'Calculator',studio:'Studio',controller:'Controller',usb:'USB',remote:'Keypad'};
function route() {
  const choice=location.hash.slice(1);
  if (remote && choice!=='remote') { location.reload();return; }
  if (!remote && choice==='remote') {location.reload();return;}
  const next=remote?'remote':routes.includes(choice)?choice:'home';
  if (page===next) return;
  if (page==='usb') usb.release();
  if (next==='usb' || next==='home') link.disconnect();
  if (page==='controller'||page==='remote') keyboard.reset();
  page=next;
  presenting=false;
  document.body.classList.remove('presenting');
  $('present').textContent='Present';
  document.body.dataset.page=page;
  document.title='Pyro · '+labels[page];
  const home=page==='home',control=['controller','usb','remote'].includes(page);
  nav.hidden=home||remote;
  $('home').hidden=!home;
  $('workspace').hidden=home;
  $('desk').hidden=$('album').hidden=page!=='studio';
  $('viewport').hidden=page==='usb'||remote;
  $('controls').hidden=!control;
  $('pad').hidden=!control||page==='usb';
  $('physical').hidden=page!=='usb';
  $('detach').hidden=$('targets').hidden=remote;
  const current=control?'controller':page;
  for (const anchor of nav.querySelectorAll('a')) {
    if (anchor.hash==='#'+current) anchor.setAttribute('aria-current','page');
    else anchor.removeAttribute('aria-current');
  }
  if (!home && !remote) shell.select(routes.indexOf(current)-1);
  if (!home && page!=='usb' && !remote) {
    link.load();
    syncView();
  }
  if (document.activeElement?.closest('[hidden]')) document.activeElement.blur();
}
$('present').onclick=async()=>{
  presenting=!presenting;
  document.body.classList.toggle('presenting',presenting);
  $('present').textContent=presenting?'Exit presentation':'Present';
  syncView();
  if (presenting) {
    try { await document.documentElement.requestFullscreen?.(); } catch { /* Large LCD is still usable. */ }
  } else if (document.fullscreenElement) await document.exitFullscreen();
};
document.addEventListener('fullscreenchange',()=>{
  if (presenting && !document.fullscreenElement) $('present').click();
});
for (const b of document.querySelectorAll('button[data-tool]')) b.onclick=()=>send(
  b.dataset.tool==='save'?{type:'key',key:'s',ctrl:true}:{type:'tool',tool:b.dataset.tool});
document.querySelector('[data-special=new]').onclick=()=>send({type:'key',key:'n',ctrl:true});
// Change panes before the next keystroke, including a command typed
// immediately after clicking the terminal logo.
for (const anchor of document.querySelectorAll('a[href^="#"]')) anchor.addEventListener('click',e=>{
  if (e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
  e.preventDefault();
  if (location.hash!==anchor.hash) history.pushState(null,'',anchor.hash);
  anchor.blur();
  route();
});
addEventListener('hashchange',route);
route();
function network() {
  document.body.classList.toggle('offline',!navigator.onLine);
  $('network').textContent=navigator.onLine?'Online':'Offline';
}
network();
addEventListener('offline',network);
addEventListener('online',network);
$('boot').textContent='Launcher ready';
if (!remote) fetch('../firebird-calculator/index.html',{method:'HEAD'}).then(res=>{
  if (!res.ok) throw Error();
  $('boot').textContent='Ready · 3 apps available';
}).catch(async()=>{
  let cached=false;
  try {
    const scope=new URL('../firebird-calculator/',location.href).href;
    const registration=await navigator.serviceWorker?.getRegistration(scope);
    cached=!!registration?.active && registration.scope===scope;
  } catch { /* Private windows may block persistence. */ }
  $('boot').textContent=cached?'Offline · Calculator installed':'Calculator unavailable · Check connection';
});
if ('serviceWorker' in navigator && document.documentElement.dataset.release)
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
