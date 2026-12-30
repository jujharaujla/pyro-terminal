import {glyph} from './icons.js';
export const examples=[
  ['Adding fractions','1/2+1/3','Auto mode displays 5/6. Press Ctrl + Enter to see the decimal.'],
  ['Projectile height','-4.9x^2+14x+2','Graph this quadratic. The horizontal axis shows time in seconds. Height is in metres.'],
  ['Find a root','nSolve(3x-7=5x-1,x)','Solve for x. Substitute the solution into both sides to check it.'],
  ['A finite series','sumSeq(k^2,k,1,10)','Add the first ten positive squares. Try a different upper limit.'],
  ['Combinations','nCr(8,3)','How many groups of three can you pick from eight students?'],
];
export function programs({make,example,game}) {
  const host=make('programs','Programs',`<div class="window-body programs">
    <h2>Programs &amp; examples</h2><h3>Play on the calculator</h3>
    <div class="game-cards">
      <button data-game="1"><span class="beam-pic">╱ <i>✦</i></span><b>Beam Grove</b><small>Turn mirrors to light the star.</small></button>
      <button data-game="2"><span class="hop-pic">4 <i>+</i> 5</span><b>Number Hop</b><small>Choose a path to the target sum.</small></button>
    </div>
    <p>Eight levels each. Use the arrow keys and Enter, or tap the board. R retries a level. Esc returns to your work.</p>
    <h3>Try an expression</h3>
    <div id="samples"></div>
    <h3>Have a handheld with Ndless?</h3>
    <p>The two games above are also available as experimental .tns programs for compatible colour handhelds. The download includes C source, build instructions and credits. Hardware support is unverified. Save your work first.</p>
    <a class="download-games" href="./pyro-samples.zip" download>Download games &amp; source ↓</a>
    <p>No installation is needed to play in Pyro.</p></div>`,544,532,.62,.6);
  for (const b of host.querySelectorAll('[data-game]')) b.onclick=()=>game(Number(b.dataset.game));
  for(const [title,expr,desc] of examples) {
    const b=document.createElement('button');
    b.innerHTML=glyph('document')+'<span><b></b><code></code><small></small></span><i>›</i>';
    for(const [tag,msg] of [['b',title],['code',expr],['small',desc]])b.querySelector(tag).textContent=msg;
    b.onclick=()=>example(expr,expr.includes('4.9'));
    host.querySelector('#samples').append(b);
  }
  return {open(){host.querySelector('.window-body').scrollTop=0;}};
}
