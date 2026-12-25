/* ===== ふたりで気持ちを合わせるゲーム ===== それぞれの端末で、自分の画面だけを見て遊ぶ */
{
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},pickN=(n,k,not=[])=>{let p=[...Array(n).keys()].filter(i=>!not.includes(i));if(p.length<k)p=[...Array(n).keys()];return shuf(p).slice(0,k)},old=(key,n,k)=>{const o=store.get(key,[])||[],r=pickN(n,k,o);store.set(key,[...o,...r].slice(-(n*.6|0)));return r},nm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・。、.,!?「」ー〜~-]/g,'');
const COOP={min:2,max:2,duoOnly:true,coop:true,cat:'t',next:()=>null};
/* 入力らん。変換中の Enter では送らない */
const inp=(o,go)=>{const i=el('textarea',{rows:1,autocomplete:'off',...o}),fit=()=>{i.style.height='auto';i.style.height=Math.max(52,i.scrollHeight+6)+'px'};i.setAttribute('enterkeyhint','done');i.oninput=()=>{if(/\n/.test(i.value))i.value=i.value.replace(/\n+/g,' ');fit()};i.onkeydown=e=>{if(e.key==='Enter'){if(e.isComposing||e.keyCode===229)return;e.preventDefault();go(i)}};if(o.value)requestAnimationFrame(fit);return i},btn=(t,f,o={})=>el('button',{onclick:f,...o},t),frame=(R,cls)=>{R.innerHTML=`<div class="kk ${cls}"><div class="kh" id="kA"></div><p class="msg" id="kM" role="status"></p><div class="kb_" id="kW"></div><div class="kf" id="kH"></div></div>`;return{A:$('kA'),W:$('kW'),H:$('kH'),say:t=>{$('kM').textContent=t}}};

/* ---- 数字のたとえ話 ---- 1〜100の数字を、お題に合う言葉にたとえて、小さい順にならべる */
{const TH=`動物の足の速さ|のんびり|びゅんびゅん
朝ごはんに出たときのうれしさ|がっかり|とびはねる
重そうな物|ふわふわ|びくともしない
暗い道で会ったときのこわさ|平気|腰をぬかす
もらってうれしい誕生日プレゼント|気持ちだけ|一生の宝物
冬の朝にふとんから出られる理由|出ない|とび起きる
無人島に持っていきたい物|いらない|ないと困る
旅行のおみやげの喜ばれ度|そっと置く|取り合いになる
おなかがいっぱいになる食べ物|ひとくち分|動けない
大きな音がする物|しーん|耳をふさぐ
すぐに飽きそうな遊び|一生できる|5分で終わり
デートで行く場所のドキドキ度|いつもどおり|心臓がもたない
冷蔵庫に入れたときの場所の取り方|すきまに入る|扉が閉まらない
子どものころにあこがれた仕事|知らなかった|絶対なりたい
におい・香りの強さ|ほのか|窓を全部開ける
1日だけ入れかわりたい相手|遠慮する|今すぐ
学校の持ち物の大事さ|忘れてもいい|取りに帰る
雨の日に似合う物|まったく|雨の日専用
ねむくなる場面|目がさえる|3秒で寝る
お祭りの出し物の盛り上がり|しみじみ|大さわぎ
高い所にある物|足もと|雲の上
むずかしそうな家事|目をつぶってできる|プロに頼む
手をつなぎたくなる場面|別々に歩く|ぎゅっとにぎる
友だちに自慢できる出来事|だまっている|一晩中話す
温泉でやりたいこと|やめておく|何度でも
口の中がすっぱくなる食べ物|まろやか|顔がくしゃくしゃ
生き物のかわいさ|目をそらす|連れて帰りたい
買うのに勇気がいる物|ついで買い|1年なやむ
長く続いていること|きのうから|大昔から
笑ってしまう失敗|苦笑い|涙が出るほど
かくれんぼで選ぶ場所|すぐ見つかる|夜まで見つからない
部屋にあると落ち着く物|そわそわ|根が生える
夏の暑さをしのぐ方法の効き目|気のせい|こごえる
ロボットに任せたい仕事|自分でやる|全部お願い
宇宙人に見せたい物|かくしておく|まっ先に見せる
ひとりで食べきれる量のむずかしさ|ぺろり|3日かかる
ゲームの中で手に入ってうれしい物|すぐ売る|かざっておく
謝り方のていねいさ|ごめんごめん|土下座
がまんできないこと|へっちゃら|1秒も無理
100年後も残っていそうな物|もう消えた|永遠`.split('\n').map(l=>l.split('|')),deal=s=>{const n=shuf([...Array(100).keys()].map(i=>i+1)).slice(0,s.c*2);s.h=[0,1].map(i=>n.slice(i*s.c,i*s.c+s.c).sort((a,b)=>a-b));s.w=[null,null];s.th=null;s.ord=[];s.ok=[0,0];s.bad=[];s.ph='th';s.cand=s.pool.splice(0,3)},num=(s,id)=>s.h[id/10|0][id%10];
/* いちばん長く順番どおりになっている札を○、それ以外を×にする */
const wrong=a=>{const n=a.length,L=Array(n).fill(1),P=Array(n).fill(-1);let b=0;for(let i=0;i<n;i++){for(let j=0;j<i;j++)if(a[j]<a[i]&&L[j]+1>L[i]){L[i]=L[j]+1;P[i]=j}if(L[i]>L[b])b=i}const ok=new Set();for(let i=b;i>=0;i=P[i])ok.add(i);return a.map((_,i)=>i).filter(i=>!ok.has(i))};
game({id:'kazu',name:'数字のたとえ話',sub:'秘密の数字を言葉にして、小さい順に',...COOP,art:'<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#6a4bd8"/><circle cx="100" cy="160" r="105" fill="#8468ea"/><g transform="translate(58,62) rotate(-8)"><rect x="-32" y="-42" width="64" height="84" rx="10" fill="#fff"/><text y="16" text-anchor="middle" font-size="44" font-weight="900" fill="#4a2fb0" font-family="system-ui,sans-serif">27</text></g><path d="M92 62h20m-8-8l8 8-8 8" stroke="#ffd23d" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M122 30h58a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10h-34l-14 14v-14h-10a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10z" fill="#ffd23d"/><path d="M136 66c0-12 7-18 15-18s15 6 15 18zM131 66h40" fill="#4a2fb0" stroke="#4a2fb0" stroke-width="4" stroke-linecap="round"/><circle cx="164" cy="50" r="6" fill="#4a2fb0"/></svg>',
 opts:()=>[{k:'c',n:'ひとりの数字の数',v:[['1','1つ'],['2','2つ'],['3','3つ'],['4','4つ']],d:'3'},{k:'n',n:'お題の数',v:[['1','1回'],['3','3回'],['5','5回']],d:'3'}],
 init(o){const s={c:[1,2,3,4].includes(+o.c)?+o.c:3,n:[1,3,5].includes(+o.n)?+o.n:3,k:0,f:Math.random()*2|0,sc:0,q:0,hist:[]};s.pool=old('tk',TH.length,s.n*3);deal(s);return s},
 view(s,i){const r=s.ph==='r',d=(s.k+s.f)%2;return{k:s.k,n:s.n,c:s.c,ph:s.ph,d,cand:s.ph==='th'?s.cand.map(j=>TH[j]):[],th:s.th,h:s.h[i],my:s.w[i],rd:s.w.map(Boolean),ok:s.ok,ord:s.ord.map(id=>({id,o:id/10|0,w:s.w[id/10|0][id%10],v:r||(id/10|0)===i?num(s,id):null})),bad:r?s.bad:[],sc:s.sc,hist:s.hist,q:s.q,over:!!s.over}},
 act(s,i,a){if(s.over)return false;const d=(s.k+s.f)%2;if(a.t==='th'){if(s.ph!=='th'||i!==d)return false;if(a.i===-1){const v=txt(a.v,60);if(!v)return false;s.th=[v,'小さい','大きい']}else if(s.cand[a.i]!==undefined)s.th=TH[s.cand[a.i]];else return false;s.ph='w';s.q++;return true}
  if(a.t==='w'){if(s.ph!=='w'||s.w[i]||!Array.isArray(a.w)||a.w.length!==s.c)return false;const w=a.w.map(v=>txt(v,40));if(w.some(v=>!v))return false;s.w[i]=w;s.q++;if(s.w[0]&&s.w[1]){s.ph='o';s.ord=shuf([0,1].flatMap(p=>s.h[p].map((_,j)=>p*10+j)))}return true}
  if(s.ph==='o'){if(a.t==='mv'){const f=s.ord.indexOf(a.id);if(f<0||!Number.isInteger(a.to)||a.to<0||a.to>=s.ord.length||a.to===f)return false;s.ord.splice(a.to,0,s.ord.splice(f,1)[0]);s.ok=[0,0];s.q++;return true}if(a.t==='ed'){const w=txt(a.w,40);if(!w||!Number.isInteger(a.j)||a.j<0||a.j>=s.c)return false;s.w[i][a.j]=w;s.ok=[0,0];s.q++;return true}if(a.t==='ok'){s.ok[i]=s.ok[i]?0:1;s.q++;if(s.ok[0]&&s.ok[1]){const v=s.ord.map(id=>num(s,id));s.bad=wrong(v).map(j=>s.ord[j]);s.sc+=v.length-s.bad.length;s.hist.push(s.bad.length?0:1);s.ph='r'}return true}return false}
  if(a.t==='nx'&&s.ph==='r'&&a.k===s.k){s.q++;if(s.k+1>=s.n)s.over=true;else{s.k++;deal(s)}return true}return false},
 result(s){const of=s.c*2*s.n,all=s.hist.filter(Boolean).length;return{rank:[1,1],title:`${of}枚中 ${s.sc}枚`,note:s.sc===of?'全部ぴったり！ 数字の感じ方まで、そっくりです':all?`${s.n}回のうち${all}回は、全部ぴったりでした`:'感じ方のちがいが、いちばんのおみやげです',score:s.sc,of,unit:''}},
 mount(R,x){const f=frame(R,'kz'),me=x.me;let V=null,sel=-1,box=[],ed=-1,key='';const ot=x.names[1-me],dots=()=>f.A.replaceChildren(el('div',{className:'tdots'},...[...Array(V.n)].map((_,i)=>el('i',{className:V.hist[i]===1?'y':V.hist[i]===0?'n':i===V.k?'c':''})))),chip=v=>el('b',{className:'kno'},String(v)),theme=(e=1)=>el('div',{className:'kt'},el('b',{},V.th[0]),e?el('div',{className:'kends'},el('span',{},el('b',{},'1 に近い'),V.th[1]),el('span',{},el('b',{},'100 に近い'),V.th[2])):''),pos=n=>{const e=el('div',{className:'kpos'},el('i'));e.style.setProperty('--v',n+'%');e.setAttribute('aria-hidden','true');return e},cap=(c,a,t)=>el('div',{className:'kcap '+c},el('b',{},a),el('span',{},t));
  const send=()=>{const w=box.map(b=>b.value.trim());const e=w.findIndex(v=>!v);if(e>=0){box[e].focus();toast('全部の数字に、言葉を付けてください');return}x.send({t:'w',w})};
  const show=()=>{const v=V,K=[v.k,v.ph,v.ph==='w'&&!!v.my,v.ph==='o'?v.q+'/'+sel+'/'+ed:''].join();dots();
   if(K!==key){key=K;box=[];if(v.ph==='th'){const mine=v.d===me;f.W.className='kb_ kc_';if(mine){const own=inp({placeholder:'自分でお題を作る',maxLength:60},i=>{const t=i.value.trim();if(t)x.send({t:'th',i:-1,v:t})});f.W.replaceChildren(...v.cand.map((t,i)=>{const b=btn('',()=>x.send({t:'th',i}),{className:'kq'});b.append(el('b',{},t[0]),el('small',{},`${t[1]} 〜 ${t[2]}`));return b}),el('div',{className:'ask'},own,btn('これにする',()=>own.onkeydown({key:'Enter',preventDefault(){}}))))}else f.W.replaceChildren(el('p',{className:'kp'},`${ot}が、お題を選んでいます`,el('small',{},'お題が決まると、あなたに数字が配られます。数字を、言葉にたとえて伝えます')));f.H.replaceChildren()}
   else if(v.ph==='w'){f.W.className='kb_ kc_';f.W.replaceChildren(theme(),...(v.my?[...v.h.map((n,j)=>el('div',{className:'kr'},chip(n),el('span',{},v.my[j]),pos(n)))]:v.h.map((n,j)=>{const i=inp({placeholder:'たとえると…',maxLength:40},()=>box[j+1]?box[j+1].focus():send());i.setAttribute('aria-label',n+'をたとえる言葉');box.push(i);return el('div',{className:'kr'},chip(n),i,pos(n))})));f.H.replaceChildren(v.my?'':btn('この言葉にする',send,{className:'go'}))}
   else{f.W.className='kb_ kl';const r=v.ph==='r';f.W.replaceChildren(theme(0),cap('lo','▲ 上ほど 小さい',`1に近い：${v.th[1]}`),el('div',{className:'krl'},el('i'),el('div',{className:'ko'},...v.ord.map((c,k)=>{const b=btn('',()=>{if(r)return;if(sel<0){sel=c.id;snd('tick')}else if(sel===c.id)sel=-1;else{const q=sel;sel=-1;x.send({t:'mv',id:q,to:k})}ed=-1;show()},{className:'ki'+(c.o===me?' my':'')+(sel===c.id?' sel':'')+(r?v.bad.includes(c.id)?' ng':' good':''),disabled:r});b.append(ava(c.o),el('span',{className:c.w.length>15?'lg_':''},c.w),el('b',{},c.v===null?'？':String(c.v)));return b}))),cap('hi','▼ 下ほど 大きい',`100に近い：${v.th[2]}`));const i=v.ord.findIndex(c=>c.id===sel),c=v.ord[i];
    if(r)f.H.replaceChildren(btn(v.k+1>=v.n?'結果を見る':'次のお題へ',()=>x.send({t:'nx',k:v.k}),{className:'go'}));else if(ed>=0){const e=inp({value:v.my[ed],maxLength:40},i=>{const w=i.value.trim(),j=ed;if(w){ed=-1;sel=-1;x.send({t:'ed',j,w});show()}});f.H.replaceChildren(el('div',{className:'ask'},e,btn('直す',()=>e.onkeydown({key:'Enter',preventDefault(){}}))));e.focus()}else f.H.replaceChildren(el('div',{className:'k3'},btn('▲ 上へ',()=>x.send({t:'mv',id:sel,to:i-1}),{disabled:i<1}),btn('▼ 下へ',()=>x.send({t:'mv',id:sel,to:i+1}),{disabled:i<0||i>=v.ord.length-1}),btn('言葉を直す',()=>{ed=c.id%10;show()},{disabled:!c||c.o!==me})),btn(v.ok[me]?'やっぱり、もう少し考える':'この順番でいい',()=>{sel=-1;x.send({t:'ok'})},{className:v.ok[me]?'':'go'}))}}
   f.say(v.over?'':v.ph==='th'?v.d===me?'お題を1つ選んでください':'':v.ph==='w'?v.my?`${ot}が、言葉を考えています`:'数字は、声に出さないでください':v.ph==='o'?v.ok[1-me]&&!v.ok[me]?`${ot}は「この順番でいい」と言っています`:v.ok[me]?`${ot}の返事を待っています`:sel>=0?'移したい場所の札を押してください':'相談して、上から小さい順にならべます':v.bad.length?`${v.bad.length}枚、順番がずれていました`:'全部ぴったり！')};
  return{off(){},update(v,fast){const p=V;V=v;if(!p||p.ph!==v.ph||p.k!==v.k){sel=-1;ed=-1}show();if(p&&!fast&&p.q!==v.q){if(v.ph==='r'&&p.ph==='o')snd(v.bad.length?'uh':'win');else if(v.ph==='o'&&p.ph==='o')snd(p.ord.map(c=>c.id).join()!==v.ord.map(c=>c.id).join()?'put':'tick');else snd('deal')}return wait(v.over?200:0)}}}})}

/* ---- 心のものさし ---- かくれた的を、ひとことだけで伝える */
{const PR=`そっと置く物|投げてもいい物
朝に似合う|夜に似合う
ひとりで楽しむ|みんなで楽しむ
すぐ忘れる|一生忘れない
子ども向き|大人向き
地味|はで
やわらかい|かたい
安心する|そわそわする
急いで食べる|ゆっくり味わう
海っぽい|山っぽい
静かな場所|にぎやかな場所
古めかしい|未来っぽい
かんたん|むずかしい
さわりたくない|さわりたい
昼ごはん向き|おやつ向き
ふだん着|晴れ着
なくても平気|ないと困る
弱そう|強そう
笑える|泣ける
家の中|家の外
安い|高い
短い|長い
ねこっぽい|いぬっぽい
冬のもの|夏のもの
ひみつにしたい|言いふらしたい
理科っぽい|音楽っぽい
きちんと|てきとう
軽い冗談|真剣な話
近い|遠い
たまにでいい|毎日したい
まるい|とがっている
あっさり|こってり
待てる|待てない
がんばるもの|がんばらないもの
もらうとうれしい|あげるとうれしい
夢のよう|現実的
小声で言う|大声で言う
1分で終わる|1日かかる
はずかしい|ほこらしい
空にある|地面にある`.split('\n').map(l=>l.split('|')),pt=d=>d<=4?4:d<=10?3:d<=17?2:0,XY=(v,r)=>{const a=Math.PI*(1-v/100);return[150+Math.cos(a)*r,150-Math.sin(a)*r]},sec=(a,b,r,c)=>{a=Math.max(0,a);b=Math.min(100,b);const[x1,y1]=XY(a,r),[x2,y2]=XY(b,r);return`<path d="M150 150L${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}z" fill="${c}"/>`},dial=(t,g)=>`<svg viewBox="0 0 300 172"><path d="M8 150a142 142 0 0 1 284 0z" fill="#fff"/><path d="M16 150a134 134 0 0 1 268 0z" fill="#e4ecf7"/>${t===null?'':sec(t-17,t+17,134,'#ffe08a')+sec(t-10,t+10,134,'#ffab3d')+sec(t-4,t+4,134,'#e8344e')}${[0,25,50,75,100].map(v=>{const[a,b]=XY(v,134),[c,d]=XY(v,124);return`<path d="M${a} ${b}L${c} ${d}" stroke="#7b8ba6" stroke-width="3"/>`}).join('')}${t===null?'':(([a,b])=>`<text x="${a}" y="${b+7}" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">4</text>`)(XY(t,110))}${g===null?'':(([a,b])=>`<path d="M150 150L${a} ${b}" stroke="#10241b" stroke-width="7" stroke-linecap="round" class="nd"/>`)(XY(g,120))}<circle cx="150" cy="150" r="17" fill="#10241b"/><circle cx="150" cy="150" r="7" fill="#ffd23d"/></svg>`,set=s=>{s.t=3+Math.random()*95|0;s.g=null;s.w='';s.p=-1;s.ph='h';s.cand=s.pool.splice(0,2)};
game({id:'hari',name:'心のものさし',sub:'ひとことで、針の場所を伝える',...COOP,art:`<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#0e7c86"/><path d="M22 112a78 78 0 0 1 156 0z" fill="#fff"/><path d="M30 112a70 70 0 0 1 140 0z" fill="#dfeaf5"/><path d="M100 112L108 42.500A70 70 0 0 1 152 65z" fill="#ffe08a"/><path d="M100 112L117 44A70 70 0 0 1 144 57.500z" fill="#ffab3d"/><path d="M100 112L125 46.600A70 70 0 0 1 136 52z" fill="#e8344e"/><path d="M100 112L82 52" stroke="#10241b" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="112" r="12" fill="#10241b"/><rect y="112" width="200" height="18" fill="#0a626a"/></svg>`.replace(/(\d)\.500/g,'$1.5').replace('46.600','46.6'),
 opts:()=>[{k:'n',n:'問題の数（交代で出す）',v:[['4','4問'],['6','6問'],['10','10問']],d:'6'}],
 init(o){const s={n:[4,6,10].includes(+o.n)?+o.n:6,k:0,f:Math.random()*2|0,sc:0,q:0,hist:[]};s.pool=old('tp',PR.length,s.n*2);set(s);return s},
 view(s,i){const d=(s.k+s.f)%2,me=d===i;return{k:s.k,n:s.n,d,ph:s.ph,tg:me||s.ph==='o'?s.t:null,g:s.ph==='o'?s.g:null,cand:me&&s.ph==='h'?s.cand.map(j=>PR[j]):[],p:s.p>=0?PR[s.p]:null,w:s.w,sc:s.sc,hist:s.hist,q:s.q,over:!!s.over}},
 act(s,i,a){if(s.over)return false;const d=(s.k+s.f)%2;if(a.t==='h'){const w=txt(a.v,40);if(s.ph!=='h'||i!==d||s.cand[a.p]===undefined||!w)return false;s.p=s.cand[a.p];s.w=w;s.ph='g';s.q++;return true}if(a.t==='g'){if(s.ph!=='g'||i===d||!Number.isFinite(a.v)||a.v<0||a.v>100)return false;s.g=Math.round(a.v);const p=pt(Math.abs(s.g-s.t));s.sc+=p;s.hist.push(p);s.ph='o';s.q++;return true}if(a.t==='nx'&&s.ph==='o'&&a.k===s.k){s.q++;if(s.k+1>=s.n)s.over=true;else{s.k++;set(s)}return true}return false},
 result(s){const of=s.n*4,r=s.sc/of;return{rank:[1,1],title:`${of}点中 ${s.sc}点`,note:r>=.85?'心の中が、丸見えです！':r>=.6?'かなり通じ合っています！':r>=.35?'いい線まで来ています':'ものさしの目盛りが、ちがうようです',score:s.sc,of,unit:''}},
 mount(R,x){const f=frame(R,'hr'),me=x.me,ot=x.names[1-me];let V=null,g=50,p=0,key='',D=null,tm=0;const paint=()=>{if(!D)return;const v=V;D.innerHTML=dial(v.tg,v.ph==='o'?v.g:v.ph==='g'?g:null)},ends=q=>el('div',{className:'ke big'},el('span',{},'← '+q[0]),el('i'),el('span',{},q[1]+' →'));
  const show=()=>{const v=V,gv=v.d===me,K=[v.k,v.ph,p].join();f.A.replaceChildren(el('div',{className:'tdots'},...[...Array(v.n)].map((_,i)=>el('i',{className:v.hist[i]===undefined?i===v.k?'c':'':v.hist[i]?'y':'n'},v.hist[i]===undefined?'':String(v.hist[i])))));
   if(K!==key){key=K;f.W.className='kb_ kc_';D=null;if(v.ph==='h'&&!gv){f.W.replaceChildren(el('p',{className:'kp'},`${ot}が、ひとことを考えています`,el('small',{},'届いたら、そのひとことが「ものさし」のどのあたりかを当てます')));f.H.replaceChildren()}else{D=el('div',{className:'kdl'+(v.ph==='g'&&!gv?' mv':'')});const q=v.ph==='h'?v.cand[p]:v.p;f.W.replaceChildren(...(v.ph==='h'?[el('div',{className:'k2'},...v.cand.map((c,i)=>{const b=btn(el('span',{className:'ab_'},el('span',{},c[0]),el('i',{},'↔'),el('span',{},c[1])),()=>{const t=f.H.querySelector('textarea'),z=t?t.value:'';p=i;show();const u=f.H.querySelector('textarea');if(u)u.value=z});b.setAttribute('aria-pressed',p===i);return b}))]:[el('div',{className:'kw'},`「${v.w}」`)]),D,ends(q));
     if(v.ph==='g'&&!gv){const go=e=>{const r=D.getBoundingClientRect(),s=r.width/300,X=(e.clientX-r.left)/s-150,Y=150-(e.clientY-r.top)/s;let a=Math.atan2(Math.max(0,Y),X);const n=Math.round((1-a/Math.PI)*100);if(n!==g){g=Math.max(0,Math.min(100,n));if(g%5===0)snd('tick',{v:.5});paint();if(performance.now()-tm>60){tm=performance.now();x.fast({v:g})}}};let on=false;D.onpointerdown=e=>{on=true;try{D.setPointerCapture(e.pointerId)}catch(_){}go(e)};D.onpointermove=e=>{if(on)go(e)};D.onpointerup=D.onpointercancel=()=>{on=false;x.fast({v:g})};f.H.replaceChildren(el('div',{className:'k3'},btn('◀ 少し',()=>{g=Math.max(0,g-1);paint();x.fast({v:g})}),btn('少し ▶',()=>{g=Math.min(100,g+1);paint();x.fast({v:g})})),btn('ここだと思う',()=>x.send({t:'g',v:g}),{className:'go'}))}
     else if(v.ph==='h'){const go=()=>{const w=i.value.trim();if(!w){i.focus();toast('ひとことを入れてください');return}x.send({t:'h',p,v:w})},i=inp({placeholder:'赤い所に合う、ひとこと',maxLength:40},go);f.H.replaceChildren(el('div',{className:'ask'},i,btn('伝える',go,{className:'go'})))}else if(v.ph==='o')f.H.replaceChildren(btn(v.k+1>=v.n?'結果を見る':'次の問題へ',()=>x.send({t:'nx',k:v.k}),{className:'go'}));else f.H.replaceChildren()}}
   paint();const h=v.hist[v.k];f.say(v.over?'':v.ph==='h'?gv?'赤い所がどのくらいか、ひとことで伝えます':'':v.ph==='g'?gv?`${ot}が、針を動かしています`:`${ot}のひとことは、どのあたり？`:h===4?'ど真ん中！ 4点':h?`おしい！ ${h}点`:'はずれ… 0点')};
  return{off(){},fast(m){if(m&&V&&V.ph==='g'&&V.d===me&&Number.isFinite(m.v)){g=Math.max(0,Math.min(100,m.v));paint()}},update(v,fast){const o=V;V=v;if(!o||o.k!==v.k||o.ph!==v.ph&&v.ph==='g'){g=50;p=0}show();if(o&&!fast&&o.ph!==v.ph)snd(v.ph==='o'?v.hist[v.k]===4?'win':v.hist[v.k]?'pair':'uh':'deal');return wait(v.over?200:0)}}}})}

/* ---- だまって順番 ---- 声も合図もなしで、小さい数字から出していく */
{const deal=s=>{const n=shuf([...Array(100).keys()].map(i=>i+1)).slice(0,s.lv*2);s.h=[0,1].map(i=>n.slice(i*s.lv,i*s.lv+s.lv).sort((a,b)=>a-b));s.top=0;s.ph='r';s.rd=[0,0];s.st=[0,0]},done=s=>{if(s.h[0].length+s.h[1].length||s.over)return;s.clr=s.lv;if(s.lv>=s.L){s.over=true;return}s.gift='';if(s.lv%3===0&&s.life<5){s.life++;s.gift='ハートが1つ増えました'}else if(s.lv%3===2&&s.star<3){s.star++;s.gift='「せーの」が1つ増えました'}s.lv++;deal(s)};
game({id:'damaru',name:'だまって順番',sub:'声も合図もなしで、息を合わせる',...COOP,art:'<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#1b2a52"/><circle cx="100" cy="60" r="46" fill="none" stroke="#3d5290" stroke-width="5"/><circle cx="100" cy="60" r="62" fill="none" stroke="#2d3f74" stroke-width="5"/><g transform="translate(46,72) rotate(-12)"><rect x="-22" y="-30" width="44" height="60" rx="8" fill="#fff"/><text y="11" text-anchor="middle" font-size="30" font-weight="900" fill="#1b2a52" font-family="system-ui,sans-serif">8</text></g><g transform="translate(100,58)"><rect x="-24" y="-33" width="48" height="66" rx="8" fill="#ffd23d"/><text y="12" text-anchor="middle" font-size="32" font-weight="900" fill="#1b2a52" font-family="system-ui,sans-serif">31</text></g><g transform="translate(154,72) rotate(12)"><rect x="-22" y="-30" width="44" height="60" rx="8" fill="#fff"/><text y="11" text-anchor="middle" font-size="30" font-weight="900" fill="#1b2a52" font-family="system-ui,sans-serif">64</text></g></svg>',
 opts:()=>[{k:'L',n:'目標のレベル',v:[['4','4'],['6','6'],['8','8'],['12','12']],d:'6'},{k:'h',n:'はじめのハート',v:[['2','2つ'],['3','3つ'],['5','5つ']],d:'3'},{k:'s',n:'「せーの」の回数',v:[['0','なし'],['1','1回'],['2','2回']],d:'1'}],
 init(o){const s={L:[4,6,8,12].includes(+o.L)?+o.L:6,life:[2,3,5].includes(+o.h)?+o.h:3,star:[0,1,2].includes(+(o.s??1))?+(o.s??1):1,lv:1,clr:0,q:0,ev:null,gift:''};deal(s);return s},
 view:(s,i)=>({L:s.L,life:s.life,star:s.star,lv:s.lv,clr:s.clr,h:s.h[i],on:s.h[1-i].length,top:s.top,ph:s.ph,rd:s.rd,st:s.st,ev:s.ev,gift:s.gift,q:s.q,over:!!s.over}),
 act(s,i,a){if(s.over)return false;const o=1-i;if(s.ph==='r'){if(a.t!=='rd'||s.rd[i])return false;s.rd[i]=1;s.q++;if(s.rd[0]&&s.rd[1]){s.ph='p';s.ev=null;s.gift=''}return true}
  if(a.t==='st'){if(!s.star||!s.h[i].length)return false;s.st[i]=s.st[i]?0:1;s.q++;if(s.st[0]&&s.st[1]||s.st[i]&&!s.h[o].length){s.star--;s.st=[0,0];const ds=[0,1].flatMap(p=>s.h[p].length?[[p,s.h[p].shift()]]:[]);s.top=Math.max(s.top,...ds.map(d=>d[1]));s.ev={t:'st',ds,q:s.q};done(s)}return true}
  if(a.t!=='pl'||s.h[i][0]!==a.c)return false;s.h[i].shift();s.top=a.c;s.q++;s.st=[0,0];const ds=[];while(s.h[o].length&&s.h[o][0]<a.c)ds.push([o,s.h[o].shift()]);s.ev={t:ds.length?'ng':'ok',by:i,c:a.c,ds,q:s.q};if(ds.length&&--s.life<=0){s.over=true;return true}done(s);return true},
 result(s){const w=s.clr>=s.L;return{rank:[1,1],title:w?`レベル${s.L}まで成功！`:`レベル${s.clr}まで成功`,note:w?'言葉はいらない、名コンビです！':s.clr?`レベル${s.lv}でハートがなくなりました`:'まずは、おたがいの「間」を感じてみてください',score:s.clr,of:s.L,unit:''}},
 mount(R,x){const f=frame(R,'dm'),me=x.me,ot=x.names[1-me];let V=null,sent=0;const show=()=>{const v=V,rd=v.ph==='r';f.A.replaceChildren(el('div',{className:'dh'},el('b',{},`レベル ${v.lv} / ${v.L}`),el('span',{},'❤️'.repeat(Math.max(0,v.life))),el('span',{},v.star?'🤝'.repeat(v.star):'')));const e=v.ev,c=e&&e.t!=='st'?e:null,big=el('div',{className:'dt'+(e&&e.t==='ng'?' ng':'')},el('b',{},v.top&&!rd?String(v.top):rd?'？':'0'));f.W.className='kb_ kc_';f.W.replaceChildren(el('div',{className:'do'},ava(1-me),el('b',{},ot),el('span',{className:'bk_'},...[...Array(v.on)].map(()=>el('i')))),big,el('p',{className:'de'},e?e.t==='st'?'せーの！ '+e.ds.map(d=>`${d[0]===me?'自分':ot}の${d[1]}`).join('と')+'を出しました':c.ds.length?`${c.by===me?'自分':ot}の${c.c}より小さい札がありました：${c.ds.map(d=>d[1]).join('、')}`:`${c.by===me?'自分':ot}が${c.c}を出しました`:''),el('p',{className:'de'},v.gift),el('div',{className:'dm_'},...v.h.map((n,k)=>el('b',{className:k?'':'fst'},String(n)))));
   if(rd)f.H.replaceChildren(btn(v.rd[me]?`${ot}を待っています`:'心の準備OK',()=>x.send({t:'rd'}),{className:'go',disabled:!!v.rd[me]}));else{const n=v.h[0];f.H.replaceChildren(btn(v.st[me]?'「せーの」を取り消す':v.st[1-me]?`${ot}が「せーの」と言っています。いっしょに出す`:`「せーの」で、いっしょに1枚ずつ（あと${v.star}回）`,()=>x.send({t:'st'}),{disabled:!v.star||!v.h.length,className:v.st[1-me]&&!v.st[me]?'hot_':''}),btn(n?`${n} を出す`:'全部出しました',()=>{if(sent===n)return;sent=n;x.send({t:'pl',c:n})},{className:'go dg',disabled:!n}))}
   f.say(v.over?'':rd?`レベル${v.lv}は、ひとり${v.lv}枚。ここからは、声も合図もなしです`:v.h.length?'小さい順に出します。今だ、と思ったら！':'相手を信じて待ちましょう')};
  return{off(){},update(v,fast){const p=V;V=v;if(!p||p.lv!==v.lv||p.h[0]!==v.h[0])sent=0;show();if(p&&!fast&&p.q!==v.q){const e=v.ev;if(e&&(!p.ev||p.ev.q!==e.q)){snd(e.t==='ng'?'uh':'put');if(v.clr>p.clr)snd('win',{at:.25})}else snd('tick')}return wait(fast?0:v.over?900:0)}}}})}

/* ---- ことばの待ち合わせ ---- ふたつの言葉の「間」を考えて、同じ言葉で出会う */
{const WD='海、電車、パン、星、図書館、ねこ、雪、時計、花火、手紙、ケーキ、橋、森、自転車、音楽、毛布、砂漠、鏡、おにぎり、飛行機、夏休み、銀行、ロボット、傘、温泉、ピアノ、月、市場、消しゴム、牛乳、城、野球、香水、地図、風船、冷蔵庫、忍者、結婚式、かみなり、ペンギン、山、映画、病院、靴、おばけ、コーヒー、船、公園、宝石、歯みがき、祭り、ひまわり、動物園、魔法、新聞、サンダル、たまご、宇宙、床屋、キャンプ'.split('、');
game({id:'kotoba',name:'ことばの待ち合わせ',sub:'同時に言って、同じ言葉で出会う',...COOP,art:'<svg viewBox="0 0 200 130"><rect width="200" height="130" fill="#d9480f"/><circle cx="100" cy="150" r="90" fill="#ee6a2c"/><path d="M22 26h56a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H48L34 88V74H22a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10z" fill="#fff"/><path d="M122 26h56a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10h-12v14l-14-14h-30a10 10 0 0 1-10-10V36a10 10 0 0 1 10-10z" fill="#ffd23d"/><g font-size="25" font-weight="900" text-anchor="middle" fill="#10241b" font-family="system-ui,sans-serif"><text x="50" y="59">海</text><text x="150" y="59">夜</text></g><path d="M52 98l30 14M148 98l-30 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="112" r="13" fill="#fff"/><path d="M94 112l5 5 8-10" fill="none" stroke="#d9480f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 opts:()=>[{k:'a',n:'はじめの2つの言葉',v:[['1','おまかせ'],['0','自分たちで決める']],d:'1'},{k:'m',n:'回数制限',v:[['0','なし'],['10','10回'],['20','20回']],d:'0'}],
 init(o){const s={m:[0,10,20].includes(+o.m)?+o.m:0,w:['',''],L:[],q:0,t0:Date.now(),c:0,fr:o.a==='0'};if(!s.fr)s.L.push(pickN(WD.length,2).map(i=>WD[i]));return s},
 view:(s,i)=>({my:s.w[i],rd:!!s.w[1-i],L:s.L,m:s.m,c:s.c,fr:s.fr,q:s.q,over:!!s.over,hit:!!s.hit}),
 act(s,i,a){if(s.over)return false;const fin=h=>{s.over=true;s.hit=h;s.el=Date.now()-s.t0;return true};if(a.t==='eq'){if(!s.c||s.w[0]||s.w[1])return false;s.q++;return fin(true)}if(a.t!=='w'||s.w[i])return false;const v=txt(a.v,40);if(!v||!nm(v)||s.L.some(p=>p.some(w=>nm(w)===nm(v))))return false;s.w[i]=v;s.q++;if(s.w[0]&&s.w[1]){s.L.push(s.w);s.c++;const e=nm(s.w[0])===nm(s.w[1]);s.w=['',''];if(e)return fin(true);if(s.m&&s.c>=s.m)return fin(false)}return true},
 loT:(n,q)=>`${q[0]}回で出会えた`,
 result(s){const p=s.L[s.L.length-1],W=p[0]===p[1]||s.hit?`「${p[0]}」`:'',t=Math.round(s.el/1000);return s.hit?{rank:[1,1],title:`${s.c}回で出会えた！`,note:`待ち合わせ場所は${W}でした\n${s.c<=3?'もう、同じことを考えています！':s.c<=7?'だんだん、近づいていきました':'あきらめずに、たどり着きました！'}`,lo:{n:1,v:s.c,t}}:{rank:[1,1],solo:'l',norec:true,title:'今回は、すれちがい',note:`${s.c}回で時間切れ。最後は「${p[0]}」と「${p[1]}」でした`}},
 mount(R,x){const f=frame(R,'kt_'),me=x.me,ot=x.names[1-me];let V=null,key='';const show=()=>{const v=V,l=v.L[v.L.length-1],K=[v.L.length,!!v.my,v.over].join();f.A.replaceChildren(el('div',{className:'dh'},el('b',{},`${v.c+(v.over?0:1)}回目${v.m?` / ${v.m}回`:''}`)));
   if(K!==key){key=K;f.W.className='kb_ kc_';const free=!l,go=()=>{const w=i.value.trim();if(!nm(w)){i.focus();return}if(V.L.some(p=>p.some(z=>nm(z)===nm(w)))){toast('一度出た言葉は、使えません');return}x.send({t:'w',v:w})},i=inp({placeholder:free?'好きな言葉':'間にある言葉は？',maxLength:40},go);const first=!v.fr&&v.L.length===1;f.W.replaceChildren(l?el('div',{className:'kv'+(v.over&&v.hit?' hit_':'')},el('div',{},first?'':ava(me),el('b',{},l[me])),el('i',{},v.over&&v.hit?'＝':'＋'),el('div',{},first?'':ava(1-me),el('b',{},l[1-me]))):el('p',{className:'kp'},'好きな言葉を、同時に出します'),v.over?'':v.my?el('div',{className:'kw'},`「${v.my}」`):el('div',{className:'ask'},i,btn('決める',go,{className:'go'})),el('div',{className:'kg_'},...v.L.slice(0,-1).slice(-6).reverse().map(p=>el('span',{},`${p[me]} ＋ ${p[1-me]}`))));
    f.H.replaceChildren(v.c&&!v.over?btn('書き方がちがうだけで、同じ言葉だった',()=>x.send({t:'eq'}),{id:'kE'}):'')}
   const e=$('kE');if(e)e.disabled=!!v.my||v.rd;f.say(v.over?'':v.my?`${ot}の言葉を待っています`:v.rd?`${ot}は、もう決めました`:l?'このふたつの間にある言葉を、相談なしで':'')};
  return{off(){},update(v,fast){const p=V;V=v;show();if(p&&!fast&&p.q!==v.q)snd(v.over?v.hit?'win':'uh':v.L.length>p.L.length?'pair':'tick');return wait(fast?0:v.over?1300:0)}}}})}
}
