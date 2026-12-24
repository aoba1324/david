/* ===== 盤と札のゲームの、共通の部品 ===== */
const KIT={};
{
const lum=h=>[1,3,5].reduce((a,k,i)=>a+parseInt(h.slice(k,k+2),16)*[.3,.59,.11][i],0);
KIT.ink=h=>lum(h)>165?'#1b2430':'#fff';
KIT.cols=duo=>[UI.one('c0','自分の色',{vs:'c1',def:'いつもの色'}),UI.one('c1',duo?'相手の色':'Botの色',{vs:'c0',def:'いつもの色'})];
KIT.sheet=(t,...L)=>{$('deT').textContent=t;$('deB').replaceChildren(...L);if(!$('det').open)$('det').showModal()};
KIT.first={k:'first',n:'先に始める人',v:[['r','くじ引き'],['0','自分'],['1','相手']],d:'r'};
KIT.lv={k:'lv',n:'相手の強さ',v:[['0','よわい'],['1','ふつう'],['2','つよい']],d:'1'};
KIT.ft=o=>o.first==='0'?0:o.first==='1'?1:Math.random()*2|0;
/* Bot の手かげん。えらんだ強さより、1段やさしく動かす。
   つよい＝ときどき気を抜く／ふつう＝うっかりが多い／よわい＝ほとんど思いつき */
KIT.soft=0;KIT.ease=l=>{KIT.soft=l===0?1:0;return l===2&&Math.random()<.6?1:0};KIT.nz=n=>n*(KIT.soft?2.5:1);KIT.oops=(a,b)=>Math.random()<(KIT.soft?b:a);
KIT.shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
KIT.pick=a=>a[Math.random()*a.length|0];
KIT.vs=(w,o={})=>({rank:w===2?[1,1]:w?[2,1]:[1,2],...o});
/* 画面の枠。上に相手、まん中に盤、下に手札と自分 */
KIT.frame=(R,x,cls)=>{R.innerHTML=`<div class="bg ${cls||''}"><div class="pl" id="kA"></div><p class="msg" id="kM" role="status"></p><div class="bgw" id="kW"></div><div class="bga" id="kH"></div><div class="pl" id="kC"></div></div>`;const me=x.me,F=R.firstChild;for(const i of[0,1]){const c=UI.CC[UI.col(x.opt,i,i?0:5,i?5:0)];F.style.setProperty('--p'+i,c);F.style.setProperty('--i'+i,KIT.ink(c))}
 return{F,W:$('kW'),H:$('kH'),say:t=>{$('kM').textContent=t},pl(i,on,sub,...rt){const e=$(i===me?'kC':'kA');e.className='pl'+(on?' on':'');e.replaceChildren(ava(i),el('div',{className:'nm'},el('b',{},x.names[i]),el('small',{},sub||'')),el('div',{className:'ct'},...rt.map(q=>typeof q==='string'?(e=>{e.innerHTML=q;return e})(el('span',{className:'rt'})):q)))},turn:(v,t)=>v.over?'':v.t===me?t||'あなたの番です':`${x.names[1-me]}の番です`}};
/* 盤。駒は id で追いかけて、すべらせる */
KIT.grid=(W,o)=>{const B=el('div',{className:'gd '+(o.cls||'')}),C=[],P=new Map(),n=o.w*o.h,at=k=>{const q=o.flip?n-1-k:k;return[q%o.w,q/o.w|0]};W.append(B);for(let k=0;k<n;k++){const[X,Y]=at(k),b=el('button',{className:'gc'+((X+Y)%2?' od':'')+(o.cell?' '+(o.cell(k)||''):''),onclick:()=>o.tap&&o.tap(k)});b.style.left=`calc(var(--c)*${X})`;b.style.top=`calc(var(--c)*${Y})`;if(o.name)b.setAttribute('aria-label',o.name(k));C.push(b);B.append(b)}
 const fit=()=>{const c=Math.max(14,Math.floor(Math.min((W.clientWidth-10)/o.w,(W.clientHeight-10)/o.h,o.max||78)));B.style.setProperty('--c',c+'px');B.style.width=c*o.w+'px';B.style.height=c*o.h+'px'},ro=new ResizeObserver(fit);ro.observe(W);fit();
 return{B,C,at,fit,off:()=>ro.disconnect(),cs:()=>parseFloat(B.style.getPropertyValue('--c')),draw(L,m={}){const seen=new Set();for(const p of L){seen.add(p.id);let e=P.get(p.id);const[X,Y]=at(p.k);if(!e){e=el('div',{});P.set(p.id,e);B.append(e)}e.className='gp '+(p.c||'');if(e._h!==p.h){e.innerHTML=p.h;e._h=p.h}e.style.zIndex=p.z||5;e.style.transform=`translate(calc(var(--c)*${X}),calc(var(--c)*${Y} - ${p.dy||0} * var(--c)))`}for(const[id,e]of P)if(!seen.has(id)){P.delete(id);e.classList.add('out');setTimeout(()=>e.remove(),calm?0:300)}
  const T=new Set(m.to||[]),S=new Set(m.sel||[]),N=new Set(m.last||[]),A=new Set(m.can||[]);C.forEach((c,k)=>{c.classList.toggle('to',T.has(k));c.classList.toggle('sel',S.has(k));c.classList.toggle('last',N.has(k));c.classList.toggle('can',A.has(k))})}}};
/* 先を読む Bot。g.mv 手の一覧／g.ap 1手進める／g.ev 評価 */
KIT.ab=(p0,t0,g,lv)=>{const M=KIT.shuf(g.mv(p0,t0));if(M.length<2)return M[0];const win=M.find(m=>g.ap(p0,t0,m).w===t0);if(win&&!(KIT.soft&&Math.random()<.5))return win;if(lv===0&&KIT.oops(.45,.75))return M[0];const D=[1,g.d1||3,g.d2||9][lv],end=performance.now()+[60,220,520][lv];let cut=false;const f=(p,t,d,a,b,ply)=>{if(performance.now()>end){cut=true;return 0}if(d<=0)return g.ev(p,t);const L=g.mv(p,t);if(!L.length)return g.stuck?-9000+ply:0;const R=L.map(m=>g.ap(p,t,m));for(const r of R)if(r.w===t)return 9000-ply;R.sort((u,v)=>(v.s||0)-(u.s||0));for(const r of R){const v=r.w!==undefined&&r.w!==null?(r.w===2?0:-9000+ply):-f(r.p,1-t,d-1,-b,-a,ply+1);if(cut)return 0;if(v>a){a=v;if(a>=b)break}}return a};let best=M[0],ord=M;for(let d=1;d<=D;d++){let a=-1e9;const sc=[];for(const m of ord){const r=g.ap(p0,t0,m),v=(r.w!==undefined&&r.w!==null?(r.w===2?0:-9000):-f(r.p,1-t0,d-1,-1e9,-a,1))+(d===1?Math.random()*.5:0);if(cut)break;sc.push([v,m]);if(v>a)a=v}if(cut&&sc.length<2)break;if(sc.length){sc.sort((u,v)=>v[0]-u[0]);if(!cut||sc.length===ord.length)ord=sc.map(q=>q[1]);best=sc[0][1]}if(cut||a>8000)break}return best};
/* 「駒を1つ選んで、行き先を押す」形のゲームをまとめて作る */
KIT.board=(d,g)=>game({min:2,max:2,cat:'b',...d,opts:duo=>[KIT.first,...(g.opts||[]),...KIT.cols(duo),...(duo?[]:[KIT.lv])],
 init(o){return{p:g.init(o),t:KIT.ft(o),q:0,last:null,lv:+o.lv||0,rep:{},win:null}},
 view:s=>({p:s.p,t:s.t,q:s.q,last:s.last,over:!!s.over,win:s.win}),
 act(s,i,a){if(s.over||s.t!==i||!Array.isArray(a.m))return false;const k=a.m.join(),m=g.mv(s.p,i,s).find(m=>m.join()===k);if(!m)return false;const r=g.ap(s.p,i,m,s);s.p=r.p;s.last=m;s.q++;s.t=1-i;if(r.w!==undefined&&r.w!==null){s.over=true;s.win=r.w}else{const y=g.key(s.p)+s.t,c=s.rep[y]=(s.rep[y]||0)+1;if(c>=3||s.q>=240){s.over=true;s.win=2;s.why=c>=3?'同じ形が3回出たので、引き分けです':'240手に着いたので、引き分けです'}else if(!g.mv(s.p,s.t,s).length){s.over=true;s.win=i;s.why='相手は動けなくなりました'}}return true},
 next(s,bot){if(s.over||!bot(s.t))return null;return{ms:750+Math.random()*350,run:()=>({seat:s.t,a:{m:KIT.ab(s.p,s.t,g,s.lv)}})}},
 result:s=>KIT.vs(s.win,{note:s.why||g.note&&g.note(s)||''}),
 mount(R,x){const f=KIT.frame(R,x,g.cls),me=x.me;let V=null,sel=null;const mine=()=>V&&!V.over&&V.t===me,mv=()=>mine()?g.mv(V.p,me,V):[],from=k=>{const M=mv().filter(m=>m[0]===k);return M},choose=k=>{if(sel===k){sel=null;snd('tick')}else if(from(k).length){sel=k;snd('tick')}else sel=null;show()},tap=k=>{if(!V||V.over)return;if(!mine()){toast('相手の番です');return}if(sel!==null){const L=mv().filter(m=>m[0]===sel&&m[1]===k);if(L.length){const m=L[0];sel=null;x.send({m});return}}choose(k)};
  const G=KIT.grid(f.W,{w:g.w,h:g.h,flip:me===1,cls:g.gcls,max:g.max,tap,cell:g.cell});
  const show=()=>{const M=sel===null?[]:mv().filter(m=>m[0]===sel);G.draw(g.pcs(V.p,me,sel),{to:M.map(m=>m[1]),sel:typeof sel==='number'?[sel]:[],last:V.last?V.last.slice(0,2).filter(q=>typeof q==='number'):[],can:sel===null&&mine()?[...new Set(mv().map(m=>m[0]))].filter(q=>typeof q==='number'):[]});const hd=i=>g.hand?g.hand(V.p,i):[];f.H.replaceChildren(...hd(me).map(h=>{const b=el('button',{className:'hdb'+(sel===h.k?' sel':''),disabled:!h.n||!mine(),onclick:()=>choose(h.k)});b.innerHTML=h.h+`<small>×${h.n}</small>`;if(h.a)b.setAttribute('aria-label',h.a);return b}));if(g.out){const m=M.find(m=>m[1]===-9);f.H.append(el('button',{className:'go gl',disabled:!m,onclick:()=>{sel=null;x.send({m})}},g.out))}f.H.hidden=!g.hand&&!g.out;for(const i of[1-me,me])f.pl(i,V.t===i&&!V.over,g.sub?g.sub(V.p,i):'',...(i!==me?hd(i).filter(h=>h.n).map(h=>`<span class="hs">${h.h}${h.n>1?'<small>×'+h.n+'</small>':''}</span>`):[]),...(g.right?[g.right(V.p,i)]:[]));f.say(V.over?'':mine()?sel===null?(typeof g.ask==='function'?g.ask(V.p,me):g.ask)||'動かす駒を選んでください':M.some(m=>m[1]===-9)?'下のボタンで、ゴールへ抜けられます！':'光っている所へ動かせます':f.turn(V))};
  return{off:()=>G.off(),update(v,fast){const p=V;V=v;if(!p||p.q!==v.q)sel=null;show();if(p&&!fast&&p.q!==v.q){(g.snd||(()=>snd('disc')))(p.p,v.p,v.last,snd)}else if(!p&&!fast)snd('scoop',{n:5});return wait(fast?0:v.over?750:p?260:350)}}}});
/* 数字の札 */
KIT.SY=['●','▲','■','◆','★','♥'];KIT.CK=['#d0241f','#2456d6','#17783a','#b05c00','#7a2fc4','#c02f78'];
KIT.nc=(n,c,k='')=>`<span class="nc ${k}" style="--k:${KIT.CK[c]}"><b>${n}</b><i>${KIT.SY[c]}</i></span>`;
}
