"""Rend les menus du simulateur COROS conformes au rendu de la vraie PACE 4
(listes, liste des sports, écran de départ, menu de pause, widgets, boîte à outils, centre de contrôle).
Références : manuel COROS PACE 4 (support.coros.com : Set Up Your COROS PACE 4, Daily Features,
Activity Tracking, Dial Press, mise à jour de mai 2026 pour le centre de contrôle) et photos de la
montre (revue DC Rainmaker de la PACE 4). À appliquer après integrate_simulators.py :
  python3 scripts/coros_menus_pace4.py public/simulators/coros/index.html"""
import sys, pathlib
p = pathlib.Path(sys.argv[1]); h = p.read_text(encoding='utf-8')
assert 'coros-menus-pace4' not in h, 'déjà appliqué'
def rep(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old[:80])
    h = h.replace(old, new)
def cut(start, end_marker):
    """Remplace le bloc qui commence par start et finit juste avant end_marker."""
    global h
    assert h.count(start) == 1, ('start', start[:60])
    i0 = h.index(start); i1 = h.index(end_marker, i0)
    return i0, i1

# ---------- CSS : listes COROS (texte aligné à gauche, élément choisi en gras, séparateurs) ----------
i0, i1 = cut('.pill{position:absolute;', '.fade{')
h = h[:i0] + """/* coros-menus-pace4 : listes comme sur la PACE 4 */
.rows{position:absolute;inset:0}
.rows.su{animation:lsu .16s ease-out}.rows.sd{animation:lsd .16s ease-out}
@keyframes lsu{from{transform:translateY(14px)}}@keyframes lsd{from{transform:translateY(-14px)}}
.it{position:absolute;left:0;right:0;height:58px;margin-top:-29px;display:flex;align-items:center;gap:var(--g,12px);padding:0 30px 0 var(--x,84px);color:#d1d1d6;font-size:var(--fs,19px);font-weight:500;white-space:nowrap}
.it .tx{display:flex;flex-direction:column;align-items:flex-start;line-height:1.1;overflow:hidden;flex:0 1 auto;min-width:0}
.it .tx b{font-weight:inherit;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.it .tx i{font-style:normal;font-size:13px;font-weight:500;color:#8e8e93;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.it.on{color:#fff;font-weight:700}
.it.on .tx i{font-size:14px;color:var(--vc,#aeaeb2)}
.it.st.on{color:var(--sc,#fff)}
.it.far{color:#8e8e93}
.it .ic{flex:none;width:var(--is,26px);height:var(--is,26px);border-radius:50%;display:grid;place-items:center;color:#fff}
.it .ic svg{width:58%;height:58%}
.it .gl{flex:none;width:var(--is,26px);height:var(--is,26px);display:grid;place-items:center}
.it .gl svg{width:100%;height:100%;stroke-width:2.3}
.sep{position:absolute;left:var(--x,84px);right:44px;height:1px;background:#2c2c2e}
.sdl{position:absolute;top:58px;bottom:58px;width:1px;background:#48484a}
.sdc{position:absolute;left:0;width:96px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:2}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.wl{position:absolute;left:0;right:0}
.wc{position:absolute;left:58px;right:44px;overflow:hidden}
.wc .wh{display:flex;align-items:center;gap:6px;font-size:15px;color:#e5e5ea;font-weight:500;white-space:nowrap}
.wc .wh svg{width:15px;height:15px;flex:none}
.wc .wb{display:flex;align-items:baseline;gap:6px;margin-top:2px;white-space:nowrap}
.wc .wb b{font-size:30px;font-weight:600;line-height:1.05;font-variant-numeric:tabular-nums}
.wc .wb small{font-size:14px;color:#aeaeb2}
.wc .wg{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;margin-top:3px}
.wc .wg span{display:flex;align-items:center;gap:5px;font-size:23px;font-weight:600;font-variant-numeric:tabular-nums}
.wc .wg svg{width:17px;height:17px;flex:none}
.wsp{position:absolute;left:58px;right:44px;height:1px;background:#2c2c2e}
.wch{position:absolute;right:30px;top:50%;width:14px;height:14px;margin-top:-7px;color:#8e8e93}
.tbx .ti{position:absolute;display:grid;place-items:center;transition:all .18s}
.tbx .ti svg{width:100%;height:100%;stroke-width:2.2}
.tbl{position:absolute;left:30px;width:150px;top:150px;transform:translateY(-50%);text-align:center;font-size:25px;font-weight:700;line-height:1.08;color:#fff}
.ccv .cs{position:absolute;inset:0}
.ccv .ci{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;display:grid;place-items:center}
.ccv .ci svg{width:100%;height:100%;stroke-width:2.2}
.ccv .cl{position:absolute;left:100px;right:100px;top:150px;transform:translateY(-50%);text-align:center;font-size:14px;line-height:1.15;color:#aeaeb2}
.ccv .cl b{display:block;font-size:17px;color:#fff;font-weight:600}
""" + h[i1:]
rep('.ttl{position:absolute;top:26px;left:60px;right:60px;text-align:center;font-size:17px;color:var(--g1);font-weight:500;',
    '.ttl{position:absolute;top:22px;left:70px;right:70px;text-align:center;font-size:16px;color:#aeaeb2;font-weight:500;')
rep('.fade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#000 0,#000 14%,rgba(0,0,0,0) 32%,rgba(0,0,0,0) 70%,#000 90%);z-index:3}',
    '.fade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(#000 0,#000 9%,rgba(0,0,0,0) 24%,rgba(0,0,0,0) 76%,#000 93%);z-index:3}')

# ---------- icônes supplémentaires ----------
rep("plus:'<path d=\"M12 5v14M5 12h14\"/>',",
    "plus:'<path d=\"M12 5v14M5 12h14\"/>',\nmore:'<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12h.01M12 12h.01M16 12h.01\" stroke-width=\"3\"/>',\nhead:'<path d=\"M4 15v-3a8 8 0 0116 0v3\"/><rect x=\"3\" y=\"14\" width=\"4\" height=\"6\" rx=\"1.5\"/><rect x=\"17\" y=\"14\" width=\"4\" height=\"6\" rx=\"1.5\"/>',\nchev:'<path d=\"M9 5l7 7-7 7\"/>',\nsliders:'<path d=\"M6 4v16M12 4v16M18 4v16\"/><rect x=\"4\" y=\"13\" width=\"4\" height=\"3\" rx=\"1\"/><rect x=\"10\" y=\"7\" width=\"4\" height=\"3\" rx=\"1\"/><rect x=\"16\" y=\"15\" width=\"4\" height=\"3\" rx=\"1\"/>',")

# ---------- moteur de liste ----------
i0, i1 = cut('function sbar(i,n){', 'const pt=(cx,cy,r,a)=>')
h = h[:i0] + "function sbar(){return''}\n" + h[i1:]
i0, i1 = cut('function rowH(x,i,sel){', '/* raccourcis d\'items */')
h = h[:i0] + r"""/* Listes PACE 4 : texte aligné à gauche, élément choisi en gras au centre, voisins plus petits.
   - listes de texte : séparateurs fins entre les lignes (menus de réglages, pause) ;
   - listes à icônes : disposition en arc le long du bord de l'écran (liste des sports, sous-menus) ;
   - o.side : colonne d'état à gauche, séparée par un trait vertical (écran de départ) ;
   - o.loop : liste circulaire (liste des sports : « Plus » et « Système » au-dessus de « Course »). */
const LY=(d,ic)=>{const a=Math.abs(d),s=Math.sign(d);if(!ic)return s*(a<=1?a*66:66+(a-1)*58);return s*(a===0?0:a===1?60:a===2?104:104+(a-2)*40)};
function rowH(x,i,sel,o,d,hasIc){const on=d===0,a=Math.abs(d);const val=typeof x.v==='function'?x.v():x.v;
 const gl=o.glyph;const isz=!x.ic?0:gl?(on?46:a===1?30:24):(on?38:a===1?28:24);
 const base=o.side?110:hasIc?(gl?32:44):(o.x||80);const xx=hasIc?base+(gl?[0,26,58,84,104][Math.min(a,4)]:[0,14,32,48,60][Math.min(a,4)]):base;
 const fs=on?(hasIc?(gl?28:24):25):a===1?(hasIc?19:19):17;
 const ic=x.ic?(gl?`<span class="gl" style="color:${x.c||'#fff'}">${svg(x.ic)}</span>`:`<span class="ic" style="background:${x.c||'#3a3a3c'}">${svg(x.ic)}</span>`):'';
 const ck=x.ck?`<span class="chk" style="width:18px;height:18px;flex:none">${svg('check')}</span>`:'';
 const st=[`top:${(o.cy||150)+LY(d,hasIc)}px`,`--x:${xx}px`,`--fs:${fs}px`,`--is:${isz}px`,gl?`--g:${on?14:10}px`:'',x.vc?`--vc:${x.vc}`:'',x.st&&x.c?`--sc:${x.c}`:''].filter(Boolean).join(';');
 return`<div class="it${on?' on':''}${a>1?' far':''}${x.st?' st':''}" data-i="${i}" style="${st}">${ic}<span class="tx"><b>${esc(x.t)}</b>${val!=null&&val!==''?`<i>${esc(val)}</i>`:''}</span>${ck}</div>`}
function List(title,items,o={}){
 const v={sel:o.sel||0,title,o,an:''};
 v.get=()=>typeof items==='function'?items():items;
 const col=()=>{const it=v.get();v.sel=o.loop&&it.length?((v.sel%it.length)+it.length)%it.length:clamp(v.sel,0,it.length-1);return it};
 const dOf=(i,n)=>{let d=i-v.sel;if(o.loop&&n>2){if(d>n/2)d-=n;if(d<-n/2)d+=n}return d};
 const rows=()=>{const it=col(),n=it.length,ic=it.some(x=>x.ic);let s='';
  if(!ic)for(let i=0;i<n-1;i++){const d=dOf(i,n),d2=dOf(i+1,n);if(d2!==d+1)continue;const y=(o.cy||150)+(LY(d,false)+LY(d2,false))/2;if(y<-10||y>310)continue;s+=`<i class="sep" style="top:${y.toFixed(0)}px;--x:${o.side?110:(o.x||80)}px"></i>`}
  return s+it.map((x,i)=>rowH(x,i,v.sel,o,dOf(i,n),ic)).join('')};
 const side=()=>o.side?`<div class="sdc">${o.side()}</div><div class="sdl" style="left:96px"></div>`:'';
 v.render=()=>`<div class="v lv">${o.head?`<div class="hd">${o.head()}</div>`:''}${side()}<div class="rows ${v.an}">${rows()}</div><div class="fade"></div>${title?`<div class="ttl">${esc(title)}</div>`:''}${o.foot?o.foot():''}</div>`;
 v.patch=sc=>{const r=sc.querySelector('.rows');if(!r){sc.innerHTML=v.render();return}if(o.head){const hd=sc.querySelector('.hd');if(hd)hd.innerHTML=o.head()}if(o.side){const sd=sc.querySelector('.sdc');if(sd)sd.innerHTML=o.side()}if(o.foot){const f=sc.querySelector('.lfoot');if(f)f.outerHTML=o.foot()}r.className='rows '+v.an;r.innerHTML=rows();v.an=''};
 v.rot=d=>{const n=v.get().length;const s=o.loop?v.sel+d:clamp(v.sel+d,0,n-1);if(s!==v.sel){v.sel=s;v.an=d>0?'su':'sd';draw()}};
 v.press=()=>{const x=v.get()[v.sel];if(x&&x.go)x.go(v,x)};
 v.tap=i=>{v.sel=i;draw();v.press()};
 if(o.ext)Object.assign(v,o.ext(v));
 return v}
""" + h[i1:]

# Pages : expose les pages (réutilisées par le détail des widgets)
rep("function Pages(fns,o={}){const v={i:o.i||0};", "function Pages(fns,o={}){const v={i:o.i||0,fns};")

# ---------- widgets : boucle de widgets empilés (titre + valeurs), appui = détail ----------
i0, i1 = cut('function Widgets(i0){', 'function History(){')
h = h[:i0] + r"""/* Boucle des widgets PACE 4 : cartes empilées (petit titre avec icône, valeurs), la carte du centre
   est sélectionnée (chevron), appui molette = détail du widget. */
const WI={daily:['steps','#30d158'],rfit:['run','#ff6a3d'],tload:['chart','#ff9f0a'],tstat:['pulse','#30d158'],recov:['heart','#30d158'],week:['dist','#ff6a3d'],sun:['sun','#ffd60a'],dhr:['heart','#ff375f'],baro:['baro','#40a9ff'],sleep:['moon','#bf5af2'],hrv:['pulse','#30d158'],stress:['pulse','#5ac8fa'],elev:['mtn','#32d7a0'],wx:['cloud','#aeaeb2'],notif:['bell','#ff9f0a'],prev:['run','#ff6a3d'],temp:['thermo','#ff9f0a'],cycle:['drop','#ff375f']};
const wb=(v,u,sub)=>`<div class="wb"><b>${v}</b>${u?`<small>${u}</small>`:''}${sub?`<small>${sub}</small>`:''}</div>`;
const wsv=(k,c)=>svg(k,c).replace('<svg','<svg style="width:17px;height:17px"');
const WS={
daily:()=>{const D=S.daily;return[`<div class="wg"><span>${wsv('fire','#ff9f0a')}${D.kcal}</span><span>${wsv('steps','#30d158')}${thou(D.steps)}</span><span>${wsv('clock','#bf5af2')}${D.ex} min</span><span>${wsv('mtn','#40a9ff')}${D.fl}</span></div>`,104]},
rfit:()=>[wb(dec(S.met.rf,1),'',`VO2 max ${S.met.vo2}`),78],
tload:()=>{const r=tlRange(),s=tl7();return[wb(s,'7 jours',`Conseillé ${r[0]}–${r[1]}`),78]},
tstat:()=>{const p=trend(),[l,c]=itLab(p);return[wb(`<span style="color:${c}">${esc(l)}</span>`,`${p} %`),78]},
recov:()=>{const r=Math.round(S.met.rec),[l,c]=recLab(r);return[wb(`${r}<small> %</small>`,'',`<span style="color:${c}">${esc(l)}</span>`),78]},
week:()=>{const w=weekKm(),r=w.run.reduce((a,b)=>a+b,0);return[`<div class="wg" style="grid-template-columns:1fr 1fr 1fr"><span>${wsv('run','#ff6a3d')}${fD(r*1000)}</span><span>${wsv('bike','#34c759')}${fD(w.bike*1000)}</span><span>${wsv('swim','#40a9ff')}${fD(w.swim*1000)}</span></div>`,80]},
sun:()=>{const s=sunT(),d=now(),hh=d.getHours()+d.getMinutes()/60;let nx,lab;if(hh<s.rise){nx=s.rise-hh;lab='avant le lever'}else if(hh<s.set){nx=s.set-hh;lab='avant le coucher'}else{nx=24-hh+s.rise;lab='avant le lever'}
 const f=clamp((hh-s.rise)/(s.set-s.rise),0,1);return[`${wb(`${Math.floor(nx)}:${pad(Math.floor(nx%1*60))}`,'',lab)}<div style="position:relative;height:7px;border-radius:4px;margin:5px 0 2px;background:linear-gradient(90deg,#ff453a,#ff9f0a 40%,#ffd60a)"><i style="position:absolute;left:${(f*100).toFixed(0)}%;top:-4px;width:3px;height:15px;background:#fff;border-radius:2px"></i></div><div style="display:flex;justify-content:space-between;font-size:13px;color:#aeaeb2"><span>${s.f(s.rise)}</span><span>${s.f(s.set)}</span></div>`,108]},
dhr:()=>[wb(curHR(),'bpm',`repos ${S.met.rhr}`),78],
baro:()=>[wb(Math.round(seeded(36,1016,1.4,3)[35]),'hPa'),78],
sleep:()=>{const s=S.met.sleep;return[wb(fDur(s.d),'',`Qualité ${s.q}`),78]},
hrv:()=>{const m=S.met,[lo,hi]=m.hrvB,st=m.hrv<lo?['Bas','#ff9f0a']:m.hrv>hi?['Élevé','#40a9ff']:['Normal','#30d158'];return[wb(m.hrv,'ms',`<span style="color:${st[1]}">${st[0]}</span>`),78]},
stress:()=>{if(!S.set.stress)return[`<div class="wb"><small style="font-size:15px">Désactivé</small></div>`,64];const a=seeded(30,30,14,5);const v=Math.round(clamp(a[a.length-1],5,95));return[wb(v,'',v<26?'Repos':v<51?'Faible':v<76?'Moyen':'Élevé'),78]},
elev:()=>{const a=seeded(36,112,3,11);return[wb(fE(inAct()?A.alt:a[a.length-1]),uE()),78]},
wx:()=>[wb(fC(7),'',`${fC(3)} / ${fC(9)} · Nuageux`),78],
notif:()=>{const n=S.notifs[0];return[n?`<div class="wb"><b style="font-size:20px">${esc(n.t)}</b><small>${esc(n.a)}</small></div><div style="font-size:14px;color:#aeaeb2;overflow:hidden;text-overflow:ellipsis">${esc(n.b)}</div>`:`<div class="wb"><small style="font-size:15px">Aucune notification</small></div>`,n?84:64]},
prev:()=>{const p=prevH();if(!p)return[`<div class="wb"><small style="font-size:15px">Aucune activité</small></div>`,64];const m=MODE[p.m];return[wb(p.dist?fD(p.dist):fT(p.t),p.dist?uD():'',`${esc(p.n)} · ${dstr(new Date(p.ts))}`),78]},
temp:()=>[wb(fC(23),'','Capteur de la montre'),78],
cycle:()=>[wb('<span style="color:#ff375f;font-size:24px">Folliculaire</span>','','Jour 9'),78]
};
function Widgets(i0){const v={i:i0,an:''};const L=()=>S.wid.filter(w=>S.widOn[w]);
 const cards=()=>{const l=L();v.i=clamp(v.i,0,l.length-1);const c=l.map(k=>{const r=(WS[k]||(()=>['',64]))();return{k,h:r[0],ht:r[1]+30}});
  // la carte sélectionnée est centrée ; on n'affiche que ses voisines immédiates (comme sur la montre)
  let y=150-c[v.i].ht/2;const pos=[];pos[v.i]=y;for(let j=v.i-1;j>=0;j--){y-=c[j].ht;pos[j]=y}y=pos[v.i];for(let j=v.i+1;j<c.length;j++){y+=c[j-1].ht;pos[j]=y}
  let s='';for(let j=Math.max(0,v.i-1);j<=Math.min(c.length-1,v.i+1);j++){const[ic,col]=WI[c[j].k]||['star','#fff'];
   if(j>Math.max(0,v.i-1))s+=`<i class="wsp" style="top:${pos[j].toFixed(0)}px"></i>`;
   s+=`<div class="wc" data-i="${j}" style="top:${(pos[j]+12).toFixed(0)}px;height:${c[j].ht-16}px"><div class="wh" style="${j===v.i?'':'color:#aeaeb2'}">${svg(ic,col)}${esc(WN[c[j].k])}</div>${c[j].h}</div>`;
   if(j===v.i)s+=`<span class="wch" style="top:${(pos[j]+c[j].ht/2).toFixed(0)}px">${svg('chev')}</span>`}
  return s};
 v.render=()=>`<div class="v"><div class="wl ${v.an?'rows '+v.an:''}" style="inset:0">${cards()}</div><div class="fade"></div></div>`;
 v.patch=sc=>{const w=sc.querySelector('.wl');if(w){w.className='wl rows '+(v.an||'');w.innerHTML=cards();v.an=''}else sc.innerHTML=v.render()};
 v.rot=d=>{const l=L(),j=v.i+d;if(j<0||j>=l.length){pop();return}v.an=d>0?'su':'sd';v.i=j;draw()};
 v.tap=i=>{v.i=i;v.press()};
 v.press=()=>{const k=L()[v.i];const d=WD[k]?WD[k]().fns:[];const rest=d.length&&String(d[0]).includes('WR.')?d.slice(1):d;push(Pages([()=>WR[k]()].concat(rest)))};
 return v}
""" + h[i1:]

# ---------- centre de contrôle : 6 secteurs d'icônes (design de mai 2026) ----------
i0, i1 = cut('function CCv(){', '/* ===== Boîte à outils ===== */')
h = h[:i0] + r"""function CCv(){const v={sel:0};
 const MD={daily:'Quotidien',dnd:'Ne pas déranger',sleep:'Sommeil'},BR={std:'Standard',high:'Élevée',max:'Max'};
 const it=()=>[
  {ic:S.set.mode==='daily'?'walk':'moon',c:S.set.mode==='daily'?'#30d158':'#bf5af2',l:'Mode',val:MD[S.set.mode],go:()=>{S.set.mode={daily:'dnd',dnd:'sleep',sleep:'daily'}[S.set.mode];toast(MD[S.set.mode],1200,'moon')}},
  {ic:'sunb',c:'#ffcc66',n:{std:1,high:2,max:3}[S.set.bri],l:'Luminosité',val:BR[S.set.bri],go:()=>{S.set.bri={std:'high',high:'max',max:'std'}[S.set.bri]}},
  {ic:'touch',c:'#40a9ff',l:'Écran tactile',val:S.set.touch==='always'?'Toujours':'Navigation',go:()=>{S.set.touch=S.set.touch==='always'?'nav':'always'}},
  {ic:'head',c:'#f2f2f7',l:'Accessoires',val:S.acc.length?S.acc.length+' connecté(s)':'Ajouter',go:()=>push(Accs())},
  {ic:'torch',c:'#ffc531',l:'Lampe torche',val:'',go:()=>push(Torch())},
  {ic:'sat',c:'#30d1a0',l:'Satellites',val:S.set.sat==='high'?'Tous les systèmes':'Double fréquence',go:()=>{S.set.sat=S.set.sat==='high'?'max':'high';toast(S.set.sat==='high'?'Tous les systèmes':'Double fréquence',1300)}}];
 const A0=-30,ST=60;
 const wedge=a=>{const a0=a-ST/2+2,a1=a+ST/2-2,[x0,y0]=pt(150,150,146,a0),[x1,y1]=pt(150,150,146,a1),[x2,y2]=pt(150,150,46,a1),[x3,y3]=pt(150,150,46,a0);
  return`M${x3.toFixed(1)} ${y3.toFixed(1)}L${x0.toFixed(1)} ${y0.toFixed(1)}A146 146 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A46 46 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`};
 v.render=()=>{const L=it(),x=L[v.sel];return`<div class="v ccv"><svg class="cs" viewBox="0 0 300 300"><path d="${wedge(A0+v.sel*ST)}" fill="#2c2c2e" stroke="#2c2c2e" stroke-width="10" stroke-linejoin="round"/></svg>${L.map((y,i)=>{const[cx,cy]=pt(150,150,98,A0+i*ST);return`<div class="ci" data-i="${i}" style="left:${cx.toFixed(0)}px;top:${cy.toFixed(0)}px;color:${y.c}">${svg(y.ic)}${y.n?`<b style="position:absolute;font-size:13px;color:#000;font-weight:700">${y.n}</b>`:''}</div>`}).join('')}<div class="cl"><b>${esc(x.l)}</b>${esc(x.val)}</div></div>`};
 v.rot=d=>{v.sel=(v.sel+d+6)%6;draw(true)};
 v.press=()=>{it()[v.sel].go();save();applyScr();refreshPanel();if(cur()===v)draw(true)};
 v.tap=i=>{v.sel=i;v.press()};
 v.act=()=>pop();
 return v}

""" + h[i1:]

# ---------- boîte à outils : anneau d'icônes, nom de l'outil choisi au centre ----------
rep("function Toolbox(){const a=inAct();return List('Boîte à outils',()=>{const L=[];",
    "function Toolbox(){const a=inAct();return Ring('Boîte à outils',()=>{const L=[];")
rep("""function Torch(){const v={on:false,lv:100};""", r"""/* Boîte à outils PACE 4 : icônes en couleur disposées sur le bord de l'écran, l'outil choisi est
   agrandi à droite (près de la molette) et son nom s'affiche au centre. La liste tourne en boucle. */
function Ring(title,items){const v={sel:0};
 const get=()=>typeof items==='function'?items():items;
 v.render=()=>{const L=get(),n=L.length;v.sel=((v.sel%n)+n)%n;let s='';
  L.forEach((x,i)=>{let d=i-v.sel;if(d>n/2)d-=n;if(d<-n/2)d+=n;if(d<-5||d>5)return;const on=d===0,ang=90+d*30,r=on?96:118,sz=on?66:32,[cx,cy]=pt(150,150,r,ang);
   s+=`<div class="ti" data-i="${i}" aria-label="${esc(x.t)}" style="left:${(cx-sz/2).toFixed(0)}px;top:${(cy-sz/2).toFixed(0)}px;width:${sz}px;height:${sz}px;color:${x.c||'#fff'};${on?'':'opacity:.92'}">${svg(x.ic)}</div>`});
  return`<div class="v tbx"><span class="sr">${esc(title)}</span>${s}<div class="tbl">${esc(L[v.sel].t)}</div></div>`};
 v.rot=d=>{v.sel+=d;draw(true)};
 v.press=()=>{const x=get()[v.sel];if(x&&x.go)x.go(v,x)};
 v.tap=i=>{v.sel=i;draw(true);v.press()};
 return v}

function Torch(){const v={on:false,lv:100};""")

# ---------- liste des sports : icônes en couleur sans pastille, en arc, « Plus » et « Système » en boucle ----------
i0, i1 = cut('function ActMenu(){', 'const WKS=[')
h = h[:i0] + r"""function ActMenu(){return List('',()=>{const L=[];
 if(susp)L.push({t:'Reprendre',v:`${susp.m.n} · ${fT(susp.t)}`,ic:susp.m.ic,c:CC_[susp.m.c],go:()=>{A=susp;susp=null;A.paused=true;stack=[FACE];push(ActView());push(PauseV())}});
 S.vis.forEach(id=>{const m=MODE[id];if(m)L.push({t:m.n,ic:m.ic,c:CC_[m.c],go:()=>push(Pre(m))})});
 L.push(LINK('Système',System,'gear','#f2f2f7'),LINK('Plus',MoreModes,'more','#f2f2f7'));return L},{glyph:1,loop:1})}
function MoreModes(){return List('Plus',()=>[LINK('Entraînements',Workouts,'chart','#5e5ce6'),LINK('Plans d\'entraînement',Plans,'clock','#5e5ce6'),LINK('Tests de forme',Tests,'pulse','#5e5ce6')]
 .concat(MODES.filter(m=>!S.vis.includes(m.id)).map(m=>({t:m.n,ic:m.ic,c:CC_[m.c],go:()=>push(Pre(m))}))),{glyph:1})}
""" + h[i1:]
rep("const vis=['run','track','trail','indoor','walk','hike','bike','ibike','pool','ows','str','gymc','gpsc','ski','yoga'];",
    "const vis=['run','indoor','trail','track','hike','walk','bike','mtb','gravel','ibike','pool','ows','str','gymc','gpsc','yoga','ski'];")

# ---------- écran de départ : état GPS/FC à gauche, liste de texte à droite, heure et autonomie en bas ----------
rep("""const v=List(m.n,()=>{const L=[{t:o.label?'Démarrer':'Démarrer',v:o.label&&o.label!==m.n?o.label:'',st:true,c:'#30d158',go:()=>tryStart()}];""",
    """const v=List(m.n,()=>{const L=[{t:'Démarrer',v:o.label&&o.label!==m.n?o.label:'',st:true,c:'#30d158',go:()=>tryStart()}];""")
rep("if(m.iv&&!o.iv)L.push(LINK('Entraînement',()=>IvSet(m,v),'chart','#5e5ce6','Intervalles'));",
    "if(m.iv&&!o.iv)L.push(LINK('Intervalle simple',()=>IvSet(m,v),null,null,''));")
rep("if(m.target)L.push(LINK('Course cible',()=>Target(m),'pace','#40a9ff',",
    "if(m.target)L.push(LINK('Course cible',()=>Target(m),null,null,")
rep("),'nav','#30d158',s.nav.route>=0?ROUTES[s.nav.route].n:'Aucun itinéraire'));",
    "),null,null,s.nav.route>=0?ROUTES[s.nav.route].n:'Aucun itinéraire'));")
rep("""  L.push(LINK('Alertes d\\'activité',()=>Alerts(m),'bell','#ff9f0a',alSum(m)),LINK('Raccourcis',()=>Shortcuts(m),'slid','#8e8e93'),LINK('Bouton Action',()=>ActBtn(m),'face','#8e8e93'),LINK('Paramètres',()=>ModeSet(m),'gear','#8e8e93'));return L},""",
    """  L.push(LINK('Alertes d\\'activité',()=>Alerts(m),null,null,alSum(m)),LINK('Raccourcis',()=>Shortcuts(m)),LINK('Bouton Action',()=>ActBtn(m)),LINK('Paramètres',()=>ModeSet(m)));return L},""")
i0, i1 = cut(" {head:()=>{const g=m.gps?Math.min(5,Math.floor(v.gp)):0", " v.t0=Date.now();v.gp=0;")
h = h[:i0] + r""" {side:()=>{const g=m.gps?Math.min(5,Math.floor(v.gp)):0,ok=!m.gps||g>=5,hr=Date.now()-v.t0>2200&&S.set.ohr;
  return`<span class="${m.gps&&!ok?'blink':''}" style="width:26px;height:26px;color:${!m.gps?'#48484a':ok?'#30d158':'#8e8e93'}">${svg('sat')}</span><span class="st-gps">${[0,1,2,3,4].map(i=>`<i class="${i<g?'on':''}" style="height:${6+i*3}px;${i<g?'background:#fff':''}"></i>`).join('')}</span><span class="${hr?'':'blink'}" style="width:24px;height:24px;display:inline-block">${svg('heart','#ff453a').replace('fill="none"',hr?'fill="#ff453a"':'fill="none"')}</span>`},
  foot:()=>{const g=m.gps?Math.min(5,Math.floor(v.gp)):0,ok=!m.gps||g>=5;return`<div class="cen lfoot" style="top:254px;z-index:5;font-size:18px;font-weight:600;display:flex;justify-content:center;gap:8px;align-items:center">${ok?`<span>${hm(now())}</span><span style="display:flex;align-items:center;gap:3px"><span style="width:16px;height:16px;display:inline-block">${svg('bat')}</span>${m.gps?Math.round(battEst().gps)+' h':Math.round(S.bat)+' %'}</span>`:'<span style="color:#aeaeb2;font-weight:500">Recherche GPS…</span>'}</div>`}});
""" + h[i1:]

# ---------- menu de pause : liste de texte sous l'état de l'activité ----------
rep("const pHead=()=>`<div class=\"bk\" style=\"height:136px\"></div><div class=\"cen\" style=\"top:34px;z-index:5\">",
    "const pHead=()=>`<div class=\"bk\" style=\"height:104px\"></div><div class=\"cen\" style=\"top:30px;z-index:5\">")
rep("if(later)L.push({t:'Reprendre plus tard',go:()=>{if(OV)closeOv();susp=A;A=null;stack=[FACE];draw(true);toast('Activité mise de côté',1500);refreshPanel()}});L.push({t:'Pages de données',go:()=>pop()});return L},{head:pHead});",
    "if(later)L.push({t:'Reprendre plus tard',go:()=>{if(OV)closeOv();susp=A;A=null;stack=[FACE];draw(true);toast('Activité mise de côté',1500);refreshPanel()}});L.push({t:'Pages de données',go:()=>pop()});return L},{head:pHead,cy:172});")

p.write_text(h, encoding='utf-8')
print('ok', len(h))
