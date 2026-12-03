// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAT-TH-157 (Chaudière biomasse collective — tertiaire)
// Source : fiche BAT-TH-157 vA50-2 à compter du 01-04-2023 · Durée de vie 22 ans
// kWh cumac = Σ chaudières ( Q × 4,8 si P ≤ 500 kW ; Q × 3,4 si P > 500 kW )
// Q = chaleur nette utile produite par la chaudière (kWh/an), issue de l'étude de dimensionnement
// Σ Q de l'ensemble des chaudières biomasse installées < 12 GWh/an
// ═══════════════════════════════════════════════════════════════════════
const COEF157 = { petite: 4.8, grande: 3.4 };   // P ≤ 500 kW / P > 500 kW
const QMAX157 = 12000000;                        // kWh/an, strictement inférieur

function renderBAT157(body){
  body.insertAdjacentHTML('beforeend', `<div class="cond-box"><b>Conditions :</b> Locaux tertiaires existants à usage professionnel · Chaudière biomasse ligneuse (bûches, plaquettes, granulés, briquettes, sciure) pour un chauffage central collectif, posée par un professionnel · Régulateur de classe IV minimum · Alimentation automatique : silo ≥ 225 L (neuf ou existant) ; alimentation manuelle : ballon tampon · Chaleur nette utile de l'ensemble des chaudières biomasse &lt; 12 GWh/an · Étude préalable de dimensionnement datée et signée (besoins, monotone, consommations des 2 dernières années, puissance, Q de chaque chaudière…) remise au bénéficiaire · <b>P ≤ 500 kW</b> : ηs ≥ 83 % (règlement UE 2015/1189) ; émissions saisonnières (à 10 % d'O₂) manuelle : particules &lt; 60, CO &lt; 700, NOx &lt; 200, COG &lt; 30 mg/Nm³ — automatique : particules &lt; 40, CO &lt; 500, NOx &lt; 200, COG &lt; 20 mg/Nm³ (label Flamme verte suffisant jusqu'à 400 kW) · <b>P &gt; 500 kW</b> : rendement PCI à pleine charge ≥ 92 % ; particules &lt; 75 et NOx &lt; 300 mg/Nm³ (gaz sec, 6 % d'O₂) · Pas de précarité en tertiaire</div>`);
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row align-inputs">
      <div class="field"><label>Mode d'alimentation</label><select id="f-alim157"><option value="auto">Automatique (silo ≥ 225 L)</option><option value="manuel">Manuelle (ballon tampon)</option></select></div>
      <div class="field"><label>Classe du régulateur</label><select id="f-reg157"><option value="ok">Classe IV ou supérieure</option><option value="ko">Inférieure à la classe IV</option></select></div>
    </div>
    <div class="field-row align-inputs">
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
      <div class="field"></div>
    </div>
    <div style="font-weight:700;font-size:13px;color:var(--navy-dk);margin:6px 0 4px">Chaudière(s) biomasse installée(s) <span class="hint" style="font-weight:400">valeurs de l'étude de dimensionnement</span></div>
    <div id="chaud157"></div>
    <button type="button" class="bareme-toggle" id="addChaud157" style="margin:2px 0 10px">+ Ajouter une chaudière</button>
    <div class="warn-box" id="warnElig157"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAT-TH-157 vA50-2 à compter du 01-04-2023 · Tertiaire · Durée de vie 22 ans · Montant = Q × 4,8 (P ≤ 500 kW) ou Q × 3,4 (P &gt; 500 kW), par chaudière</div>
  `);
  const baremeWrap = bareme(body, buildBareme157);
  const box = document.getElementById('chaud157');
  function addChaud(p, q){
    box.insertAdjacentHTML('beforeend', `
      <div class="field-row align-inputs chaud157">
        <div class="field"><label>Puissance nominale <span class="hint">kW</span></label><input type="number" class="c-p" value="${p}" min="0"></div>
        <div class="field"><label>Chaleur nette utile Q <span class="hint">kWh/an</span> <a href="#" class="c-del" style="float:right;font-size:11px">retirer</a></label><input type="number" class="c-q" value="${q}" min="0" step="1000"></div>
      </div>
      <div class="field-row align-inputs chaud157-perf">
        <div class="field"><label class="c-perf-lbl">Efficacité saisonnière ηs <span class="hint">% · ≥ 83</span></label><input type="number" class="c-perf" value="" step="0.1" placeholder="facultatif"></div>
        <div class="field"></div>
      </div>`);
  }
  addChaud(300, 600000);
  document.getElementById('addChaud157').addEventListener('click', ()=>{ addChaud(0, 0); calc(); });
  box.addEventListener('input', ()=>calc());
  box.addEventListener('click', e=>{
    const del = e.target.closest('.c-del'); if(!del) return;
    e.preventDefault();
    const rows = box.querySelectorAll('.chaud157');
    if(rows.length > 1){ const r = del.closest('.chaud157'); r.nextElementSibling.remove(); r.remove(); calc(); }
  });

  function chaudieres(){
    return [...box.querySelectorAll('.chaud157')].map(r=>{
      const perfRow=r.nextElementSibling;
      return { p:parseFloat(r.querySelector('.c-p').value)||0, q:parseFloat(r.querySelector('.c-q').value)||0,
               perf:perfRow.querySelector('.c-perf').value, perfLbl:perfRow.querySelector('.c-perf-lbl') };
    });
  }
  // k = coefficient appliqué à toutes les valeurs de Q (tableau d'écart)
  function calcCore157(k){
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const lignes=chaudieres().map(c=>{ const coef=c.p>500?COEF157.grande:COEF157.petite; return {...c, coef, kwh:c.q*k*coef}; });
    const total=lignes.reduce((a,l)=>a+l.kwh,0);
    return {kwh:total, prime:total/1000*pc, lignes, qTot:lignes.reduce((a,l)=>a+l.q*k,0)};
  }
  let adjWrap;
  function calc(){
    const r=calcCore157(1);
    const pbs=[];
    r.lignes.forEach((l,i)=>{
      const grande = l.p > 500;
      l.perfLbl.innerHTML = grande ? 'Rendement PCI à pleine charge <span class="hint">% · ≥ 92</span>' : 'Efficacité saisonnière ηs <span class="hint">% · ≥ 83</span>';
      if(l.perf!=='' && parseFloat(l.perf) < (grande?92:83)) pbs.push(`chaudière ${i+1} : ${grande?'rendement PCI':'ηs'} ${l.perf.replace('.',',')} % inférieur à ${grande?92:83} %`);
    });
    if(r.qTot >= QMAX157) pbs.push(`chaleur nette utile totale ${num(r.qTot)} kWh/an : doit être strictement inférieure à 12 GWh/an`);
    if(document.getElementById('f-reg157').value==='ko') pbs.push('le régulateur doit être au minimum de classe IV');
    const ineligible=pbs.length>0;
    const warn=document.getElementById('warnElig157');
    if(ineligible){ warn.innerHTML=`⚠ <b>Opération non éligible en l'état :</b> ${pbs.join(' · ')}.`; warn.classList.add('show'); }
    else warn.classList.remove('show');
    const k=ineligible?0:r.kwh, pr=ineligible?0:r.prime;
    document.getElementById('results').innerHTML = `
      ${r.lignes.filter(l=>l.q>0).map((l,i)=>`<div class="result-row"><span class="result-label">Chaudière ${num(l.p)} kW : ${num(l.q)} kWh/an × ${String(l.coef).replace('.',',')}</span><span class="result-val" style="font-size:14px">${kwh(l.kwh)}</span></div>`).join('')}
      <div class="result-row"><span class="result-label">kWh cumac total${ineligible?' (non éligible)':''}</span><span class="result-val" style="font-size:14px">${kwh(k)}</span></div>
      <div class="result-row hi"><span class="result-label">Prime Classique</span><span class="result-val">${eur(pr)}</span></div>
    `;
    if(!adjWrap){
      adjWrap = adjustableTable(body, {
        unitLabel:'%', paramLabel:'Chaleur nette utile Q (en % de la valeur saisie)', defaultStep:10, defaultRep:2,
        getBase: () => 100,
        minValid: 0,
        calc: (val) => { const r = calcCore157(val/100); return {kwh:r.kwh, prime:r.prime}; }
      });
    } else {
      adjWrap.refresh();
    }
    baremeWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
}

function buildBareme157(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  let html = `<table class="bareme"><thead><tr><th>Puissance nominale</th><th>kWh cumac par kWh/an de Q</th><th>Prime pour Q = 100 000 kWh/an<br>prix classique</th><th>Prime pour Q = 1 000 000 kWh/an</th></tr></thead><tbody>`;
  [['≤ 500 kW', COEF157.petite], ['> 500 kW', COEF157.grande]].forEach(([l,c])=>{
    html += `<tr><td>${l}</td><td>${String(c).replace('.',',')}</td><td class="num-c">${eur(100000*c/1000*pc)}</td><td class="num-c">${eur(1000000*c/1000*pc)}</td></tr>`;
  });
  html += `</tbody></table><div class="source-note">Q = chaleur nette utile produite par la chaudière (étude de dimensionnement). Total de toutes les chaudières biomasse : strictement inférieur à 12 GWh/an.</div>`;
  wrap.innerHTML = html;
}
