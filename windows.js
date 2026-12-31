// Bounds are in CSS pixels. Keep all controls inside the work area, even
// when the user rotates the screen or changes browser zoom.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function fit(rect,area,min={}) {
  const width=clamp(rect.width,Math.min(min.width||300,area.width),area.width);
  const height=clamp(rect.height,Math.min(min.height||214,area.height),area.height);
  return {width,height,left:clamp(rect.left,area.left,area.left+area.width-width),
    top:clamp(rect.top,area.top,area.top+area.height-height)};
}

export function windowManager({onChange,onHide}) {
  const body=document.body,windows=new Map();
  let active='',moving=null,layer=4,enabled=false;
  const sorted=()=>[...windows.values()].filter(w=>!w.el.hidden).sort((a,b)=>a.z-b.z);
  const compact=()=>innerWidth<=700||innerHeight<=520;
  const area=()=>{
    const {top,left,width,height}=document.getElementById('bounds').getBoundingClientRect();
    return {top,left,width,height};
  };
  function shape(w) {
    if (!enabled||w.el.hidden) return;
    const space=area();
    if (!w.rect) {
      const {width,height,x=.5,y=.5}=w.start(space);
      w.rect={width,height,left:space.left+(space.width-width)*x,top:space.top+(space.height-height)*y};
    }
    const full=compact()||w.max;
    const rect=full?space:fit(w.rect,space,w.min);
    w.el.classList.toggle('maxed',full);
    for (const [key,value] of Object.entries(rect)) w.el.style[key]=Math.round(value)+'px';
    const expand=w.bar.querySelector('[data-win=zoom]');
    expand.setAttribute('aria-label',w.max?'Restore window':'Maximize window');
    expand.title=expand.getAttribute('aria-label');
  }
  function notify() {
    if (!enabled) return;
    body.dataset.active=active;
    for(const [id,w] of windows) {
      w.el.classList.toggle('focused',active===id);
      w.el.inert=compact()&&!w.el.hidden&&active!==id;
    }
    onChange(active,windows);
  }
  function activate(id) {
    if (!enabled) return;
    const w=windows.get(id);
    if (w?.el.hidden) return;
    if (active!==id && w) {
      if (layer>90000) {
        layer=4;
        for(const item of sorted())item.el.style.zIndex=item.z=++layer;
      }
      w.z=++layer;
      w.el.style.zIndex=w.z;
    }
    active=id;
    const target=document.activeElement;
    if (target?.closest('.sys-window')&&!w?.el.contains(target)) target.blur();
    notify();
  }
  function show(id) {
    const w=windows.get(id);
    if (!enabled||!w) return;
    w.open=true;
    w.el.hidden=false;
    shape(w);
    activate(id);
  }
  function hide(id,close=false) {
    const w=windows.get(id);
    if (!enabled||!w) return;
    w.el.hidden=true;
    if (close) {w.open=false;w.max=false;w.rect=null;}
    onHide(id,close);
    if (active===id) activate(sorted().at(-1)?.id??'');
    else notify();
  }
  function zoom(w) {
    if (compact()) return;
    w.max=!w.max;
    shape(w);
  }
  function move(e) {
    if (!moving||e.pointerId!==moving.pointer) return;
    const {w,x,y,r,resize}=moving,dx=e.clientX-x,dy=e.clientY-y,a=area();
    w.rect=fit(resize?{...r,width:Math.min(r.width+dx,a.left+a.width-r.left),
      height:Math.min(r.height+dy,a.top+a.height-r.top)}:{...r,left:r.left+dx,top:r.top+dy},a,w.min);
    shape(w);
  }
  function end(e) {
    if (!moving||e?.pointerId!==undefined&&e.pointerId!==moving.pointer) return;
    moving=null;body.classList.remove('moving');
  }
  function grab(w,e,resize=false) {
    if (compact()||w.max||moving||e.button!==0||e.target.closest('button,a,input,select')) return;
    e.preventDefault();
    const {left,top,width,height}=w.el.getBoundingClientRect();
    moving={w,x:e.clientX,y:e.clientY,r:{left,top,width,height},pointer:e.pointerId,resize};
    e.currentTarget.setPointerCapture(e.pointerId);
    body.classList.add('moving');
  }
  function register(id,el,title,start,min) {
    const bar=document.createElement('div');
    bar.className='win-bar';
    bar.innerHTML=`<div class="traffic">
      <button data-win="close" aria-label="Close window" title="Close window">×</button>
      <button data-win="hide" aria-label="Minimize window" title="Minimize window">−</button>
      <button data-win="zoom" aria-label="Maximize window" title="Maximize window">+</button>
    </div><span class="win-name"></span>`;
    bar.lastElementChild.textContent=title;
    el.setAttribute('aria-label',title);
    el.prepend(bar);
    const handle=document.createElement('div');
    handle.className='win-resize';el.append(handle);
    el.classList.add('sys-window');el.dataset.window=id;
    const w={id,el,bar,start,min,open:false,max:false,rect:null,z:0};
    windows.set(id,w);
    el.addEventListener('pointerdown',()=>activate(id),true);
    el.addEventListener('focusin',()=>activate(id));
    bar.onpointerdown=e=>grab(w,e);
    bar.ondblclick=e=>{if (!e.target.closest('button,a,select')) zoom(w);};
    handle.onpointerdown=e=>grab(w,e,true);
    bar.querySelector('[data-win=close]').onclick=()=>hide(id,true);
    bar.querySelector('[data-win=hide]').onclick=()=>hide(id);
    bar.querySelector('[data-win=zoom]').onclick=()=>zoom(w);
    return w;
  }
  function setEnabled(value) {
    if (enabled===value) return;
    enabled=value;end();
    body.classList.toggle('system',enabled);
    active='';
    delete body.dataset.active;
    for(const w of windows.values()) {
      w.el.hidden=true;w.el.inert=false;w.open=false;
      w.el.classList.remove('focused','maxed');
      for (const key of ['left','width','top','height','zIndex']) w.el.style[key]='';
    }
    notify();
  }
  function size() {
    if (!enabled) return;
    windows.forEach(shape);notify();
  }
  addEventListener('resize',size);
  addEventListener('pointermove',move);
  for(const event of ['pointerup','pointercancel','lostpointercapture']) addEventListener(event,end);
  addEventListener('blur',()=>{
    end();
    // A cross-document click focuses the iframe, not its title bar.
    setTimeout(()=>{
      if (enabled&&document.activeElement?.tagName==='IFRAME')
        activate(document.activeElement.closest('[data-window]')?.dataset.window??'');
    },0);
  });
  function windowKey(key) {
    if (!enabled||document.querySelector('dialog[open],.pop:not([hidden])')) return false;
    if (key==='cycle') {
      const first=sorted()[0];
      if (first) activate(first.id);
    } else if (active&&key==='minimize') hide(active);
    else if (active&&key==='zoom') zoom(windows.get(active));
    else return false;
    return true;
  }
  addEventListener('keydown',e=>{
    if (e.defaultPrevented||!e.altKey||e.ctrlKey||e.metaKey||e.isComposing) return;
    if(windowKey(e.code==='Backquote'?'cycle':e.key.toLowerCase()==='m'?'minimize':e.key==='Enter'?'zoom':''))e.preventDefault();
  });
  return {windowKey,register,show,hide,activate,setEnabled,size,windows,get active(){return active;},get enabled(){return enabled;}};
}
