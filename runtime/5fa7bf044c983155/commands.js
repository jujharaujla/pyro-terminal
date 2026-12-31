const apps=new Map(Object.entries({
  '1':'calculator','2':'studio','3':'controller',calculator:'calculator',calc:'calculator',
  firebird:'calculator',studio:'studio',mac:'studio',desktop:'desktop',terminal:'terminal',files:'files',notes:'notes',settings:'settings',
  programs:'programs',examples:'programs',boot:'boot',readme:'guide',controller:'controller',
  control:'controller',usb:'usb',handheld:'usb',
}));
const help=new Set(['help','?','status','clear','about','credits','source','progress','privacy']);
export function parse(input) {
  const text=input.toLowerCase().trim().replace(/\s+/g,' ');
  const app=apps.get(text.replace(/^open /,''));
  if (app) return {app};
  if (help.has(text)) return {command:text};
  return {error:'Unknown command. Type help for the list.'};
}
export function terminal({boot,connected,launch,active}) {
  const $=id=>document.getElementById(id);
  const log=$('log'),form=$('command'),input=$('prompt');
  const choices=[...document.querySelectorAll('#apps a')];
  let current=0,history=[],index=0;
  function select(i) {
    current=(i+choices.length)%choices.length;
    choices.forEach((el,i)=>{
      if (current===i) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    });
  }
  function print(command,text,url,caption) {
    if (!text) { log.replaceChildren();log.hidden=true;return; }
    const p=document.createElement('p'),b=document.createElement('b');
    b.textContent='❯ '+command;
    p.append(b,'\n'+text);
    if (url) {
      const a=document.createElement('a');
      a.href=url;a.target='_blank';a.rel='noopener';a.textContent=caption+' ↗';
      p.append(' ',a);
    }
    log.hidden=false;
    if (log.childElementCount>=10) log.firstChild.remove();
    log.append(p);
    log.scrollTop=log.scrollHeight;
  }
  function run(raw) {
    const value=raw.trim();
    if (!value) { launch(choices[current].hash.slice(1));return; }
    const {app,command,error}=parse(value);
    input.value='';
    if (app) { launch(app); return; }
    if (error) return print('?',error); // Do not store accidental pastes.
    if (command==='clear') { history=[];index=0;print();return; }
    history=history.slice(-19).concat(command);
    index=history.length;
    switch (command) {
      case 'help':case '?':
        return print(command,'1  calc       Open the handheld\n2  studio     Present and pin screens\n3  control    Type on a separate keypad\n   usb        Pair a physical handheld\n   files · notes · programs\n   desktop · settings · boot\n   status     Check this session\n   progress   See what works and what is missing\n   about · source · privacy · clear');
      case 'status':
        return print(command,[connected()?'Calculator session open':boot.textContent,
          navigator.onLine?'Browser online':'Browser offline',
          navigator.usb?'WebUSB available':'WebUSB unavailable',
          'No cloud account required.'].join('\n'));
      case 'progress':return print(command,'Calculator, Studio and controller.','./status.html','Read progress');
      case 'credits':case 'about':return print(command,'Independent browser tools built around Firebird.','./about.html','About & credits');
      case 'privacy':return print(command,'Commands stay in this tab.','./about.html#privacy','Data and storage');
      case 'source':return print(command,'Source and tests','https://github.com/jujharaujla/pyro-terminal','GitHub');
    }
  }
  form.addEventListener('submit',e=>{e.preventDefault();run(input.value);});
  choices.forEach((a,i)=>{
    a.addEventListener('focus',()=>select(i));
    a.addEventListener('pointermove',()=>select(i));
    a.addEventListener('click',()=>select(i));
  });
  document.addEventListener('keydown',e=>{
    if (!active() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const editing=e.target===input;
    if (e.key==='Escape') {input.value='';input.blur();return;}
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const step=e.key==='ArrowUp'?-1:1;
      if (editing && history.length) {
        index=Math.min(history.length,Math.max(0,index+step));
        input.value=history[index]??'';
      } else {
        select(current+step);
        if (choices.includes(document.activeElement)) choices[current].focus();
      }
      return;
    }
    if (editing) return;
    if (/^[1-3]$/.test(e.key)) {e.preventDefault();run(e.key);return;}
    if (e.key==='Enter' && !e.target.closest('a,button')) {e.preventDefault();run('');return;}
    if (e.key.length===1 && !e.key.match(/\s/)) {e.preventDefault();input.focus();input.value=e.key;}
  });
  return {select};
}
