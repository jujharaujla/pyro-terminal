import {glyph} from './icons.js';

// Every note has its own key. Files here are plain text on this device,
// separate from the encrypted calculator workspace.
const prefix='pyro.files.1.';
const safe=id=>typeof id==='string'&&/^[a-f0-9-]{12,40}$/.test(id);
export const validFile=v=>v&&safe(v.id)&&typeof v.name==='string'&&!!v.name.trim()&&v.name.length<=64&&
  !/[\x00-\x1f\\/\u202a-\u202e\u2066-\u2069]/.test(v.name)&&Number.isSafeInteger(v.date)&&
  (v.trash===undefined||typeof v.trash==='boolean')&&v.name!=='.'&&v.name!=='..'&&
  (v.type==='folder'&&!v.parent||v.type==='note'&&typeof v.text==='string'&&v.text.length<=60000&&(!v.parent||safe(v.parent)));
const newId=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join('');
export function fileManager({make,open,show,toast,tool}) {
  const files=make('files','Files',`<div class="file-tools">
    <button data-new="note">New note</button><button data-new="folder">New folder</button>
    <button data-file="import">Import text</button><input id="read-text" type="file" accept=".txt,text/plain" hidden>
    <button data-tool-open="documents">Calculator documents ↗</button>
  </div>
  <form class="folder-name" hidden><input maxlength="64" autocomplete="off" required aria-label="Folder name" placeholder="Folder name"><button type="submit">Save</button><button type="button">Cancel</button></form>
  <div class="file-area"><nav aria-label="Folders"></nav><div class="folder-right">
    <div class="file-path"></div><div class="file-list"></div>
    <div id="trash-confirm" hidden><p></p><button type="button">Cancel</button><button type="button">Delete permanently</button></div>
    <p class="file-count"></p>
  </div></div><p class="file-info">Plain text on this browser, shared across calculator profiles.</p>`,628,416,.66,.4);
  const editor=make('notes','Notepad',`<div class="file-tools">
    <button data-file="new">New</button><button data-open="files">Open</button>
    <button data-file="export">Download .txt</button><button data-file="trash">Move to Trash</button>
  </div>
  <div class="note-heading"><input maxlength="64" placeholder="Untitled" aria-label="Note name">
  <select aria-label="Note folder"></select></div>
  <textarea id="note-contents" aria-label="Note text" spellcheck="true" placeholder="Write a note…" maxlength="60000"></textarea>
  <p class="file-info" role="status"></p>`,482,434,.8,.61);
  const $=s=>files.querySelector(s),nav=$('nav'),list=$('.file-list'),form=$('form'),name=form.querySelector('input');
  const title=editor.querySelector('input'),text=editor.querySelector('textarea'),parent=editor.querySelector('select');
  const status=editor.querySelector('[role=status]');
  const index=new Map();
  let current,folder='',editing='',saved=true,downloaded=false,available=true,conflict=false;
  const confirmation=$('#trash-confirm');
  function different(item) {
    try {
      const raw=localStorage.getItem(prefix+item.id);
      return raw===null?!!item.name:raw!==JSON.stringify(item);
    } catch {return false;}
  }
  function removeItem(item) {
    const [cancel,remove]=confirmation.querySelectorAll('button');
    confirmation.hidden=false;
    confirmation.querySelector('p').textContent='Delete “'+item.name+'” from this browser? This cannot be undone.';
    cancel.onclick=()=>{confirmation.hidden=true;};
    remove.onclick=()=>{
      if (!item.trash || different(item)) {toast('This item changed. Check Trash again.');refresh();draw();return;}
      try {
        localStorage.removeItem(prefix+item.id);
        index.delete(item.id);
        draw();
        toast('Deleted from this browser.');
      } catch {toast('Storage is unavailable.');}
    };
    cancel.focus();
  }
  function visible(item) {
    if(!item||item.trash)return false;
    if(!item.parent)return true;
    const dir=index.get(item.parent);
    return dir?.type==='folder'&&!dir.trash;
  }
  const folders=()=>[...index.values()].filter(v=>v.type==='folder'&&!v.trash);
  function refresh() {
    try {
      const found=new Map();
      for(let i=0;i<localStorage.length;i++) {
        const key=localStorage.key(i);
        if(!key?.startsWith(prefix))continue;
        let v;try {v=JSON.parse(localStorage.getItem(key));}catch{continue;}
        if(validFile(v)&&key===prefix+v.id) found.set(v.id,v);
      }
      index.clear();found.forEach((v,k)=>index.set(k,v));
    } catch {available=false;}
  }
  function store(v) {
    if (!validFile(v)) {toast('Use a title without slashes or line breaks.');return false;}
    try {
      localStorage.setItem(prefix+v.id,JSON.stringify(v));
      index.set(v.id,v);available=true;
      return true;
    } catch {
      available=false;
      toast('Storage is unavailable. Download this note to keep it.');
      return false;
    }
  }
  function row(id,label,icon,action) {
    const b=document.createElement('button');
    if(icon) b.innerHTML=glyph(icon);
    const s=document.createElement('span');s.textContent=label;b.append(s);
    b.onclick=action;
    if(id===folder)b.setAttribute('aria-current','true');
    return b;
  }
  function enter(id) {
    folder=id;form.hidden=true;draw();
  }
  function rename(item) {
    editing=item?.id??'';name.value=item?.name??'';
    form.hidden=false;name.focus();name.select();
  }
  function draw() {
    confirmation.hidden=true;
    const dirs=folders().sort((a,b)=>a.name.localeCompare(b.name));
    if(folder&&folder!=='trash'&&!dirs.some(d=>d.id===folder))folder='';
    const parentId=!saved?parent.value:current?.parent??'';
    parent.replaceChildren(new Option('My notes',''),...dirs.map(v=>new Option(v.name,v.id)));
    parent.value=dirs.some(d=>d.id===parentId)?parentId:'';
    nav.replaceChildren(row('','My notes','notes',()=>enter('')),
      ...dirs.map(v=>row(v.id,v.name,'folder',()=>enter(v.id))),
      row('apps','Programs','programs',()=>open('programs')),row('trash','Trash',null,()=>enter('trash')));
    const target=folder==='trash'?'Trash':folder?(index.get(folder)?.name??''):'My notes';
    $('.file-path').textContent='Files  /  '+target;
    list.replaceChildren();
    const items=[...index.values()].filter(v=>folder==='trash'?v.trash:!v.trash&&(v.parent||'')===folder)
      .sort((a,b)=>a.type===b.type?b.date-a.date:a.type==='folder'?-1:1);
    for (const item of items) {
      const group=document.createElement('div');
      const action=()=>{
        if(item.trash) {
          const next={...item,trash:false};
          if (different(item)) {toast('This item changed. Check the folder again.');refresh();draw();return;}
          if (next.parent&&(!index.has(next.parent)||index.get(next.parent).trash))next.parent='';
          if(store(next))draw();
        } else if (item.type==='folder') enter(item.id);
        else if(canLeave())edit(item);
      };
      const file=row(null,item.name,item.type==='note'?'document':'folder',action);
      group.append(file);
      if(item.trash)group.append(row(null,'Restore',null,action),row(null,'Delete…',null,()=>removeItem(item)));
      else if(item.type==='folder') {
        group.append(row(null,'Rename',null,()=>rename(item)));
        group.append(row(null,'Trash',null,()=>{
          if([...index.values()].some(v=>v.parent===item.id&&!v.trash)) return toast('Move the notes out of this folder first.');
          if(store({...item,trash:true}))draw();
        }));
      } else {
        const d=document.createElement('small');
        d.textContent=new Date(item.date).toLocaleDateString();group.append(d);
      }
      list.append(group);
    }
    if (!items.length) {
      const empty=document.createElement('p');
      empty.textContent=folder==='trash'?'Trash is empty.':'Create a note or import a text file.';
      list.append(empty);
    }
    $('.file-count').textContent=items.length+' item'+(items.length===1?'':'s');
    $('.file-info').textContent=available?'Plain text on this browser, shared across calculator profiles.':'Browser storage is unavailable. Download notes before closing.';
  }
  function edit(item,initial='') {
    current=item??{type:'note',parent:folder==='trash'?'':folder,id:newId(),date:Date.now(),name:'',text:initial};
    saved=true;downloaded=false;conflict=false;
    title.value=current.name;text.value=current.text;
    draw();show('notes');
    status.textContent=item?'Saved on this browser':'Shared on this browser · Download a copy to keep it.';

    text.focus();text.setSelectionRange(text.value.length,text.value.length);
  }
  function save() {
    if (!current) return;
    // Never let an old editor silently replace an edit in another tab.
    downloaded=false;
    const copied=conflict||different(current);
    if (copied) {
      current={...current,id:newId(),name:''};
      title.value=(title.value||'Untitled').slice(0,55)+' (copy)';
      conflict=false;

    }
    const next={...current,name:title.value.trim()||'Untitled',text:text.value,parent:parent.value,date:Date.now()};
    saved=store(next);
    status.textContent=saved?'Saved on this browser · '+text.value.length+' characters':'Unsaved · Download this note before leaving.';
    if(saved){
      current=next;draw();
      if (copied) toast('Another tab changed this note. Your edit was saved as a copy.');
    }
  }
  function canLeave() {
    if(!saved&&!downloaded){toast('Download the unsaved note before opening another one.');show('notes');}
    return saved||downloaded;
  }
  title.oninput=text.oninput=parent.onchange=save;
  $('button[data-new=folder]').onclick=()=>rename();
  form.onsubmit=e=>{
    e.preventDefault();
    if(store({type:'folder',id:editing||newId(),name:name.value.trim(),date:Date.now()}))enter('');
  };
  form.querySelector('[type=button]').onclick=()=>form.hidden=true;
  name.onkeydown=e=>{if(e.key==='Escape')form.hidden=true;};
  const create=()=>{if(canLeave())edit();};
  $('button[data-new=note]').onclick=editor.querySelector('[data-file=new]').onclick=create;
  editor.querySelector('[data-file=trash]').onclick=()=>{
    if(!current||!canLeave())return;
    if (conflict||different(current)) return toast('Another tab changed this note. Open its latest copy first.');
    if(!index.has(current.id)||store({...current,trash:true})) {
      edit();enter('trash');show('files');
    }
  };
  editor.querySelector('[data-file=export]').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text.value],{type:'text/plain;charset=utf-8'}));
    a.download=(title.value.trim().replace(/[^a-z0-9 _-]/ig,'_')||'Note')+'.txt';
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    downloaded=true;
    if (!saved) status.textContent='Download requested · Check your copy before closing.';
  };
  const input=$('#read-text');
  $('[data-file=import]').onclick=()=>{if(canLeave())input.click();};
  input.onchange=async()=>{
    const f=input.files[0];input.value='';
    if(!f)return;
    try {
      if (!/\.txt$/i.test(f.name)||f.size>240000)throw Error();
      const body=await f.text();
      if(body.length>60000||body.includes('\0'))throw Error();
      if (!canLeave())return;
      edit(undefined,body);title.value=f.name.slice(0,-4).slice(0,64);save();
    }catch{toast('Use a plain .txt file up to 60,000 characters.');}
  };
  addEventListener('storage',e=>{
    if(e.key&&!e.key.startsWith(prefix))return;
    if(current&&(!e.key||e.key===prefix+current.id)&&different(current)){
      conflict=true;
      status.textContent='Changed in another tab · Your next edit will save as a copy.';
    }
    refresh();draw();
  });
  addEventListener('beforeunload',e=>{if(!saved&&!downloaded){e.preventDefault();e.returnValue=true;}});
  return {
    open(id) {
      refresh();
      if(id==='notes'&&!current)return edit();
      draw();show(id);if(id==='notes')text.focus();
    },
    // The shell receives names and IDs only. Recheck each selection against
    // current storage, including its parent, in case another tab changed it.
    entries(){
      refresh();
      return [...index.values()].filter(visible)
        .map(({name,id,type,parent})=>({name,id,type,parent:parent||''}));
    },
    read(id){
      refresh();
      const item=index.get(id);
      return visible(item)&&item.type==='note'?item.text:null;
    },
    visit(id){
      refresh();
      const item=index.get(id);
      if(id&&!visible(item))return false;
      if(item?.type==='note'){
        open('notes');
        if(canLeave())edit(item);
      } else {
        open('files');enter(id);
      }
      return true;
    },
    documents(){tool('documents');},
  };
}
