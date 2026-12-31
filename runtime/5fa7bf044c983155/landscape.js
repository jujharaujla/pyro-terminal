// A small deterministic landscape for the desktop. Draw once per size or
// theme change, at a low native resolution. There is no idle animation.
const palettes={
  ember:['#182048','#524486','#c46793','#ff936b','#ffd583','#fff2ac','#ffe39c','#ff916b','#d46678','#894d7b','#523667','#302853','#191d40','#10162f','#090f23'],
  marine:['#0f1c48','#164b80','#3777a1','#66babe','#b6e0bf','#fcf6cc','#c0fff0','#7cd1cf','#3b839b','#256485','#1a406b','#13335a','#0a233e','#061c32','#051324'],
  night:['#060f26','#162456','#30336b','#725297','#d78098','#fdf8d7','#afa8e9','#8374bd','#73589a','#473e76','#292f63','#171e4a','#101537','#0c1026','#070b1d'],
};

export function paint(canvas,theme='ember',width=innerWidth,height=innerHeight) {
  const scale=Math.max(1,Math.min(width/450,height/296));
  const w=canvas.width=Math.min(1320,Math.ceil(width/scale));
  const h=canvas.height=Math.min(910,Math.ceil(height/scale));
  const c=canvas.getContext('2d',{alpha:false});
  c.imageSmoothingEnabled=false;
  const p=palettes[theme]??palettes.ember;
  const light=theme==='marine'?'#abf4ef':'#ffbd73';
  let seed=17421;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const round=Math.round;
  const rect=(x,y,a,b,color)=>{
    c.fillStyle=color;c.fillRect(round(x),round(y),Math.max(1,round(a)),Math.max(1,round(b)));
  };
  const mist=(top,bottom,colors)=>{
    const g=c.createLinearGradient(0,top,0,bottom);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),p[v]));
    rect(0,top,w,bottom-top,g);
  };
  const sun=round(w*(w>h?.763:.641)),sky=round(h*.61),cy=round(h*.438);
  const r=round(Math.min(h*.098,w*.093));
  mist(0,sky,[0,1,2,3,4]);
  // Fine stars and a handful of bright four-point glints.
  for(let i=0;i<w*h/650;i++) {
    const x=rnd()*w,y=rnd()**1.35*h*.36;
    c.globalAlpha=.3+rnd()*.68;
    rect(x,y,1,1,p[5]);
    if (rnd()>.947) {
      c.globalAlpha*=.55;
      rect(x-1,y,3,1,p[5]);rect(x,y-2,1,5,p[5]);
    }
  }
  c.globalAlpha=1;
  const disc=(x,y,r,color)=>{
    for(let j=-r;j<=r;j++) {
      const dx=round(Math.sqrt(r*r-j*j));
      rect(x-dx,y+j,2*dx+1,1,color);
    }
  };
  c.globalAlpha=.057;
  for(let i=0;i<4;i++)disc(sun,cy,round(r*(1.21+i*.38)),p[5]);
  c.globalAlpha=1;
  disc(sun,cy,r,p[5]);
  if (theme==='night') {
    c.globalAlpha=.13;
    for(let i=0;i<10;i++)disc(sun+r*(rnd()-.5),cy+r*(rnd()-.7),1+round(rnd()*r*.22),p[2]);
    c.globalAlpha=1;
  }
  // Layered clouds with warm lower edges and broken trailing streaks.
  function cloud(x,y,b,q) {
    const size=Math.floor(b);
    let f=0;
    for(let j=0;j<size;j+=2) {
      const t=j/size;
      f=f*.89+(rnd()-.48)*.22;
      const rise=(.52*Math.sin(Math.PI*t)**2+.35*Math.sin(Math.PI*t*3)**2+f)*Math.sin(Math.PI*t);
      const d=round(rise*q);
      if (d<1) continue;
      rect(x+j,y-d,2,d,p[y<cy*.63?1:2]);
      rect(x+j,y-d*.38,2,d*.38,p[y<cy*.63?2:3]);
      rect(x+j,y-1,2,1,p[7]);
    }
    for(let i=0;i<7;i++) rect(x+size*(rnd()*1.35-.25),y+1+rnd()*5,rnd()*size*.44,1,p[y<cy*.63?2:4]);
  }
  c.globalAlpha=.6;
  cloud(-.05*w,.265*h,.46*w,.088*h);cloud(.33*w,.17*h,.31*w,.04*h);
  cloud(.81*w,.255*h,.29*w,.062*h);cloud(.50*w,.354*h,.21*w,.033*h);
  c.globalAlpha=.82;
  cloud(.82*w,.416*h,.26*w,.035*h);
  for(let i=0;i<52;i++)rect(rnd()*w,cy+r*(rnd()*1.35-.03),rnd()*w*.15,1,p[3+Math.floor(rnd()*2)]);
  c.globalAlpha=1;
  for(let i=0;i<6;i++) {
    const x=sun-r*(1.24+i*.43),y=cy-r*(1.03+.3*Math.sin(i*.85)+.1*rnd());
    const a=i%3===0?3:2;
    rect(x-1,y,2,1,p[11]);rect(x-a,y-1,a-1,1,p[11]);rect(x+1,y-1,a-1,1,p[11]);
  }
  // Midpoint displacement, seeded separately for each outline.
  function ridge(stops,rough) {
    const line=Array(w+1);
    function fill(a,b) {
      if (b-a<2) return;
      const j=(a+b)>>1;
      line[j]=(line[a]+line[b])/2+(rnd()-.51)*rough*(b-a)**.76;
      fill(a,j);fill(j,b);
    }
    let prev=0;
    for(const [u,v] of stops) {
      const x=round(w*u);
      line[x]=v*h;fill(prev,x);prev=x;
    }
    return line.map(round);
  }
  function pine(x,y,size,col,side) {
    const n=round(size);
    if (n<2) return;
    rect(x,y-n,Math.max(1,n/40),n,col);
    const gap=Math.max(1,round(n/12));
    for(let j=0;j<9;j++) {
      const d=round(n*(.13+.084*j)),spread=round((j+1)*n/61);
      for(let i=1;i<=spread;i++) {
        const s=y-n+d+Math.floor(i*.69);
        const b=gap*(.9+rnd()*.5)*(1-i/(spread+2));
        if (rnd()>.075) rect(x-i,s-b,i,b+1,col);
        if (rnd()>.065) rect(x+1,s-b*.82,i,b+1,col);
        if (side&&i===spread) rect(x-i,s-b,1,1,side);
      }
    }
  }
  const far=ridge([[0,.45],[.15,.37],[.27,.49],[.46,.4],[.58,.49],[.65,.43],[.75,.53],[.88,.415],[1,.5]],.37);
  const mid=ridge([[0,.54],[.19,.45],[.35,.565],[.48,.53],[.59,.436],[.73,.57],[.8,.55],[.93,.44],[1,.395]],.35);
  const low=ridge([[0,.44],[.14,.521],[.26,.48],[.43,.567],[.55,.52],[.71,.592],[.84,.569],[1,.493]],.28);
  for(let x=0;x<w;x++) {
    rect(x,far[x],1,sky-far[x]+1,p[8]);
    if(far[x]>far[Math.max(x-1,0)])rect(x,far[x],1,rnd()*6,p[7]);
    rect(x,mid[x],1,sky-mid[x]+1,p[9]);
    if (mid[x]<mid[Math.max(x-3,0)])rect(x,mid[x],1,rnd()*10,p[8]);
    rect(x,low[x],1,sky-low[x]+1,p[10]);
    if (rnd()<.4) pine(x,low[x]+2,rnd()*6+3,p[10]);
  }
  // Reflect the sky and the silhouettes in the lake, then break up the
  // reflections with short horizontal ripples.
  mist(sky,h,[3,2,1,0]);
  for(let y=sky;y<h;y++) {
    const t=(y-sky)/(h-sky);
    const shift=round((rnd()-.5)*t*w*.085);
    c.globalAlpha=.67-t*.4;
    c.drawImage(canvas,0,sky-1-round((y-sky)*.96),w,1,shift,y,w,1);
    c.globalAlpha=.66;
    for(let j=0;j<w/31;j++) {
      const x=rnd()*w;
      rect(x,y,1+rnd()*21,1,p[6+Math.floor(rnd()*5)]);
    }
    c.globalAlpha=1-t*.55;
    for(let j=0;j<4;j++) {
      const x=sun+(rnd()+rnd()-1)*r*(1.3+t*1.4);
      rect(x,y,1+rnd()*r*.62,1,p[4+Math.floor(rnd()*3)]);
    }
    c.globalAlpha=1;
  }
  const bank=(left,end,level,curve,color,trees)=>{
    for(let i=end;i>=0;i--) {
      const x=left?i:w-i,t=1-i/end,y=level+curve*t;
      const n=Math.max(1,round(t*trees*(.4+rnd()*.7)));
      rect(x,y-n*.35,1,n*.37+1,p[color]);
      if(rnd()<.37) pine(x,y,n,p[color]);
      if(rnd()<.4)rect(x,y+rnd()*4,2+rnd()*12,1,p[color]);
      if (i%3===0 && t>.18 && rnd()<.45)rect(x,y-2-rnd()*1.9,1+rnd()*2,1,light);
    }
  };
  bank(true,w*.565,h*.649,h*.084,11,h*.118);
  bank(false,w*.242,h*.664,h*.06,11,h*.13);
  bank(true,w*.39,h*.725,h*.194,12,h*.285);
  const front=ridge([[0,.728],[.22,.88],[.44,.957],[.61,.992],[.71,.915],[.81,.82],[.87,.8],[1,.688]],.18);
  for(let x=0;x<w;x++) {
    rect(x,front[x],1,h,p[13]);
    if (x<w*.28 || x>w*.91) {
      if (rnd()<.15)pine(x,front[x]+4,4+((Math.abs(x/w-.55)-.2)*rnd()*h*.86),p[13],p[11]);
    } else if (rnd()>.35)rect(x,front[x]-rnd()*3,1,6,p[13]);
  }
  // Ranger cabin on the right bank.
  const x=round(w*.857),y=front[x]-1,u=Math.max(1,round(h/266));
  const box=(a,b,d,e,col)=>rect(x+a*u,y+b*u,d*u,e*u,col);
  box(-12,-11,23,17,p[13]);box(-11,-10,11,10,p[11]);box(4,-21,3,8,p[12]);
  for(let i=0;i<11;i++) {
    box(-14+i,-10-i,27-i*1.14,1,p[12]);
    box(-13+i,-11-i,11,1,p[10]);
    box(-14+i,-11-i,2,1,p[8]);
  }
  box(-13,-9,24,2,p[14]);
  for(const a of [-9,-5,3,6]) {
    box(a,-7,2,4,p[7]);box(a,-6,2,2,p[5]);
    c.globalAlpha=.15;box(a-1,-8,4,7,light);c.globalAlpha=1;
  }
  box(-1,-7,3,7,p[14]);box(0,-5,1,2,p[4]);
  for(let i=0;i<12;i++) {
    c.globalAlpha=.34-i*.025;
    box(4-i*.65+Math.sin(i*.66)*1.75,-23-i*1.7,2+i*.29,2.5,p[5]);
  }
  c.globalAlpha=1;
  for(const xx of [.043,.09,.176,.805,.932,.978]) {
    const j=round(xx*w);
    pine(j,front[j]+3,(xx>.8&&xx<.9?.133:.17+rnd()*.26)*h,p[14],p[11]);
  }
  const bottom=ridge([[0,.82],[.22,.965],[.45,1.05],[.67,1.03],[.88,.9],[1,.81]],.25);
  for(let i=0;i<w;i++)if(bottom[i]<h) {
    rect(i,bottom[i],1,h,p[14]);
    if (rnd()>.35)rect(i,bottom[i]-rnd()*4,1,5,p[14]);
    if (rnd()>.89)rect(i,bottom[i]-rnd()*11,1,1,p[4]);
  }
}
