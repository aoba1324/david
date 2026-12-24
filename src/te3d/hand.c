// 手を立体で描く（距離関数）。 usage: hand view W H scale cx cy out.rgba  < 1行=1コマの形
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
#define v3(a,b,c) ((V){a,b,c})
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float s){return v3(a.x*s,a.y*s,a.z*s);}static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(V a){return sqrtf(dot(a,a));}static inline V nor(V a){return mul(a,1/len(a));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static inline float mx(float a,float b){return a>b?a:b;}static inline float mn(float a,float b){return a<b?a:b;}
static inline float sst(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline float smin(float a,float b,float k){float h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;}
static inline float g1(float x,float s){x/=s;return expf(-x*x);}
static inline float cap(V p,V a,V b,float ra,float rb,float*t){V d=sub(b,a),q=sub(p,a);float h=cl(dot(q,d)/dot(d,d),0,1);*t=h;return len(sub(q,mul(d,h)))-(ra+(rb-ra)*h);}
typedef struct{V j[4],d[3],n[3],l;float r[4],L[3],cv;V c;float R;}F; // 関節・向き・甲側・横
static F f[5];static float SPL=1,HY=0;
static const float PI=3.14159265f;
static void finger(F*g,V b,float phi,float L0,float L1,float L2,float r0,float r1,float r2,float r3,float c,float th0){
 // c 0=のばす 1=にぎる
 float a[3]={th0+c*88*PI/180,(6+c*96)*PI/180,(4+c*56)*PI/180},t=0;g->j[0]=b;g->L[0]=L0;g->L[1]=L1;g->L[2]=L2;g->r[0]=r0;g->r[1]=r1;g->r[2]=r2;g->r[3]=r3;g->cv=c;for(int i=0;i<4;i++)g->r[i]*=1+c*(i==0?.05f:i==1?.10f:i==2?.15f:.13f);phi*=(1-c*.95f)*SPL;b.x*=1-.05f*c;
 V s=v3(sinf(phi),cosf(phi),0),z=v3(0,0,1);g->l=cross(s,z);
 for(int i=0;i<3;i++){t+=a[i];g->d[i]=add(mul(s,cosf(t)),mul(z,-sinf(t)));g->n[i]=add(mul(s,sinf(t)),mul(z,cosf(t)));g->j[i+1]=add(g->j[i],mul(g->d[i],g->L[i]));}}
static void bound(F*g){g->c=mul(add(add(g->j[0],g->j[1]),add(g->j[2],g->j[3])),.25f);g->R=0;for(int i=0;i<4;i++)g->R=mx(g->R,len(sub(g->j[i],g->c))+g->r[i]+.1f);}
// 親指の形 0:にぎる 1:手のひらにたおす 2:ひらく 3:上に立てる 4:上でたおす
static const float TP[8][9]={{-.44,.68,-.58, .26,.46,-.85, .97,.10,-.14},{-.16,.80,-.58, .48,.80,-.36, .60,.79,.05},{-.67,.71,-.22, -.45,.89,-.10, -.36,.93,.03},{-.80,.50,-.34, -.97,.16,-.18, -.98,-.06,.10},{-.66,.60,-.46, -.24,.78,-.62, .10,.86,-.55},{-.50,.72,-.48, .02,.84,-.54, .66,.68,-.32},{-.38,.70,-.60, .60,.40,-.70, .96,.14,-.20},{-.52,.80,-.32, -.02,.98,-.20, .10,.99,-.04}};
static void thumb(const float w[8]){F*g=&f[4];float L[3]={4.55,3.60,2.62},r[4]={1.45,1.16,1.03,.80};g->j[0]=v3(-2.2,1.9,-.7);for(int i=0;i<4;i++)g->r[i]=r[i];g->cv=0;
 for(int i=0;i<3;i++){V d=v3(0,0,0);for(int k=0;k<8;k++)d=add(d,mul(nor(v3(TP[k][i*3],TP[k][i*3+1],TP[k][i*3+2])),w[k]));g->d[i]=nor(d);g->L[i]=L[i];g->j[i+1]=add(g->j[i],mul(g->d[i],L[i]));}
 // つめの向き：手のひらと反対
 V o=v3(0,0,0);static const float N[8][3]={{.05,.35,-.93},{-.35,.1,-.93},{-.45,-.2,.87},{-.1,-.95,.3},{-.98,.05,-.2},{-.93,.1,.30},{0,.15,-.98},{-.85,0,.5}};for(int k=0;k<8;k++)o=add(o,mul(v3(N[k][0],N[k][1],N[k][2]),w[k]));
 for(int i=0;i<3;i++){V n=sub(o,mul(g->d[i],dot(o,g->d[i])));g->n[i]=nor(n);}g->l=cross(g->d[2],g->n[2]);bound(g);}
static float lineD(float x,float y,const float*P,int n){float m=9;for(int i=0;i<n-1;i++){float ax=P[i*2],ay=P[i*2+1],bx=P[i*2+2]-ax,by=P[i*2+3]-ay,h=cl(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by),0,1),dx=x-ax-bx*h,dy=y-ay-by*h;m=mn(m,sqrtf(dx*dx+dy*dy));}return m;}
static const float LF[]={-3.6,6.9,-2.2,6.7,-1.0,5.6,-.55,4.0,-.7,2.2,-1.0,1.0},HD[]={-3.6,7.0,-1.6,6.6,.6,5.7,2.6,4.4},HT[]={3.9,6.9,2.2,6.7,.4,7.2,-.9,8.1,-1.3,8.8};
static float LA=1,L1[64],L2_[64],L3[64];static void crv(const float*P,int n,float*o){for(int i=0;i<25;i++){float t=i/24.f*(n-1);int k=t;if(k>n-2)k=n-2;t-=k;for(int q=0;q<2;q++){float a=P[(k?k-1:0)*2+q],b=P[k*2+q],c=P[k*2+2+q],d=P[(k+2<n?k+2:n-1)*2+q];o[i*2+q]=.5f*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);}}}
static int DET;static float grv; // みぞの深さ（色にも使う）
static float handD(V p){float t,d;
 // 手のひら：中手骨を なめらかにつなぐ
 V W=v3(-.4,.6,-.1);float pm=cap(p,W,f[0].j[0],1.72,1.12,&t);pm=smin(pm,cap(p,v3(-.1,.6,0),f[1].j[0],1.7,1.13,&t),1.1);pm=smin(pm,cap(p,v3(.5,.6,-.05),f[2].j[0],1.6,1.08,&t),1.1);pm=smin(pm,cap(p,v3(1.0,.7,-.15),f[3].j[0],1.55,.98,&t),1.1);
 pm=smin(pm,cap(p,v3(2.05,1.75,-.62),v3(2.98,6.5,-.42),1.62,1.04,&t),1.5); // 小指球
 pm=smin(pm,cap(p,v3(-2.3,6.7,-.62),v3(2.4,6.4,-.62),1.0,.92,&t),1.2);pm=smin(pm,cap(p,v3(-1.4,1.55,-.55),v3(1.7,1.45,-.55),1.38,1.42,&t),1.1);
 if(LA>0)pm=smin(pm,cap(p,v3(-2.2,8.45,-.52),v3(2.3,7.95,-.58),.80f*LA+.1f,.76f*LA+.1f,&t),1.5);
 {V q=v3(p.x/1.18f,p.y,(p.z+.1f)/.88f);float w=cap(q,v3(-.05,-6,0),v3(.0,.5,0),1.5,1.98,&t)*.88f;pm=smin(pm,w,1.0);
  /* まん中のくぼみ */ if(p.z<0){V h=v3((p.x-.15f)/1.05f,(p.y-4.5f)/1.25f,p.z+4.95f);pm=-smin(-pm,len(h)-3.78f,1.0);}}
 F*T=&f[4];float th0=cap(p,T->j[0],T->j[1],1.88,1.2,&t);pm=smin(pm,th0,1.3);{V A=add(mul(T->j[0],.25f),mul(T->j[1],.75f)),B=add(f[0].j[0],v3(.25,-2.3,-.55));pm=smin(pm,cap(p,A,B,.80,.95,&t),1.2);}float th1=cap(p,T->j[1],T->j[2],T->r[1],T->r[2],&t);
 float fg=99;
 for(int i=0;i<4;i++){F*g=&f[i];float bd=len(sub(p,g->c))-g->R;if(bd>1.2f){fg=mn(fg,bd);continue;}
  float t0,t1,t2,a=cap(p,g->j[0],g->j[1],g->r[0],g->r[1],&t0),b=cap(p,g->j[1],g->j[2],g->r[1]*1.0f,g->r[2],&t1),c;
  // 指先は少し平たく
  {V q=sub(p,g->j[2]);float nn=dot(q,g->n[2]);V p2=add(p,mul(g->n[2],nn*.10f));c=cap(p2,g->j[2],g->j[3],g->r[2],g->r[3],&t2);}
  // 指の腹のふくらみ
  float e=smin(a,b,.28);e=smin(e,c,.22);
  {float tq,k=.13f*(1-.4f*g->cv);V A=sub(g->j[0],mul(g->n[0],k)),B=sub(g->j[1],mul(add(g->n[0],g->n[1]),k*.55f)),C=sub(g->j[2],mul(add(g->n[1],g->n[2]),k*.55f)),D=sub(add(g->j[2],mul(g->d[2],g->L[2]*.90f)),mul(g->n[2],k*.9f));
   float v=cap(p,A,B,g->r[0]*.97f,g->r[1]*.985f,&tq);v=smin(v,cap(p,B,C,g->r[1]*.985f,g->r[2]*.995f,&tq),.22);v=smin(v,cap(p,C,D,g->r[2]*.995f,g->r[3]*1.03f,&tq),.22);e=smin(e,v,.16);
   for(int j=1;j<3;j++){V q=sub(p,g->j[j]);float u=dot(q,g->d[j]),w=dot(q,g->n[j])/g->r[j];e-=.030f*g1(u,.40)*sst(-.1,.8,w);}}
  pm=smin(pm,a,.55f*(1-.45f*g->cv));fg=i?smin(fg,e,.07):e;}
 for(int i=0;i<3;i++){F*a=&f[i],*b=&f[i+1];float df=fabsf(a->cv-b->cv),k=1-mx(a->cv,b->cv);if(df>.5f)continue;float q=.55f+.75f*k;V A=add(a->j[0],mul(a->d[0],q)),B=add(b->j[0],mul(b->d[0],q-(i==2?.1f:0)));A.z-=.42f;B.z-=.42f;pm=smin(pm,cap(p,A,B,.46f*(1-df*2),.44f*(1-df*2),&t),.65);}
 float bt=len(sub(p,T->c))-T->R;float tt=99;if(bt<1.2f){float t2;V q=sub(p,T->j[2]);float nn=dot(q,T->n[2]);V p2=add(p,mul(T->n[2],nn*.14f));float c=cap(p2,T->j[2],T->j[3],T->r[2],T->r[3],&t2);tt=smin(th1,c,.3);{V m=add(T->j[2],mul(T->d[2],T->L[2]*.50f));m=sub(m,mul(T->n[2],.14f));V q=sub(p,m);float a=dot(q,T->d[2])/1.35f,v=dot(q,T->l)/1.06f,w=dot(q,T->n[2])/.86f;tt=smin(tt,(sqrtf(a*a+v*v+w*w)-1.0f)*.86f,.5);}{V q=sub(p,T->j[1]);float u=dot(q,T->d[1])/T->L[1];tt+=.07f*g1(u-.55f,.25);}pm=smin(pm,th1,.7);}else tt=bt;
 d=smin(pm,fg,.09);d=smin(d,tt,.07);
 return d;}
static float hsh(int a,int b,int c){unsigned h=a*374761393u+b*668265263u+c*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffff)/65535.f;}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define H(i,j,k) hsh(x+i,y+j,z+k)
 float q=(H(0,0,0)*(1-a)+H(1,0,0)*a)*(1-b)+(H(0,1,0)*(1-a)+H(1,1,0)*a)*b,r=(H(0,0,1)*(1-a)+H(1,0,1)*a)*(1-b)+(H(0,1,1)*(1-a)+H(1,1,1)*a)*b;return q*(1-c)+r*c;}
// 細かいしわ・つめ。kind 0=肌 1=つめ
static float nail(V p,F*g,float*e){V q=sub(p,g->j[2]);float u=dot(q,g->d[2])/(g->L[2]+g->r[3]),v=dot(q,g->l)/g->r[3],n=dot(q,g->n[2]);if(n<0.1f||g->cv>.72f){*e=9;return 9;}{float tt;if(cap(p,g->j[2],g->j[3],g->r[2],g->r[3],&tt)>.16f||fabsf(dot(q,g->l))>g->r[2]*1.05f){*e=9;return 9;}}float U=(u-.70f)/.27f,Vv=v/.70f;float k=powf(fabsf(U),2.7f)+powf(fabsf(Vv),2.7f);*e=U;return k;}
static float det(V p){float w=0;for(int i=0;i<5;i++){F*g=&f[i];if(len(sub(p,g->c))-g->R>.3f)continue;
  for(int j=(i==4?2:0);j<3;j++){V q=sub(p,g->j[j]);float u=dot(q,g->d[j]),n=dot(q,g->n[j]),lt=dot(q,g->l);V m=j?nor(add(g->n[j],g->n[j-1])):g->n[0];V ax=j?nor(add(g->d[j],g->d[j-1])):g->d[0];float s=dot(q,ax);float R=g->r[j];
   if(fabsf(s)>1.1f||len(q)>R+.6f)continue;float op=1-g->cv;
   float br=.35f+.9f*ns(v3(p.x*2.3f+i*7,p.y*2.3f,p.z*2.3f));
   if(j){float dn=sst(.25,.95,dot(q,m)/R),wv=1.5f*ns(v3(lt*2.2f+i*5,s*2.f,j*3.f));w+=.013f*dn*op*g1(s,.36)*(.5f+.5f*sinf(s*15+wv*2.2f))*br;
     float vl=sst(.40,1.0,-dot(q,m)/R);w+=(.0062f*(1-.6f*g->cv)*g1(s+.05f*cosf(lt*2.3f)+.06f*wv,.055)+(j==1?.0052f:.002f)*op*g1(s-.20f+.05f*wv,.05))*sst(.10,.8,-dot(q,m)/R)*br;}
   else{float vl=sst(.35,1.,-n/R);w+=.005f*vl*op*g1(u-1.55f+.05f*lt*lt,.06)*br;}}}
 if(p.z<-.3f&&p.y>.5f&&p.y<9.5f&&LA>0){float a=sst(-.3,-.9,p.z)*LA,k=.45f+.75f*ns(mul(p,1.7f)),en=sst(.7,1.9,p.y);w+=a*k*(.0135f*g1(lineD(p.x,p.y,L1,25),.07)*en+.0105f*g1(lineD(p.x,p.y,L2_,25),.065)+.0115f*g1(lineD(p.x,p.y,L3,25),.065));
   for(int i=0;i<3;i++){float X=(f[i].j[0].x+f[i+1].j[0].x)*.5f+.12f*sinf(p.y*3+i);w+=a*.0055f*g1(p.x-X,.06)*sst(6.9,7.5,p.y)*sst(9.2,8.5,p.y)*k;}
   // 親指の付け根に走る、ごく細かい線
   w+=a*.004f*sst(.55,.85,ns(v3(p.x*1.1f+3,p.y*1.1f,1)))*(.5f+.5f*sinf((p.x*.8f+p.y)*9+3*ns(mul(p,2.f))));}
 // 手の甲：骨へのびる すじ と、うっすら浮いた血管
 if(p.z>-.2f&&p.y>.8f&&p.y<9.6f){float up=sst(-.2,.5,p.z),u=(p.y-1)/8.f;for(int i=0;i<4;i++){V J=f[i].j[0];float x=J.x*(.30f+.70f*u)-.15f*(1-u),dd=p.x-x;float ft=sst(.05,.45,u)*sst(1.06,.90,u);w-=up*(.021f-.013f*f[i].cv)*ft*g1(dd,.20);w+=up*(.016f-.010f*f[i].cv)*ft*g1(fabsf(dd)-.62f,.30);}
   float vx=p.x+.9f*(ns(v3(p.y*.55f,2,3))-.5f);w-=up*.010f*sst(1.2,3.,p.y)*sst(8.2,6.4,p.y)*(g1(vx-1.75f+.12f*p.y,.14)+g1(vx+.15f-.10f*p.y,.13)*sst(5.2,4.,p.y)+g1(vx+1.9f-.05f*p.y,.12)*.7f);}
 // 手首のしわ
 if(p.z<0)w+=sst(-.5,-1.3,p.z)*(.012f*g1(p.y+.15f+.015f*p.x*p.x+.15f*(ns(v3(p.x*1.5f,0,0))-.5f),.11)+.009f*g1(p.y+.75f+.12f*(ns(v3(p.x*1.7f,5,0))-.5f),.10));
 return w;}
static float mapS(V p){float d=handD(p);if(DET&&d<.25f){float w=det(p);grv=w;d+=w;for(int i=0;i<5;i++){float e,k=nail(p,&f[i],&e);if(k<2.2f){d-=.018f*sst(1.12,.7,k);d+=.026f*g1(k-1.16f,.20);}}}return d;}
// そで
static float slv(V p){if(HY){float c=cosf(HY),s=sinf(HY);p=v3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}float y=p.y+1.55f;float a=1.18f,th=0;V q=v3(p.x/a,p.y,(p.z+.1f)/.95f);float r=sqrtf(q.x*q.x+q.z*q.z),ang=atan2f(q.z,q.x);
 float fold=.09f*sinf(p.y*2.1f+1.6f*sinf(ang*2+1))*sst(-1.9,-3.4,y)+.03f*sinf(ang*5+p.y)*sst(-1.5,-3,y);float R=2.95f+fold+.06f*sst(-1.7,-2.4,y);
 float cuff=(fabsf(r-2.86f)-.24f);cuff=mx(cuff,fabsf(y+.85f)-.85f);cuff=cuff-.10f;
 cuff+=.035f*g1(y+1.35f,.05)+.012f*sinf(ang*60)*g1(y+1.35f,.07);
 float body=mx(fabsf(r-R+.12f)-.16f,y+1.55f)-.08f;return mn(cuff,body)*.8f;}
// 顔（人形ふう）。yw=左右 pt=上下
static float yw,pt;static int HM;static V HP;
static float ell(V p,V c,V r){V q=sub(p,c);V a=v3(q.x/r.x,q.y/r.y,q.z/r.z);float k=len(a);V b=v3(a.x/r.x,a.y/r.y,a.z/r.z);return k<1e-3f?-mn(r.x,mn(r.y,r.z)):k*(k-1)/len(b);}
static V rotH(V p){V q=sub(p,v3(0,-3.5f,0));float c=cosf(-yw),s=sinf(-yw);q=v3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);c=cosf(pt);s=sinf(pt);q=v3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);return add(q,v3(0,-3.5f,0));}
static float headD(V w){V p=rotH(w);HP=p;float ax=fabsf(p.x),t;V a=v3(ax,p.y,p.z);
 float sk=ell(p,v3(0,1.2,0),v3(5.9,6.1,5.7));sk=smin(sk,ell(p,v3(0,-1.6,.9),v3(4.9,4.3,4.6)),1.6);sk=smin(sk,ell(a,v3(2.9,-1.5,3.1),v3(2.1,1.9,1.9)),1.2);
 sk=smin(sk,ell(p,v3(0,-.75,5.62),v3(.62,.55,.75)),.55);
 float ear=ell(a,v3(5.75,-.2,-.3),v3(.75,1.5,1.05));ear=-smin(-ear,ell(a,v3(6.5,-.1,.15),v3(.5,.95,.6)),.3);sk=smin(sk,ear,.35);
 {float m=(p.y+2.75f-.075f*p.x*p.x);sk+=.16f*g1(m,.13)*sst(1.75,1.35,ax)*(p.z>2);sk-=.10f*g1(m+.42f,.35)*sst(1.5,.4,ax)*(p.z>2);}
 float nk=cap(w,v3(0,-9.6,-.6),v3(0,-4.2,-.6),2.25,2.15,&t);sk=smin(sk,nk,.8);
 // 髪
 float cp=ell(p,v3(0,1.75,-.55),v3(6.75,6.55,6.45));float zz=p.x*.95f+.6f;zz-=floorf(zz);float fr=p.y-(2.55f+.012f*p.x*p.x+.55f*powf(fabsf(2*zz-1),.8f)*(1-.05f*ax));float face=mx(mx(-(p.z-.9f),-9),ax-5.7f);
 float open=mx(fr,-(p.z-1.2f-.12f*mx(p.y,-3)));open=mx(open,ax-5.35f);float ha=-smin(-cp,open,.5f);ha=mx(ha,-(p.y+2.9f+.5f*sinf(ax*1.4f)));(void)face;
 {float an=atan2f(p.x,mx(p.z,-20)+0.01f);ha+=.055f*sinf(an*19+.8f*sinf(p.y*.9f))+.03f*sinf(an*41+p.y*.7f);}
 for(int q=-1;q<=1;q+=2)ha=smin(ha,cap(p,v3(q*5.6f,2.6,1.6),v3(q*5.55f,-1.9,1.9),.85,.35,&t),.5);
 float ey=ell(a,v3(2.15,.15,5.16),v3(.70,.95,.42));float br=cap(a,v3(1.45,1.98,5.52),v3(2.95,1.90,4.98),.20,.13,&t);
 float d=sk;HM=0;if(ha<d){d=ha;HM=1;}if(ey<d){d=ey;HM=2;}if(br<d){d=br;HM=3;}
 return d*.8f;}
static float shl(V p){float t;V q=v3(p.x,p.y*1.0f,p.z*1.25f);float b=cap(q,v3(-4.6,-13.2,-.6),v3(4.6,-13.2,-.6),3.9,3.9,&t);float nk=cap(p,v3(0,-9.9,-.6),v3(0,-8.2,-.5),3.3,2.95,&t);b=smin(b,nk,1.2);float in=cap(p,v3(0,-9,-.6),v3(0,-3,-.5),2.72,2.72,&t);b=mx(b,-in);b=mx(b,p.y+7.6f)-.12f;b+=.03f*g1(p.y+8.5f,.07);return b*.75f;}
static float map(V p,int mode){if(mode>=3)return mode==4?shl(p):mode==3?headD(p):mn(headD(p),shl(p));return mode==1?slv(p):mode==2?mn(mapS(p),slv(p)):mapS(p);}
static V RR,UU,DD;
static int trace(V o,float c[3],int mode){float t=0,d=0;int hit=0;for(int i=0;i<110&&t<44;i++){V p=add(o,mul(DD,t));DET=0;d=map(p,mode);if(d<.012f){hit=1;break;}t+=d*.88f;}if(!hit)return 0;
 DET=1;for(int i=0;i<3;i++){V p=add(o,mul(DD,t));t+=map(p,mode)*.8f;}
 V p=add(o,mul(DD,t));float h=.02f;V n=v3(0,0,0);static const float K[4][3]={{1,-1,-1},{-1,-1,1},{-1,1,-1},{1,1,1}};for(int i=0;i<4;i++){V k=v3(K[i][0],K[i][1],K[i][2]);n=add(n,mul(k,map(add(p,mul(k,h)),mode)));}n=nor(n);
 float gv=0;int hd=mode>=3,cloth=mode==1||mode==4||(mode==5&&shl(p)<headD(p))||(mode==2&&slv(p)<mapS(p));if(!cloth&&!hd){mapS(p);gv=grv;}DET=0;int mt=0;V hp=p;if(hd&&!cloth){headD(p);mt=HM;hp=HP;}
 V L=nor(add(add(mul(RR,-.55f),mul(UU,.80f)),mul(DD,-.80f))),L2=nor(add(add(mul(RR,.9f),mul(UU,-.1f)),mul(DD,-.45f)));
 // 影（やわらかく）
 int om=hd?5:mode==1?1:2;float sh=1,s=.12f;V po=add(p,mul(n,.05f));for(int i=0;i<34&&s<16;i++){float q=map(add(po,mul(L,s)),om);sh=mn(sh,.5f+.5f*q/(.13f*s+.02f));if(sh<0)break;s+=cl(q,.07,1.2);}sh=mx(sh,0);sh=sh*sh*(3-2*sh);
 float ao=0,w=1;for(int i=1;i<=5;i++){float q=.10f*i*i*.55f+.05f;ao+=w*(q-map(add(p,mul(n,q)),om));w*=.62f;}ao=cl(1-.85f*ao,0,1);
 float nl=dot(n,L),nv=mx(-dot(n,DD),0),up=.5f+.5f*dot(n,UU),fr=powf(1-nv,3);V H=nor(sub(L,DD));float nh=mx(dot(n,H),0);
 if(cloth){float b=.74f,k=ns(mul(p,9))*.05f-.025f;float I=.40f*(.6f+.4f*up)*ao+.62f*mx(nl,0)*sh+.10f*mx(dot(n,L2),0)*ao+.10f*fr*ao;I=(b+k)*I;c[0]=c[1]=c[2]=I;return 2;}
 // 肌の色
 float base[3]={.835f,.545f,.400f};float red=0;
 if(hd){float ax=fabsf(hp.x);red=.95f*expf(-((ax-3.3f)*(ax-3.3f)+(hp.y+1.35f)*(hp.y+1.35f))/2.6f)*(hp.z>0)+.35f*g1(len(sub(hp,v3(0,-.8f,6))),.9)+.5f*(ax>5.6f);float m=hp.y+2.75f-.075f*hp.x*hp.x;if(hp.z>2){float k=sst(1.8,1.3,ax);red+=.55f*g1(m+.3f,.4)*sst(1.5,.7,ax);gv=.17f*g1(m,.12)*k;}red+=.30f*(ns(mul(p,1.3f))-.5f);red=cl(red,-.2,1.1);base[0]*=1+.02f*red;base[1]*=1-.20f*red;base[2]*=1-.20f*red;float gr=cl(gv*9,0,1);base[0]*=1-.18f*gr;base[1]*=1-.36f*gr;base[2]*=1-.40f*gr;}
 else{// ds：1＝甲側、0＝腹側。いちばん近い骨の向きで決める
  float ds=sst(-.95,.25,p.z),sw=.30f*sst(10.5,8.8,p.y)+.004f,sa=ds*sw;float jr=0,pr=0;
  {for(int i=0;i<5;i++){F*g=&f[i];for(int j=(i==4?1:0);j<3;j++){V dd=g->d[j],q=sub(p,g->j[j]);float h=cl(dot(q,dd)/g->L[j],0,1.25f);V c=sub(q,mul(dd,h*g->L[j]));float R=g->r[j]+(g->r[j+1]-g->r[j])*mn(h,1),e=len(c)-R;{float a=sst(-.42,.42,dot(c,g->n[j])/R),k=j?1:i==4?.7f:sst(.15,.60,h),wt=expf(-7*cl(e+.12f,0,6))*k;sa+=a*wt;sw+=wt;}
     // 関節の甲は赤茶色、指の腹は赤み
     float jd=len(sub(p,add(g->j[j],mul(g->n[j],g->r[j]*.7f))));jr+=(j==0?.55f*(.6f+.4f*g->cv):j==1?.75f:.40f)*g1(jd,j==0?1.0f:.72f);}
     float td=len(sub(p,add(g->j[3],mul(g->n[2],-g->r[3]*.6f))));pr+=.95f*g1(td,1.05f);float md=len(sub(p,add(add(g->j[1],mul(g->d[1],g->L[1]*.5f)),mul(g->n[1],-g->r[1]*.8f))));pr+=.30f*g1(md,.95f);}}
  ds=sa/sw;
  float m1=ns(mul(p,.75f)),m2=ns(mul(p,2.1f)),m3=ns(mul(p,6.f));
  // ひら：親指の付け根・小指側・指の付け根が赤く、まん中は白っぽい
  float pl=sst(.2,-.8,p.z)*sst(10,8.6,p.y)*sst(-.2,1.2,p.y);pr+=pl*(.62f*g1(len(v3((p.x+2.6f)*.8f,(p.y-3.6f)*.62f,0)),1.55f)+.60f*g1(len(v3((p.x-2.7f)*.9f,(p.y-3.6f)*.5f,0)),1.35f)+.50f*g1(p.y-8.1f,.85));pr+=.42f*(m2-.5f)+.30f*(m1-.5f)+.12f*(m3-.5f);pr-=pl*.55f*g1(len(v3((p.x-.5f)*.75f,(p.y-4.9f)*.7f,0)),1.2f);pr+=pl*.22f*sst(.55,.8,ns(v3(p.x*1.9f+9,p.y*1.4f,4)));pr=cl(pr,-.45,1.15);
  jr=cl(jr+.28f*(m1-.5f)+.16f*(m2-.5f)+.10f*(m3-.5f),-.25,1.1);
  float B[3]={.745f,.475f,.335f},P0[3]={.880f,.605f,.475f};
  B[0]*=1-.05f*jr;B[1]*=1-.25f*jr;B[2]*=1-.24f*jr;P0[0]*=1+.005f*pr;P0[1]*=1-.33f*pr;P0[2]*=1-.30f*pr;
  if(p.z>-.2f&&p.y>1&&p.y<8.4f){float vx=p.x+.9f*(ns(v3(p.y*.55f,2,3))-.5f),v=sst(1.2,3.,p.y)*sst(8.2,6.4,p.y)*(g1(vx-1.75f+.12f*p.y,.22)+g1(vx+.15f-.10f*p.y,.20)*sst(5.2,4.,p.y)+.7f*g1(vx+1.9f-.05f*p.y,.20))*sst(.0,.6,p.z);B[0]*=1-.085f*v;B[1]*=1-.02f*v;B[2]*=1+.05f*v;}
  for(int q=0;q<3;q++)base[q]=P0[q]+(B[q]-P0[q])*ds;
  float gr=cl(gv*(16+18*(1-ds)),0,1);base[0]*=1-.13f*gr;base[1]*=1-.29f*gr;base[2]*=1-.30f*gr;
  /* 肌のこまかいむら */ float fn=ns(mul(p,13.f)),f2=ns(mul(p,27.f)),tx=1+(.055f*(fn-.5f)+.045f*(f2-.5f));for(int q=0;q<3;q++)base[q]*=tx;}
 float gl=hd?.10f:.075f,pw=hd?22:16,nk=0;if(mt==1){float a=.8f+.5f*ns(v3(hp.x*4,hp.y*.6f,hp.z*4));base[0]=.105f*a;base[1]=.058f*a;base[2]=.040f*a;gl=.16f;pw=30;}else if(mt==2){base[0]=.030f;base[1]=.018f;base[2]=.015f;gl=1.5f;pw=150;}else if(mt==3){base[0]=.12f;base[1]=.065f;base[2]=.045f;gl=.03f;}if(!hd)for(int i=0;i<5;i++){float e,k=nail(p,&f[i],&e);if(k<1.25f&&handD(p)<.06f){float m=sst(1.12,.98,k);nk=mx(nk,m);float N[3]={.865f,.560f,.475f};float tip=sst(.80,.93,e+0*k),lu=sst(-.55,-.80,e);for(int q=0;q<3;q++){float cc=N[q];cc+=( (q==0?.93f:q==1?.80f:.70f)-cc)*mx(tip*.62f,lu*.28f);base[q]+=(cc-base[q])*m;}float ed=g1(k-1.12f,.13);base[0]*=1-.09f*ed;base[1]*=1-.19f*ed;base[2]*=1-.20f*ed;}}
 if(nk>.1f){gl=.075f+.13f*nk;pw=16+34*nk;}
 // 光が肌の中を回りこむ感じ：赤ほど広く
 float wr[3]={.42f,.20f,.13f},I[3];for(int q=0;q<3;q++){float a=mx((nl+wr[q])/(1+wr[q]),0);float ss=powf(sh,q==0?.62f:q==1?.95f:1.1f);float A=powf(ao,q==0?.72f:q==1?1.12f:1.3f);
  float sky[3]={.50f,.47f,.48f},bou[3]={.36f,.27f,.24f};I[q]=(bou[q]+(sky[q]-bou[q])*up)*A+.86f*a*ss*(q==0?1.0f:q==1?.97f:.92f)+.10f*mx(dot(n,L2),0)*A;}
 float sp=gl*powf(nh,pw)*(pw+8)/30*sh+.09f*fr*(.4f+.6f*up)*ao;
 if(mt==2){sp=fr*.05f;V e=v3(fabsf(hp.x)-2.15f+(hp.x>0?.24f:-.24f),hp.y-.56f,0);if(e.x*e.x+e.y*e.y<.062f)sp=1.2f;e=v3(fabsf(hp.x)-2.15f-(hp.x>0?.22f:-.22f),hp.y+.25f,0);if(e.x*e.x+e.y*e.y<.014f)sp=.5f;}for(int q=0;q<3;q++)c[q]=base[q]*I[q]+sp;return 1;}
static float srgb(float x){x=mx(x,0);x=x*(1+x*.12f)/(1+x*.28f);x*=1.06f;return x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;}
int main(int c,char**v){int W=atoi(v[2]),H=atoi(v[3]);float S=atof(v[4]),cx=atof(v[5]),cy=atof(v[6]);int sl=c>7?atoi(v[7]):0;
 crv(LF,6,L1);crv(HD,4,L2_);crv(HT,5,L3);char vw=v[1][0];if(vw=='B'){DD=nor(v3(.04,.20,-1));UU=v3(0,1,0);}else if(vw=='P'){DD=nor(v3(-.10,.12,1));UU=v3(0,1,0);}else if(vw=='H'){DD=v3(0,-.05,-1);DD=nor(DD);UU=v3(0,1,0);}else{DD=nor(v3(.42,-.34,1));UU=v3(-1,0,0);}
 UU=nor(sub(UU,mul(DD,dot(UU,DD))));RR=cross(DD,UU);
 float P[14];unsigned char*o=malloc(W*H*4);V D0=DD,U0=UU,R0=RR;
 while(1){for(int i=0;i<14;i++)if(scanf("%f",P+i)!=1)return 0; // 人さし 中 薬 小 の曲げ, 親指5種の重み
  SPL=P[12];finger(&f[0],v3(-2.95,8.95,.02),-.105f,4.35,2.55,1.80,1.06,.95,.84,.70,P[0],0);finger(&f[1],v3(-.95,9.35,.20),-.02f,4.75,2.95,1.92,1.08,.97,.86,.72,P[1],0);finger(&f[2],v3(1.05,9.05,.10),.065f,4.40,2.80,1.90,1.03,.91,.81,.69,P[2],0);finger(&f[3],v3(2.90,8.10,-.18),.165f,3.45,2.00,1.68,.92,.80,.71,.60,P[3],0);for(int i=0;i<4;i++)bound(&f[i]);thumb(P+4);yw=P[0];pt=P[1];HY=P[13];{float c=cosf(HY),s=sinf(HY);
#define RT(v) v3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c)
 DD=RT(D0);UU=RT(U0);RR=RT(R0);}LA=cl(1-(P[0]+P[1]+P[2]+P[3])*.5f,0,1);
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float A=0,C[3]={0,0,0};for(int k=0;k<4;k++){static const float J[4][2]={{.125,.375},{.625,.125},{.375,.875},{.875,.625}};float X=(x+J[k][0]-W*.5f)/S+cx,Y=-(y+J[k][1]-H*.5f)/S+cy;V og=add(add(mul(RR,X),mul(UU,Y)),mul(DD,-24));float col[3];int h=trace(og,col,sl==6?2:sl==7?5:sl);if(sl>=6&&h==2)h=0;if(h){A+=.25f;for(int q=0;q<3;q++)C[q]+=.25f*srgb(col[q]);}}
   unsigned char*u=o+(y*W+x)*4;for(int q=0;q<3;q++)u[q]=A?cl(C[q]/A*255+.5f,0,255):0;u[3]=A*255+.5f;}
  fwrite(o,1,W*H*4,stdout);fflush(stdout);}}
