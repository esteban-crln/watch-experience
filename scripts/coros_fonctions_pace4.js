/* ===== coros-fonctions-pace4 : triathlon, multisport et modes à étapes =====
   Comportements repris de l'aide COROS (Triathlon, Multisport, Strength, Pool Swim, Ski, Jump Rope,
   Hybrid Fitness, Dial Press). Le dessin exact de ces écrans n'est pas documenté : il est approché. */
const bigV=(top,fs,t,c)=>`<div class="cen" style="top:${top}px;font-size:${fs}px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;color:${c||'#fff'}">${t}</div>`;
const smV=(top,t,c)=>`<div class="cen" style="top:${top}px;font-size:18px;font-weight:500;color:${c||'#aeaeb2'}">${t}</div>`;
const kvV=(top,rows)=>`<div class="kvs" style="top:${top}px;left:58px;right:58px;font-size:18px;gap:4px 10px">${rows.map(([a,b,c])=>`<span>${a}</span><b${c?` style="color:${c}"`:''}>${b}</b>`).join('')}</div>`;
/* La natation se lit en mètres et par 100 m, les autres sports en km. */
const isSw=m=>m.k==='swim';
const dTxt=(d,m)=>isSw(m)?`${thou(imp()?d/.9144:d)} ${imp()?'yd':'m'}`:`${fD(d)} ${uD()}`;
const swP=spk=>{const v=Math.round(spk/10*(imp()?.9144:1));return!isFinite(spk)||v<=0||v>600?'--:--':`${Math.floor(v/60)}:${pad(v%60)}`};
const swU=()=>imp()?'/100yd':'/100m';
function avgTxt(t,d,m){if(d<5||t<1)return'--';return isSw(m)?`${swP(t/d*1000)} ${swU()}`:m.c==='bike'||m.k==='ski'?`${fS(d/t)} ${uS()}`:`${fP(t/d*1000)} ${uP()}`}

/* --- Triathlon et Multisport : suite de sports séparés par des transitions --- */
const SEQ_DEF={tri:['ows','bike','run'],multi:['run','bike']};
const TRI_OPT=['run','bike','ows','pool'];
const MULTI_OPT=['run','indoor','trail','track','walk','hike','bike','gravel','ibike','mtb','ows','pool','flat','rowing','xc','str','gpsc','gymc','irow','rope'];
const SEQ_MAX=5;
const sName=id=>({ows:'Eau libre',pool:'Piscine'}[id]||MODE[id].n);
const seqOf=m=>{const s=MS(m.id);if(!Array.isArray(s.seq)||!s.seq.length)s.seq=SEQ_DEF[m.id].slice();return s.seq};
const seqNext=T=>T.i+1<T.seq.length?T.i+1:T.rep?0:-1;
const seqSum=k=>A.tri?A.tri.segs.reduce((a,x)=>a+x[k],0)+A[k]:A[k];
function seqItems(m,L){const s=MS(m.id),q=seqOf(m);L[0].v=q.map(sName).join(' › ');
 if(m.id==='multi')L.push(LINK('Activité',()=>SeqEdit(m),null,null,`${q.length} activités`),TG('Répéter',()=>!!s.rep,x=>s.rep=x));
 L.push(TG('Alertes d\'activité',()=>s.alOn!==false,x=>s.alOn=x));
 if(m.id==='tri')L.push(LINK('Personnalisé',()=>List('Personnalisé',()=>q.map((_,i)=>CH(`Sport ${i+1}`,TRI_OPT.map(id=>[id,sName(id)]),()=>q[i],x=>q[i]=x))),null,null,'Choisir les 3 sports'))}
function SeqEdit(m){const q=seqOf(m),pick=f=>List('Activité',()=>MULTI_OPT.map(id=>({t:sName(id),go:()=>{f(id);save();pop()}})));
 return List('Activité',()=>{const L=q.map((id,i)=>({t:`${i+1}. ${sName(id)}`,go:()=>push(List(sName(q[i]),()=>{const K=[{t:'Remplacer',go:()=>{pop();push(pick(x=>q[i]=x))}}];if(q.length>2)K.push({t:'Supprimer',go:()=>{q.splice(i,1);save();pop()}});return K}))}));
  if(q.length<SEQ_MAX)L.push({t:'Ajouter une activité',go:()=>push(pick(x=>q.push(x)))});return L})}
function startSeq(m){const s=MS(m.id);seqSeg({m,seq:seqOf(m).slice(),i:0,rep:m.id==='multi'&&!!s.rep,segs:[],n:0},0,null);
 stack=[FACE];push(ActView());fb('alert');toast(`Départ : ${sName(A.m.id)}`,1400);lastIn=Date.now();refreshPanel();modeStart()}
/* Crée l'activité du sport n° i de la suite T, en gardant la FC et l'itinéraire du sport précédent. */
function seqSeg(T,i,prev){T.i=i;A=mkA(MODE[T.seq[i]]);A.tri=T;A.label=`${T.m.n} · ${sName(A.m.id)}`;A.route=null;
 if(prev){A.hr=prev.hr;if(prev.route){A.route=prev.route;A.rd0=(prev.rd0||0)-prev.dist;A.rA=prev.alt;A.alt=prev.alt;A.x=prev.x;A.y=prev.y;A.trk=[[prev.x,prev.y]]}}
 modeInit()}
function toTrans(){const T=A.tri,p=A,to=seqNext(T);if(to<0)return;if(OV)closeOv();p.paused=false;T.segs.push(p);T.n++;
 A=mkA({...T.m,k:'gym'});A.tri=T;A.route=null;A.hr=p.hr;A.trans={n:T.n,to};A.label=`${T.m.n} · Transition ${T.n}`;popTo(2);fb('alert');refreshPanel()}
function nextSport(){const T=A.tri,x=A;T.segs.push(x);seqSeg(T,x.trans.to,T.segs[T.segs.length-2]);A.hr=x.hr;popTo(2);fb('alert');toast(`Départ : ${sName(A.m.id)}`,1400);refreshPanel();modeStart()}
/* Retour pendant la transition : elle est annulée et son temps est rendu au sport précédent. */
function prevSport(){const T=A.tri,x=A,dt=x.t;A=T.segs.pop();T.n--;const d=A.spd*dt;A.t+=dt;A.tt+=x.tt;A.dist+=d;A.hs+=A.hr*dt;A.cs+=A.cad*dt;A.ps+=A.pw*dt;A.z[zoneOf(A.hr)]+=dt;A.lap.h+=A.hr*dt;A.lap.p+=A.pw*dt;A.kcal+=x.kcal;A.trimp+=x.trimp;
 draw(true);fb('alert');toast(`Retour : ${sName(A.m.id)}`,1400);refreshPanel()}
function SeqMenu(){const T=A.tri;const v=List('',()=>[{t:'Transition',v:`Suivant : ${sName(T.seq[seqNext(T)])}`,st:true,c:'#30d158',go:toTrans},{t:'Pause',st:true,c:'#ffd60a',go:()=>{pop();pauseA()}},{t:'Pages de données',go:()=>pop()}],
 {head:()=>`<div class="bk" style="height:104px"></div><div class="cen" style="top:30px;z-index:5"><div style="font-size:18px;font-weight:600;color:${CC_[A.m.c]}">${esc(sName(A.m.id))}</div><div style="font-size:20px;margin-top:2px">${fT(A.t)} · ${dTxt(A.dist,A.m)}</div></div>`,cy:172});
 v.back=()=>pop();v.backLong=()=>push(Toolbox());return v}
function transHTML(){const T=A.tri,nx=MODE[T.seq[A.trans.to]],pv=T.segs[T.segs.length-1];
 return smV(46,`Transition ${A.trans.n}`,'#ffd60a')+bigV(76,68,fT(A.t))+smV(148,`Total ${fT(seqSum('t'))} · <span style="color:#ff453a">${Math.round(A.hr)}</span>`)
  +`<div class="cen" style="top:180px;display:flex;justify-content:center;align-items:center;gap:8px;font-size:24px;font-weight:600;color:${CC_[nx.c]}"><span style="width:26px;height:26px">${svg(nx.ic)}</span>${esc(sName(nx.id))}</div>`
  +`<div class="cen" style="top:220px;font-size:15px;line-height:1.3;color:#8e8e93">Molette : démarrer<br>Retour : ${esc(sName(pv.m.id))}</div>`}
/* Options de pause › Changer d'activité : la suite est enregistrée comme un Multisport. */
function ChangeAct(){return List('Changer d\'activité',()=>MULTI_OPT.filter(id=>id!==A.m.id).map(id=>({t:sName(id),ic:MODE[id].ic,c:CC_[MODE[id].c],go:()=>{const p=A;let T=p.tri;if(!T)T=p.tri={m:MODE.multi,seq:[p.m.id],i:0,rep:false,segs:[],n:0};
 T.segs.push(p);T.seq.push(id);seqSeg(T,T.seq.length-1,p);popTo(2);fb('alert');toast(`Départ : ${sName(id)}`,1400);refreshPanel();modeStart()}})),{glyph:1})}

/* --- Étapes propres à certains modes --- */
const PARTS=['Corps entier','Épaules','Poitrine','Dos','Abdominaux','Jambes et hanches','Bras'];
const HST=[['SkiErg',240],['Sled Push',150],['Sled Pull',180],['Burpees sautés',260],['Rameur',250],['Marche du fermier',120],['Fentes lestées',260],['Wall Balls',300]];
const HTEST=[{n:'Course 1 km',run:1},{n:'50 burpees'},{n:'100 fentes'},{n:'Rameur 1 km'},{n:'30 pompes'},{n:'100 wall balls'}];
const hyOf=()=>{const s=MS('hyb');return s.hy=s.hy||{mode:'',fmt:'solo',st:HST.map(()=>true),auto:true,rest:'man',rv:60}};
function hyPlan(){const h=hyOf();if(h.mode==='test')return HTEST.map(x=>({...x}));if(h.mode==='train')return[{n:'Événement 1'}];
 const L=[];HST.forEach(([n,w],i)=>{if(h.fmt==='relay'&&!h.st[i])return;if(L.length&&h.fmt==='relay')L.push({n:'Repos',rest:1});L.push({n:'Course 1 km',run:1},{n,w})});return L}
function modeInit(){const m=A.m;
 if(m.id==='str')A.str={part:PARTS[0],rep:0,t0:0,rest:false,r0:0,al:false,sets:[]};
 if(m.pool)A.pool={rest:false,auto:false,drill:false,t0:0,d0:0,r0:0,st:0,sets:[]};
 if(m.k==='ski'){A.alt=A.alt0=1850;A.ski={down:true,alt:1850,top:1850,t0:0,d0:0,v0:1850,h0:0,nD:1,nU:0,runs:[]}}
 if(m.id==='rope')A.rope={j:0,v:126,max:0,c:0,best:0,stops:0,off:0};
 if(m.id==='hyb')A.hy={ev:hyPlan(),i:0,t0:0,d0:0,h0:0,n:1,fin:false,done:[]}}
const modeStart=()=>{if(A.str)push(PartSel())};
function PartSel(){return List('Zone musculaire',()=>PARTS.map(p=>({t:p,ck:A.str.part===p,go:()=>{A.str.part=p;pop();if(A.paused)resume()}})))}
/* Avance les étapes du mode et rend l'allure de base à simuler (0 = sur place). */
function modeStep(dt,base,nb){A.hrx=0;
 if(A.str){const X=A.str;if(X.rest){A.hrx=-22;const r=A.s.restA;if(r&&r.on&&!X.al&&A.t-X.r0>=r.v){X.al=true;fireA('#30d158','clock','Repos terminé',fT(r.v),'Retour : série suivante')}}else X.rep+=dt/3}
 if(A.pool){const P=A.pool,st=S.sim.still;if(st&&!P.rest&&!P.drill){poolEnd();P.auto=P.rest}else if(!st&&P.rest&&P.auto)poolGo();
  if(P.rest){A.hrx=-20;return 0}if(P.drill)return 0;P.st+=A.spd*dt*.72}
 if(A.ski){const K=A.ski;if(S.sim.still)return base;const auto=A.s.skiAuto!==false;
  if(K.down){K.alt=Math.max(900,K.alt-A.spd*.17*dt);if(auto&&K.v0-K.alt>=320)skiFlip();else return nb}
  else{K.alt=Math.min(K.top,K.alt+2.4*dt);if(auto&&K.alt>=K.top)skiFlip()}
  return A.ski.down?nb:385}
 if(A.rope){const R=A.rope;if(S.sim.still||R.off>0||(A.iv&&!A.iv.done&&A.iv.ph[A.iv.i].k==='rest')){if(R.off>0)R.off-=dt;R.v=0;return 0}
  if(!R.v)R.v=126;R.v=clamp(R.v+nz()*4+(126-R.v)*.1,96,168);const n=R.v/60*dt;R.j+=n;R.c+=n;R.max=Math.max(R.max,R.v);R.best=Math.max(R.best,R.c);if(R.c>40&&Math.random()<dt/60){R.stops++;R.c=0;R.off=2}}
 if(A.hy&&!A.hy.fin){const H=A.hy,e=H.ev[H.i],h=hyOf(),t=A.t-H.t0;
  if((h.mode==='race'&&h.auto&&(e.run?A.dist-H.d0>=1000:e.w&&t>=e.w))||(e.rest&&e.w&&t>=e.w))hyNext();
  const c=A.hy.fin?null:H.ev[H.i];if(c&&c.rest)A.hrx=-20;return c&&c.run?S.sim.pace:0}
 return base}
const avgHR=(t0,h0)=>A.t>t0?(A.hs-h0)/(A.t-t0):A.hr;
/* Musculation : Retour termine la série (repos), puis lance la suivante. */
function strNext(){const X=A.str;if(X.rest){X.rest=false;X.rep=0;X.t0=A.t;X.h0=A.hs;fb('alert');toast(`Série ${X.sets.length+1}`,1200);draw(true);return}
 if(A.t-X.t0<2){toast('Série trop courte',900);return}
 X.sets.push({n:X.part,rep:Math.round(X.rep),kg:S.strKg||20,t:A.t-X.t0,d:0,hr:avgHR(X.t0,X.h0||0)});X.rest=true;X.al=false;X.r0=A.t;doLap('man',true);fb('alert');push(SetEdit(X.sets[X.sets.length-1],X.sets.length))}
function SetEdit(x,n){const v=List(`Série ${n}`,()=>[{t:'Valider',st:true,c:'#30d158',go:()=>pop()},NM('Répétitions',{get:()=>x.rep,set:y=>x.rep=y,min:0,max:200}),NM('Poids',{get:()=>x.kg,set:y=>{x.kg=y;S.strKg=y},min:0,max:300,fast:5,unit:'kg'})]);
 v.enter=()=>{v.t=setInterval(()=>{if(cur()===v&&Date.now()-lastIn>5000){clearInterval(v.t);pop()}},500)};v.leave=()=>clearInterval(v.t);v.back=()=>pop();return v}
function strHTML(){const X=A.str,l=X.sets[X.sets.length-1];if(X.rest)return smV(50,'Repos','#30d158')+bigV(78,70,fT(A.t-X.r0))+kvV(158,[['Série '+X.sets.length,`${l.rep} × ${l.kg} kg`],['FC',Math.round(A.hr),'#ff453a']])+smV(222,'Retour : série suivante','#8e8e93').replace('18px','15px');
 return smV(50,`Série ${X.sets.length+1} · ${esc(X.part)}`,'#bf5af2')+bigV(76,78,Math.floor(X.rep))+smV(154,'répétitions')+kvV(182,[['Temps',fT(A.t-X.t0)],['FC',Math.round(A.hr),'#ff453a']])}
/* Piscine : Retour termine la série (repos) puis repart ; un arrêt est détecté comme un repos. */
function poolEnd(){const P=A.pool,t=A.t-P.t0,d=A.dist-P.d0;if(t<2){toast('Série trop courte',900);return}
 P.sets.push({n:P.drill?'Éducatifs':`Série ${P.sets.length+1}`,t,d,hr:avgHR(P.t0,P.h0||0)});P.rest=true;P.auto=false;P.r0=A.t;A.page=0;A.hp=-1;doLap('man',true);fb('alert')}
function poolGo(){const P=A.pool;P.rest=P.auto=false;P.t0=A.t;P.d0=A.dist;P.h0=A.hs;A.page=0;A.lap={t0:A.t,d0:A.dist,h:0,p:0};fb('alert');toast('Reprise',900)}
function poolNext(){const P=A.pool;if(P.rest){poolGo();return}
 if(P.drill){push(Picker('Distance des éducatifs',{get:()=>100,set:x=>{A.dist+=x;poolEnd()},min:0,max:2000,step:25,unit:'m'}));return}poolEnd()}
function poolHTML(){const P=A.pool,l=P.sets[P.sets.length-1];if(!P.rest)return smV(60,'Éducatifs','#ffd60a')+bigV(92,70,fT(A.t-P.t0))+kvV(178,[['Total',dTxt(A.dist,A.m)],['FC',Math.round(A.hr),'#ff453a']])+smV(230,'Retour : fin de série','#8e8e93').replace('18px','15px');
 return smV(46,'Repos','#40a9ff')+bigV(74,66,fT(A.t-P.r0))+kvV(148,[[l.n,dTxt(l.d,A.m)],['Temps',fT(l.t)],['Allure',avgTxt(l.t,l.d,A.m),'#40a9ff'],['FC',Math.round(A.hr),'#ff453a']])}
const poolLen=()=>A.s.pool||25;
/* Ski et snowboard : descentes et remontées détectées automatiquement (ou avec Retour). */
function skiFlip(){const K=A.ski,t=A.t-K.t0;if(t<2)return;K.runs.push({n:K.down?`Descente ${K.nD}`:`Remontée ${K.nU}`,t,d:A.dist-K.d0,hr:avgHR(K.t0,K.h0),x:`${K.down?'−':'+'}${fE(Math.abs(K.alt-K.v0))} ${uE()}`});
 K.down=!K.down;if(K.down)K.nD++;else K.nU++;K.t0=A.t;K.d0=A.dist;K.v0=K.alt;K.h0=A.hs;doLap('ski',true);fb('alert');toast(K.down?`Descente ${K.nD}`:`Remontée ${K.nU}`,1400)}
function skiHTML(){const K=A.ski,c=K.down?'#111':'#fff',g=K.down?'#555':'#aeaeb2';
 return`<div class="${K.down?'skd':''}" style="position:absolute;inset:0;background:${K.down?'#f4f4f6':'#000'}"></div>`+smV(48,K.down?`Descente ${K.nD}`:`Remontée ${K.nU}`,K.down?'#0a62c4':'#64d2ff')+bigV(74,74,fS(A.spd),c)+smV(150,uS(),g)
  +`<div class="kvs" style="top:178px;left:62px;right:62px;font-size:18px"><span style="color:${g}">Dénivelé</span><b style="color:${c}">${fE(Math.abs(K.alt-K.v0))} ${uE()}</b><span style="color:${g}">Temps</span><b style="color:${c}">${fT(A.t-K.t0)}</b><span style="color:${g}">FC</span><b style="color:#e0362c">${Math.round(A.hr)}</b></div>`}
function ropeHTML(){const R=A.rope;return smV(50,'Sauts','#bf5af2')+bigV(76,72,thou(R.j))+smV(150,`${Math.round(R.v)} sauts/min`)+kvV(178,[['Vitesse max',Math.round(R.max)],['Sauts continus',Math.floor(R.c)],['Arrêts',R.stops]])}
/* Fitness hybride */
function hyItems(L){const h=hyOf();L.push(CH('Mode',[['race','Course'],['train','Entraînement'],['test','Test']],()=>h.mode||'race',x=>h.mode=x));
 if((h.mode||'race')==='race'){L.push(CH('Format',[['solo','Individuel'],['duo','Duo'],['relay','Relais']],()=>h.fmt,x=>h.fmt=x));
  if(h.fmt==='relay')L.push(LINK('Stations',()=>List('Stations',()=>HST.map(([n],i)=>TG(n,()=>h.st[i],x=>{if(!x&&h.st.filter(Boolean).length<2){toast('Une station au minimum');return}h.st[i]=x}))),null,null,`${h.st.filter(Boolean).length} sur 8`));
  L.push(CH('Transitions',[['a','Automatiques'],['m','Manuelles','Avec Retour']],()=>h.auto?'a':'m',x=>h.auto=x==='a'))}
 if(h.mode==='train'){L.push(CH('Repos',[['cont','Continu','Sans repos'],['fix','Fixe'],['man','Manuel','Avec Retour']],()=>h.rest,x=>h.rest=x));if(h.rest==='fix')L.push(NM('Durée du repos',{get:()=>h.rv,set:x=>h.rv=x,min:10,max:600,step:10,fast:3,fmt:fT}))}}
const HyMode=()=>List('Fitness hybride',()=>[['race','Course','8 stations et 8 × 1 km'],['train','Entraînement','Étapes libres'],['test','Test','6 épreuves fixes']].map(([k,n,d])=>({t:n,v:d,go:()=>{hyOf().mode=k;save();pop()}})));
function hyNext(man){const H=A.hy,h=hyOf();if(H.fin)return;const e=H.ev[H.i],t=A.t-H.t0,d=A.dist-H.d0;if(man&&t<2)return;const bk={i:H.i,t0:H.t0,d0:H.d0,h0:H.h0,n:H.n,len:H.ev.length};
 H.done.push({n:e.n,t,d,hr:avgHR(H.t0,H.h0),x:e.run?avgTxt(t,d,MODE.run):'',tr:!!e.rest});
 if(h.mode==='train'){if(e.rest||h.rest==='cont')H.ev.push({n:`Événement ${++H.n}`});else H.ev.push({n:'Repos',rest:1,w:h.rest==='fix'?h.rv:0})}
 H.i++;H.t0=A.t;H.d0=A.dist;H.h0=A.hs;doLap('hy',true);
 if(H.i>=H.ev.length){H.fin=true;pauseA();fireA('#30d158','check','Parcours terminé',fT(A.t),'Terminez avec la molette');return}
 const q=H.ev[H.i];fireA(q.rest?'#30d158':q.run?'#ff6a3d':'#bf5af2',q.rest?'pause':q.run?'run':'gym',q.n,'',man?'Retour : étape précédente':'');
 if(man)OV.key=k=>{if(k==='back'){H.done.pop();H.ev.length=bk.len;Object.assign(H,{i:bk.i,t0:bk.t0,d0:bk.d0,h0:bk.h0,n:bk.n});toast('Étape annulée',1200)}closeOv()}}
function hyHTML(){const H=A.hy;if(H.fin)return smV(80,'Parcours terminé','#30d158')+bigV(116,64,fT(A.t));const e=H.ev[H.i],nx=H.ev[H.i+1];
 return smV(46,esc(e.n),e.rest?'#30d158':e.run?'#ff6a3d':'#bf5af2')+bigV(72,66,fT(A.t-H.t0))+kvV(146,[e.run?['Allure',`${A.spd>.3?fP(A.pace):'--:--'} ${uP()}`,'#40a9ff']:['Étape',hyOf().mode==='train'?String(H.i+1):`${H.i+1} / ${H.ev.length}`],['FC',Math.round(A.hr),'#ff453a'],['Total',fT(A.t)]])+smV(236,nx?`Suivant : ${esc(nx.n)}`:'Retour : étape suivante','#8e8e93').replace('18px','15px')}
/* Page principale du mode, affichée avant les pages de données. */
const modePage=()=>A.str?strHTML:A.ski?skiHTML:A.rope?ropeHTML:A.hy?hyHTML:A.pool&&(A.pool.rest||A.pool.drill)?poolHTML:null;
const modeLap=()=>{if(A.str)strNext();else if(A.pool)poolNext();else if(A.ski)skiFlip();else if(A.hy)hyNext(true);else return false;draw(true);return true};
/* Étapes déjà enregistrées d'une activité : séries, descentes, stations. */
function stepsOf(a){const keep=A;A=a;let L=null;
 if(a.str){L=a.str.sets.map(x=>({...x,x:`${x.rep} × ${x.kg} kg`}));if(!a.str.rest&&a.t-a.str.t0>2)L.push({n:a.str.part,t:a.t-a.str.t0,d:0,hr:a.hr,x:`${Math.round(a.str.rep)} × ${S.strKg||20} kg`})}
 else if(a.pool){L=a.pool.sets.slice();if(!a.pool.rest&&a.t-a.pool.t0>2)L.push({n:a.pool.drill?'Éducatifs':`Série ${L.length+1}`,t:a.t-a.pool.t0,d:a.dist-a.pool.d0,hr:avgHR(a.pool.t0,a.pool.h0||0)});L=L.map(x=>({...x,x:avgTxt(x.t,x.d,a.m)}))}
 else if(a.ski){const K=a.ski;L=K.runs.slice();if(a.t-K.t0>2)L.push({n:K.down?`Descente ${K.nD}`:`Remontée ${K.nU}`,t:a.t-K.t0,d:a.dist-K.d0,hr:avgHR(K.t0,K.h0),x:`${K.down?'−':'+'}${fE(Math.abs(K.alt-K.v0))} ${uE()}`})}
 else if(a.hy){const H=a.hy;L=H.done.slice();if(!H.fin&&a.t-H.t0>2)L.push({n:H.ev[H.i].n,t:a.t-H.t0,d:a.dist-H.d0,hr:avgHR(H.t0,H.h0),x:''})}
 A=keep;return L}
/* Assemble les sports d'un triathlon ou d'un multisport en une seule activité pour l'historique. */
function seqMerge(){const all=A.tri.segs.concat(A),sum=k=>all.reduce((a,x)=>a+x[k],0);
 return{m:A.tri.m,label:A.tri.m.n,o:{},t:sum('t'),dist:sum('dist'),hs:sum('hs'),hm:Math.max(...all.map(x=>x.hm)),gain:sum('gain'),kcal:sum('kcal'),trimp:sum('trimp'),cs:0,ps:0,pins:sum('pins'),nA:sum('nA'),hr:A.hr,z:A.z.map((_,i)=>all.reduce((a,x)=>a+x.z[i],0)),laps:[],
  segs:all.map(x=>x.trans?{n:`Transition ${x.trans.n}`,t:x.t,d:0,hr:x.t?x.hs/x.t:x.hr,x:'',tr:true}:{n:sName(x.m.id),m:x.m.id,t:x.t,d:x.dist,hr:x.t?x.hs/x.t:x.hr,x:avgTxt(x.t,x.dist,x.m)})}}

/* --- Menus de pause --- */
function LapsV(){return List('Tours',()=>{const st=stepsOf(A);if(st&&st.length)return st.map(x=>({t:`${x.n} · ${fT(x.t)}`,v:[x.d>5?dTxt(x.d,A.m):'',x.x,`${Math.round(x.hr)} bpm`].filter(Boolean).join(' · '),go:()=>pop()}));
 const L=A.laps.slice(),l=A.lap,t=A.t-l.t0;if(t>2)L.push({t,d:A.dist-l.d0,hr:l.h/t});return L.length?L.map((x,i)=>({t:`${i+1} · ${fT(x.t)}`,v:`${x.d>5?dTxt(x.d,A.m)+' · '+avgTxt(x.t,x.d,A.m)+' · ':''}${Math.round(x.hr)} bpm`,go:()=>pop()})):[{t:'Aucun tour',go:()=>pop()}]})}
function DetailsV(){return Info('Détails',kvV(62,[['Temps',fT(A.t)],['Distance',dTxt(A.dist,A.m)],['Moyenne',avgTxt(A.t,A.dist,A.m),'#40a9ff'],['FC moy.',A.t?Math.round(A.hs/A.t):'--','#ff453a'],['FC max',Math.round(A.hm)||'--','#ff453a'],['Calories',`${Math.round(A.kcal)} kcal`],['Charge',Math.round(liveTL())]].concat(A.tri?[['Total',fT(seqSum('t'))]]:[])))}
const phTxt=p=>p.t==='time'?fT(p.v):p.t==='dist'?`${fD(p.v)} ${uD()}`:p.t==='reps'?`${p.v} sauts`:'Libre';
const phName=p=>p.n+(p.r?` ${p.r}`:'');
function jumpPh(i){const I=A.iv;doLap('iv',true);I.i=i;I.done=false;I.late=false;I.t0=A.t;I.d0=A.dist;I.j0=A.rope?A.rope.j:0;if(A.paused)resume();else popTo(2);toast(phName(I.ph[i]),1400)}
function ViewWk(){const I=A.iv,a=Math.max(0,Math.min(I.i,I.ph.length-1)-10);return List('Entraînement',()=>I.ph.slice(a,a+30).map((p,j)=>({t:phName(p),v:phTxt(p)+(a+j===I.i&&!I.done?' · en cours':''),go:()=>jumpPh(a+j)})),{sel:I.i-a})}
const canLater=()=>!A.tri&&['run','walk','bike','trail','hike'].includes(A.m.id);
const laterIt=()=>({t:'Reprendre plus tard',go:()=>{if(OV)closeOv();susp=A;A=null;stack=[FACE];draw(true);toast('Activité mise de côté',1500);refreshPanel()}});
const wkIt=()=>({t:'Voir l\'entraînement',v:'Changer d\'étape',go:()=>push(ViewWk())});
const laneTxt=s=>`Couloir ${s.lane} · ${s.trk||400} m`;
const PINS=['Repère vocal','Eau','Ravitaillement','Toilettes','Point de vue','Danger'];
function PinV(){return List('Repères',()=>PINS.map((p,i)=>({t:p,ic:i?'pin':'mic',c:i?'#ff9f0a':'#5e5ce6',go:()=>{A.pins++;pop();toast(i?`Repère : ${p}`:'Repère vocal enregistré',1400,'pin')}})))}

/* --- Itinéraires : altitude du parcours et alertes de côte --- */
/* Profil remis à l'échelle pour que le dénivelé cumulé soit celui annoncé par l'itinéraire. */
const profOf=R=>{if(!R.pf){const up=R.prof.reduce((a,x,i,P)=>a+(i?Math.max(0,x-P[i-1]):0),0)||1,k=R.g/up;R.pf=R.prof.map(x=>R.prof[0]+(x-R.prof[0])*k)}return R.pf};
const profAt=(R,d)=>{const P=profOf(R),n=P.length-1,x=((d%R.d)+R.d)%R.d/R.d*n,i=Math.min(n-1,Math.floor(x));return P[i]+(P[i+1]-P[i])*(x-i)};
function hills(R){if(R.hl)return R.hl;const P=profOf(R),st=R.d/(P.length-1),L=[];
 for(const up of[1,-1]){let i=0;while(i<P.length-1){if((P[i+1]-P[i])*up<=0){i++;continue}let j=i+1,top=j;while(j<P.length-1&&(P[top]-P[j])*up<4){j++;if((P[j]-P[top])*up>0)top=j}
  const g=(P[top]-P[i])*up,len=(top-i)*st;if(g>=6)L.push({d:i*st,len,g,up,p:g/len});i=Math.max(top,i+1)}}
 return R.hl=L}
const routeD=()=>A.dist-(A.rd0||0);
function checkHills(){const n=A.s.nav;if(!A.route||n.hill===false)return;const R=A.route,d=routeD()%R.d,min=A.m.k==='trail'?.03:.02;
 const h=hills(R).find(x=>x.p>=min&&d>=x.d&&d<x.d+Math.min(200,x.len));if(!h){return}const k=Math.floor(routeD()/R.d)+':'+h.d+h.up;if(A.hk===k)return;A.hk=k;
 fireA(h.up>0?'#ff9f0a':'#40a9ff',h.up>0?'up':'down',h.up>0?'Montée':'Descente',`${fD(h.len)} ${uD()}`,`${h.up>0?'D+':'D−'} ${fE(h.g)} ${uE()} · pente ${dec(h.p*100,1)} %`)}
function followRoute(i){const s=A.s;s.nav.route=i;A.route=ROUTES[i];A.rd0=A.dist;A.rA=A.alt;A.x=A.y=0;A.trk=[[0,0]];A.bts=false;save();home();push(ActView());A.hp=hPages().indexOf('map');draw(true);toast('Itinéraire chargé',1200,'route')}

/* --- Code d'accès, mode avion, alerte de mouvement, commandes vocales --- */
let worn=true;
function PinPad(title,done,lock){const v={k:'',s:0,bad:0,noSleep:!lock};const D=['1','2','3','4','5','6','7','8','9','⌫','0'];
 const add=i=>{v.s=i;const d=D[i];if(d==='⌫')v.k=v.k.slice(0,-1);else if(v.k.length<4)v.k+=d;draw(true);if(v.k.length===4){const c=v.k;setTimeout(()=>{if(v.k!==c)return;v.k='';if(done(c)===false){v.bad++;fb('alert');toast(v.bad>4?'Réinitialisez la montre depuis l\'app':'Code incorrect',1600,'lock');draw(true)}},220)}};
 v.render=()=>`<div class="v"><div class="ttl">${esc(title)}</div><div class="cen" style="top:50px;display:flex;justify-content:center;gap:14px">${[0,1,2,3].map(i=>`<i style="width:14px;height:14px;border-radius:50%;border:2px solid #aeaeb2;background:${i<v.k.length?'#fff':'none'}"></i>`).join('')}</div>${D.map((d,i)=>{const r=Math.floor(i/3),c=i%3;return`<div data-i="${i}" class="pd${i===v.s?' on':''}" style="left:${78+c*72}px;top:${100+r*48}px">${d}</div>`}).join('')}</div>`;
 v.rot=d=>{v.s=((v.s+d)%D.length+D.length)%D.length;draw(true)};v.press=()=>add(v.s);v.tap=add;
 if(lock){v.back=()=>{if(v.k){v.k=v.k.slice(0,-1);draw(true)}};v.act=v.actLong=v.backLong=v.long=()=>{}}
 return v}
function newPin(){push(PinPad('Nouveau code',a=>{pop();push(PinPad('Confirmer le code',b=>{pop();if(a!==b){toast('Codes différents',1600);return}S.set.pin=a;save();toast('Code activé',1300,'lock')}))}))}
function PassV(){return S.set.pin?List('Code d\'accès',()=>[TG('Verrouillage en activité',()=>S.set.pinAct!==false,x=>S.set.pinAct=x),{t:'Modifier le code',go:newPin},{t:'Désactiver',go:()=>{S.set.pin='';save();pop();toast('Code désactivé')}}]):List('Code d\'accès',()=>[{t:'Créer un code',v:'4 chiffres',go:()=>{pop();newPin()}}])}
function pinLock(){if(!S.set.pin||(inAct()&&S.set.pinAct===false)||cur().isLock)return;if(OV)closeOv();const v=PinPad('Code d\'accès',c=>{if(c!==S.set.pin)return false;const i=stack.indexOf(v);if(i>=0)stack.splice(i,1);draw(true);toast('Déverrouillé',900,'check')},true);v.isLock=true;push(v)}
function setAir(x){const s=S.set;if(x)s.airP={phone:s.phone,wifi:s.wifi};s.air=x;s.phone=x?false:s.airP?s.airP.phone:true;s.wifi=x?false:s.airP?s.airP.wifi:true;refreshPanel(true)}
const noAir=f=>()=>S.set.air?Info('Mode avion',`<div class="cen sm" style="top:112px;padding:0 50px;font-size:18px">Indisponible : le mode avion coupe le Bluetooth et le Wi-Fi.</div>`):f();
function moveAlert(){if(S.set.move===false||S.set.mode!=='daily'||inAct()||NAP||ringing){ptoast('Alerte de mouvement non affichée dans cet état');return}
 fb('alert');const soft=S.daily.steps>=10000;alertOv('#30d158','walk',soft?'Belle journée active':'C\'est l\'heure de bouger','',soft?'Une petite marche pour finir ?':'50 min sans bouger : marchez un peu',6000)}
const VOC=[['Start a run',()=>push(Pre(MODE.run))],['Open Hike',()=>push(Pre(MODE.hike))],['Start a timer for ten minutes',()=>{TM[0].d=600;TMR={i:0,end:Date.now()+600000,paused:0};push(TimerRun())}],['Set an alarm for 8pm',()=>{if(S.alarms.length<10)S.alarms.push({h:20,m:0,rep:'Une fois',on:true});save();push(Alarms())}],
 ['Turn on flashlight',()=>{const t=Torch();push(t);t.press()}],['Find My Phone',()=>push(FindPh())],['Check Sleep',()=>push(Pages([()=>WR.sleep()]))],['Check the weather',()=>push(Pages([()=>WR.wx()]))]];
const VOCA=[['Navigate Back to Start',()=>backStart()],['Leave a Voice Pin',()=>{A.pins++;toast('Repère vocal enregistré',1400,'pin')}],['Turn on flashlight',VOC[4][1]]];
function backStart(){A.bts=true;home();push(ActView());A.hp=hPages().indexOf('map');draw(true);toast('Retour au départ',1400,'route')}
function sayVoice(t){if(!OV||!OV.voice){ptoast('Maintenez d\'abord le bouton Action de la montre');return}const L=inAct()?VOCA:VOC,c=L.find(x=>x[0]===t);closeOv();if(!c||(inAct()&&A.trans)){toast('Commande non reconnue',1400);return}if(!inAct())home();c[1]()}
const vocHTML=()=>(inAct()?VOCA:VOC).map(([t])=>`<button class="btn" type="button" data-voc="${esc(t)}">« ${esc(t)} »</button>`).join('');
function WkSet(o,L,m){L.push(LINK('Voir',()=>List(o.label||'Entraînement',()=>buildIv(o.iv).map(p=>({t:phName(p),v:phTxt(p),go:()=>pop()})))),TG('Passage auto',()=>S.wkAuto!==false,x=>S.wkAuto=x),TG('Pause finale',()=>!!S.wkEnd,x=>S.wkEnd=x));
 const K=m.c==='bike'?['bike','gravel','ibike']:['run','track','trail','indoor'];L.push(CH('Mode',K.map(id=>[id,MODE[id].n]),()=>m.id,x=>o.nx=x,null,null,()=>{const x=o.nx;o.nx=null;if(x&&x!==m.id){pop();push(Pre(MODE[x],o))}}))}
const POOLS=[[25,'25 m'],[50,'50 m'],[33.3,'33,3 m'],[22.86,'25 yd'],[30.48,'33,3 yd']];
const poolCH=s=>CH('Longueur du bassin',POOLS.concat([['c','Personnalisée']]),()=>POOLS.some(p=>p[0]===s.pool)?s.pool:'c',x=>{if(x==='c')s.pool0=1;else s.pool=x},null,null,()=>{if(s.pool0){delete s.pool0;push(Picker('Longueur du bassin',{get:()=>Math.round(s.pool),set:x=>s.pool=x,min:15,max:150,unit:'m'}))}});
const trkCH=s=>CH('Longueur de piste',[[200,'200 m'],[300,'300 m'],[400,'400 m']],()=>s.trk||400,x=>s.trk=x);
/* Pression : unité et source choisies dans les réglages du baromètre. */
const prV=x=>Math.round((x+(S.set.pSrc==='st'?-13:0))*(S.set.pU==='mmHg'?.750062:1)),prU=()=>S.set.pU==='mmHg'?'mmHg':'hPa';
const BaroSet=()=>List('Baromètre',()=>[CH('Source des données',[['sea','Niveau de la mer'],['st','Pression locale']],()=>S.set.pSrc||'sea',x=>S.set.pSrc=x),CH('Plage affichée',[[6,'6 h'],[12,'12 h'],[18,'18 h'],[24,'24 h']],()=>S.set.pR||6,x=>S.set.pR=x),CH('Unité',[['hPa','hPa'],['mmHg','mmHg']],prU,x=>S.set.pU=x),TG('Alerte tempête',()=>S.set.storm,x=>S.set.storm=x)]);

