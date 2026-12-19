// Original illustrations for Polymer Atlas. All coordinates use the SVG view box.
function atlasDrawing(id, title, progress) {
  const blue='#155ac9',teal='#00877d',amber='#df7417',ink='#112951',gray='#506887',
    pale='#c6d8f2',mist='#eff5fc',sea='#c5e9e4',white='#fff',red='#cd4937';
  const {sin,cos,PI,exp,sqrt,atan2}=Math, tau=2*PI;
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const seq=(n,fn)=>list(n,i=>fn(i/(n-1),i));
  const loop=(n,fn)=>{for(let j=0;j<n;j++)fn(j)};
  const mix=(a,b,s)=>a+(b-a)*s;
  const pos=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
  const round=n=>Math.round(n*10)/10;
  const pts=a=>a.map(p=>p.map(round).join(',')).join(' ');
  let out='<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1600" viewBox="0 0 1000 800" role="img" aria-label="'+title+'">\n';
  function start(x,y=0,opacity=1){out+='<g transform="translate('+x+' '+y+')" opacity="'+opacity+'">\n'}
  function end(){out+='</g>\n'}
  function ellipse(x,y,rx,ry,c,b='none',w=0){out+='<ellipse cx="'+round(x)+'" cy="'+round(y)+'" rx="'+round(rx)+'" ry="'+round(ry)+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>\n'}
  function dot(x,y,r,c,b='none',w=0){ellipse(x,y,r,r,c,b,w)}
  function rect(x,y,w,h,r,c,b='none',s=0){out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+s+'"/>\n'}
  function path(p,c=blue,w=8,dash='',fill='none'){out+='<polyline points="'+pts(p)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>\n'}
  function poly(p,c){path(p,'none',0,'',c)}
  function line(x,y,u,v,c=blue,w=7,dash=''){path([[x,y],[u,v]],c,w,dash)}
  function txt(x,y,t,s=29,c=ink,b=700){out+='<text x="'+round(x)+'" y="'+round(y+s*.345)+'" text-anchor="middle" font-family="Arial, sans-serif" font-weight="'+b+'" font-size="'+s+'" fill="'+c+'">'+t+'</text>\n'}
  function arrow(x,y,u,v,c=amber,w=7,h=22){
    const a=atan2(v-y,u-x);line(x,y,...pos(u,v,h*.62,a+PI),c,w);
    poly([[u,v],pos(u,v,h*1.2,a+PI-.46),pos(u,v,h*1.2,a+PI+.46)],c);
  }
  function bead(x,y,r,c=blue){dot(x,y,r,c,white,2);start(0,0,.24);dot(x-r*.27,y-r*.32,r*.31,white);end();}
  function chain(p,c=blue,r=14,w=8){
    path(p,c,w); if(r) p.forEach(([x,y],i)=>bead(x,y,r,typeof c==='string'?c:blue))
  }
  function legend(t){txt(500,630,t,32,gray,400)}
  function finish(){
    txt(500,725,title,Math.min(50,Math.floor(1550/title.length)));
    return out+'</svg>\n';
  }
  rect(0,0,1000,800,0,white);
  const t=progress, a=t*tau, f=(1-cos(a))/2;
  const faint=p=>path(p,'#a4bad6',7,'10 14');
  const tips=p=>[p[0],p[p.length-1]].forEach(q=>bead(...q,18,amber));
  if(id===65){
    const strand=q=>seq(25,(u,i)=>[80+840*u,325+32*sin(10*PI*u)-155*q*sin(PI*Math.max(0,1-Math.abs(u-.5)*4)/2)**2]);
    const p=strand(sin(a));faint(strand(-1));faint(strand(1));
    arrow(505,307,505,225,amber,6,18);arrow(505,343,505,425,amber,6,18);
    chain(p);chain(p.slice(6,19),teal);[6,18].forEach(i=>bead(...p[i],16,amber));
    legend('Local rearrangement between two anchors');
  }
  if(id===66){
    const angle=-PI/2+a,side=PI/3-PI/2;
    dot(500,316,114,white,gray,9);
    loop(3,i=>{const b=side+tau*i/3;line(...pos(500,316,114,b),...pos(500,316,215,b),gray,10);bead(...pos(500,316,215,b),27,i?gray:teal)});
    loop(3,i=>{const b=angle+tau*i/3;line(500,316,...pos(500,316,215,b),blue,11);bead(...pos(500,316,215,b),24,i?blue:amber)});
    dot(500,316,20,ink);
    path(seq(40,u=>pos(500,316,273,-1.25+u*1.38)),amber,7);
    arrow(...pos(500,316,273,.12),...pos(500,316,273,.26),amber,7,23);
    legend('Newman projection along a single bond');
  }
  if(id===67){
    const mode=(u,k)=>cos(PI*k*(u+.5/21)*21/22);
    const p=seq(22,u=>[100+800*u+50*cos(a)*mode(u,2)+14*sin(9*a)*mode(u,5),
      315+135*sin(a)*mode(u,1)+54*cos(2*a)*mode(u,2)+39*sin(5*a)*mode(u,4)+22*cos(8*a)*mode(u,6)]);
    line(72,315,928,315,pale,4,'9 12');chain(p,blue,16);
    p.forEach(([x,y],i)=>{if(i%5===0){const s=cos(a)*mode(i/21,1);arrow(x,y+Math.sign(s||1)*30,x,y+Math.sign(s||1)*(64+26*Math.abs(s)),teal,6,16)}});
    legend('Unentangled chain  /  superposed internal modes');
  }
  if(id===68){
    const tube=u=>[89+822*u,321+139*sin(2.65*PI*u-.75)];
    const q=seq(220,tube),dist=[0];
    for(let i=1;i<q.length;i++)dist.push(dist[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
    [[170,135],[295,562],[437,208],[535,475],[694,106],[824,460]].forEach(([x,y])=>{
      path(seq(40,u=>[x-79+158*u,y+31*cos(PI*u*1.7)]),'#91a9bf',9);
    });
    path(q,pale,108);path(q,mist,98);faint(q);
    const p=seq(24,u=>q[dist.findIndex(d=>d>=dist[dist.length-1]*(.03+.32*f+.62*u))]);chain(p,blue,12,9);tips(p);
    arrow(370,58,630,58,teal);arrow(630,86,370,86,teal);
    legend('Curvilinear diffusion in a confining tube');
  }
  if(id===69||id===71||id===72){
    const coil=u=>[500+182*cos(2.4*PI*u+1)+82*sin(7*PI*u)+40*cos(15*PI*u),320+148*sin(2.4*PI*u+1)+67*cos(8*PI*u)+22*sin(16*PI*u)];
    const extended=u=>[910-820*u,320+45*sin(7*PI*u)+18*cos(15*PI*u)];
    const globule=u=>pos(500,320,16+133*sqrt(u),u*7*PI+1.9);
    const loose=u=>{const [x,y]=coil(u);return [500+1.38*(x-500),y]};
    const p1=id===69?extended:id===71?loose:coil, p2=id===69?coil:id===71?globule:extended;
    const s=id===69?(1-exp(-4*t))/(1-exp(-4)):id===71?t*t*(3-2*t):f;
    const coords=u=>p1(u).map((v,k)=>mix(v,p2(u)[k],s));
    // Even spacing along the projected backbone keeps markers legible at crossings.
    const p=seq(260,coords);const d=[0];
    for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    faint(seq(130,p1));path(p,white,19);path(p,blue,12);
    const beads=seq(39,u=>p[d.findIndex(v=>v>=u*d[d.length-1])]);beads.forEach(v=>bead(...v,10,blue));tips(beads);
    const expand=id===72&&t<=.5;
    [1,-1].forEach(sign=>arrow(500+sign*(expand?324:453),185,500+sign*(expand?453:324),185,teal));
    legend(id===69?'Release of a stretched chain':id===71?'Expanded coil to compact globule':'Extension and recoil of one chain');
  }
  if(id===70){
    const base=u=>[110+790*u,321+141*sin(tau*u-.7)];
    const exit=seq(36,u=>[478+72*sin(PI*u),90+455*u]);chain(exit,teal,0,20);
    const p=seq(36,u=>{const [x,y]=base(u);return [mix(x,80+310*u+49*sin(4*PI*u),t),mix(y,327+190*sin(2.3*PI*u+.12),t)]});
    faint(seq(80,base));path(p,white,22);chain(p,blue,11,10);
    bead(...p[35],18,amber);arrow(780,136,628,136,amber);
    legend('A free end withdraws past a neighboring chain');
  }
  return finish();
}

if(typeof module!=='undefined')module.exports=atlasDrawing;
