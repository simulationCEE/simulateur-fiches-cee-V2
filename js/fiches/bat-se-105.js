// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAT-SE-105 (Abaissement de la température de retour vers un réseau de chaleur — tertiaire)
// Source : fiche BAT-SE-105 vA32-1 · Durée de vie 12 ans
// kWh cumac = forfait par m² (zone) × facteur correctif secteur × surface chauffée
// Bâtiments tertiaires existants raccordés à un réseau de chaleur existant, France métropolitaine
// ═══════════════════════════════════════════════════════════════════════
const REF_SE105 = { H1: 130, H2: 110, H3: 72 };
const SECT_SE105 = {
  bureaux:      ['Bureaux', 1.2],
  enseignement: ['Enseignement', 0.8],
  sante:        ['Santé', 1],
  commerces:    ['Commerces', 0.9],
  hotellerie:   ['Hôtellerie, restauration', 1.3],
  autres:       ['Autres', 0.8],
};

function renderBATSE105(body){
  body.insertAdjacentHTML('beforeend', `<div class="cond-box"><b>Conditions :</b> Bâtiments tertiaires existants raccordés à un réseau de chaleur existant, en France métropolitaine · Mise en place par un professionnel, sur les circuits secondaires de chauffage et d'ECS, d'un système supprimant l'ensemble des points de recyclage et/ou des situations de débit constant dans la ou les sous-stations · Étude technique préalable (professionnel ou bureau d'études) : schéma de principe, état initial, travaux, état final — <b>signée par le gestionnaire du réseau</b> · Document spécifique : attestation du professionnel d'absence de points de recyclage et de débit constant (avec bonne répartition des débits si plusieurs sous-stations), <b>signée par le gestionnaire du réseau</b> · Une seule délivrance de CEE par circuit secondaire · Pas de précarité en tertiaire</div>`);
  const sectOpts = Object.entries(SECT_SE105).map(([k,s])=>`<option value="${k}">${s[0]} (×${String(s[1]).replace('.',',')})</option>`).join('');
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row align-inputs">
      <div class="field"><label>Zone climatique</label><select id="f-zone"><option>H1</option><option>H2</option><option>H3</option></select></div>
      <div class="field"><label>Secteur d'activité</label><select id="f-sect105">${sectOpts}</select></div>
    </div>
    <div class="field-row align-inputs">
      <div class="field"><label>Surface chauffée <span class="hint">m²</span></label><input type="number" id="f-surf" value="2000" min="0"></div>
      <div class="field"><label>Type d'intervention <span class="hint">à mentionner sur la preuve de réalisation</span></label>
        <select id="f-interv105">
          <option value="1">Suppression des points de recyclage dans la sous-station raccordée</option>
          <option value="2">Suppression + équilibrage de toutes les sous-stations raccordées au réseau</option>
          <option value="3">Suppression + équilibrage des sous-stations du circuit secondaire concernées</option>
        </select>
      </div>
    </div>
    <div class="field-row align-inputs">
      <div class="field"><label>Circuits secondaires déjà valorisés avec cette fiche</label><select id="f-deja105"><option value="non">Non</option><option value="oui">Oui</option></select></div>
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
    </div>
    <div class="warn-box" id="warnElig105"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAT-SE-105 vA32-1 · Tertiaire · Durée de vie 12 ans · Montant = forfait par m² (H1 130 · H2 110 · H3 72 kWhc) × facteur secteur × surface chauffée</div>
  `);
  const baremeWrap = bareme(body, buildBaremeSE105);

  function calcCoreSE105(surf){
    const zone=document.getElementById('f-zone').value;
    const fs=SECT_SE105[document.getElementById('f-sect105').value][1];
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const k=REF_SE105[zone]*fs*Math.max(0,surf);
    return {kwh:k, prime:k/1000*pc, fs, forfait:REF_SE105[zone]};
  }
  let adjWrap;
  let revWrap;
  function calc(){
    const surf=parseFloat(document.getElementById('f-surf').value)||0;
    const ineligible = document.getElementById('f-deja105').value==='oui';
    const warn=document.getElementById('warnElig105');
    if(ineligible){ warn.innerHTML=`⚠ <b>Opération non éligible en l'état :</b> les circuits secondaires d'un bâtiment ne peuvent donner lieu qu'à une seule délivrance de CEE avec cette fiche.`; warn.classList.add('show'); }
    else warn.classList.remove('show');
    const r=calcCoreSE105(surf);
    const k=ineligible?0:r.kwh, pr=ineligible?0:r.prime;
    document.getElementById('results').innerHTML = `
      <div class="result-row"><span class="result-label">Forfait (${num(r.forfait)} kWhc/m² × ${String(r.fs).replace('.',',')} × ${num(surf)} m²)</span><span class="result-val" style="font-size:14px">${kwh(r.kwh)}</span></div>
      <div class="result-row"><span class="result-label">kWh cumac total${ineligible?' (non éligible)':''}</span><span class="result-val" style="font-size:14px">${kwh(k)}</span></div>
      <div class="result-row hi"><span class="result-label">Prime Classique</span><span class="result-val">${eur(pr)}</span></div>
    `;
    {const resEl=document.getElementById('results'); resEl.dataset.perM2C=(surf>0&&!ineligible)?pr/surf:'';}
    if(!adjWrap){
      adjWrap = adjustableTable(body, {
        unitLabel:'m²', paramLabel:'Surface chauffée', defaultStep:500, defaultRep:2,
        getBase: () => parseFloat(document.getElementById('f-surf').value)||0,
        minValid: 0,
        calc: (val) => { const r = calcCoreSE105(val); return {kwh:r.kwh, prime:r.prime}; }
      });
    } else {
      adjWrap.refresh();
    }
    if(!revWrap){
      revWrap = reverseSolver(body, {
        quantityLabel:'surface chauffée', unitLabel:'m²', min:0, max:500000,
        calc: (val) => { const r = calcCoreSE105(val); return {prime:r.prime}; }
      });
    } else {
      revWrap.refresh();
    }
    baremeWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
}

function buildBaremeSE105(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const curZone=document.getElementById('f-zone').value;
  const curSect=document.getElementById('f-sect105').value;
  const sects=Object.entries(SECT_SE105);
  let html = `<table class="bareme"><thead><tr><th>Zone</th><th>kWhc/m²</th>${sects.map(([,s])=>`<th>${s[0]}<br>×${String(s[1]).replace('.',',')} · €/m²</th>`).join('')}</tr></thead><tbody>`;
  ['H1','H2','H3'].forEach(zone=>{
    const v=REF_SE105[zone];
    html += `<tr class="${zone===curZone?'hl':''}"><td class="zone-cell z-${zone.toLowerCase()}">${zone}</td><td>${num(v)}</td>`;
    sects.forEach(([k,s])=>{ html += `<td class="num-c" style="${zone===curZone&&k===curSect?'font-weight:800;text-decoration:underline':''}">${eur2(v*s[1]/1000*pc)}</td>`; });
    html += `</tr>`;
  });
  html += `</tbody></table><div class="source-note">kWh cumac par m² de surface chauffée (avant facteur secteur) · Prime par m² au prix classique saisi.</div>`;
  wrap.innerHTML = html;
}
