'use strict';
/* David：ゲームを足せる遊び箱。ゲームは game({...}) で登録する。
   ホスト（ひとりのときは自分）が本物の状態を持ち、各席に見えてよい分だけ view() で渡す */
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p)a in e?e[a]=p[a]:e.setAttribute(a,p[a]);e.append(...k.filter(x=>x!=null&&x!==false));return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,GAMES=[],UI={},game=g=>GAMES.push(g),G=i=>GAMES.find(g=>g.id===i);
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('asobi-'+k));return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('asobi-'+k,JSON.stringify(v));return true}catch(e){return false}}};
const ses={get(k){try{return JSON.parse(sessionStorage.getItem('asobi-'+k))}catch(e){return null}},set(k,v){try{v===null?sessionStorage.removeItem('asobi-'+k):sessionStorage.setItem('asobi-'+k,JSON.stringify(v))}catch(e){}}};
const rid=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return[...a].map(v=>(v%36).toString(36)).join('')},okId=s=>typeof s==='string'&&/^[a-z0-9]{8,24}$/.test(s);
const txt=(s,n=8)=>String(s==null?'':s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g,'').trim().slice(0,n);
let PID=store.get('pid','');if(!okId(PID)){PID=rid(14);store.set('pid',PID)}
const SET=Object.assign({name:'',vol:70,net:'N',keep:100,opt:{}},store.get('set',{}));SET.name=txt(SET.name);if(!SET.opt||typeof SET.opt!=='object')SET.opt={};const saveSet=()=>store.set('set',SET),myName=()=>SET.name||'わたし';
let tt=0;function toast(s){const t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)}
/* 音（その場で鳴らす） */
let AC=null,out=null;function audio(){if(AC){AC.state==='suspended'&&AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.gain.value=SET.vol/100;out.connect(AC.destination)}catch(e){AC=null}}
function tone(f,g,d,v,ty='sine',at=0){if(!AC||!SET.vol)return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d+.02)}
function hiss(f,d,v,at=0){if(!AC||!SET.vol)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),l=AC.createBiquadFilter(),a=AC.createGain();s.buffer=b;l.type='bandpass';l.frequency.value=f;a.gain.value=v;s.connect(l).connect(a).connect(out);s.start(AC.currentTime+at)}
const snd=k=>({disc(){tone(1100,500,.07,.35,'triangle');hiss(2600,.05,.5)},tick(){tone(900,1200,.05,.14,'triangle')},draw(){hiss(3200,.16,.5)},deal(){for(let i=0;i<5;i++)hiss(3000,.07,.4,i*.07)},pair(){tone(660,660,.12,.22,'triangle');tone(990,990,.2,.22,'triangle',.1)},uh(){tone(300,140,.4,.3,'triangle')},win(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.24,.26,'triangle',i*.12))},lose(){[392,349,311].forEach((f,i)=>tone(f,f*.96,.3,.24,'triangle',i*.2))},pop(){tone(500,900,.1,.25)}})[k]?.();
/* 記録 */
let RECS=(Array.isArray(store.get('rec',[]))?store.get('rec',[]):[]).map(fixRec).filter(Boolean);
function fixRec(r){if(!r||!okId(r.id)||!G0(r.g)||!['w','l','d'].includes(r.r)||!Number.isFinite(r.at))return null;return{id:r.id,g:r.g,at:r.at,r:r.r,k:Number.isFinite(r.k)?r.k|0:0,n:Number.isFinite(r.n)?r.n|0:2,c:[1,2].includes(r.c)?r.c:0,s:Number.isFinite(r.s)?Math.max(0,r.s|0):0,u:okId(r.u)?r.u:'',un:txt(r.un)}}
function G0(s){return typeof s==='string'&&/^[a-z0-9]{2,16}$/.test(s)}
function addRec(r){r=fixRec(r);if(!r||RECS.some(q=>q.id===r.id))return false;RECS.push(r);RECS.sort((a,b)=>b.at-a.at);const T=store.get('tot',{})||{},k=r.g+'|'+r.u,t=T[k]||{w:0,l:0,d:0};if(r.c===2){t.lo=t.lo||{};const q=t.lo[r.n];if(!q||r.k<q[0]||r.k===q[0]&&r.s<q[1])t.lo[r.n]=[r.k,r.s]}else t[r.r]++;if(r.c===1&&(!t.b||r.k/r.n>=t.b[0]/t.b[1]))t.b=[r.k,r.n];if(r.un)t.n=r.un;T[k]=t;store.set('tot',T);RECS=RECS.slice(0,SET.keep);return store.set('rec',RECS)}
const flipR=r=>({...r,r:r.r==='w'?'l':r.r==='l'?'w':'d'});
