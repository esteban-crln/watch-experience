/* ================= Fonctions complémentaires FR265 (d'après le manuel officiel) =================
   Bloc ajouté par scripts/garmin_fonctions_fr265.py. */

/* ---- Activités personnalisées et ordre des listes ---- */
const prof=k=>PROF[k]||PROF.run;
function regCustom(){
 for(const k in PROF)if(PROF[k].custom)delete PROF[k];
 S.custom.forEach(c=>{PROF[c.key]={...PROF[c.base],n:c.name,custom:true,base:c.base};if(!S.acts[c.key])S.acts[c.key]=actDefaults(c.key)});
 PKEYS=Object.keys(PROF).filter(k=>!PROF[k].hidden);
}
function actKeys(){const o=S.order;return PKEYS.slice().sort((a,b)=>{const x=o.indexOf(a),y=o.indexOf(b);return (x<0?1e3+PKEYS.indexOf(a):x)-(y<0?1e3+PKEYS.indexOf(b):y)})}
const favKeys=()=>actKeys().filter(k=>S.acts[k].fav);
function uniqName(n){let x=n,i=2;while(Object.values(PROF).some(p=>p.n===x))x=n+'('+i+++')';return x}
function addCustom(base,name,mod){const key='c'+Date.now().toString(36);S.custom.push({key,base,name:uniqName(name)});const st=clone(S.acts[base]);st.fav=true;Object.assign(st,mod||{});S.acts[key]=st;regCustom();log('Activité créée : '+PROF[key].n);return key}
// réglage propre au type d'activité
function kindItem(key){const st=S.acts[key],k=PROF[key].kind;
 if(k==='jump')return {label:'Mode saut',icon:'jump',sub:st.jump,open:()=>listView({title:'Mode saut',items:()=>[{label:'Type',kind:'choice',icon:'sliders',options:['Libre','Durée','Répétitions'],get:()=>st.jump,set:x=>st.jump=x},{label:'Durée',kind:'num',icon:'clock',hide:st.jump!=='Durée',get:()=>st.jumpT,set:x=>st.jumpT=x,num:{min:30,max:3600,step:30,fmt:hms}},{label:'Répétitions',kind:'num',icon:'repeat',hide:st.jump!=='Répétitions',get:()=>st.jumpN,set:x=>st.jumpN=x,num:{min:20,max:5000,step:20}}]})};
 if(k==='climb'||k==='bloc')return {label:'Système de cotation',kind:'choice',icon:'mountain',options:climbSys(key),get:()=>st.grade,set:x=>st.grade=x};
 if(k==='med')return {label:'Alarmes de la fin',kind:'choice',icon:'bell',options:['Désactivé','2 minutes','5 minutes'],get:()=>st.endAl,set:x=>st.endAl=x};
 if(k==='breath')return {label:'Vibration à chaque phase',kind:'toggle',icon:'bell',get:()=>st.vibA,set:x=>st.vibA=x};
 return null}
function favOrderView(key){const move=d=>{const L=favKeys(),i=L.indexOf(key),j=i+d;if(i<0||j<0||j>=L.length)return;L.splice(i,1);L.splice(j,0,key);S.order=[...L,...actKeys().filter(k=>!L.includes(k))]};
 return {render(){const L=favKeys(),i=Math.max(0,L.indexOf(key));const r=rowsHTML(L.map(k=>({label:PROF[k].n,icon:PROF[k].i,ic:ACC[S.acts[k].accent],sub:k===key?'UP / DOWN pour déplacer':''})),i,{top:150});return title('Réorganiser',r.top)+r.html+`<div class="okb" data-a="ok">${ic('check',30)}</div>`},
  up(){move(-1)},down(){move(1)},start(){pop()},tap(a){if(a==='ok')pop()},swipe(d){if(d==='up')move(1);else if(d==='down')move(-1);else pop()}}}
// saisie de texte à la molette de caractères
const CHARS=['✓',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',' ','⌫'];
function textView(label,val,done){let s=String(val||''),i=0;const v={
 render(){const n=CHARS.length;let w='';for(let k=-3;k<=3;k++){const c=CHARS[(i+k+n)%n];w+=`<div class="ab" data-a="ch:${(i+k+n)%n}" style="left:${190+k*50}px;width:36px;top:218px;text-align:center;font-size:${k?28:46}px;line-height:54px;color:${k?'#8a8a8a':acc()}">${c===' '?'␣':c}</div>`}
  return hd(label)+`<div class="ctr" style="top:120px;font-size:32px;padding:0 60px;white-space:nowrap;overflow:hidden">${esc(s)||'…'}<span class="blink" style="color:${acc()}">|</span></div><div class="hl" style="left:70px;right:70px;top:176px"></div>${w}`+line('UP / DOWN : lettre · START : ajouter<br>✓ : terminer',300,'#999',18)},
 up(){i=(i-1+CHARS.length)%CHARS.length},down(){i=(i+1)%CHARS.length},
 start(){const c=CHARS[i];if(c==='✓'){if(!s.trim()){toast('Nom vide','info');return}pop();done(s.trim())}else if(c==='⌫')s=s.slice(0,-1);else if(s.length<16)s+=s&&s.slice(-1)!==' '?c.toLowerCase():c},
 tap(a){if(a.startsWith('ch:')){i=+a.slice(3);v.start()}},
 swipe(d){if(d==='up'||d==='left')v.down();else if(d==='down')v.up();else pop()}};return v}
const NAMES=['Course du midi','Sortie longue','Séance club','Compétition'];
function createActView(){return listView({title:'Ajouter',items:()=>[
 {label:'Multisport',icon:'tri',ic:'#ff8a00',sub:'Triathlon, duathlon, swimrun…',open:()=>multiTypeView()},
 {label:"Copier l'activité",icon:'layers',ic:'#2fa8ff',open:()=>listView({title:"Copier l'activité",items:()=>PKEYS.filter(k=>!PROF[k].multi).map(k=>({label:PROF[k].n,icon:PROF[k].i,ic:'#2fa8ff',act(){nameAct(k,PROF[k].n)}}))})},
 {label:'Autre',icon:'more',ic:'#9b9b9b',sub:'Nouvelle activité',open:()=>listView({title:"Type d'activité",items:()=>[['Course','run'],['Vélo','bike'],['Marche','walk'],['Gym','cardio'],['Autre','other']].map(([n,k])=>({label:n,icon:PROF[k].i,act(){nameAct(k,n)}}))})},
]})}
function nameAct(base,n){const make=x=>{const k=addCustom(base,x);popUntilList();push(actSettingsView(k));toast('Activité ajoutée aux favoris','star',1800)};
 push(listView({title:'Nom',items:()=>[{label:uniqName(n),icon:'check',ic:'#34c759',act(){make(n)}},...NAMES.map(x=>({label:x,icon:'list',act(){make(x)}})),{label:'Personnalisé',icon:'plus',act(){push(textView('Nom','',make))}}]}))}
function popUntilList(){while(stack.length>2)stack.pop();if(stack.length<2)push(actListView(),'none')}

/* ---- Multisport : triathlon, transitions, changement de sport ---- */
const TRIF={S:{l:'S',swim:750,bike:20000,run:5000},M:{l:'M',swim:1500,bike:40000,run:10000},L:{l:'Half',swim:1900,bike:90000,run:21097},XL:{l:'Ironman',swim:3800,bike:180000,run:42195}};
const planOf=k=>{const st=S.acts[k];return st.legs.flatMap((l,i)=>i&&st.trans?['trans',l]:[l])};
const lastLeg=()=>A.M.i>=A.M.plan.length-1&&!A.M.st.repeat;
function startMulti(k){const st=S.acts[k],plan=planOf(k);
 A=newSession(plan[0]);A.M={key:k,P:PROF[k],st,plan,i:0,segs:[]};updHR();push(preView());triPanel()}
const actP=()=>A.M?A.M.P:A.P;
const legIcons=()=>A.M.st.legs.slice(0,6).map(k=>ic(prof(k).i,24)).join('');
const mTot=(k,a=A)=>(a.M?a.M.segs.reduce((s,x)=>s+x[k],0):0)+a[k];
// Fin de segment dans la simulation : distances du format choisi dans le panneau latéral
function legTarget(){const k=A.key,F=TRIF[S.triF]||TRIF.XL,f=A.P.fam;if(k==='trans')return {t:A.M.i<2?150:90};if(f==='swim')return {d:F.swim};if(f==='bike')return {d:F.bike};if(f==='run'||f==='foot')return {d:F.run};return {t:1200}}
const autoOk=M=>M.plan.every(k=>k==='trans'||k==='ows'||['bike','run'].includes(prof(k).fam));
function newLeg(key){const o=A,n=newSession(key);Object.assign(n,{M:o.M,state:'run',gpsP:1,hrF:o.hrF,hrD:o.hrD,alt:o.alt,hdg:o.hdg,startAt:Date.now()});A=n;stopMetro();if(n.st.metro.on&&n.P.cad)startMetro();triPanel()}
let undo=null;
const undoOk=()=>undo&&Date.now()<undo.exp&&A&&A.state==='run';
function legBanner(prev,auto){signal('lap');if(FF)return;if(!scrOn)wake();
 showOvl(`<div class="alrt"><div style="color:${ACC[A.st.accent]}">${ic(A.P.i,84)}</div><div style="font-size:38px;font-style:italic">${esc(A.P.n)}</div><div style="font-size:21px;color:#aaa">${esc(prev.P.n)}</div><div class="c" style="font-size:46px">${hms(prev.t)}</div>${auto?'<div style="font-size:17px;color:#8a8a8a">Changement automatique</div>':''}</div>`,{ms:3000});undo={k:'leg',exp:Date.now()+9000}}
function nextLeg(auto){const M=A.M,prev=A;if(M.i>=M.plan.length-1){if(!M.st.repeat){doLap(false);return}if(M.st.trans)M.plan.push('trans');M.plan.push(...M.st.legs.flatMap((l,i)=>i&&M.st.trans?['trans',l]:[l]))}
 M.segs.push(prev);M.i++;newLeg(M.plan[M.i]);log((auto?'Changement auto : ':'Changement de sport : ')+A.P.n+' ('+prev.P.n+' '+hms(prev.t)+')');legBanner(prev,auto)}
function switchSport(key){const prev=A;if(!A.M)A.M={key:'multi',P:PROF.multi,st:S.acts.multi,plan:[A.key],i:0,segs:[],adhoc:true};const M=A.M;
 M.segs.push(prev);M.plan.splice(M.i+1,0,key);M.i++;newLeg(key);log('Changer de sport : '+A.P.n);popUntil(v=>v.isAct);legBanner(prev,false)}
function changeSportView(){return listView({title:'Changer de sport',items:()=>actKeys().filter(k=>!PROF[k].multi&&!PROF[k].tool&&k!==A.key).sort((a,b)=>S.acts[b].fav-S.acts[a].fav).map(k=>({label:PROF[k].n,icon:PROF[k].i,ic:ACC[S.acts[k].accent],act(){switchSport(k)}}))})}
function undoLap(){if(!undoOk())return;
 if(undo.k==='lap'){if(A.laps.length<2){undo=null;return}const L=A.laps.pop(),p=curLap(A);p.hrS+=L.hrS;p.n+=L.n;delete p.t;delete p.d;toast('Circuit annulé','undo');log('Circuit annulé')}
 else{const b=A,M=A.M;A=M.segs.pop();M.i--;if(M.adhoc)M.plan.splice(M.i+1,1);['t','dist','el','cal','mov'].forEach(k=>A[k]+=b[k]);if(A.P.kind==='pool')A.swim.base=A.dist;A.hrF=b.hrF;A.state='run';A.noAuto=true;if(M.adhoc&&!M.segs.length)A.M=null;closeOvl(true);toast('Changement annulé : '+A.P.n,'undo',2000);log('Changement de sport annulé');triPanel()}
 undo=null}
function multiStep(){const M=A.M;if(!M||M.adhoc||A.reach)return;const T=legTarget();if(T.d?A.dist<T.d:A.t<T.t)return;A.reach=true;
 if(lastLeg()){signal('done');log('Distance du dernier segment atteinte');if(!FF)toast('Distance atteinte. START pour arrêter','flag',3500)}
 else if(M.st.autoSport&&autoOk(M)&&!A.noAuto)nextLeg(true);
 else log('Fin du segment '+A.P.n+' : appuyez sur BACK pour changer')}
function buildMulti(){const M=A.M,all=[...M.segs,A],segs=all.map(x=>{A=x;return buildRec()});const sum=k=>segs.reduce((s,r)=>s+(r[k]||0),0);
 const hN=all.reduce((s,x)=>s+x.hrN,0),avgHr=hN?Math.round(all.reduce((s,x)=>s+x.hrS,0)/hN):null,te=k=>Math.min(5,Math.round(Math.sqrt(segs.reduce((s,r)=>s+r[k]*r[k],0))*10)/10);
 return {id:Math.random().toString(36).slice(2,9),key:M.P.base||M.key,name:M.P.n,date:all[0].startAt||Date.now(),t:sum('t'),dist:sum('dist'),avgHr,maxHr:Math.max(0,...segs.map(r=>r.maxHr||0))||null,cal:sum('cal'),asc:sum('asc'),desc:sum('desc'),
  teA:te('teA'),teAn:te('teAn'),ben:teBen(avgHr,te('teAn')),load:sum('load'),recH:Math.min(96,sum('recH')),zoneT:[0,1,2,3,4].map(i=>segs.reduce((s,r)=>s+r.zoneT[i],0)),laps:[],segs,alerts:sum('alerts'),pr:segs.flatMap(r=>r.pr)}}
// Réglages d'une activité multisport
function multiItems(key){const st=S.acts[key];return [
 {label:'Favori',kind:'toggle',icon:'star',get:()=>st.fav,set:x=>st.fav=x},
 ...st.legs.map((l,i)=>({label:(i+1)+'. '+prof(l).n,icon:prof(l).i,ic:'#2fa8ff',sub:'Réglages du segment',open:()=>listView({title:prof(l).n,items:()=>[
  {label:"Paramètres de l'activité",icon:'gear',open:()=>actSettingsView(l)},
  {label:'Remplacer',icon:'refresh',open:()=>legPick(k=>{st.legs[i]=k;popN(2)})},
  st.legs.length>2?{label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){st.legs.splice(i,1);pop()}}:null]})})),
 {label:'Ajouter une activité',icon:'plus',open:()=>legPick(k=>{st.legs.push(k);pop()})},
 {label:'Transitions',kind:'toggle',icon:'trans',get:()=>st.trans,set:x=>st.trans=x},
 {label:'Chang. sport auto.',kind:'toggle',icon:'refresh',get:()=>st.autoSport,set:x=>st.autoSport=x},
 {label:'Répéter',kind:'toggle',icon:'repeat',get:()=>st.repeat,set:x=>st.repeat=x},
 {label:'Touche Lap',kind:'choice',icon:'flag',options:[{v:'Changer de sport',label:'Changer de sport',sub:'Appui sur BACK'},{v:'Circuit',label:'Circuit',sub:'Maintenir BACK : sport suivant'}],get:()=>st.lapMode,set:x=>st.lapMode=x},
 {label:"Verrouiller l'appareil",kind:'toggle',icon:'lock',get:()=>st.lockDev,set:x=>st.lockDev=x},
 {label:'Auto-évaluation',kind:'choice',icon:'user',options:['Désactivé','Activités clés','Toujours'],get:()=>st.selfEval,set:x=>st.selfEval=x},
 {label:'Nuance de couleur',kind:'choice',icon:'palette',options:Object.keys(ACC).map(c=>({v:c,label:c,icon:'dot',ic:ACC[c]})),get:()=>st.accent,set:x=>st.accent=x},
 ...mgmtItems(key),
 {label:'Restaurer les réglages par défaut',icon:'refresh',ic:'#ff8a00',act(){push(confirmView('Restaurer les réglages ?',()=>{const l=st.legs;S.acts[key]=actDefaults(key);if(PROF[key].custom)S.acts[key].legs=l;popN(2);toast('Réglages restaurés','check')},PROF[key].n))}},
]}
function legPick(cb){return listView({title:'Activité',items:()=>['ows','pool','bike','mtb','bikein','run','trail','track','tread','walk','hike','row','xc','strength','cardio'].map(k=>({label:PROF[k].n,icon:PROF[k].i,ic:'#2fa8ff',act(){cb(k)}}))})}
function mgmtItems(key){return [
 S.acts[key].fav?{label:'Réorganiser',icon:'list',open:()=>favOrderView(key)}:null,
 PROF[key].custom?{label:'Renommer',icon:'sliders',act(){push(textView('Renommer',PROF[key].n,n=>{const c=S.custom.find(c=>c.key===key);c.name=n;regCustom();toast('Activité renommée','check')}))}}:null,
 PROF[key].custom?{label:"Supprimer l'activité",icon:'trash',ic:'#ff5a52',act(){if(A&&(A.key===key||(A.M&&A.M.key===key))){toast('Activité en cours','info');return}push(confirmView("Supprimer l'activité ?",()=>{S.custom=S.custom.filter(c=>c.key!==key);delete S.acts[key];regCustom();popN(2)}))}}:null].filter(Boolean)}
const MTYPES=[['Triathlon',['ows','bike','run']],['Duathlon',['run','bike','run']],['Swimrun',['run','ows'],{repeat:true}],['Enchaînement vélo-course',['bike','run']]];
function multiTypeView(){const go=(n,legs,o)=>push(multiBuildView(n,legs.slice(),o));return listView({title:'Multisport',items:()=>[...MTYPES.map(([n,l,o])=>({label:n,sub:l.map(k=>PROF[k].n).join(' › '),icon:'tri',ic:'#ff8a00',act(){go(n,l,o)}})),{label:'Personnalisé',icon:'plus',act(){push(textView('Nom','',n=>go(n,[],{})))}}]})}
function multiBuildView(n,legs,o={}){const cfg={trans:true,autoSport:true,repeat:false,...o};return listView({title:n,items:()=>[
 ...legs.map((k,i)=>({label:(i+1)+'. '+PROF[k].n,icon:PROF[k].i,ic:'#2fa8ff',sub:'Toucher pour retirer',act(){legs.splice(i,1)}})),
 {label:'Ajouter une activité',icon:'plus',open:()=>legPick(k=>{legs.push(k);pop()})},
 {label:'Transitions',kind:'toggle',icon:'trans',get:()=>cfg.trans,set:x=>cfg.trans=x},
 {label:'Répéter',kind:'toggle',icon:'repeat',get:()=>cfg.repeat,set:x=>cfg.repeat=x},
 {label:'Terminé',icon:'check',ic:'#34c759',act(){if(legs.length<2){toast('Sélectionnez deux activités ou plus','info',2200);return}const k=addCustom('tri',n,{legs:legs.slice(),...cfg});popUntilList();startPre(k);toast('Ajoutée aux favoris','star')}}]})}

/* ---- Choix proposés avant certaines activités ---- */
const BREATH=[['Cohérence',[['Inspirez',5],['Expirez',5]],30],['Détente et concentration',[['Inspirez',4],['Retenez',4],['Expirez',4],['Retenez',4]],20],['Détente et concentration (court)',[['Inspirez',4],['Retenez',4],['Expirez',4],['Retenez',4]],8],['Tranquillité',[['Inspirez',4],['Retenez',7],['Expirez',8]],16]];
const HI=()=>S.hiit||(S.hiit={work:40,rest:20,moves:4,rounds:3,amrap:900,emom:10});
const hs=(n,v,int)=>({n,type:'time',v,int});
function hiitWk(t){const h=HI();if(t==='AMRAP')return {n:'AMRAP',amrap:true,rounds:0,steps:[hs('AMRAP',h.amrap,8)]};
 if(t==='EMOM')return {n:'EMOM',steps:Array.from({length:h.emom},(_,i)=>hs('Minute '+(i+1),60,6))};
 if(t==='Tabata')return {n:'Tabata',steps:Array.from({length:8},()=>[hs('Exercice',20,20),hs('Repos',10,-18)]).flat()};
 return {n:'HIIT personnalisé',steps:Array.from({length:h.rounds*h.moves},(_,i)=>[hs('Exercice '+(i%h.moves+1),h.work,16),hs('Repos',h.rest,-18)]).flat()}}
const CLIMB={YDS:['5.6','5.7','5.8','5.9','5.10a','5.10c','5.11a','5.11c','5.12a'],Française:['4','5a','5b','5c','6a','6a+','6b','6c','7a'],UIAA:['IV','V','V+','VI','VI+','VII','VII+','VIII'],'Échelle V':['VB','V0','V1','V2','V3','V4','V5','V6','V7'],Fontainebleau:['3','4','5','5+','6A','6B','6C','7A','7B']};
const climbSys=k=>prof(k).kind==='bloc'?['Échelle V','Fontainebleau']:['Française','YDS','UIAA'];
function gradeView(k,cb){return listView({title:'Niveau de difficulté',sel:3,items:()=>(CLIMB[S.acts[k].grade]||CLIMB.Française).map(g=>({label:g,icon:'mountain',ic:'#ff8a00',act(){cb(g)}}))})}
function preChoice(k,go){const kd=prof(k).kind,st=S.acts[k];
 if(kd==='hiit')return listView({title:'HIIT',items:()=>[{label:'Libre',icon:'flame',ic:'#ff8a00',act(){go()}},
  {label:'Minuteurs HIIT',icon:'timer',ic:'#ff8a00',open:()=>listView({title:'Minuteurs HIIT',items:()=>{const h=HI();return [
   {label:'AMRAP',sub:hms(h.amrap)+' · un maximum de tours',icon:'timer',open:()=>listView({title:'AMRAP',items:()=>[{label:'Démarrer',icon:'play',ic:'#34c759',act(){go({wk:hiitWk('AMRAP')})}},{label:'Durée',kind:'num',icon:'clock',get:()=>h.amrap,set:x=>h.amrap=x,num:{min:60,max:3600,step:60,fmt:hms}}]})},
   {label:'EMOM',sub:h.emom+' minutes',icon:'timer',open:()=>listView({title:'EMOM',items:()=>[{label:'Démarrer',icon:'play',ic:'#34c759',act(){go({wk:hiitWk('EMOM')})}},{label:'Nombre de minutes',kind:'num',icon:'clock',get:()=>h.emom,set:x=>h.emom=x,num:{min:2,max:60,step:1}}]})},
   {label:'Tabata',sub:'8 × 20 s / 10 s',icon:'timer',act(){go({wk:hiitWk('Tabata')})}},
   {label:'Personnalisé',sub:`${h.rounds} × ${h.moves} × ${h.work} s / ${h.rest} s`,icon:'sliders',open:()=>listView({title:'Personnalisé',items:()=>[{label:'Démarrer',icon:'play',ic:'#34c759',act(){go({wk:hiitWk('P')})}},
    {label:"Durée de l'exercice",kind:'num',icon:'flame',get:()=>h.work,set:x=>h.work=x,num:{min:5,max:300,step:5,unit:'s'}},{label:'Temps de repos',kind:'num',icon:'pause',get:()=>h.rest,set:x=>h.rest=x,num:{min:5,max:300,step:5,unit:'s'}},{label:'Mouvements',kind:'num',icon:'dumbbell',get:()=>h.moves,set:x=>h.moves=x,num:{min:1,max:12,step:1}},{label:'Répétitions',kind:'num',icon:'repeat',get:()=>h.rounds,set:x=>h.rounds=x,num:{min:1,max:20,step:1}}]})}]}})}]});
 if(kd==='breath')return listView({title:prof(k).n,items:()=>BREATH.map(b=>({label:b[0],icon:'breath',ic:'#5ac8fa',sub:b[1].map(p=>p[1]).join('-')+' s · '+hms(b[2]*b[1].reduce((s,p)=>s+p[1],0)),act(){go({br:{n:b[0],ph:b[1],rounds:b[2],i:0,r:0,t:0}})}}))});
 if(kd==='med')return listView({title:'Méditation',items:()=>[{label:'Libre',icon:'mat',ic:'#a970ff',act(){go()}},
  {label:'Séance',icon:'headphones',ic:'#a970ff',sub:'Son avec casque Bluetooth',open:()=>listView({title:'Séance',items:()=>[['Respiration consciente',300],['Balayage corporel',600],['Avant la course',480]].map(([n,d])=>({label:n,sub:hms(d)+' · fictif',icon:'mat',act(){go({med:{n,d}})}}))})},
  {label:'Personnalisé',icon:'sliders',ic:'#a970ff',act(){push(numView({label:'Durée',kind:'num',get:()=>600,set:x=>{S.medD=x},after:()=>setTimeout(()=>go({med:{n:'Personnalisé',d:S.medD}}),0),num:{min:60,max:5400,step:60,fmt:hms}}))}}]});
 if(kd==='bloc'||kd==='climb')return gradeView(k,g=>go({climb:{g,on:true,n:1,t:0,rest:0,log:[]}}));
 if(kd==='pool'&&st.pool==='Demander')return listView({title:'Taille de la piscine',items:()=>['25 m','33,3 m','50 m','25 yd'].map(p=>({label:p,icon:'swim',ic:'#2fa8ff',act(){go({poolSz:p})}}))});
 return null}

/* ---- Pas à pas de simulation des nouvelles fonctions ---- */
let FF=false;
function trackStep(){ // tracé GPS et profil d'altitude
 const a=A;if(!a.P.gps||a.P.fam==='gym')return;const w=1.4*Math.sin(a.el/57)+1.1*Math.sin(a.el/23+1);a.hdg=(a.hdg+w*(a.spd>.3?1:0)+360)%360;const r=a.hdg*Math.PI/180;a.x+=a.spd*Math.sin(r);a.y-=a.spd*Math.cos(r);
 if(a.t%a.trkN===0){a.trk.push([Math.round(a.x),Math.round(a.y),Math.round(a.alt*10)/10]);if(a.trk.length>240){a.trk=a.trk.filter((_,i)=>i%2===0);a.trkN*=2}}}
function extraStep(){const a=A,P=a.P;
 if(P.fam==='run'&&a.cad){a.stride=a.spd*60/a.cad;a.vo=9.1-(a.spd-3)*.5+.25*Math.sin(a.el/31);a.vr=a.vo/a.stride;a.gct=252-(a.spd-3.1)*38+4*Math.sin(a.el/19);a.gcb=50.6+.4*Math.sin(a.el/43);a.dyN++;a.dyS=[a.dyS[0]+a.stride,a.dyS[1]+a.vo,a.dyS[2]+a.gct]}
 if(P.fam==='swim'&&a.spd>.2){a.swim.str+=.46+.03*Math.sin(a.el/20)}
 if(P.fam==='row')a.strk=P.spm+2*Math.sin(a.el/25);if(P.fam==='row')a.strkN+=a.strk/60;
 if(a.climb){a.climb.on?a.climb.t++:a.climb.rest++}
 if(a.br)brStep();
 if(a.med){const l=a.med.d-a.t;if(l===120&&a.st.endAl==='2 minutes'||l===300&&a.st.endAl==='5 minutes')toast('Fin dans '+a.st.endAl,'mat',2500);if(l===0){actAlert({t:'Séance terminée',i:'mat',c:'#a970ff'});log('Méditation terminée')}}
 if(P.kind==='jump'){a.gym.jumps+=2;if(a.st.jump==='Durée'&&a.t===a.st.jumpT||a.st.jump==='Répétitions'&&a.gym.jumps>=a.st.jumpN&&!a.jumpD){a.jumpD=true;actAlert({t:'Objectif atteint',v:String(a.gym.jumps),u:'sauts',i:'jump',c:'#34c759'})}}
 if(a.goal)goalStep();if(a.pp)ppStep();
 if(S.sys.perfC&&(P.fam==='run'||P.fam==='bike')&&a.t===480&&!FF){toast('Condition de performances '+(S.d.perf>0?'+':'')+S.d.perf,'gauge',3000);log('Condition de performances : +'+S.d.perf)}
 if(a.nav&&!a.nav.done)navAlerts();
 multiStep()}
function brStep(){const b=A.br;if(b.done)return;b.t++;if(b.t>=b.ph[b.i][1]){b.t=0;b.i++;if(b.i>=b.ph.length){b.i=0;b.r++;if(b.r>=b.rounds){b.done=true;S.d.stress=Math.max(8,S.d.stress-9);actAlert({t:'Exercice terminé',v:String(S.d.stress),u:'niveau de stress',i:'breath',c:'#5ac8fa'});return}}if(A.st.vibA!==false)signal('ok')}}
function brHTML(){const b=A.br;if(b.done)return hd(b.n)+line('Exercice terminé',150,'#5ac8fa',26)+line('Respiration : 6 rpm',196,'#ddd',22)+line('Stress : '+S.d.stress,230,'#ddd',22)+line('START pour arrêter',290,'#888',18);
 const p=b.ph[b.i],f=clamp((b.t+Math.min(1,(Date.now()-(A.tk||0))/1000))/p[1],0,1),k=p[0]==='Inspirez'?f:p[0]==='Expirez'?1-f:(b.ph[(b.i-1+b.ph.length)%b.ph.length][0]==='Inspirez'?1:0),r=58+k*92;
 return svg(`<circle cx="208" cy="208" r="150" fill="none" stroke="#1d2b33" stroke-width="3"/><circle cx="208" cy="208" r="${r.toFixed(1)}" fill="#2aa7d8" opacity=".55"/>`)+hd(b.n)+line(p[0],176,'#fff',34)+line(String(p[1]-b.t),220,'#fff',30)+line(`Cycle ${b.r+1}/${b.rounds}`,366,'#888',17)}
function medHTML(){const m=A.med,l=Math.max(0,m.d-A.t);return ringGauge(1-l/m.d,'#a970ff',192,10)+line(esc(m.n),96,'#c9a7ff',22)+bigv(hms(l),146,92)+line('FC '+(A.hrD??'--')+' · Respiration '+Math.round(12-Math.min(4,A.t/200)),266,'#bbb',21)}
/* escalade */
function climbKey(){const c=A.climb;if(c.on){signal('lap');push(listView({title:'Voie '+c.n+' · '+c.g,items:()=>[['Terminé','check','#34c759'],['Essayé','refresh','#ff8a00'],['Ignorer','x','#ff5a52']].map(([l,i,col])=>({label:l,icon:i,ic:col,act(){if(l!=='Ignorer'){c.log.push({g:c.g,t:c.t,r:l,hr:A.hrD});log(`Voie ${c.n} (${c.g}) : ${l.toLowerCase()} en ${hms(c.t)}`);c.n++}c.on=false;c.rest=0;c.t=0;pop()}}))}))}
 else push(gradeView(A.key,g=>{c.g=g;c.on=true;c.t=0;signal('start');pop()}))}
function climbHTML(){const c=A.climb;return c.on?line('Voie '+c.n,52,'#ff8a00',24)+bigv(esc(c.g),88,72)+bigv(hms(c.t),178,92)+line('FC '+(A.hrD??'--')+' · Total '+hms(A.t),292,'#bbb',21)+line('BACK : terminer la voie',340,'#888',17):line('Repos',62,'#2fa8ff',26)+bigv(hms(c.rest),112,100)+line(c.log.filter(x=>x.r==='Terminé').length+' réussie(s) sur '+c.log.length,238,'#ddd',22)+line('FC '+(A.hrD??'--'),270,'#bbb',21)+line('BACK : voie suivante',340,'#888',17)}
/* musculation : modifier la dernière série */
function editSetView(){const L=A.gym.log,s=L[L.length-1];return listView({title:'Série '+L.length,items:()=>[{label:'Répétitions',kind:'num',icon:'repeat',get:()=>s.r,set:x=>{A.gym.repsTot+=x-s.r;s.r=x},num:{min:0,max:200,step:1}},{label:'Poids',kind:'num',icon:'dumbbell',get:()=>s.kg,set:x=>{s.kg=x;A.gym.kg=x},num:{min:0,max:400,step:2.5,fmt:x=>U.w(x)}},{label:'Terminé',icon:'check',ic:'#34c759',act(){popUntil(v=>v.isAct)}}]})}
/* natation : exercices et test CSS */
function drillHTML(){const d=A.swim.drill;return hd("Journal d'entraînement")+bigv(hms(d?A.t-d.t0:0),120,96,d?'#fff':'#666')+line(d?'BACK : terminer':'BACK : démarrer un exercice',236,'#bbb',21)+line('Exercices : '+A.swim.drills.length,276,'#888',19)}
function drillKey(){const w=A.swim,pl=poolLen();if(!w.drill){w.drill={t0:A.t};signal('start');return}const t=A.t-w.drill.t0;w.drill=null;signal('lap');
 push(numView({label:"Distance de l'exercice",kind:'num',get:()=>pl*2,set:x=>{w.drills.push({t,d:x});A.dist+=x;w.base+=x;log('Exercice : '+Math.round(x)+' m en '+hms(t))},num:{min:pl,max:pl*20,step:pl,fmt:x=>Math.round(x)+' m'}}))}
const poolLen=()=>A.st.pool==='Personnalisé'&&!A.poolSz?A.st.poolC:({'25 m':25,'33,3 m':33.33,'50 m':50,'25 yd':22.86}[A.poolSz||A.st.pool]||25);
const p100=s=>isFinite(s)&&s>10&&s<900?Math.floor(Math.round(s)/60)+':'+pad(Math.round(s)%60):'--:--';
const CSSWK={n:'Test de vitesse de nage critique',css:true,steps:[{n:'Échauffement',type:'dist',v:200,int:-10},{n:'Repos',type:'time',v:60,int:-28,rest:true},{n:'400 m rapide',type:'dist',v:400,int:20},{n:'Repos',type:'time',v:300,int:-28,rest:true},{n:'200 m rapide',type:'dist',v:200,int:25}]};
/* objectif, course contre une activité, PacePro */
function setGoal(g){A.goal=g;A.page=0;log('Objectif : '+g.n);popUntil(v=>v.isPre||v.isAct);toast(g.n,'target')}
function goalView(){const f=A.P.fam,D=f==='bike'?[20000,40000,90000,180000]:f==='swim'?[400,750,1500,3800]:[5000,10000,21097,42195],dn=d=>U.d(d,d%1000?2:0)+' '+U.du();
 const pick=cb=>listView({title:'Distance',items:()=>[...D.map(d=>({label:dn(d),icon:'flag',act(){cb(d)}})),{label:'Personnalisé',icon:'plus',act(){push(numView({label:'Distance',kind:'num',get:()=>S.gD||8000,set:x=>{S.gD=x},after:()=>setTimeout(()=>cb(S.gD),0),num:{min:200,max:200000,step:f==='swim'?100:500,fmt:x=>dn(x)}}))}}]});
 const v0=f==='bike'?27:f==='swim'?2:11;
 return listView({title:'Fixer un objectif',items:()=>[{label:'Distance uniquement',icon:'flag',open:()=>pick(d=>setGoal({n:dn(d),d}))},
 {label:'Distance et temps',icon:'clock',open:()=>pick(d=>push(numView({label:'Temps',kind:'num',get:()=>Math.round(d/v0*3.6/60)*60,set:x=>{S.gT=x},after:()=>setTimeout(()=>setGoal({n:dn(d)+' en '+hms(S.gT),d,t:S.gT}),0),num:{min:60,max:86400,step:60,fmt:hms}})))},
 f==='bike'?{label:'Distance et vitesse',icon:'gauge',open:()=>pick(d=>push(numView({label:'Vitesse',kind:'num',get:()=>27,set:x=>{S.gT=d/(x/3.6)},after:()=>setTimeout(()=>setGoal({n:dn(d)+' à '+fr(Math.round(d/S.gT*36)/10)+' km/h',d,t:S.gT}),0),num:{min:8,max:60,step:1,unit:'km/h'}})))}
 :{label:'Distance et allure',icon:'run',open:()=>pick(d=>push(numView({label:'Allure',kind:'num',get:()=>f==='swim'?125:320,set:x=>{S.gT=f==='swim'?d/100*x:d/1000*x},after:()=>setTimeout(()=>setGoal({n:dn(d)+' en '+hms(S.gT),d,t:S.gT}),0),num:f==='swim'?{min:60,max:300,step:1,fmt:x=>p100(x)+' /100 m'}:paceNum()})))}]})}
function raceActView(){return listView({title:"À partir de l'historique",empty:'Aucune activité compatible',items:()=>S.d.hist.filter(r=>r.dist>200&&prof(r.key).fam===A.P.fam).map(r=>({label:ago(r.date),sub:recLine(r),icon:prof(r.key).i,ic:'#2fa8ff',act(){setGoal({n:'Activité : '+ago(r.date),d:r.dist,t:r.t,race:true})}}))})}
function goalStep(){const g=A.goal;if(!g.done&&A.dist>=g.d){g.done=true;g.ft=A.t;actAlert({t:'Objectif atteint',v:hms(A.t),i:'target',c:'#34c759'})}}
function goalHTML(){const g=A.goal,left=Math.max(0,g.d-A.dist),v=A.dist>30?A.dist/A.t:g.t?g.d/g.t:A.P.speed||3,est=g.done?g.ft:A.t+left/v;let h=ringGauge(A.dist/g.d,ACC[A.st.accent],196,10)+line(g.race?'Virtual Partner':"Objectif d'entraînement",48,'#bbb',18);
 if(g.t){const s=Math.round(A.dist/(g.d/g.t)-A.t),ok=s>=0;h+=line(ok?'En avance':'En retard',84,ok?'#34c759':'#ff8a00',21)+bigv((ok?'+':'−')+hms(Math.abs(s)),112,72,ok?'#34c759':'#ff8a00')}else h+=bigv(U.d(left),100,84);
 return h+kv([['Distance restante',U.d(left)+' '+U.du()],['Temps final estimé',hms(est)]],206,54)+(g.t?line('Cible '+hms(g.t),326,'#888',17):'')}
function mkPP(n,d,pace,asc){const L=[];let x=0,i=0;while(x<d-1){const l=Math.min(1000,d-x);L.push({d:l,p:Math.round(pace*(1+(asc?.035*Math.sin(i*1.9):0)))});x+=l;i++}const tot=L.reduce((s,k)=>s+k.p*k.d/1000,0);L.forEach(k=>k.p=Math.round(k.p*pace*d/1000/tot));return {n,d,s:L,i:0,t0:0,d0:0}}
const ppT=p=>p.s.reduce((a,k)=>a+k.p*k.d/1000,0);
function ppPreview(p,nav){return listView({title:p.n,items:()=>[{label:'Utiliser le plan',icon:'play',ic:'#34c759',act(){A.pp={...clone(p),t0:A.t,d0:A.dist,st:A.t,sd:A.dist};if(nav)A.nav=nav;A.page=0;log('PacePro : '+p.n);popUntil(v=>v.isPre||v.isAct);toast('PacePro : '+hms(ppT(p)),'partner')}},{label:'Temps cible',sub:hms(ppT(p)),icon:'clock'},...p.s.map((k,i)=>({label:'Intervalle '+(i+1),sub:U.d(k.d)+' '+U.du()+' · '+U.pace(k.p)+' '+U.pu(),icon:'flag',ic:'#777'}))]})}
function ppStep(){const p=A.pp;if(p.done||A.dist-p.d0<p.s[p.i].d)return;p.d0+=p.s[p.i].d;p.t0=A.t;p.i++;if(p.i>=p.s.length){p.done=true;p.i=p.s.length-1;actAlert({t:'PacePro terminé',v:hms(A.t-p.st),i:'flag',c:'#34c759'});return}if(!FF){signal('lap');toast('Intervalle '+(p.i+1)+' : '+U.pace(p.s[p.i].p)+' '+U.pu(),'partner',2200)}}
function ppHTML(){const p=A.pp,k=p.s[p.i],d=A.dist-p.d0,t=A.t-p.t0,cur=d>15?t/(d/1000):A.paceS;let tgt=0,x=A.dist-p.sd;for(const q of p.s){if(x<=0)break;tgt+=q.p*Math.min(x,q.d)/1000;x-=q.d}const s=Math.round(tgt-(A.t-p.st)),ok=s>=0;
 return ringGauge(d/k.d,'#a970ff',196,10)+line('PacePro · '+(p.i+1)+'/'+p.s.length,46,'#bbb',18)+line('Allure cible',76,'#999',17)+bigv(U.pace(k.p),98,60)+line('Allure intervalle',166,'#999',17)+bigv(U.pace(cur),188,60,cur&&cur<=k.p+4?'#34c759':'#ff8a00')+line('Reste '+U.d(Math.max(0,k.d-d))+' '+U.du(),262,'#ddd',22)+bigv((ok?'+':'−')+hms(Math.abs(s)),298,46,ok?'#34c759':'#ff8a00')+line(ok?'en avance':'en retard',350,'#888',16)}
function ppCreate(c,nav){return listView({title:'PacePro',items:()=>[{label:'Créer nouveau',icon:'plus',open:()=>listView({title:'Créer nouveau',items:()=>[
 {label:"Objectif d'allure",icon:'run',act(){push(numView({label:"Objectif d'allure",kind:'num',get:()=>315,set:x=>{S.ppP=x},after:()=>setTimeout(()=>push(ppPreview(mkPP(c.n,c.len,S.ppP,c.d),nav)),0),num:paceNum()}))}},
 {label:'Objectif de temps',icon:'clock',act(){push(numView({label:'Objectif de temps',kind:'num',get:()=>Math.round(c.len/1000*315/30)*30,set:x=>{S.ppP=x/(c.len/1000)},after:()=>setTimeout(()=>push(ppPreview(mkPP(c.n,c.len,S.ppP,c.d),nav)),0),num:{min:600,max:28800,step:30,fmt:hms}}))}}]})}]})}

/* ---- Écrans de données prédéfinis ---- */
const DYC=(v,b,inv)=>{let k=0;b.forEach(x=>{if(inv?v<=x:v>=x)k++});return ['#ff3b30','#ff8a00','#34c759','#2fa8ff','#a970ff'][k]};
const DYM={gct:['Tps de contact','ms',a=>a.gct,[308,277,248,218],true,200,330,0],cad:['Cadence','ppm',a=>a.cad,[153,164,174,183],false,140,200,0],vo:['Oscillation vert.','cm',a=>a.vo,[11.5,9.7,8.1,6.4],true,5,13,1],vr:['Rapport vertical','%',a=>a.vr,[10.1,8.6,7.4,6.1],true,5,12,1]};
const f1=(x,d=1)=>x?fr(x.toFixed(d)):'--';
function dynHTML(sc){const m=DYM[sc.m||'gct'],v=m[2](A);let s='',p=m[4]?m[6]:m[5];const edge=m[4]?[...m[3],m[5]]:[...m[3],m[6]],C=['#ff3b30','#ff8a00','#34c759','#2fa8ff','#a970ff'],an=x=>150+240*(m[4]?(m[6]-x)/(m[6]-m[5]):(x-m[5])/(m[6]-m[5]));
 edge.forEach((e,i)=>{s+=arc(208,208,192,an(p)+1,an(e)-1,C[i],16,'butt');p=e});if(v){const [x,y]=pt(208,208,192,an(clamp(v,m[5],m[6])));s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="#000" stroke="#fff" stroke-width="4"/>`}
 const o=[['Foulée',f1(A.stride,2)+' m'],['Osc. vert.',f1(A.vo)+' cm'],['Rapport vert.',f1(A.vr)+' %'],S.sens.some(x=>x.t==='hr'&&x.on)?['Équilibre TCS',f1(A.gcb)+' % G']:['Cadence',A.cad?Math.round(A.cad)+'':'--']];
 return svg(s)+line(m[0],72,'#aaa',19)+bigv(v?fr(v.toFixed(m[7])):'--',98,78,v?DYC(v,m[3],m[4]):'#fff')+line(m[1],176,'#999',17)+`<div class="ab" style="left:78px;right:78px;top:212px;display:grid;grid-template-columns:1fr 1fr;gap:10px 6px;text-align:center">${o.map(x=>`<div><div class="c" style="font-size:28px;line-height:1.1">${x[1]}</div><div style="font-size:15px;color:#999">${x[0]}</div></div>`).join('')}</div>`}
function trkSVG(T,o={}){if(!T||T.length<2)return '';const n=T.length,c=o.cur||T[n-1];let xs=T.map(p=>p[0]),ys=T.map(p=>p[1]);const cx=o.z?c[0]:(Math.min(...xs)+Math.max(...xs))/2,cy=o.z?c[1]:(Math.min(...ys)+Math.max(...ys))/2,sp=o.z?600/o.z:Math.max(80,Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),k=(o.w||230)/sp,rot=o.up?-o.hdg:0;const f=p=>[(208+(p[0]-cx)*k).toFixed(1),((o.cy||196)+(p[1]-cy)*k).toFixed(1)];const a=f(T[0]),b=f(c);
 return `<g transform="rotate(${rot} 208 ${o.cy||196})"><polyline points="${T.map(p=>f(p).join(',')).join(' ')}" fill="none" stroke="${o.c||'#2fa8ff'}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="8" fill="#34c759"/><circle cx="${b[0]}" cy="${b[1]}" r="10" fill="#fff" stroke="#000" stroke-width="3"/>${o.hdg!=null?`<path transform="translate(${b[0]} ${b[1]}) rotate(${o.hdg})" d="M0 -26 9 -10 -9 -10z" fill="#fff"/>`:''}</g>`}
function mapHTML(){const m=S.map,T=[...A.trk,[A.x,A.y,A.alt]],pos=m.pos&&S.pos.length?`<text x="208" y="96" fill="#ffb020" font-size="17" text-anchor="middle" font-family="Roboto">${S.pos.length} position(s) enregistrée(s)</text>`:'';let g='';for(let i=1;i<8;i++)g+=`<path d="M${i*52} 0V416M0 ${i*52}H416" stroke="#15181c" stroke-width="2"/>`;
 return svg(g+(A.gpsMode==='Désactivé'?'':trkSVG(T,{hdg:A.hdg,up:m.or==='Tracé en haut',z:m.auto?0:m.z,c:ACC[A.st.accent]}))+pos)+line(m.or==='Tracé en haut'?'Tracé en haut':'N ▲',34,'#bbb',17)+(A.gpsMode==='Désactivé'?line('GPS désactivé',190,'#ff8a00',22):`<div class="ctr c" style="top:326px;font-size:32px">${U.d(A.dist)} <span style="font-size:18px;color:#999">${U.du()}</span></div>`)}
function zoomView(){let mode=0;const m=S.map;m.auto=false;const v={live:true,render(){return mapHTML()+`<div class="ab" style="left:128px;width:160px;top:60px;text-align:center;font-size:17px;color:${acc()}">Zoom ×${fr(m.z)}</div>`+`<div class="arr" data-a="in" style="top:64px;left:60px">${ic('plus',30)}</div><div class="arr" data-a="out" style="top:290px;left:60px">${ic('minus',30)}</div>`},up(){m.z=Math.min(8,m.z*2)},down(){m.z=Math.max(.125,m.z/2)},tap(a){a==='in'?v.up():a==='out'?v.down():0},swipe(d){d==='up'?v.up():d==='down'?v.down():pop()},start(){m.auto=!m.auto;toast(m.auto?'Zoom auto':'Zoom manuel','search')}};return v}
const CARD=['N','NE','E','SE','S','SO','O','NO'];
const hdgNow=()=>A&&A.state!=='pre'&&A.state!=='later'?A.hdg:(212+6*Math.sin(Date.now()/9e3)+360)%360;
const hdgTxt=h=>S.cmp.disp==='Lettres'?CARD[Math.round(h/45)%8]:S.cmp.disp==='Milliradians'?Math.round(h*17.453)+' mrad':Math.round(h)%360+'°';
function compHTML(h=hdgNow(),tgt){let s='';for(let i=0;i<72;i++){const a=i*5-h-90,b=i%6===0,[x0,y0]=pt(208,208,b?164:176,a),[x1,y1]=pt(208,208,190,a);s+=`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${b?'#fff':'#555'}" stroke-width="${b?4:2}"/>`}
 CARD.forEach((c,i)=>{if(i%2)return;const [x,y]=pt(208,208,138,i*45-h-90);s+=`<text x="${x.toFixed(1)}" y="${(y+10).toFixed(1)}" fill="${c==='N'?'#ff3b30':'#fff'}" font-size="30" text-anchor="middle" font-family="Roboto">${c}</text>`});
 if(tgt!=null){const [x,y]=pt(208,208,182,tgt-h-90);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#a970ff"/>`}
 return svg(s+`<path d="M208 6 220 30H196z" fill="#2fa8ff"/>`)+bigv(hdgTxt(h),170,58)+line(S.cmp.disp==='Lettres'?Math.round(h)%360+'°':CARD[Math.round(h/45)%8],232,'#999',20)}
function areaSVG(V,c,o={}){const mn=Math.min(...V)-(o.p||2),mx=Math.max(...V)+(o.p||2),w=290,h=130,P=V.map((v,i)=>`${(63+i/(V.length-1||1)*w).toFixed(1)},${(270-(v-mn)/(mx-mn||1)*h).toFixed(1)}`);return svg(`<polygon points="63,276 ${P.join(' ')} 353,276" fill="${c}" opacity=".35"/><polyline points="${P.join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>`)}
function elevHTML(T,asc,desc,alt){const V=T.map(p=>p[2]);if(V.length<2)return hd("Profil d'altitude")+line('Données en cours…',190,'#999',21);return hd("Profil d'altitude")+areaSVG(V,'#34c759')+bigv(U.alt(alt)+' '+U.au(),76,42)+line(`↑ ${U.alt(asc)} ${U.au()}   ↓ ${U.alt(desc)} ${U.au()}`,292,'#ddd',21)+line(`Min. ${U.alt(Math.min(...V))} · max. ${U.alt(Math.max(...V))} ${U.au()}`,324,'#888',17)}
function pwgHTML(){const z=pzones(),mn=z[0]*.6,mx=z[4]*1.2,e=[mn,...z.slice(1),mx],w=A.pwr;let s='';for(let k=0;k<5;k++)s+=arc(208,208,190,135+(e[k]-mn)/(mx-mn)*270+1.5,135+(e[k+1]-mn)/(mx-mn)*270-1.5,ZC[k],18,'butt');if(w){const [x,y]=pt(208,208,190,135+clamp((w-mn)/(mx-mn),0,1)*270);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="#000" stroke="#fff" stroke-width="4"/>`}return svg(s)+line('Puissance',96,'#aaa',19)+bigv(w?Math.round(w):'--',136,112)+line('W',246,'#999',20)+line(w?'Zone '+Math.max(1,pwrZone(w)):'',276,'#ddd',24)}
const SCX={
 dyn:{n:'Dynamiques de course',i:'run',s:sc=>'Mesure principale : '+DYM[sc.m||'gct'][0],ok:f=>f==='run',h:dynHTML},
 pwg:{n:'Jauge de puissance',i:'bolt',s:()=>'Zones de puissance',ok:f=>f==='run',h:pwgHTML},
 map:{n:'Carte',i:'map',s:()=>'Tracé GPS',ok:(f,P)=>P.gps,h:mapHTML},
 comp:{n:'Compas',i:'compass',s:()=>'Cap',ok:(f,P)=>P.gps,h:()=>compHTML(A.hdg,A.nav?A.nav.brg:null)},
 elev:{n:"Profil d'altitude",i:'mountain',s:()=>'Altitude',ok:(f,P)=>P.gps&&f!=='swim',h:()=>elevHTML([...A.trk,[0,0,A.alt]],A.asc,A.desc,A.alt)},
};
/* champs de données ajoutés */
['dist','lapDist','speed','avgSpeed','maxSpeed'].forEach(k=>FD[k].f.push('sport','row','trans'));
CATI['Dynamiques de course']='run';CATI['Aviron']='boat';CATI['Compas']='compass';CATI['Température']='sun';
const lastL=a=>a.laps.length>1?a.laps[a.laps.length-2]:null;
const RUNF=['run'],MOVE=['run','foot','bike','sport','row'];
Object.assign(FD,{
 multiT:{l:'Temps multisport',c:'Minuteur',v:a=>hms(mTot('t',a)),ex:'1:42:10'},
 multiD:{l:'Dist. multisport',c:'Distance',v:a=>U.d(mTot('dist',a)),ex:'41,5'},
 movT:{l:'Temps de déplac.',c:'Minuteur',v:a=>hms(a.mov),ex:'26:51'},
 stopT:{l:"Temps d'arrêt",c:'Minuteur',v:a=>hms(Math.max(0,a.el-a.mov)),ex:'0:48'},
 avgLap:{l:'Durée moy. circuit',c:'Minuteur',v:a=>a.laps.length>1?hms(curLap(a).t0/(a.laps.length-1)):'--',ex:'5:19'},
 estT:{l:'Temps final est.',c:'Minuteur',v:a=>a.goal&&a.dist>30?hms(a.t+Math.max(0,a.goal.d-a.dist)/(a.dist/a.t)):'--',ex:'52:40'},
 lastDist:{l:'Dist. dernier circ.',c:'Distance',v:a=>lastL(a)?U.d(lastL(a).d):'--',ex:'1,00',f:MOVE},
 lastPace:{l:'Allure dern. circ.',c:'Allure',v:a=>lastL(a)&&lastL(a).d>20?U.pace(lastL(a).t/(lastL(a).d/1000)):'--',ex:'5:18',f:['run','foot']},
 gap:{l:'Allure ajust. pente',c:'Allure',v:a=>U.pace(a.paceS?a.paceS*(1-clamp((a.da||0)/Math.max(.5,a.spd),-.15,.15)*2.8):0),ex:'5:12',f:RUNF},
 lapSpeed:{l:'Vitesse circuit',c:'Vitesse',v:a=>{const L=curLap(a),t=a.t-L.t0;return t>3?U.spd((a.dist-L.d0)/t):'--'},ex:'27,1',f:['bike','ski','foot','row']},
 vSpeed:{l:'Vitesse verticale',c:'Vitesse',v:a=>Math.round((a.da||0)*3600)+'',ex:'320',f:['run','foot','bike']},
 hrr:{l:'% RFC',c:'Fréquence cardiaque',v:a=>a.hrD?Math.round((a.hrD-S.pf.restHr)/(S.pf.maxHr-S.pf.restHr)*100):'--',ex:'72'},
 avgHrP:{l:'FC moy. % max.',c:'Fréquence cardiaque',v:a=>a.hrN?Math.round(a.hrS/a.hrN/S.pf.maxHr*100):'--',ex:'78'},
 lastHr:{l:'FC dernier circ.',c:'Fréquence cardiaque',v:a=>lastL(a)&&lastL(a).hr||'--',ex:'150'},
 zTime:{l:'Temps dans zone',c:'Fréquence cardiaque',v:a=>{const z=zoneOf(a.hrD);return z?hms(a.zoneT[z-1]):'--'},ex:'12:40'},
 teAf:{l:'TE aérobie',c:'Fréquence cardiaque',v:a=>f1(clamp(a.t/60*(a.hrN?clamp((a.hrS/a.hrN-S.pf.restHr)/(S.pf.maxHr-S.pf.restHr),0,1):.3)*.13+.2,0,5)),ex:'3,1'},
 teAnf:{l:'TE anaérobie',c:'Fréquence cardiaque',v:a=>f1(clamp((a.zoneT[4]+a.zoneT[3]*.25)/60*.2,0,5)),ex:'0,8'},
 lapCad:{l:'Cadence circuit',c:'Cadence',v:a=>a.cad?Math.round(a.cad-1):'--',ex:'171',f:['run','foot']},
 pwr3:{l:'Puissance 3 s',c:'Puissance',v:a=>a.pwr?Math.round(a.p3||a.pwr):'--',ex:'266',f:RUNF},
 maxPwr:{l:'Puissance max.',c:'Puissance',v:a=>a.pMax?Math.round(a.pMax):'--',ex:'341',f:RUNF},
 kj:{l:'Énergie (kJ)',c:'Puissance',v:a=>Math.round(a.pwS/1000),ex:'438',f:RUNF},
 grade:{l:'Pente',c:'Altitude',v:a=>a.spd>.3?fr((clamp((a.da||0)/a.spd,-.3,.3)*100).toFixed(1))+' %':'--',ex:'2,1 %',f:MOVE},
 altMax:{l:'Altitude max.',c:'Altitude',v:a=>U.alt(Math.max(a.alt,...a.trk.map(p=>p[2]))),ex:'61'},
 altMin:{l:'Altitude min.',c:'Altitude',v:a=>U.alt(Math.min(a.alt,...a.trk.map(p=>p[2]))),ex:'34'},
 stride:{l:'Longueur de foulée',s:'Foulée',c:'Dynamiques de course',v:a=>f1(a.stride,2),ex:'1,09',f:RUNF},
 vo:{l:'Oscillation verticale',s:'Osc. vert.',c:'Dynamiques de course',v:a=>f1(a.vo),ex:'8,9',f:RUNF},
 vr:{l:'Rapport vertical',s:'Rapport vert.',c:'Dynamiques de course',v:a=>f1(a.vr),ex:'8,1',f:RUNF},
 gct:{l:'Temps de contact',s:'TCS',c:'Dynamiques de course',v:a=>a.gct?Math.round(a.gct):'--',ex:'248',f:RUNF},
 gcb:{l:'Équilibre TCS',c:'Dynamiques de course',v:a=>S.sens.some(x=>x.t==='hr'&&x.on)&&a.gcb?f1(a.gcb)+' G':'--',ex:'50,6 G',f:RUNF},
 swStr:{l:'Mouvements',c:'Natation',v:a=>Math.round(a.swim.str),ex:'384',f:['swim']},
 swRate:{l:'Fréq. mouvement',c:'Natation',v:a=>a.spd>.2?Math.round(27.6+2*Math.sin(a.el/20)):'--',ex:'28',f:['swim']},
 swolf:{l:'Swolf',c:'Natation',v:a=>a.swim.sw||(a.spd>.2&&a.P.kind!=='pool'?Math.round(25/a.spd*1.46):'--'),ex:'43',f:['swim']},
 restT:{l:'Temps de repos',c:'Natation',v:a=>a.swim.rest?hms(a.swim.restT):'--',ex:'0:20',f:['swim']},
 stype:{l:'Type de nage',c:'Natation',v:a=>a.spd>.2?'Libre':'--',ex:'Libre',f:['swim']},
 weight:{l:'Poids',c:'Musculation',v:a=>U.w(a.gym.kg),ex:'40 kg',f:['gym']},
 jumps:{l:'Sauts',c:'Musculation',v:a=>a.gym.jumps,ex:'240',f:['gym']},
 pace500:{l:'Allure sur 500 m',c:'Aviron',v:a=>a.spd>.3?p100(500/a.spd):'--',ex:'2:35',f:['row']},
 strk:{l:'Fréq. coups de rame',s:'Coups/min',c:'Aviron',v:a=>a.strk?Math.round(a.strk):'--',ex:'24',f:['row']},
 strkN:{l:'Coups de rame',c:'Aviron',v:a=>Math.round(a.strkN),ex:'420',f:['row']},
 cap:{l:'Cap',c:'Compas',v:a=>hdgTxt(a.hdg),ex:'NE'},
 load:{l:'Charge',c:'Entraînement',v:a=>Math.round(a.t/60*(a.hrN?clamp((a.hrS/a.hrN-S.pf.restHr)/(S.pf.maxHr-S.pf.restHr),0,1):.3)*5.8),ex:'96'},
 resp:{l:'Fréq. respiratoire',c:'Entraînement',v:a=>a.hrD?Math.round(12+(a.hrD-60)*.22):'--',ex:'32'},
 stepD:{l:"Durée de l'étape",c:'Entraînement',v:a=>{const w=a.wk;if(!w||w.done)return '--';const s=w.steps[w.i];return s.type==='time'?hms(Math.max(0,s.v-(a.t-w.t0))):s.type==='dist'?U.d(Math.max(0,s.v-(a.dist-w.d0))):hms(a.t-w.t0)},ex:'3:20'},
 press:{l:'Pression baro.',c:'Autres',v:()=>Math.round(S.d.baro),ex:'1017'},
 temp:{l:'Température',c:'Température',v:()=>U.t(14)+'°',ex:'14°'},
 todS:{l:'Heure (secondes)',c:'Autres',v:()=>{const d=new Date();return clock(d)+':'+pad(d.getSeconds())},ex:'20:54:12'},
 rise:{l:'Lever du soleil',c:'Autres',v:()=>minToHM(sunT().rise),ex:'8:41'},
 set:{l:'Coucher du soleil',c:'Autres',v:()=>minToHM(sunT().set),ex:'16:56'},
 stressF:{l:'Stress',c:'Autres',v:a=>a.hrD?Math.round(clamp((a.hrD-50)*.7,5,99)):'--',ex:'62'},
});
Object.assign(GEO,{
 5:[{x:208,vy:72,ly:34,w:200,fs:46,lab:'t',hb:[96,16,224,84]},{x:110,vy:164,ly:120,w:176,fs:48,lab:'t',hb:[24,106,180,100]},{x:306,vy:164,ly:120,w:176,fs:48,lab:'t',hb:[212,106,180,100]},{x:208,vy:268,ly:224,w:340,fs:52,lab:'t',hb:[24,210,368,100]},{x:208,vy:338,ly:378,w:190,fs:44,lab:'b',hb:[96,314,224,86]}],
 6:[{x:208,vy:72,ly:34,w:200,fs:46,lab:'t',hb:[96,16,224,84]},{x:110,vy:164,ly:120,w:176,fs:48,lab:'t',hb:[24,106,180,100]},{x:306,vy:164,ly:120,w:176,fs:48,lab:'t',hb:[212,106,180,100]},{x:110,vy:268,ly:224,w:176,fs:48,lab:'t',hb:[24,210,180,100]},{x:306,vy:268,ly:224,w:176,fs:48,lab:'t',hb:[212,210,180,100]},{x:208,vy:338,ly:378,w:190,fs:44,lab:'b',hb:[96,314,224,86]}],
});

/* ---- Navigation : positions, retour au départ, alertes ---- */
function navTo(n,len,o={}){A.nav={name:n,len,d0:A.dist,shape:-1,brg:(A.hdg+140)%360,...o};log('Navigation : '+n)}
function backStartView(after){return listView({title:'Retour au départ',items:()=>[{label:'TracBack',icon:'refresh',sub:'Même chemin',act(){navTo('TracBack',A.dist,{back:true});after()}},{label:'En ligne droite',icon:'up',sub:U.d(Math.max(20,Math.hypot(A.x,A.y)))+' '+U.du(),act(){navTo('En ligne droite',Math.max(20,Math.hypot(A.x,A.y)),{back:true,brg:(Math.atan2(-A.x,A.y)*180/Math.PI+360)%360});after()}}]})}
function savePos(){const n={n:'Position '+(S.pos.length+1),d:Math.round(rnd(400,4200)),b:Math.round(rnd(0,359)),t:Date.now()};S.pos.push(n);log('Position enregistrée : '+n.n);push(confirmLike(n))}
function confirmLike(n){return infoView('Position enregistrée',`<div style="color:#34c759">${ic('pin',54)}</div><div><b>${esc(n.n)}</b></div><small>48,8566° N · 2,3522° E (fictif)</small>`)}
function posView(){return listView({title:'Positions enregistrées',empty:'Aucune position enregistrée',items:()=>S.pos.map(p=>({label:p.n,sub:U.d(p.d)+' '+U.du()+' · '+CARD[Math.round(p.b/45)%8],icon:'pin',ic:'#ffb020',open:()=>listView({title:p.n,items:()=>[A?{label:'Rallier',icon:'play',ic:'#34c759',act(){navTo(p.n,p.d,{brg:p.b});popUntil(v=>v.isPre||v.isAct);toast('Navigation : '+p.n,'map')}}:null,{label:'Renommer',icon:'sliders',act(){push(textView('Renommer',p.n,x=>{p.n=x}))}},{label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){S.pos=S.pos.filter(x=>x!==p);pop()}}]})}))})}
function navAlerts(){const n=A.nav,rem=n.len-(A.dist-n.d0),al=S.nav;if(al.fin&&!n.aF&&n.len>al.finV&&rem<=al.finV){n.aF=true;actAlert({t:'Distance finale',v:U.d(rem),u:U.du(),i:'flag',c:'#a970ff'})}if(al.ete&&!n.aE&&A.spd>.5&&rem/A.spd<=al.eteV){n.aE=true;actAlert({t:'ETE finale',v:hms(rem/A.spd),i:'clock',c:'#a970ff'})}}
function navSetView(){const n=S.nav;return listView({title:'Navigation',items:()=>[
 {label:'Écrans de données',icon:'layers',open:()=>listView({title:'Écrans de données',items:()=>[{label:'Carte',kind:'toggle',icon:'map',get:()=>n.map,set:x=>n.map=x},{label:'Compas',kind:'toggle',icon:'compass',get:()=>n.comp,set:x=>n.comp=x},{label:"Profil d'altitude",kind:'toggle',icon:'mountain',get:()=>n.elev,set:x=>n.elev=x}]})},
 {label:'Indication cap',kind:'toggle',icon:'compass',get:()=>n.cap,set:x=>n.cap=x},
 {label:'Alarmes',icon:'bell',open:()=>listView({title:'Alarmes',items:()=>[{label:'Distance finale',kind:'toggle',icon:'flag',get:()=>n.fin,set:x=>n.fin=x},{label:'Distance',kind:'num',icon:'ruler',hide:!n.fin,get:()=>n.finV,set:x=>n.finV=x,num:{min:100,max:5000,step:100,fmt:x=>U.d(x)+' '+U.du()}},{label:'ETE finale',kind:'toggle',icon:'clock',get:()=>n.ete,set:x=>n.ete=x},{label:'Temps restant',kind:'num',icon:'timer',hide:!n.ete,get:()=>n.eteV,set:x=>n.eteV=x,num:{min:60,max:1800,step:60,fmt:hms}}]})},
 {label:'Positions enregistrées',icon:'pin',sub:()=>S.pos.length+' position(s)',open:()=>posView()},
]})}
function mapSetView(){const m=S.map;return listView({title:'Carte',items:()=>[{label:'Orientation',kind:'choice',icon:'compass',options:['Nord en haut','Tracé en haut'],get:()=>m.or,set:x=>m.or=x},{label:"Positions de l'utilisateur",kind:'toggle',icon:'pin',get:()=>m.pos,set:x=>m.pos=x},{label:'Zoom auto',kind:'toggle',icon:'search',get:()=>m.auto,set:x=>m.auto=x}]})}

/* ---- Fréquence cardiaque de récupération ---- */
function recHrView(){let e0=A.el,h0=Math.round(A.hrF),res=null;return {live:true,render(){if(!A)return '';const t=Math.min(120,A.el-e0);if(t>=120&&res==null){res=Math.max(0,h0-Math.round(A.hrF));A.recHr=res;log('FC de récupération : '+res+' bpm')}
 return hd('FC de récupération')+(res==null?ringGauge(t/120,'#ff3b30',192,10)+bigv(hms(120-t),120,96)+line('FC '+(A.hrD??'--'),236,'#ddd',26)+line('Reposez-vous 2 minutes',276,'#999',19):bigv(res,120,110)+line('bpm en 2 minutes',240,'#ddd',22)+line(res>=50?'Excellente récupération':res>=30?'Bonne récupération':'Récupération modérée',276,'#34c759',21))}}}

/* ---- Soleil et lune (calcul astronomique, position fictive : Paris) ---- */
function sunT(d=new Date()){const la=48.857*Math.PI/180,lo=2.352,r=Math.PI/180,n=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5),B=2*Math.PI*(n-81)/365,eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),de=23.45*r*Math.sin(B),noon=720-4*lo-eq-d.getTimezoneOffset();
 const H=a=>Math.acos(clamp((Math.sin(a*r)-Math.sin(la)*Math.sin(de))/(Math.cos(la)*Math.cos(de)),-1,1))/r*4,h=H(-.833),c=H(-6),m=x=>Math.round((x+1440)%1440);return {rise:m(noon-h),set:m(noon+h),dawn:m(noon-c),dusk:m(noon+c)}}
const moonAge=(d=new Date())=>((d-Date.UTC(2000,0,6,18,14))/864e5%29.530588+29.530588)%29.530588;
const moonN=a=>a<1||a>28.5?'Nouvelle lune':a<6.4?'Premier croissant':a<8.4?'Premier quartier':a<13.8?'Gibbeuse croissante':a<15.8?'Pleine lune':a<21.1?'Gibbeuse décroissante':a<23.1?'Dernier quartier':'Dernier croissant';
function moonSVG(a,r){const f=a/29.530588,w=f<.5,k=Math.cos(2*Math.PI*f)*r,s=w?1:0;return `<svg width="${2*r+4}" height="${2*r+4}" viewBox="${-r-2} ${-r-2} ${2*r+4} ${2*r+4}"><circle r="${r}" fill="#23262b"/><path d="M0 ${-r}A${r} ${r} 0 0 ${s} 0 ${r}A${Math.abs(k).toFixed(1)} ${r} 0 0 ${(k>0)===w?0:1} 0 ${-r}" fill="#e9e6d8"/></svg>`}

/* ---- Widgets ajoutés ---- */
const lastOf=f=>S.d.hist.find(r=>!f||(prof(r.key).fam===f)||(r.segs||[]).some(s=>prof(s.key).fam===f));
const lastG=(t,i,f)=>({t,i,c:'#34c759',v:()=>{const r=lastOf(f);return r?(r.dist?U.d(r.dist)+' '+U.du():hms(r.t)):'Aucune'},s:()=>{const r=lastOf(f);return r?ago(r.date):''},o:()=>{const r=lastOf(f);return r?summaryView(r,false):infoView(t,'Aucune activité')}});
const tzT=z=>new Intl.DateTimeFormat('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:z,hour12:!S.sys.fmt24}).format(new Date());
const calRest=()=>Math.round(1650*(new Date().getHours()*60+new Date().getMinutes())/1440);
const calAct=()=>Math.round(S.d.steps*.045)+S.d.hist.filter(r=>ago(r.date)==="Aujourd'hui").reduce((s,r)=>s+r.cal,0);
const EVTS=[['Séance club','jeudi 19:00'],['Rendez-vous kiné','vendredi 18:00'],['Sortie longue','dimanche 9:00']];
const RACES=()=>[{n:'Marathon (fictif)',d:47,dist:42195,g:12600},{n:'10 km (fictif)',d:19,dist:10000,g:2520}];
const inDays=n=>{const d=new Date(Date.now()+n*864e5);return dateStr(d)};
const estR=x=>{const p=racePred();return x<6000?p[0][1]:x<15000?p[1][1]:x<30000?p[2][1]:p[3][1]};
const napTxt=()=>S.d.naps?hm(S.d.naps):'Aucune';
Object.assign(GL,{
 abc:{t:'ABC',i:'compass',c:'#22d3c5',v:()=>U.alt(altNow())+' '+U.au(),s:()=>Math.round(S.d.baro)+' hPa · '+hdgTxt(hdgNow()),o:()=>abcView(0)},
 tz:{t:'Autres fuseaux horaires',i:'globe',c:'#2fa8ff',v:()=>S.tz[0]?tzT(S.tz[0].z):'--',s:()=>S.tz[0]?S.tz[0].n:'Aucun fuseau',o:()=>tzView()},
 cal:{t:'Calendrier',i:'calendar',c:'#ff8a00',v:()=>EVTS.length,s:()=>EVTS[0][0]+' · fictif',o:()=>agendaView()},
 kcal:{t:'Calories',i:'flame',c:'#ff4fa3',v:()=>fint(calRest()+calAct()),s:()=>'Actives '+fint(calAct()),o:()=>pagesView([()=>hd('Calories')+bigv(fint(calRest()+calAct()),96,84)+kv([['Actives',fint(calAct())+' kcal'],['Au repos',fint(calRest())+' kcal']],206,58)])},
 floors:{t:'Étages gravis',i:'stairs',c:'#22d3c5',v:()=>S.d.floors,s:()=>'Objectif '+S.hl.floorGoal,o:()=>pagesView([()=>hd('Étages gravis')+ringGauge(S.d.floors/S.hl.floorGoal,'#22d3c5',136,16)+bigv(S.d.floors,146,96)+line('sur '+S.hl.floorGoal,250,'#9b9b9b',20)+line('Descendus : '+(S.d.floors+2),360,'#888',17),()=>hd('7 derniers jours')+`<div class="ab" style="left:78px;top:130px">${bars([8,12,6,10,14,9,S.d.floors],'#22d3c5',260,130,['M','J','V','S','D','L','A'])}</div>`])},
 snap:{t:'Health Snapshot',i:'pulse',c:'#ff3b30',v:()=>S.d.hs[0]?S.d.hs[0].hr+' bpm':'Démarrer',s:()=>S.d.hs[0]?ago(S.d.hs[0].t):'2 minutes',o:()=>snapListView()},
 last:lastG('Dernière activité','history',null),lastBike:lastG('Dernière activité de vélo','bike','bike'),lastRun:lastG('Dernière course','run','run'),lastSwim:lastG('Dernière nage','swim','swim'),
 moon:{t:'Phase de lune',i:'moon',c:'#e9e6d8',v:()=>Math.round((1-Math.cos(2*Math.PI*moonAge()/29.530588))/2*100)+' %',s:()=>moonN(moonAge()),o:()=>pagesView([()=>hd('Phase de lune')+`<div class="ctr" style="top:84px">${moonSVG(moonAge(),66)}</div>`+line(moonN(moonAge()),238,'#fff',26)+line('Éclairée à '+Math.round((1-Math.cos(2*Math.PI*moonAge()/29.530588))/2*100)+' %',276,'#bbb',20)+line('Pleine lune dans '+Math.round((14.765-moonAge()+29.53)%29.53)+' j',308,'#888',18)])},
 naps:{t:'Siestes',i:'bed',c:'#a970ff',v:()=>napTxt(),s:()=>"Aujourd'hui",o:()=>napView()},
 race:{t:'Course principale',i:'flag',c:'#ffd60a',v:()=>RACES()[0].d+' jours',s:()=>RACES()[0].n,o:()=>raceView(RACES()[0])},
 races:{t:'Calendrier des courses',i:'calendar',c:'#ffd60a',v:()=>RACES().length+' courses',s:()=>RACES()[1].n+' · '+RACES()[1].d+' j',o:()=>listView({title:'Calendrier des courses',items:()=>RACES().sort((a,b)=>a.d-b.d).map(r=>({label:r.n,sub:inDays(r.d)+' · dans '+r.d+' j',icon:'flag',ic:'#ffd60a',open:()=>raceView(r)}))})},
 ox:{t:'Oxymètre de pouls',i:'spo2',c:'#5ac8fa',v:()=>S.d.spo2+' %',s:()=>'Dernier relevé',o:()=>spo2View()},
 rec:{t:'Récupération',i:'refresh',c:'#2fa8ff',v:()=>recH()+' h',s:()=>recH()>48?'Longue':recH()>18?'Modérée':'Presque terminée',o:()=>pagesView([()=>hd('Temps de récupération')+ringGauge(1-recH()/96,'#2fa8ff',136,14)+bigv(recH()+' h',150,86)+line(recH()?'Séance facile conseillée':'Prêt pour une séance intense',258,'#bbb',19)])},
 resp:{t:'Respiration',i:'breath',c:'#5ac8fa',v:()=>'14 rpm',s:()=>'Moyenne 7 j : 13',o:()=>pagesView([()=>hd('Respiration')+bigv('14',96,96)+line('respirations par minute',196,'#bbb',20)+`<div class="ab" style="left:78px;top:234px">${spark([13,14,13,12,15,16,14,13,14,15,14],'#5ac8fa',260,60,true)}</div>`+line('START : exercice de respiration',330,'#888',17)],{start:()=>{pop();startPre('breath')}})},
 slc:{t:'Coach de sommeil',i:'bed',c:'#7d5cff',v:()=>hm(slNeed()),s:()=>'Besoin de cette nuit',o:()=>pagesView([()=>hd('Coach de sommeil')+bigv(hm(slNeed()),104,72)+line('Recommandé cette nuit',184,'#ddd',20)+kv([['Besoin de base','8 h 00'],['Récupération','+'+Math.min(45,recH())+' min'],['Siestes',(S.d.naps?'−':'')+Math.min(40,S.d.naps)+' min']],222,46)])},
 sun:{t:'Lever et coucher du soleil',i:'sun',c:'#ffb020',v:()=>{const s=sunT(),n=new Date().getHours()*60+new Date().getMinutes();return minToHM(n<s.rise||n>s.set?s.rise:s.set)},s:()=>{const s=sunT(),n=new Date().getHours()*60+new Date().getMinutes();return n<s.rise||n>s.set?'Lever':'Coucher'},o:()=>sunView()},
});
const slNeed=()=>480+Math.min(45,recH())-Math.min(40,S.d.naps);
const altNow=()=>A&&A.P.gps?A.alt:S.alt.base;
function sunView(){return pagesView([()=>{const s=sunT();return `<div class="ctr" style="top:44px;color:#ffb020">${ic('sun',46)}</div>`+kv([['Aube civile',minToHM(s.dawn)],['Lever',minToHM(s.rise)],['Coucher',minToHM(s.set)],['Crépuscule civil',minToHM(s.dusk)]],110,54)+line('Paris (position fictive)',344,'#777',16)}])}
function agendaView(){return listView({title:'Calendrier',items:()=>EVTS.map(e=>({label:e[0],sub:e[1]+' · fictif',icon:'calendar',ic:'#ff8a00'}))})}
function abcView(p){return pagesView([
 ()=>hd('Altimètre')+bigv(U.alt(altNow())+'<span style="font-size:30px"> '+U.au()+'</span>',84,72)+areaSVG(Array.from({length:30},(_,i)=>S.alt.base+3*Math.sin(i*.5)+2*Math.sin(i*.17)),'#34c759',{p:4})+line('4 dernières heures',300,'#888',17),
 ()=>hd('Baromètre')+bigv(Math.round(S.d.baro)+'<span style="font-size:30px"> hPa</span>',84,72)+areaSVG(Array.from({length:30},(_,i)=>S.d.baro-(29-i)*.08+Math.sin(i*.4)),'#2fa8ff')+line((S.baro.span)+' · '+(S.d.baro<1005?'en baisse':'stable'),300,'#888',17),
 ()=>compHTML()],{p,live:true})}
function raceView(r){return pagesView([()=>hd(r.n)+bigv(r.d,84,110,'#ffd60a')+line('jours',196,'#ddd',24)+line(inDays(r.d),232,'#bbb',20)+kv([['Objectif',hms(r.g)],['Estimation',hms(estR(r.dist))]],266,46),()=>hd('Météo habituelle')+`<div class="ctr" style="top:100px;color:#9fc7ff">${ic('cloud',56)}</div>`+bigv(U.t(7)+'°',170,80)+line('Données historiques (fictives)',268,'#888',18)])}
function napView(){let n=S.nap;return {live:true,render(){n=S.nap;if(!n)return hd('Siestes')+bigv(napTxt(),110,56)+line("aujourd'hui",176,'#bbb',20)+line('Réveil dans '+S.napD+' min',222,'#ddd',22)+line('UP / DOWN : durée · START : dormir',300,'#888',17);const l=Math.max(0,Math.ceil((n.end-Date.now())/1000));return ringGauge(1-l/(n.d*60),'#a970ff',192,10)+line('Sieste en cours',110,'#a970ff',22)+bigv(hms(l),150,92)+line('START : terminer',270,'#888',18)},
 up(){if(!S.nap)S.napD=Math.min(180,S.napD+5)},down(){if(!S.nap)S.napD=Math.max(5,S.napD-5)},start(){if(!S.nap){S.nap={end:Date.now()+S.napD*6e4,d:S.napD,t0:Date.now()};log('Sieste démarrée : '+S.napD+' min')}else napEnd()}}}
function napEnd(){const m=Math.max(1,Math.round((Math.min(Date.now(),S.nap.end)-S.nap.t0)/6e4));S.d.naps+=m;const b=Math.min(12,Math.round(m*.3));S.d.bb=Math.min(100,S.d.bb+b);S.d.bbC+=b;S.nap=null;log('Sieste : '+m+' min, Body Battery +'+b)}
/* Health Snapshot */
function snapListView(){return listView({title:'Health Snapshot',items:()=>[{label:'Démarrer',icon:'play',ic:'#34c759',sub:'Restez immobile 2 minutes',open:()=>snapView()},...S.d.hs.map(h=>({label:ago(h.t),sub:h.hr+' bpm · stress '+h.st,icon:'pulse',ic:'#ff3b30',open:()=>snapRes(h)}))]})}
const snapRes=h=>pagesView([()=>hd('Health Snapshot')+kv([['FC moyenne',h.hr+' bpm'],['Oxymètre de pouls',h.ox+' %'],['Respiration',h.br+' rpm'],['Stress',h.st],['VFC',h.hv+' ms']],88,52)]);
function snapView(){let t=0;const v={live:true,enter(){t=0},tick(){t+=SIM.mult;if(t>=120){const h={t:Date.now(),hr:hrNow()||64,ox:S.d.spo2,br:14,st:S.d.stress,hv:S.d.hrv.night-3};S.d.hs.unshift(h);S.d.hs=S.d.hs.slice(0,8);signal('done');log('Health Snapshot enregistré');replace(snapRes(h),'fade')}},render(){return hd('Health Snapshot')+(S.hl.whr?ringGauge(t/120,'#ff3b30',192,10)+bigv(hms(Math.max(0,120-t)),116,96)+line(`${icf('heart',20,'#ff3b30')} ${hrNow()}   ·   Stress ${S.d.stress}`,236,'#ddd',24)+line('Ne bougez pas et ne parlez pas',280,'#999',18):line('Activez la FC au poignet',180,'#ff8a00',22))}};return v}
/* dossiers de widgets */
function mkFolder(){const sel=[];return listView({title:'Créer un dossier',items:()=>[...glIds().filter(i=>!i.startsWith('f:')).map(id=>({label:GL[id].t,icon:GL[id].i,ic:glCol(id),kind:'toggle',get:()=>sel.includes(id),set:x=>{x?sel.push(id):sel.splice(sel.indexOf(id),1)}})),{label:'Terminé',icon:'check',ic:'#34c759',act(){if(!sel.length){toast('Sélectionnez un widget','info');return}push(listView({title:'Nom du dossier',items:()=>['Santé','Performance','Extérieur','Mon dossier'].map(n=>({label:n,icon:'folder',act(){const id='f:'+Date.now().toString(36);S.gl.folders.push({id,n,ids:sel.slice()});S.gl.hidden.push(...sel);S.gl.order.unshift(id);regFolders();popN(3);toast('Dossier créé','folder')}}))}))}}]})}
const glCol=id=>typeof GL[id].c==='function'?GL[id].c():GL[id].c;
function regFolders(){for(const k in GL)if(k.startsWith('f:'))delete GL[k];S.gl.order=S.gl.order.filter(i=>GL[i]||S.gl.folders.some(f=>f.id===i));S.gl.folders.forEach(f=>{GL[f.id]={t:f.n,i:'folder',c:'#ffb020',v:()=>f.ids.length+' widgets',s:()=>f.ids.map(i=>GL[i].t).join(', '),o:()=>listView({title:f.n,items:()=>f.ids.map(i=>({label:GL[i].t,sub:()=>String(GL[i].v()),icon:GL[i].i,ic:glCol(i),open:()=>GL[i].o()}))})}})}
function delFolder(id){const f=S.gl.folders.find(x=>x.id===id);S.gl.hidden=S.gl.hidden.filter(i=>!f.ids.includes(i));S.gl.folders=S.gl.folders.filter(x=>x!==f);S.gl.order=S.gl.order.filter(i=>i!==id);regFolders();pop()}

/* ---- Commandes ajoutées ---- */
CTL.push(
 {id:'abc',l:'ABC',i:'compass',run(){push(abcView(0))}},
 {id:'altc',l:'Altimètre',i:'mountain',run(){push(abcView(0))}},
 {id:'baroc',l:'Baromètre',i:'gauge',run(){push(abcView(1))}},
 {id:'compc',l:'Compas',i:'compass',run(){push(abcView(2))}},
 {id:'tzc',l:'Autres fuseaux horaires',i:'globe',run(){push(tzView())}},
 {id:'assist',l:'Assistance',i:'sos',run(){push(assistView('Assistance'))}},
 {id:'calc',l:'Calendrier',i:'calendar',run(){push(agendaView())}},
 {id:'clocks',l:'Horloges',i:'clock',run(){push(clocksView())}},
 {id:'disp',l:'Affichage',i:'watch',run(){push(displayView())}},
 {id:'notifc',l:'Notifications',i:'bell',run(){push(notifListView())}},
 {id:'red',l:'Éclairage rouge',i:'moon',on:()=>S.sys.redNow,run(){S.sys.redNow=!S.sys.redNow;toast(S.sys.redNow?'Éclairage rouge activé':'Éclairage rouge désactivé','moon')}},
 {id:'pos',l:'Enregistrer la position',i:'pin',run(){savePos()}},
 {id:'gpst',l:"Définir l'heure avec le GPS",i:'sat',run(){push(busyView("Synchronisation de l'heure…",'Heure synchronisée',2000))}},
 {id:'settings',l:'Paramètres',i:'gear',run(){openMenu()}},
 {id:'sunc',l:'Lever et coucher de soleil',i:'sun',run(){push(sunView())}},
 {id:'touch',l:'Tactile',i:'apps',on:()=>S.sys.touch,run(){S.sys.touch=!S.sys.touch;toast(S.sys.touch?'Écran tactile activé':'Écran tactile désactivé','apps')}},
 {id:'meteo',l:'Météo',i:'cloud',run(){push(weatherView())}},
);
Object.assign(CTLC,{abc:'#22d3c5',altc:'#34c759',baroc:'#2f7bf5',compc:'#22d3c5',tzc:'#2f7bf5',assist:'#ff3b30',calc:'#ff8a00',clocks:'#f2f2f2',disp:'#f2f2f2',notifc:'#2f7bf5',red:'#ff3b30',pos:'#ffb020',gpst:'#34c759',settings:'#c9c9ce',sunc:'#ffb020',touch:'#f2f2f2',meteo:'#9fc7ff'});
function ctlEditView(){return listView({title:'Commandes',items:()=>[...ctlItems().map(c=>({label:c.l,icon:c.i,ic:CTLC[c.id],open:()=>listView({title:c.l,items:()=>[
 {label:'Monter',icon:'up',act(){ctlMove(c.id,-1)}},{label:'Descendre',icon:'down',act(){ctlMove(c.id,1)}},{label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){if(ctlItems().length<2)return;S.ctl.hidden.push(c.id);pop()}}]})})),
 {label:'Ajouter',icon:'plus',open:()=>listView({title:'Ajouter',empty:'Toutes les commandes sont affichées',items:()=>CTL.filter(c=>S.ctl.hidden.includes(c.id)).map(c=>({label:c.l,icon:c.i,ic:CTLC[c.id],act(){S.ctl.hidden=S.ctl.hidden.filter(i=>i!==c.id);S.ctl.order=[...ctlItems().map(x=>x.id).filter(x=>x!==c.id),c.id];toast('Commande ajoutée','check',1000)}}))})}]})}
function ctlMove(id,d){const L=ctlItems().map(c=>c.id),i=L.indexOf(id),j=i+d;if(j<0||j>=L.length)return;L.splice(i,1);L.splice(j,0,id);S.ctl.order=L;toast('Position '+(j+1),d<0?'up':'down',800)}

/* ---- Horloges ---- */
function clocksView(){return listView({title:'Horloges',items:()=>[
 {label:'Alarmes',icon:'alarm',ic:'#ffb020',sub:()=>S.alarms.filter(a=>a.on).length+' active(s)',open:()=>alarmsView()},
 {label:'Minuteurs',icon:'timer',ic:'#2fa8ff',open:()=>timersView()},
 {label:'Chronomètre',icon:'stopwatch',ic:'#34c759',open:()=>stopwatchView()},
 {label:'Autres fuseaux horaires',icon:'globe',ic:'#2fa8ff',open:()=>tzView()}]})}
const AREP=['Une seule fois','Quotidienne','Jours de semaine','Week-end'];
function alarmEdit(a){return listView({title:'Alarme',items:()=>[
 {label:'État',kind:'toggle',icon:'alarm',get:()=>a.on,set:x=>a.on=x},
 {label:'Heure',kind:'num',icon:'clock',get:()=>a.h*60+a.m,set:x=>{a.h=Math.floor(x/60);a.m=x%60},num:{min:0,max:1439,step:1,fmt:minToHM}},
 {label:'Répéter',kind:'choice',icon:'repeat',options:AREP,get:()=>a.rep||'Quotidienne',set:x=>a.rep=x},
 {label:'Sons',kind:'choice',icon:'vol',options:['Tonalité','Vibration','Tonalité et vibration'],get:()=>a.snd||'Tonalité et vibration',set:x=>a.snd=x},
 {label:'Étiquette',kind:'choice',icon:'list',options:['Aucune','Réveil','Entraînement','Travail','Médicament'],get:()=>a.lab||'Aucune',set:x=>a.lab=x},
 {label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){S.alarms=S.alarms.filter(x=>x!==a);pop()}}]})}
const alarmDay=a=>{const d=new Date().getDay(),r=a.rep||'Quotidienne';return r==='Jours de semaine'?d>0&&d<6:r==='Week-end'?d===0||d===6:true};
function timersView(){return listView({title:'Minuteurs',items:()=>[TMR?{label:'En cours',icon:'timer',ic:'#34c759',sub:()=>hms(Math.max(0,TMR.paused?TMR.left/1000:(TMR.end-Date.now())/1000)),open:()=>timerView()}:null,
 {label:'Minuteur rapide',icon:'timer',ic:'#2fa8ff',open:()=>timerView()},
 ...S.timers.map(t=>({label:hms(t.s),sub:t.re?'Redémarrage auto':'Enregistré',icon:'timer',open:()=>listView({title:hms(t.s),items:()=>[{label:'Démarrer',icon:'play',ic:'#34c759',act(){TMR={end:Date.now()+t.s*1000,dur:t.s,re:t.re};signal('start');replace(timerView())}},{label:'Heure',kind:'num',icon:'clock',get:()=>t.s,set:x=>t.s=x,num:{min:10,max:86400,step:10,fmt:hms}},{label:'Redémarrer',kind:'toggle',icon:'repeat',get:()=>t.re,set:x=>t.re=x},{label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){S.timers=S.timers.filter(x=>x!==t);pop()}}]})})),
 {label:'Ajouter un compte à rebours',icon:'plus',act(){push(numView({label:'Durée',kind:'num',get:()=>180,set:x=>{S.timers.push({s:x,re:false});toast('Minuteur enregistré','check')},num:{min:10,max:86400,step:10,fmt:hms}}))}}].filter(Boolean),live:true})}
const ZONES={Europe:[['Londres','Europe/London'],['Athènes','Europe/Athens'],['Moscou','Europe/Moscow']],Amériques:[['New York','America/New_York'],['Montréal','America/Toronto'],['Los Angeles','America/Los_Angeles'],['São Paulo','America/Sao_Paulo']],'Asie et Pacifique':[['Tokyo','Asia/Tokyo'],['Dubaï','Asia/Dubai'],['Bangkok','Asia/Bangkok'],['Sydney','Australia/Sydney'],['Tahiti','Pacific/Tahiti']],Afrique:[['Dakar','Africa/Dakar'],['Le Caire','Africa/Cairo'],['La Réunion','Indian/Reunion']]};
function tzView(){return listView({title:'Autres fuseaux',live:true,items:()=>[...S.tz.map(z=>({label:tzT(z.z),sub:z.n,icon:'globe',ic:'#2fa8ff',open:()=>listView({title:z.n,items:()=>[{label:'Renommer la zone',icon:'sliders',act(){push(textView('Renommer',z.n,x=>{z.n=x}))}},{label:'Supprimer',icon:'trash',ic:'#ff5a52',act(){S.tz=S.tz.filter(x=>x!==z);pop()}}]})})),
 {label:'Ajouter zone',icon:'plus',open:()=>listView({title:'Région',items:()=>Object.keys(ZONES).map(r=>({label:r,icon:'globe',open:()=>listView({title:r,items:()=>ZONES[r].map(([n,z])=>({label:n,sub:tzT(z),icon:'clock',act(){if(!S.tz.some(x=>x.z===z))S.tz.push({n,z});popN(2)}}))})}))})}]})}
// chronomètre conservé quand on revient au cadran
const SW={run:false,base:0,t0:0,laps:[],key:true};
const swNow=()=>SW.base+(SW.run?Date.now()-SW.t0:0);
function swReset(){SW.run=false;SW.base=0;SW.laps=[]}
function swMenu(){return listView({title:'Chronomètre',items:()=>[
 {label:"Enregistrer l'activité",icon:'check',ic:'#34c759',act(){const t=Math.round(swNow()/1000);S.d.hist.unshift({id:Math.random().toString(36).slice(2,9),key:'other',name:'Chronomètre',date:Date.now(),t,dist:0,avgHr:hrNow(),maxHr:hrNow(),cal:Math.round(t/60*2),teA:0,teAn:0,ben:'Récupération',load:0,recH:0,zoneT:[0,0,0,0,0],laps:SW.laps.map(l=>({t:l/1000,d:0,hr:null}))});swReset();popN(2);toast('Activité enregistrée','check')}},
 SW.laps.length>1?{label:'Consulter',icon:'list',open:()=>listView({title:'Circuits',items:()=>SW.laps.map((l,i)=>({label:hms(l/1000)+'.'+pad(Math.floor(l/10)%100),sub:'Circuit '+(i+1),icon:'flag'}))})}:null,
 {label:'Retourner au cadran de la montre',icon:'watch',act(){home()}},
 {label:'Touche Lap',kind:'toggle',icon:'refresh',get:()=>SW.key,set:x=>SW.key=x},
 {label:'Terminé',icon:'x',ic:'#ff5a52',act(){swReset();popN(2)}}].filter(Boolean)})}

/* ---- Sécurité ---- */
function assistView(t){const end=Date.now()+15000;let sent=false;const v={live:true,isAssist:true,enter(){signal('alert')},tick(){if(!sent&&Date.now()>=end){sent=true;log(t+' : message simulé, rien n’est envoyé')}},render(){return `<div class="ctr" style="top:50px;color:#ff3b30">${ic('sos',52)}</div>`+line(t,112,'#fff',28)+(sent?line('Message envoyé à vos contacts (simulé)',190,'#ddd',22)+line('Position GPS fictive',250,'#888',18):S.conn.bt&&!S.conn.air?bigv(Math.max(0,Math.ceil((end-Date.now())/1000)),156,110,'#ff3b30')+line('Appuyez sur un bouton pour annuler',284,'#bbb',19):line('Téléphone non connecté : aucun message possible',180,'#ff8a00',22))},cancel(){pop();if(!sent){toast('Annulé','x');log(t+' : annulée')}}};['up','down','start','back','light','hup','hdown','hback','hstart','hlight'].forEach(k=>v[k]=()=>v.cancel());v.tap=()=>v.cancel();v.swipe=()=>v.cancel();return v}
function safetyView(){const s=S.safe;const gp=()=>PKEYS.filter(k=>PROF[k].gps&&!PROF[k].multi&&PROF[k].fam!=='swim');return listView({title:'Sécurité',items:()=>[
 {label:"Détection d'incident",icon:'alert',ic:'#ff3b30',sub:()=>gp().filter(k=>!s.off.includes(k)).length+' activités',open:()=>listView({title:"Détection d'incident",items:()=>gp().map(k=>({label:PROF[k].n,icon:PROF[k].i,kind:'toggle',get:()=>!s.off.includes(k),set:x=>{s.off=x?s.off.filter(i=>i!==k):[...s.off,k]}}))})},
 {label:'Assistance',icon:'sos',ic:'#ff3b30',open:()=>assistView('Assistance')},
 {label:"Contacts d'urgence",icon:'user',kind:'info',sub:'1 contact fictif',info:'<div>Léa (fictif)</div><small>Les contacts se règlent dans l’application Garmin Connect.</small>'}]})}

/* ---- Code d'accès ---- */
function pinView(t,cb){let d=[],n=0;const v={isPin:true,render(){return hd(t)+`<div class="ctr" style="top:104px;font-size:44px;letter-spacing:14px">${[0,1,2,3].map(i=>i<d.length?'●':i===d.length?'<span style="color:'+acc()+'">_</span>':'·').join('')}</div><div class="arr" data-a="inc" style="top:170px">${ic('up',38)}</div>`+bigv(n,216,76)+`<div class="arr" data-a="dec" style="top:292px">${ic('down',38)}</div><div class="okb" data-a="ok">${ic('check',30)}</div>`},
 up(){n=(n+1)%10},down(){n=(n+9)%10},start(){d.push(n);n=0;if(d.length===4){const c=d.join('');d=[];cb(c)}},tap(a){a==='inc'?v.up():a==='dec'?v.down():a==='ok'?v.start():0},swipe(x){x==='up'?v.up():x==='down'?v.down():x==='right'?v.back():0},
 back(){if(d.length)d.pop();else if(!v.lock)pop()}};return v}
function codeView(){return listView({title:"Code d'accès",items:()=>S.sys.code?[{label:'Changer de code',icon:'lock',act(){push(pinView('Code actuel',c=>{if(c!==S.sys.code){toast('Code incorrect','x');return}replace(pinView('Nouveau code',x=>{S.sys.code=x;pop();toast('Code modifié','lock')}))}))}},{label:'Désactiver le code',icon:'x',ic:'#ff5a52',act(){push(pinView('Code actuel',c=>{if(c===S.sys.code){S.sys.code=null;popN(1);toast('Code désactivé','lock')}else toast('Code incorrect','x')}))}}]:[{label:'Définir un code',icon:'lock',act(){push(pinView('Définir un code',c=>{S.sys.code=c;pop();toast('Code activé','lock');log('Code actif : retirez la montre pour le voir demandé')}))}}]})}
function wristOff(){if(!powered)return;if(!S.sys.code){log("Montre retirée : aucun code d'accès défini");return}if(cur().lock)return;if(!scrOn)wake();let bad=0;const p=pinView("Code d'accès",c=>{if(c===S.sys.code){pop();toast('Déverrouillé','lock')}else{bad++;toast(bad>=5?'Montre verrouillée : réinitialisez le code dans Garmin Connect':'Code incorrect ('+bad+')','x',2200);if(bad>=5){log('Cinq erreurs : code réinitialisé (simulation)');S.sys.code=null;pop()}}});p.lock=true;['hup','hdown','hlight','hstart','hback'].forEach(k=>p[k]=()=>{});push(p,'fade');log('Montre retirée : code demandé')}

/* ---- Téléphone : appels et réponses ---- */
function incomingCall(){if(!powered)return;if(!S.conn.bt||S.conn.air){log('Appel non reçu : téléphone déconnecté');return}if(dndActive()){log('Appel silencieux : Ne pas déranger');return}if(!scrOn)wake();signal('alert');closeOvl(true);const end=t=>{pop();log('Appel : '+t)};const v={isCall:true,render(){return `<div class="ctr" style="top:64px;color:#34c759">${ic('phone',46)}</div>`+line('Appel entrant',118,'#bbb',20)+bigv('Léa',146,50)+`<div class="cbtn no" data-a="no" style="top:236px">${ic('x',36)}</div><div class="cbtn yes" data-a="yes" style="top:236px">${ic('check',36)}</div>`+line('DOWN : répondre par SMS',344,'#888',16)},start(){end('accepté (conversation sur le téléphone)');toast('Poursuivez sur le téléphone','phone',2000)},back(){end('refusé')},down(){replace(replyView(()=>end('refusé avec message')))},up(){},tap(a){a==='yes'?v.start():a==='no'?v.back():0},swipe(d){d==='up'?v.down():0}};push(v,'fade')}
const REPL=["J'arrive","Je te rappelle","OK !","Je m'entraîne","Merci"];
function replyView(done){return listView({title:'Répondre',items:()=>REPL.map(r=>({label:r,icon:'msg',ic:'#2fa8ff',act(){log('Réponse (simulée) : '+r);toast('Message envoyé (simulé)','check',1600,'#45d36b');done?done():popN(1)}}))})}

/* ---- Réglages ajoutés ---- */
const HKF={'Désactivé':()=>{},'Musique':()=>openMusicCtl(),'Commandes':()=>openControls(),'Historique':()=>push(historyView()),'Chronomètre':()=>push(stopwatchView()),'Minuteurs':()=>push(timersView()),'Alarmes':()=>push(alarmsView()),'Météo':()=>push(weatherView()),'Compas':()=>push(abcView(2)),'Lampe de poche':()=>push(lampView()),'Enregistrer la position':()=>savePos(),'Triathlon':()=>{if(!A)startPre('tri')}};
const HKN={hdown:'Maintenir DOWN',hstart:'Maintenir START',hback:'Maintenir BACK'};
function hotkeysView(){return listView({title:'Boutons raccourcis',items:()=>Object.keys(HKN).map(k=>({label:HKN[k],kind:'choice',icon:'apps',options:Object.keys(HKF),get:()=>S.sys.hk[k],set:x=>S.sys.hk[k]=x}))})}
const inAct=()=>A&&(A.state==='run'||A.state==='paused');
const dsp=()=>S.sys.slOn?S.sys.dS:inAct()?S.sys.dA:S.sys;
function displayView(){const y=S.sys,ctx=(t,o,sl)=>({label:t,icon:t==="Lors d'activité"?'run':sl?'bed':'watch',sub:()=>o.aod?'Affichage en continu':'Gestes',open:()=>listView({title:t,items:()=>[
  {label:'Affichage en continu',kind:'toggle',icon:'watch',get:()=>o.aod,set:x=>{o.aod=x;if(x&&S.pw.saver)toast("Inactif en mode Économie d'énergie",'battery',2200)}},
  {label:'Luminosité',kind:'num',icon:'sun',get:()=>o.bright,set:x=>o.bright=x,num:{min:1,max:5,step:1,fmt:x=>'Niveau '+x}},
  {label:'Éclairage rouge',kind:'toggle',icon:'moon',get:()=>sl?y.red:!!o.shift,set:x=>{sl?y.red=x:o.shift=x}},
  {label:'Teinte',kind:'choice',icon:'palette',hide:!(sl?y.red:o.shift),options:['Rouge','Vert','Orange'],get:()=>y.hue,set:x=>y.hue=x},
  {label:'Mouvement',kind:'toggle',icon:'watch',get:()=>o.gesture,set:x=>o.gesture=x,sub:'Lever le poignet pour activer'},
  {label:'Temporisation',kind:'choice',icon:'clock',options:[{v:'Courte',label:'Courte',sub:'10 s'},{v:'Moyenne',label:'Moyenne',sub:'20 s'},{v:'Longue',label:'Longue',sub:'45 s'}],get:()=>o.tout,set:x=>o.tout=x}]})});
 return listView({title:'Affichage',items:()=>[{label:'Grandes polices',kind:'toggle',icon:'layers',get:()=>y.big,set:x=>y.big=x},ctx("Lors d'activité",y.dA),ctx('Utilisation générale',y),ctx('Pendant le sommeil',y.dS,true)]})}
function timeAlarmsView(){const s=S.sys.sunA;const one=(l,k)=>({label:l,icon:'sun',sub:()=>s[k].on?minToHM(s[k].v)+' avant':'Désactivé',open:()=>listView({title:l,items:()=>[{label:'État',kind:'toggle',icon:'bell',get:()=>s[k].on,set:x=>s[k].on=x},{label:'Heure',kind:'num',icon:'clock',get:()=>s[k].v,set:x=>s[k].v=x,num:{min:0,max:180,step:5,fmt:x=>x+' min avant'}}]})});return listView({title:'Alarmes',items:()=>[one("Jusqu'au coucher du soleil",'set'),one("Jusqu'au lever du soleil",'rise'),{label:'Horaire',kind:'toggle',icon:'clock',get:()=>s.hour,set:x=>s.hour=x}]})}
function alertsSysView(){const h=S.hl;return listView({title:'Notifications et alertes',items:()=>[
 {label:'Notifications du téléphone',icon:'msg',ic:'#2fa8ff',open:()=>phoneView()},
 {label:'Alertes de santé',icon:'heart',ic:'#ff3b30',open:()=>listView({title:'Alertes de santé',items:()=>healthAlerts()})},
 {label:'Alertes système',icon:'gear',ic:'#9b9b9b',open:()=>listView({title:'Alertes système',items:()=>[{label:'Heure',icon:'clock',open:()=>timeAlarmsView()},{label:'Téléphone',kind:'toggle',icon:'phone',get:()=>S.conn.connAl,set:x=>S.conn.connAl=x},{label:'Baromètre',icon:'gauge',open:()=>listView({title:'Alerte tempête',items:()=>stormItems()})}]})}]})}
const stormItems=()=>[{label:'Alerte tempête',kind:'toggle',icon:'rain',get:()=>S.baro.storm,set:x=>S.baro.storm=x},{label:'Taux',kind:'num',icon:'gauge',hide:!S.baro.storm,get:()=>S.baro.rate,set:x=>S.baro.rate=x,num:{min:2,max:10,step:1,unit:'hPa en 3 heures'}}];
const healthAlerts=()=>{const h=S.hl;return [{label:'Alertes de stress',kind:'toggle',icon:'stress',get:()=>h.stressA,set:x=>h.stressA=x},{label:'Alertes de repos',kind:'toggle',icon:'bed',get:()=>h.restA,set:x=>h.restA=x},{label:"Alarmes d'objectif",kind:'choice',icon:'target',options:['Activé','Hors activité','Désactivé'],get:()=>h.goalA,set:x=>h.goalA=x},{label:'Récap. quotid.',kind:'toggle',icon:'bolt',get:()=>h.recap,set:x=>h.recap=x}]};
function stormDrop(){S.d.baro=Math.max(975,S.d.baro-7);log('Pression : '+Math.round(S.d.baro)+' hPa (−7 en 3 h simulées)');if(S.baro.storm&&7>=S.baro.rate)actAlertSafe({t:'Alerte tempête',v:Math.round(S.d.baro),u:'hPa',i:'rain',c:'#ffb020'});else log('Alerte tempête désactivée ou seuil plus élevé')}
function actAlertSafe(o){if(!A){A={alertsN:0,state:'none'};try{actAlert(o)}finally{A=null}}else actAlert(o)}
const calib=(cb)=>({label:'Étalonner',icon:'target',act(){push(busyView('Étalonnage…','Étalonnage terminé',2000,cb&&(()=>{cb();pop();toast('Étalonnage terminé','check')})))}});
const sensItems=()=>[
 {label:'Compas',icon:'compass',ic:'#22d3c5',open:()=>listView({title:'Compas',items:()=>[{label:'Étalonner',icon:'target',sub:'Mouvement en forme de 8',act(){push(busyView('Faites un 8 avec le poignet…','Compas étalonné',2600))}},{label:'Affichage',kind:'choice',icon:'compass',options:['Lettres','Degrés','Milliradians'],get:()=>S.cmp.disp,set:x=>S.cmp.disp=x},{label:'Référence nord',kind:'choice',icon:'up',options:['Vrai','Magnétique','Grille','Utilisateur'],get:()=>S.cmp.ref,set:x=>S.cmp.ref=x},{label:'Mode',kind:'choice',icon:'sliders',options:['Auto','Activé','Désactivé'],get:()=>S.cmp.mode,set:x=>S.cmp.mode=x}]})},
 {label:'Altimètre',icon:'mountain',ic:'#34c759',open:()=>listView({title:'Altimètre',items:()=>[{label:'Étalonner',kind:'num',icon:'target',get:()=>S.alt.base,set:x=>S.alt.base=x,num:{min:-50,max:4500,step:1,unit:'m'}},{label:'Étalonnage auto',kind:'toggle',icon:'refresh',get:()=>S.alt.auto,set:x=>S.alt.auto=x},{label:'Mode capteur',kind:'choice',icon:'sliders',options:['Auto','Altimètre seul','Baromètre uniquement'],get:()=>S.alt.mode,set:x=>S.alt.mode=x}]})},
 {label:'Baromètre',icon:'gauge',ic:'#2fa8ff',open:()=>listView({title:'Baromètre',items:()=>[{label:'Étalonner',icon:'target',open:()=>listView({title:'Étalonner',items:()=>[{label:'Saisir manuellement',kind:'num',icon:'sliders',get:()=>Math.round(S.d.baro),set:x=>S.d.baro=x,num:{min:900,max:1080,step:1,unit:'hPa'}},{label:'Utiliser le GPS',icon:'sat',act(){push(busyView('Étalonnage par GPS…','Baromètre étalonné',2200))}}]})},{label:'Tracé',kind:'choice',icon:'chart',options:['6 heures','24 heures','48 heures'],get:()=>S.baro.span,set:x=>S.baro.span=x},...stormItems()]})}];
function morningSetView(){const m=S.morn,N={weather:'Météo',sleep:'Sommeil',ready:"Préparation à l'entraînement",hrv:'État VFC',wk:'Entraînement suggéré',cal:'Calendrier'};return listView({title:'Rapport matinal',items:()=>[{label:'Afficher rapport',kind:'toggle',icon:'sun',get:()=>S.hl.morning,set:x=>S.hl.morning=x},{label:'Modifier le rapport',icon:'list',open:()=>listView({title:'Modifier le rapport',items:()=>Object.keys(N).map(k=>({label:N[k],kind:'toggle',icon:'check',get:()=>!m.off.includes(k),set:x=>{m.off=x?m.off.filter(i=>i!==k):[...m.off,k]}}))})},{label:'Votre nom',icon:'user',sub:()=>m.name||'Aucun',act(){push(textView('Votre nom',m.name,x=>{m.name=x}))}}]})}
const fitAge=()=>Math.max(18,Math.round(age()-(S.d.vo2-44)*.55+(S.pf.weight/Math.pow(S.pf.height/100,2)-22)*.4+(S.d.rhr-55)*.15));
function fitAgeView(){return pagesView([()=>hd('Âge physique')+bigv(fitAge(),96,120,'#34c759')+line('ans · âge réel : '+age(),222,'#ddd',22)+kv([['IMC',fr((S.pf.weight/Math.pow(S.pf.height/100,2)).toFixed(1))],['FC au repos',S.d.rhr+' bpm']],262,50)])}

/* ---- Historique ---- */
const RSP={run:['Course','run'],bike:['Vélo','bike'],swim:['Natation','swim'],gym:['Musculation','dumbbell']};
const prFmt=(k,v)=>/longue/.test(k)?U.d(v)+' '+U.du():/kg/.test(k)?U.w(v):hms(v);
const prOf=s=>s==='run'?S.d.pr:S.d.prx[s];
function setPR(s,k,v,hi){const o=prOf(s);if(o[k]!=null&&(hi?v<=o[k]:v>=o[k]))return null;if(o[k]!=null)S.d.prev[s+k]=o[k];o[k]=v;return k+' : '+prFmt(k,v)}
function extraPR(a,rec){const P=a.P,o=[],add=x=>x&&o.push(x);if(rec.dist>1000&&P.fam==='run')add(setPR('run','Course la plus longue',rec.dist,true));if(P.fam==='bike'&&rec.dist>2000){add(setPR('bike','Sortie la plus longue',rec.dist,true));if(a.splits['40 km'])add(setPR('bike','40 km',a.splits['40 km']))}if(P.fam==='swim'&&rec.dist>=100)add(setPR('swim','Nage la plus longue',rec.dist,true));if(a.gym.log.length)add(setPR('gym','Charge max. (kg)',Math.max(...a.gym.log.map(s=>s.kg)),true));return o}
function recordsView(){return listView({title:'Records',items:()=>Object.keys(RSP).map(s=>({label:RSP[s][0],icon:RSP[s][1],ic:'#ffd60a',sub:Object.keys(prOf(s)).length+' record(s)',open:()=>listView({title:RSP[s][0],empty:'Aucun record',items:()=>{const o=prOf(s);return [...Object.keys(o).map(k=>({label:k,sub:prFmt(k,o[k]),icon:'star',ic:'#ffd60a',open:()=>listView({title:k,items:()=>[{label:prFmt(k,o[k]),icon:'star',ic:'#ffd60a',sub:'Record actuel'},S.d.prev[s+k]!=null?{label:'Précédent',icon:'history',sub:prFmt(k,S.d.prev[s+k]),act(){push(confirmView('Restaurer le record précédent ?',()=>{o[k]=S.d.prev[s+k];delete S.d.prev[s+k];popN(1)},prFmt(k,S.d.prev[s+k])))}}:null,{label:'Effacer le record',icon:'trash',ic:'#ff5a52',act(){push(confirmView('Effacer le record ?',()=>{delete o[k];popN(2)}))}}]})})),Object.keys(o).length?{label:'Effacer tous les records',icon:'trash',ic:'#ff5a52',act(){push(confirmView('Effacer tous les records ?',()=>{Object.keys(o).forEach(k=>delete o[k]);pop()}))}}:null]}})}))})}
const weekStart=(t=Date.now())=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()};
const recItem=r=>({label:r.name,sub:ago(r.date)+' · '+recLine(r),icon:prof(r.key).i,ic:'#2fa8ff',open:()=>summaryView(r,false)});
const flat=L=>L.flatMap(r=>r.segs?r.segs:[r]);
function totalsMenu(){const F=[['Course','run'],['Vélo','bike'],['Natation','swim'],['Musculation et gym','gym'],['Marche et randonnée','foot']];const tot=(f,t0)=>{const L=flat(S.d.hist.filter(r=>r.date>=Math.max(t0,S.d.totR||0))).filter(r=>prof(r.key).fam===f&&r.key!=='trans');return [L.length,L.reduce((s,r)=>s+r.dist,0),L.reduce((s,r)=>s+r.t,0),L.reduce((s,r)=>s+r.cal,0)]};
 return listView({title:'Totaux',items:()=>[{label:'7 derniers jours',icon:'chart',ic:'#34c759',open:()=>totalsView()},...F.map(([n,f])=>({label:n,icon:RSP[f]?RSP[f][1]:'hike',ic:'#34c759',open:()=>listView({title:n,items:()=>[['Hebdomadaire',weekStart()],['Mensuel',new Date(new Date().getFullYear(),new Date().getMonth(),1).getTime()]].map(([p,t0])=>({label:p,icon:'calendar',open:()=>pagesView([()=>{const x=tot(f,t0);return hd(n+' · '+p.toLowerCase())+kv([['Activités',x[0]],['Distance',U.d(x[1],1)+' '+U.du()],['Temps',hms(x[2])],['Calories',fint(x[3])]],104,56)}])}))})}))]})}
function recMenu(r,pages,fresh){const st=k=>()=>pagesView([k]);return listView({title:r.name,items:()=>[
 r.segs?{label:'Segments',icon:'tri',ic:'#ff8a00',sub:r.segs.length+' segments',open:()=>segListView(r)}:null,
 {label:'Toutes les statistiques',icon:'chart',open:()=>statsList(r)},
 {label:'Training Effect',icon:'target',open:st(pages.te)},{label:'Fréquence cardiaque',icon:'heart',ic:'#ff3b30',open:st(pages.hr)},
 r.avgPwr?{label:'Puissance de course',icon:'bolt',open:()=>pagesView([()=>hd('Puissance de course')+bigv(r.avgPwr+' W',110,84)+kv([['Zone moyenne','Z'+Math.max(1,pwrZone(r.avgPwr))],['Énergie',Math.round(r.avgPwr*r.t/1000)+' kJ']],220,58)])}:null,
 r.laps&&r.laps.length?{label:'Circuits',icon:'flag',sub:r.laps.length+' circuits',open:()=>listView({title:'Circuits',items:()=>r.laps.map((l,i)=>({label:hms(l.t),sub:'Circuit '+(i+1)+(l.d>20?' · '+U.d(l.d)+' '+U.du():'')+(l.hr?' · '+l.hr+' bpm':''),icon:'flag'}))})}:null,
 r.setLog&&r.setLog.length?{label:'Séries',icon:'dumbbell',open:()=>listView({title:'Séries',items:()=>r.setLog.map((s,i)=>({label:s.r+' rép. · '+U.w(s.kg),sub:'Série '+(i+1),icon:'dumbbell'}))})}:null,
 r.climbs&&r.climbs.length?{label:'Voies',icon:'mountain',open:()=>listView({title:'Voies',items:()=>r.climbs.map((c,i)=>({label:c.g+' · '+c.r,sub:'Voie '+(i+1)+' · '+hms(c.t),icon:'mountain',ic:c.r==='Terminé'?'#34c759':'#ff8a00'}))})}:null,
 r.drills&&r.drills.length?{label:'Exercices',icon:'swim',open:()=>listView({title:'Exercices',items:()=>r.drills.map((c,i)=>({label:Math.round(c.d)+' m',sub:hms(c.t),icon:'swim'}))})}:null,
 r.trk&&r.trk.length>2?{label:'Carte',icon:'map',open:()=>pagesView([()=>hd('Carte')+svg(trkSVG(r.trk))])}:null,
 r.trk&&r.trk.length>2&&prof(r.key).fam!=='swim'?{label:"Profil d'altitude",icon:'mountain',open:()=>pagesView([()=>elevHTML(r.trk,r.asc||0,r.desc||0,r.trk[r.trk.length-1][2])])}:null,
 {label:'Supprimer',icon:'trash',ic:'#ff5a52',hide:!S.d.hist.includes(r),act(){push(confirmView("Supprimer l'activité ?",()=>{S.d.hist=S.d.hist.filter(x=>x!==r);log('Activité supprimée');fresh?home():popN(3)}))}}]})}
function statsList(r){const f=prof(r.key).fam,L=[['Temps',hms(r.t)]];if(r.dist)L.push(['Distance',U.d(r.dist)+' '+U.du()]);if(r.dist&&(f==='run'||f==='foot'))L.push(['Allure moy.',U.pace(r.t/(r.dist/1000))+' '+U.pu()]);if(r.dist&&f==='swim')L.push(['Allure moy.',p100(r.t/(r.dist/100))+' /100 m']);if(r.dist&&f!=='swim')L.push(['Vitesse moy.',U.spd(r.dist/r.t)+' '+U.su()]);L.push(['Calories',r.cal+' kcal'],['FC moyenne',(r.avgHr||'--')+' bpm'],['FC maximale',(r.maxHr||'--')+' bpm']);if(r.avgCad)L.push(['Cadence moy.',r.avgCad+' ppm']);if(r.dyn)L.push(['Longueur de foulée',f1(r.dyn[0],2)+' m'],['Oscillation verticale',f1(r.dyn[1])+' cm'],['Temps de contact',Math.round(r.dyn[2])+' ms']);if(r.avgPwr)L.push(['Puissance moy.',r.avgPwr+' W']);if(r.asc)L.push(['Ascension totale',U.alt(r.asc)+' '+U.au()]);if(r.desc)L.push(['Descente totale',U.alt(r.desc)+' '+U.au()]);if(r.lengths)L.push(['Longueurs',r.lengths]);if(r.strokes)L.push(['Mouvements',Math.round(r.strokes)]);if(r.recHr)L.push(['FC de récupération',r.recHr+' bpm']);if(r.temp)L.push(['Température',U.t(r.temp)+'°']);L.push(["Charge d'exercice",r.load]);if(r.rpe)L.push(['Effort perçu',r.rpe+'/10']);if(r.feel)L.push(['Ressenti',r.feel]);
 return listView({title:'Statistiques',items:()=>L.map(x=>({label:String(x[1]),sub:x[0]}))})}
const segSub=s=>{const f=prof(s.key).fam;return hms(s.t)+(s.dist?' · '+U.d(s.dist)+' '+U.du():'')};
function segListView(r){return listView({title:'Segments',items:()=>r.segs.map(s=>({label:s.name,sub:segSub(s),icon:prof(s.key).i,ic:s.key==='trans'?'#9b9b9b':'#2fa8ff',open:()=>summaryView(s,false,true)}))})}

/* ---- Actions chaque seconde et chaque minute ---- */
function tickHook(now){if(A){A.tk=now;if(A.state==='paused'){if(!A.pz)A.pz=now;else if(now-A.pz>18e5){log('Arrêt depuis 30 minutes : enregistrement automatique');saveAct()}}else A.pz=0}
 if(S.nap&&now>=S.nap.end){napEnd();if(!scrOn)wake();signal('alert');showOvl(`<div class="alrt"><div style="color:#a970ff">${ic('bed',56)}</div><div style="font-size:30px">Fin de la sieste</div></div>`,{ms:6000,block:true})}
 if(S.d.steps>=S.d.goal&&!S.d.gDone&&S.hl.goalA!=='Désactivé'&&!(S.hl.goalA==='Hors activité'&&inAct())){S.d.gDone=true;if(!FF){signal('done');toast('Objectif de pas atteint','steps',2600)}log('Objectif de pas atteint')}}
function minuteHook(mn,d){const s=S.sys.sunA,o=sunT(d),al=(t,i)=>{log(t);signal('alert');if(!scrOn)wake();toast(t,i,4000)};if(s.rise.on&&mn===(o.rise-s.rise.v+1440)%1440)al('Lever du soleil à '+minToHM(o.rise),'sun');if(s.set.on&&mn===(o.set-s.set.v+1440)%1440)al('Coucher du soleil à '+minToHM(o.set),'sun');if(s.hour&&mn%60===0)al('Il est '+minToHM(mn),'clock');if(S.hl.recap&&mn===(S.sys.slStart-120+1440)%1440)al('Récapitulatif : Body Battery '+Math.round(S.d.bb),'bolt')}

/* ---- Panneau : triathlon et événements simulés ---- */
function triPanel(){document.querySelectorAll('#tri button').forEach(b=>b.classList.toggle('on',b.dataset.f===S.triF));const el=document.getElementById('trio');if(el){const F=TRIF[S.triF];el.textContent=A&&A.M&&!A.M.adhoc?'Segment '+(A.M.i+1)+'/'+A.M.plan.length+' : '+A.P.n:`${U.d(F.swim)} km de nage, ${U.d(F.bike,0)} km de vélo, ${U.d(F.run,1)} km à pied`}}
function skipLeg(){if(!A||A.state!=='run'||!A.M||A.M.adhoc){log('Démarrez un triathlon pour changer de segment');return}const M=A.M,a=A,n=M.segs.length;if(M.i>=M.plan.length-1&&a.reach){log('Dernier segment terminé : START puis Enregistrer');return}
 FF=true;try{for(let i=0;i<90000&&A===a&&!a.reach;i++)simSecond()}finally{FF=false}
 if(A===a&&M.i<M.plan.length-1){nextLeg(false)}else if(M.segs.length>n)legBanner(a,true);else log('Dernier segment terminé : START puis Enregistrer');log('Segment '+a.P.n+' : '+(a.dist>100&&a.key!=='trans'?U.d(a.dist)+' '+U.du()+' en ':'')+hms(a.t));if(cur().isAct)refresh();triPanel();save()}
function simFall(){if(!A||A.state!=='run'||!A.P.gps||S.safe.off.includes(A.key)){log("Chute ignorée : la détection d'incident n'agit que pendant une activité GPS où elle est activée");return}log('Incident détecté');push(assistView('Incident détecté'),'fade')}

