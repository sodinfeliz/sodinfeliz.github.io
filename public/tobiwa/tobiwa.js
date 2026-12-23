// The page is the game. The o of the name opens into a ring, and the dot of the i has to jump across it.
const $=q=>document.querySelector(q),B=document.body,ZH=document.documentElement.lang!=='en',TAU=Math.PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('canvas'),x=cv.getContext('2d'),line=$('#line span'),root=document.currentScript.src.replace(/[^/]*$/,'');
const say=s=>{if(line.textContent!==s)line.textContent=s},T=(en,zh)=>ZH?zh:en;
const RULE=T('Tap to jump across the rings. Don’t let them touch you.','點哪裡就跳到哪裡，別讓圈碰到你。'); // the page itself keeps the rule without the tap, for whoever cannot tap here

// MARK: where things are. The name is drawn in the page, and U is the radius of its rings.
let W,H,U,R,home,letters,P=null,upright,spot; // spot: where the picture of a run is drawn, the i's dot, or upright the middle of the name, so that no ring is cut
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function lay(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
 const svg=[...document.querySelectorAll('.game svg')].find(s=>s.getBoundingClientRect().width),was=home,at=q=>{const e=svg.querySelector(q),b=e.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2,e}};
 letters=['.o','.a','.b'].map(at);U=svg.getBoundingClientRect().width/svg.viewBox.baseVal.width*100;R=Math.max(6,U*.15);home=at('.dot');
 const n=svg.getBoundingClientRect();upright=W/H<=.9;spot=upright?{x:W/2,y:n.top+n.height/2+U*.25}:home;
 if(!P)P={...home};else if(D(P,was)<2)P={...home};else if(mode==='done'&&run.length)P={...spot};else{P.x=Math.min(W-12,P.x);P.y=Math.min(H-12,P.y)}}

// MARK: the run. 'show': the page plays. 'wait': a ring stands a hair from the dot. 'play': the visitor's run. 'hit', and then 'done' with its picture.
let mode='show',mine=false,rings=[],run=[],trail=null,note=null,next=.7,held=0,hold=0,clock=0,shut=0,pic=0,best=0,seen=false,lean={x:0,y:0};
const set=m=>{mode=m;B.classList.toggle('play',m==='play');B.classList.toggle('hit',m==='hit')};
const STOP=.13; // seconds before the touch, still a Perfect
const speed=()=>U*3.7*(mode==='play'?Math.min(5,.9*1.1**run.length):1);
const left=g=>(D(P,g)-g.r-R)/g.v;
function send(){
 let o;const room=l=>D(l,P)-(l.e?U:0),need=mode==='play'?Math.max(60,U*1.4,speed()*.4+R):Math.max(60,U*1.4),far=letters.filter(l=>room(l)>need); // a ring from near by would give no time, so it comes from far, and if that is not far enough it is slower
 const last=()=>letters.reduce((a,l)=>room(l)>room(a)?l:a);if(mode!=='play'||!run.length)o=far[0]||last();
 else if(run.length>2&&Math.random()<.55){let i=0;do o={x:W*(.07+.86*Math.random()),y:H*(.1+.66*Math.random())};while(room(o)<need&&i++<50);if(room(o)<need)o=last()}
 else o=far[Math.floor(Math.random()*far.length)]||last();
 const wait=mode==='play'?Math.max(.3,.55-.015*run.length):.55;
 rings.push({x:o.x,y:o.y,letter:o.e,r:o.e?U:0,wait,whole:wait,v:Math.min(speed(),(room(o)-R)/Math.max(.24,.46-.012*run.length)),on:true,t:0});if(o.e)o.e.style.opacity=0}
function jump(q){
 let n=0,spare=9;for(const g of rings){if(g.wait>0||!g.on)continue;const a=D(P,g)-g.r,b=D(q,g)-g.r;if(a*b<0){n++;spare=Math.min(spare,Math.max(0,left(g)));g.on=false;g.t=0;g.cut=Math.atan2(q.y-g.y,q.x-g.x)}}
 const way=Math.atan2(q.y-P.y,q.x-P.x);trail={a:P,b:q,t:0};P={x:q.x,y:q.y};lean={x:0,y:0};
 if(n)$('#leap').classList.add('on');
 if(mine){sound.play('blink');if(n){const p=spare<.16;for(let i=0;i<n;i++)run.push({spare,p,way});sound.play(p?'perfect':'cross');if(p)note={x:q.x,y:q.y,t:0}}}
 return n}
/** The page's own hand: out of the i into the o, and home again. */
function auto(g){const o=letters[0],q=D(P,home)<2&&g.letter===o.e?o:home;if((D(P,g)-g.r)*(D(q,g)-g.r)<0)jump(q);else g.on=false}
function begin(){B.classList.remove('mid');rings.forEach(give);rings=[];run=[];P={...home};trail=note=null;clock=0;next=.1;set('play');sound.bed(1)}
function tap(q){
 line.parentNode.setAttribute('role','status'); // read aloud only to somebody who plays, not at every turn of the page's own play
 sound.wake();if(mode==='hit'||mode==='done'&&pic<.5||shut>0)return;shut=.12;
 if(mode==='done')return begin();
 if(mode==='play'){jump(q);return sound.bed(1+Math.floor(run.length/4))}
 mine=true;run=[];if(jump(q)){clock=0;next=.35;set('play');sound.bed(1)}else{set('show');say(T('Tap inside the ring.','點圈圈裡面。'))}} // nothing crossed yet: the ring comes on, and stops again
const give=g=>{if(g.letter)g.letter.style.opacity=''};
function step(dt){
 shut-=dt;if(trail&&(trail.t+=dt)>.42)trail=null;if(note&&(note.t+=dt)>1)note=null;
 if(mode==='hit'){if((hold-=dt)>0)return;rings.forEach(give);rings=[];trail=note=null;const n=run.length,was=best;P={...(n?spot:home)};pic=0;set('done');B.classList.toggle('mid',upright&&n>0);best=Math.max(best,n);
  return say(n?T(`${n} ring${n>1?'s':''}${!was?'':n>was?', your best':`. Your best is ${best}`}. Tap to go again.`,`跨過 ${n} 圈${!was?'':n>was?'，最多的一次':`，最多 ${best} 圈`}。點一下再來。`):T('It touched you. Tap to go again.','被圈碰到了。點一下再來。'))}
 if(mode==='done'){if((pic+=dt)>20){B.classList.remove('mid');P={...home};mine=false;run=[];next=.5;say(RULE);set('show')}return}
 if(mode==='wait'){held+=dt;if(!mine&&held>(seen?4:1)){seen=true;set('show');auto(rings.find(g=>g.on));next=1.4}return}
 clock+=dt;if(!rings.some(g=>g.on)&&(next-=dt)<=0){send();next=mode==='play'?Math.max(.1,.42-run.length*.03):1.6}
 for(const g of rings){
  if(g.wait>0){if((g.wait-=dt)<=0){$('#ring').classList.add('on');setTimeout(give,260,g);if(D(P,g)<g.r)g.on=false/* somebody landed in the letter as it opened */}continue}
  g.r+=g.v*dt;g.t+=dt;if(!g.on)continue;const l=left(g);
  if(D(P,g)<g.r-3*R)g.on=false; // it is past the dot without a jump: the dot came down inside it
  else if(mode==='play'){if(l<=0){hold=.6;g.hit=true;set('hit');sound.end();return}}
  else if(l<STOP){if(mine||D(P,home)<2){g.r=D(P,g)-R-STOP*g.v;held=0;set('wait')}else auto(g)}}
 rings=rings.filter(g=>g.r<Math.hypot(W,H)*1.05)}

// MARK: drawing
const circle=(p,r,from=0,to=TAU,back)=>{x.beginPath();x.arc(p.x,p.y,r,from,to,back);x.stroke()},white=a=>`rgba(255,255,255,${a})`;
function draw(){
 x.clearRect(0,0,W,H);const thin=Math.max(1.2,U*.045);
 for(const g of rings){
  if(g.wait>0){const k=g.wait/g.whole; // a letter swells, and out in the open four ticks close in
   if(g.letter){x.strokeStyle='#fff';x.lineWidth=thin*(1+1.3*Math.sin((1-k)*Math.PI/2));circle(g,U)}
   else{x.strokeStyle=white(1-k*.7);x.lineWidth=thin;const d=7+k*14;for(let i=0;i<4;i++){const c=Math.cos(i*TAU/4),s=Math.sin(i*TAU/4);x.beginPath();x.moveTo(g.x+c*d,g.y+s*d);x.lineTo(g.x+c*(d+8),g.y+s*(d+8));x.stroke()}}
   continue}
  x.strokeStyle=white(mode==='hit'?g.hit?1:.1:g.on?1:Math.max(.12,.9-g.t*1.6));x.lineWidth=g.hit?thin*2.6:g.on?thin:thin*.65;circle(g,g.r);if(mode==='hit')continue;
  if(g.on){const l=left(g);if(l<.85&&g.r>U*1.05){const s=Math.min(1,(.85-l)/.25)*(mode==='wait'?.68+.32*Math.cos(held*3.1):1),m=Math.atan2(P.y-g.y,P.x-g.x),w=Math.min(1,U*1.9/g.r);
    x.strokeStyle='#fff';for(let i=-90;i<90;i++){x.lineWidth=thin*(1+2.4*s*Math.cos((i+.5)/90*Math.PI/2)**2);circle(g,g.r,m+i/90*w,m+(i+1.4)/90*w)}}}
  else if(g.t<.4&&g.cut!=null){const e=g.t/.4*Math.PI;x.strokeStyle='#fff';x.lineWidth=thin*1.7;for(const s of[1,-1])circle(g,g.r,g.cut+s*e,g.cut+s*Math.max(0,e-.8),s>0)}}
 if(mode==='done')picture(thin);
 if(trail){const l=x.createLinearGradient(trail.a.x,trail.a.y,trail.b.x,trail.b.y);l.addColorStop(0,white(0));l.addColorStop(1,white(.85*(1-trail.t/.42)));x.strokeStyle=l;x.lineWidth=thin;x.beginPath();x.moveTo(trail.a.x,trail.a.y);x.lineTo(trail.b.x,trail.b.y);x.stroke()}
 x.fillStyle='#fff';x.beginPath();x.arc(P.x+lean.x,P.y+lean.y,R,0,TAU);x.fill();
 if(note){x.globalAlpha=Math.min(1,2.5-note.t*2.5);x.textAlign='center';x.font='500 13px -apple-system,"Segoe UI",Roboto,"PingFang TC","Microsoft JhengHei",sans-serif';if('letterSpacing'in x)x.letterSpacing=ZH?'1px':'2px';
  x.fillText(T('PERFECT','完美'),Math.min(W-60,Math.max(60,note.x)),note.y>60?note.y-R-14-note.t*8:note.y+R+26);if('letterSpacing'in x)x.letterSpacing='0px';x.globalAlpha=1}}
/** The rings of the run gather around the dot, as in the app at a new best: the closest jump nearest and white, the others outside it, last to first, each leaning the way it went. */
function picture(thin){
 if(!run.length)return;const near=run.reduce((a,r)=>r.spare<a.spare?r:a),rest=run.filter(r=>r!==near).reverse(),room=Math.min(spot.y-14,W*.42),gap=Math.max(5,Math.min(U*.36,(room-U*.95)/Math.max(1,rest.length))),ease=t=>1-(1-Math.min(1,Math.max(0,t)))**3;
 const g=x.createConicGradient?.(-Math.PI/2,spot.x,spot.y);if(g)for(const[p,a]of[[0,1],[.22,1],[.37,0],[.63,0],[.78,1],[1,1]])g.addColorStop(p,white(a));
 const at=(r,w,a,sx,sy)=>{x.globalAlpha=a;x.strokeStyle=g||white(1);x.lineWidth=w;circle({x:spot.x+sx,y:spot.y+sy},r)};
 at(U*.62*(.3+.7*ease(pic/.5)),thin*1.5,ease(pic/.3),0,0);let sx=0,sy=0;
 rest.forEach((r,i)=>{sx+=Math.cos(r.way)*gap*.24;sy+=Math.sin(r.way)*gap*.24;const e=ease((pic-.15-i*.045)/.5);if(e)at(U*.62+(U*.33+gap*(i+.5))*e,r.p?thin*.8:thin*.6,e*(r.p?.6:.33),sx*e,sy*e)});x.globalAlpha=1}

// MARK: sound. Silent until the first tap. The short sounds are the game's own files; the music is made here from the same notes as in the game.
const sound=(()=>{
 let ac,out,music,off=false,want=0,beds=[],voices={},files={};const button=$('#sound');
 if(!calm)for(const n of['blink','cross','perfect','end'])files[n]=fetch(`${root}sound/${n}.wav`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 const label=()=>{button.textContent=off?T('Unmute','開聲音'):T('Mute','關聲音')};
 button.onclick=()=>{off=!off;label();out.gain.setTargetAtTime(off?0:1,ac.currentTime,.02)};
 async function compose(){const O=window.OfflineAudioContext;if(!O)return;const len=16,rate=22050,roots=[64,61,57,59],chords=[[0,7,4],[0,7,3],[0,7,4],[0,7,5]],eight=[0,1,2,3,4,5,6,7];
  const glass=[[1,1,.75],[2,.5,.45],[3,.28,.25],[4,.16,.15],[6.02,.1,.06]],full=[[1,1,.75],[2,.9,.6],[3,.7,.45],[4,.5,.3],[6.02,.2,.1]];
  const layers=[[[[0,0,0,1],[6,1,0,.8],[10,2,1,.9]],1,glass],[[[3,1,0,.8],[8,0,1,1],[13,1,1,.7]],.9,glass],[eight.map(i=>[i*2,0,i%2?0:-1,i%4?.7:1]),1,full],[eight.map(i=>[i*2+1,i%3,2,i%4?.5:1]),.45,glass]];
  for(const[notes,share,parts]of layers){const c=new O(1,(len+3)*rate,rate);
   roots.forEach((root,bar)=>{for(const[s,which,octave,level]of notes)for(const[k,loud,lasts]of parts){const hz=440*2**((root+chords[bar][which]+12*octave-69)/12)*k;if(hz>.45*rate)continue;const o=c.createOscillator(),g=c.createGain(),t=bar*4+s*.25;o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level*loud,t+.004);g.gain.setTargetAtTime(0,t+.004,lasts);o.connect(g).connect(c.destination);o.start(t);o.stop(t+3)}});
   const long=(await c.startRendering()).getChannelData(0),loop=ac.createBuffer(1,len*rate,rate),d=loop.getChannelData(0);let top=0;for(let i=0;i<long.length;i++)d[i%d.length]+=long[i];for(const v of d)top=Math.max(top,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=.5*share/top;beds.push({loop})}
  if(want){const w=want;want=0;bed(w)}}
 function wake(){if(calm)return;if(ac){if(ac.state!=='running')ac.resume();return}
  try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}out=ac.createGain();out.connect(ac.destination);music=ac.createGain();music.connect(out);button.hidden=false;label();
  for(const n in files)voices[n]=files[n].then(b=>b&&ac.decodeAudioData(b)).catch(()=>null);compose().catch(()=>{})}
 const play=async n=>{if(!ac||off)return;const b=await voices[n];if(!b)return;const s=ac.createBufferSource();s.buffer=b;s.connect(out);s.start()};
 function bed(n){n=Math.min(4,n);if(!ac||n===want)return;want=n;if(beds.length<4||!n)return;const t=ac.currentTime;
  if(!beds[0].src){const at=t+.03;for(const l of beds){l.gain=ac.createGain();l.gain.gain.value=0;l.src=ac.createBufferSource();l.src.buffer=l.loop;l.src.loop=true;l.src.connect(l.gain).connect(music);l.src.start(at)}}
  beds.forEach((l,i)=>{l.gain.gain.cancelScheduledValues(t);l.gain.gain.setTargetAtTime(i<n?.11:0,t,.25)})}
 /** The music is drawn in within 50 ms, and then nothing. That silence is the best moment of the game. */
 function end(){want=0;if(!ac)return;const t=ac.currentTime;for(const l of beds)if(l.src){l.gain.gain.cancelScheduledValues(t);l.gain.gain.setTargetAtTime(0,t,.012);l.src.stop(t+.08);l.src=null}play('end')}
 return{wake,play,bed,end,get state(){return{ac:ac?.state,want,beds:beds.length,playing:!!beds[0]?.src}}}})();

// MARK: start
let last=0,width=innerWidth;const tick=t=>{if(document.hidden){last=0;return}step(last?Math.min(.04,(t-last)/1000):0);last=t;draw();requestAnimationFrame(tick)};
B.classList.add('live');lay();addEventListener('resize',()=>{const still=calm&&rings[0],was=home;lay();if(still)pose();else if(!calm&&width!==innerWidth)turned();else if(mode==='show'||mode==='wait')for(const g of rings){g.x+=home.x-was.x;g.y+=home.y-was.y} // a window that only grew lower or taller: the rings go with the name
 width=innerWidth;draw()});
/** A phone that is turned: the ring would stay where it was. Only a new width counts, not a browser's bar. */
function turned(){
 if(mode==='play'){hold=0;set('hit');sound.end()} // as when the page is hidden, the run counts
 else if(mode!=='done'){rings.forEach(give);rings=[];trail=null;P={...home};next=.3;say(RULE);set('show')}else if(run.length){P={...spot};B.classList.toggle('mid',upright)}}
/** Reduce Motion: the moment before the touch, and nothing moves. */
function pose(){const o=letters[0];rings=[{x:o.x,y:o.y,r:0,wait:0,v:U*3.7,on:true,t:9}];rings[0].r=D(P,o)-R-STOP*rings[0].v}
if(calm){pose();document.querySelectorAll('.mean').forEach(m=>m.classList.add('on'));cv.style.cursor='default';draw()}
else{
 say(RULE);cv.addEventListener('pointerdown',e=>{if(!e.button)tap({x:e.clientX,y:e.clientY})});
 addEventListener('keydown',e=>{if(e.target!==B||e.repeat||e.key!==' '&&e.key!=='Enter')return;e.preventDefault();const g=rings.find(g=>g.on&&g.wait<=0);tap(g?{x:g.x,y:g.y}:P)});
 cv.addEventListener('pointermove',e=>{if(mode==='play'||mode==='hit'||e.pointerType!=='mouse'||D(P,home)>2)return;const a=Math.atan2(e.clientY-P.y,e.clientX-P.x);lean={x:Math.cos(a)*U*.05,y:Math.sin(a)*U*.05}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'){hold=0;set('hit');sound.end()}}else{last=0;requestAnimationFrame(tick)}});
 draw();requestAnimationFrame(tick)}
