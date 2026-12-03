// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAT-SE-103 (Réglage des organes d'équilibrage d'une installation de chauffage à eau chaude — tertiaire)
// Source : fiche BAT-SE-103 vA19-1 · Durée de vie 10 ans
// kWh cumac = forfait par m² (zone) × surface chauffée
// Non cumulable avec BAT-TH-116 pour l'usage chauffage (fiche BAT-TH-116)
// ═══════════════════════════════════════════════════════════════════════
const REF_SE103 = { H1: 120, H2: 100, H3: 67 };

function renderBATSE103(body){
  body.insertAdjacentHTML('beforeend', `<div class="cond-box"><b>Conditions :</b> Locaux tertiaires existants équipés d'une installation collective de chauffage à eau chaude · Réglage des organes d'équilibrage (pied de colonne et/ou locaux) par un professionnel · Installation équilibrée : écart de température entre le local le plus chauffé et le moins chauffé d'un même bâtiment strictement inférieur à 2 °C · Justificatifs datés et signés par le professionnel : schéma hydraulique simplifié (vannes réglées et étiquetées), grille d'équilibrage (repère, marque/référence ou caractéristiques hydrauliques, débit ou température de retour visés et mesurés, valeur de réglage), tableau des températures moyennes sur un échantillon de locaux après équilibrage (signé aussi par le bénéficiaire) · Non cumulable avec BAT-TH-116 (GTB) pour le chauffage · Pas de précarité en tertiaire</div>`);
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row align-inputs">
      <div class="field"><label>Zone climatique</label><select id="f-zone"><option>H1</option><option>H2</option><option>H3</option></select></div>
      <div class="field"><label>Surface chauffée <span class="hint">m²</span></label><input type="number" id="f-surf" value="1000" min="0"></div>
    </div>
    <div class="field-row align-inputs">
      <div class="field"><label>Écart de température après équilibrage <span class="hint">°C entre le local le plus et le moins chauffé · doit être &lt; 2</span></label><input type="number" id="f-ecart103" value="" step="0.1" placeholder="ex : 1,5"></div>
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
    </div>
    <div class="warn-box" id="warnElig103"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAT-SE-103 vA19-1 · Tertiaire · Durée de vie 10 ans · Montant = forfait par m² (H1 120 · H2 100 · H3 67 kWhc) × surface chauffée</div>
  `);
  const baremeWrap = bareme(body, buildBaremeSE103);

  function calcCoreSE103(surf){
    const zone=document.getElementById('f-zone').value;
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const k=REF_SE103[zone]*Math.max(0,surf);
    return {kwh:k, prime:k/1000*pc};
  }
  let adjWrap;
  let revWrap;
  function calc(){
    const surf=parseFloat(document.getElementById('f-surf').value)||0;
    const e=document.getElementById('f-ecart103').value;
    const ineligible = e!=='' && parseFloat(e) >= 2;
    const warn=document.getElementById('warnElig103');
    if(ineligible){ warn.innerHTML=`⚠ <b>Opération non éligible en l'état :</b> écart de température ${e.replace('.',',')} °C : doit être strictement inférieur à 2 °C.`; warn.classList.add('show'); }
    else warn.classList.remove('show');
    const r=calcCoreSE103(surf);
    const k=ineligible?0:r.kwh, pr=ineligible?0:r.prime;
    document.getElementById('results').innerHTML = `
      <div class="result-row"><span class="result-label">kWh cumac total${ineligible?' (non éligible)':''}</span><span class="result-val" style="font-size:14px">${kwh(k)}</span></div>
      <div class="result-row hi"><span class="result-label">Prime Classique</span><span class="result-val">${eur(pr)}</span></div>
    `;
    {const resEl=document.getElementById('results'); resEl.dataset.perM2C=(surf>0&&!ineligible)?pr/surf:'';}
    if(!adjWrap){
      adjWrap = adjustableTable(body, {
        unitLabel:'m²', paramLabel:'Surface chauffée', defaultStep:250, defaultRep:2,
        getBase: () => parseFloat(document.getElementById('f-surf').value)||0,
        minValid: 0,
        calc: (val) => { const r = calcCoreSE103(val); return {kwh:r.kwh, prime:r.prime}; }
      });
    } else {
      adjWrap.refresh();
    }
    if(!revWrap){
      revWrap = reverseSolver(body, {
        quantityLabel:'surface chauffée', unitLabel:'m²', min:0, max:500000,
        calc: (val) => { const r = calcCoreSE103(val); return {prime:r.prime}; }
      });
    } else {
      revWrap.refresh();
    }
    baremeWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
}

function buildBaremeSE103(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const curZone=document.getElementById('f-zone').value;
  let html = `<table class="bareme"><thead><tr><th>Zone</th><th>kWh cumac / m² chauffé</th><th>Prime / m²<br>prix classique</th><th>Prime pour 1 000 m²</th></tr></thead><tbody>`;
  ['H1','H2','H3'].forEach(zone=>{
    const v=REF_SE103[zone];
    html += `<tr class="${zone===curZone?'hl':''}"><td class="zone-cell z-${zone.toLowerCase()}">${zone}</td><td>${num(v)}</td><td class="num-c">${eur2(v/1000*pc)}</td><td class="num-c">${eur(v*1000/1000*pc)}</td></tr>`;
  });
  html += `</tbody></table>`;
  wrap.innerHTML = html;
}
