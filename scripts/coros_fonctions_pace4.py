"""Ajoute au simulateur COROS les fonctions de la vraie PACE 4 qui manquaient : triathlon et multisport
avec transitions, étapes de musculation / piscine / ski / corde à sauter / fitness hybride, menus de pause,
annulation d'un tour, réglages système (code d'accès, mode avion, alerte de mouvement), etc.
Références : support.coros.com (Triathlon, Multisport, Dial Press, Strength Mode, Pool Swim, Ski,
Hybrid Fitness, Structured Workouts, Passcodes, Move Alerts, notes de version PACE 4).
Le code ajouté est dans coros_fonctions_pace4.js. À appliquer après coros_menus_pace4.py :
  python3 scripts/coros_fonctions_pace4.py public/simulators/coros/index.html"""
import sys, pathlib
p = pathlib.Path(sys.argv[1]); h = p.read_text(encoding='utf-8')
assert 'coros-menus-pace4' in h, 'appliquer coros_menus_pace4.py avant'
assert 'coros-fonctions-pace4' not in h, 'déjà appliqué'
def rep(old, new, n=1):
    global h
    assert h.count(old) == n, (h.count(old), old[:90])
    h = h.replace(old, new)

# ---------- styles ----------
rep('.kvs{position:absolute;left:52px', """.pd{position:absolute;width:62px;height:44px;margin:-22px 0 0 -31px;display:grid;place-items:center;font-size:27px;font-weight:600;border-radius:22px;color:#d1d1d6}.pd.on{background:#2c2c2e;color:#fff}
.skd~.atop,.skd~.atop span{color:#111!important}.v.face.nt .f-time{color:#ff453a}
.kvs{position:absolute;left:52px""")

# ---------- catalogue : intervalles aussi en gravel, VTT et corde à sauter ----------
rep("['dist','speed','cad','hr','power','nutri'],{nav:1}],", "['dist','speed','cad','hr','power','nutri'],{nav:1,iv:1}],")
rep("['mtb','VTT','MTB','bike','bike',1,'bike',['dist','speed','hr','power','nutri'],{nav:1}],", "['mtb','VTT','MTB','bike','bike',1,'bike',['dist','speed','hr','power','nutri'],{nav:1,iv:1}],")
rep("['rope','Corde à sauter','Jump Rope','gym','heart',0,'gym',['hr'],{}],", "['rope','Corde à sauter','Jump Rope','gym','heart',0,'gym',['hr'],{iv:1}],")

# ---------- champs de données ----------
rep("stride:['Longueur foulée','cad','cd'],", "stride:['Longueur foulée','cad','cd'],gct:['Contact au sol','cad','cd'],vosc:['Hauteur foulée','cad','cd'],vrat:['Ratio de foulée','cad','cd'],")
rep("p3:['Puissance 3 s','bolt','pw'],", "p3:['Puissance 3 s','bolt','pw'],torq:['Couple tour','bolt','pw'],")
rep("alt:['Altitude','mtn','el'],", "alt:['Altitude','mtn','el'],grade:['Pente','mtn','el'],")
rep("steps:['Pas','steps','cd']", "steps:['Pas','steps','cd'],len:['Longueurs','lap','pc'],strk:['Mouvements','cad','cd'],swolf:['SWOLF moy.','cad','cd'],jump:['Sauts','cad','cd'],temp:['Température','thermo','el']")
rep("if(k==='swim')return[{l:3,f:['time','dist','pace']},{l:2,f:['apace','laps']}];", "if(k==='swim')return[{l:3,f:['time','dist','pace']},{l:3,f:['apace','strk','swolf']},{l:2,f:['hr','laps']}];")
rep(" case'dist':return nd?['--']:[fD(A.dist),uD()];\n case'pace':", """ case'gct':return[runLike(A.m)&&A.cad?String(Math.round(232+(A.pace-320)*.18)):'--','ms'];case'vosc':return[runLike(A.m)&&A.cad?dec(8.4+(A.pace-320)*.004,1):'--','cm'];case'vrat':return[runLike(A.m)&&A.cad?dec((8.4+(A.pace-320)*.004)/Math.max(.4,A.spd*60/A.cad),1):'--','%'];
 case'torq':return[lt&&L.p&&A.cad&&A.m.k==='bike'?dec(L.p/lt/(A.cad*Math.PI/30),1):'--','N·m'];case'grade':return[dec(A.grade*100,1),'%'];case'temp':return[fC(23)];
 case'len':return[A.pool?String(Math.floor(A.dist/poolLen())):'--'];case'strk':return[A.pool?String(Math.round(A.pool.st)):'--'];case'swolf':return[A.pool&&A.dist>=poolLen()?String(Math.round(poolLen()*(A.t/A.dist)+A.pool.st/A.dist*poolLen())):'--'];case'jump':return[A.rope?thou(A.rope.j):'--'];
 case'dist':case'ldist':if(isSw(A.m))return dTxt(k==='dist'?A.dist:ld,A.m).replace(/ (m|yd)$/,'|$1').split('|');return k==='ldist'?[fD(ld),uD()]:nd?['--']:[fD(A.dist),uD()];
 case'pace':if(isSw(A.m))return[A.spd>.3?swP(A.pace):'--:--',swU()];return[A.spd>.3?fP(A.pace):'--:--',uP()];
 case'apace':if(isSw(A.m))return[A.dist>20?swP(A.t/A.dist*1000):'--:--',swU()];return[A.dist>20?fP(A.t/A.dist*1000):'--:--',uP()];
 case'lpace':if(isSw(A.m))return[ld>15?swP(lt/ld*1000):'--:--',swU()];return[ld>15?fP(lt/ld*1000):'--:--',uP()];
 case'_pace':""")
rep("return[A.spd>.3?fP(A.pace):'--:--',uP()];\n case'apace':return[A.dist>20?fP(A.t/A.dist*1000):'--:--',uP()];\n case'lpace':return[ld>15?fP(lt/ld*1000):'--:--',uP()];\n case'llpace'", "return['--'];\n case'llpace'")
rep(" case'_pace':return['--'];\n", "")
rep("case'ldist':return[fD(ld),uD()];\n case'kcal'", "\n case'kcal'")
rep("case'tot':return[fT(A.tt)]", "case'tot':return[fT(seqSum('tt'))]")

# ---------- widgets : baromètre réglable, détails manquants ----------
rep("""baro(){const a=seeded(36,1016,1.4,3);return W('Baromètre',`<div class="cen" style="top:64px"><div class="big">${Math.round(a[a.length-1])}</div><div class="sm">hPa</div></div><div class="cen" style="top:150px">${spark(a,190,54,'#40a9ff',1)}</div><div class="cen sm" style="top:216px">Max ${Math.round(Math.max(...a))} · Min ${Math.round(Math.min(...a))}</div>`)},""",
    """baro(){const n=S.set.pR||6,a=seeded(n*6,1016,1.4,3);return W('Baromètre',`<div class="cen" style="top:64px"><div class="big">${prV(a[a.length-1])}</div><div class="sm">${prU()} · ${n} dernières heures</div></div><div class="cen" style="top:150px">${spark(a,190,54,'#40a9ff',1)}</div><div class="cen sm" style="top:216px">Max ${prV(Math.max(...a))} · Min ${prV(Math.min(...a))} · Moy. ${prV(a.reduce((x,y)=>x+y)/a.length)}</div>`)},""")
rep("baro:()=>[wb(Math.round(seeded(36,1016,1.4,3)[35]),'hPa'),78],", "baro:()=>{const a=seeded((S.set.pR||6)*6,1016,1.4,3);return[wb(prV(a[a.length-1]),prU()),78]},")
rep("""baro(){return Pages([pg('Historique 72 h',`<div class="cen" style="top:100px">${spark(seeded(72,1015,1.6,17),210,80,'#40a9ff',1)}</div>`),""",
    """elev(){return Pages([pg('24 dernières heures',`<div class="cen" style="top:100px">${spark(seeded(48,112,6,19),210,80,'#32d7a0',1)}</div><div class="cen sm" style="top:200px">Mise à jour toutes les 10 min</div>`)])},
temp(){return Pages([pg('24 dernières heures',`<div class="cen" style="top:100px">${spark(seeded(48,23,2.4,23),210,80,'#ff9f0a',1)}</div><div class="cen sm" style="top:200px">Max ${fC(26)} · Min ${fC(19)}</div>`)])},
stress(){return Pages(S.set.stress?[pg('Aujourd\\'hui',`<div class="cen" style="top:92px">${spark(seeded(48,32,16,29).map(x=>clamp(x,5,95)),210,80,'#5ac8fa',1)}</div><div class="kvs" style="top:188px;left:66px;right:66px;font-size:17px"><span>Repos</span><b>61 %</b><span>Faible</span><b>27 %</b><span>Moyen à élevé</span><b>12 %</b></div>`)]:[])},
week(){const w=weekKm(),d='LMMJVSD',mx=Math.max(...w.run,1),t=(now().getDay()+6)%7;return Pages([pg('Course par jour',`<div class="cen bars" style="top:92px;height:110px;gap:10px">${w.run.map((x,i)=>`<i style="width:18px;height:${4+100*x/mx}px;background:${i===t?S.set.theme:'#48484a'}"></i>`).join('')}</div><div class="cen" style="top:210px;font-size:14px;color:#8e8e93;display:flex;justify-content:center;gap:16px">${d.split('').map(c=>`<span style="width:12px">${c}</span>`).join('')}</div>`)])},
cycle(){return Pages([pg('Prévisions',`<div class="kvs" style="top:92px;left:56px;right:56px;font-size:18px;gap:9px"><span>Ovulation</span><b>dans 5 j</b><span>Prochaines règles</span><b>dans 19 j</b><span>Durée du cycle</span><b>28 j</b></div><div class="cen sm" style="top:210px;padding:0 60px">Données d'exemple</div>`)])},
baro(){return Pages([24,48,72].map((n,i)=>pg(`Historique ${n} h`,`<div class="cen" style="top:100px">${spark(seeded(n,1015,1.6,17+i),210,80,'#40a9ff',1)}</div><div class="cen sm" style="top:204px">Appuyez pour les réglages</div>`)).concat([""")
rep("'Désactivée. Système › Capteurs › Baromètre.'}</div>`)])},", "'Désactivée. Appuyez pour les réglages.'}</div>`)]))},")
rep("const d=WD[k]?WD[k]().fns:[];", "const D=WD[k]?WD[k]():null;if(D&&!D.fns){push(D);return}const d=D?D.fns:[];")  # Notifications et Activité précédente ouvrent une liste
rep("push(Pages([()=>WR[k]()].concat(rest)))};", "push(Pages([()=>WR[k]()].concat(rest),k==='baro'?{press:()=>push(BaroSet())}:{}))};")
rep("""<span>Demain</span><b>${fC(2)} / ${fC(8)}</b></div><div class="cen sm" style="top:228px">Données d'exemple</div>`)])},""",
    """<span>Qualité de l'air</span><b>32 · bonne</b></div><div class="cen sm" style="top:228px">Données d'exemple</div>`),
 pg('6 prochaines heures',`<div class="kvs" style="top:66px;left:66px;right:66px;font-size:18px;gap:5px">${[7,7,6,6,5,4].map((t,i)=>`<span>${pad((now().getHours()+i+1)%24)} h</span><b>${fC(t)} · ${[10,20,30,30,20,10][i]} %</b>`).join('')}</div>`),
 ...[0,7].map(o=>pg(`Jours ${o+1} à ${o+7}`,`<div class="kvs" style="top:56px;left:66px;right:66px;font-size:17px;gap:3px">${[2,3,1,0,4,5,3].map((t,i)=>{const d=now();d.setDate(d.getDate()+o+i+1);return`<span>${JOURS[d.getDay()]} ${d.getDate()}</span><b>${fC(t+o/7)} / ${fC(t+6+o/7)}</b>`}).join('')}</div>`))])},""")

# ---------- semaine et historique : les sports d'un triathlon comptent chacun dans leur total ----------
rep("const k=MODE[h.m]?MODE[h.m].c:'';const i=Math.floor((h.ts-mon.getTime())/864e5);\n  if(k==='run'&&i>=0&&i<7)r.run[i]+=h.dist/1000;else if(k==='bike')r.bike+=h.dist/1000;else if(k==='swim')r.swim+=h.dist/1000});",
    "const i=Math.floor((h.ts-mon.getTime())/864e5);(SEQ_DEF[h.m]&&h.segs?h.segs.filter(x=>x.m):[{m:h.m,d:h.dist}]).forEach(x=>{const k=MODE[x.m]?MODE[x.m].c:'';\n  if(k==='run'&&i>=0&&i<7)r.run[i]+=x.d/1000;else if(k==='bike')r.bike+=x.d/1000;else if(k==='swim')r.swim+=x.d/1000})});")

# ---------- cadran en rouge en mode Sommeil, icône du mode avion ----------
rep(" render:()=>FF[FACES[S.set.face][1]](),", " render:()=>{const x=FF[FACES[S.set.face][1]]();return S.set.mode==='sleep'?x.replace('class=\"v face\"','class=\"v face nt\"'):x},")
rep("function status(){const a=[];if(S.set.phone)", "function status(){const a=[];if(S.set.air)a.push(svg('plane'));if(S.set.phone)")
rep("more:'<circle", "plane:'<path d=\"M12 3c1 0 1.6 1 1.6 2.4V10l7 4v2l-7-2v4l2 1.6V21l-3.6-1L8.4 21v-1.4l2-1.6v-4l-7 2v-2l7-4V5.4C10.4 4 11 3 12 3z\"/>',\nmore:'<circle")

# ---------- boîte à outils ----------
rep(" if(a)L.push(LINK('Paramètres d\\'activité',()=>ActSet(A.m,true),'slid','#ff6a3d'));", " if(a&&!A.trans)L.push(LINK('Paramètres d\\'activité',()=>ActSet(A.m,true),'slid','#ff6a3d'));")
rep("LINK('Navigation',()=>NavTool(),'nav','#30d158'));", "...(a&&A.trans?[]:[LINK('Navigation',()=>NavTool(),'nav','#30d158')]));")
rep("LINK('Diffusion de la FC',HRB,'bcast'", "LINK('Diffusion de la FC',noAir(HRB),'bcast'")
rep("LINK('Contrôle de caméra',Camera,'cam'", "LINK('Contrôle de caméra',noAir(Camera),'cam'")
rep("LINK('Trouver mon téléphone',FindPh,", "LINK('Trouver mon téléphone',noAir(FindPh),")
rep("LINK('Musique',Music,'music'", "LINK('Musique',noAir(Music),'music'")
# Navigation : suivre un itinéraire depuis la boîte à outils, avant ou pendant l'activité
rep(" L.push({t:'Détails d\\'élévation',v:", " else L.push({t:inAct()?'Suivre l\\'itinéraire':'Démarrer le parcours',st:true,c:'#30d158',go:()=>{if(inAct()){followRoute(i);return}s.nav.route=i;save();push(Pre(m))}});\n L.push({t:'Détails d\\'élévation',v:")
rep("TG('Alerte de déviation',()=>s.nav.dev,x=>s.nav.dev=x));", "TG('Alerte de déviation',()=>s.nav.dev,x=>s.nav.dev=x),TG('Alertes de côte',()=>s.nav.hill!==false,x=>s.nav.hill=x));")
rep("go:()=>{A.bts=true;home();push(ActView());A.hp=hPages().indexOf('map');draw(true);toast('Retour au départ',1400,'route')}});", "go:backStart});\n if(inAct()&&A.route)L.push({t:'Arrêter la navigation',ic:'route',c:'#ff453a',go:()=>{A.route=null;A.s.nav.route=-1;A.alt0=A.alt-9*Math.sin(A.dist/700)-4*Math.sin(A.dist/230+1);save();home();push(ActView());toast('Navigation arrêtée',1300,'route')}});")

# ---------- système ----------
rep(" LINK('Accessoires',Accs,'bt','#40a9ff'),", " LINK('Accessoires',noAir(Accs),'bt','#40a9ff'),")
rep(" LINK('Wi-Fi',()=>List('Wi-Fi',", " LINK('Wi-Fi',noAir(()=>List('Wi-Fi',")
rep("toast('Votre montre est à jour',1400,'check')}}]),'wifi','#5ac8fa'),", "toast('Votre montre est à jour',1400,'check')}}])),'wifi','#5ac8fa'),\n TG('Mode avion',()=>!!S.set.air,setAir,'plane','#ff9f0a'),")
rep("LINK('Baromètre',()=>List('Baromètre',()=>[TG('Alerte tempête',()=>S.set.storm,x=>S.set.storm=x)])),", "LINK('Baromètre',BaroSet),")
rep("val:S.acc.length?S.acc.length+' connecté(s)':'Ajouter',go:()=>push(Accs())}", "val:S.set.air?'Mode avion':S.acc.length?S.acc.length+' connecté(s)':'Ajouter',go:()=>push(noAir(Accs)())}")
rep(" TG('Stress quotidien',()=>S.set.stress,x=>S.set.stress=x),", " TG('Stress quotidien',()=>S.set.stress,x=>S.set.stress=x),\n TG('Alerte de mouvement',()=>S.set.move!==false,x=>S.set.move=x),\n LINK('Code d\\'accès',PassV,null,null,S.set.pin?ON:OFF),")

# ---------- entraînements : aperçu, passage auto, pause finale, choix du mode ----------
rep("wu:false,cd:false}}];", "wu:false,cd:false}},{n:'Vélo 4 × 5 min',m:'bike',iv:{rep:4,nm:'Effort',run:{t:'time',v:300},rest:{t:'time',v:120},wu:true,cd:true}}];")
rep("ic:'run',c:CC_.run,go:()=>push(Pre(MODE.run,{iv:w.iv,label:w.n}))", "ic:w.m||'run',c:CC_[w.m||'run'],go:()=>push(Pre(MODE[w.m||'run'],{iv:w.iv,label:w.n}))")
rep("const ivLab=c=>c.t==='time'?fT(c.v):", "const ivLab=c=>c.t==='reps'?c.v+' sauts':c.t==='time'?fT(c.v):")

# ---------- écran de départ ----------
rep("  if(m.lane)L.push(NM('Couloir',{get:()=>s.lane,set:x=>s.lane=x,min:1,max:8}));",
    """  if(SEQ_DEF[m.id]){seqItems(m,L);return L}
  if(o.iv)WkSet(o,L,m);
  if(m.id==='hyb')hyItems(L);
  if(m.pool)L.push(poolCH(s));
  if(m.id==='str')L.push(LINK('Alerte de repos',()=>{const r=s.restA=s.restA||{on:false,v:60};return List('Alerte de repos',()=>[TG('Alerte de repos',()=>r.on,x=>r.on=x),NM('Durée',{get:()=>r.v,set:x=>r.v=x,min:10,max:600,step:10,fast:3,fmt:fT})])},null,null,s.restA&&s.restA.on?fT(s.restA.v):OFF));
  if(m.k==='ski')L.push(TG('Montée/descente auto',()=>s.skiAuto!==false,x=>s.skiAuto=x));
  if(m.lane)L.push(trkCH(s),NM('Couloir',{get:()=>s.lane,set:x=>s.lane=x,min:1,max:8}));""")
rep("v.enter=()=>{v.t0=Date.now();v.gp=0;", "v.enter=()=>{if(m.id==='hyb'&&!hyOf().mode)push(HyMode());v.t0=Date.now();v.gp=0;")
rep(" if(m.pool)L.push(NM('Longueur du bassin',{get:()=>s.pool,set:x=>s.pool=x,min:15,max:150,unit:'m'}));\n", "")
# course cible : distances officielles, meneur d'allure avec distance et temps
rep("""if(t.type==='pacer')L.push(NM('Allure cible',{get:()=>t.pace,set:x=>t.pace=x,min:150,max:900,step:5,fmt:fP,unit:uP()}));
 if(t.type==='dist')L.push(NM('Distance cible',{get:()=>t.dist,set:x=>t.dist=x,min:1,max:100,unit:'km'}));""",
    """const D=[[5,'5 km'],[10,'10 km'],[21.0975,'Semi-marathon'],[42.195,'Marathon']];
 if(t.type==='pacer'){L.push(CH('Distance',[[0,'Ignorer','Allure seule']].concat(D),()=>t.pd||0,x=>{t.pd=x;if(x)t.pace=Math.round(t.pace)}));
  if(t.pd)L.push(NM('Temps cible',{get:()=>Math.round(t.pace*t.pd/60),set:x=>t.pace=x*60/t.pd,min:Math.ceil(2.5*t.pd),max:Math.floor(15*t.pd),fast:5,fmt:x=>fT(x*60)}));
  else L.push(NM('Allure cible',{get:()=>t.pace,set:x=>t.pace=x,min:150,max:900,step:5,fmt:fP,unit:uP()}))}
 if(t.type==='dist')L.push(CH('Distance cible',D.concat([['c','Personnalisée']]),()=>D.some(d=>d[0]===t.dist)?t.dist:'c',x=>{if(x==='c')t.c=1;else t.dist=x},null,null,()=>{if(t.c){delete t.c;push(Picker('Distance cible',{get:()=>Math.round(t.dist),set:x=>t.dist=x,min:1,max:100,unit:'km'}))}}));""")
rep("Objectif ${t.dist} km", "Objectif ${dec(t.dist,t.dist%1?1:0)} km", 1)
rep("<span>${fD(A.dist)}</span></div>`}\n if(t.type==='dist')", "<span>${fD(A.dist)}</span></div>${t.pd?`<div class=\"cen sm\" style=\"top:228px\">${fD(Math.max(0,t.pd*1000-A.dist))} ${uD()} restants</div>`:''}`}\n if(t.type==='dist')")

# ---------- intervalles : par mode, avec cible en sauts pour la corde ----------
rep("function IvSet(m,pre){const c=S.ivc=S.ivc||{rep:5,run:{t:'time',v:180},rest:{t:'time',v:90},wu:false,cd:false};",
    "function IvSet(m,pre){const X=m.c==='run'?0:(S.ivm=S.ivm||{}),c=X?(X[m.id]=X[m.id]||{nm:m.id==='rope'?'Sauts':'Effort',rep:5,run:m.id==='rope'?{t:'reps',v:100}:{t:'time',v:180},rest:{t:'time',v:m.id==='rope'?30:90},wu:false,cd:false}):S.ivc=S.ivc||{rep:5,run:{t:'time',v:180},rest:{t:'time',v:90},wu:false,cd:false},rp=m.id==='rope';")
rep("const L=[CH('Type',[['time','Temps'],['dist','Distance'],['open','Libre','Fin avec Retour/Tour']],()=>p.t,x=>{p.t=x;p.v=x==='time'?120:x==='dist'?400:0})];",
    "const L=[CH('Type',[['time','Temps'],rp?['reps','Sauts']:['dist','Distance'],['open','Libre','Fin avec Retour/Tour']].filter(q=>q[0]!=='reps'||p===c.run),()=>p.t,x=>{p.t=x;p.v=x==='time'?120:x==='dist'?400:x==='reps'?100:0})];if(p.t==='reps')L.push(NM('Sauts',{get:()=>p.v,set:x=>p.v=x,min:10,max:5000,step:10,fast:5}));")
rep("ph('Course',c.run),ph('Repos',c.rest)", "ph(c.nm||'Course',c.run),ph('Repos',c.rest)")
rep("ph.push({k:'run',n:'Course',t:c.run.t", "ph.push({k:'run',n:c.nm||'Course',t:c.run.t")

# ---------- moteur ----------
rep("function dPages(){const P=A.s.pages.map(p=>({k:'d',p}));", "function dPages(){const P=A.s.pages.map(p=>({k:'d',p}));if(modePage())P.unshift({k:'mode'});")
rep("if(A.s.target.type!=='off'&&runLike(A.m)&&!A.iv)", "if(A.s.target.type!=='off'&&runLike(A.m)&&!A.iv&&!A.tri)")
rep("function startAct(m,o={}){const s=MS(m.id);\n A={m,s,o,label:", "function mkA(m,o={}){const s=MS(m.id);\n return{m,s,o,label:")
rep("bts:false,tbt:0,far:false,as:Date.now()};\n if(o.iv)A.iv={ph:buildIv(o.iv),i:0,t0:0,d0:0,done:false,c:o.iv};\n stack=[FACE];push(ActView());fb('alert');toast('Activité démarrée',1200);lastIn=Date.now();refreshPanel()}",
    "bts:false,tbt:0,far:false,as:Date.now()}}\nfunction startAct(m,o={}){if(SEQ_DEF[m.id]){startSeq(m);return}\n A=mkA(m,o);A.rA=A.alt;if(o.iv)A.iv={ph:buildIv(o.iv),i:0,t0:0,d0:0,j0:0,done:false,c:o.iv,wk:!!o.label&&o.label!=='Intervalles'};\n modeInit();stack=[FACE];push(ActView());fb('alert');toast('Activité démarrée',1200);lastIn=Date.now();refreshPanel();modeStart()}")
rep("let base=runLike(m)?S.sim.pace*(m.k==='trail'?1.18:1):nb;", "let base=modeStep(dt,runLike(m)?S.sim.pace*(m.k==='trail'?1.18:1):nb,nb);if(A.paused)return;")
rep(" A.pace+=(tp-A.pace)*Math.min(1,.25*dt);", " if(base&&!A.pace)A.pace=tp;if(base)A.pace+=(tp-A.pace)*Math.min(1,.25*dt);")
rep("const rel=base?nb/base:1;let tg;", "const rel=base&&nb&&m.k!=='ski'?nb/base:1;let tg;")
rep("if(still)tg-=20;if(A.t<75)", "if(still)tg-=20;tg+=A.hrx||0;if(A.trans)tg=Math.min(tg,118);if(A.t<75&&!A.tri)")
rep(" A.pw=kp.pw&&v>0?", " if(A.rope)A.cad=A.rope.v;\n A.pw=kp.pw&&v>0?")
rep("const na=m.gps?A.alt0", "const na=A.ski?A.ski.alt:A.route?A.rA+profAt(A.route,routeD())-profAt(A.route,0):m.gps?A.alt0")
rep("const p=routePos(A.route,A.dist,s.nav.rev);", "const p=routePos(A.route,Math.max(0,routeD()),s.nav.rev);checkHills();")
rep("const liveTL=()=>A?A.trimp:0;", "const liveTL=()=>A?seqSum('trimp'):0;")
rep("function checkAlerts(lapped){", "function checkAlerts(lapped){if(A.trans||(A.tri&&MS(A.tri.m.id).alOn===false))return;")
rep("function checkLaps(){const s=A.s;", "function checkLaps(){const s=A.s;if(A.trans||A.ski||A.str||A.pool||A.hy)return false;")
# tours : 8 s à l'écran, Retour annule un tour manuel
rep("const lp={t:lt,d:ld,hr:L.h/lt,pw:L.p/lt,k:kind};", "const lp={t:lt,d:ld,hr:L.h/lt,pw:L.p/lt,k:kind},old={...L};")
rep("""`<span>Distance</span><b>${fD(ld)} ${uD()}</b>`:''}${ld>5&&run?`<span>Allure</span><b style="color:#40a9ff">${fP(lt/ld*1000)}</b>`:''}<span>FC moy.</span><b style="color:#ff453a">${Math.round(lp.hr)}</b></div>`,ms:6000})}""",
    """`<span>Distance</span><b>${dTxt(ld,A.m)}</b>`:''}${ld>5&&(run||isSw(A.m))?`<span>Allure</span><b style="color:#40a9ff">${avgTxt(lt,ld,A.m)}</b>`:''}<span>FC moy.</span><b style="color:#ff453a">${Math.round(lp.hr)}</b></div>${kind==='man'&&!isSw(A.m)?'<div class="as" style="font-size:15px;margin-top:8px">Retour : annuler le tour</div>':''}`,ms:8000});
 OV.key=k=>{if(kind==='man'&&!isSw(A.m)&&k==='back'){A.laps.pop();A.lastLap=A.laps[A.laps.length-1];A.lap={t0:old.t0,d0:old.d0,h:old.h+A.lap.h,p:old.p+A.lap.p};toast('Tour annulé',1200)}closeOv();if(k==='press')input(k)}}""")
# entraînements : passage manuel, cible en sauts, annulation d'une étape, pause finale
rep("const pr=p.t==='time'?A.t-I.t0:A.dist-I.d0;if(pr>=p.v)nextPh()}", "const pr=p.t==='time'?A.t-I.t0:p.t==='reps'?A.rope.j-I.j0:A.dist-I.d0;if(pr<p.v)return;if(I.wk&&S.wkAuto===false){if(!I.late){I.late=true;fireA('#5e5ce6','clock','Étape terminée','','Retour : étape suivante')}return}nextPh()}")
rep("function nextPh(){const I=A.iv;doLap('iv',true);I.i++;I.t0=A.t;I.d0=A.dist;", "function nextPh(man){const I=A.iv,bk={i:I.i,t0:I.t0,d0:I.d0,j0:I.j0},ol={...A.lap},nl=A.laps.length;doLap('iv',true);I.i++;I.late=false;I.t0=A.t;I.d0=A.dist;I.j0=A.rope?A.rope.j:0;")
rep("fireA('#5e5ce6','check','Entraînement terminé','','Poursuivez librement');return}", "if(I.wk&&S.wkEnd)pauseA();fireA('#5e5ce6','check','Entraînement terminé','',I.wk&&S.wkEnd?'Activité en pause':'Poursuivez librement');return}")
rep("q.t==='dist'?fD(q.v)+' '+uD():'',q.t==='open'?'Retour/Tour pour continuer':'')}", "q.t==='dist'?fD(q.v)+' '+uD():q.t==='reps'?q.v+' sauts':'',man?'Retour : étape précédente':q.t==='open'?'Retour/Tour pour continuer':'');\n if(man)OV.key=k=>{if(k==='back'){Object.assign(I,bk);if(A.laps.length>nl)A.laps.pop();A.lap={t0:ol.t0,d0:ol.d0,h:ol.h+A.lap.h,p:ol.p+A.lap.p};toast('Étape annulée',1200)}closeOv()}}")
rep("pr=p.t==='time'?A.t-I.t0:A.dist-I.d0,rem=", "pr=p.t==='time'?A.t-I.t0:p.t==='reps'?A.rope.j-I.j0:A.dist-I.d0,rem=")
rep("p.t==='time'?fT(rem):fD(rem)}", "p.t==='time'?fT(rem):p.t==='reps'?Math.ceil(rem):fD(rem)}")
rep("p.t==='time'?'restant':uD()+' restants'}", "p.t==='time'?'restant':p.t==='reps'?'sauts restants':uD()+' restants'}")

rep("""${A.spd>.3?fP(A.pace):'--:--'}</span><span style="color:#ff453a">${Math.round(A.hr)}</span></div><div class="cen sm" style="top:226px">${fD(A.dist)} ${uD()} · ${fT(A.t)}</div>""", """${A.rope?Math.round(A.rope.v)+'/min':A.spd<=.3?'--':A.m.c==='bike'?fS(A.spd):fP(A.pace)}</span><span style="color:#ff453a">${Math.round(A.hr)}</span></div><div class="cen sm" style="top:226px">${A.rope?thou(A.rope.j)+' sauts':fD(A.dist)+' '+uD()} · ${fT(A.t)}</div>""")

# ---------- écran d'activité et boutons ----------
rep("\n/* ===== Écrans d'activité ===== */", "\n" + pathlib.Path(__file__).with_suffix('.js').read_text(encoding='utf-8') + "/* ===== Écrans d'activité ===== */")
rep(" if(A.hp>=0){const H=hPages()", " if(A.trans)return`<div class=\"v\">${transHTML()}${top}</div>`;\n if(A.hp>=0){const H=hPages()")
rep("const body=p.k==='iv'?ivHTML():", "const body=p.k==='mode'?modePage()():p.k==='iv'?ivHTML():")
rep(" v.rot=d=>{if(A.hp>=0){const k=hPages()", " v.rot=d=>{if(A.trans)return;if(A.hp>=0){const k=hPages()")
rep("v.press=()=>{if(A.paused){resume();return}if(S.set.dial==='opts')", "v.press=()=>{if(A.trans){nextSport();return}if(A.paused){resume();return}if(A.tri&&seqNext(A.tri)>=0){push(SeqMenu());return}if(S.set.dial==='opts')")
rep(" v.back=()=>{if(A.paused){toast('Activité en pause'", " v.back=()=>{if(A.trans){prevSport();return}if(A.paused){toast('Activité en pause'")
rep(" v.act=()=>shortcut(A.s.sc.act);\n v.backLong", " v.act=()=>{if(!A.trans)shortcut(A.s.sc.act)};\n v.backLong")
rep("{if(k==='lap'){if(A.iv&&!A.iv.done)nextPh();else doLap('man')}\n else if(k==='pin'){A.pins++;toast('Repère ajouté',1200,'pin');fb('key')}", "{if(k==='lap'){if(A.iv&&!A.iv.done)nextPh(true);else if(!modeLap())doLap('man')}\n else if(k==='pin')push(PinV())")
rep("${fT(A.t)} · ${fD(A.dist)} ${uD()}</div></div>`;\nfunction PauseV(){const later=['run','walk','bike','trail','hike'].includes(A.m.id);", "${fT(A.t)} · ${dTxt(A.dist,A.m)}</div></div>`;\nfunction PauseV(){")
rep("""{t:'Reprendre',st:true,c:'#30d158',go:resume},{t:'Terminer',v:'Maintenir la molette',st:true,c:'#ff453a',go:""", """{t:'Reprendre',st:true,c:'#30d158',go:resume},{t:'Terminer',v:'Maintenir la molette',h:1,st:true,c:'#ff453a',go:""")
rep("""  if(later)L.push({t:'Reprendre plus tard',go:()=>{if(OV)closeOv();susp=A;A=null;stack=[FACE];draw(true);toast('Activité mise de côté',1500);refreshPanel()}});L.push({t:'Pages de données',go:()=>pop()});return L},{head:pHead,cy:172});
 v.holdMs=()=>v.sel===1?3000:0;v.long=()=>{if(v.sel===1)finish()};""",
    """  if(A.iv)L.push(wkIt());
  if(A.m.lane)L.push({t:laneTxt(A.s),v:'Changer de couloir',go:()=>push(List('Couloir',()=>[1,2,3,4,5,6,7,8].map(n=>({t:`Couloir ${n}`,ck:A.s.lane===n,go:()=>{A.s.lane=n;save();pop()}})),{sel:A.s.lane-1}))});
  if(A.str)L.push({t:'Zone suivante',v:A.str.part,go:()=>push(PartSel())});
  if(A.pool)L.push(CH('Mode',[['n','Natation'],['d','Éducatifs']],()=>A.pool.drill?'d':'n',x=>{const P=A.pool,on=x==='d';if(on===P.drill)return;if(!P.rest&&!P.drill&&A.t-P.t0>2)poolEnd();P.drill=on;P.rest=P.auto=false;P.t0=A.t;P.d0=A.dist;P.h0=A.hs}));
  L.push({t:'Détails',go:()=>push(DetailsV())},{t:'Tours',go:()=>push(LapsV())});
  if(canLater())L.push(laterIt());L.push({t:'Pages de données',go:()=>pop()});return L},{head:pHead,cy:172});
 const hold=()=>!!(v.get()[v.sel]||{}).h;v.holdMs=()=>hold()?3000:0;v.long=()=>{if(hold())finish()};""")
rep("""{const v=List('',()=>[{t:'Pause',st:true,c:'#ffd60a',go:()=>{pop();pauseA()}},{t:'Terminer',v:'Maintenir la molette',st:true,c:'#ff453a',go:()=>toast('Maintenez la molette 3 s',1400)},{t:'Pages de données',go:()=>pop()}]);
 v.holdMs=()=>v.sel===1?3000:0;v.long=()=>{if(v.sel===1){A.paused=true;finish()}};return v}""",
    """{return List('',()=>{const L=[{t:'Pause',st:true,c:'#ffd60a',go:()=>{pop();pauseA()}},{t:'Tours',go:()=>push(LapsV())}];if(A.iv)L.push(wkIt());
 if(!A.iv&&(!A.tri||seqNext(A.tri)<0))L.push({t:'Changer d\\'activité',v:'Enregistré en Multisport',go:()=>push(ChangeAct())});if(canLater())L.push(laterIt());L.push({t:'Pages de données',go:()=>pop()});return L})}""")

# ---------- fin d'activité et résumé ----------
rep("function finish(){const t=Math.max(1,A.t),tl=Math.round(liveTL()),L=A.lap,lt=A.t-L.t0,ld=A.dist-L.d0;const laps=A.laps.slice();if(lt>5)laps.push({t:lt,d:ld,hr:L.h/lt});\n const zi=A.z.indexOf(Math.max(...A.z));",
    "function finish(){const R=A.tri?seqMerge():A,st=A.tri?R.segs:stepsOf(A),rope=A.rope,pool=A.pool;const t=Math.max(1,R.t),tl=Math.round(R.trimp),L=A.lap,lt=A.t-L.t0,ld=A.dist-L.d0;const laps=R.laps.slice();if(lt>5&&!st)laps.push({t:lt,d:ld,hr:L.h/lt});if(st)laps.length=0;\n const zi=R.z.indexOf(Math.max(...R.z));")
a = h.index(" const H={id:S.nid++,m:A.m.id"); b = h.index("test:!!A.o.test};", a) + len("test:!!A.o.test};")
h = h[:a] + h[a:b].replace('A.', 'R.') + """
 if(st&&st.length)H.segs=st.map(x=>({...x,t:Math.round(x.t),d:Math.round(x.d),hr:Math.round(x.hr)}));
 if(S.set.ohr&&R.hr>100){H.hrr=Math.round((R.hr-S.user.rest)*.36);H.ehr=Math.round(R.hr);H.hrT=Date.now()}
 if(rope)H.xt=[['Sauts',thou(rope.j)],['Vitesse max',`${Math.round(rope.max)}/min`],['Sauts continus max',Math.floor(rope.best)],['Arrêts',rope.stops]];
 if(pool&&R.dist)H.xt=[['Longueurs',Math.floor(R.dist/poolLen())],['Mouvements',Math.round(pool.st)]];
 const nmx=(MODE[H.m]||{}).c==='run'&&H.mhr>S.user.max?H.mhr:0;""" + h[b:]
rep("save();if(OV)closeOv();stack=[FACE];push(Saving(H));refreshPanel(true)}", "save();if(OV)closeOv();stack=[FACE];push(Saving(H,nmx));refreshPanel(true)}")
rep("function Saving(H){", "function Saving(H,nmx){")
rep("stack=[FACE];push(Summary(H));fb('alert')},1500)}", "stack=[FACE];push(Summary(H));if(nmx)push(Confirm('FC maximale',`Nouvelle FC maximale : ${nmx} bpm. Mettre à jour le profil ?`,'Mettre à jour',()=>{S.user.max=nmx;save();refreshPanel();toast('Profil mis à jour',1300,'check')}));fb('alert')},1500)}")
rep("`<span class=\"big\" style=\"font-size:66px\">${fD(H.dist)}</span><span class=\"sm\"> ${uD()}</span>`", "`<span class=\"big\" style=\"font-size:66px\">${dTxt(H.dist,m).replace(/ \\D+$/,'')}</span><span class=\"sm\"> ${isSw(m)?swU().slice(4):uD()}</span>`")
rep("`<span>Vitesse moy.</span><b style=\"color:#40a9ff\">${fS(H.dist/H.t)} ${uS()}</b>`", "SEQ_DEF[H.m]&&H.segs?`<span>Transitions</span><b style=\"color:#ffd60a\">${fT(H.segs.reduce((a,x)=>a+(x.tr?x.t:0),0))}</b>`:isSw(m)?`<span>Allure moy.</span><b style=\"color:#40a9ff\">${avgTxt(H.t,H.dist,m)}</b>`:`<span>Vitesse moy.</span><b style=\"color:#40a9ff\">${fS(H.dist/H.t)} ${uS()}</b>`")
rep(" ()=>`<div class=\"ttl\">Tours</div>${H.laps.length?", """ ...(H.segs?Array.from({length:Math.ceil(H.segs.length/5)},(_,p)=>()=>`<div class="ttl">${SEQ_DEF[H.m]?'Sports':m.k==='ski'?'Descentes':'Étapes'}</div><div style="position:absolute;left:44px;right:44px;top:50px;display:grid;gap:3px">${H.segs.slice(p*5,p*5+5).map(x=>`<div style="height:${x.tr&&!x.x?24:40}px;line-height:1.1;font-size:18px"><div style="display:flex;justify-content:space-between;gap:8px;font-weight:600;color:${x.tr?'#aeaeb2':'#fff'}"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.n)}</span><span style="font-variant-numeric:tabular-nums">${fT(x.t)}</span></div><div style="display:flex;justify-content:space-between;font-size:15px;color:#aeaeb2"><span>${x.d>5?dTxt(x.d,x.m?MODE[x.m]:m):''}</span><span style="color:#40a9ff">${esc(x.x||'')}</span></div></div>`).join('')}</div>`):[()=>`<div class="ttl">Tours</div>${H.laps.length?""")
rep(":'<div class=\"cen sm\" style=\"top:130px\">Aucun tour</div>'}`,\n", ":'<div class=\"cen sm\" style=\"top:130px\">Aucun tour</div>'}`]),\n ...(H.hrr?[()=>{const el=H.hrT?(Date.now()-H.hrT)/1000*S.sim.spd:999,ok=el>=120,hr=Math.round(H.ehr-H.hrr*Math.min(1,1.05*(1-Math.exp(-el/42))));return`<div class=\"ttl\">Récup. cardiaque</div>`+(ok?bigV(88,64,`−${H.hrr}`,'#30d158')+smV(154,'bpm en 2 minutes')+smV(186,`${H.ehr} → ${H.ehr-H.hrr} bpm`,'#fff'):bigV(88,64,fT(120-el))+smV(154,'Mesure en cours')+smV(186,`${hr} bpm`,'#ff453a'))}]:[]),\n")
rep("${H.cad?`<span>Cadence moy.</span>", "${(H.xt||[]).map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('')}${H.cad?`<span>Cadence moy.</span>")

# ---------- commandes vocales, itinéraires et reprise ----------
a = h.index("function voice(){"); b = h.index("\n", a)
h = h[:a] + """function voice(){if(!S.set.phone){toast('Téléphone requis',1400,'mic');return}showOv({cls:'al',st:'--c:#5e5ce6',html:`<div class="rg"></div><div class="ai blink">${svg('mic')}</div><div class="at">Contrôle vocal (bêta)</div><div class="as" style="padding:0 50px;margin-top:6px">J'écoute… Choisissez une phrase dans le panneau « Simulateur » (anglais uniquement).</div>`,ms:15000});OV.voice=1;const e=$('#vocs');if(e)e.innerHTML=vocHTML()}""" + h[b:]

# ---------- panneau ----------
rep("""<div class="row"><label for="sPhone">Téléphone connecté</label>""", """<div class="row"><button class="btn" id="bMove">Simuler 50 min sans bouger</button><label for="sWorn">Montre au poignet</label><input type="checkbox" id="sWorn" ${worn?'checked':''}></div>
<div class="row"><label for="sPhone">Téléphone connecté</label>""")
rep("<h2>Réinitialiser</h2>", """<h2>Commandes vocales</h2>
<p class="note">Maintenez le bouton Action de la montre, puis choisissez une phrase (la PACE 4 ne comprend que l'anglais).</p>
<div class="row" id="vocs" style="flex-wrap:wrap">${vocHTML()}</div>
<h2>Réinitialiser</h2>""")
rep("  if(b.id==='bNotif')notifyIn();", "  if(b.id==='bNotif')notifyIn();if(b.id==='bMove')moveAlert();if(b.dataset.voc)sayVoice(b.dataset.voc);")
rep(" $('#sPhone').addEventListener('change',e=>{", " $('#sWorn').addEventListener('change',e=>{worn=e.target.checked;if(!worn){if(S.set.pin){pinLock();ptoast('Montre retirée : le code est demandé (après 1 min sur la vraie montre)')}else ptoast('Aucun code : Système › Plus de réglages › Code d\\'accès')}});\n $('#sPhone').addEventListener('change',e=>{if(S.set.air){e.target.checked=false;ptoast('Mode avion activé sur la montre');return}")
rep("<b>${fT(A.t)}</b><span>Distance</span><b>${fD(A.dist)} ${uD()}</b><span>Allure</span><b>${A.spd>.3?fP(A.pace):'--:--'} ${uP()}</b>", "<b>${fT(A.t)}</b>${A.tri?`<span>Total</span><b>${fT(seqSum('t'))}</b>`:''}<span>Distance</span><b>${dTxt(A.dist,A.m)}</b><span>Allure</span><b>${isSw(A.m)?`${A.spd>.3?swP(A.pace):'--:--'} ${swU()}`:`${A.spd>.3?fP(A.pace):'--:--'} ${uP()}`}</b>")
rep("(plage ${al.min}–${al.max})`:''}</b></div>${LOG.length", "(plage ${al.min}–${al.max})`:''}</b></div>${liveTip()}${LOG.length")
rep("function live(){", """function liveTip(){let t='';if(A.trans)t=`Appui molette : démarrer ${sName(A.tri.seq[A.trans.to])}. Retour : revenir au sport précédent.`;else if(A.tri&&seqNext(A.tri)>=0)t=`Pour passer à ${sName(A.tri.seq[seqNext(A.tri)])} : appui molette, puis Transition.`;else if(A.tri)t='Dernier sport : appui molette, Terminer, puis maintenir la molette 3 s.';
 else if(A.str)t='Retour : terminer la série, puis lancer la suivante.';else if(A.pool)t='Retour : terminer la série (repos), puis repartir.';else if(A.ski)t='Descentes et remontées détectées automatiquement ; Retour pour changer à la main.';else if(A.hy)t='Retour : passer à l\\'étape suivante.';
 return t?`<p class="note" style="margin-bottom:0">${esc(t)}</p>`:''}
function live(){""")
# app compagnon : pages de données d'un triathlon, étapes dans l'historique
rep("  <div class=\"pages\" role=\"group\" aria-label=\"Pages\">", "  ${SEQ_DEF[aMode]?`<p class=\"note\"><b>${esc(MODE[aMode].n)}</b> affiche les pages de chaque sport : modifiez-les dans ${seqOf(MODE[aMode]).map(sName).filter((x,i,a)=>a.indexOf(x)===i).join(', ')}.</p>`:''}<div class=\"pages\" role=\"group\" aria-label=\"Pages\"${SEQ_DEF[aMode]?' hidden':''}>")
rep("  <div class=\"card\"><div class=\"row\"><label>Disposition</label>", "  <div class=\"card\"${SEQ_DEF[aMode]?' hidden':''}><div class=\"row\"><label>Disposition</label>")
rep("${x.laps.length?`<div class=\"scroll\">", "${x.segs?`<div class=\"scroll\"><table class=\"t\" style=\"margin-top:8px\"><thead><tr><th>Étape</th><th>Temps</th><th>Distance</th><th>Détail</th><th>FC</th></tr></thead><tbody>${x.segs.map(l=>`<tr><td>${esc(l.n)}</td><td>${fT(l.t)}</td><td>${l.d>5?dTxt(l.d,l.m?MODE[l.m]:m):'—'}</td><td>${esc(l.x||'—')}</td><td>${l.hr}</td></tr>`).join('')}</tbody></table></div>`:''}${x.laps.length?`<div class=\"scroll\">")

# ---------- guide ----------
rep("<p><b>Analyses</b> (VO2 max", """<p><b>Triathlon</b> : appui molette › Plus › Triathlon › Démarrer. Fin de chaque sport : appui molette › Transition, puis nouvel appui pour lancer le sport suivant (Retour pendant la transition : revenir au sport précédent). Après le dernier sport : appui molette › Terminer, maintenir 3 s. Ordre des sports : écran de départ › Personnalisé.</p>
<p><b>Multisport</b> : même principe, de 2 à 5 activités au choix (écran de départ › Activité), avec Répéter en option.</p>
<p><b>Annuler un tour ou une étape</b> : Retour pendant que l'écran du tour est affiché. <b>Changer d'étape</b> d'un entraînement : pause › Voir l'entraînement.</p>
<p><b>Musculation, piscine</b> : Retour termine la série et lance le repos, Retour à nouveau pour repartir. <b>Éducatifs</b> en piscine : pause › Mode.</p>
<p><b>Suivre un itinéraire pendant l'activité</b> : maintenir Retour › Navigation. <b>Code d'accès</b> et <b>Alerte de mouvement</b> : Système › Plus de réglages. <b>Mode avion</b> : Système.</p>
<p><b>Analyses</b> (VO2 max""")
rep("<p><b>Non simulé</b> : autres langues que le français, contrôle vocal,", "<p><b>Dessin approché</b> (fonctionnement documenté, écran exact non publié) : transitions, repos en piscine et en musculation, ski, corde à sauter, fitness hybride, code d'accès.</p>\n<p><b>Non simulé</b> : autres langues que le français, reconnaissance vocale réelle (phrases à choisir), stratégie d'allure et suivi en direct (réglés dans l'app COROS),")
rep("<td>Contrôle vocal (bêta, non simulé)</td>", "<td>Contrôle vocal (bêta, anglais)</td>")

p.write_text(h, encoding='utf-8')
print('ok', len(h))
