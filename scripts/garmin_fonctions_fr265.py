"""Ajoute au simulateur Garmin les fonctions de la Forerunner 265 qui manquaient
(triathlon et multisport, sports, entraînements, écrans de données, widgets, commandes,
horloges, historique, réglages).
Référence : manuel d'utilisation français de la Forerunner 265
https://www8.garmin.com/manuals/webhelp/GUID-F41EAFB3-6CC9-42DE-9C6C-9E358DBB0671/FR-FR/
À appliquer après integrate_simulators.py et garmin_menus_fr265.py :
  python3 scripts/garmin_fonctions_fr265.py public/simulators/garmin/index.html
Le code ajouté se trouve dans garmin_fonctions_fr265.js ; ce script le raccorde au simulateur."""
import sys, pathlib
p = pathlib.Path(sys.argv[1]); h = p.read_text(encoding='utf-8')
js = (pathlib.Path(__file__).with_suffix('.js')).read_text(encoding='utf-8')
if 'function startMulti(' in h:
    sys.exit('Fonctions déjà appliquées : repartir du fichier produit par garmin_menus_fr265.py')

def rep(old, new, n=1):
    """Remplace old par new, en vérifiant le nombre d'occurrences."""
    global h
    assert h.count(old) == n, (h.count(old), old[:90])
    h = h.replace(old, new)

def cut(start, end, new):
    """Remplace le bloc qui va de start (inclus) à end (exclu)."""
    global h
    assert h.count(start) == 1, (h.count(start), start[:90])
    i = h.index(start); j = h.index(end, i + len(start))
    h = h[:i] + new + h[j:]

# ---------- Icônes ----------
rep("""layers:'<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
};""", """layers:'<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
tri:'<path d="M2 7c1.7 0 1.7-1.2 3.3-1.2S7 7 8.7 7s1.7-1.2 3.3-1.2"/><circle cx="6" cy="17" r="3.4"/><circle cx="14" cy="17" r="3.4"/><path d="M6 17l2.6-5H12l2 5"/><circle cx="19" cy="4" r="1.7"/><path d="M21.5 13.5 19.4 10l.6-3-2.7 1.5"/>',
trans:'<path d="M4 8h13l-4-4M20 16H7l4 4"/>',
undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
breath:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.4 2.4 0 1 1-2.4 2.4"/>',
mat:'<circle cx="12" cy="5" r="2.4"/><path d="M12 9v5M12 10 6.5 14.5M12 10l5.5 4.5M4 19c3-3.5 5-4 8-4s5 .500 8 4c-5 1.500-11 1.500-16 0z"/>',
jump:'<circle cx="12" cy="4" r="2"/><path d="M12 7v7l-2.500 5M12 14l2.500 5M8 11l4-3 4 3M8 11C2 14 4 22 12 22s10-8 4-11"/>',
stairs:'<path d="M3 20h5v-5h5v-5h5V5h3"/>',
sos:'<circle cx="12" cy="12" r="10"/><path d="M12 6v8M12 17.500v.1"/>',
folder:'<path d="M3 6h6l2 3h10v10H3z"/>',
pin:'<path d="M12 22s7-7.500 7-12.500A7 7 0 0 0 5 9.500C5 14.500 12 22 12 22z"/><circle cx="12" cy="9.500" r="2.500"/>',
compass:'<circle cx="12" cy="12" r="10"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',
pulse:'<path d="M12 20s-7-4.500-9-9a4.500 4.500 0 0 1 9-3 4.500 4.500 0 0 1 9 3c-2 4.500-9 9-9 9z"/><path d="M6 12h3l1.500-3 2.500 5 1.500-2H18"/>',
boat:'<path d="M2 15h20c-1.500 3-4 4-7 4H9c-3 0-5.500-1-7-4zM8 15l9-11"/><circle cx="8.500" cy="8" r="2"/>',
minus:'<path d="M5 12h14"/>',
glove:'<path d="M7 20v-5a5 5 0 0 1-2-4V8a4 4 0 0 1 4-4h5a5 5 0 0 1 5 5v3a5 5 0 0 1-3 4.500V20zM7 17h9M12 11h4"/>',
skate:'<path d="M7 3v11l11 1a2 2 0 0 1 2 2H5V3zM4 21h0M8 21h0M14 21h0M18 21h0"/>',
climb:'<circle cx="14" cy="4" r="2"/><path d="M4 22V8l3-5M9 9l4-1 3 3M13 8l-1 6 3 3v4M12 14l-4 2"/>',
racket:'<ellipse cx="14.500" cy="8.500" rx="6" ry="6.500" transform="rotate(40 14.500 8.500)"/><path d="m10 13.500-6.500 7M11 5l7.500 6.500M9.500 9l6 5"/>',
stick:'<path d="M17 3 9 18H5a2 2 0 0 0 0 4h5L19 4"/><circle cx="18" cy="19" r="2"/>',
bat:'<path d="M20 3 10 15l-2-2zM9 14l-5 6"/><circle cx="19" cy="17" r="2.500"/>',
};""")

# ---------- Profils d'activité ----------
rep(" row:{n:\"Rameur d'intérieur\",i:'workout',fam:'gym',gps:false,fav:false,hr:140,kcal:10},",
    " row:{n:\"Rameur d'intérieur\",i:'boat',fam:'row',gps:false,fav:false,speed:3.2,hr:140,spm:25,lap:500},")
rep(" pool:{n:'Natation en piscine',i:'swim',fam:'swim',", " pool:{n:'Natation en piscine',i:'swim',fam:'swim',kind:'pool',")
rep(" strength:{n:'Musculation',i:'dumbbell',fam:'gym',", " strength:{n:'Musculation',i:'dumbbell',fam:'gym',kind:'strength',")
rep(" hiit:{n:'HIIT',i:'flame',fam:'gym',", " hiit:{n:'HIIT',i:'flame',fam:'gym',kind:'hiit',")
rep(" strength:{n:'Musculation'", " tri:{n:'Triathlon',i:'tri',fam:'multi',multi:true,gps:true,fav:true,hr:145},\n strength:{n:'Musculation'")
rep(""" xc:{n:'Ski de fond classique',i:'ski',fam:'foot',gps:true,fav:false,speed:3.2,hr:148,cad:0,lap:1000},
};
const PKEYS=Object.keys(PROF);""", """ xc:{n:'Ski de fond classique',i:'ski',fam:'foot',gps:true,fav:false,speed:3.2,hr:148,cad:0,lap:1000},
 itrack:{n:'Piste en intérieur',i:'track',fam:'run',gps:false,fav:false,speed:3.2,hr:154,cad:174,lap:200},
 vrun:{n:'Course virtuelle',i:'tread',fam:'run',gps:false,fav:false,speed:3.0,hr:149,cad:171,lap:1000},
 ultra:{n:'Ultrafond',i:'mountain',fam:'run',kind:'ultra',gps:true,fav:false,speed:2.4,hr:138,cad:160,lap:5000,climb:true},
 mtb:{n:'VTT',i:'bike',fam:'bike',gps:true,fav:false,speed:4.6,hr:144,lap:5000,climb:true},
 ebike:{n:'Vélo électrique',i:'bike',fam:'bike',gps:true,fav:false,speed:6.8,hr:112,lap:5000},
 emtb:{n:'VTT électrique',i:'bike',fam:'bike',gps:true,fav:false,speed:5.2,hr:120,lap:5000,climb:true},
 sup:{n:'Stand up paddle',i:'boat',fam:'row',gps:true,fav:false,speed:1.5,hr:108,spm:30,lap:1000},
 rowout:{n:'Aviron',i:'boat',fam:'row',gps:true,fav:false,speed:3.4,hr:142,spm:24,lap:1000},
 stepper:{n:'Stepper',i:'stairs',fam:'gym',gps:false,fav:false,hr:134,kcal:9},
 floorc:{n:"Montée d'étages",i:'stairs',fam:'gym',gps:false,fav:false,hr:142,kcal:10},
 pilates:{n:'Pilates',i:'mat',fam:'gym',gps:false,fav:false,hr:92,kcal:4},
 breath:{n:'Respiration',i:'breath',fam:'gym',kind:'breath',gps:false,fav:false,hr:62,kcal:1.3},
 medit:{n:'Méditation',i:'mat',fam:'gym',kind:'med',gps:false,fav:false,hr:60,kcal:1.2},
 snap:{n:'Health Snapshot',i:'pulse',fam:'gym',tool:true,gps:false,fav:false,hr:62,kcal:1},
 rope:{n:'Corde à sauter',i:'jump',fam:'gym',kind:'jump',gps:false,fav:false,hr:148,kcal:12},
 walkin:{n:'Marche en salle',i:'tread',fam:'foot',gps:false,fav:false,speed:1.45,hr:100,cad:112,lap:1000},
 boxing:{n:'Boxe',i:'glove',fam:'gym',gps:false,fav:false,hr:150,kcal:11},
 mma:{n:'Arts martiaux mixtes',i:'glove',fam:'gym',gps:false,fav:false,hr:152,kcal:11},
 climbin:{n:'Escalade en salle',i:'climb',fam:'gym',kind:'climb',gps:false,fav:false,hr:128,kcal:8},
 bloc:{n:'Escalade sur bloc',i:'climb',fam:'gym',kind:'bloc',gps:false,fav:false,hr:130,kcal:8},
 inline:{n:'Roller',i:'skate',fam:'sport',gps:true,fav:false,speed:4.6,hr:132,lap:5000},
 ice:{n:'Patin à glace',i:'skate',fam:'sport',gps:true,fav:false,speed:3.6,hr:128,lap:5000},
 soccer:{n:'Football',i:'ball',fam:'sport',gps:true,fav:false,speed:2.0,hr:148,lap:0},
 amfoot:{n:'Football américain',i:'ball',fam:'sport',gps:true,fav:false,speed:1.5,hr:138,lap:0},
 rugby:{n:'Rugby',i:'ball',fam:'sport',gps:true,fav:false,speed:1.8,hr:148,lap:0},
 basket:{n:'Basket-ball',i:'ball',fam:'gym',gps:false,fav:false,hr:146,kcal:10},
 volley:{n:'Volley-ball',i:'ball',fam:'gym',gps:false,fav:false,hr:126,kcal:7},
 fhockey:{n:'Hockey sur gazon',i:'stick',fam:'sport',gps:true,fav:false,speed:1.8,hr:146,lap:0},
 ihockey:{n:'Hockey sur glace',i:'stick',fam:'gym',gps:false,fav:false,hr:150,kcal:11},
 lacrosse:{n:'Crosse',i:'stick',fam:'sport',gps:true,fav:false,speed:1.9,hr:146,lap:0},
 ultimate:{n:'Ultimate',i:'dot',fam:'sport',gps:true,fav:false,speed:2.0,hr:148,lap:0},
 cricket:{n:'Cricket',i:'bat',fam:'sport',gps:true,fav:false,speed:.9,hr:112,lap:0},
 softball:{n:'Softball',i:'bat',fam:'sport',gps:true,fav:false,speed:.9,hr:112,lap:0},
 baseball:{n:'Baseball',i:'bat',fam:'sport',gps:true,fav:false,speed:.9,hr:110,lap:0},
 tennis:{n:'Tennis',i:'racket',fam:'gym',gps:false,fav:false,hr:138,kcal:9},
 pickle:{n:'Pickleball',i:'racket',fam:'gym',gps:false,fav:false,hr:126,kcal:7},
 badmin:{n:'Badminton',i:'racket',fam:'gym',gps:false,fav:false,hr:140,kcal:9},
 squash:{n:'Squash',i:'racket',fam:'gym',gps:false,fav:false,hr:152,kcal:12},
 pingp:{n:'Tennis de table',i:'racket',fam:'gym',gps:false,fav:false,hr:114,kcal:6},
 padel:{n:'Padel',i:'racket',fam:'gym',gps:false,fav:false,hr:136,kcal:8},
 platf:{n:'Platform tennis',i:'racket',fam:'gym',gps:false,fav:false,hr:134,kcal:8},
 racquet:{n:'Racquetball',i:'racket',fam:'gym',gps:false,fav:false,hr:148,kcal:11},
 other:{n:'Autre',i:'more',fam:'gym',gps:false,fav:false,hr:118,kcal:6},
 trans:{n:'Transition',i:'trans',fam:'trans',hidden:true,gps:true,fav:false,speed:1.3,hr:138,cad:0,lap:0},
 multi:{n:'Multisport',i:'tri',fam:'multi',hidden:true,multi:true,gps:true,fav:false,hr:140},
};
let PKEYS=Object.keys(PROF).filter(k=>!PROF[k].hidden);""")
rep(""" ski:[['timer','speed','runs','hr'],['desc','alt','maxSpeed','tod']],
};""", """ ski:[['timer','speed','runs','hr'],['desc','alt','maxSpeed','tod']],
 row:[['timer','dist','pace500','hr'],['strk','strkN','cal','hrZone']],
 sport:[['timer','dist','hr','cal'],['hrZone','avgHr','maxSpeed','tod']],
 trans:[['timer','multiT','hr','tod']],
 multi:[['timer','multiT','hr','tod']],
};""")
rep(" if(key==='strength')d=[", " if(P.kind==='strength')d=[")
rep(" if(P.tread)d=SCR_DEF.run.slice(0,3);", """ if(P.kind==='jump')d=[['timer','jumps','hr','cal'],['avgHr','maxHr','hrZone','tod']];
 if(P.kind==='climb'||P.kind==='bloc'||P.kind==='breath'||P.kind==='med')d=[['timer','hr','cal','tod']];
 if(key==='ows')d=[['timer','dist','swimPace','hr'],['swStr','swolf','cal','multiT']];
 if(P.fam==='run'&&!P.gps)d=SCR_DEF.run.slice(0,3);""")
rep("autoRest:true,reps:true,autoRun:true,autoClimb:!!P.climb};", """autoRest:true,reps:true,autoRun:true,autoClimb:!!P.climb,
  autoSet:false,poolC:20,jump:'Libre',jumpT:300,jumpN:500,grade:P.kind==='bloc'?'Fontainebleau':'Française',endAl:'Désactivé',vibA:true,d3:false,v3:false,
  ...(P.multi?{legs:key==='tri'?['ows','bike','run']:['run','bike'],trans:true,autoSport:true,repeat:false,lapMode:'Changer de sport',lockDev:false}:{})};""")

# ---------- État enregistré dans la session ----------
rep(" return [\n  mk('run',1,18,", " const loop=(a,b)=>({desc:0,trk:Array.from({length:60},(_,i)=>{const t=i/59*2*Math.PI;return [Math.round(a*Math.cos(t)+a*.17*Math.sin(3*t)),Math.round(b*Math.sin(t)),Math.round((40+7*Math.sin(2*t))*10)/10]})});\n return [\n  mk('run',1,18,")
rep("laps:laps(6420,2054,152)}),", "laps:laps(6420,2054,152),...loop(900,640),desc:36}),")
rep("zoneT:[120,1650,2110,450,0],laps:[]}),", "zoneT:[120,1650,2110,450,0],laps:[],...loop(4200,3100),desc:210}),")
rep("laps:laps(10050,3280,148)}),", "laps:laps(10050,3280,148),...loop(1400,1000),desc:55}),")
rep("const acts={};PKEYS.forEach(k=>acts[k]=actDefaults(k));\n return {ver:1,", """const acts={};Object.keys(PROF).forEach(k=>{if(!PROF[k].custom)acts[k]=actDefaults(k)});
 return {ver:1,mig:1,custom:[],order:[],triF:'XL',safe:{off:[]},map:{or:'Nord en haut',pos:true,auto:true,z:1},nav:{map:true,comp:false,elev:false,cap:true,fin:false,finV:500,ete:false,eteV:300},
  cmp:{disp:'Degrés',ref:'Vrai',mode:'Auto'},alt:{base:38,auto:true,mode:'Auto'},baro:{span:'6 heures',storm:false,rate:4},pos:[],tz:[{n:'New York',z:'America/New_York'}],timers:[{s:60,re:false},{s:600,re:false}],morn:{off:[],name:''},nap:null,napD:30,""")
rep("rec:'Intelligent',usb:'MTP',locked:false},", """rec:'Intelligent',usb:'MTP',locked:false,
   dA:{aod:true,bright:4,shift:false,gesture:true,tout:'Longue'},dS:{aod:false,bright:1,shift:false,gesture:false,tout:'Courte'},shift:false,hue:'Rouge',redNow:false,hk:{hdown:'Musique',hstart:'Désactivé',hback:'Désactivé'},code:null,perfC:true,sunA:{set:{on:false,v:30},rise:{on:false,v:30},hour:false},lkAct:false,lkOut:false,week:'Lundi',msl:false,slDays:'Tous les jours'},""")
rep("autoGoal:true,move:true,imGoal:150,morning:true},", "autoGoal:true,move:true,imGoal:150,morning:true,floorGoal:10,stressA:false,restA:false,goalA:'Activé',recap:true,moveIQ:true,swimHr:true},")
rep("pz:null,thrPace:268,paceZ:null},", "pz:null,thrPace:268,paceZ:null,wrist:'Gauche',css:null,autoHr:true,autoLt:true,autoPw:true},")
rep("'weather','notifs','history','music'],hidden:[]},\n  ctl:{hidden:[]},acts,", "'weather','notifs','history','music',...NEWGL],hidden:NEWGL.slice(),folders:[]},\n  ctl:{hidden:NEWCTL.slice(),order:[]},acts,")
rep("function DEF(){", """// widgets et commandes ajoutables depuis Aspect (absents de l'affichage au départ)
const NEWGL=['abc','tz','cal','kcal','floors','snap','last','lastRun','lastBike','lastSwim','moon','naps','race','races','ox','rec','resp','slc','sun'];
const NEWCTL=['abc','altc','baroc','compc','tzc','assist','calc','clocks','disp','notifc','red','pos','gpst','settings','sunc','touch','meteo'];
function DEF(){""")
rep("vo2:54,vo2H:[52,52,53,53,54,54],", "vo2:54,vo2H:[52,52,53,53,54,54],floors:9,baro:1017,hs:[],naps:0,totR:0,gDone:false,susp:false,prev:{},prx:{bike:{'Sortie la plus longue':32510,'40 km':5290},swim:{'Nage la plus longue':1500},gym:{'Charge max. (kg)':60}},")
rep("'10 km':2592,'Semi-marathon':5748}}", "'10 km':2592,'Semi-marathon':5748,'Marathon':12180,'Course la plus longue':21100}}")
rep("const s=JSON.parse(t);if(s&&s.ver===1)return merge(DEF(),s)}", "const s=JSON.parse(t);if(s&&s.ver===1){const o=merge(DEF(),s);if(!s.mig){o.ctl.hidden=[...new Set([...o.ctl.hidden,...NEWCTL])];o.gl.order=[...o.gl.order,...NEWGL];o.gl.hidden=[...o.gl.hidden,...NEWGL]}return o}}")

# ---------- Signaux, écran, boutons ----------
rep("function signal(kind){\n", "function signal(kind){\n if(FF)return;\n")
rep("function showOvl(html,{ms=2000,block=false,onClose}={}){", "function showOvl(html,{ms=2000,block=false,onClose}={}){if(FF)return;")
rep("function wake(){if(!powered)return;", "function wake(){if(!powered||FF)return;")
rep("function log(t){const li", "function log(t){if(FF)return;const li")
rep(" const b=S.pw.saver?Math.min(S.sys.bright,2):S.sys.bright;", " const D=dsp(),b=S.pw.saver?Math.min(D.bright,2):D.bright;")
rep(" if(S.sys.slOn&&S.sys.red)f+=' sepia(1) saturate(4) hue-rotate(-45deg)';", " if(S.sys.slOn&&S.sys.red||D.shift||S.sys.redNow)f+=' sepia(1) saturate(4) hue-rotate('+{Rouge:-45,Vert:65,Orange:-15}[S.sys.redNow?'Rouge':S.sys.hue]+'deg)';")
rep(" if(S.sys.autoLock==='Toujours'||(S.sys.autoLock==='Hors activité'&&!A))S.sys.locked=true;", " if(inAct()?S.sys.lkAct:S.sys.lkOut)S.sys.locked=true;")
rep(" const aod=S.sys.aod&&!S.pw.saver;", " const aod=dsp().aod&&!S.pw.saver;")
rep("now-lastAct>(TOUT[S.sys.tout]||20e3))sleepScreen();", "now-lastAct>(TOUT[dsp().tout]||20e3))sleepScreen();\n if(scrOn&&v&&v.isAct&&!S.sys.dA.aod&&!ovl&&now-lastAct>(TOUT[S.sys.dA.tout]||45e3))sleepScreen();")
rep("  case 'hdown':openMusicCtl();break;\n", "  case 'hdown':case 'hstart':case 'hback':HKF[S.sys.hk[name]]&&HKF[S.sys.hk[name]]();break;\n")
rep("if(S.sys.gesture){if(!scrOn){wake()", "if(dsp().gesture){if(!scrOn){wake()")

# ---------- Listes d'activités, session et écran avant départ ----------
rep("items:()=>[...PKEYS.filter(k=>S.acts[k].fav).map(k=>({big:1,", "items:()=>[...favKeys().map(k=>({big:1,")
cut("function allActsView(){", "function newSession(key){", "function allActsView(){return listView({title:'Toutes les activités',items:()=>[...actKeys().map(k=>({label:PROF[k].n,icon:PROF[k].i,ic:ACC[S.acts[k].accent],sub:S.acts[k].fav?'Favori':'',act(){startPre(k)}})),{label:'Créer une activité',icon:'plus',sub:'Multisport, copie, autre',open:()=>createActView()}]})}\n")
rep("alt:38,asc:0,desc:0,", "alt:S.alt.base,asc:0,desc:0,")
rep("swim:{len:0,rest:false,restT:0,acc:0},gym:{set:1,reps:0,rest:false,restT:0,sets:0,repsTot:0,acc:0}", "swim:{len:0,rest:false,restT:0,acc:0,str:0,base:0,drills:[],drill:null,sw:0,lt:0,ls:0},gym:{set:1,reps:0,rest:false,restT:0,sets:0,repsTot:0,acc:0,kg:40,log:[],jumps:0}")
rep("rw:null,splits:{},alertsN:0,scrollT:0};", "rw:null,splits:{},alertsN:0,scrollT:0,\n  M:null,mov:0,da:0,x:0,y:0,hdg:40,trk:[],trkN:10,dyS:[0,0,0],dyN:0,stride:0,vo:0,vr:0,gct:0,gcb:0,p3:0,pMax:0,strk:0,strkN:0,climb:null,br:null,med:null,goal:null,pp:null,poolSz:null,reach:false,noAuto:false,jumpD:false,recHr:null,pz:0};")
rep("function startPre(k){if(A&&A.state!=='pre'&&A.state!=='later'){return}A=newSession(k);updHR();push(preView())}",
    """function startPre(k,opt){if(A&&A.state!=='pre'&&A.state!=='later'){toast('Une activité est en cours','info');return}
 if(PROF[k].tool){push(snapListView());return}
 if(PROF[k].multi){startMulti(k);return}
 if(!opt){const c=preChoice(k,o=>startPre(k,o||{}));if(c){push(c);return}}
 A=newSession(k);if(opt){const {wk,...o}=opt;Object.assign(A,clone(o));if(wk)A.wk=newWk(wk)}updHR();push(preView())}""")
rep(" render(){const P=A.P,a=ACC[A.st.accent],need=", " render(){const P=actP(),a=ACC[A.M?A.M.st.accent:A.st.accent],need=")
rep("const extra=A.wk?A.wk.n:A.nav?A.nav.name:P.track?'Couloir '+A.st.lane:'';", "const extra=A.goal?A.goal.n:A.pp?A.pp.n:A.wk?A.wk.n:A.nav?A.nav.name:A.br?A.br.n:A.climb?'Niveau '+A.climb.g:P.track?'Couloir '+A.st.lane:'';")
rep("start(){startAct()},back(){A=null;pop()},hup(){push(actMenuView())},", "start(){startAct()},back(){A=null;pop();triPanel()},hup(){push(actMenuView())},")
rep("function startAct(){A.state='run';A.startAt=Date.now();signal('start');log('Activité démarrée : '+A.P.n);", """function startAct(){
 if(A.M){const pl=planOf(A.M.key);if(pl[0]!==A.key){const m=A.M,g=A.gpsP;A=newSession(pl[0]);A.M=m;A.gpsP=g}A.M.plan=pl}
 A.state='run';A.startAt=Date.now();signal('start');log('Activité démarrée : '+actP().n+(A.M?' ('+A.P.n+')':''));if(A.M&&A.M.st.lockDev)S.sys.locked=true;triPanel();""")
rep(" back(){if(A.state==='run')lapKey();else if(A.state==='paused')push(pauseMenuView())},", " back(){if(A.state==='run')lapKey();else if(A.state==='paused')push(pauseMenuView())},\n hback(){if(A.state==='run'&&A.M&&!A.M.adhoc&&!lastLeg())nextLeg(false);else defaults('hback')},")
rep(" tap(){},\n}}", " tap(a){if(a==='undo')undoLap();else if(a==='rest')push(editSetView());else if(a==='map')push(zoomView())},\n}}")

rep("""<span style="color:#fff">${icf('heart',20,'#ff3b30')} ${A.hrD??'--'}</span>${extra?""", """<span style="color:#fff;white-space:nowrap">${icf('heart',20,'#ff3b30')} ${A.hrD??'--'}</span>${A.M?`<span style="color:${a};display:flex;gap:7px">${legIcons()}</span>`:extra?""")

# ---------- Pages d'activité ----------
rep("function actPages(){const p=[];if(A.wk&&!A.wk.done)p.push({k:'wk'});", "function actPages(){const p=[];if(A.br)p.push({k:'br'});if(A.med)p.push({k:'med'});if(A.climb)p.push({k:'climb'});if(A.wk&&!A.wk.done)p.push({k:'wk'});if(A.pp)p.push({k:'pp'});if(A.goal)p.push({k:'goal'});")
rep("if(A.nav)p.push({k:'nav'});if(!p.length)", "if(A.P.kind==='pool'&&!A.M)p.push({k:'drill'});if(A.nav){const has=t=>p.some(x=>x.k===t);p.push({k:'nav'});if(S.nav.map&&!has('map')&&A.nav.shape<0)p.push({k:'map'});if(S.nav.comp&&!has('comp'))p.push({k:'comp'});if(S.nav.elev&&!has('elev'))p.push({k:'elev'})}if(!p.length)")
rep("else if(pg.k==='wk')h=wkHTML();", "else if(pg.k==='wk')h=wkHTML();else if(SCX[pg.k])h=SCX[pg.k].h(pg.sc||{});else h={br:brHTML,med:medHTML,climb:climbHTML,pp:ppHTML,goal:goalHTML,drill:drillHTML}[pg.k]();")
rep("else if(A.gym.rest)h+=pill('Repos','#2fa8ff');else if(A.swim.rest)h+=pill('Repos','#2fa8ff');", "else if(A.gym.rest)h+=pill('Repos '+hms(A.gym.restT),'#2fa8ff');else if(A.swim.rest)h+=pill('Repos '+hms(A.swim.restT),'#2fa8ff');else if(A.key==='trans')h+=pill('Transition','#ffb020');")
rep(" return h+(pages.length>1?pdots(A.page,pages.length):'');\n}", """ if(undoOk())h+=`<div class="ab" data-a="undo" role="button" aria-label="Annuler le circuit" style="left:182px;top:368px;width:52px;height:42px;display:grid;place-items:center;color:#fff;background:rgba(40,40,44,.92);border-radius:21px">${ic('undo',26)}</div>`;
 else if(A.gym.rest&&A.P.kind==='strength'&&A.gym.log.length)h+=`<div class="ab" data-a="rest" style="left:128px;top:370px;width:160px;height:36px;font-size:16px;line-height:36px;text-align:center;color:#2fa8ff">Modifier la série</div>`;
 return h+(pages.length>1?pdots(A.page,pages.length):'');
}""")
cut("function wkHTML(){", "/* ================= Pause, circuits", """function wkHTML(){
 const w=A.wk,s=w.steps[w.i],f=A.P.fam,prog=s.type==='dist'?A.dist-w.d0:A.t-w.t0,left=Math.max(0,s.v-prog),op=s.type==='open';
 let h=line(esc(s.n),54,s.rest?'#2fa8ff':ACC[A.st.accent],26)+line(op?'Temps':s.type==='time'?'Temps restant':'Distance restante',96,'#999',18)+bigv(op?hms(prog):s.type==='time'?hms(left):U.d(left),124,88);
 if(s.lo&&f!=='bike'){const p=A.paceS,ok=p&&p>=s.lo&&p<=s.hi;const mn=s.lo-40,mx=s.hi+40,x=p?clamp((p-mn)/(mx-mn),0,1):.5;
  h+=line('Cible '+U.pace(s.lo)+'–'+U.pace(s.hi)+' '+U.pu(),226,'#bbb',19)+`<div class="ab" style="left:84px;right:84px;top:262px;height:12px;border-radius:6px;background:#2a2a2a"><div style="position:absolute;left:${40/(mx-mn)*100}%;right:${40/(mx-mn)*100}%;top:0;bottom:0;background:#1f5f2f;border-radius:6px"></div><div style="position:absolute;left:calc(${(1-x)*100}% - 4px);top:-5px;width:8px;height:22px;border-radius:4px;background:${ok?'#34c759':'#ff8a00'}"></div></div>`+line('Allure '+U.pace(p),288,ok?'#34c759':'#ff8a00',22)}
 else h+=line((f==='gym'?'':f==='bike'?'Vitesse '+U.spd(A.spd)+' '+U.su()+' · ':f==='swim'?p100(A.spd>.2?100/A.spd:0)+' /100 m · ':'Allure '+U.pace(A.paceS)+' · ')+'FC '+(A.hrD??'--'),236,'#bbb',20)+(w.amrap?line('Tours : '+w.rounds,276,'#fff',26):'')+(!w.amrap&&!op&&w.steps[w.i+1]?line('Suivant : '+esc(w.steps[w.i+1].n),272,'#888',18):'')+(op||w.amrap?line(w.amrap?'BACK : compter un tour':'BACK : étape suivante',312,'#888',17):'');
 return h+line(w.openRep?'Répétition '+(Math.floor(w.i/2)+1):w.amrap?'AMRAP':`Étape ${w.i+1}/${w.steps.length}`,348,'#777',17);
}

""")
rep("+line(n.done?'Arrivée atteinte':'Distance restante',350,'#888',16);", "+line(n.done?'Arrivée atteinte':S.nav.cap&&n.brg!=null?'Cap '+hdgTxt(n.brg):'Distance restante',350,'#888',16);")

# ---------- Fin d'activité et circuits ----------
rep(" {label:'Reprendre plus tard',icon:'clock',act(){A.state='later';log('Activité mise en attente');home('fade')}},\n", """ {label:'Reprendre plus tard',icon:'clock',act(){A.state='later';log('Activité mise en attente');home('fade')}},
 A.P.fam!=='gym'?{label:'Circuit',icon:'flag',act(){resumeAct();pop();doLap(false)}}:null,
""")
rep(" A.gpsMode!=='Désactivé'&&A.dist>50?{label:'Retour au départ',icon:'map',act(){A.nav={name:'Retour au départ',len:A.dist,d0:A.dist,shape:-1,back:true};resumeAct();pop();toast('Navigation vers le départ','map')}}:null,",
    """ A.gpsMode!=='Désactivé'&&A.dist>50?{label:'Retour au départ',icon:'map',open:()=>backStartView(()=>{resumeAct();popUntil(v=>v.isAct);toast('Navigation vers le départ','map')})}:null,
 A.hrD?{label:'FC de récupération',icon:'heart',ic:'#ff3b30',sub:A.recHr!=null?A.recHr+' bpm':'Mesure sur 2 minutes',open:()=>recHrView()}:null,""")
rep("A=null;stopMetro();log('Activité ignorée');", "A=null;undo=null;stopMetro();triPanel();log('Activité ignorée');")
rep(""" if(A.key==='pool'){A.swim.rest=!A.swim.rest;A.swim.restT=0;signal('lap');toast(A.swim.rest?'Repos':'Reprise de la nage','swim');return}
 if(A.key==='strength'){toggleSet();return}
""", """ const M=A.M,k=A.P.kind;
 if(M&&!M.adhoc&&!lastLeg()&&(M.st.lapMode!=='Circuit'||A.key==='trans')){nextLeg(false);return}
 if(A.wk&&!A.wk.done){const w=A.wk;if(w.amrap){w.rounds++;signal('lap');toast('Tour '+w.rounds,'repeat',900);log('Tour '+w.rounds)}else{log('Étape terminée : '+w.steps[w.i].n+' '+hms(A.t-w.t0));wkNext()}return}
 if(A.climb){climbKey();return}
 if(k==='pool'){if(actPages()[A.page].k==='drill'){drillKey();return}A.swim.rest=!A.swim.rest;A.swim.restT=0;signal('lap');toast(A.swim.rest?'Repos':'Reprise de la nage','swim');return}
 if(k==='ultra'){const g=A.gym;if(!g.rest)doLap(false);g.rest=!g.rest;g.restT=0;g.man=true;if(!g.rest){signal('start');toast('Reprise de la course','run');log('Fin du repos')}else log('Repos démarré');return}
 if(k==='strength'){toggleSet();return}
""")
rep("signal('lap');log(`Circuit ${n}${auto?' (auto)':''} : ${hms(L.t)}`);\n if(!scrOn)wake();", "signal('lap');log(`Circuit ${n}${auto?' (auto)':''} : ${hms(L.t)}`);if(!auto)undo={k:'lap',exp:Date.now()+7000};\n if(!scrOn)wake();")
rep("if(!g.rest){g.sets++;g.repsTot+=g.reps;", "if(!g.rest){g.sets++;g.repsTot+=g.reps;g.log.push({r:g.reps,kg:g.kg});")
rep("const rec={id:Math.random().toString(36).slice(2,9),key:A.key,", "const n60=Math.ceil(A.trk.length/80)||1,rec={id:Math.random().toString(36).slice(2,9),key:P.base||A.key,")
rep("maxSpd:A.spdMax,alerts:A.alertsN,pr:[]};\n if(P.fam==='run')for(const k in A.splits){if(A.splits[k]<(S.d.pr[k]||1e9)){S.d.pr[k]=A.splits[k];rec.pr.push(k+' : '+hms(A.splits[k]))}}\n return rec;",
    """maxSpd:A.spdMax,alerts:A.alertsN,pr:[],trk:A.trk.filter((_,i)=>i%n60===0),setLog:A.gym.log,climbs:A.climb?A.climb.log:null,drills:A.swim.drills,strokes:A.swim.str,recHr:A.recHr,temp:P.gps?14:null,
  dyn:A.dyN?A.dyS.map(x=>x/A.dyN):null,jumps:A.gym.jumps||null};
 if(P.fam==='run')for(const k in A.splits){const x=setPR('run',k,A.splits[k]);if(x)rec.pr.push(x)}
 rec.pr.push(...extraPR(A,rec));
 return rec;""")
rep(" if(!A)return;const rec=buildRec(),st=A.st;A=null;stopMetro();", " if(!A)return;const st=A.M?A.M.st:A.st,rec=A.M?buildMulti():buildRec();A=null;undo=null;stopMetro();triPanel();")
cut("function selfEvalView(rec,done){", "function summaryView(r,fresh){", """function selfEvalView(rec,done){const feel=()=>replace(listView({title:'Ressenti',sel:2,items:()=>[...['Très faible','Faible','Normal','Fort','Très fort'].map(x=>({label:x,icon:'user',act(){rec.feel=x;done()}})),{label:'Ignorer',icon:'x',act(){done()}}],back(){done()}}));
 const E=['Très léger','Léger','Léger','Modéré','Modéré','Difficile','Difficile','Très difficile','Très difficile','Maximal'];
 return listView({title:'Effort perçu',sel:4,items:()=>[...E.map((e,i)=>({label:String(i+1),sub:e,icon:'gauge',ic:ZC[Math.floor(i/2)],act(){rec.rpe=i+1;feel()}})),{label:'Ignorer',icon:'x',act(){feel()}}],back(){feel()}})}
""")
rep("function summaryView(r,fresh){\n const P=PROF[r.key],pg=[];const fam=P.fam;", "function summaryView(r,fresh){\n const P=prof(r.key),pg=[];const fam=P.fam;")
rep("fam==='bike'||fam==='ski'?['Vitesse moy.',", "fam==='bike'||fam==='ski'||fam==='sport'||fam==='row'||fam==='trans'?['Vitesse moy.',")
rep("['Allure /100 m',U.pace(r.dist?r.t/(r.dist/100)*10:0)]", "['Allure /100 m',p100(r.dist?r.t/(r.dist/100):0)]")
rep(" pg.push(()=>{const tot=r.zoneT.reduce((a,b)=>a+b,0)||1;return hd('Fréquence cardiaque')", """ if(r.segs)pg.push(()=>hd('Segments')+`<div class="ab" style="left:56px;right:56px;top:82px;font-size:18px">${r.segs.slice(0,6).map(s=>`<div style="display:flex;align-items:center;gap:8px;padding:${r.segs.length>5?5:8}px 0;border-bottom:1px solid #222"><span style="color:${s.key==='trans'?'#8a8a8a':acc()};line-height:0">${ic(prof(s.key).i,22)}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.name)}</span><span class="c" style="color:#aaa">${s.dist&&s.key!=='trans'?U.d(s.dist,1):''}</span><span class="c" style="width:74px;text-align:right">${hms(s.t)}</span></div>`).join('')}</div>`+line('START : détails par segment',346,'#888',16));
 const P1=pg.length;
 pg.push(()=>{const tot=r.zoneT.reduce((a,b)=>a+b,0)||1;return hd('Fréquence cardiaque')""")
rep("if(r.lengths)ex.push(['Longueurs',r.lengths]);", "if(r.lengths)ex.push(['Longueurs',r.lengths]);if(r.jumps)ex.push(['Sauts',r.jumps]);if(r.climbs&&r.climbs.length)ex.push(['Voies réussies',r.climbs.filter(c=>c.r==='Terminé').length+' / '+r.climbs.length]);if(r.recHr!=null)ex.push(['FC de récupération',r.recHr+' bpm']);")
rep(" return pagesView(pg,{start:out,back:out});\n}", " return pagesView(pg,{start(){push(recMenu(r,{hr:pg[P1],te:pg[P1+1]},fresh))},back:out});\n}")

# ---------- Moteur ----------
rep(" if(A.swim.rest)tgt=0;\n", """ if(P.kind==='pool'&&st.autoRest&&!A.M&&!A.wk){if(stopping&&!A.swim.rest){A.swim.rest=A.swim.au=true;A.swim.restT=0;log('Repos automatique')}else if(!stopping&&A.swim.rest&&A.swim.au){A.swim.rest=A.swim.au=false;log('Reprise de la nage')}}
 if(P.kind==='ultra'&&st.autoRest){const g=A.gym;if(stopping&&!g.rest){g.rest=g.au=true;g.restT=0;log('Repos automatique')}else if(!stopping&&g.rest&&g.au){g.rest=g.au=false;log('Fin du repos')}}
 if(A.swim.rest||P.kind==='ultra'&&A.gym.rest)tgt=0;
""")
rep("if(A.key==='pool'){swimStep()}else A.dist+=A.spd}", "if(P.kind==='pool'){swimStep()}else A.dist+=A.spd;if(A.spd>.3)A.mov++}else A.mov++;")
rep("if(A.pwr){A.pwS+=A.pwr;A.pwN++}}else A.pwr=0;", "if(A.pwr){A.pwS+=A.pwr;A.pwN++;A.p3=A.p3?A.p3+(A.pwr-A.p3)/3:A.pwr;A.pMax=Math.max(A.pMax,A.pwr)}}else A.pwr=0;")
rep("A.alt+=da;if(da>0)", "A.da=da;A.alt+=da;if(da>0)")
rep(" A.cal+=P.speed&&A.key!=='pool'?", " trackStep();\n A.cal+=P.speed&&P.fam!=='swim'?")
rep("S.pf.weight*A.spd/1000+.02:", "S.pf.weight*A.spd/1000*(P.fam==='bike'?.36:P.speed>3.5?.6:1)+.02:")
rep("['Semi-marathon',21097.5]])if(A.dist>=m&&!A.splits[k])A.splits[k]=A.t;\n if(A.key==='strength')gymStep();", "['Semi-marathon',21097.5],['Marathon',42195]])if(A.dist>=m&&!A.splits[k])A.splits[k]=A.t;\n if(P.fam==='bike'&&A.dist>=40000&&!A.splits['40 km'])A.splits['40 km']=A.t;\n if(P.kind==='strength')gymStep();")
rep(" checkAlerts();\n S.d.batt=", " checkAlerts();\n extraStep();\n S.d.batt=")
cut("function swimStep(){", "function autoLap(){", """function swimStep(){const pl=poolLen(),w=A.swim;if(w.drill)return;w.acc+=A.spd;w.lt++;if(w.acc>=pl){w.acc-=pl;w.len++;w.base+=pl;A.dist=w.base;w.sw=Math.round(w.lt+w.str-w.ls);w.lt=0;w.ls=w.str}}
function gymStep(){const g=A.gym;if(A.st.autoSet&&(g.rest?g.restT>=60:g.reps>=12)){toggleSet();return}if(g.rest||!A.st.reps)return;g.acc++;if(g.acc%3===0&&g.reps<30)g.reps++}
""")
rep("if(st.autoLap==='Désactivé'||A.key==='pool')return;", "if(st.autoLap==='Désactivé'||A.P.kind==='pool'||A.key==='trans')return;")
cut("function wkStep(){", "function rwStep(){", """const newWk=w=>({...clone(w),i:0,t0:A.t,d0:A.dist,done:false,times:[],rounds:0});
function wkStep(){const w=A.wk,s=w.steps[w.i];if(s.type==='open')return;if((s.type==='time'?A.t-w.t0:A.dist-w.d0)>=s.v)wkNext()}
function wkNext(){const w=A.wk;w.times.push([w.steps[w.i].n,A.t-w.t0]);if(w.openRep)w.steps.push(w.steps[w.i].rest?{n:'Intervalle',type:'open',int:16}:{n:'Repos',type:'open',int:-28,rest:true});w.i++;
 if(w.i>=w.steps.length){w.done=true;A.page=0;A.swim.rest=false;if(w.css){const a=w.times.find(x=>x[0].startsWith('400')),b=w.times.find(x=>x[0].startsWith('200'));S.pf.css=Math.round((a[1]-b[1])/2);actAlert({t:'Vitesse de nage critique',v:p100(S.pf.css),u:'/100 m',i:'swim',c:'#34c759'});return}actAlert({t:'Entraînement terminé',v:w.amrap?w.rounds+' tours':'',i:'check',c:'#34c759'});return}
 w.t0=A.t;w.d0=A.dist;const n=w.steps[w.i];if(A.P.fam==='swim'){A.swim.rest=!!n.rest;A.swim.restT=0}actAlert({t:n.n,v:n.type==='time'?hms(n.v):n.type==='dist'?U.d(n.v)+' '+U.du():'',i:'workout',c:ACC[A.st.accent]})}
""")

# ---------- Alarmes d'activité ----------
rep(" rw:{l:'Course/Marche',", " alt:{l:'Altitude',i:'mountain',type:'range',u:'m',val:()=>A.P.gps?Math.round(A.alt):null,def:{hiOn:true,hi:200,loOn:false,lo:0},num:{min:-50,max:5000,step:5},hiT:'Altitude élevée',loT:'Altitude basse',f:['run','foot','bike','ski']},\n msg:{l:'Personnalisé',i:'msg',type:'rec',val:()=>A.dist,def:{v:5000,msg:'Boire'},fmt:x=>U.d(x)+' '+U.du(),num:{min:100,max:50000,step:100,fmt:x=>U.d(x)+' '+U.du()},f:['run','foot','bike']},\n rw:{l:'Course/Marche',")
rep(" if(K.type==='rec')return 'Toutes les '+K.fmt(al.v);", " if(K.type==='rec')return (al.msg?al.msg+' · ':'')+(al.ev?'À ':'Toutes les ')+K.fmt(al.v);")
rep("const n=Math.floor(K.val()/al.v),rt=A.rt[al.id]||(A.rt[al.id]={n:0});if(n>rt.n){rt.n=n;actAlert({t:K.l,v:K.fmt(n*al.v),i:K.i,c:'#2fa8ff'})}}", "const n=Math.floor(K.val()/al.v),rt=A.rt[al.id]||(A.rt[al.id]={n:0});if(n>rt.n){const one=rt.n;rt.n=n;if(!al.ev||!one)actAlert({t:al.msg||K.l,v:K.fmt(n*al.v),i:K.i,c:'#2fa8ff'})}}")
rep("its.push({label:'Récurrente : toutes les',kind:'num',", "its.push(al.k==='msg'?{label:'Message',kind:'choice',icon:'msg',options:['Boire','Manger','Gel','Relâcher les épaules','Bravo !'],get:()=>al.msg,set:x=>al.msg=x}:null,{label:'Type',kind:'choice',icon:'sliders',options:[{v:false,label:'Récurrente',sub:'À chaque intervalle'},{v:true,label:'Événement',sub:'Une seule fois'}],get:()=>!!al.ev,set:x=>al.ev=x});if(K.type==='rec')its.push({label:al.ev?'Valeur':'Récurrente : toutes les',kind:'num',")

# ---------- Écrans de données ----------
rep("if(sc.t==='hrg')return 'Jauge de FC';return 'Écran '", "if(sc.t==='hrg')return 'Jauge de FC';if(SCX[sc.t])return SCX[sc.t].n;return 'Écran '")
rep("if(sc.t==='hrg')return 'Zones de FC';return sc.f", "if(sc.t==='hrg')return 'Zones de FC';if(SCX[sc.t])return SCX[sc.t].s(sc);return sc.f")
rep("icon:sc.t==='vp'?'partner':sc.t==='hrg'?'heart':'layers'", "icon:sc.t==='vp'?'partner':sc.t==='hrg'?'heart':SCX[sc.t]?SCX[sc.t].i:'layers'")
rep("icon:s.t==='vp'?'partner':s.t==='hrg'?'heart':'layers'", "icon:s.t==='vp'?'partner':s.t==='hrg'?'heart':SCX[s.t]?SCX[s.t].i:'layers'")
rep(" if(sc.t==='vp')its.push(", " if(sc.t==='dyn')its.push({label:'Mesure principale',kind:'choice',icon:'run',options:Object.keys(DYM).map(m=>({v:m,label:DYM[m][0]})),get:()=>sc.m||'gct',set:x=>sc.m=x});\n if(sc.t==='vp')its.push(")
rep(" return listView({title:'Ajouter nouv.',items:()=>opts.map(", " Object.keys(SCX).forEach(t=>{if(SCX[t].ok(PROF[key].fam,PROF[key]))opts.push({label:SCX[t].n,icon:SCX[t].i,sub:SCX[t].s({}),mk:()=>({t,on:true})})});\n return listView({title:'Ajouter nouv.',items:()=>opts.map(")
rep("f:sc.f.concat(['dist','pace','hr','tod']).slice(0,4)};", "f:sc.f.concat(['dist','pace','hr','tod','cal','hrZone']).slice(0,6)};")
rep(" up(){n=n>1?n-1:4},down(){n=n<4?n+1:1},start(){sc.layout=n;while(sc.f.length<n)sc.f.push(['timer','dist','pace','hr'][sc.f.length]);pop()},", " up(){n=n>1?n-1:6},down(){n=n<6?n+1:1},start(){sc.layout=n;while(sc.f.length<n)sc.f.push(['timer','hr','cal','avgHr','hrZone','tod'].find(x=>!sc.f.includes(x))||'tod');pop()},")
rep(" if(sc.layout>=3)h+=", " if(sc.layout>=5)h+=[106,210,314].map(y=>`<div class=\"hl\" style=\"left:${y===210?6:32}px;right:${y===210?6:32}px;top:${y}px\"></div>`).join('')+`<div class=\"vl\" style=\"left:207px;top:106px;height:104px\"></div>`+(sc.layout===6?`<div class=\"vl\" style=\"left:207px;top:210px;height:104px\"></div>`:'');\n else if(sc.layout>=3)h+=")
rep("v:a=>U.pace(a.spd>.2?100/a.spd*10:0)", "v:a=>p100(a.spd>.2?100/a.spd:0)")
rep("v:a=>U.pace(a.dist>20?a.t/(a.dist/100)*10:0)", "v:a=>p100(a.dist>20?a.t/(a.dist/100):0)")

# ---------- Entraînement et navigation ----------
rep(""" A&&A.wk?{label:"Arrêter l'entraînement",icon:'x',ic:'#ff5a52',act(){A.wk=null;toast('Entraînement arrêté','x');pop()}}:null,
 {label:'Entraînement suggéré',""", """ A&&A.wk?{label:"Arrêter l'entraînement",icon:'x',ic:'#ff5a52',act(){A.wk=null;A.swim.rest=false;toast('Entraînement arrêté','x');pop()}}:null,
 A&&A.goal?{label:'Annuler la cible',icon:'x',ic:'#ff5a52',act(){A.goal=null;toast('Cible annulée','x');pop()}}:null,
 A&&A.pp?{label:'Arrêter PacePro',icon:'x',ic:'#ff5a52',act(){A.pp=null;toast('PacePro arrêté','x');pop()}}:null,
 sw?{label:'Vitesse de nage critique',sub:S.pf.css?p100(S.pf.css)+' /100 m':'Test guidé',icon:'swim',open:()=>wkPreview(CSSWK)}:null,
 ft?{label:'Entraînement suggéré',""")
rep("sub:'Endurance de base · 45:00',icon:'star',ic:'#ffd60a',open:()=>wkPreview(WK.sugg)},\n {label:'Mes entraînements',", "sub:'Endurance de base · 45:00',icon:'star',ic:'#ffd60a',open:()=>wkPreview(WK.sugg)}:null,\n {label:'Mes entraînements',")
rep("items:()=>[WK.frac,WK.tempo].map(", "items:()=>(bk?[WK.bsweet,WK.bpma]:sw?[WK.sw100]:[WK.frac,WK.tempo]).map(")
rep("function workoutsView(){return listView({title:'Entraînement',items:()=>[", "function workoutsView(){const f=A?A.P.fam:'run',bk=f==='bike',sw=f==='swim',ft=f==='run'||f==='foot';return listView({title:'Entraînement',items:()=>[")
rep(" {label:'Intervalles',icon:'refresh',open:()=>intervalsView()},\n", """ {label:'Intervalles',icon:'refresh',open:()=>intervalsView()},
 !sw||A.P.gps?{label:'Fixer un objectif',icon:'target',sub:A&&A.goal&&!A.goal.race?A.goal.n:'',open:()=>goalView()}:null,
 !sw?{label:'Se mesurer à une activité',icon:'partner',sub:A&&A.goal&&A.goal.race?A.goal.n:'',open:()=>listView({title:'Se mesurer à une activité',items:()=>[{label:"À partir de l'historique",icon:'history',open:()=>raceActView()}]})}:null,
 f==='run'?{label:'Programmes PacePro',icon:'gauge',sub:A&&A.pp?A.pp.n:'',open:()=>listView({title:'Programmes PacePro',items:()=>[['10 km en 50:00',10000,300],['Semi en 1:50:00',21097.5,312.8],['Marathon en 3:45:00',42195,320]].map(([n,d,s])=>({label:n,sub:U.pace(s)+' '+U.pu(),icon:'gauge',ic:'#a970ff',open:()=>ppPreview(mkPP(n,d,s,1))}))})}:null,
""")
rep("function loadWk(w){if(!A)return;A.wk={...clone(w),i:0,t0:A.t,d0:A.dist,done:false};A.page=0;", "function loadWk(w){if(!A)return;A.wk=newWk(w);A.page=0;")
rep("{n:'Retour au calme',type:'time',v:300,int:-16}]},\n};", """{n:'Retour au calme',type:'time',v:300,int:-16}]},
 bsweet:{n:'Sweet spot 3 × 12 min',steps:[{n:'Échauffement',type:'time',v:900,int:-14},...Array.from({length:3},()=>[{n:'Sweet spot',type:'time',v:720,int:14},{n:'Récupération',type:'time',v:240,int:-20}]).flat(),{n:'Retour au calme',type:'time',v:600,int:-16}]},
 bpma:{n:'PMA 8 × 1 min',steps:[{n:'Échauffement',type:'time',v:900,int:-14},...Array.from({length:8},()=>[{n:'PMA',type:'time',v:60,int:24},{n:'Récupération',type:'time',v:120,int:-22}]).flat(),{n:'Retour au calme',type:'time',v:600,int:-16}]},
 sw100:{n:'8 × 100 m',steps:[{n:'Échauffement',type:'dist',v:300,int:-10},...Array.from({length:8},()=>[{n:'100 m',type:'dist',v:100,int:14},{n:'Repos',type:'time',v:20,int:-24,rest:true}]).flat(),{n:'Retour au calme',type:'dist',v:200,int:-14}]},
};""")
rep("function intervalsView(){const iv=IV();return listView({title:'Intervalles',items:()=>[\n", """function intervalsView(){const iv=IV();return listView({title:'Intervalles',items:()=>[
 {label:'Répétitions ouvertes',icon:'repeat',sub:'BACK : intervalle, puis repos',act(){loadWk({n:'Répétitions ouvertes',openRep:true,steps:[{n:'Échauffement',type:'open',int:-14,rest:true}]})}},
""")
rep("{label:'Distance',sub:U.d(c.len,1)+' '+U.du(),icon:'flag'},{label:'Ascension totale',sub:U.alt(c.d)+' '+U.au(),icon:'mountain'}]", "{label:'Distance',sub:U.d(c.len,1)+' '+U.du(),icon:'flag'},{label:'Ascension totale',sub:U.alt(c.d)+' '+U.au(),icon:'mountain'},A&&A.P.fam==='run'?{label:'PacePro',icon:'gauge',ic:'#a970ff',open:()=>ppCreate(c,{name:c.n,len:c.len,d0:A.dist,shape:i})}:null]")
rep(" A&&A.state!=='pre'&&A.dist>50?{label:'Retour au départ',icon:'refresh',act(){A.nav={name:'Retour au départ',len:A.dist,d0:A.dist,shape:-1,back:true};popUntil(v=>v.isAct);toast('Navigation vers le départ','map')}}:null,",
    """ {label:'Positions enregistrées',icon:'pin',sub:S.pos.length+' position(s)',open:()=>posView()},
 {label:'Enregistrer la position',icon:'plus',act(){savePos()}},
 A&&A.state!=='pre'&&A.dist>50?{label:'Retour au départ',icon:'refresh',open:()=>backStartView(()=>{popUntil(v=>v.isAct);toast('Navigation vers le départ','map')})}:null,""")
rep("return listView({title:A.P.n,items:()=>[\n (f==='run'||f==='foot')?{label:'Entraînement',", "return listView({title:actP().n,items:()=>!A?[]:[\n ['run','foot','bike','swim'].includes(f)&&k!=='trans'&&(A.state!=='pre'||!A.M)?{label:'Entraînement',")
rep(" {label:\"Paramètres de l'activité\",icon:'gear',open:()=>actSettingsView(k)},\n", """ A.M&&!A.M.adhoc?{label:'Paramètres multisport',icon:'tri',open:()=>actSettingsView(A.M.key)}:null,
 k!=='trans'?{label:"Paramètres de l'activité",icon:'gear',open:()=>actSettingsView(k)}:null,
 A.state!=='pre'&&(!A.M||A.M.adhoc)?{label:'Changer de sport',icon:'trans',open:()=>changeSportView()}:null,
 A.gym.log.length?{label:'Modifier la dernière série',icon:'dumbbell',open:()=>editSetView()}:null,
 A.gpsMode!=='Désactivé'?{label:'Zoom de la carte',icon:'search',open:()=>zoomView()}:null,
""")

# ---------- Paramètres d'activité ----------
rep(" const P=PROF[key],st=S.acts[key],f=P.fam;\n const mv=!!P.speed;", " const P=PROF[key],st=S.acts[key],f=P.fam,kd=P.kind;if(P.multi)return multiItems(key);\n const mv=!!P.speed;")
rep("  P.speed&&key!=='pool'?{label:'Circuits',", "  P.speed&&kd!=='pool'?{label:'Circuits',")
rep("""  key==='pool'?{label:'Taille de la piscine',kind:'choice',icon:'swim',options:['25 m','33,3 m','50 m','25 yd'],get:()=>st.pool,set:x=>st.pool=x}:null,
  key==='pool'?{label:'Repos automatique',""", """  kd==='pool'?{label:'Taille de la piscine',kind:'choice',icon:'swim',options:['25 m','33,3 m','50 m','25 yd','Personnalisé','Demander'],get:()=>st.pool,set:x=>st.pool=x}:null,
  kd==='pool'&&st.pool==='Personnalisé'?{label:'Longueur du bassin',kind:'num',icon:'ruler',get:()=>st.poolC,set:x=>st.poolC=x,num:{min:14,max:100,step:1,unit:'m'}}:null,
  kd==='hiit'||kd==='jump'||kd==='climb'||kd==='bloc'||kd==='med'||kd==='breath'?kindItem(key):null,
  kd==='strength'?{label:'Série automatique',kind:'toggle',icon:'repeat',get:()=>st.autoSet,set:x=>st.autoSet=x}:null,
  kd==='pool'||kd==='ultra'?{label:'Repos automatique',""")
rep("  key==='strength'?{label:'Comptage des répétitions',", "  kd==='strength'?{label:'Comptage des répétitions',")
rep("  P.gps?{label:'Satellites',kind:'choice',", "  P.gps&&f!=='swim'?{label:'Distance 3D',kind:'toggle',icon:'ruler',get:()=>st.d3,set:x=>st.d3=x}:null,\n  P.gps&&f!=='swim'?{label:'Vitesse 3D',kind:'toggle',icon:'gauge',get:()=>st.v3,set:x=>st.v3=x}:null,\n  P.gps?{label:'Satellites',kind:'choice',")
rep("  {label:'Restaurer les réglages par défaut',icon:'refresh',ic:'#ff8a00',act(){push(confirmView('Restaurer les réglages ?',()=>{S.acts[key]=actDefaults(key);if(", "  ...mgmtItems(key),\n  {label:'Restaurer les réglages par défaut',icon:'refresh',ic:'#ff8a00',act(){push(confirmView('Restaurer les réglages ?',()=>{S.acts[key]=actDefaults(key);if(")

# ---------- Widgets existants, historique, commandes ----------
rep("function trainStatus(){const r=", "function trainStatus(){if(S.d.susp)return 'En pause';const r=")
rep("'Aucun statut':'#666'}", "'Aucun statut':'#666','En pause':'#9b9b9b'}")
rep(" ()=>hd('Temps de récupération')+ringGauge(recH()/96,'#2fa8ff',136,14)+bigv(recH(),150,96)+line('heures',256,'#9b9b9b',22),\n])}", " ()=>hd('Temps de récupération')+ringGauge(recH()/96,'#2fa8ff',136,14)+bigv(recH(),150,96)+line('heures',256,'#9b9b9b',22),\n],{hup(){push(listView({title:'Options',items:()=>[{label:S.d.susp?\"Reprendre le statut d'entraîn.\":\"Suspendre le statut d'entraîn.\",icon:S.d.susp?'play':'pause',act(){S.d.susp=!S.d.susp;pop();toast(S.d.susp?'Statut suspendu':'Statut repris','chart')}}]}))}})}")
cut("function morningView(){", "function notifListView(){", """function morningView(){const r=readiness(),on=k=>!S.morn.off.includes(k);return pagesView([
 ()=>`<div class="ctr" style="top:96px;color:#ffb020">${ic('sun',50)}</div>`+bigv('Bonjour'+(S.morn.name?' '+esc(S.morn.name):''),170,S.morn.name?40:58)+line(esc(dateStr()),244,'#bbb',22)+(on('weather')?line(`${U.t(8)}° · Nuageux`,278,'#888',19):''),
 on('sleep')&&(()=>hd('Sommeil')+bigv(S.d.sleep.score,110,92)+line('Score de sommeil · Bon',212,'#34c759',22)+line(hm(S.d.sleep.dur)+' de sommeil',246,'#999',19)),
 on('ready')&&(()=>hd("Préparation à l'entraînement")+bigv(r,110,92)+line(readLvl(r)[0],212,readLvl(r)[1],24)),
 on('hrv')&&(()=>hd('État VFC')+bigv(S.d.hrv.night+' ms',116,70)+line('Équilibré',212,'#34c759',24)),
 on('wk')&&(()=>hd('Entraînement suggéré')+`<div class="ctr" style="top:100px;color:${acc()}">${ic('run',46)}</div>`+bigv('Endurance de base',170,36)+line('45:00 · '+U.pace(335)+'–'+U.pace(365)+' '+U.pu(),222,'#bbb',20)),
 on('cal')&&(()=>hd('Calendrier')+kv(EVTS.slice(0,3),120,62)),
].filter(Boolean))}
""")
rep("""data-a="del">${ic('trash',22)} Effacer</div>`],{start(){pop()},tap(a){if(a==='del')""", """data-a="del">${ic('trash',22)} Effacer</div>`+(n.app==='Messages'?`<div class="ctr" style="top:284px;color:#2fa8ff;font-size:19px" data-a="rep">${ic('msg',22)} Répondre</div>`:'')],{start(){if(n.app==='Messages')push(replyView());else pop()},tap(a){if(a==='rep')push(replyView());else if(a==='del')""")
cut("function historyView(){", "function totalsView(){", """function historyView(){const w0=weekStart(),H=S.d.hist,L=f=>({empty:'Aucune activité',items:()=>S.d.hist.filter(f).map(recItem)});return listView({title:'Historique',items:()=>[
 {label:'Semaine en cours',icon:'calendar',ic:'#2fa8ff',sub:H.filter(r=>r.date>=w0).length+' activité(s)',open:()=>listView({title:'Semaine en cours',...L(r=>r.date>=w0)})},
 {label:'Semaines précédentes',icon:'history',ic:'#2fa8ff',sub:H.filter(r=>r.date<w0).length+' activité(s)',open:()=>listView({title:'Semaines précédentes',...L(r=>r.date<w0)})},
 {label:'Records',icon:'star',ic:'#ffd60a',open:()=>recordsView()},
 {label:'Totaux',icon:'chart',ic:'#34c759',open:()=>totalsMenu()},
 {label:'Options',icon:'sliders',open:()=>listView({title:'Options',items:()=>[
  {label:'Supprimer toutes les activités',icon:'trash',ic:'#ff5a52',act(){push(confirmView('Supprimer toutes les activités ?',()=>{S.d.hist=[];popN(2);toast('Historique effacé','trash')}))}},
  {label:'Réinitialiser les totaux',icon:'refresh',ic:'#ff8a00',act(){push(confirmView('Réinitialiser les totaux ?',()=>{S.d.totR=Date.now();popN(2);toast('Totaux réinitialisés','check')}))}}]})},
]})}
""")
rep("const run=wk.filter(r=>PROF[r.key].fam==='run');", "const run=flat(wk).filter(r=>prof(r.key).fam==='run');")
rep("function totalsView(){const wk=S.d.hist.filter(r=>Date.now()-r.date<7*864e5);", "function totalsView(){const wk=S.d.hist.filter(r=>r.date>=Math.max(Date.now()-7*864e5,S.d.totR||0));")
rep("const ctlItems=()=>CTL.filter(c=>!S.ctl.hidden.includes(c.id));", "const ctlItems=()=>{const o=S.ctl.order,r=c=>{const i=o.indexOf(c.id);return i<0?100+CTL.indexOf(c):i};return CTL.filter(c=>!S.ctl.hidden.includes(c.id)).sort((a,b)=>r(a)-r(b))};")
rep("run(){push(timerView())}}", "run(){push(timersView())}}")

# ---------- Horloges ----------
cut("function stopwatchView(){", "let TMR=null;", """function stopwatchView(){const v={fast:true,
 render(){const ms=swNow(),cs=Math.floor(ms/10)%100;return hd('Chronomètre')+`<div class="ctr c" style="top:132px;font-size:${ms>=36e5?72:96}px;font-weight:500">${hms(ms/1000)}<span style="font-size:44px;color:#9b9b9b">.${pad(cs)}</span></div>`+line(SW.run?'START : arrêter'+(SW.key?' · BACK : circuit':''):ms?'START : reprendre · DOWN : remettre à zéro':'START : démarrer',260,'#888',18)+(SW.laps.length?line('Circuit '+SW.laps.length+' : '+hms(SW.laps[SW.laps.length-1]/1000),296,acc(),20):'')},
 start(){if(SW.run){SW.base=swNow();SW.run=false;signal('stop')}else{SW.t0=Date.now();SW.run=true;signal('start')}},
 down(){if(!SW.run&&SW.base)swReset()},hup(){push(swMenu())},
 back(){if(SW.run&&SW.key){SW.laps.push(swNow()-SW.laps.reduce((a,b)=>a+b,0));signal('lap')}else pop()}};return v}
""")
rep("if(TMR&&!TMR.paused&&now>=TMR.end){TMR=null;", "if(TMR&&!TMR.paused&&now>=TMR.end){if(TMR.re)TMR.end=now+TMR.dur*1000;else TMR=null;")
cut("function alarmsView(){", "function findPhoneView(){", """function alarmsView(){return listView({title:'Alarmes',items:()=>[...S.alarms.map(a=>({label:pad(a.h)+':'+pad(a.m),sub:(a.on?'':'Désactivée · ')+(a.lab&&a.lab!=='Aucune'?a.lab+' · ':'')+(a.rep||'Quotidienne'),icon:'alarm',ic:a.on?'#ffb020':'#666',open:()=>alarmEdit(a)})),
 {label:'Ajouter une alarme',icon:'plus',act(){const a={h:7,m:0,on:true};S.alarms.push(a);push(alarmEdit(a))}}]})}
""")
rep("S.alarms.forEach(a=>{if(a.on&&a.h*60+a.m===mn){", "minuteHook(mn,d);S.alarms.forEach(a=>{if(a.on&&a.h*60+a.m===mn&&alarmDay(a)){if(a.rep==='Une seule fois')a.on=false;")
rep('<div style="font-size:24px">Alarme</div>', '<div style="font-size:24px">${esc(a.lab&&a.lab!==\'Aucune\'?a.lab:\'Alarme\')}</div>')
rep(" if(TMR&&!TMR.paused&&now>=TMR.end)", " tickHook(now);\n if(TMR&&!TMR.paused&&now>=TMR.end)")

# ---------- Menu principal et réglages ----------
rep("items:()=>PKEYS.map(k=>({label:PROF[k].n,sub:S.acts[k].fav?'Favori':'',icon:PROF[k].i,ic:ACC[S.acts[k].accent],open:()=>actSettingsView(k)}))})},", "items:()=>[...actKeys().filter(k=>!PROF[k].tool).map(k=>({label:PROF[k].n,sub:S.acts[k].fav?'Favori':'',icon:PROF[k].i,ic:ACC[S.acts[k].accent],open:()=>actSettingsView(k)})),{label:'Ajouter',icon:'plus',open:()=>createActView()}]})},")
rep(" {label:'Santé et bien-être',icon:'heart',ic:'#ff3b30',open:()=>healthView()},\n {label:'Musique',icon:'music',ic:'#ff4fa3',open:()=>musicMenuView()},", """ {label:'Santé et bien-être',icon:'heart',ic:'#ff3b30',open:()=>healthView()},
 {label:'Historique',icon:'history',ic:'#2fa8ff',open:()=>historyView()},
 {label:'Horloges',icon:'clock',ic:'#ffb020',open:()=>clocksView()},
 {label:'Notifications et alertes',icon:'bell',ic:'#2fa8ff',open:()=>alertsSysView()},
 {label:'Navigation',icon:'compass',ic:'#a970ff',open:()=>navSetView()},
 {label:'Carte',icon:'map',ic:'#34c759',open:()=>mapSetView()},
 {label:'Musique',icon:'music',ic:'#ff4fa3',open:()=>musicMenuView()},""")
rep(" {label:'Capteurs et accessoires',icon:'sensor',ic:'#22d3c5',open:()=>sensorsView()},", " {label:'Sécurité',icon:'sos',ic:'#ff3b30',open:()=>safetyView()},\n {label:'Capteurs et accessoires',icon:'sensor',ic:'#22d3c5',open:()=>sensorsView()},")
cut("open:()=>listView({title:'Commandes',items:()=>CTL.map(", "{label:\"Couleur d'accentuation\",kind:'choice',icon:'palette',sub:()=>S.ui.acc", "open:()=>ctlEditView()},\n {label:'Rapport matinal',icon:'sun',ic:'#ffb020',sub:()=>S.hl.morning?'Affiché':'Masqué',open:()=>morningSetView()},\n ")
cut("function glEditView(){", "/* ---- Profil utilisateur ---- */", """function glEditView(){const mv=(id,d)=>{const L=glIds(),i=L.indexOf(id),j=i+d;if(i<0||j<0||j>=L.length)return;L.splice(i,1);L.splice(j,0,id);S.gl.order=[...L,...S.gl.order.filter(x=>!L.includes(x))];toast('Position '+(j+1),d<0?'up':'down',800)};
 const hid=()=>S.gl.order.filter(id=>!glIds().includes(id)&&id!=='morning'&&!S.gl.folders.some(f=>f.ids.includes(id)));
 return listView({title:'Résumés de widgets',items:()=>[...glIds().map(id=>({label:GL[id].t,icon:GL[id].i,ic:glCol(id),open:()=>listView({title:GL[id].t,items:()=>[
 {label:'Monter',icon:'up',act(){mv(id,-1)}},
 {label:'Descendre',icon:'down',act(){mv(id,1)}},
 id.startsWith('f:')?{label:'Dissoudre le dossier',icon:'trash',ic:'#ff5a52',act(){delFolder(id)}}:{label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){if(glIds().length<2)return;if(id==='morning')S.hl.morning=false;else S.gl.hidden.push(id);pop()}},
]})})),
 {label:'Ajouter',icon:'plus',sub:()=>hid().length+' disponibles',open:()=>listView({title:'Ajouter',empty:'Tous les widgets sont affichés',items:()=>hid().map(id=>({label:GL[id].t,icon:GL[id].i,ic:glCol(id),act(){const L=glIds();S.gl.hidden=S.gl.hidden.filter(i=>i!==id);S.gl.order=[...L,id,...S.gl.order.filter(x=>x!==id&&!L.includes(x))];toast('Widget ajouté','check',1000)}}))})},
 {label:'Créer un dossier',icon:'folder',open:()=>mkFolder()},
]})}

""")
rep(" {label:'Zones de fréquence cardiaque',icon:'heart',ic:'#ff3b30',", " {label:'Poignet',kind:'choice',icon:'watch',options:['Gauche','Droit'],get:()=>p.wrist,set:x=>p.wrist=x},\n {label:'Zones de fréquence cardiaque',icon:'heart',ic:'#ff3b30',", 1)
rep("sub:()=>'Seuil '+p.ftp+' W',open:()=>pwrZonesView()},\n", "sub:()=>'Seuil '+p.ftp+' W',open:()=>pwrZonesView()},\n {label:'Vitesse de nage critique',kind:'num',icon:'swim',ic:'#2fa8ff',sub:()=>p.css?p100(p.css)+' /100 m':'Non définie',get:()=>p.css||115,set:x=>p.css=x,num:{min:50,max:300,step:1,fmt:x=>p100(x),unit:'/100 m'}},\n {label:'Âge physique',icon:'user',ic:'#34c759',sub:()=>fitAge()+' ans',open:()=>fitAgeView()},\n {label:'Détection automatique',icon:'refresh',open:()=>listView({title:'Détection automatique',items:()=>[{label:'FC maximale',kind:'toggle',icon:'heart',get:()=>p.autoHr,set:x=>p.autoHr=x},{label:'Seuil lactique',kind:'toggle',icon:'gauge',get:()=>p.autoLt,set:x=>p.autoLt=x},{label:'Seuil de puissance',kind:'toggle',icon:'bolt',get:()=>p.autoPw,set:x=>p.autoPw=x}]})},\n")
rep("get:()=>h.abnV,set:x=>h.abnV=x,num:{min:100,max:200,step:5,unit:'bpm au repos'}},\n ]})},", "get:()=>h.abnV,set:x=>h.abnV=x,num:{min:100,max:200,step:5,unit:'bpm au repos'}},\n  {label:'Pendant la nage',kind:'toggle',icon:'swim',get:()=>h.swimHr,set:x=>h.swimHr=x},\n  {label:'Diffusion de la FC',icon:'broadcast',open:()=>broadcastView()},\n ]})},")
rep(" {label:'Rapport matinal',kind:'toggle',icon:'sun',get:()=>h.morning,set:x=>h.morning=x},\n", " {label:\"Objectif d'étages\",kind:'num',icon:'stairs',get:()=>h.floorGoal,set:x=>h.floorGoal=x,num:{min:1,max:100,step:1}},\n {label:'Move IQ',kind:'toggle',icon:'steps',get:()=>h.moveIQ,set:x=>h.moveIQ=x},\n ...healthAlerts(),\n")
rep("{label:'Ajouter nouveau',icon:'plus',act(){push(busyView('Recherche de capteurs…',", "...sensItems(),\n {label:'Ajouter nouveau',icon:'plus',act(){push(busyView('Recherche de capteurs…',")
cut(" {label:'Affichage',icon:'sun',sub:()=>y.aod?", " {label:'Tactile',kind:'toggle',icon:'apps',get:()=>y.touch", " {label:'Affichage',icon:'sun',sub:()=>y.aod?'Affichage en continu':'Gestes',open:()=>displayView()},\n")
rep("  {label:'Synchroniser avec le GPS',icon:'sat',", "  {label:'Alarmes',icon:'bell',sub:'Soleil, horaire',open:()=>timeAlarmsView()},\n  {label:'Synchroniser avec le GPS',icon:'sat',")
rep(" {label:'Verrouillage automatique',kind:'choice',icon:'lock',options:['Désactivé','Hors activité','Toujours'],get:()=>y.autoLock,set:x=>y.autoLock=x},", """ {label:'Verrouillage auto',icon:'lock',sub:()=>y.lkAct&&y.lkOut?'Toujours':y.lkAct?"Lors d'activité":y.lkOut?"En dehors d'une activité":'Désactivé',open:()=>listView({title:'Verrouillage auto',items:()=>[{label:"Lors d'activité",kind:'toggle',icon:'run',get:()=>y.lkAct,set:x=>y.lkAct=x},{label:"En dehors d'une activité",kind:'toggle',icon:'watch',get:()=>y.lkOut,set:x=>y.lkOut=x}]})},
 {label:"Code d'accès",icon:'lock',sub:()=>y.code?'Activé':'Désactivé',open:()=>codeView()},
 {label:'Boutons raccourcis',icon:'apps',open:()=>hotkeysView()},
 {label:'Condition physique',kind:'toggle',icon:'gauge',sub:'Message pendant la course',get:()=>y.perfC,set:x=>y.perfC=x},""")
rep("  {label:'Unités',kind:'choice',icon:'ruler',options:['Métrique','Impérial'],get:()=>y.units,set:x=>y.units=x},\n", "  {label:'Unités',kind:'choice',icon:'ruler',options:['Métrique','Impérial'],get:()=>y.units,set:x=>y.units=x},\n  {label:'Début de semaine',kind:'choice',icon:'calendar',options:['Lundi','Dimanche','Samedi'],get:()=>y.week,set:x=>y.week=x},\n")
rep("S=DEF();S.d=d;S.d.hist=hist;home('fade');", "S=DEF();S.d=d;S.d.hist=hist;regCustom();regFolders();home('fade');")

# ---------- Panneau latéral ----------
rep('<button data-m="60">×60</button></div>', '<button data-m="60">×60</button><button data-m="300">×300</button></div>')
rep(""" </div>
 <div>
  <h2>Journal</h2>""", """ </div>
 <div>
  <h2>Triathlon simulé</h2>
  <div class="seg" id="tri"><button data-f="S">S</button><button data-f="M">M</button><button data-f="L">Half</button><button data-f="XL">Ironman</button></div>
  <p id="trio" style="margin:8px 0 10px"></p>
  <button id="bLeg">Aller à la fin du segment</button>
 </div>
 <div>
  <h2>Événements</h2>
  <div class="btns">
   <button id="bCall">Appel entrant</button>
   <button id="bFall">Chute</button>
   <button id="bOffW">Retirer la montre</button>
   <button id="bStorm">Baisse de pression</button>
  </div>
 </div>
 <div>
  <h2>Journal</h2>""")
rep("const RB=document.getElementById('bReset');", """document.getElementById('tri').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.triF=b.dataset.f;triPanel();save()});
[['bLeg',skipLeg],['bCall',incomingCall],['bFall',simFall],['bOffW',wristOff],['bStorm',stormDrop]].forEach(([id,f])=>document.getElementById(id).addEventListener('click',()=>{ac();if(!powered)return;f();if(scrOn&&cur())refresh();save()}));
const RB=document.getElementById('bReset');""")
rep("S=DEF();A=null;stopMetro();TMR=null;closeOvl(true);", "S=DEF();regCustom();regFolders();A=null;undo=null;swReset();stopMetro();TMR=null;closeOvl(true);triPanel();")
rep("stack=[faceView];\nlog('Simulation prête');", "stack=[faceView];triPanel();\nlog('Simulation prête');")
rep("${esc(A.P.n)} en pause</div>", "${esc(actP().n)} en pause</div>")

rep("remplacent un service externe (téléphone, casque, Garmin Connect).</p>", "remplacent un service externe (téléphone, casque, Garmin Connect). Les noms français des sports ajoutés par mise à jour et les durées des exercices de respiration sont approximatifs.</p>")

# ---------- Code ajouté ----------
rep("/* ================= Boucle principale ================= */", js.rstrip() + "\nregCustom();regFolders();\n\n/* ================= Boucle principale ================= */")
p.write_text(h, encoding='utf-8'); print('fonctions FR265 ajoutées :', p)
