"""Rend les menus du simulateur Garmin conformes au rendu de la vraie Forerunner 265
(listes, liste des activités, aperçus, menu des commandes, écran avant activité).
Références : manuel d'utilisation Garmin Forerunner 265 (rubrique Commandes, boucle des aperçus)
et photos de la montre (revue DC Rainmaker). À appliquer après integrate_simulators.py :
  python3 scripts/garmin_menus_fr265.py public/simulators/garmin/index.html"""
import sys, pathlib
p = pathlib.Path(sys.argv[1]); h = p.read_text(encoding='utf-8')
def rep(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old[:70])
    h = h.replace(old, new)

# ---------- CSS ----------
i0 = h.index('.ttl{position:absolute;top:0;'); i1 = h.index('.big .row .lb{')
i1 = h.index('\n', i1) + 1
h = h[:i0] + """.ttl{position:absolute;left:0;right:0;height:150px;margin-top:-118px;padding:0 92px 12px;display:flex;align-items:flex-end;justify-content:center;font:400 25px/1.2 Roboto,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:radial-gradient(ellipse 62% 64% at 50% 0,rgba(38,128,206,.62),rgba(22,78,130,.22) 62%,rgba(0,0,0,0) 100%);z-index:3;pointer-events:none}
.ttl span{overflow:hidden;text-overflow:ellipsis}
.lhd{position:absolute;left:0;right:0;text-align:center;font:500 25px/1.2 Roboto,sans-serif;color:#fff;pointer-events:none}
.lhd .bt{display:inline-flex;align-items:center;gap:8px;margin-top:4px}
.row{position:absolute;left:0;right:0;display:flex;align-items:center;gap:18px;padding:0 64px 0 var(--x,74px);transform:translateY(-50%);height:var(--h,76px)}
.row.sel{background:linear-gradient(90deg,color-mix(in srgb,var(--hl,#2f8fe0) 46%,#101b28) 0%,color-mix(in srgb,var(--hl,#2f8fe0) 14%,#17263a) 42%,#18283a 100%)}
.row.sel::before{content:'';position:absolute;left:calc(var(--x,74px) - 24px);top:9px;bottom:9px;width:5px;border-radius:3px;background:var(--hl,#2f8fe0);transform:skewX(-16deg)}
.row .ic{flex:none;width:44px;height:44px;display:grid;place-items:center}
.row .tx{flex:1;display:flex;flex-direction:column;text-align:left;overflow:hidden}
.row .lb{font:400 29px/1.16 Roboto,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .sb{font:400 22px/1.22 Roboto,sans-serif;color:#d2d2d2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row.sel .lb,.row.sel .sb{font-style:italic}.row.sel .sb{color:#fff}
.acts .row .lb{font-size:33px}.acts .row .ic{width:52px;height:52px}
.big .row .lb{font-size:33px}.big .row .sb{font-size:25px}.big.acts .row .lb{font-size:36px}
.tg{flex:none;position:relative;width:22px;height:42px;border-radius:11px;background:#3a3a3c;transition:background .18s}
.tg::after{content:'';position:absolute;left:4px;top:24px;width:14px;height:14px;border-radius:50%;background:#a5a5a5;transition:top .18s}
.tg.on{background:#3ecf5e}.tg.on::after{top:4px;background:#06210d}
.ck{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid #6a6a6a;display:grid;place-items:center}
.ck.on{border-color:#3ecf5e;background:#3ecf5e;color:#000}
.glr{position:absolute;left:0;right:0;height:120px;margin-top:-60px;display:flex;align-items:center;gap:18px;padding:0 40px 0 50px}
.glr.sel{background:linear-gradient(90deg,color-mix(in srgb,var(--hl) 44%,#111a22) 0%,color-mix(in srgb,var(--hl) 12%,#1c2a33) 45%,#1d2b34 100%)}
.glr.sel::before{content:'';position:absolute;left:24px;top:8px;bottom:8px;width:5px;border-radius:3px;background:var(--hl);transform:skewX(-16deg)}
.glr .gi{flex:none;width:54px;display:grid;place-items:center}
.glr .gt{flex:1;overflow:hidden}
.glr .gn{font:400 31px/1.15 Roboto,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.glr.sel .gn{font-style:italic}
.glr .gv{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font:400 29px/1.15 Roboto,sans-serif;white-space:nowrap}
.glr .gv span{overflow:hidden;text-overflow:ellipsis}.glr .gv small{font-size:22px;color:#cfcfcf;overflow:hidden;text-overflow:ellipsis}
.glr .gb{position:relative;height:6px;margin:5px 0 3px;border-radius:3px;background:#3a3f44;overflow:hidden}
.ctlbg{position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 7px),#262728}
.ctli{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;display:grid;place-items:center}
.ctli.on{background:rgba(255,255,255,.13)}
""" + h[i1:]
# anciens styles des aperçus et des commandes
rep('.gcard{position:absolute;left:30px;right:30px;height:150px;margin-top:-75px;border-radius:30px;background:#151517;border:1px solid #2a2a2d;padding:16px 26px;overflow:hidden}\n', '')
rep('.grow{position:absolute;left:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:12px;font-size:21px;white-space:nowrap}\n', '')
rep('.cg{position:absolute;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;display:grid;place-items:center;background:#262628;color:#fff}\n.cg.on{background:var(--a);color:#001018}\n.cg.fo{box-shadow:0 0 0 4px #000,0 0 0 7px #fff}\n', '')

# ---------- listes ----------
rep("const title=t=>t?`<div class=\"ttl\">${esc(t)}</div>`:'';",
    "const title=(t,y=118)=>t?`<div class=\"ttl\" style=\"top:${y}px\"><span>${esc(t)}</span></div>`:'';\n"
    "// en-tête de la liste des activités : date et batterie, comme sur la montre\n"
    "function battIco(){const b=clamp(S.d.batt,0,100),c=b<=15?'#ff3b30':b<=30?'#ffb020':'#34c759';return `<svg width=\"34\" height=\"18\" viewBox=\"0 0 34 18\" aria-hidden=\"true\"><rect x=\"1\" y=\"1\" width=\"28\" height=\"16\" rx=\"3\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"/><rect x=\"30\" y=\"6\" width=\"3\" height=\"6\" rx=\"1\" fill=\"#fff\"/><rect x=\"4\" y=\"4\" width=\"${(22*b/100).toFixed(1)}\" height=\"10\" rx=\"1\" fill=\"${c}\"/></svg>`}\n"
    "function actHead(y){const d=new Date();return `<div class=\"lhd\" style=\"top:${y-112}px\">${DAYS[d.getDay()]} ${d.getDate()}<br><span class=\"bt\">${battTxt()} ${battIco()}</span></div>`}")

i0 = h.index('function rowsHTML(items,sel,cy=218,gap=78){'); i1 = h.index('function act(it,v){')
h = h[:i0] + """// Liste façon Forerunner 265 : texte aligné à gauche, élément sélectionné sur une bande
// colorée avec un trait oblique, libellé en italique. Le titre défile avec la liste.
function rowH(it){return subOf(it)?100:78}
function rowsHTML(items,sel,o={}){
 const cy=o.cy??206,hs=items.map(rowH);let h='';const ys=[];ys[sel]=sel===0&&o.top!=null?o.top+hs[0]/2:cy;
 for(let i=sel-1;i>=0;i--)ys[i]=ys[i+1]-(hs[i]+hs[i+1])/2;
 for(let i=sel+1;i<items.length;i++)ys[i]=ys[i-1]+(hs[i]+hs[i-1])/2;
 for(let i=0;i<items.length;i++){const y=ys[i];if(y<-70||y>486)continue;const it=items[i];
  const hl=o.itemHl&&it.ic?it.ic:(o.hl||'#2f8fe0');
  h+=`<div class="row${i===sel?' sel':''}" data-a="row:${i}" style="top:${y.toFixed(0)}px;--h:${hs[i]}px;--hl:${hl};--x:${it.icon?(o.x??50):74}px">${rowInner(it)}</div>`}
 return {html:h,top:ys[0]-hs[0]/2};
}
""" + h[i1:]
rep("const icn=it.icon?`<div class=\"ic\" style=\"color:${it.ic||'#fff'}\">${ic(it.icon,24)}</div>`:'';",
    "const icn=it.icon?`<div class=\"ic\" style=\"color:${it.ic||'#fff'}\">${ic(it.icon,34)}</div>`:'';")
rep("render(){const its=v.its(),tt=typeof o.title==='function'?o.title():o.title;if(!its.length)return title(tt)+`<div class=\"info\"><div>${esc(o.empty||'Aucun élément')}</div></div>`;v.sel=clamp(v.sel,0,its.length-1);return `<div class=\"${S.sys.big?'big':''}\">${title(tt)}${rowsHTML(its,v.sel)}${sbar(v.sel,its.length)}</div>`},",
    "render(){const its=v.its(),tt=typeof o.title==='function'?o.title():o.title;if(!its.length)return title(tt)+`<div class=\"info\"><div>${esc(o.empty||'Aucun élément')}</div></div>`;v.sel=clamp(v.sel,0,its.length-1);const r=rowsHTML(its,v.sel,{top:o.head?140:150,itemHl:o.itemHl,x:o.head?44:50});return `<div class=\"${S.sys.big?'big':''}${o.head?' acts':''}\">${o.head?o.head(r.top):title(tt,r.top)}${r.html}${sbar(v.sel,its.length)}</div>`},")
# vue Réorganiser : même rendu
rep("return title('Réorganiser')+rowsHTML(L.map((s,j)=>({label:scName(s,j,st),sub:j===i?'UP / DOWN pour déplacer':'',icon:s.t==='vp'?'partner':s.t==='hrg'?'heart':'layers'})),i)+",
    "const r=rowsHTML(L.map((s,j)=>({label:scName(s,j,st),sub:j===i?'UP / DOWN pour déplacer':'',icon:s.t==='vp'?'partner':s.t==='hrg'?'heart':'layers'})),i,{top:150});return title('Réorganiser',r.top)+r.html+")
# liste des activités : en-tête date + batterie, bande de la couleur de l'activité
rep("function actListView(){return listView({title:'Activités',items:",
    "function actListView(){return listView({title:'Activités',head:actHead,itemHl:true,items:")

# ---------- aperçus (glances) ----------
i0 = h.index("  render(){const ids=glIds();v.sel=clamp(v.sel,0,ids.length-1);let h='';")
i1 = h.index("   return h+sbar(v.sel,ids.length)},", i0)
h = h[:i0] + """  render(){const ids=glIds();v.sel=clamp(v.sel,0,ids.length-1);let h='';
   for(let k=-2;k<=2;k++){const i=v.sel+k;if(i<0||i>=ids.length)continue;const g=GL[ids[i]],col=typeof g.c==='function'?g.c():g.c;const bar=g.b?g.b():null;
    h+=`<div class="glr${k===0?' sel':''}" data-a="row:${i}" style="top:${208+k*124}px;--hl:${col}"><div class="gi">${ic(g.i,46,col)}</div><div class="gt"><div class="gn">${esc(g.t)}</div>${bar?`<div class="gb">${bar}</div>`:''}<div class="gv"><span>${esc(g.v())}</span>${g.s()?`<small>${esc(g.s())}</small>`:''}</div></div></div>`}
""" + h[i1:]
# barres façon montre : zones FC et progression des pas
rep(" hr:{t:'Fréquence cardiaque',i:'heart',c:'#ff3b30',",
    " hr:{t:'Fréquence cardiaque',i:'heart',c:'#ff3b30',b:()=>`<div style=\"position:absolute;inset:0;background:linear-gradient(90deg,#8e8e93 0 20%,#2fa8ff 20% 40%,#34c759 40% 60%,#ff8a00 60% 80%,#ff3b30 80%)\"></div>`,")
rep(" steps:{t:'Pas',i:'steps',c:'#2fa8ff',",
    " steps:{t:'Pas',i:'steps',c:'#2fa8ff',b:()=>`<div style=\"position:absolute;left:0;top:0;bottom:0;width:${(clamp(S.d.steps/S.d.goal,0,1)*100).toFixed(0)}%;background:#2fa8ff\"></div>`,")

# ---------- menu des commandes : icônes en anneau, nom au centre ----------
rep("const ctlItems=()=>CTL.filter(c=>!S.ctl.hidden.includes(c.id));",
    "const ctlItems=()=>CTL.filter(c=>!S.ctl.hidden.includes(c.id));\n"
    "const CTLC={dnd:'#d8d8dc',sleep:'#8e5bd9',bright:'#f2f2f2',lamp:'#f2f2f2',saver:'#34c759',air:'#f2f2f2',phone:'#2f7bf5',wifi:'#2f7bf5',music:'#ff4fa3',stopw:'#f2f2f2',timer:'#f2f2f2',alarm:'#a066d8',hist:'#2f7bf5',sync:'#2f7bf5',find:'#ff7a1a',spo2:'#5ac8fa',bcast:'#ff3b30',wallet:'#2f8fe0',lock:'#c9c9ce',off:'#e5e5ea'};\n"
    "const CTLN=10;")
i0 = h.index("  render(){const it=ctlItems();v.sel=clamp(v.sel,0,it.length-1);const row=Math.floor(v.sel/3);")
i1 = h.index("   return h+sbar(v.sel,it.length)},", i0)
h = h[:i0] + """  render(){const it=ctlItems();v.sel=clamp(v.sel,0,it.length-1);const pg=Math.floor(v.sel/CTLN),np=Math.ceil(it.length/CTLN);const d=new Date();
   let h=`<div class="ctlbg"></div><div class="ctr" style="top:160px;font-size:34px;padding:0 92px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it[v.sel].l)}</div><div class="ctr c" style="top:236px;font-size:27px;display:flex;justify-content:center;align-items:center;gap:10px">${clock(d)}${ampm(d)} ${battIco()}</div>`;
   for(let s=0;s<CTLN;s++){const i=pg*CTLN+s;if(i>=it.length)break;const a=-108+s*36,[x,y]=pt(208,208,160,a);const on=it[i].on&&it[i].on();
    if(i===v.sel)h+=svg(arc(208,208,203,a-13,a+13,'#1ea0ff',6));
    h+=`<div class="ctli${on?' on':''}" data-a="row:${i}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;color:${CTLC[it[i].id]||'#fff'}">${ic(it[i].i,38)}</div>`}
   if(np>1)h+=pdots(pg,np);
""" + h[i1:]
rep("   return h+sbar(v.sel,it.length)},\n  up(){const n=ctlItems().length;v.sel=(v.sel-1+n)%n},",
    "   return h},\n  up(){const n=ctlItems().length;v.sel=(v.sel-1+n)%n},")
rep("swipe(d){const n=ctlItems().length;if(d==='up')v.sel=Math.min(n-1,v.sel+3);else if(d==='down')v.sel=Math.max(0,v.sel-3);",
    "swipe(d){const n=ctlItems().length;if(d==='up')v.sel=Math.min(n-1,(Math.floor(v.sel/CTLN)+1)*CTLN);else if(d==='down')v.sel=Math.max(0,(Math.floor(v.sel/CTLN)-1)*CTLN);")

# ---------- écran avant activité ----------
i0 = h.index(" render(){const P=A.P,a=ACC[A.st.accent],need=A.gpsMode!=='Désactivé',ok=A.gpsP>=1;")
i1 = h.index(" start(){startAct()},back(){A=null;pop()},hup(){push(actMenuView())},", i0)
h = h[:i0] + """ render(){const P=A.P,a=ACC[A.st.accent],need=A.gpsMode!=='Désactivé',ok=A.gpsP>=1,d=new Date();
  const extra=A.wk?A.wk.n:A.nav?A.nav.name:P.track?'Couloir '+A.st.lane:'';const gc=need?(ok?'#34c759':'#ffb020'):'#8e8e93';
  return `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 60% at 50% 18%,color-mix(in srgb,${a} 22%,#000),#000 72%)"></div>`
  +`<div class="ctr" style="top:46px;color:${a}">${ic(P.i,50)}</div>`
  +`<div class="ab" data-a="gear" style="left:12px;top:150px;width:46px;height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px">${'<i style="width:7px;height:7px;border-radius:50%;background:#fff"></i>'.repeat(3)}</div>`
  +`<div class="ab" style="left:84px;right:56px;top:108px"><div style="font:italic 400 40px/1.1 Roboto,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(P.n)}</div>`
  +`<div style="font-size:23px;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${need?(ok?'GPS prêt · '+esc(A.gpsMode):'Recherche GPS…'):'Intérieur · GPS désactivé'}</div>`
  +`<div style="position:relative;height:7px;margin-top:9px;border-radius:4px;background:#2c2c2e;overflow:hidden"><div style="position:absolute;left:0;top:0;bottom:0;width:${need?(A.gpsP*100).toFixed(0):100}%;background:${gc}"></div></div>`
  +`<div style="display:flex;align-items:center;gap:14px;margin-top:9px;font-size:21px;color:#34c759">${S.conn.bt&&!S.conn.air?ic('phone',22):''}<span style="color:#fff">${icf('heart',20,'#ff3b30')} ${A.hrD??'--'}</span>${extra?`<span style="color:${a};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(extra)}</span>`:''}</div></div>`
  +`<div class="ab" style="left:40px;right:40px;top:262px;height:2px;background:linear-gradient(90deg,transparent,${a} 30%,${a} 70%,transparent)"></div>`
  +`<div class="ctr c" style="top:274px;font-size:27px;display:flex;justify-content:center;align-items:center;gap:10px">${clock(d)}${ampm(d)} ${battIco()}</div>`
  +`<div class="ctr c" data-a="go" style="top:306px;font-size:56px;font-weight:500;line-height:1.1">0:00<sup style="font-size:26px">00</sup></div>`
  +`<div class="ctr" style="top:372px;color:#cfcfcf">${ic('down',22)}</div>`},
""" + h[i1:]

# ---------- réglages fins ----------
rep(".ttl{position:absolute;left:0;right:0;height:150px;margin-top:-118px;padding:0 92px 12px;", ".ttl{position:absolute;left:0;right:0;height:150px;margin-top:-150px;padding:0 92px 10px;")
rep("const title=(t,y=118)=>", "const title=(t,y=88)=>")
rep(".acts .row .lb{font-size:33px}", ".acts .row .lb{font-size:31px}")
rep(".big.acts .row .lb{font-size:36px}", ".big.acts .row .lb{font-size:34px}")
rep(".glr .gn{font:400 31px/1.15", ".glr .gn{font:400 29px/1.15")
rep(".glr .gv span{overflow:hidden;text-overflow:ellipsis}.glr .gv small{font-size:22px;color:#cfcfcf;overflow:hidden;text-overflow:ellipsis}",
    ".glr .gv span{flex:none;max-width:100%;overflow:hidden;text-overflow:ellipsis}.glr .gv small{min-width:0;font-size:21px;color:#cfcfcf;overflow:hidden;text-overflow:ellipsis}")
rep("""<div class="ctr" style="top:160px;font-size:34px;padding:0 92px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it[v.sel].l)}</div>""",
    """<div class="ab" style="left:96px;right:96px;top:118px;height:96px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:31px;line-height:1.12;overflow:hidden">${esc(it[v.sel].l)}</div>""")
rep("   if(np>1)h+=pdots(pg,np);\n",
    "   if(np>1)h+=`<div class=\"ctr\" style=\"top:282px;display:flex;justify-content:center;gap:8px\">${Array.from({length:np},(_,k)=>`<i style=\"width:${k===pg?9:7}px;height:${k===pg?9:7}px;border-radius:50%;background:${k===pg?'#fff':'#666'}\"></i>`).join('')}</div>`;\n")

# anciens interrupteurs horizontaux
old = """.tg{flex:none;width:52px;height:30px;border-radius:15px;background:#3a3a3d;position:relative}
.tg::after{content:'';position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;background:#b9b9b9;transition:left .18s}
.tg.on{background:var(--a)}.tg.on::after{left:26px;background:#fff}
.ck{flex:none;width:30px;height:30px;border-radius:50%;border:2px solid #555;display:grid;place-items:center}
.ck.on{border-color:var(--a);background:var(--a);color:#000}
"""
rep(old, '')

# --- passe 2 : mesures relevées sur les images du manuel Garmin et les photos de la montre ---
# listes de réglages : libellé 30 px, sous-libellé presque aussi grand, lignes 74 / 108 px
rep(".row .lb{font:400 29px/1.16", ".row .lb{font:400 30px/1.16")
rep(".row .sb{font:400 22px/1.22 Roboto,sans-serif;color:#d2d2d2;", ".row .sb{font:400 25px/1.2 Roboto,sans-serif;color:#e4e4e4;")
rep("function rowH(it){return subOf(it)?100:78}", "function rowH(it,acts){return acts?100:subOf(it)?108:74}")
rep("const cy=o.cy??206,hs=items.map(rowH);", "const cy=o.cy??206,hs=items.map(it=>rowH(it,o.acts));")
# le titre est au-dessus du premier élément, l'élément choisi reste vers le centre
rep("const r=rowsHTML(its,v.sel,{top:o.head?140:150,itemHl:o.itemHl,x:o.head?44:50});",
    "const r=rowsHTML(its,v.sel,{top:o.head?158:(its[0]&&subOf(its[0])?146:163),itemHl:o.itemHl,x:o.head?40:50,acts:!!o.head});")
rep(".ttl{position:absolute;left:0;right:0;height:150px;margin-top:-150px;padding:0 92px 10px;", ".ttl{position:absolute;left:0;right:0;height:150px;margin-top:-178px;padding:0 92px 10px;")
# liste des activités : très gros texte et grandes icônes, date et batterie tout en haut, trait sur toute la hauteur
rep(".acts .row .lb{font-size:31px}.acts .row .ic{width:52px;height:52px}",
    ".acts .row{gap:20px;padding-right:34px}.acts .row .lb{font-size:34px}.acts .row .ic{width:58px;height:58px}.acts .row.sel::before{top:0;bottom:0;width:6px;left:12px;transform:skewX(-13deg)}")
rep(".big.acts .row .lb{font-size:34px}", ".big.acts .row .lb{font-size:37px}")
rep("const icn=it.icon?`<div class=\"ic\" style=\"color:${it.ic||'#fff'}\">${ic(it.icon,34)}</div>`:'';",
    "const icn=it.icon?`<div class=\"ic\" style=\"color:${it.ic||'#fff'}\">${ic(it.icon,it.big?50:34)}</div>`:'';")
rep(".lhd{position:absolute;left:0;right:0;text-align:center;font:500 25px/1.2 Roboto,sans-serif;", ".lhd{position:absolute;left:0;right:0;text-align:center;font:500 28px/1.25 Roboto,sans-serif;")
rep("return `<div class=\"lhd\" style=\"top:${y-112}px\">", "return `<div class=\"lhd\" style=\"top:${y-138}px\">")
rep("function actListView(){return listView({title:'Activités',head:actHead,itemHl:true,items:()=>[...PKEYS.filter(k=>S.acts[k].fav).map(k=>({label:PROF[k].n,icon:PROF[k].i,",
    "function actListView(){return listView({title:'Activités',head:actHead,itemHl:true,items:()=>[...PKEYS.filter(k=>S.acts[k].fav).map(k=>({big:1,label:PROF[k].n,icon:PROF[k].i,")
# pas de barre de défilement à gauche sur la vraie montre
rep("${r.html}${sbar(v.sel,its.length)}</div>`},", "${r.html}</div>`},")
# aperçus : lignes de 130 px, titre 36 px, icône 56 px, trait oblique sur toute la hauteur de la bande
rep(".glr{position:absolute;left:0;right:0;height:120px;margin-top:-60px;display:flex;align-items:center;gap:18px;padding:0 40px 0 50px}",
    ".glr{position:absolute;left:0;right:0;height:118px;margin-top:-59px;display:flex;align-items:center;gap:14px;padding:0 30px 0 50px}")
rep(".glr.sel::before{content:'';position:absolute;left:24px;top:8px;bottom:8px;width:5px;border-radius:3px;background:var(--hl);transform:skewX(-16deg)}",
    ".glr.sel::before{content:'';position:absolute;left:22px;top:0;bottom:0;width:6px;background:var(--hl);transform:skewX(-13deg)}")
rep(".glr .gi{flex:none;width:54px;", ".glr .gi{flex:none;width:58px;")
rep(".glr .gn{font:400 29px/1.15", ".glr .gn{font:400 36px/1.12")
rep(".glr .gv{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font:400 29px/1.15", ".glr .gv{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font:400 31px/1.15")
rep(".glr .gv small{min-width:0;font-size:21px;color:#cfcfcf;", ".glr .gv small{min-width:0;font-size:26px;color:#fff;")
rep("style=\"top:${208+k*124}px;--hl:${col}\"><div class=\"gi\">${ic(g.i,46,col)}</div>", "style=\"top:${208+k*130}px;--hl:${col}\"><div class=\"gi\">${ic(g.i,54,col)}</div>")
rep("   return h+sbar(v.sel,ids.length)},", "   return h},")
# zones FC séparées par de petits espaces, comme sur la montre
rep("linear-gradient(90deg,#8e8e93 0 20%,#2fa8ff 20% 40%,#34c759 40% 60%,#ff8a00 60% 80%,#ff3b30 80%)", "linear-gradient(90deg,#8e8e93 0 19%,transparent 19% 21%,#2fa8ff 21% 39%,transparent 39% 41%,#34c759 41% 59%,transparent 59% 61%,#ff8a00 61% 79%,transparent 79% 81%,#ff3b30 81%)")
rep(".glr .gb{position:relative;height:6px;margin:5px 0 3px;border-radius:3px;background:#3a3f44;overflow:hidden}", ".glr .gb{position:relative;height:6px;margin:5px 0 3px;background:#3a3f44;overflow:hidden}")
# commandes : fond noir, grosses icônes, grand libellé, heure + batterie dessous
rep(".ctlbg{position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 7px),#262728}",
    ".ctlbg{position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(80,170,160,.07) 0 1px,transparent 1px 6px),#0c0d0e}")
rep(".ctli{position:absolute;width:62px;height:62px;margin:-31px 0 0 -31px;", ".ctli{position:absolute;width:66px;height:66px;margin:-33px 0 0 -33px;")
rep("""<div class="ab" style="left:96px;right:96px;top:118px;height:96px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:31px;line-height:1.12;overflow:hidden">${esc(it[v.sel].l)}</div><div class="ctr c" style="top:236px;font-size:27px;""",
    """<div class="ab" style="left:92px;right:92px;top:132px;height:116px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:${it[v.sel].l.length>12?34:40}px;line-height:1.1;overflow:hidden">${esc(it[v.sel].l)}</div><div class="ctr" style="top:268px;font-size:27px;""")
rep("const a=-108+s*36,[x,y]=pt(208,208,160,a);", "const a=-105+s*36,[x,y]=pt(208,208,163,a);")
rep("if(i===v.sel)h+=svg(arc(208,208,203,a-13,a+13,'#1ea0ff',6));",
    "if(i===v.sel)h+=svg(`<defs><linearGradient id=\"cga\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#1ea0ff\" stop-opacity=\".2\"/><stop offset=\".5\" stop-color=\"#38c6ff\"/><stop offset=\"1\" stop-color=\"#1ea0ff\" stop-opacity=\".2\"/></linearGradient></defs>`+arc(208,208,204,a-10,a+12,'url(#cga)',5));")
rep("${ic(it[i].i,38)}</div>`}", "${ic(it[i].i,46)}</div>`}")
rep("   if(np>1)h+=`<div class=\"ctr\" style=\"top:282px;", "   if(np>1)h+=`<div class=\"ctr\" style=\"top:314px;")
# icône batterie un peu plus grande (commandes, liste des activités, avant activité)
rep("return `<svg width=\"34\" height=\"18\" viewBox=\"0 0 34 18\"", "return `<svg width=\"40\" height=\"21\" viewBox=\"0 0 34 18\"")

p.write_text(h, encoding='utf-8'); print('menus FR265 appliqués :', p)
