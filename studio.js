export function studio(send,feedback) {
  const $=id=>document.getElementById(id);
  let shots=[],number=0,selected=new Set();
  const lightbox=document.createElement('dialog');
  lightbox.id='lightbox';
  lightbox.setAttribute('aria-label','Review captured screens');
  document.body.append(lightbox);
  function button(text,action,label) {
    const result=document.createElement('button');
    result.type='button';result.textContent=text;result.onclick=action;
    if (label) result.setAttribute('aria-label',label);
    return result;
  }
  function snapshot(shot) {
    const img=new Image();
    img.src=shot.url;img.alt='Calculator screen '+shot.id;
    img.draggable=false;
    return img;
  }
  function save(shot) {
    const a=document.createElement('a');
    a.href=shot.url;
    a.download='Pyro-screen-'+shot.id+'.png';
    a.click();
  }
  function review(list) {
    const done=button('Close',()=>lightbox.close());
    const rack=document.createElement('div');
    rack.className='rack';
    for (const shot of list) {
      const figure=document.createElement('figure'),caption=document.createElement('figcaption');
      caption.append('Screen '+shot.id,button('Save PNG',()=>save(shot)));
      figure.append(snapshot(shot),caption);
      rack.append(figure);
    }
    lightbox.replaceChildren(rack,done);
    lightbox.showModal();
  }
  function update() {
    $('empty').disabled=!shots.length;
    $('pin').disabled=shots.length>=8;
    $('hint').hidden=shots.length!==0;
    $('count').textContent=shots.length+' / 8';
    $('compare').disabled=shots.length<2;
    $('photos').replaceChildren();
    for (const shot of shots) {
      const card=document.createElement('article');
      const zoom=button('',()=>review([shot]),'Review screen '+shot.id);
      zoom.append(snapshot(shot));zoom.className='thumb';
      const compare=button('Screen '+shot.id,()=>{
        if (!selected.delete(shot)) {
          if (selected.size===2) selected.delete([...selected][0]);
          selected.add(shot);
        }
        update();
      },'Choose screen '+shot.id+' for comparison');
      compare.setAttribute('aria-pressed',String(selected.has(shot)));
      card.append(zoom,compare,button('↓',()=>save(shot),'Save screen '+shot.id+' as PNG'),
        button('×',()=>remove(shot),'Remove screen '+shot.id));
      $('photos').append(card);
    }
  }
  function remove(shot) {
    selected.delete(shot);shots=shots.filter(s=>s!==shot);
    URL.revokeObjectURL(shot.url);
    update();
  }
  $('pin').onclick=()=>send({type:'pin'});
  $('empty').onclick=()=>{
    const p=document.createElement('p');
    p.textContent='Remove all screens from Studio? Saved PNG files stay on your device.';
    lightbox.replaceChildren(p,button('Cancel',()=>lightbox.close()),button('Remove all',()=>{
      [...shots].forEach(remove);lightbox.close();
    }));
    lightbox.showModal();
  };
  $('compare').onclick=()=>review([...new Set([...selected,...shots])].slice(0,2).reverse());
  function capture(image) {
    if (shots.length>=8) return feedback('Remove a screen before pinning another.');
    const shot={id:++number,url:URL.createObjectURL(image)};
    shots.unshift(shot);selected=new Set(shots.slice(0,2));
    update();
    $('photos').scrollTo(0,0);
  }
  return {capture,get open(){return lightbox.open;}};
}
