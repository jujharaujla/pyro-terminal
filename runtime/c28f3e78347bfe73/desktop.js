import {paint} from './landscape.js';
import {glyph,labels} from './icons.js';
import {windowManager} from './windows.js';
import {fileManager} from './files.js';
import {programs} from './programs.js';

const $=id=>document.getElementById(id);
const layouts=['desktop','calculator','studio','home'];
const themes=['ember','marine','night'];
const key='pyro.desktop.preferences';
export function preferences(storage) {
  const prefs={start:'desktop',theme:'ember',welcome:true};
  try {
    const p=JSON.parse(storage.getItem(key));
    if (layouts.includes(p?.start)) prefs.start=p.start;
    if (themes.includes(p?.theme)) prefs.theme=p.theme;
    if (p?.welcome===false) prefs.welcome=false;
  } catch { /* The defaults also work if persistent data is blocked. */ }
  return prefs;
}
export const sessionApps=['calculator','studio','controller','usb'];
const appRow=(id,name=labels[id])=>`<button data-open="${id}">${glyph(id)}<span>${name}</span></button>`;
const docked=['files','calculator','studio','controller','programs','terminal','notes','settings'];
const desktopApps=['files','programs','guide'];
const external=(href,text)=>`<a href="${href}" target="_blank" rel="noopener">${text} ↗</a>`;
const nav=`<canvas id="wall" aria-hidden="true"></canvas><div id="bounds" aria-hidden="true"></div>
<header id="top-bar">
  <button id="start" aria-expanded="false" aria-label="Pyro menu" data-popup="launcher">
    <img src="./pyro.svg" alt="" width="23" height="23">Pyro</button>
  <span id="current-app">Desktop</span>
  <button data-popup="view" aria-expanded="false">View</button>
  <button data-popup="help-menu" aria-expanded="false">Help</button>
  <button id="profile-shortcut" data-tool-open="profile" title="Choose a local calculator profile">
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><circle cx="10" cy="6" r="3.25"/><path d="M3 17C3 10 17 10 17 17"/></svg><span>Profile</span></button>
  <button id="online" data-popup="network-menu" aria-expanded="false" aria-label="Connection status">
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
      <path d="M2 7Q10 0 18 7M5 10Q10 5 15 10M8 13Q10 11 12 13M10 16h.01"/>
    </svg></button>
  <time id="sys-clock"></time>
</header>
<div class="pop" id="launcher" hidden>
  <div class="pop-apps">${['calculator','studio','controller','files','programs','terminal','notes','guide'].map(id=>appRow(id)).join('')}</div>
  <hr>${appRow('boot')+appRow('settings')}
</div>
<div class="pop" id="view" hidden>
  <button data-open="calculator">Calculator window</button>
  <button data-open="studio">Studio window</button>
  <button data-open="controller">Controller window</button>
  <hr><button data-do="all">Show desktop</button><button data-do="reset">Arrange windows</button>
  <button data-open="settings">Appearance &amp; startup…</button><hr>
  <button data-classic="calculator">Full calculator</button><button data-classic="studio">Full Studio</button>
  <button data-classic="home">Classic terminal</button>
</div>
<div class="pop" id="help-menu" hidden>
  <button data-open="guide">Getting started</button>
  <button data-tool-open="shortcuts">Calculator keys</button>
  <button data-open="boot">Boot options</button><button data-tool-open="os-versions">CX II OS versions…</button><hr>
  ${external('./status.html','Project & progress')}
  ${external('./about.html','Terms & privacy')}
  ${external('https://github.com/jujharaujla/pyro-terminal','Source code')}
</div>
<div class="pop" id="network-menu" hidden>
  <strong id="connection-type">Checking connection</strong><p id="installed"></p>
  <a href="./pyro-offline.zip" download>Download offline kit ↓</a>
</div>
<nav id="shortcuts" aria-label="Desktop shortcuts">${desktopApps.map(id=>appRow(id,id==='guide'?'Read me.txt':labels[id])).join('')}</nav>
<nav id="dock" aria-label="Taskbar">${docked.map(id=>appRow(id)).join('')}</nav>
<div id="sys-message" role="status" hidden></div>`;

const guide=`<div class="window-body guide">
  <h2>Welcome to Pyro</h2>
  <p>Use the TI-Nspire–style handheld right away. The built-in calculator works without an account, a download or a physical calculator.</p>
  <div class="short-actions"><button data-open="calculator">Open Calculator</button><button data-open="studio">Open Studio</button></div>
  <h3>Try the Scratchpad</h3>
  <ol><li>At Home, press <kbd>A</kbd> to calculate. Type <code>1/2+1/3</code> and press Enter. Hold Ctrl and press Enter for a decimal.</li>
  <li>At Home, press <kbd>B</kbd> to graph. Try <code>x^2</code>. Use Menu or F4 for tools.</li>
  <li>In Studio, press Present to enlarge the display. Pin screen keeps a picture until you reload.</li></ol>
  <h3>Your work</h3>
  <p>Choose Profile for optional calculator sign-in on this browser. The Files window stores plain text separately, shared by everyone using this browser profile. Download a copy of anything important.</p>
  <h3>Move around</h3>
  <p>Drag a window by its title, double-click to zoom, or drag its bottom corner to resize. Alt + M minimizes the front window and Alt + backtick cycles windows. The Calculator, Studio and Controller are views of one live session.</p>
  <p>Try <code>lessons</code> in Terminal, then <code>example 6</code> to solve a pair of equations. Type <code>run beam</code> to play Beam Grove.</p>
  <p>Type <code>ls</code> to list your notes. Use <code>cd</code> to enter a folder, <code>cat</code> to read a note or <code>open</code> to edit it. Tab completes a name. Type <code>clear</code> to clear terminal history. Change the default view in Settings.</p>
  <h3>Behind Pyro</h3>
  <p>Built by Jujhar Aujla with the open-source Firebird emulator. Independent of Texas Instruments. The built-in calculator runs original ARM firmware. Personal firmware is optional.</p>
  <div class="short-actions">${external('./status.html','Project details')}${external('./about.html','Terms & privacy')}${external('https://github.com/jujharaujla/pyro-terminal','GitHub')}</div>
</div>`;

export function desktop({launch,classic,tool,example,game,release,preferences:prefs,save}) {
  const host=$('system');
  host.innerHTML=nav;
  let messageTimer,menu,redraw,app='calculator',shownBefore=false;
  const toast=message=>{
    clearTimeout(messageTimer);
    $('sys-message').textContent=message;
    $('sys-message').hidden=false;
    messageTimer=setTimeout(()=>$('sys-message').hidden=true,5000);
  };
  function activeName(id) {return id==='session'?app:id||'desktop';}
  const wm=windowManager({
    onChange(active,windows) {
      const name=labels[activeName(active)]||'Desktop';
      $('current-app').textContent=name;
      document.title='Pyro · '+name;
      for (const b of $('dock').querySelectorAll('[data-open]')) {
        const id=b.dataset.open;
        const w=windows.get(sessionApps.includes(id)?'session':id);
        const open=!!w?.open&&(w.id!=='session'||app===id||id==='controller'&&app==='usb');
        b.classList.toggle('running',open);
        b.setAttribute('aria-pressed',String(open&&active===w.id));
      }

    },
    onHide(id) {
      if(id==='session') release();

    },
  });
  const make=(id,title,html,width,height,x=.5,y=.5,min)=>{
    const el=document.createElement('section');
    el.id='desk-'+id;
    el.innerHTML=html;
    el.hidden=true;
    document.body.append(el);
    wm.register(id,el,title,()=>({width,height,x,y}),min);
    return el;
  };
  wm.register('terminal',$('home'),'Pyro Terminal',space=>({
    width:Math.min(538,space.width-94),height:Math.min(478,space.height-20),x:.289,y:.47,
  }),{width:365,height:292});
  const shared=wm.register('session',$('workspace'),'Calculator',space=>{
    const handheld=app==='calculator';
    return {width:handheld?Math.min(598,space.width):Math.min(1520,space.width*.96),
      height:Math.min(990,space.height*(handheld?1:.96)),x:handheld?.63:.5,y:.45};
  },{width:340,height:420});
  const views=document.createElement('nav');
  views.className='switch-views';views.ariaLabel='Workspace view';
  views.innerHTML=sessionApps.slice(0,3).map(id=>`<button data-open="${id}">${labels[id]}</button>`).join('');
  shared.bar.append(views);
  make('guide','Read me.txt',guide,516,538,.76,.4);
  const settings=make('settings','Settings',`<div class="window-body">
    <h2>Desktop settings</h2><h3>Wallpaper</h3>
    <div class="themes">${['Sunset','Lagoon','Midnight'].map((label,i)=>`<button data-theme="${themes[i]}"><canvas width="160" height="100"></canvas>${label}</button>`).join('')}</div>
    <label class="pref">Start Pyro in<select id="start-in">
      <option value="desktop">Desktop</option><option value="calculator">Calculator</option>
      <option value="studio">Studio</option><option value="home">Classic terminal</option>
    </select></label>
    <label class="pref">Open Terminal on desktop startup<input type="checkbox" id="welcome"></label>
    <p id="pref-note">These preferences apply to this browser. A direct link still opens its chosen view.</p>
    <h3>Calculator</h3><div class="short-actions"><button data-tool-open="profile">Local profiles</button>
    <button data-tool-open="settings">Document settings</button><button data-open="boot">Boot options</button></div>
    <h3>Classic layouts</h3><div class="short-actions"><button data-classic="calculator">Calculator</button>
    <button data-classic="studio">Studio</button><button data-classic="home">Terminal</button></div>
    </div>`,474,562,.65,.5);
  const files=fileManager({make,open:launch,show:wm.show,toast,tool});
  const games=programs({make,example,game});
  const brush=()=>paint($('wall'),prefs.theme);
  function apply(write=true) {
    $('start-in').value=prefs.start;
    $('welcome').checked=prefs.welcome;
    for(const b of settings.querySelectorAll('[data-theme]'))b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme));
    if (write&&!save(key,JSON.stringify(prefs))) $('pref-note').textContent='Storage is unavailable. Changes last until this tab closes.';
  }
  $('start-in').onchange=e=>{prefs.start=e.target.value;apply();};
  $('welcome').onchange=e=>{prefs.welcome=e.target.checked;apply();};
  for(const b of settings.querySelectorAll('[data-theme]'))b.onclick=()=>{prefs.theme=b.dataset.theme;brush();apply();};
  apply(false);
  function hideMenu(restore=false) {
    if (!menu) return;
    const opener=host.querySelector('[data-popup="'+menu.id+'"]');
    opener.setAttribute('aria-expanded','false');
    menu.hidden=true;
    if (restore) opener.focus();
    menu=null;
  }
  async function connection() {
    $('connection-type').textContent=navigator.onLine?'Connected':'Working offline';
    $('installed').textContent='Checking offline availability…';
    try {
      const registrations=await navigator.serviceWorker.getRegistrations();
      const installed=path=>registrations.some(r=>r.active&&new URL(r.scope).pathname===path);
      $('installed').textContent=installed('/pyro-terminal/')&&installed('/firebird-calculator/')?
        'Pyro and the calculator are installed for offline use.':'Open Calculator while connected to prepare for offline use.';
    } catch { $('installed').textContent='Offline caching is unavailable in this window.'; }
  }
  function popup(b) {
    const next=$(b.dataset.popup),was=next===menu;
    hideMenu();
    if (was) return;
    menu=next;menu.hidden=false;
    b.setAttribute('aria-expanded','true');
    menu.style.left=Math.max(5,Math.min(innerWidth-menu.offsetWidth-6,b.getBoundingClientRect().left))+'px';
    if (menu.id==='network-menu') connection();
    menu.querySelector('button,a')?.focus();
  }
  document.addEventListener('pointerdown',e=>{
    if (menu&&!e.target.closest('.pop,[data-popup]')) hideMenu();
    if (wm.enabled&&e.target===$('wall')) wm.activate('');
  },true);
  addEventListener('blur',()=>hideMenu());
  document.addEventListener('click',e=>{
    if(!wm.enabled) return;
    const b=e.target.closest('button,a');
    if (!b) return;
    if(b.dataset.popup) return popup(b);
    hideMenu();
    const id=b.dataset.open;
    if (id) {
      if (b.closest('#dock') && b.ariaPressed==='true') return wm.hide(wm.active);
      launch(id);
    }
    if (b.dataset.classic) classic(b.dataset.classic);
    if (b.dataset.toolOpen) tool(b.dataset.toolOpen);
    if (b.dataset.do==='all') for(const w of wm.windows.values())if(!w.el.hidden)wm.hide(w.id);
    if (b.dataset.do==='reset') {
      wm.windows.forEach(w=>{w.rect=null;w.max=false;});wm.size();
    }
  });
  document.addEventListener('keydown',e=>{
    if (!wm.enabled||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.defaultPrevented) return;
    if (menu) {
      if(e.key==='Escape') hideMenu(true);
      else if(['ArrowDown','ArrowUp','Tab'].includes(e.key)) {
        const choices=[...menu.querySelectorAll('button,a')],d=e.key==='ArrowUp'||e.shiftKey?-1:1;
        choices[(choices.indexOf(document.activeElement)+choices.length+d)%choices.length].focus();
      } else return;
      e.preventDefault();return;
    }
    if(!wm.active&&/^[123]$/.test(e.key)) {e.preventDefault();launch(sessionApps[+e.key-1]);}
  },true);
  function tick() {
    const time=new Date();
    $('sys-clock').dateTime=time.toISOString();
    $('sys-clock').textContent=time.toLocaleString('en',{weekday:'short',month:'short',day:'numeric'})+'   '+time.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  }
  let clock;
  function setEnabled(value) {
    if (wm.enabled===value) return;
    host.hidden=!value;hideMenu();
    wm.setEnabled(value);
    clearInterval(clock);
    if (value) {tick();clock=setInterval(tick,10000);brush();}

  }
  addEventListener('resize',()=>{
    hideMenu();
    if(!wm.enabled)return;
    clearTimeout(redraw);redraw=setTimeout(brush,115);
  });
  function open(id) {
    if (sessionApps.includes(id)) {
      if (id!==app) shared.rect=null;
      app=id;
      shared.min={width:app==='calculator'?338:Math.min(816,innerWidth),height:app==='calculator'?404:422};
      shared.bar.querySelector('.win-name').textContent=labels[id];
      shared.el.setAttribute('aria-label',labels[id]);
      for (const el of views.children) el.setAttribute('aria-pressed',String(el.dataset.open===(id==='usb'?'controller':id)));
      wm.show('session');
    } else if (id==='desktop') {
      if (prefs.welcome&&!wm.active) wm.show('terminal');
    } else if (id==='settings') {
      if (!shownBefore) for(const b of settings.querySelectorAll('[data-theme]'))paint(b.firstElementChild,b.dataset.theme,160,100);
      shownBefore=true;
      wm.show(id);
    } else if(id==='notes'||id==='files') files.open(id);
    else if (id==='programs') {wm.show(id);games.open();}
    else if(id==='boot') tool('boot-options');
    else if (wm.windows.has(id)) wm.show(id);
  }
  return {open,setEnabled,toast,files,games,windowKey:key=>wm.active==='session'&&wm.windowKey(key),get enabled(){return wm.enabled;},get active(){return wm.active;},
    isMinimized:()=>!wm.enabled||$('workspace').hidden,visibleTerminal:()=>wm.active==='terminal'&&!menu};
}
