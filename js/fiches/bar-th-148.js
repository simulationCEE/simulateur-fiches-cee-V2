// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAR-TH-148 (Chauffe-eau thermodynamique individuel à accumulation)
// Source : fiche BAR-TH-148 vA78.4 à compter du 01-01-2026 (opérations engagées avant le 01/01/2031)
// Durée de vie 17 ans · Montant unitaire forfaitaire selon le type de logement (pas de zone climatique)
// Prix selon le profil du ménage · Bonification ×7 / ×4 pour les engagements du 01/09 au 31/12/2026 · Non cumulable avec BAR-TH-171 et BAR-TH-172
// ═══════════════════════════════════════════════════════════════════════
const REF148 = { maison: 14700, appt: 11800 };
const EFF148 = { M: 95, L: 100, XL: 110 };   // efficacité énergétique minimale (%) selon le profil de soutirage
// Bonification chauffe-eau thermodynamique — article 3-9 (II) de l'arrêté du 29/12/2014
// créée par l'arrêté du 17/08/2026 (JO du 23/08/2026), coefficients modifiés par l'arrêté du 5/11/2026 (JO du 10/11/2026)
// Engagements du 01/09/2026 au 31/12/2026 ; plus de bonification à partir du 01/01/2027
// Condition : ne pas installer ni conserver d'équipement fossile pour l'ECS ; exclus : dossier MaPrimeRénov' déposé avant le 01/09/2026 (hors refus)
// (texte du 17/08/2026 non consulté : rattachement à la BAR-TH-148, dates et coefficients avant le 16/11 d'après sources secondaires)
const BONIF148 = {
  start: '2026-09-01', end: '2026-12-31',
  old: { tresmodeste: 7, modeste: 7, autre: 4 },   // engagement du 01/09 au 15/11/2026 (modestes = prix classique)
  new: { tresmodeste: 7, modeste: 4, autre: 4 },   // engagement du 16/11 au 31/12/2026
};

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
    <div class="field-row">
      <div class="field"><label>Équipement au gaz ou au fioul conservé ou installé pour l'eau chaude</label><select id="f-fossile148"><option value="non">Non</option><option value="oui">Oui</option></select></div>
      <div class="field"><label>Dossier MaPrimeRénov' déposé avant le 01/09/2026 <span class="hint">hors demande refusée</span></label><select id="f-mpr148"><option value="non">Non</option><option value="oui">Oui</option></select></div>
    </div>
    ${hhNoteHtml()}
    <div class="hh-note" id="bonifNote148"></div>
    <div class="field-row">
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
      <div class="field"><label>Prix Précarité <span class="hint">€/MWhc</span></label><input type="number" id="f-pp" value="" step="0.1" placeholder="ex : 11"></div>
    </div>
    <div class="warn-box" id="warnElig148"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAR-TH-148 vA78.4 à compter du 01-01-2026 (opérations engagées avant le 01/01/2031) · Durée de vie 17 ans · Montant unitaire : maison 14 700 kWhc · appartement 11 800 kWhc · Bonification (art. 3-9 de l'arrêté du 29/12/2014) : engagements du 01/09 au 31/12/2026</div>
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
    const b = bonif148(hh);
    document.getElementById('bonifNote148').innerHTML = b.note;
    const brut = ineligible ? 0 : REF148[type];
    const k = brut * b.coef;
    document.getElementById('results').innerHTML = `
      <div class="result-row"><span class="result-label">kWh cumac${ineligible?' (non éligible)':(b.coef>1?` (bonifié ×${b.coef}, brut ${kwh(brut)})`:'')}</span><span class="result-val" style="font-size:14px">${kwh(k)}</span></div>
      <div class="result-row ${hhRowClass(hh, b.coef>1)}"><span class="result-label">${hhPrimeLabel(hh, b.coef>1 ? 'Prime bonifiée' : 'Prime')}</span><span class="result-val">${eur(k/1000*hh.price)}</span></div>
    `;
    baremeWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
  hhWatch(body, calc);
}

// Coefficient de bonification selon la date d'engagement et le profil du ménage
function bonif148(hh){
  const d = hh.date;
  const inWin = d >= BONIF148.start && d <= BONIF148.end;
  const fossile = document.getElementById('f-fossile148').value === 'oui';
  const mpr = document.getElementById('f-mpr148').value === 'oui';
  const c = BONIF148[hh.regime];
  const txt = `très modeste ×${c.tresmodeste} · modeste ×${c.modeste} · autre ménage ×${c.autre}`;
  if(!inWin){
    const why = d < BONIF148.start ? "engagement avant le 01/09/2026" : "engagement à partir du 01/01/2027 : la bonification ne s'applique plus";
    return { coef: 1, note: `<b>Bonification chauffe-eau thermodynamique :</b> non applicable (${why}). Prime de base de la fiche uniquement.` };
  }
  if(fossile || mpr){
    const why = fossile ? "un équipement au gaz ou au fioul est conservé ou installé pour l'eau chaude" : "un dossier MaPrimeRénov' a été déposé avant le 01/09/2026";
    return { coef: 1, note: `<b>Bonification chauffe-eau thermodynamique :</b> non applicable (${why}). Prime de base de la fiche uniquement.` };
  }
  return { coef: c[hh.profil], note: `<b>Bonification chauffe-eau thermodynamique (engagement du 01/09 au 31/12/2026) :</b> ${txt}. Plus de bonification pour les engagements à partir du 01/01/2027.` };
}

function buildBareme148(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const pp=parseFloat(document.getElementById('f-pp').value)||0;
  const cur=document.getElementById('f-type').value;
  const hh = hhCtx('BAR-TH-148', pc, pp);
  const b = bonif148(hh);
  let html = `<table class="bareme"><thead><tr><th>Type de logement</th><th>kWh cumac</th><th>Prime<br>prix classique</th><th>Prime<br>prix précarité</th><th>Prime bonifiée ×${b.coef}<br>profil sélectionné (${hh.priceLabel})</th></tr></thead><tbody>`;
  [['maison','Maison individuelle'],['appt','Appartement']].forEach(([k,l])=>{
    const v=REF148[k];
    html += `<tr class="${k===cur?'hl':''}"><td style="text-align:left">${l}</td><td>${num(v)}</td><td class="num-c">${eur(v/1000*pc)}</td><td class="num-p">${eur(v/1000*pp)}</td><td class="num-cdp">${eur(v*b.coef/1000*hh.price)}</td></tr>`;
  });
  html += `</tbody></table><div class="source-note">Montant forfaitaire par chauffe-eau, sans zone climatique. Prix précarité : ménages très modestes et modestes (engagement à partir du 16/11/2026).</div>`;
  wrap.innerHTML = html;
}
