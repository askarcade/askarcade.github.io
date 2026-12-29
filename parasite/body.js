/* The sleeper, the bed and the blanket, in millimetres. Shared by the sculpting script and by the game (for flying into things). */
(function(g){
const hyp=Math.hypot,mx=Math.max,mn=Math.min;
const sm=(a,b,k)=>{const h=mx(k-Math.abs(a-b),0)/k;return mn(a,b)-h*h*k*.25};
const S=[];/* [ax,ay,az,bx,by,bz,r1,r2,k] */
const cap=(o,a,b,r1,r2,k=20)=>o.push([...a,...b,r1,r2??r1,k]);
/* ---- hand, palm towards -x, fingers up; curl per finger ---- */
function handParts(curl,spread,arm){const o=[],F=(z,y,len,sp,cu,r)=>{let p=[0,y,z],a=.06+curl*.35,q=p;cap(o,[4,y-34,z*.72],p,r*1.15,r*1.12,9);for(let i=0;i<3;i++){const s=sp*spread,d=[-Math.sin(a),Math.cos(a)*Math.cos(s),Math.cos(a)*Math.sin(s)],L=len*[.44,.31,.25][i];q=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L];cap(o,p,q,r*(1.02-i*.07),r*(.95-i*.075),4);p=q;a+=(cu+curl)*(i?.9:1)}};
 F(-31,40,74,-.30,.16,8.8);F(-10.5,47,86,-.09,.12,9.6);F(11,46,81,.10,.13,9.4);F(31,37,64,.33,.19,8.0);
 cap(o,[3,-36,-20],[2,34,-26],17,14,14);cap(o,[3,-38,0],[2,38,-4],18,14,14);cap(o,[3,-36,18],[2,34,20],17,13,14);
 cap(o,[-3,-28,-26],[-12,-4,-46],16,13,14);cap(o,[-12,-4,-46],[-18-curl*8,20,-60],12.5,10.5,8);cap(o,[-18-curl*8,20,-60],[-22-curl*14,40,-65],10.5,8.6,6);
 cap(o,[6,-44,0],[12,-85,4],27,25,18);if(arm)cap(o,[12,-85,4],[26,-arm,16],25,41,18);return o}
/* ---- head on its right cheek, ear up, face towards -z ---- */
const H=[];
cap(H,[792,100,22],[752,100,-6],76,74,30);cap(H,[800,98,-14],[770,98,-34],66,60,30);cap(H,[712,92,-40],[674,88,-62],44,31,26);cap(H,[660,88,-74],[656,88,-80],19,18,16);
cap(H,[778,120,-76],[778,76,-76],14,14,18);cap(H,[748,96,-90],[720,96,-112],7,11,12);cap(H,[717,106,-104],[717,86,-104],7,7,7);cap(H,[699,108,-88],[699,82,-88],8,8,8);cap(H,[688,106,-86],[688,84,-86],8,8,7);cap(H,[712,112,-74],[712,84,-74],25,25,16);cap(H,[722,128,-58],[716,120,-44],26,28,24);
cap(H,[706,84,22],[560,76,24],57,63,34);
const E0=[752,170,16],ear=(a,b,r1,r2,k=5)=>cap(H,[E0[0]+a[0],E0[1]+a[2],E0[2]+a[1]],[E0[0]+b[0],E0[1]+b[2],E0[2]+b[1]],r1,r2,k);
{const cr=(P,n)=>{const o=[];for(let i=0;i<=n;i++){const f=Math.min(P.length-1.0001,i/n*(P.length-1)),a=Math.floor(f),u=f-a,p=[P[Math.max(0,a-1)],P[a],P[a+1],P[Math.min(P.length-1,a+2)]];o.push([0,1,2,3].map(k=>.5*(2*p[1][k]+(p[2][k]-p[0][k])*u+(2*p[0][k]-5*p[1][k]+4*p[2][k]-p[3][k])*u*u+(3*p[1][k]-p[0][k]-3*p[2][k]+p[3][k])*u*u*u)))}return o},run=(P,n,k)=>{const o=cr(P,n);for(let i=0;i<n;i++)ear(o[i],o[i+1],o[i][3],o[i+1][3],k)};
 // plate, rolled rim, inner fold, tragus, lobe
 for(const[u,v,u2,v2,r_]of[[24,3,16,10,5],[16,10,4,13,5.5],[4,13,-8,11,5.5],[-8,11,-20,5,5],[20,-4,24,3,4.5]]){ear([u,v,1],[u2,v2,2],r_+2,r_+2,8);ear([u*.95,v*1.0,4],[u2*.95,v2*1.05,5],r_*.72,r_*.72,6)}
 run([[2,-7,1,2.6],[9,-14,3,3.2],[21,-14,5,3.5],[31,-6,7,3.6],[32,6,9,3.5],[25,17,10,3.4],[12,22,11,3.2],[-3,21,10.5,3.1],[-15,15,9,3.2],[-24,8,7,3.8]],34,3);
 run([[23,-3,6,2.2],[19,5,8,2.7],[9,11,9,3],[-3,12,9,3],[-12,8,8,3],[-17,1,7,2.8]],18,4);ear([-5,-12,0],[-7,-9,5],4.6,3.6,6);ear([-24,5,4],[-31,0,3],5.6,5.4,6)}
const carve=[[E0[0]+3,E0[1]+11,E0[2]+0,8.5],[E0[0]-5,E0[1]+7,E0[2]-1,7],[E0[0]-3,E0[1]+1,E0[2]-4,5]];
/* ---- back, arms, foot ---- */
const B=[];
cap(B,[560,78,24],[505,84,160],64,60,40);cap(B,[560,66,-10],[500,58,-160],62,60,40);cap(B,[540,74,60],[260,66,60],82,86,50);cap(B,[540,70,-60],[260,64,-60],80,86,50);
cap(B,[505,84,165],[330,60,335],53,42,34);cap(B,[330,60,335],[430,54,402],45,42,24);cap(B,[430,54,402],[548,42,482],42,28,26);
const W0=[548,42,482],D=[.828,0,.561],HP=handParts(.30,.75,0);/* resting hand, palm down */
const F=[];
cap(F,[-430,72,-86],[-800,62,-92],60,37,30);cap(F,[-800,62,-92],[-838,76,-92],35,31,26);cap(F,[-838,74,-92],[-948,44,-112],29,25,22);cap(F,[-838,70,-92],[-955,42,-78],27,25,22);cap(F,[-945,42,-116],[-950,40,-70],22,23,20);
[[-72,15,46],[-90,11,44],[-104,10,40],[-117,9.4,35],[-129,8.6,28]].forEach(([z,r,l],i)=>{cap(F,[-950,36,z*.97-3],[-960-l*.6,30-i*.4,z],r*.92,r*.9,10);cap(F,[-960-l*.6,30-i*.4,z],[-960-l,31,z-1],r,r*.96,5)});
const ev=(L,x,y,z,d=1e3)=>{for(let i=0;i<L.length;i++){const s=L[i],bx=s[3]-s[0],by=s[4]-s[1],bz=s[5]-s[2],px=x-s[0],py=y-s[1],pz=z-s[2],q=bx*bx+by*by+bz*bz,t=q?mn(1,mx(0,(px*bx+py*by+pz*bz)/q)):0;d=sm(d,hyp(px-bx*t,py-by*t,pz-bz*t)-(s[6]+(s[7]-s[6])*t),s[8])}return d};
function head(x,y,z){let d=ev(H,x,y,z);for(const c of carve){const e=c[3]-hyp(x-c[0],y-c[1],z-c[2]);d=-sm(-d,-e,4)}
 /* closed eyelids, mouth line */ const g=(a,b,w,k)=>{const bx=b[0]-a[0],by=b[1]-a[1],px=x-a[0],py=y-a[1],t=mn(1,mx(0,(px*bx+py*by)/(bx*bx+by*by))),e=hyp(px-bx*t,py-by*t);if(z<-60)d+=k*Math.exp(-e*e/(w*w))};g([694,112],[694,80],1.8,2.6);g([752,136],[755,110],1.9,1.8);return d}
const rest=(x,y,z)=>{const X=x-W0[0],Z=z-W0[2],l=X*D[0]+Z*D[2];return ev(HP,y-29,l-52,X*D[2]-Z*D[0])};
function body(x,y,z){let d=1e3;if(x>380&&z<330)d=head(x,y,z);if(x>150)d=sm(d,ev(B,x,y,z),24);if(x>480&&z>380)d=sm(d,rest(x,y,z),12);if(x<-500)d=mn(d,ev(F,x,y,z));return d}
/* ---- cloth, as heights ---- */
const G=(v,w)=>Math.exp(-v*v/(w*w)),hx=z=>185*st(-40,-190,z),st=(a,b,x)=>{const t=mn(1,mx(0,(x-a)/(b-a)));return t*t*(3-2*t)},ridge=v=>{const q=Math.sin(v),a=Math.sqrt(q*q+.03)-.17;return Math.max(0,1-a*(2-a))};
const drop=(z,x)=>{const e=mx(0,Math.abs(z)-690);return -mn(520,e*e*.06+e*.6)};
function sheet(x,z){let y=6*ridge(x*.011+z*.006+Math.sin(z*.013)*.8)*G(z-250,420)+5*ridge(z*.016-x*.004+1)+3*Math.sin(x*.021+z*.017);
 const u=(x-845)/212,v=z/345,p=mx(0,1-u*u*u*u)*mx(0,1-v*v*v*v*v*v);let h=104*Math.pow(p,.42)-(60*G(x-765,125)*G(z+5,125))-22*G(x-690,70)*G(z-10,80);if(p>0){h+=(7*ridge(Math.atan2(z,x-765)*5+hyp(x-765,z)*.008)*G(hyp(x-765,z)-150,90)+3*Math.sin(z*.04+x*.02))*mn(1,p*2);y=mx(y,h)}return y+drop(z,x)-(x>1040?(x-1040)*2:0)}
function blanket(x0,z){const x=x0-hx(z),tx=st(470,380,x);let b=176*st(470,330,x)*G(z,205)*st(-900,-60,x)+62*st(470,330,x)*G(z,150)*st(-200,120,x);const l=st(-20,-320,x)*st(-905,-790,x);b+=58*G(x0-520,95)*G(z+165,85);b=mx(b,l*128*(G(z+88,74)+.86*G(z-96,80)));
 b=b*.93+10*Math.sin(x*.012+1)*G(z,260);const f=ridge(z*.012+x*.0075+1.1*Math.sin(x*.0062+z*.004)),f2=ridge(x*.014-z*.0085+1.3*Math.sin(z*.009)),f3=ridge(z*.027-x*.011+Math.sin(x*.013)*1.4);
 const hem=16*G(x-428,20)*tx;return 13*tx+b+(26*f*f+17*f2*f2+8*f3*f3)*(.35+.65*(1-G(z,170)))*st(455,360,x)+hem+3*Math.sin(x*.05+z*.03)+drop(z,x)*1.02+(x>455?-60*(x-455)/20:0)-(x0<-1050?(-1050-x0)*1.4:0)}
const cloth=(x,z)=>x>1090||x<-1120||Math.abs(z)>760?-1e4:mx(sheet(x,z),x<470+hx(z)?blanket(x,z):-1e4);
/* satin sleep mask with a strap */
const mask=(x,y,z)=>{const d=head(x,y,z),a=mx(Math.abs(x-764)-30+.0035*(y-98)*(y-98)*.35,z+44-.25*Math.abs(y-98)),b=Math.abs(x-783-(z+40)*.10)-7.5;return mx(d-3.4+.5*Math.sin(x*.55+y*.12)*(z<-40?1:0),mn(a,b))};
g.BODY={footEv:(x,y,z)=>ev(F.slice(1),x,y,z),hx,mask,head,body,sheet,blanket,cloth,handParts,ev,E0,W0,D,sm};
})(typeof window==='undefined'?globalThis:window);
