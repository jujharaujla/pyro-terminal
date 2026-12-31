// These are editable prompts. Selecting one only fills a draft. Firebird
// independently checks both the exact expression and the destination.
export const examples=[
  ['Adding fractions','1/2+1/3','Auto mode displays 5/6. Press Ctrl + Enter for a decimal.','Numbers'],
  ['Projectile height','-4.9x^2+14x+2','The ball starts 2 m up. Use Analyze Graph → Maximum to find its greatest height and the time in seconds.','Graphs',true],
  ['Find a root','nSolve(3x-7=5x-1,x)','Solve for x. Substitute the result into both sides to check it.','Algebra'],
  ['A finite series','sumSeq(k^2,k,1,10)','Add the first ten positive squares. What changes if you start at 2?','Numbers'],
  ['Combinations','nCr(8,3)','How many groups of three can you pick from eight students?','Probability'],
  ['Simultaneous equations','linSolve({2x+y=1,x-y=0},{x,y})','The second equation says x and y are equal. Predict their values before solving.','Algebra'],
  ['Inverse of a matrix','inverse([[1,2][3,4]])','Multiply the answer by the original matrix. Which entries are zero?','Matrices'],
  ['Five coin tosses','binomPdf(5,0.5,2)','Find the probability of exactly two heads. Change 2 to 3 and explain the result.','Probability'],
  ['The mean of four scores','mean({12,14,17,21})','Change 21 to 25. By how much does this raise the mean?','Statistics'],
  ['Harmonic numbers','sum(seq(1/n,n,1,3))','Add the first three reciprocals. Increase the last index by one and compare.','Numbers'],
  ['Loan payments','tvmPmt(60,6,12000,0,12,12)','Find the monthly payment on a five-year loan of 12,000 at 6% per year. A negative payment is money going out.','Finance'],
  ['Complex roots','cPolyRoots(x^2+1,x)','Find both roots. Square each value to see why it solves the equation.','Algebra'],
  ['Degrees in radian mode','sin(dms(30,0,0))','Enter 30 degrees explicitly. Try 30 minutes by moving the 30 to the middle field.','Trigonometry'],
  ['A piecewise function','piecewise(-x,x<0,x^2,x>=0)','Use Ctrl + T to compare values at −3 and 3. What happens where the two curves meet?','Graphs',true],
].map(([title,text,description,topic,graph=false],i)=>({number:i+1,title,text,description,topic,graph}));

export function matches(item,term) {
  const words=term.trim().toLowerCase().split(/\s+/);
  const contents=[item.title,item.text,item.description,item.topic].join(' ').toLowerCase();
  return words.every(w=>/^#?\d+$/.test(w)?item.number===Number(w.replace('#','')):contents.includes(w));
}
export function programs({make,example,game}) {
  const host=make('programs','Programs',`<div class="window-body programs">
    <h2>Programs &amp; examples</h2><h3>Play on the calculator</h3>
    <div class="game-cards">
      <button data-game="1"><span class="beam-pic">╱ <i>✦</i></span><b>Beam Grove</b><small>Turn mirrors to light the star.</small></button>
      <button data-game="2"><span class="hop-pic">4 <i>+</i> 5</span><b>Number Hop</b><small>Choose a path to the target sum.</small></button>
    </div>
    <p>Eight levels each. Use the arrow keys and Enter, or tap the board. R retries a level. Esc returns to your work.</p>
    <div class="lesson-head"><h3>Try an expression</h3><a href="#downloads" class="pack-link">Handheld games ↓</a></div>
    <p>Choose a prompt, edit it on the calculator and press Enter. You can also type <code>example 1</code> in Terminal.</p>
    <div class="lesson-filter">
      <input type="search" placeholder="Search by topic, formula or number" maxlength="80" aria-label="Find an example" autocomplete="off" spellcheck="false">
      <span role="status"></span>
    </div>
    <div id="samples"></div><p class="no-example" hidden>Try “graph”, “algebra” or a number.</p>
    <h3 id="downloads">Have a handheld with Ndless?</h3>
    <p>The two games above are also available as experimental .tns programs for compatible colour handhelds. The download includes C source, build instructions and credits. Hardware support is unverified. Save your work first.</p>
    <a class="download-games" href="./pyro-samples.zip" download>Download games &amp; source ↓</a>
    <p>No installation is needed to play in Pyro.</p></div>`,544,532,.62,.6);
  for (const b of host.querySelectorAll('[data-game]')) b.onclick=()=>game(Number(b.dataset.game));
  const search=host.querySelector('[type=search]'),count=host.querySelector('[role=status]');
  const list=host.querySelector('#samples');
  const rows=examples.map(({number,title,text,description,topic,graph})=>{
    const b=document.createElement('button');
    b.innerHTML='<span class="lesson-num"></span><span class="lesson"><span class="lesson-title"><b></b><em></em></span><code></code><small></small></span><i aria-hidden="true">›</i>';
    for(const [tag,msg] of [['.lesson-num',String(number).padStart(2,'0')],['b',title],['em',topic],['code',text],['small',description]]) b.querySelector(tag).textContent=msg;
    b.onclick=()=>example(text,graph);
    list.append(b);
    return b;
  });
  function filter() {
    let n=0;
    rows.forEach((row,i)=>{
      row.hidden=!matches(examples[i],search.value);
      if(!row.hidden)n++;
    });
    count.textContent=n+' of '+examples.length;
    host.querySelector('.no-example').hidden=n>0;
  }
  search.addEventListener('input',filter);
  search.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'||e.key==='ArrowDown'){
      e.preventDefault();
      list.querySelector('button:not([hidden])')?.focus();
    }
    if(e.key==='Escape'){e.preventDefault();search.value='';filter();}
  };
  host.querySelector('.pack-link').onclick=e=>{
    e.preventDefault();
    const link=host.querySelector('.download-games');
    link.focus();link.scrollIntoView({block:'nearest'});
  };
  filter();
  return {open(){host.querySelector('.window-body').scrollTop=0;}};

}
