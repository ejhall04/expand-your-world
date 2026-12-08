
const root = document.getElementById("gameArea");
const game = document.body.dataset.game;
const el = (tag, cls, html) => { const n=document.createElement(tag); if(cls)n.className=cls; if(html!==undefined)n.innerHTML=html; return n; };
const button=(label,fn,cls="btn")=>{const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;};
const feedback=(text)=>{let n=document.getElementById("feedback");if(!n){n=el("div","feedback");n.id="feedback";root.append(n);}n.textContent=text;};
if(game==="madlib"){
 const fields=[["color","A color"],["pluralnoun","A plural noun"],["verb","A verb"],["adjective","An adjective"],["noun","A noun"],["adjective2","Another adjective "], ["verb2", "A verb ending in 'ing'"], ["noun2", "Another noun"]];
 const form=el("div","field-grid");
 fields.forEach(([id,label])=>{const wrap=el("div","field");const l=el("label","",label);l.htmlFor=id;const input=el("input");input.id=id;input.placeholder=label;input.required=true;wrap.append(l,input);form.append(wrap);});
 root.append(form);
 const story=el("div","story","Your story will appear here when you fill in the blanks.");
 const make=button("Create my story",()=>{const v={};let missing=false;fields.forEach(([id])=>{v[id]=document.getElementById(id).value.trim();if(!v[id])missing=true;});if(missing){feedback("Fill in each blank to build your story.");return;}story.innerHTML=`Imagine traveling back approximately 450 million years to a time when the place we now call Cincinnati was covered by a tropical sea! As you look beneath the waves, you discover a <b>${safe(v.color)}</b> world filled with ancient marine life. You spot a <b>${safe(v.pluralnoun)}</b> moving across the seafloor and realize that this ocean holds more stories than you could ever imagine. What an incredible place to explore! As you continue your journey, you encounter a trilobite. These ancient creatures had hard outer skeletons that protected their bodies, but as they grew, their skeletons couldn't grow with them. To get bigger, trilobites had to shed their old skeletons and form new ones. You watch as one prepares to <b>${safe(v.verb)}</b> out of its old shell. Its new skeleton is still soft, making this an especially <b>${safe(v.adjective)}</b> time in its life. Even something as simple as growing could be a challenge in the ancient ocean! Further along, you discover something that looks like a <b>${safe(v.noun)}</b> resting on the seafloor. It's an Ordovician donut, a fossil left behind by an ancient bryozoan. Scientists still haven't figured out exactly how these organisms grew into their unusual shapes. You imagine what their secret might have been and write down your <b>${safe(v.adjective2)}</b> theory. Maybe future discoveries will help solve this ancient mystery! But the story of the ancient ocean doesn't end there. Eventually, a major extinction brings the Ordovician period to a close, changing life in the oceans. Many organisms disappear, but life doesn't stop. In the periods that follow, surviving organisms diversify, new forms of life develop, and ocean ecosystems change once again. As you explore this new world, you notice a <b>${safe(v.verb2)}</b> variety of life. It's a reminder that even after major changes, life can find new ways to continue, adapt, and grow. Your journey through AWHIPS has shown you that every fossil is part of a much bigger story. From Cincinnati's ancient tropical sea to the organisms that grew, changed, and survived through time, there is always something more to discover. You return to the present with a <b>${safe(v.noun2)}</b> full of memories and a new appreciation for the history hidden beneath your feet. And who knows? Maybe the next great discovery is waiting for you!`;feedback("Your story is ready! Try different words to make a brand-new version.");});
 root.append(make,story);
}
function safe(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
if(game==="clicker"){
 let clicks=0,time=15,active=false,timer=null;
 const stats=el("p","stat","Discoveries: 0 · Time: 15s");
 const fossil=el("div","fossil","Fossil level: Tiny trace");
 const target=button("🦴 Tap to discover!",()=>{if(!active)return;clicks++;stats.textContent=`Discoveries: ${clicks} · Time: ${time}s`;fossil.textContent=`Fossil level: ${clicks>=30?"Complex trilobite":clicks>=20?"Detailed shell fossil":clicks>=10?"Trilobite imprint":"Tiny trace"}`;});
 target.className="click-target";
 const start=button("Start 15-second challenge",()=>{clicks=0;time=15;active=true;target.disabled=false;start.disabled=true;stats.textContent=`Discoveries: 0 · Time: 15s`;fossil.textContent="Fossil level: Tiny trace";timer=setInterval(()=>{time--;stats.textContent=`Discoveries: ${clicks} · Time: ${time}s`;if(time<=0){clearInterval(timer);active=false;target.disabled=true;start.disabled=false;start.textContent="Try again";fossil.textContent=`Time! You uncovered ${clicks} discoveries: ${clicks>=30?"a richly detailed fossil specimen":clicks>=20?"a detailed shell fossil":clicks>=10?"a trilobite imprint":"a tiny fossil trace"}.`;feedback("Challenge complete. Try again and see if you can uncover a more complex fossil.");}},1000);});
 target.disabled=true;root.append(stats,start,target,fossil);
}
if(game==="fact-fiction"){
 const questions=[
 ["Trilobites grew by shedding their outer skeletons, a process called molting.",true,"Fact! Trilobites molted as they grew, leaving behind old exoskeletons."],
 ["Every hole found in an ancient fossil was definitely made by a predator.",false,"Fiction! Some fossil holes have uncertain origins; scientists may not know exactly what caused them."],
 ["The Cincinnati region was once covered by an ancient sea.",true,"Fact! The Cincinnati city fossil story reaches back to an ancient sea."],
 ["A fossil can preserve evidence of an organism even when the original soft body is gone.",true,"Fact! Fossils can preserve hard parts, impressions, and other traces of past life."],
 ["The Earth's ecosystems always recover from major changes instantly.",false,"Fiction! Recovery after major environmental changes can take millions of years."]
 ];
 let index=0,score=0;
 function render(){root.innerHTML="";if(index>=questions.length){root.append(el("h2","",`Quiz complete: ${score} / ${questions.length}`),el("p","",score===questions.length?"Excellent detective work!":"Nice investigating! Explore the explanations and try again to improve your score."),button("Play again",()=>{index=0;score=0;render();}));return;}
 const [q,answer,explain]=questions[index];root.append(el("p","stat",`Question ${index+1} of ${questions.length} · Score ${score}`),el("h2","",q));
 const row=el("div","choice-row");row.append(button("Fact",()=>respond(true,answer,explain),"btn"),button("Fiction",()=>respond(false,answer,explain),"btn secondary"));root.append(row);}
 function respond(choice,answer,explain){const correct=choice===answer;if(correct)score++;root.append(el("div","feedback",(correct?"Correct! ":"Not quite. ")+explain),button(index===questions.length-1?"See results":"Next question",()=>{index++;render();}));root.querySelectorAll(".choice-row button").forEach(b=>b.disabled=true);}
 render();
}
if(game==="would-you-rather"){
 const rounds=[
 ["Explore a reef in an ancient sea","Follow a trail of fossil footprints across a prehistoric shoreline","Which adventure would you choose?"],
 ["Discover a perfectly preserved trilobite","Find a mysterious fossil with a puzzle scientists have not solved","Which discovery sounds more exciting?"],
 ["Travel back millions of years to watch an ancient sea change","Visit the future to see how today's discoveries are understood","Where would you go?"],
 ["Be a paleontologist uncovering a fossil","Be a museum curator sharing its story with visitors","Which role fits your curiosity?"]
 ];let i=0,chosen=[];
 function render(){root.innerHTML="";if(i===rounds.length){root.append(el("h2","","Your choices"),el("p","","You chose: "+chosen.join(" · ")),el("p","small","There are no right answers—your choices show what kind of explorer you might be."),button("Play again",()=>{i=0;chosen=[];render();}));return;}
 const [a,b,p]=rounds[i];root.append(el("p","stat",`Round ${i+1} of ${rounds.length}`),el("h2","",p));const row=el("div","choice-row");
 [a,b].forEach(option=>{const c=button(option,()=>{chosen.push(option);i++;render();},"choice");row.append(c);});root.append(row);}
 render();
}
if(game==="break-the-code"){
 // The four exhibit stops below define the correct walking order.
 // Additional bank fossils are distractors and are not part of the answer.
 const solution=[
  {id:"cincy",name:"Cincinnati's city fossil",art:"CMC_CincyCityFossilText.jpg",desc:"Cincinnati's city fossil"},
  {id:"outgrow",name:"Outgrowing a Skeleton",art:"CMC_OutgrowingASkeletonText.jpg",desc:"A slab showing a trilobite shedding its skeleton or molting"},
  {id:"donuts",name:"Ordovician donuts",art:"CMC_OrdovicianDonutsText.jpg",desc:"A ring-shaped bryozoan fossil"},
  {id:"extinction",name:"Silurian–Devonian case",art:"CMC_SDCaseText.jpg",desc:"Fossils displayed together in the Silurian–Devonian case"}
 ];
 const sortedBank=[
  ...solution,
  {id:"dinner",name:"What's for Dinner?",art:"CMC_WhatsForDinnerText.jpg",desc:"A slab showing a worm burrowing right where a trilobites mouth is"},
  {id:"excavation lab",name:"Excavation Lab",art:"CMC_ExcavationLabText.jpg",desc:"A window showing real paleontology projects in progress"},
  {id:"tablet",name:"Fossil information tablet",art:"CMC_InfoTabletText.jpg",desc:"A digital tablet with different videos to choose from"},
  {id:"seafloor",name:"Seafloor map",art:"CMC_SeafloorMapText.jpg",desc:"A large floor graphic with colored zones showing where each slab case fits in"}
 ];
 const bank= sortedBank.sort(() => Math.random() - 0.5)

 const ROWS=6, answer=solution.map(x=>x.id);
 let current=[],guesses=[],finished=false;
 const bankWrap=el("section","fossil-bank");
 const board=el("div","fossil-wordle-board");
 const status=el("p","small","Choose four fossils from the bank to fill your first row.");
 const bankTitle=el("h2","","Fossil bank");
 const boardTitle=el("h2","","Your guesses");
 const controls=el("div","actions");
 const submit=button("Check row",submitGuess);
 const undo=button("Remove last fossil",()=>{if(!finished){current.pop();render();}},"btn secondary");
 const restart=button("Play again",resetGame,"btn secondary");
 function tile(item,extraClass=""){
  const b=button("",()=>choose(item.id),"fossil-bank-item "+extraClass);
  b.setAttribute("aria-label",item.name);
  const art=item.art?`<img src="${item.art}" alt="">`:`<span class="fossil-symbol" aria-hidden="true">${item.symbol}</span>`;
  b.innerHTML=`${art}<span class="fossil-name">${item.name}</span>`;
  b.disabled=finished||current.includes(item.id);
  if(current.includes(item.id))b.classList.add("is-used");
  return b;
 }
 function render(){
  board.innerHTML="";
  for(let r=0;r<ROWS;r++){
   const row=el("div","fossil-guess-row");
   row.setAttribute("aria-label",`Guess ${r+1}`);
   const guess=guesses[r];
   for(let c=0;c<4;c++){
    const cell=el("div","fossil-guess-cell");
    if(guess){
     const item=bank.find(x=>x.id===guess.ids[c]);
     cell.classList.add(guess.colors[c]);
     cell.innerHTML=`${item.art?`<img src="${item.art}" alt="">`:`<span class="fossil-symbol">${item.symbol}</span>`}<span>${item.name}</span>`;
    }else if(r===guesses.length){
     const id=current[c],item=bank.find(x=>x.id===id);
     cell.classList.add("is-current");
     if(item)cell.innerHTML=`${item.art?`<img src="${item.art}" alt="">`:`<span class="fossil-symbol">${item.symbol}</span>`}<span>${item.name}</span>`;
     else cell.innerHTML=`<span class="empty-slot">${c+1}</span>`;
    }else{
     cell.classList.add("is-empty");
     cell.innerHTML=`<span class="empty-slot">·</span>`;
    }
    row.append(cell);
   }
   const rowLabel=el("span","guess-number",`${r+1}`);
   row.prepend(rowLabel);
   board.append(row);
  }
  bankWrap.innerHTML="";
  bank.forEach(item=>bankWrap.append(tile(item)));
  submit.disabled=finished||current.length!==4||guesses.length>=ROWS;
  undo.disabled=finished||current.length===0||guesses.length>=ROWS;
  controls.innerHTML="";
  controls.append(submit,undo);
  if(finished||guesses.length===ROWS)controls.append(restart);
 }
 function choose(id){
  if(finished||guesses.length>=ROWS||current.length>=4||current.includes(id))return;
  current.push(id);
  status.textContent=`${current.length} of 4 fossils selected for guess ${guesses.length+1}.`;
  render();
 }
 function scoreGuess(ids){
  const colors=Array(4).fill("wrong");
  const remaining={};
  // First award exact-position matches.
  ids.forEach((id,i)=>{if(id===answer[i])colors[i]="correct";else remaining[answer[i]]=(remaining[answer[i]]||0)+1;});
  // Then award present-but-misplaced fossils, without double-counting.
  ids.forEach((id,i)=>{if(colors[i]==="correct")return;if(remaining[id]>0){colors[i]="present";remaining[id]--;}});
  return colors;
 }
 function submitGuess(){
  if(current.length!==4||finished)return;
  const colors=scoreGuess(current);
  guesses.push({ids:[...current],colors});
  const won=colors.every(c=>c==="correct");
  current=[];
  if(won){
   finished=true;
   status.textContent=`You found the walking order in ${guesses.length} ${guesses.length===1?"guess":"guesses"}!`;
   feedback("Code cracked! Every fossil is in the correct position.");
  }else if(guesses.length===ROWS){
   finished=true;
   status.textContent="You used all six guesses. The correct walking order is shown below.";
   feedback("The correct order is revealed in the final row.");
  }else{
   const greens=colors.filter(c=>c==="correct").length;
   const yellows=colors.filter(c=>c==="present").length;
   status.textContent=`Guess ${guesses.length} checked: ${greens} in the right place, ${yellows} in the wrong place. You have ${ROWS-guesses.length} ${ROWS-guesses.length===1?"guess":"guesses"} left.`;
  }
  render();
  if(finished){
   const reveal=el("div","fossil-answer-reveal");
   reveal.innerHTML="<strong>Correct fossil order</strong>";
   solution.forEach((item,i)=>{
    const line=el("div","answer-item");
    line.innerHTML=`<span>${i+1}.</span>${item.art?`<img src="${item.art}" alt="">`:`<span class="fossil-symbol">${item.symbol}</span>`}<span>${item.name}</span>`;
    reveal.append(line);
   });
   root.append(reveal);
  }
 }
 function resetGame(){
  current=[];guesses=[];finished=false;
  status.textContent="Choose four fossils from the bank to fill your first row.";
  root.querySelectorAll(".feedback,.fossil-answer-reveal").forEach(n=>n.remove());
  render();
 }
 root.append(el("p","small","Select four fossils in the order you think you encountered them. After each guess, green means the fossil is in the correct spot, yellow means it belongs in the sequence but is in a different spot, and red means it is not one of the four exhibit stops. You have six rows to solve the sequence."),boardTitle,board,status,bankTitle,bankWrap,controls);
 render();
}
if(game==="word-search"){
 const rows=10,cols=10;const grid=Array.from({length:rows},()=>Array.from({length:cols},()=>""));
 const place=(word,r,c,dr,dc)=>[...word].forEach((ch,i)=>grid[r+dr*i][c+dc*i]=ch);
 place("EXPAND",1,1,0,1);place("YOUR",3,8,1,0);place("WORLD",5,1,1,1);
 const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(!grid[r][c])grid[r][c]=letters[Math.floor(Math.random()*letters.length)];
 const words=["EXPAND","YOUR","WORLD"],found=new Set(),selected=[],foundCells=new Set();
 const list=el("div","word-list");words.forEach(w=>{const s=el("span","",w);s.id="word-"+w;list.append(s);});
 const board=el("div","word-grid");
 function render(){board.innerHTML="";grid.forEach((row,r)=>row.forEach((ch,c)=>{const b=button(ch,()=>select(r,c),"letter");b.dataset.r=r;b.dataset.c=c;if(selected.some(p=>p.r===r&&p.c===c))b.classList.add("selected");if(foundCells.has(`${r},${c}`))b.classList.add("found");board.append(b);}));}
 function select(r,c){const last=selected[selected.length-1];if(!last){selected.push({r,c});}else{const dr=r-last.r,dc=c-last.c;const first=selected[0];const lineR=selected.length>1?selected[1].r-first.r:dr;const lineC=selected.length>1?selected[1].c-first.c:dc;const straight=selected.length<2||(Math.sign(dr)===Math.sign(lineR)&&Math.sign(dc)===Math.sign(lineC)&&Math.abs(dr)<=1&&Math.abs(dc)<=1);if(straight&&Math.abs(dr)<=1&&Math.abs(dc)<=1&&!(dr===0&&dc===0))selected.push({r,c});else selected.splice(0,selected.length,{r,c});}
 const text=selected.map(p=>grid[p.r][p.c]).join("");if(words.includes(text)){found.add(text);document.getElementById("word-"+text).classList.add("found");selected.forEach(p=>foundCells.add(`${p.r},${p.c}`));selected.length=0;if(found.size===3)feedback("You found every word—EXPAND YOUR WORLD!");}render();}
 root.append(list,board,el("p","small","Tap the first letter, then continue in a straight line. If you change direction, start a new selection."),button("Clear selection",()=>{selected.length=0;render();},"btn secondary"));
 render();
}
