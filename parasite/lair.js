/* PARASITE Build 7: the Blood Bank (saved progress, prices, levels) and the 3D cave it lives in. */
window.BANK=(()=>{
  const KEY='parasite-save';
  /* c = price in ml of each level */
  const MUT=[
    {k:'roll', n:'Barrel Roll', c:[60], d:['Red wings. Steer sideways and dash to spin through a swat unharmed.']},
    {k:'agile',n:'Agile Wings', c:[60,140,280], d:['Bigger wings. Turn and recharge dash 15% faster.','Turn and recharge dash 30% faster.','Turn and recharge dash 45% faster.']},
    {k:'sting',n:'Proboscis',c:[60,130,240,400],steps:['Razor','Long','Twin','Two heads'],d:['A razor-sharp stinger. Drink 20% faster.','A longer stinger. Drink 40% faster.','A second proboscis. Drink 80% faster.','A second head. Two mouths drink 120% faster and bank 25% more blood.']},
    {k:'belly',n:'Big Belly',   c:[70,160,320], d:['Swollen belly. 15% more blood from every bite.','30% more blood from every bite.','45% more blood from every bite.']},
    {k:'numb', n:'Venom Veins', c:[70,160,320], d:['Glowing veins. Bites go unnoticed 0.6 seconds longer.','Bites go unnoticed 1.2 seconds longer.','Bites go unnoticed 1.8 seconds longer.']},
    {k:'flip', n:'Backflip',    c:[150], d:['Burning eyes. Steer up or down and dash to loop past a swat.']},
    {k:'shell',n:'Thick Shell', c:[220], d:['Black armor. One extra life each hunt.']}];
  /* the skill tree: each row opens after 2 more points in its branch */
  const TREE=[
    {n:'Speed',s:[['quick','Quick Wings',3,'Fly 5% faster per rank.'],['wind','Second Wind',3,'Dash recharges 10% faster per rank.'],['show','Showoff',3,'Stunts pay 20% more blood per rank.'],['after','After-burner',3,'Dash goes 15% farther per rank.'],['bullet','Bullet Time',1,'Dash at the last moment of a swat and the world slows down.']]},
    {n:'Stealth',s:[['buzz','Soft Buzz',3,'12% more time between swats per rank.'],['feet','Light Feet',3,'Bites go unnoticed 0.3 seconds longer per rank.'],['slow','Slow Hands',3,'Swats wind up 10% slower per rank.'],['shadow','Shadow',3,'Swats have 8% less reach per rank.'],['ghost','Ghost',1,'The first swat that would hit you each hunt passes right through.']]},
    {n:'Bloodlust',s:[['deep','Deep Bite',3,'5% more blood per rank.'],['fast','Fast Straw',3,'Drink 8% faster per rank.'],['vein','Rich Veins',3,'Bite spots hold 10% more blood per rank.'],['hoard','Hoarder',3,'Keep 10% more of your blood when squashed, per rank.'],['frenzy','Frenzy',1,'Every third bite in a hunt gives double blood.']]}];
  const S={v:1,blood:0,total:0,xp:0,hunts:0,mut:{},sk:{}},num=x=>Number.isFinite(+x)&&+x>0?Math.floor(+x):0;
  try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of['blood','total','xp','hunts'])S[k]=num(o[k]);for(const m of MUT)S.mut[m.k]=Math.min(m.c.length,num(o.mut&&o.mut[m.k]));for(const b of TREE)for(const[k,,x]of b.s)S.sk[k]=Math.min(x,num(o.sk&&o.sk[k]))}catch{}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
  const MAX=25,need=L=>120+60*(L-1);
  const level=(xp=S.xp)=>{let L=1;while(L<MAX&&xp>=need(L)){xp-=need(L);L++}return{L,into:xp,need:need(L),max:L>=MAX}};
  const mu=k=>S.mut[k]||0,sk=k=>S.sk[k]||0,cost=m=>m.c[mu(m.k)],spent=b=>TREE[b].s.reduce((a,x)=>a+sk(x[0]),0),used=()=>spent(0)+spent(1)+spent(2),pts=()=>Math.max(0,level().L-1-used()),RESET=100;/* undefined once fully grown */
  const FREE=['roll','agile','sting'],fresh=()=>MUT.every(m=>!mu(m.k)),free=k=>fresh()&&FREE.includes(k);
  return{fresh,free,S,MUT,TREE,RESET,mu,sk,cost,level,spent,used,pts,
    open:(b,r)=>spent(b)>=r*2,
    learn(b,r){const x=TREE[b].s[r];if(!pts()||spent(b)<r*2||sk(x[0])>=x[2])return false;S.sk[x[0]]=sk(x[0])+1;save();return true},
    reset(){if(!used()||S.blood<RESET)return false;S.blood-=RESET;S.sk={};save();return true},
    keep:()=>.5+.1*sk('hoard'),
    /* how: 'win' banks everything plus a quarter, anything else banks half */
    deposit(ml,how,dodges){ml=Math.floor(ml);const got=how==='win'?ml+Math.round(ml*.25):Math.round(ml*(.5+.1*sk('hoard'))),a=level().L;S.blood+=got;S.total+=got;S.xp+=ml+25*dodges+(how==='win'?100:0);S.hunts++;save();return{ml,got,up:level().L-a}},
    buy(k){const m=MUT.find(x=>x.k===k),c=m&&cost(m);const f=free(k);if(!c||!f&&S.blood<c)return false;if(!f)S.blood-=c;S.mut[k]=mu(k)+1;save();return true},
    ready:()=>fresh()||pts()>0||MUT.some(m=>cost(m)&&S.blood>=cost(m)),
    goal(){return MUT.filter(m=>cost(m)>S.blood).sort((a,b)=>cost(a)-cost(b))[0]},
    next(){return MUT.filter(m=>cost(m)).sort((a,b)=>cost(a)-cost(b))[0]},
    fmt:n=>Math.floor(n).toLocaleString('en-US')+' ml'}})();

/* The lab under the resort, and the tunnel that drops into it. Built once per level load from the game's own helpers.
   Surfaces: 0 rock, 1 bank blood, 2 metal, 3 glass, 4 vein, 5 fungus, 6 slime, 7 screen, 8 blood tube, 9 green tank, 10 lamp, 11 control panel */
window.CAVE=(gl,prog,vao,V3,ENV,SHC)=>{
  const P=[],I=[],TAU=Math.PI*2;let seed=11;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rg=(a,b)=>a+(b-a)*rnd();
  const h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},
   n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(h(i,j,k),h(i+1,j,k),u),m(h(i,j+1,k),h(i+1,j+1,k),u),v),m(m(h(i,j,k+1),h(i+1,j,k+1),u),m(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v),w)},
   fb=(x,y,z)=>n3(x,y,z)*.55+n3(x*2.1,y*2.1,z*2.1)*.3+n3(x*4.3,y*4.3,z*4.3)*.15;
  const surf=(f,nu,nv,mat,uv)=>{const b=P.length/9,e=.003;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=i/nu,c=j/nv,p=f(a,c);let n=V3.n(V3.x(V3.s(f(a,c+e),f(a,c-e)),V3.s(f(a+e,c),f(a-e,c))));if(!n.every(Number.isFinite)||Math.hypot(...n)<.5)n=[0,1,0];P.push(...p,...n,mat,...(uv?uv(a,c):[a,c]))}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j,c=a+nv+1;I.push(a,a+1,c,c,a+1,c+1)}};
  const lathe=(c,prof,nu,nv,mat,uv,wob=0)=>surf((a,t)=>{const A=a*TAU,[r,y]=prof(t),k=1+wob*(fb(Math.cos(A)*2+c[0],y*.35,Math.sin(A)*2+c[2])-.5);return[c[0]+Math.cos(A)*r*k,c[1]+y,c[2]+Math.sin(A)*r*k]},nu,nv,mat,uv);
  const tube=(pts,r,mat,n=8,k=7)=>{const N=pts.length-1,at=t=>{t=Math.min(.9999,Math.max(0,t))*N;const i=Math.floor(t),f=t-i,q=k=>pts[Math.max(0,Math.min(N,k))],o=[];for(let k=0;k<3;k++){const[a,b,c,d]=[q(i-1)[k],q(i)[k],q(i+1)[k],q(i+2)[k]];o.push(.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f))}return o};let L=0;for(let i=0;i<40;i++)L+=Math.hypot(...V3.s(at((i+1)/40),at(i/40)));
   surf((a,b)=>{const c=at(a),d=V3.n(V3.s(at(a+.01),at(a-.01))),s=V3.n(V3.x(d,Math.abs(d[1])>.93?[1,0,0]:[0,1,0])),u=V3.x(s,d),q=typeof r==='function'?r(a):r;return V3.a(V3.a(c,s,Math.cos(b*TAU)*q),u,Math.sin(b*TAU)*q)},N*k,n,mat,a=>[a*L/9,0])};
  const box=(c,hs,yaw,mat)=>{const cs=Math.cos(yaw),sn=Math.sin(yaw),R=q=>[q[0]*cs+q[2]*sn,q[1],-q[0]*sn+q[2]*cs];for(const[a,u,v]of[[0,1,2],[1,2,0],[2,0,1]])for(const s of[-1,1]){const b=P.length/9;for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const o=[0,0,0],n=[0,0,0];o[a]=s*hs[a];n[a]=s;o[u]=p*hs[u];o[v]=q*hs[v];P.push(...V3.a(c,R(o)),...R(n),a===2?mat:2,(a===2?p:0)*.5+.5,(a===2?q:0)*.5+.5)}I.push(b,b+1,b+2,b,b+2,b+3)}};
  const ringY=(c,R,r,mat,n=64)=>lathe(c,t=>[R+r*Math.cos(t*TAU),r*Math.sin(t*TAU)],n,12,mat);
  /* walls: a lumpy dome, open at the top where the tunnel comes in */
  const Q=1.30;surf((a,t)=>{const A=a*TAU,q=t*Q,r=46*Math.pow(Math.cos(q),.75),y=-14+56*Math.sin(q),X=Math.cos(A),Z=Math.sin(A),k=1+.42*(fb(X*2.4+3,y*.055,Z*2.4+3)-.5)*Math.min(1,(1-t)*5)+.05*Math.sin(A*22+fb(X*3,y*.1,Z*3)*8)*(1-t);return[X*r*k,y+2.5*(fb(X*3,t*4,Z*3)-.5)*Math.min(1,(1-t)*6),Z*r*k]},150,60,0);
  /* the tunnel */
  const YT=340,tc=y=>{const k=Math.min(1,Math.max(0,(y-48)/70)),e=k*k*(3-2*k);return[13*e*Math.sin(y*.031),y,11*e*Math.sin(y*.024+1.3)]};
  surf((a,t)=>{const y=39+(YT-39)*t,c=tc(y),A=a*TAU,X=Math.cos(A),Z=Math.sin(A),r=(12+5*Math.max(0,1-(y-39)/16))*(1+.5*(fb(X*1.7,y*.06,Z*1.7)-.5)*Math.min(1,(y-39)/8)+.05*Math.sin(y*.9));return[c[0]+X*r,y,c[2]+Z*r]},56,300,0);
  for(let i=0;i<60;i++){const y=rg(48,YT),c=tc(y),A=rnd()*TAU,r=rg(.35,1.2);const x=c[0]+Math.cos(A)*11.2,z=c[2]+Math.sin(A)*11.2;surf((a,t)=>[x+Math.cos(a*TAU)*Math.sin(.02+t*3.1)*r,y+Math.cos(.02+t*3.1)*r,z+Math.sin(a*TAU)*Math.sin(.02+t*3.1)*r],9,7,5)}
  for(let i=0;i<3;i++){const o=i/3*TAU+.6;tube(Array.from({length:26},(_,j)=>{const y=YT-j*(YT-44)/25,c=tc(y);return[c[0]+Math.cos(o+y*.006)*9.9,y,c[2]+Math.sin(o+y*.006)*9.9]}),.55,i?8:2,7,4)}
  /* slime on the cave floor */surf((a,t)=>{const A=a*TAU,r=.01+t*47;return[Math.cos(A)*r,-11,Math.sin(A)*r]},48,10,6);
  /* rocks and stone teeth */
  for(let i=0;i<16;i++){const a=rnd()*TAU,d=rg(24,38),s=rg(2,5);lathe([Math.cos(a)*d,-11.6,Math.sin(a)*d],t=>[s*Math.sin(.02+t*3.1)*1.2,s*.8*Math.cos(t*3.1)],18,12,0,null,.9)}
  for(let i=0;i<40;i++){const a=rnd()*TAU,d=rg(20,38),L=rg(5,15),r=rg(.7,2),y=-14+56*Math.sin(Math.acos(Math.min(1,Math.pow(d/46,1/.75))))+3;lathe([Math.cos(a)*d,y,Math.sin(a)*d],t=>[r*Math.pow(1-t,1.3)*(1+.18*Math.sin(t*26+i))+.02,-t*L],14,22,0,null,.35)}
  /* the operating platform: iron deck, lit rim, drum below */
  lathe([0,0,0],t=>t<.4?[.01+8.2*t/.4,-.02]:t<.5?[8.2+(t-.4)*4,-(t-.4)*3]:t<.6?[8.6,-.3-(t-.5)*9]:t<.7?[8.6-(t-.6)*14,-1.2]:[7.2-1.6*Math.sin((t-.7)/.3*3.1),-1.2-(t-.7)/.3*10.5],72,50,2);
  ringY([0,-.62,0],8.62,.17,10,72);ringY([0,.05,0],5.6,.09,10,60);for(let i=0;i<12;i++){const a=i/12*TAU;lathe([Math.cos(a)*7.4,0,Math.sin(a)*7.4],t=>[.30*Math.cos(t*1.5),.22*Math.sin(t*1.5)],8,4,2)}
  /* the halo over the patient: iron ring, lamp, three arms to the roof */
  const HY=13.2;ringY([.3,HY,0],5.2,.55,2);ringY([.3,HY-.5,0],4.5,.20,10);for(let i=0;i<3;i++){const a=i/3*TAU+.5;tube([[.3+Math.cos(a)*5.2,HY,Math.sin(a)*5.2],[Math.cos(a)*8,HY+5,Math.sin(a)*8],[Math.cos(a)*12,HY+16,Math.sin(a)*12],[Math.cos(a)*18,HY+27,Math.sin(a)*18]],.38,2)}
  /* the Blood Bank: glass tank, iron bands, iron base with a control panel */
  const T=[-19,-9,-17],R=6.2,HT=24;
  const vat=(T,R,HT)=>{lathe([T[0],T[1],T[2]],t=>t<.3?[(R+1.5)*t/.3,.5]:t<.5?[R+1.5,.5-(t-.3)*8]:[R+1.5+1.4*(t-.5)*2,-1.1-(t-.5)*3],48,14,2);const band=(y,r,k)=>ringY([T[0],T[1]+y,T[2]],r,k,2);band(.7,R+.15,.5);band(HT*.36,R+.1,.2);band(HT*.68,R+.1,.2);band(HT,R*.80,.5);for(let i=0;i<5;i++){const a=i/5*TAU+.3,x=Math.cos(a)*(R+.25),z=Math.sin(a)*(R+.25);tube([[T[0]+x,T[1]+.6,T[2]+z],[T[0]+x,T[1]+HT*.4,T[2]+z],[T[0]+x,T[1]+HT*.8,T[2]+z],[T[0]+x*.8,T[1]+HT,T[2]+z*.8]],.18,2)}
   lathe([T[0],T[1]+HT,T[2]],t=>t<.6?[R*.8*Math.cos(t/.6*1.3),2.2*Math.sin(t/.6*1.3)]:[R*.21+.3*(t>.7?1:0),2.1+(t-.6)*4],36,16,2)};
  vat(T,R,HT);const TB=T[1]+.7,TH=HT*.86,fluid=(T,R,TB,TH,mat,id)=>{surf((a,t)=>[T[0]+Math.cos(a*TAU)*(R-.3),TB+t*TH,T[2]+Math.sin(a*TAU)*(R-.3)],48,28,mat,(a,t)=>[t,id]);surf((a,t)=>[T[0]+Math.cos(a*TAU)*(R-.3)*t,TB+TH,T[2]+Math.sin(a*TAU)*(R-.3)*t],48,6,mat,()=>[1,id])};fluid(T,R,TB,TH,1,0);
  /* specimen tanks */
  const GT=[[-7.5,-10,-29],[5.5,-10,-30],[-33,-10,-3],[21,-10,-17]],GR=3.6,GH=15;GT.forEach((g,i)=>{vat(g,GR,GH);fluid(g,GR,g[1]+.7,GH*.9,9,i)});
  /* cabinets with switches and lights */
  box([-9,-6.4,-18],[3.2,4.6,1.5],.15,11);box([10.5,-6.4,-19],[3.2,4.6,1.5],-.45,11);box([17.5,-7,-8],[2.6,4,1.5],-1.15,11);box([-29,-7,-9],[2.4,4,1.5],.6,11);
  /* monitors on arms. The picture is drawn by the game, see lab() in core.js */
  const mon=(c,w,hh,yaw,pit,id)=>{const cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),X=[cs,0,-sn],Z=[sn*cp,-sp,cs*cp],Y=V3.x(Z,X),at=(x,y,z)=>V3.a(V3.a(V3.a(c,X,x),Y,y),Z,z);surf((a,b)=>{const x=(a-.5)*2,y=(.5-b)*2;return at(x*w,y*hh,.42-.18*(x*x+y*y))},14,10,7,(a,b)=>[(a+id)*.5,b]);
   /* case */const rr=(t,k)=>{const A=t*TAU,s=v=>Math.sign(v)*Math.pow(Math.abs(v),.28);return[s(Math.cos(A))*(w+k),s(Math.sin(A))*(hh+k)]};surf((a,t)=>{const k=t<.3?.02:t<.6?.42:t<.75?.42:.1,z=t<.3?.12:t<.6?.62:t<.75?-.7:-1.9,q=rr(a,k),f=t>.95?.02:1;return at(q[0]*f,q[1]*f,z)},56,20,2);tube([at(0,hh*.3,-1.7),at(0,hh+2,-3),at(0,hh+9,-3.4),at(0,hh+30,-7)],.34,2)};
  mon([3.6,8.4,-10.5],3.3,2.4,.24,.10,0);mon([-5.4,11.2,-12.5],3.1,2.25,.48,.12,1);
  /* blood line: bank to halo, then hoses into the patient. Hose ends sit on his back */
  const top=[T[0],T[1]+HT+3.4,T[2]];tube([top,[T[0]+.6,T[1]+HT+7,T[2]+.8],[T[0]+7,T[1]+HT+7.4,T[2]+6],[-6.5,HY+3.2,-6.5],[-3.4,HY+.6,-3.6]],.80,8,12,9);for(const q of[[top,1.1]])lathe(q[0],t=>[q[1],t*.9-.45],20,4,2);
  const PORT=[[1.45,3.22,0],[.30,3.42,.42],[.20,3.42,-.42],[-.95,3.52,0],[-1.95,3.36,.2]];PORT.forEach((q,i)=>{const a=[.2,1.5,-1.4,2.5,3.6][i],e=[.3+Math.cos(a)*5,HY-.3,Math.sin(a)*5],o=[q[0]*1.1+Math.cos(a)*2.4,q[1]+3.6+i*.35,q[2]+Math.sin(a)*2.4];tube([e,[e[0]*.92,HY-3.2,e[2]*.92],o,[q[0]+(o[0]-q[0])*.22,q[1]+1.25,q[2]+(o[2]-q[2])*.22],q],t=>.20-.05*t,8,10,9);lathe([q[0],q[1]-.10,q[2]],t=>[.27*(1-t*.35),t*.42],14,3,2)});
  /* green feed lines along the back wall */for(const[g,b]of[[GT[0],[-9,-3,-19]],[GT[1],[10.5,-3,-20]],[GT[3],[17.5,-4,-9]]])tube([[g[0],g[1]+GH+2.6,g[2]],[g[0]*.9+b[0]*.1,g[1]+GH+6,g[2]*.8+b[2]*.2],[g[0]*.4+b[0]*.6,b[1]+10,g[2]*.45+b[2]*.55],[b[0],b[1]+4,b[2]],[b[0],b[1],b[2]]],.36,5,8);
  /* fungus on the walls */for(const c of[[27,-7,-22],[-39,-6,-16],[-24,-8,-32],[33,-7,2]])for(let i=0;i<10;i++){const r=rg(.6,1.7),x=c[0]+rg(-3.4,3.4),y=c[1]+rg(-3,2.4),z=c[2]+rg(-3.4,3.4);surf((a,t)=>[x+Math.cos(a*TAU)*Math.sin(.02+t*3.1)*r,y+Math.cos(.02+t*3.1)*r*1.2,z+Math.sin(a*TAU)*Math.sin(.02+t*3.1)*r],12,9,5)}
  const nSolid=I.length;const pane=(T,R,HT)=>lathe([T[0],T[1]+.6,T[2]],t=>[t<.8?R:R*.80+R*.20*Math.cos((t-.8)/.2*1.57),t*(HT-.6)],56,26,3);for(const g of GT)pane(g,GR,GH);pane(T,R,HT);
  const v=vao(P,I,[3,3,3]),F=x=>'('+Number(x).toFixed(2)+')';
  const p=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 q;uniform mat4 vp;uniform float tm,lvl,flow,ph;out vec3 w,n0;out vec3 m;void main(){w=p;n0=n;m=q;
if(q.x>.5&&q.x<1.5)w.y=${F(TB)}+q.y*${F(TH)}*lvl+step(.99,q.y)*.12*sin(tm*1.9+p.x*1.3+p.z);
if(q.x>7.5&&q.x<8.5)w+=n*pow(.5+.5*sin(6.28318*(q.y-ph)),3.)*(.05+.17*flow);gl_Position=vp*vec4(w,1);}`,
`in vec3 w,n0,m;out vec4 o;uniform sampler2D nz,scr;uniform float tm,lvl,flow,ph,flash;uniform vec3 bugp;${ENV}${SHC}
float tri(vec3 p,vec3 b){return texture(nz,p.zy).r*b.x+texture(nz,p.xz).r*b.y+texture(nz,p.xy).r*b.z;}
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
/* bubbles that climb a tank: a = around, y = height */
float bub(vec2 q,float sp){float s=0.;for(int i=0;i<2;i++){float f=float(i);vec2 g=q*(1.+f*.8);float c=floor(g.x);g.y-=tm*sp*(.7+.6*hh(vec2(c,f)));vec2 id=floor(vec2(c,g.y)),u=fract(g)-.5;float r=hh(id+f*9.);if(r>.45){u-=(vec2(hh(id+3.),hh(id+7.))-.5)*.5;float d=length(u),R=.08+.16*fract(r*7.);s+=smoothstep(R,R*.75,d)*(.35+.9*smoothstep(R*.45,R,d));}}return s;}
void main(){vec3 v=eye-w;float dist=length(v);v/=dist;vec3 n=normalize(n0);if(dot(n,v)<0.)n=-n;vec3 g=n,b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
float k=floor(m.x+.5),h1_=tri(w/23.,b),h2_=tri(w/6.1+.3,b),h3_=tri(w/1.9+.7,b),H=h1_*1.6+h2_*.7+h3_*.16,r=.42,tun=smoothstep(37.,42.,w.y);vec3 al,em=vec3(0),F0=vec3(.045);float beat=pow(.5+.5*sin(tm*5.2-w.y*.35),4.);
if(k==3.){vec3 rf=reflect(-v,n);float f=.05+.75*pow(1.-abs(dot(n,v)),3.);vec3 c=env(rf,.08)*f*2.2+vec3(.30,.40,.38)*f*.30;o=vec4(c,.05+.20*f);return;}
if(k==7.){vec2 u=m.yz;vec3 t=texture(scr,u).rgb;t*=1.9;vec2 e=vec2(fract(u.x*2.),u.y);float ln=.80+.20*sin(u.y*520.);
 if(u.x>.5&&u.y>.70){float x=e.x,sw=fract(tm*.42),z=(x-.5)*9.+0.;float bt=fract(x*3.),y=.85-.10*(exp(-pow((bt-.5)*26.,2.))-.45*exp(-pow((bt-.57)*30.,2.))+.18*exp(-pow((bt-.3)*14.,2.)));float a=fract(sw-x);t+=vec3(.25,2.2,.65)*smoothstep(.014,.003,abs(u.y-y))*pow(1.-a,2.5)*step(.05,x)*step(x,.95);}
 vec3 c=t*ln+vec3(.006,.045,.018);c*=.9+.1*sin(tm*47.);c*=smoothstep(.0,.03,min(min(e.x,1.-e.x),min(e.y,1.-e.y)))*.8+.2;c+=env(reflect(-v,n),.1)*.05;c*=1.+flash*1.5;o=vec4(c,dist);return;}
if(k==10.){o=vec4(mix(vec3(1.5,1.8,1.65),vec3(.35,2.4,.65),min(1.,flow+step(w.y,2.)*.8))*(1.+flash*2.),dist);return;}
if(k==0.){al=mix(vec3(.050,.046,.042),vec3(.19,.155,.130),smoothstep(.30,.72,h1_*.5+h2_*.5));al=mix(al,vec3(.020,.075,.030),smoothstep(3.,-9.,w.y+h1_*9.)*.8);r=mix(.62,.24,smoothstep(.35,.65,h2_));
 float vn=smoothstep(.022,.0,abs(h1_-.5+.05*(h2_-.5)))*max(smoothstep(26.,4.,w.y),tun);al=mix(al,vec3(.30,.01,.01),vn);em+=vec3(.55,.028,.015)*vn*(.25+.9*beat);em+=vec3(.03,.55,.15)*al*3.*smoothstep(120.,38.,w.y)*tun;}
else if(k==1.){al=vec3(.20,.002,.002);F0=vec3(.012);em=vec3(.40,.003,.003)*(.55+.45*h2_)*(m.y>.995?1.5:.70+.6*m.y);float a=atan(w.z-${F(T[2])},w.x-${F(T[0])});em+=vec3(.75,.03,.02)*bub(vec2(a*${F(26/TAU)},w.y*.72),1.+2.5*flow)*.8*step(m.y,.995);r=.10;H=0.;}
else if(k==9.){vec2 cc=m.z<.5?vec2(${F(GT[0][0])},${F(GT[0][2])}):m.z<1.5?vec2(${F(GT[1][0])},${F(GT[1][2])}):m.z<2.5?vec2(${F(GT[2][0])},${F(GT[2][2])}):vec2(${F(GT[3][0])},${F(GT[3][2])});al=vec3(.01,.16,.04);em=vec3(.035,.62,.16)*(.45+.55*h2_)*(.55+.6*m.y);float a=atan(w.z-cc.y,w.x-cc.x);em+=vec3(.25,1.5,.5)*bub(vec2(a*${F(18/TAU)},w.y*.95),1.1)*.7*step(m.y,.995);
 /* something curled up in there */vec2 rt=normalize(vec2(v.z,-v.x));float X=dot(w.xz-cc,rt),Y=w.y+2.6+.5*sin(tm*.7+m.z*2.);float sp=.9*sin(Y*.75+m.z);float wd=1.15*smoothstep(4.6,2.5,abs(Y))*(.72+.28*abs(sin(Y*2.4)));float sil=smoothstep(wd+.45,wd-.15,abs(X-sp));sil=max(sil,smoothstep(1.5,1.1,length(vec2(X-sp*.6,Y-3.9))));em*=1.-.80*sil;em+=vec3(1.3,.20,.03)*smoothstep(.30,.14,length(vec2(X-sp*.6-.45,Y-4.1)))*(.6+.4*sin(tm*1.1+m.z*4.));r=.12;H=0.;}
else if(k==2.){al=mix(vec3(.085,.088,.092),vec3(.22,.085,.032),smoothstep(.50,.68,h2_*.7+h1_*.3)*.8);F0=vec3(.24,.24,.24);r=.34+.2*h3_;H*=.22;if(length(w.xz)<8.7&&w.y>-.3&&w.y<.05){float R_=length(w.xz),a=atan(w.z,w.x);float gr=max(smoothstep(.10,.04,abs(fract(R_*.62)-.5)),smoothstep(.06,.02,abs(fract(a*3.8197)-.5)));al*=1.-.75*gr;}}
else if(k==5.){float f=pow(1.-max(dot(n,v),0.),1.5);al=vec3(.05,.35,.10);em=mix(vec3(.30,2.0,.55),vec3(.02,.55,.14),f)*(.55+.25*sin(tm*1.3+w.x))*(.6+.7*h3_);r=.16;H*=.12;}
else if(k==6.){vec2 q=w.xz;al=vec3(.004,.055,.016);r=.06;float a=tm*.5;n=normalize(vec3(.05*sin(q.x*.5+a+sin(q.y*.4))+.03*sin(q.x*1.3-q.y*.9+a*1.7),1.,.05*cos(q.y*.55-a+sin(q.x*.35))+.03*cos(q.y*1.4+q.x*.7-a*1.4)));g=n;H=0.;em=vec3(.003,.055,.016)*(.3+1.4*h1_*h1_);}
else if(k==8.){float f=m.y-ph,s=pow(.5+.5*sin(6.28318*f),3.);al=vec3(.22,.004,.004);em=vec3(1.3,.012,.010)*(.10+s*(.42+1.6*flow));r=.09;F0=vec3(.022);H=0.;}
else if(k==11.){al=vec3(.07,.075,.075);r=.4;H*=.1;F0=vec3(.12);vec2 q=m.yz;vec2 G=vec2(q.x*7.,q.y*11.),id=floor(G),u=fract(G)-.5;if(q.x>.05&&q.x<.95&&q.y>.28&&q.y<.95){float hs=hh(id+floor(w.x)*0.);if(id.y==9.){float bar=step(fract(q.x*28.),.7)*step(q.x,.35+.5*abs(sin(tm*(1.3+3.*flow))));em=mix(vec3(.05,1.3,.35),vec3(1.6,.08,.04),step(.65,q.x))*bar;}else if(hs>.35){float on=step(.4,fract(hs*17.+floor(tm*(1.+3.*flow)+hs*9.)*.37));float d=length(u*vec2(1.,.8));em=(hs>.75?vec3(1.7,.10,.05):hs>.55?vec3(1.6,.75,.08):vec3(.08,1.5,.40))*smoothstep(.26,.18,d)*(.12+on);al=mix(al,vec3(.02),smoothstep(.36,.30,d));}}}
else{al=vec3(.3);}
if(H>0.){vec3 X=dFdx(w),Y=dFdy(w),r1=cross(Y,n),r2=cross(n,X);float d=dot(X,r1);n=normalize(abs(d)*n-sign(d)*(dFdx(H)*r1+dFdy(H)*r2)*smoothstep(95.,25.,dist)*.85);}
float nv=max(dot(n,v),.03);vec3 c=em;
/* operating lamp */{vec3 l=normalize(vec3(.10,1.,.06));float s=smoothstep(11.5,7.5,length(w.xz-l.xz*w.y)+h2_*2.)*(1.-smoothstep(12.,14.,w.y));if(dot(w-bugp,w-bugp)<220.)s*=shd(sb,lmb,w+g*.06,.006,ign(gl_FragCoord.xy));float nl=max(dot(n,l),0.);vec3 q=normalize(l+v);c+=vec3(3.3,4.0,3.75)*s*nl*(al/PI+F0*min(ggx(max(dot(n,q),0.),r*r),30.)*vis(nl,nv,r*r));}
/* green tanks, red bank, and a light that travels with him in the tunnel */vec3 LP[5]=vec3[5](vec3(0.,1.,-23.),vec3(24.,-2.,-14.),vec3(-30.,0.,2.),vec3(${F(T[0]+4)},${F(T[1]+9)},${F(T[2]+5)}),bugp+vec3(0.,3.,0.));for(int i=0;i<5;i++){vec3 L=LP[i]-w;float d2=dot(L,L);L/=sqrt(d2);vec3 C=i<3?vec3(.10,1.,.30)*150.:i==3?vec3(1.,.06,.03)*(110.+300.*lvl+600.*flow):vec3(.9,1.,.85)*(tun*330.+flash*900.);if(i==3&&(k==1.))continue;float a=1./(d2+26.),nl=clamp((dot(n,L)+.2)/1.2,0.,1.);vec3 q=normalize(L+v);c+=C*a*nl*(al/PI+F0*min(ggx(max(dot(n,q),0.),r*r),40.)*vis(max(nl,.01),nv,r*r));}
c+=al*mix(vec3(.05,.75,.22),vec3(.17,.18,.20),smoothstep(-.7,.6,n.y))*(.22+.9*exp(-max(w.y+11.,0.)/7.));float oc=.55+.6*h2_;c+=env(reflect(-v,n),r)*(F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.))*oc;
c=mix(c,mix(vec3(.010,.045,.022),vec3(.008,.02,.012),tun),1.-exp(-dist/mix(105.,70.,tun)));
/* haze under the lamp */{vec3 d=-v;vec2 e=eye.xz,f=d.xz;float t=clamp(-dot(e,f)/max(dot(f,f),1e-4),0.,dist),q=length(e+f*t);float y=eye.y+d.y*t;c+=vec3(.20,.34,.28)*exp(-q*q/30.)*smoothstep(-6.,8.,y)*(1.-smoothstep(12.,15.,y))*(.75+.5*texture(nz,vec2(y*.02-tm*.006,q*.03)).r)*.13*step(eye.y,30.);}
o=vec4(c,dist);}`);
  return{v,p,nSolid,n:I.length,T,mid:T[1]+HT*.5,tc,YT}};
