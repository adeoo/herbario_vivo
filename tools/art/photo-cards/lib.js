// Shared drawing tools for every photo card. A plant adds only its colours, its cut-out photos and its scenes (plants.js).
const I='#4a2a22',CR='#fffaf0',X=200,Y=300,W=1200,H=1600;
let sd=5;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const G=(s,a='')=>`<g ${a}>${s}</g>`,ro=s=>G(s,'filter="url(#ro)"');
const path=(d,f,w=7,x='')=>`<path d="${d}" fill="${f}" ${w?`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''} ${x}/>`;
const circ=(x,y,r,f,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w?`stroke="${I}" stroke-width="${w}"`:''}/>`;
const ell=(x,y,a,b,f,w=0,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" opacity="${o}" ${w?`stroke="${I}" stroke-width="${w}"`:''}/>`;
const fillAll=f=>`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${f}"/>`;
const shade=(d,o)=>`<path d="${d}" fill="url(#dot)" opacity="${o}"/>`;
// wavy band from the height y down to the bottom
const band=(y,f,amp=40,w=7,ph=0)=>{let d=`M150 ${y+amp*Math.sin(ph)}`;for(let x=150;x<1450;x+=325)d+=`Q${x+162} ${y+amp*Math.sin(ph+x/210+1)*1.6} ${x+325} ${y+amp*Math.sin(ph+x/210+2)}`;return path(d+'V2000H150Z',f,w)};
const ground=(a='#9bd655',b='#7fc344',y=1400)=>ro(path(`M150 ${y}Q480 ${y-85} 820 ${y-48}T1460 ${y-15}V2000H150Z`,a)+path(`M150 ${y+160}Q520 ${y+50} 900 ${y+120}T1460 ${y+130}V2000H150Z`,b,0))+shade(`M150 ${y+280}Q600 ${y+190} 1000 ${y+240}T1460 ${y+240}V2000H150Z`,.16);
const rays=(cx,cy,f,n=18,o=1)=>{let s='';for(let i=0;i<n;i++){const k=360/n,a=(i*k-k/4)*Math.PI/180,b=(i*k+k/4)*Math.PI/180;s+=`<path d="M${cx} ${cy}L${cx+Math.cos(a)*2200} ${cy+Math.sin(a)*2200}L${cx+Math.cos(b)*2200} ${cy+Math.sin(b)*2200}Z" fill="${Array.isArray(f)?f[i%f.length]:f}" opacity="${o}"/>`}return s};
const sun=(x,y,r,f)=>ro(circ(x,y,r,f,7));
const swipe=(x,w,o=1)=>`<path d="M${x} 1560L${x+600} 260L${x+600+w} 260L${x+w} 1560Z" fill="url(#sw)" opacity="${o}"/>`;
const cloud=(x,y,k,f='#fffaf0',w=7)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-150 40C-200 40 -210 -30 -150 -40C-150 -100 -60 -120 -30 -70C0 -130 110 -110 100 -40C170 -50 190 40 130 40Z" fill="${f}" ${w?`stroke="${I}" stroke-width="${w/k}" stroke-linejoin="round"`:''}/>`;
const rain=(n,c='#e9fbff',len=60,o=.8)=>{let s='';for(let i=0;i<n;i++){const x=rr(210,1420),y=rr(300,1650),l=rr(.6,1.2)*len;s+=`<path d="M${x} ${y}l${-l*.22} ${l}" stroke="${c}" stroke-width="${rr(4,8)}" stroke-linecap="round" opacity="${o}"/>`}return s};
const drop=(x,y,q)=>`<g transform="translate(${x} ${y})"><path d="M0 ${-q*1.7}C${q*1.3} ${-q*.2} ${q} ${q} 0 ${q}C${-q} ${q} ${-q*1.3} ${-q*.2} 0 ${-q*1.7}Z" fill="#cfeef0" stroke="${I}" stroke-width="5"/><circle cx="${-q*.3}" cy="${q*.2}" r="${q*.25}" fill="#fff"/></g>`;
const stars=(n,y1=310,y2=1000,c='#fff3c9')=>{let s='';for(let i=0;i<n;i++)s+=circ(rr(240,1360),rr(y1,y2),rr(2.5,6),c);return s};
const spark=(x,y,r,c='#fffbe6')=>`<path transform="translate(${x} ${y})" d="M0 ${-r}Q${r*.12} ${-r*.12} ${r} 0Q${r*.12} ${r*.12} 0 ${r}Q${-r*.12} ${r*.12} ${-r} 0Q${-r*.12} ${-r*.12} 0 ${-r}Z" fill="${c}" stroke="${I}" stroke-width="${Math.max(3,r*.07)}" stroke-linejoin="round"/>`;
const fogs=(l,c='#fff')=>ro(l.map(([x,y,w,h,o])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${c}" opacity="${o}"/>`).join(''));
const city=(cols,win,k=1,hk=1,base=1370,lit=.4)=>{let x=180,s='';while(x<1430){const w=rr(80,150)*k,h=rr(150,400)*k*hk,y=base-h;s+=`<rect x="${x}" y="${y}" width="${w}" height="500" fill="${pick(cols)}" stroke="${I}" stroke-width="6"/>`;for(let wy=y+30*k;wy<base-30;wy+=46*k)for(let wx=x+20*k;wx<x+w-26*k;wx+=36*k)if(R()<.72)s+=`<rect x="${wx}" y="${wy}" width="${15*k}" height="${20*k}" fill="${R()<lit?win[0]:win[1]}"/>`;x+=w-4}return ro(s)};
const tuft=(x,y,k,a='#9bd655',b='#6cb53a')=>{let s='';for(const[r,l]of[[-34,.7],[-14,1],[8,.9],[30,.65]])s+=`<path transform="translate(${x} ${y}) rotate(${r}) scale(${k})" d="M-15 6Q-16 -44 -2 -76Q4 -82 7 -74Q18 -38 15 6Z" fill="${r<0?a:b}" stroke="${I}" stroke-width="${5/k}" stroke-linejoin="round"/>`;return s};
const tufts=(cx,y,w,k=1,a,b)=>[[-1.18,.7],[-1,1.1],[-.78,.8],[-.5,1],[-.2,.8],[.12,1.05],[.42,.8],[.7,1.1],[.98,.9],[1.18,.65]].map(([d,q])=>tuft(cx+d*w/2,y,q*k,a,b)).join('');
const mound=(c='#8a5636',p='#b9825a')=>ro(path('M520 1545Q560 1440 690 1432Q790 1392 900 1430Q1040 1436 1082 1545Q800 1620 520 1545Z',c))+shade('M540 1545Q700 1470 1066 1530L1082 1545Q800 1620 520 1545Z',.3)+[[640,1490,15],[930,1482,12],[985,1520,17],[740,1530,12]].map(([x,y,r])=>ell(x,y,r,r*.7,p,4)).join('');
const petal=(x,y,r,f)=>`<path transform="translate(${x} ${y}) rotate(${rr(0,360)})" d="M${-r} 0Q${-r*.2} ${-r*.9} ${r} ${-r*.2}Q${r*.3} ${r*.8} ${-r} 0Z" fill="${f}" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>`;
const petals=(n,f,cx=800,cy=1545,w=560,h=130)=>{let s='';for(let i=0;i<n;i++){const a=rr(0,6.28),q=Math.sqrt(R());s+=petal(cx+Math.cos(a)*q*w,cy+Math.sin(a)*q*h,rr(9,18),f)}return s};
const shadow=(cx,f,w=560,y=1550)=>ro(ell(cx,y,w,62,f))+ell(cx+20,y,w-30,46,'url(#dot)',0,.38);
// drawn flower: n petals of the colour p with a heart of the colour c
const flower=(x,y,r,p,c,n=5,a=rr(0,360))=>{let s='';for(let i=0;i<n;i++)s+=`<path transform="rotate(${i*360/n})" d="M0 0C${r*.35} ${-r*.55} ${r*.95} ${-r*.6} ${r} ${-r*.12}L${r*.9} 0L${r} ${r*.12}C${r*.95} ${r*.6} ${r*.35} ${r*.55} 0 0Z" fill="${p}"/>`;return `<g transform="translate(${x} ${y}) rotate(${a})" stroke="${I}" stroke-width="${Math.max(3,r*.11)}" stroke-linejoin="round">${s}<circle r="${r*.26}" fill="${c}" stroke-width="${r*.06}"/></g>`};
const leaf=(x,y,r,a,f='#6cb53a',v='#9bd655')=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${r/100})" stroke="${I}" stroke-width="${600/r}" stroke-linejoin="round"><path d="M0 0C30 -50 110 -60 190 0C110 60 30 50 0 0Z" fill="${f}"/><path d="M10 0H165" stroke="${v}" stroke-width="${500/r}" fill="none"/></g>`;
// a twig with leaflets on both sides
const frond=(x,y,a,k,c,n=7)=>{let q=`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="${c}" stroke="${I}" stroke-width="${6/k}" stroke-linejoin="round"><path d="M0 0H${n*62+20}" fill="none" stroke-width="${9/k}"/>`;for(let i=0;i<n;i++)for(const m of[-1,1]){const z=1-.35*Math.abs(i-(n-1)/2)/(n/2);q+=`<path transform="translate(${40+i*62} 0) scale(${z} ${m*z}) rotate(12)" d="M-6 4C-34 36 -34 100 -4 118C30 122 36 40 8 4Z"/>`}return q+'</g>'};
const stem=(d,w,c='#8fbf4a')=>`<path d="${d}" fill="none" stroke="${I}" stroke-width="${w+14}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
// the shiny sky behind every Ancestral: light rays, growth rings, a glow and two bands of light. c = [sky, ray 1, ray 2, ray 3, ray 4, glow, glow edge, rings]
const foil=(c,oy=640)=>{let s=fillAll(c[0]);for(let i=0;i<48;i++){const a=(i*7.5-1.9)*Math.PI/180,b=(i*7.5+1.9)*Math.PI/180;s+=`<path d="M800 ${oy}L${800+Math.cos(a)*2100} ${oy+Math.sin(a)*2100}L${800+Math.cos(b)*2100} ${oy+Math.sin(b)*2100}Z" fill="${c[1+i%4]}" opacity="${[.75,.5,.75,.45][i%4]}"/>`}
 s+=`<radialGradient id="gl"><stop offset="0" stop-color="#fffdf0"/><stop offset=".5" stop-color="${c[5]}" stop-opacity=".7"/><stop offset="1" stop-color="${c[6]}" stop-opacity="0"/></radialGradient><circle cx="800" cy="${oy+60}" r="900" fill="url(#gl)"/>`;
 s+=ro([[500,7],[540,3],[566,3],[610,9],[652,3],[700,6],[726,3],[780,10],[826,4],[880,6]].map(([q,w])=>`<ellipse cx="800" cy="${oy+60}" rx="${q}" ry="${q*.97}" stroke="${c[7]}" fill="none" stroke-width="${w}" opacity=".8"/>`).join(''));return s+swipe(250,110)+swipe(700,120)};
const sparks=l=>l.map(f=>spark(...f)).join('');
const FOILSPARKS=[[1330,860,62],[280,890,50],[1235,1030,34],[370,1040,32],[1385,350,50],[215,1330,44],[1180,930,20],[440,900,20]];
const img=(f,x,y,w,a=0)=>{const[iw,ih]=SIZE[f],h=w*ih/iw;return G(`<image href="${f}" x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" ${a?`transform="rotate(${a} ${x} ${y})"`:''}/>`,'filter="url(#t2)"')};
// a picture standing on its bottom edge b, with its natural width times k
const stand=(f,cx,b,k=1)=>{const[iw,ih]=SIZE[f],w=iw/2*k,h=ih/2*k;return G(`<image href="${f}" x="${cx-w/2}" y="${b-h}" width="${w}" height="${h}"/>`,'filter="url(#t2)"')};
const inside=s=>G(s,'clip-path="url(#c)"');
const B=[30,30,64,58];
const defs=L=>`<clipPath id="c"><rect x="${X+B[L]}" y="${Y+B[L]}" width="${W-2*B[L]}" height="${H-2*B[L]}" rx="${84-B[L]*.75}"/></clipPath>
<pattern id="dot" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="7.5" cy="7.5" r="4.2" fill="${I}"/></pattern>
<linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".3" stop-color="#ffc93c"/><stop offset=".5" stop-color="#fff0b0"/><stop offset=".7" stop-color="#f7b52c"/><stop offset="1" stop-color="#ffd95e"/></linearGradient>
<linearGradient id="pe" x1="0" y1="0" x2="1" y2="1">${['#fffaf0','#d9f3e4','#ffe6cf','#e6dcf7','#fffaf0','#cfeef0','#fff0c2','#f6d9e8','#fffaf0'].map((c,i)=>`<stop offset="${i/8}" stop-color="${c}"/>`).join('')}</linearGradient>
<linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#4a2a22" flood-opacity=".3"/></filter>
<filter id="t2" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="9" stdDeviation="5" flood-color="#4a2a22" flood-opacity=".38"/></filter>
<filter id="ro" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="10"/></filter>
<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .9 -.43"/></filter>`;
function edge(L,ed,ed2){let s='';
 if(L==1){const P=[],r=84,n=(a,b,c,d,k,g)=>{for(let i=0;i<k;i++){const t=(i+.5)/k;P.push([a+(c-a)*t,b+(d-b)*t,g])}};
  n(X+r,Y,X+W-r,Y,13,0);P.push([X+W-r*.3,Y+r*.3,45]);n(X+W,Y+r,X+W,Y+H-r,18,90);P.push([X+W-r*.3,Y+H-r*.3,135]);n(X+W-r,Y+H,X+r,Y+H,13,180);P.push([X+r*.3,Y+H-r*.3,225]);n(X,Y+H-r,X,Y+r,18,270);P.push([X+r*.3,Y+r*.3,315]);
  s+=G(P.map(([x,y,a],i)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M-44 24C-58 -14 -34 -44 0 -34C34 -44 58 -14 44 24Z" fill="${i%2?ed:ed2}" stroke="${I}" stroke-width="6" stroke-linejoin="round"/>`).join(''),'filter="url(#sh)"')}
 s+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="84" fill="${[CR,CR,'url(#au)','url(#pe)'][L]}" stroke="${I}" stroke-width="7" ${L==1?'':'filter="url(#sh)"'}/>`;
 if(L==2)for(const[q,w,o]of[[13,4,.8],[24,2.5,.6],[33,6,.7],[45,3,.6],[53,4,.8]])s+=`<rect x="${X+q}" y="${Y+q}" width="${W-2*q}" height="${H-2*q}" rx="${84-q*.75}" fill="none" stroke="#b9761a" stroke-width="${w}" opacity="${o}" filter="url(#ro)"/>`;
 if(L==3)for(const[q,w]of[[14,3],[44,3]])s+=`<rect x="${X+q}" y="${Y+q}" width="${W-2*q}" height="${H-2*q}" rx="${84-q*.75}" fill="none" stroke="#b79fc4" stroke-width="${w}" opacity=".7"/>`;return s}
const LV=['Sprout','Bloom','Ancestral','Dupla'];
function words(name,L,ed2){const w=name.length>11?170:name.length>9?205:238,a=`x="800" y="1870" text-anchor="middle" font-family="'Baloo 2'" font-weight="800" font-size="${w}" stroke-linejoin="round"`,b=`x="800" y="2030" text-anchor="middle" font-family="'Baloo 2'" font-weight="800" font-size="104" letter-spacing="3" stroke-linejoin="round"`,f=[CR,ed2,'#ffc93c','url(#pe)'][L];
 return G(`<text ${a} fill="${I}" stroke="${I}" stroke-width="60">${name}</text><text ${a} fill="${CR}" stroke="${CR}" stroke-width="46">${name}</text>`,'filter="url(#t2)"')+`<text ${a} fill="${I}">${name}</text>`+G(`<text ${b} fill="${I}" stroke="${I}" stroke-width="62">${LV[L]}</text><text ${b} fill="${f}" stroke="${f}" stroke-width="50">${LV[L]}</text>`,'filter="url(#t2)"')+`<text ${b} fill="${I}">${LV[L]}</text>`}
// layer: back = card and scene, top = everything that comes out of the card, all = preview with the words
function card(id,L,layer){const p=PLANTS[id];sd=5+L*7+id.length*131;const c=p.cards[L]();const grain=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" filter="url(#gr)" opacity=".4"/>`;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2120"><defs>${defs(L)}</defs>`;
 if(layer!='top')s+=edge(L,p.ed,p.ed2)+inside(c.back+grain);
 if(layer!='back')s+=c.top;
 if(layer=='all')s+=words(p.name,L,p.ed2);
 return s+'</svg>'}
