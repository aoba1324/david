import sys,json,math,os;from t import R
from PIL import Image
import numpy as np,cv2
os.makedirs('../asobi/site/te',exist_ok=True)
E=lambda x:max(0,min(1,x))
def S(x):x=E(x);return x*x*(3-2*x)
def mix(a,b,t):
    w=[0]*7;w[a]+=1-t;w[b]+=t;return w
B=[]
for i in range(41):
    n=i/8;f=[1-S(n-k) for k in range(4)]
    w=mix(5,1,S(n-2)) if n<3.5 else mix(1,2,S((n-4)*1));B.append(f+w)
P=[[1,1,1,1]+mix(0,2,0)]
for i in range(1,12):t=i/11;P.append([1-S(t*1.15-.15),1-S(t*1.15),1,1]+mix(0,6,S(t*1.2-.2)))
for i in range(1,12):t=i/11;P.append([1-S(t*1.25-d) for d in(.20,.14,.07,0)]+mix(0,2,S(t*1.3)))
T=[[1]*4+mix(4,3,S(i/10)) for i in range(11)]
H=[[0]*11]
for y,p in((0,.52),(.80,0),(0,-.55),(-.80,0)):
    for i in range(1,9):t=S(i/8);H.append([y*t,p*t]+[0]*9)
# 腕つき（パンパンバトル）：0 横向きの平手 →7 甲 / 8〜 銃 / 15〜 にぎる / 22〜 包む / 29〜 ひらく
def W8(a,b,t):
    w=[0]*8;w[a]+=1-t;w[b]+=t;return w
A=[[.02]*4+W8(7,7,0)+[.12,-1.5*(1-S(i/7))] for i in range(8)]
for i in range(1,8):t=S(i/7);A.append([.02*(1-t),t,t,t]+W8(7,2,t)+[.12+.88*t,0])
for i in range(1,8):t=S(i/7);A.append([.02+.98*t]*4+W8(7,5,t)+[.12,0])
for i in range(1,8):t=S(i/7);A.append([.02+x*t for x in(.30,.34,.38,.40)]+W8(7,1,t*.45)+[.12+.7*t,0])
for i in range(1,8):t=S(i/7);A.append([.02*(1-t)]*4+W8(7,2,t)+[.12+1.1*t,0])
out={}
for nm,v,W,Hh,sc,cx,cy,rows,cols,m,ms in(('a','B',270,585,18,-1.6,3.3,A,9,6,1),('b','B',292,480,20,-1.75,8.4,B,7,6,1),('p','P',292,480,20,1.75,8.4,P,6,6,1),('t','T',360,350,20,-2.0,2.2,T,4,6,1),('h','H',340,360,17.6,0,-1.55,H,6,7,4)):
    F=R(v,W,Hh,sc,cx,cy,rows,m);n=len(F);r=-(-n//cols);sh=Image.new('RGBA',(W*cols,Hh*r))
    for i,f in enumerate(F):sh.paste(Image.fromarray(f),(i%cols*W,i//cols*Hh))
    sh.save(f'../asobi/site/te/{nm}.webp',quality=80,alpha_quality=88,method=6)
    s=R(v,W,Hh,sc,cx,cy,rows[:1],ms)[0];a=s[...,3];g=s[...,0]/255/.80
    ov=np.zeros_like(s);d=np.where(g<1,1-g,(g-1)*1.6).clip(0,1);ov[...,:3]=np.where(g<1,0,255)[...,None];ov[...,3]=(d*a).astype(np.uint8)
    ys,xs=np.where(a>0);y0,x0=ys.min(),xs.min();y1,x1=ys.max()+1,xs.max()+1
    Image.fromarray(ov[y0:y1,x0:x1]).save(f'../asobi/site/te/{nm}s.webp',quality=85,alpha_quality=92,method=6)
    c=max(cv2.findContours((a>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len);c=cv2.approxPolyDP(c,.7,True)[:,0]
    out[nm]=dict(w=W,h=Hh,c=cols,n=n,r=r,s=[int(x0),int(y0),int(x1-x0),int(y1-y0)],d='M'+'L'.join(f'{x+.5:g} {y+.5:g}' for x,y in c)+'z');print(nm,n,os.path.getsize(f'../asobi/site/te/{nm}.webp'),flush=True)
json.dump(out,open('te.json','w'));print(len(json.dumps(out)))
