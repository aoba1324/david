/* ===== 札のすべり =====
   画面を作り直しても、同じ札が前にあった場所から今の場所まで、なめらかに動いて見えるようにする */
{const S=$('stage'),Q='.nc,.gi,.mkc,.ic,.yc,.dm_>b,.dt>b';let P=new Map(),id=null;const run=new WeakMap(),key=e=>e.classList[0]+'|'+(e.closest('.gi')?e.className.split(' ')[1]:'')+(e.style.getPropertyValue('--k')||'')+e.textContent.trim(),
snap=()=>{const M=new Map();for(const e of S.querySelectorAll(Q)){if(e.classList.contains('em'))continue;const r=run.get(e)||e.getBoundingClientRect();if(!r.width)continue;const k=key(e);M.has(k)||M.set(k,[]);M.get(k).push({e,x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,r})}return M},
play=(o,f,ms,dl)=>{const e=o.e;run.set(e,o.r);const a=e.animate(f,{duration:ms,delay:dl||0,easing:'cubic-bezier(.25,.85,.3,1)',fill:'backwards'});a.onfinish=a.oncancel=()=>run.delete(e)},
go=()=>{const g=X&&X.id;if(!g){P=new Map();id=null;return}const N=snap(),first=id!==g||!P.size;id=g;if(!calm&&!document.hidden){const sb=S.querySelector('.sea.by_'),hb=S.querySelector('#kA .hn_'),A=sb||hb||$('kA')||$('iO'),ar=A&&A.getBoundingClientRect();let n=0;for(const[k,L]of N){const O=(P.get(k)||[]).slice();
 /* 動いていない札を先に組にして、残りを近い順に結ぶ */
 const R=L.filter(o=>{const j=O.findIndex(q=>q.e===o.e||Math.hypot(q.x-o.x,q.y-o.y)<3);if(j<0)return true;O.splice(j,1);return false});
 for(const o of R){if(o.e.getAnimations().length)continue;if(O.length){O.sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y));const q=O.shift(),dx=q.x-o.x,dy=q.y-o.y;if(Math.hypot(dx,dy)>9)play(o,[{transform:`translate(${dx}px,${dy}px) scale(${q.w/o.w})`},{transform:'none'}],Math.min(420,250+Math.hypot(dx,dy)*.5))}
  else if(first)play(o,[{transform:'translateY(26px)',opacity:0},{transform:'none',opacity:1}],300,Math.min(420,n++*28));
  else{const hand=o.e.closest('#kH,#iH,#kC,.dm_'),dx=hand?34:ar?(ar.left+ar.width/2-o.x)*(sb||hb?1:.5):0,dy=hand?-46:ar?(ar.top+ar.height/2-o.y)*(sb||hb?1:.6):-40;play(o,[{transform:`translate(${dx}px,${dy}px) scale(.9)`,opacity:0},{opacity:1,offset:.45},{transform:'none',opacity:1}],360)}}}}P=N};
new MutationObserver(go).observe(S,{childList:true,subtree:true});addEventListener('resize',()=>{if(X)requestAnimationFrame(()=>{P=snap()})})}
