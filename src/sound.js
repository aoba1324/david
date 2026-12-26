/* ===== 音 =====
   録音は使わず、物がぶつかったときの響き方（いくつかの高さが、それぞれの速さで消えていく）をその場で作る。
   毎回ほんの少しだけ高さと強さを変えて、機械っぽさをなくす */
let AC=null,out=null,wet=null,NB=null;
function rig(c){const o=c.createGain(),cp=c.createDynamicsCompressor(),lp=c.createBiquadFilter();cp.threshold.value=-14;cp.ratio.value=3;cp.attack.value=.002;cp.release.value=.12;lp.type='lowpass';lp.frequency.value=12500;o.connect(lp).connect(cp).connect(c.destination);
 /* 小さな木の部屋くらいの、短い響き */
 const n=c.sampleRate*.9|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=((Math.random()*2-1)-l)*(.55-.42*t);d[i]=l*Math.pow(1-t,3.4)}}const cv=c.createConvolver(),w=c.createGain(),wo=c.createGain();cv.buffer=b;wo.gain.value=.5;w.connect(cv).connect(wo).connect(o);
 const m=c.sampleRate*1.5|0,q=c.createBuffer(1,m,c.sampleRate),d=q.getChannelData(0);for(let i=0;i<m;i++)d[i]=Math.random()*2-1;return{o,w,q}}
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});const r=rig(AC);out=r.o;wet=r.w;NB=r.q;out.gain.value=SET.vol/100*1.15}catch(e){AC=null}}
let KV=1;const jit=a=>1+(Math.random()*2-1)*a;
function bus(rev,pan){const g=AC.createGain();let e=g;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(p);e=p}e.connect(out);if(rev){const w=AC.createGain();w.gain.value=rev;e.connect(w).connect(wet)}return g}
/* 響き：m=[倍率,大きさ,消えるまでの秒] */
function ring(f,m,g,o={}){if(!AC||!SET.vol)return;const t=AC.currentTime+.008+(o.at||0),b=bus(o.rev??.12,o.pan),j=jit(o.j??.012);for(const[r,a,d]of m){const F=f*r*j;if(F>15000)continue;const s=AC.createOscillator(),e=AC.createGain();s.type='sine';s.frequency.setValueAtTime(F*(o.bend||1),t);if(o.bend)s.frequency.exponentialRampToValueAtTime(F,t+Math.min(.05,d*.5));e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(KV*g*a*jit(.08),t+(o.atk||.0012));e.gain.setTargetAtTime(0,t+(o.atk||.0012),d/4.6);s.connect(e).connect(b);s.start(t);s.stop(t+d*1.5+.03)}}
/* 空気・こすれ：周波数を f0→f1 に動かした雑音 */
function air(f0,f1,d,g,o={}){if(!AC||!SET.vol)return;const t=AC.currentTime+.008+(o.at||0),s=AC.createBufferSource(),l=AC.createBiquadFilter(),e=AC.createGain(),b=bus(o.rev??.06,o.pan);s.buffer=NB;l.type=o.ty||'bandpass';l.Q.value=o.q||.9;l.frequency.setValueAtTime(f0*jit(.06),t);l.frequency.exponentialRampToValueAtTime(f1,t+d);const a=Math.min(o.atk??d*.25,d*.8);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(KV*g*jit(.12),t+a);e.gain.setTargetAtTime(0,t+a,(d-a)/3.6);s.connect(l).connect(e).connect(b);s.start(t,Math.random()*1.1);s.stop(t+d*1.5+.03)}
/* 前からの呼び方 */
const tone=(f,g,d,v,ty,at=0)=>ring(g,[[1,1,d*1.6],[2,.25,d]],v*.8,{at,bend:f/g}),hiss=(f,d,v,at=0)=>air(f,f*.6,d,v,{at,atk:.002});
const WOOD=[[1,1,.11],[2.42,.5,.06],[4.1,.28,.035],[6.3,.14,.02]],BEAD=[[1,1,.12],[1.58,.62,.085],[2.41,.4,.06],[3.52,.2,.035]],MAR=[[1,1,.62],[3.93,.26,.16],[9.3,.07,.05]],GLS=[[1,1,.9],[2.76,.34,.42],[5.4,.13,.18]],SC=[0,2,4,7,9,12,14,16,19,21,24],nt=(b,i)=>b*2**(SC[Math.max(0,Math.min(SC.length-1,i))]/12);
const SE={
 /* 石を木の盤に置く「コトッ」 */
 disc(o){ring(196,WOOD,.52,{...o,rev:.18});ring(2350,[[1,.5,.028],[1.71,.35,.018],[2.6,.2,.012]],.26,o);air(1500,500,.03,.3,{...o,atk:.001})},
 flip(o){const k=o.i||0;ring(nt(620,k%6),WOOD,.16,{...o,rev:.14});ring(2900,[[1,.5,.02],[1.6,.3,.014]],.12,o)},
 tick(o){ring(780,WOOD,.17,o);air(3200,1800,.012,.1,{...o,atk:.001})},
 /* 札を1枚すべらせる「スッ」 */
 draw(o){air(1500,5200,.15,.34,{...o,q:.7,atk:.07});air(5200,2600,.07,.16,{...o,at:(o.at||0)+.11,atk:.006})},
 /* 札を置く「パサッ、トン」 */
 put(o){air(4200,1300,.06,.36,{...o,atk:.003,q:.6});ring(128,[[1,1,.07],[2.1,.4,.04]],.34,{...o,at:(o.at||0)+.012})},
 turn(o){air(2400,6000,.07,.3,{...o,q:.8,atk:.025});air(3400,1500,.04,.24,{...o,at:(o.at||0)+.12,atk:.002});ring(150,[[1,1,.05]],.2,{...o,at:(o.at||0)+.125})},
 /* 指が指にふれる「ぺちっ」 */
 tap(o){air(2600,900,.035,.34,{...o,atk:.001,q:.7});ring(240+18*(o.i||0),[[1,1,.05],[1.9,.35,.025]],.4,{...o,rev:.14,bend:1.25})},
 /* ためてビーム！ */
 clap(o){air(1900,1100,.045,.7,{...o,atk:.001,q:.6});air(900,500,.07,.4,{...o,atk:.001,q:.8});ring(330,[[1,1,.035],[2.3,.5,.02]],.3,{...o,rev:.35})},
 bang(o){air(3800,260,.2,.9,{...o,atk:.001,q:.35,rev:.4});ring(95,[[1,1,.16],[1.8,.4,.08]],.7,{...o,bend:2.4});air(6500,3000,.03,.5,{...o,atk:.001})},
 aegis(o){[0,2,4].forEach((k,i)=>ring(nt(587,k),GLS,.13,{...o,at:(o.at||0)+i*.035,rev:.5}));air(600,3200,.24,.16,{...o,atk:.12})},
 clang(o){ring(1240,[[1,1,.5],[1.47,.7,.38],[2.09,.5,.25],[3.3,.3,.12]],.3,{...o,rev:.5});air(5200,2200,.05,.4,{...o,atk:.001})},
 charge(o){const n=o.n||1;for(let i=0;i<9;i++)ring(nt(196,Math.min(10,n+i*.6|0)),[[1,1,.09],[2,.4,.05]],.09+i*.012,{...o,at:(o.at||0)+i*.075,bend:.8,rev:.3});air(240,1500+n*350,.75,.3,{...o,atk:.6,q:1.4})},
 beam(o){air(180,520,1.7,.85,{...o,atk:.12,q:.5,rev:.3});air(1300,3600,1.5,.3,{...o,atk:.2,q:.9});ring(62,[[1,1,1.7],[2.02,.6,1.4],[3.01,.3,1.1]],.55,{...o,atk:.05,bend:1.6});ring(233,[[1,1,1.1],[1.5,.7,1],[2,.5,.9]],.16,{...o,atk:.08,bend:.6,rev:.4})},
 boom(o){ring(48,[[1,1,.7],[1.6,.6,.4]],.95,{...o,bend:2.6});air(1500,90,.9,1,{...o,atk:.002,q:.3,rev:.5});air(5200,700,.22,.5,{...o,atk:.001})},
 smash(o){for(let i=0;i<9;i++)ring(1500+Math.random()*2600,GLS,.1,{...o,at:(o.at||0)+i*.02+Math.random()*.03,rev:.4});air(6000,1800,.14,.5,{...o,atk:.001})},
 /* 切りまぜる「パララララッ、トン」 */
 mix(o){const n=26;for(let i=0;i<n;i++){const u=i/n,at=.04+.5*(1-(1-u)**1.55);air(2700+1500*u,1700,.022,.14+.12*Math.sin(u*Math.PI),{at,atk:.001,q:1.3,pan:(i%2?.25:-.25)})}air(900,3600,.2,.2,{at:.56,atk:.13,q:.6});SE.put({at:.78,v:1})},
 deal(o){SE.draw({...o,at:o.at||0});SE.put({...o,at:(o.at||0)+.13})},
 /* パズルのピースがはまる「カチッ、ポン」。進むほど高くなる */
 fit(o){const n=Math.min(8,(o.k||0)*9|0);ring(1750,[[1,1,.02],[1.7,.6,.013],[2.9,.3,.009]],.34,{...o,rev:.12});air(5200,2400,.014,.3,{...o,atk:.001});ring(168,[[1,1,.06],[2.2,.4,.03]],.42,{...o,at:.012,rev:.14});ring(nt(523,n),MAR,(o.n>1?.26:.18),{...o,at:.03,rev:.36});if(o.n>3)ring(nt(523,Math.min(10,n+2)),MAR,.2,{...o,at:.1,rev:.4})},
 pair(o){SE.put(o);ring(nt(523,2),MAR,.24,{...o,at:.05,rev:.35});ring(nt(523,5),MAR,.26,{...o,at:.14,rev:.4})},
 /* ガラス玉。n は、すでに入っている数。多いほど玉どうしの音が増える */
 bead(o){const n=o.n||0,k=o.i||0,f=nt(1180,k%8)*jit(.02);ring(f,BEAD,.24,{...o,rev:.26});ring(210,[[1,1,.07],[2.3,.4,.035]],.32,{...o,rev:.2});for(let i=0;i<Math.min(3,n);i++)ring(f*(1.12+.21*i),BEAD,.085/(i*.5+1),{...o,at:(o.at||0)+.028+.026*i+Math.random()*.012,rev:.2})},
 scoop(o){for(let i=0;i<Math.min(7,2+(o.n||3));i++)ring(1500+Math.random()*1200,BEAD,.085,{at:i*.021+Math.random()*.012,rev:.2});air(700,2100,.12,.1,{atk:.06})},
 store(o){SE.bead(o);ring(nt(392,(o.i||0)%6),MAR,.17,{...o,rev:.4})},
 /* 色の玉を穴にはめる「ポコッ」。色ごとに高さがちがう */
 peg(o){const f=nt(330,o.i||0);ring(f,[[1,1,.13],[2,.3,.06],[4.2,.14,.03]],.36,{...o,bend:1.5,rev:.2});ring(1900,[[1,.4,.016]],.12,o)},
 hint(o){const h=o.h||0,b=o.b||0;for(let i=0;i<h+b;i++)i<h?ring(nt(784,i),GLS,.17,{at:.1+i*.12,rev:.45}):ring(nt(330,i-h),MAR,.17,{at:.1+i*.12,rev:.25});if(!(h+b))ring(165,[[1,1,.16],[1.5,.4,.1]],.24,{at:.1,rev:.2})},
 nut(o){for(let i=0;i<Math.min(8,o.n||1);i++){const f=430+Math.random()*190;ring(f,WOOD,.26,{at:i*.062+Math.random()*.02,rev:.16,pan:Math.random()*.4-.2});ring(f*4.6,[[1,.3,.014]],.12,{at:i*.062})}},
 /* 玉わけ。玉が筒に入る「コトン」。上に積もるほど高くなる */
 tube(o){const k=o.k||0,g=o.g||1,f=nt(392,k)*jit(.01);ring(f,[[1,1,.2],[2.76,.4,.1],[5.1,.18,.05]],.3*g,{...o,rev:.24});ring(f*.5,WOOD,.26*g,{...o,rev:.16});ring(3300,[[1,.4,.012]],.1*g,o)},
 lift(o){const f=nt(440,o.k||0);ring(f,[[1,1,.08],[2,.2,.03]],.2*(o.g||1),{...o,bend:.7,rev:.18})},
 full(o){[0,2,4].forEach((s,j)=>ring(nt(523,s+Math.min(5,(o.i||0)-1)),GLS,.17,{at:.05+j*.075,rev:.5}))},
 goalTube(){ring(294,WOOD,.3,{rev:.3});ring(1175,GLS,.12,{at:.03,rev:.45})},
 /* エアホッケー。v は当たった強さ 0〜1 */
 puck(o){const v=o.v??.6;ring(430+170*v,[[1,1,.07],[1.83,.55,.045],[3.1,.35,.026],[5.2,.16,.014]],.16+.4*v,{...o,rev:.16});air(2600,1100,.022,.1+.3*v,{...o,atk:.001})},
 wall(o){const v=o.v??.5;ring(245+60*v,[[1,1,.06],[2.2,.4,.03],[4,.18,.015]],.1+.24*v,{...o,rev:.14})},
 goal(){air(500,3000,.32,.24,{atk:.16});[0,2,4,5].forEach((k,i)=>ring(nt(523,k),GLS,.2,{at:.1+i*.085,rev:.5}))},
 pop(o){ring(520,[[1,1,.07],[2,.2,.03]],.28,{...o,bend:.62,rev:.15})},
 uh(){ring(330,MAR,.26,{rev:.3});ring(262,MAR,.28,{at:.17,rev:.35})},
 win(){[0,2,3,5].forEach((k,i)=>ring(nt(523,k),MAR,.27,{at:i*.105,rev:.45}));[3,5,7].forEach(k=>ring(nt(523,k),GLS,.11,{at:.47,rev:.6}))},
 lose(){[4,3,1,0].forEach((k,i)=>ring(nt(294,k),MAR,.24,{at:i*.16,rev:.45}))}};
/* 音どうしの大きさをそろえる倍率 */
const LV={clap:1.5,bang:1.2,aegis:1.5,clang:1.2,charge:1.5,beam:1.1,boom:1.1,smash:1.3,tap:2.1,tube:1.35,lift:1.6,disc:1.9,flip:2.4,tick:1.7,bead:1.8,store:1.5,scoop:1.5,peg:1.8,puck:1.9,wall:2.3,pop:2.2,put:1.6,draw:1.25,turn:1.3,deal:1.1,nut:1.3,fit:1.4};
const snd=(k,o={})=>{if(AC&&SET.vol&&SE[k]){KV=LV[k]||1;SE[k](o);KV=1}};
