'use strict';
(async function(){
 const root=document.querySelector('#matches');if(!root)return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function statSide(match,key,side){
  const values=match.observations?.[key];const list=Array.isArray(values)?values:[values];
  for(const entry of list){const v=entry?.[side]?.value;if(v!==null&&v!==undefined)return v;}
  return null;
 }
 function show(v){return v===null||v===undefined?'—':v;}
 function render(matches){
  root.innerHTML='';
  if(!matches.length){root.innerHTML='<div class="empty">Δεν υπάρχουν ακόμη αγώνες από επαληθευμένες πηγές. Οι πάροχοι ελέγχονται ανεξάρτητα· δεν εμφανίζουμε εικονικά δεδομένα.</div>';return;}
  for(const m of matches){
   const el=document.createElement('article');el.className='match';
   const home=esc(m.homeName),away=esc(m.awayName),league=esc(m.competitionName||'Άγνωστο πρωτάθλημα');
   const sotHome=statSide(m,'shotsOnTarget','home'),sotAway=statSide(m,'shotsOnTarget','away');
   const cornersHome=statSide(m,'corners','home'),cornersAway=statSide(m,'corners','away');
   const score=typeof m.score==='object'?show(m.score.home)+ ' - '+show(m.score.away):show(m.score);
   el.innerHTML='<div class="match-main"><div class="league"><strong>'+esc(m.flag||'⚽')+' '+esc(m.country||'')+'</strong>'+league+'</div><div class="teams"><div>'+home+'</div><div>'+away+'</div></div><div class="score">'+esc(score)+'</div><div class="stat"><b>'+show(sotHome)+' : '+show(sotAway)+'</b><span>SOT</span></div><div class="stat"><b>'+show(cornersHome)+' : '+show(cornersAway)+'</b><span>Corners</span></div><div class="live">'+esc(show(m.minute))+'</div><div class="spark">›</div></div><div class="details"><div class="detail-grid"><div class="detail-card"><small>SOT γηπεδούχου / φιλοξενούμενου</small><b>'+show(sotHome)+' / '+show(sotAway)+'</b></div><div class="detail-card"><small>Corners</small><b>'+show(cornersHome)+' / '+show(cornersAway)+'</b></div><div class="detail-card"><small>Πηγές</small><b>'+esc((m.sources||[]).join(', ')||m.provider||'—')+'</b></div><div class="detail-card"><small>Κατάσταση δεδομένων</small><b>Μόνο επαληθευμένες τιμές</b></div></div></div>';
   el.querySelector('.match-main').addEventListener('click',()=>el.classList.toggle('open'));root.append(el);
  }
 }
 async function refresh(){
  try{
   const [live,coverage,status]=await Promise.all([fetch('/api/live',{cache:'no-store'}).then(r=>r.json()),fetch('/api/coverage',{cache:'no-store'}).then(r=>r.json()),fetch('/api/status',{cache:'no-store'}).then(r=>r.json())]);
   const ready=Object.values(status.providers||{}).filter(p=>p.role==='primary'&&p.enabled).length;
   const badge=document.querySelector('.demo');if(badge)badge.textContent=ready===4?'4/4 ΠΗΓΕΣ ΡΥΘΜΙΣΜΕΝΕΣ':ready+' / 4 ΠΗΓΕΣ ΡΥΘΜΙΣΜΕΝΕΣ';
   render(live.matches||[]);
   const verified=(live.matches||[]).filter(m=>statSide(m,'shotsOnTarget','home')!==null||statSide(m,'shotsOnTarget','away')!==null).length;
   const metrics=document.querySelectorAll('.metric b');if(metrics[0])metrics[0].textContent=(live.matches||[]).length;if(metrics[1])metrics[1].textContent=verified;if(metrics[2])metrics[2].textContent='—';
   const panel=document.querySelector('.aside .panel .panel-head h2');if(panel)panel.textContent='SOT COVERAGE BY LEAGUE';
   const trends=document.querySelector('.aside .panel');if(trends&&coverage.competitions){
    const body=trends.querySelectorAll('.trend');body.forEach(n=>n.remove());
    coverage.competitions.forEach(c=>{const sot=c.stats?.shotsOnTarget;const div=document.createElement('div');div.className='trend';div.innerHTML='<b>'+esc(c.flag||'⚽')+' '+esc(c.competitionName)+'</b><p>SOT: '+(sot?.available||0)+' / '+(c.fixtures||0)+' αγώνες · '+(sot?.coveragePct??0)+'% κάλυψη</p>';trends.append(div);});
   }
  }catch(e){root.innerHTML='<div class="empty">Η υπηρεσία στατιστικών δεν είναι διαθέσιμη αυτή τη στιγμή.</div>';}
 }
 await refresh();setInterval(refresh,15000);
})();
