import {examples} from './programs.js';

const apps=new Map(Object.entries({
  '1':'calculator','2':'studio','3':'controller',calculator:'calculator',calc:'calculator',
  firebird:'calculator',studio:'studio',mac:'studio',desktop:'desktop',terminal:'terminal',files:'files',notes:'notes',settings:'settings',
  programs:'programs',examples:'programs',boot:'boot',readme:'guide',controller:'controller',
  control:'controller',usb:'usb',handheld:'usb',
}));
const help=new Set(['help','?','status','clear','about','credits','source','progress','privacy','lessons','pwd']);
const games=new Map([['beam',1],['beam grove',1],['hop',2],['number hop',2]]);
const root={id:'',type:'folder',name:'~'};
const unknown={error:'Unknown command. Type help for the list.'};
const missing={error:'No matching item. Use ls to check the name.'};
const inside=(rows,id)=>rows.filter(v=>(v.parent||'')===id);
const path=item=>item.id?'~/'+item.name:'~';
const argumentsOf=raw=>{
  const name=raw.trim();
  return /^(['"]).*\1$/.test(name)?name.slice(1,-1):name;
};
// Resolve only existing Pyro entries, never a URL or a host-system path.
// Folders are one level deep. A leading ./ disambiguates app names.
function findEntry(raw,rows,cwd) {
  let name=argumentsOf(raw);
  let dir=rows.find(v=>v.id===cwd&&v.type==='folder')??root;
  if(name.startsWith('~/')||name.startsWith('/')) {dir=root;name=name.replace(/^~?\//,'');}
  if(name==='~'||name==='..')return root;
  if(name.startsWith('./'))name=name.slice(2);
  if(!name||name==='.')return dir;
  const parts=name.replace(/\/$/,'').split('/');
  if(parts.length>2||parts.some(p=>!p||p==='.'||p==='..'))return missing;
  for(const part of parts){
    const entries=inside(rows,dir.id);
    const exact=entries.filter(v=>v.name===part);
    const matches=exact.length?exact:entries.filter(v=>v.name.toLowerCase()===part.toLowerCase());
    if(matches.length>1)return {error:'More than one match. Rename one in Files first.'};
    if(!matches.length||dir.type!=='folder')return missing;
    dir=matches[0];
  }
  if(name.endsWith('/')&&dir.type!=='folder')return missing;
  return dir;
}

export function parse(input,rows=[],cwd='') {
  if(typeof input!=='string'||input.length>164||/[\x00-\x1f\\]/.test(input))return unknown;
  const raw=input.trim(),text=raw.toLowerCase().replace(/ +/g,' ');
  const app=apps.get(text.replace(/^open /,''));
  if (app) return {app};
  if (help.has(text)) return {command:text};
  if (/^example \d{1,2}$/.test(text)&&examples[Number(text.slice(8))-1]) return {number:Number(text.slice(8))};
  if (text.startsWith('run ')&&games.has(text.slice(4)))return {game:games.get(text.slice(4))};
  const request=/^(ls|cd|cat|open)(?: +(.+))?$/i.exec(raw);
  if(!request)return unknown;
  const command=request[1].toLowerCase(),target=request[2]??(command==='cd'?'~':'');
  if(!target&&command!=='ls')return {error:'Add the name of an item in Files.'};
  const item=findEntry(target,rows,cwd);
  if(item.error)return item;
  if(command==='cat'&&item.type!=='note')return {error:'Use cat with a note name.'};
  if((command==='cd'||command==='ls')&&item.type!=='folder') return {error:'Choose a folder.'};
  return {command,item};
}
export function complete(value,rows=[],cwd='') {
  if(!value.trim()||value.length>164)return [];
  const request=/^(ls|cd|cat|open|run|example) +(.+)$/i.exec(value);
  const command=request?.[1].toLowerCase(),tail=request?.[2]??value;
  let options;
  if(!command)options=[...apps.keys(),...help,'run ','example ','ls','cd ','cat ','open '];
  else if(command==='run')options=['beam','hop'];
  else if(command==='example')options=examples.map(v=>String(v.number));
  else {
    const prefix=tail.slice(0,tail.lastIndexOf('/')+1);
    const dir=findEntry(prefix,rows,cwd);
    if(dir.type!=='folder')return [];
    options=inside(rows,dir.id)
      .filter(v=>command==='open'||v.type===(command==='cat'?'note':'folder'))
      .map(v=>prefix+v.name+(v.type==='folder'?'/':''));
    if(command==='open'&&!prefix)options.push(...apps.keys());
  }
  return [...new Set(options.filter(s=>s.toLowerCase().startsWith(tail.toLowerCase()))
    .map(s=>command?command+' '+s:s))].sort();
}

export function terminal({boot,connected,launch,active,files,example,game}) {
  const $=id=>document.getElementById(id);
  const log=$('log'),form=$('command'),input=$('prompt');
  const choices=[...document.querySelectorAll('#apps a')];
  let current=0,history=[],index=0,cwd='',completion='',draft='';
  function directory(rows) {
    const dir=rows.find(item=>item.id===cwd&&item.type==='folder')??root;
    cwd=dir.id;
    $('cwd').textContent=$('cwd').title=path(dir);
    return dir;
  }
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
    log.scrollTop=Math.max(0,p.offsetTop-log.firstElementChild.offsetTop);
    // Keep the prompt visible when a small terminal opens its scrollback.
    if(active())form.scrollIntoView({block:'nearest'});
  }
  function run(raw) {
    const value=raw.trim();
    if (!value) { launch(choices[current].hash.slice(1));return; }
    const rows=files?.entries()??[],dir=directory(rows);
    const {app,command,error,item,number,game:target}=parse(value,rows,cwd);
    input.value='';completion=draft='';
    if (error) return print('?',error); // Never echo or remember unrecognized input.
    if (command==='clear') { history=[];index=0;cwd='';directory(rows);print();return; }
    history=history.slice(-19).concat(value);
    index=history.length;
    if (app) return launch(app);
    if (target) return game(target);
    if (number) {
      const entry=examples[number-1];
      return example(entry.text,entry.graph);
    }
    switch (command) {
      case 'help':case '?':
        return print(command,'1 calc · 2 studio · 3 control · usb\nfiles · notes · programs · desktop · settings · boot\nlessons        List exercises\nexample 6      Load a draft in Scratchpad\nrun beam|hop   Play a game\nls · pwd · cd  Browse notes in Files\ncat <name>     Read a note\nopen <name>    Open a note, folder or app\nTab completes a name. ↑ and ↓ recall commands.\nstatus · progress · about · source · privacy · clear');
      case 'pwd':return print(command,path(dir));
      case 'cd':cwd=item.id;directory(rows);return print(command,path(item));
      case 'ls': {
        const names=inside(rows,item.id).map(v=>v.name+(v.type==='folder'?'/':'')).sort();
        return print(value,names.length?names.join('\n'):'Empty folder. Use Files to create a note.');
      }
      case 'cat': {
        const text=files.read(item.id);
        if(text===null)return print('?',missing.error);
        return print(value,text||'(empty note)');
      }
      case 'open':if(!files.visit(item.id))print('?',missing.error);return;
      case 'lessons':
        return print(command,'Use example followed by a number.\n'+examples.map(v=>String(v.number).padStart(2,' ')+'  '+v.title+(v.graph?'  ↗':'')).join('\n'));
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
    if(editing&&e.key==='Tab'&&!e.shiftKey&&input.selectionStart===input.value.length&&input.value!==completion){
      const rows=files?.entries()??[];
      directory(rows);
      const options=complete(input.value,rows,cwd);
      if(options.length){
        e.preventDefault();
        if(options.length===1)input.value=options[0];
        else print('Tab',options.slice(0,20).join('   ')+(options.length>20?'   …':''));
        completion=input.value;
        return;
      }
    }
    completion='';
    if(e.target===log&&['ArrowDown','ArrowUp'].includes(e.key))return;
    if (e.key==='Escape') {input.value='';input.blur();return;}
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const step=e.key==='ArrowUp'?-1:1;
      if (editing && history.length) {
        if(index===history.length)draft=input.value;
        index=Math.min(history.length,Math.max(0,index+step));
        input.value=history[index]??draft;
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
