
const root = document.getElementById("gameArea");
const game = document.body.dataset.game;
const el = (tag, cls, html) => { const n=document.createElement(tag); if(cls)n.className=cls; if(html!==undefined)n.innerHTML=html; return n; };
const button=(label,fn,cls="btn")=>{const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;};
const feedback=(text)=>{let n=document.getElementById("feedback");if(!n){n=el("div","feedback");n.id="feedback";root.append(n);}n.textContent=text;};
if(game==="madlib"){
 const fields=[["adjective","An adjective"],["place","A place"],["animal","An animal"],["verb","A verb ending in -ing"],["number","A number"],["fossil","A fossil you learned today"]];
 const form=el("div","field-grid");
 fields.forEach(([id,label])=>{const wrap=el("div","field");const l=el("label","",label);l.htmlFor=id;const input=el("input");input.id=id;input.placeholder=label;input.required=true;wrap.append(l,input);form.append(wrap);});
 root.append(form);
 const story=el("div","story","Your story will appear here when you fill in the blanks.");
 const make=button("Create my story",()=>{const v={};let missing=false;fields.forEach(([id])=>{v[id]=document.getElementById(id).value.trim();if(!v[id])missing=true;});if(missing){feedback("Fill in each blank to build your story.");return;}story.innerHTML=`During an expedition to <b>${safe(v.place)}</b>, a team of explorers discovered a <b>${safe(v.adjective)}</b> fossil. Nearby, a mysterious <b>${safe(v.animal)}</b> seemed to be <b>${safe(v.verb)}</b> through the ancient sea. The team counted <b>${safe(v.number)}</b> clues before identifying it as a <b>${safe(v.fossil)}</b>. Their discovery helped everyone expand their world!`;feedback("Your story is ready! Try different words to make a brand-new version.");});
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
 const items=[
 {id:"cincy",name:"Cincinnati's city fossil",art:"cincy-fossil.jpg",desc:"Picture of Cincy city fossil on display"},
 {id:"dinner",name:"What's for Dinner? slab case",art:"whats-for-dinner.jpg",desc:"Slab with a worm burrowing where a trilobite's mouth would be"},
 {id:"donuts",name:"Ordovician donuts",art:"ordovician-donuts.jpg",desc:"Fossil of a bryozoan forming a ring"},
 {id:"extinction",name:"Silurian-Devonian case",art:"sd-case.jpg",desc:"Multiple fossils all displayed in the same case"}
 ];
 let order=[...items];const correct=items.map(x=>x.id);
 order.sort(() => Math.random() - 0.5)
 console.log(order)
 function render(){root.innerHTML="";root.append(el("p","small","Use the arrows to rearrange the image cards. Put the story in order from beginning to end."));
 const grid=el("div","sequence");order.forEach((item,i)=>{const card=el("div","sequence-card");const img=el("img","art");img.src=item.art;img.alt=item.desc;img.style="width:100%;height:105px;object-fit:contain";card.append(img,el("strong","",item.name),el("p","small",item.desc));const controls=el("div");controls.append(button("←",()=>move(i,-1),"secondary"),button("→",()=>move(i,1),"secondary"));card.append(controls);grid.append(card);});root.append(grid,button("Check my code",()=>{if(order.every((x,i)=>x.id===correct[i]))feedback("Code cracked! You put the fossils in the correct order.");else feedback("Not quite. Think about which stop you encountered first (you can go back through the exhibit if you need a reminder!)");}),button("Reset order",()=>{order=[...items];order.sort(() => Math.random() - 0.5);render();},"btn secondary"));}
 function move(i,d){const j=i+d;if(j<0||j>=order.length)return;[order[i],order[j]]=[order[j],order[i]];render();}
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
