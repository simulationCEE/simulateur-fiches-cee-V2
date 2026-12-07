// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAR-TH-148 (Chauffe-eau thermodynamique individuel à accumulation)
// Source : fiche BAR-TH-148 vA78.4 à compter du 01-01-2026 (opérations engagées avant le 01/01/2031)
// Durée de vie 17 ans · Montant unitaire forfaitaire selon le type de logement (pas de zone climatique)
// Prix selon le profil du ménage (pas de bonification) · Non cumulable avec BAR-TH-171 et BAR-TH-172
// ═══════════════════════════════════════════════════════════════════════
const REF148 = { maison: 14700, appt: 11800 };
const EFF148 = { M: 95, L: 100, XL: 110 };   // efficacité énergétique minimale (%) selon le profil de soutirage

function renderTH148(body){
  body.insertAdjacentHTML('beforeend', `<div class="cond-box"><b>Conditions :</b> Bâtiment résidentiel existant (plus de 2 ans) · Chauffe-eau thermodynamique <b>individuel à accumulation</b> · Professionnel RGE (qualification « chauffe-eau thermodynamique ») · Efficacité énergétique pour le chauffage de l'eau (règlement UE 814/2013), profil de soutirage déclaré M, L ou XL : ≥ 95 % (M) · ≥ 100 % (L) · ≥ 110 % (XL) · Preuve de réalisation : mise en place d'un chauffe-eau thermodynamique à accumulation + efficacité pour le profil déclaré (ou marque et référence + document du fabricant) · <b>Non cumulable avec BAR-TH-171 et BAR-TH-172</b></div>`);
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row">
      <div class="field"><label>Type de logement</label><select id="f-type"><option value="maison">Maison individuelle</option><option value="appt">Appartement</option></select></div>
      ${hhFieldHtml()}
    </div>
    <div class="field-row">
      <div class="field"><label>Profil de soutirage déclaré</label><select id="f-profil148"><option value="M">M (≥ 95 %)</option><option value="L" selected>L (≥ 100 %)</option><option value="XL">XL (≥ 110 %)</option></select></div>
      <div class="field"><label>Efficacité énergétique pour le chauffage de l'eau <span class="hint">% · règlement UE 814/2013</span></label><input type="number" id="f-eff148" value="" step="1" placeholder="ex : 130"></div>
    </div>
    ${hhNoteHtml()}
    <div class="field-row">
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
      <div class="field"><label>Prix Précarité <span class="hint">€/MWhc</span></label><input type="number" id="f-pp" value="" step="0.1" placeholder="ex : 11"></div>
    </div>
    <div class="warn-box" id="warnElig148"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAR-TH-148 vA78.4 à compter du 01-01-2026 (opérations engagées avant le 01/01/2031) · Durée de vie 17 ans · Montant unitaire : maison 14 700 kWhc · appartement 11 800 kWhc</div>
  `);
  const baremeWrap = bareme(body, buildBareme148);

  function calc(){
    hhUpdateNote('BAR-TH-148');
    const type=document.getElementById('f-type').value;
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const pp=parseFloat(document.getElementById('f-pp').value)||0;
    const prof=document.getElementById('f-profil148').value;
    const eff=document.getElementById('f-eff148').value;
    const ineligible = eff!=='' && parseFloat(eff) < EFF148[prof];
    const warn=document.getElementById('warnElig148');
    if(ineligible){ warn.innerHTML=`⚠ <b>Opération non éligible en l'état :</b> efficacité ${eff} % : doit être ≥ ${EFF148[prof]} % pour le profil de soutirage ${prof}.`; warn.classList.add('show'); }
    else warn.classList.remove('show');
    const hh = hhCtx('BAR-TH-148', pc, pp);
    const k = ineligible ? 0 : REF148[type];
    document.getElementById('results').innerHTML = `
      <div class="result-row"><span class="result-label">kWh cumac${ineligible?' (non éligible)':''}</span><span class="result-val" style="font-size:14px">${kwh(k)}</span></div>
      <div class="result-row ${hhRowClass(hh, false)}"><span class="result-label">${hhPrimeLabel(hh)}</span><span class="result-val">${eur(k/1000*hh.price)}</span></div>
    `;
    baremeWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
  hhWatch(body, calc);
}

function buildBareme148(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const pp=parseFloat(document.getElementById('f-pp').value)||0;
  const cur=document.getElementById('f-type').value;
  let html = `<table class="bareme"><thead><tr><th>Type de logement</th><th>kWh cumac</th><th>Prime<br>prix classique</th><th>Prime<br>prix précarité</th></tr></thead><tbody>`;
  [['maison','Maison individuelle'],['appt','Appartement']].forEach(([k,l])=>{
    const v=REF148[k];
    html += `<tr class="${k===cur?'hl':''}"><td style="text-align:left">${l}</td><td>${num(v)}</td><td class="num-c">${eur(v/1000*pc)}</td><td class="num-p">${eur(v/1000*pp)}</td></tr>`;
  });
  html += `</tbody></table><div class="source-note">Montant forfaitaire par chauffe-eau, sans zone climatique. Prix précarité : ménages très modestes et modestes (engagement à partir du 16/11/2026).</div>`;
  wrap.innerHTML = html;
}
