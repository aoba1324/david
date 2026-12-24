import subprocess as sp,numpy as np,sys
from PIL import Image
def R(view,W,H,S,cx,cy,rows,sl=0):
    rows=[(list(r)+[0]*12)[:12]+[1,0] if len(r)<14 else r for r in rows]
    t='\n'.join(' '.join(map(str,r)) for r in rows);h=len(rows)//2 or 1
    ps=[sp.Popen(['./hand',view,str(W),str(H),str(S),str(cx),str(cy),str(sl)],stdin=sp.PIPE,stdout=sp.PIPE) for _ in range(2 if len(rows)>1 else 1)]
    import threading;out=[None]*2
    def g(i,rr):out[i]=ps[i].communicate(('\n'.join(' '.join(map(str,r)) for r in rr)+'\n').encode())[0]
    T=[threading.Thread(target=g,args=(i,rows[i::len(ps)])) for i in range(len(ps))];[x.start() for x in T];[x.join() for x in T]
    F=[None]*len(rows)
    for i in range(len(ps)):
        a=np.frombuffer(out[i],np.uint8).reshape(-1,H,W,4)
        for k,q in enumerate(range(i,len(rows),len(ps))):F[q]=a[k]
    return F
if __name__=='__main__':
    fist=[1,1,1,1,1,0,0,0,0]
    X=[('B',[fist,[0,1,1,1,1,0,0,0,0],[0,0,0,0,0,1,0,0,0],[0,0,0,0,0,0,1,0,0]]),('P',[fist,[0,0,1,1,1,0,0,0,0],[0,0,0,0,0,0,1,0,0]])]
    im=[]
    for v,r in X:im+=R(v,240,352,14,(-1 if v=='B' else 1),8.7,r,2)
    im2=R('T',340,260,16,-1.5,2.8,[[1,1,1,1,0,0,0,1,0],[1,1,1,1,0,0,0,0,1]],2)
    c=Image.new('RGB',(240*4,352*2+260),'#4aa58c')
    for i,a in enumerate(im):
        a=Image.fromarray(a);c.paste(a,(i%4*240,i//4*352),a)
    for i,a in enumerate(im2):
        a=Image.fromarray(a);c.paste(a,(i*350,704),a)
    c.save('t.png')
