{
const $=q=>document.querySelector(q),G='#35c47c',Y='#f7b500',N='#a7abb4',still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const seen=(el,f,o)=>new IntersectionObserver(a=>f(a[a.length-1].isIntersecting),o).observe(el);

// dark or light
const store={get:()=>{try{return localStorage.getItem('mode')}catch{return null}},set:v=>{try{localStorage.setItem('mode',v)}catch{}}};
const setMode=m=>{root.dataset.mode=m;$('meta[name=theme-color]').content=m==='light'?'#ffffff':'#07090e'};setMode(store.get()==='light'?'light':'dark');
$('#mode').onclick=()=>{const m=root.dataset.mode==='light'?'dark':'light';setMode(m);store.set(m);drawGrid()};

// the 3D grid behind the page: a floor and a back wall. It moves a little with the pointer and with scrolling
const gc=$('#grid'),g=gc.getContext('2d');let px=0,tx=0,queued=false;
function drawGrid(){
  queued=false;const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio||1,2);if(gc.width!==Math.round(W*d)||gc.height!==Math.round(H*d)){gc.width=Math.round(W*d);gc.height=Math.round(H*d)}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);const light=root.dataset.mode==='light',rgb=light?'30,45,80':'205,220,255',k=light?1:1.5;
  const y0=H*.3,F=Math.max(W,H)*.85,cam=1.5,back=9,shift=px*.35,go=still?0:(scrollY*.0016)%1; // floor 1.5 below the eye, wall 9 away
  const X=(x,z)=>W/2+(x-shift)*F/z,Yy=(y,z)=>y0+y*F/z;g.lineWidth=1;
  const ln=(x1,y1,x2,y2,a)=>{g.strokeStyle=`rgba(${rgb},${a*k})`;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  const wallY=Yy(cam,back),sp=.5,n=Math.ceil(W/2/F*back/sp)+3;
  for(let i=-n;i<=n;i++){const a=i%4?.055:.15,x=X(i*sp,back);ln(x,0,x,wallY,a)}
  for(let j=0;j<60;j++){const y=wallY-j*sp*F/back;if(y<0)break;ln(0,y,W,y,j%4?.055:.15)}
  for(let i=-60;i<=60;i++){const near=1.2,a=i%4?.09:.22,gr=g.createLinearGradient(0,wallY,0,H);gr.addColorStop(0,`rgba(${rgb},${a*.6*k})`);gr.addColorStop(1,`rgba(${rgb},${a*k})`);g.strokeStyle=gr;g.beginPath();g.moveTo(X(i*sp,back),wallY);g.lineTo(X(i*sp,near),Yy(cam,near));g.stroke()}
  for(let j=0;j<24;j++){const z=back-(j+go*4%1)*sp;if(z<1)break;const y=Yy(cam,z);if(y>H)break;ln(0,y,W,y,(j+Math.floor(go*4))%4?.09:.2)}
  // fade at the edges
  g.globalCompositeOperation='destination-in';const r=g.createRadialGradient(W*.5,H*.6,0,W*.5,H*.6,Math.max(W,H)*.72);r.addColorStop(0,'#000');r.addColorStop(.45,'#000c');r.addColorStop(1,'#0002');g.fillStyle=r;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(drawGrid)}};
const drift=()=>{px+=(tx-px)*.07;drawGrid();if(Math.abs(tx-px)>.003)requestAnimationFrame(drift);else moving=false};let moving=false;
if(!still)addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX/innerWidth-.5;if(!moving){moving=true;requestAnimationFrame(drift)}},{passive:true});
addEventListener('scroll',()=>{if(!still)ask()},{passive:true});addEventListener('resize',ask);drawGrid();

// the menu shows where you are
const A=[...$('#menu').children],E=A.map(a=>$(a.getAttribute('href')));let here=-2;
const where=()=>{const y=innerHeight*.38;let k=-1;E.forEach((e,i)=>{if(e.getBoundingClientRect().top<=y)k=i});if(innerHeight+scrollY>=root.scrollHeight-4)k=E.length-1;if(k===here)return;here=k;
  A.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));const m=$('#menu');if(m.scrollWidth>m.clientWidth)m.scrollTo({left:k<0?0:A[k].offsetLeft-(m.clientWidth-A[k].offsetWidth)/2,behavior:still?'auto':'smooth'})};
addEventListener('scroll',where,{passive:true});addEventListener('resize',where);where();

// photo and rendering: it slides by itself until you take over
const c=$('#cmp'),r=c.querySelector('input');let used=false,cv=false,raf=0,t0=0;const put=x=>c.style.setProperty('--x',x/10+'%'),mine=()=>{used=true;c.classList.add('used')};
const swing=n=>{if(used||!cv){raf=0;return}if(!t0)t0=n;const s=(n-t0)/1000,x=500-300*Math.sin(s*.85)*Math.min(1,s/1.5);r.value=x;put(x);raf=requestAnimationFrame(swing)};
if(!still)seen(c,v=>{cv=v;if(v&&!used&&!raf){t0=0;raf=requestAnimationFrame(swing)}},{threshold:.3});
r.addEventListener('input',()=>{mine();put(r.value)});r.addEventListener('focus',mine);
c.addEventListener('pointerdown',e=>{mine();if(e.pointerType==='mouse'){const f=v=>{const b=c.getBoundingClientRect();r.value=Math.max(0,Math.min(1000,(v.clientX-b.left)/b.width*1000));put(r.value)};f(e);const u=()=>{removeEventListener('pointermove',f);removeEventListener('pointerup',u)};addEventListener('pointermove',f);addEventListener('pointerup',u);e.preventDefault()}});

// the line: name, ours or not, centre x, centre y, zoom, text, by hand today, with this machine, in our lab
const M=[['The whole line',null,.5,.5,1,'Five machines, one arm and a rail. The first and the last are ours. Everything between them is still done by hand.','About nine hours at the bench over two days.','RNA goes in on the left, and data come out on the right.','Three of the Flex\'s five steps have run on water. The NextSeq is in use.'],
['Opentrons Flex',1,.158,.52,3.1,'Two 8-channel pipettes and a gripper hang on one beam. On the deck: a thermocycler, a cold block, a magnet and boxes of tips. It does all five chemistry steps, up to PCR set-up.','A person pipettes every step, sample by sample.','Eight samples at a time, with the same depth, speed and timing each time.','Three of five steps have run on water. It still stops twice so that a person can add a mix.'],
['Hamilton STAR',0,.423,.5,2.4,'Loads and runs a gel for all 48 samples while a camera watches the bands. When the right band reaches the second row of wells, it draws the DNA out.','We load ready-made gels by hand and cut each band out.','Nobody cuts a gel. Later the same robot pools the samples and fills the sequencing cartridge.','We don\'t have this one.'],
['Robot arm',0,.625,.36,2.5,'Carries plates between machines along a rail on the floor.','A person carries every plate and tube.','The line can go on without someone standing next to it.','We don\'t have this one, and haven\'t tested whether an arm can open the Flex door.'],
['Plate centrifuge',0,.7,.62,4,'Spins the DNA through a column plate: bind, wash, elute. The front opens so that the arm can load it.','Every sample gets its own small spin column.','96 columns spin together in one plate.','We don\'t have this one.'],
['Plate reader',0,.793,.64,5,'Measures how much DNA each sample has, so that equal amounts can be pooled.','We measure one tube at a time on a Qubit.','It reads a whole plate in one go.','We don\'t have this one.'],
['NextSeq 1000',1,.9,.56,3.6,'Reads the pooled library. Every mutation it finds marks a base that DMS could reach.','A person fills the cartridge and starts the run.','The arm brings the cartridge. The sequencing itself stays the same.','We already use it.']];
const im=$('#view img'),P=$('#pick'),S=$('#say'),D=$('#dots'),LS=$('#line');let cur=0,tour=false,wanted=!still,timer=0,inView=false;
const pauseI='<svg viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>Pause tour',playI='<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>Take the tour';
P.innerHTML=M.map((m,i)=>`<button aria-pressed="${!i}">${m[0]}</button>`).join('')+`<button class="go">${wanted?pauseI:playI}</button>`;const goB=P.lastChild,B=[...P.children].slice(0,-1);
D.innerHTML=M.slice(1).map((m,i)=>`<i style="--i:${i}"></i>`).join('');
const show=i=>{cur=i;const[n,o,x,y,z,t,h,w,u]=M[i],b=$('#view').getBoundingClientRect(),ph=b.width/b.height<2.5,fit=3.19/(b.width/b.height),Z=ph?(i?z*1.15:1):z,h0=ph?1/fit:1;
 let sx=.5-x*Z,sy=.5-(ph?(.5-h0/2+y*h0):y)*Z;sx=Math.min(0,Math.max(1-Z,sx));if(!ph)sy=Math.min(0,Math.max(1-Z,sy));
 im.style.objectFit=ph?'contain':'fill';im.style.transform=i||!ph?`translate(${sx*100}%,${sy*100}%) scale(${Z})`:'none';D.classList.toggle('off',!!i);
 [...D.children].forEach((e,k)=>{const m=M[k+1];e.style.left=m[2]*100+'%';e.style.top=(ph?(.5-h0/2+m[3]*h0):m[3])*100+'%'});
 B.forEach((e,k)=>e.setAttribute('aria-pressed',k===i));
 S.innerHTML=`<h3>${n}</h3>${o===null?'':`<span class="st" style="--c:${o?G:N}">${o?'We have this':'Not ours yet'}</span>`}<p>${t}</p><dl><div><dt>By hand today</dt><dd>${h}</dd></div><div><dt>${i?'With this machine':'With the line'}</dt><dd>${w}</dd></div><div><dt>In our lab now</dt><dd>${u}</dd></div></dl>`};
const run=()=>{const on=wanted&&inView;if(on===tour)return;tour=on;LS.classList.toggle('tour',on);clearInterval(timer);if(on)timer=setInterval(()=>show((cur+1)%M.length),7000)};
const want=v=>{wanted=v;goB.innerHTML=v?pauseI:playI;S.setAttribute('aria-live',v?'off':'polite');run()};
goB.onclick=()=>{if(!wanted){show((cur+1)%M.length)}want(!wanted)};B.forEach((b,i)=>b.onclick=()=>{want(false);show(i)});show(0);addEventListener('resize',()=>show(cur));
seen($('#view'),v=>{inView=v;run()},{threshold:.45});
$('#view').addEventListener('click',e=>{want(false);if(cur){show(0);return}const b=$('#view').getBoundingClientRect(),x=(e.clientX-b.left)/b.width;let k=1;M.forEach((m,i)=>{if(i&&Math.abs(m[2]-x)<Math.abs(M[k][2]-x))k=i});show(k)});

// the 3D lab loads when you come near it
seen($('#walk'),v=>{if(v&&!window.walkOn){window.walkOn=1;const s=document.createElement('script');s.src='walk.js';s.onerror=()=>$('#w-stage').classList.add('failed');document.body.append(s)}},{rootMargin:'900px'});

// the steps
const W=['Ran on water, 48 samples',G],Q=['Simulated, not on the robot yet',Y],O=['By hand today, machine not ours yet',N],X=['We do this today',G];
const T=[['Fold the RNA, add DMS','DMS sticks to the As and Cs that are open. Where the RNA is folded, it can\'t reach them. After six minutes another chemical stops it.','The robot goes column by column, eight samples at a time, so that each one gets the same six minutes. Folding itself is still done by hand before the plate goes in.',['DMS step ran on water, 48 samples',G]],
['Clean it with magnetic beads','The RNA sticks to the beads, a magnet holds the beads, and everything else is washed away.','The gripper moves the plate onto the magnet and back. By hand we use one small spin column per sample instead.',W],
['Copy it into DNA','Each sample gets its own barcode. Where DMS marked a base, the copy gets a mistake. Those mistakes are the data.','This takes two hours at 57 °C, in the thermocycler on the robot\'s own deck.',['Ran on water, 8 samples',G]],
['Clean it again','The RNA is destroyed, and beads and a magnet clean the DNA copy.','It\'s the same idea as the first clean-up, now with DNA on the beads.',Q],
['PCR','A few copies become many, still in the robot\'s own thermocycler. Today the script sets the PCR up.','The robot pauses here so that a person can add the PCR mix.',Q],
['Run a gel','All 48 samples run side by side. The band we want reaches a second row of wells and is drawn out from there. The small leftovers run ahead.','',O],
['Spin it through columns','DNA sticks to a small white membrane. Wash it, then let go of it in clean water.','',O],
['Measure it','How much DNA is in each sample?','A dye glows when it holds on to DNA. More glow means more DNA.',O],
['Pool it','Equal amounts of all 48 go into one tube. The barcodes keep them apart. Then the library goes into the sequencing cartridge.','Without equal amounts, a few samples would take most of the reads.',O],
['Sequence and count','Read every molecule, and count the mistakes at every position. High bars are open bases. Low bars are paired or protected.','The bars at the end are made-up numbers, to show what a result looks like.',X]];
$('#screen').innerHTML=T.map((_,i)=>`<video src="m/step${i+1}.mp4" poster="m/step${i+1}.jpg" muted loop playsinline preload="none"></video>`).join('');
$('#list').innerHTML=T.map(t=>`<li><h3>${t[0]}</h3><p>${t[1]}</p>${t[2]&&`<p>${t[2]}</p>`}<span class="st" style="--c:${t[3][1]}">${t[3][0]}</span></li>`).join('');
const V=[...$('#screen').children],L=[...$('#list').children];let on=-1;
const go=i=>{if(i===on)return;on=i;V.forEach((v,k)=>{v.classList.toggle('on',k===i);if(k===i){if(!still){v.currentTime=0;v.play().catch(()=>{})}}else v.pause();if(k===i+1)v.preload='auto'});L.forEach((l,k)=>l.classList.toggle('on',k===i))};
let stepsNear=false;const pick=()=>{if(!stepsNear)return;const y=innerWidth<=820?innerHeight*.72:innerHeight*.5;let b=0,d=1e9;L.forEach((l,i)=>{const q=l.getBoundingClientRect(),e=Math.abs((q.top+q.bottom)/2-y);if(e<d){d=e;b=i}});go(b)};
addEventListener('scroll',pick,{passive:true});L[0].classList.add('on');V[0].classList.add('on');seen($('#steps'),v=>{stepsNear=v;if(v)pick();else if(on>=0){V[on].pause();on=-1}});
// our own clips play only while they're in view
const io=new IntersectionObserver(a=>a.forEach(e=>e.isIntersecting&&!still?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.35});document.querySelectorAll('figure video,.fix video').forEach(v=>{if(still)v.controls=true;io.observe(v)});
}
