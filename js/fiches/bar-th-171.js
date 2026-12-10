// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAR-TH-171 (PAC individuelle)
// ═══════════════════════════════════════════════════════════════════════
// Barème BAR-TH-171 vA91.6 (arrêté du 8 décembre 2026) :
// montant (type de logement, Etas) × facteur surface × facteur zone (H1 1,2 · H2 1 · H3 0,7)
// Etas1 : 111 % ≤ Etas < 140 % · Etas2 : Etas ≥ 140 %
const MONTANT171 = { maison: [90900, 109200], appt: [48700, 58900] };
const SURF171 = { maison: { '<70': 0.5, '70-90': 0.7, '>=90': 1 }, appt: { '<35': 0.5, '35-60': 0.7, '>=60': 1 } };
const ZONE171 = { H1: 1.2, H2: 1, H3: 0.7 };
// REF171[zone][type][tranche] = [Etas1, Etas2] en kWh cumac (calculé à partir de la formule de la fiche)
const REF171 = {};
['H1','H2','H3'].forEach(z => {
  REF171[z] = {};
  Object.keys(SURF171).forEach(t => {
    REF171[z][t] = {};
    Object.entries(SURF171[t]).forEach(([b, f]) => {
      REF171[z][t][b] = MONTANT171[t].map(m => Math.round(m * f * ZONE171[z]));
    });
  });
});

function renderTH171(body){
  body.insertAdjacentHTML('beforeend', `
    <div class="cond-box"><b>Conditions :</b> Etas ≥ 111% (MT/HT) ou ≥ 126% (BT) · Régulateur classe IV-VIII obligatoire · Note de dimensionnement par émetteur (engagement à partir du 01/01/2027)</div>
  `);
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row">
      <div class="field"><label>Zone climatique</label>
        <select id="f-zone"><option>H1</option><option>H2</option><option>H3</option></select>
      </div>
      <div class="field"><label>Type de logement</label>
        <select id="f-type"><option value="maison">Maison</option><option value="appt">Appartement</option></select>
      </div>
    </div>
    <div class="field-row">
      <div class="field"><label>Surface (m²)</label><input type="number" id="f-surf" value="100"></div>
      <div class="field"><label>Etas de la PAC (%)</label><input type="number" id="f-etas" value="140"></div>
    </div>
    <div class="field-row">
      ${hhFieldHtml(undefined, {intermediaire:true})}
      ${hhResPrincField()}
    </div>
    <div class="field-row" id="f-mpr-row" style="display:none">
      <div class="field"><label>Dossier MaPrimeRénov' (PTE) déposé à l'Anah avant le 01/01/2027 <span class="hint">hors demandes refusées · si oui, le barème du 11/12/2026 ne s'applique pas</span></label>
        <select id="f-mpr"><option value="non">Non</option><option value="oui">Oui</option></select>
      </div>
      <div class="field" id="f-derog-wrap" style="display:none"><label>Dérogation des 14 jours <span class="hint">particulier ou copropriété · contractualisation CEE à partir du 11/12/2026 · opération inscrite sur la liste envoyée à la DGEC au plus tard le 31/12/2026</span></label>
        <select id="f-derog"><option value="non">Non</option><option value="oui">Oui</option></select>
      </div>
    </div>
    ${hhNoteHtml()}
    <div class="field-row">
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
      <div class="field"><label>Prix Précarité <span class="hint">€/MWhc</span></label><input type="number" id="f-pp" value="" step="0.1" placeholder="ex : 11"></div>
    </div>
    <div class="field-row">
      <div class="field">
        <label>Coup de Pouce <span class="hint">(remplacement chaudière fossile ; coefficient, et forfait dès le 11/12/2026, selon le ménage)</span></label>
        <select id="f-cdp"><option value="oui">Oui</option><option value="non">Non</option></select>
      </div>
      <div class="field">
        <label>PAC sur liste agréée <span class="hint">obligatoire pour le Coup de Pouce ; n° d'agrément sur la preuve de réalisation</span></label>
        <select id="f-agree"><option value="oui">Oui</option><option value="non">Non</option></select>
      </div>
    </div>
    <div class="warn-box" id="warnAgree171"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAR-TH-171 vA91.6 (arrêté du 8 décembre 2026, JO du 10/12/2026) · Montant = montant × facteur surface × facteur zone · Bonification à partir du 11/12/2026 : coefficient + forfait par catégorie de ménage, plafond 800 000 kWhc (très modestes et modestes) · Cumul CEE + MaPrimeRénov' plafonné à 12 000 € · CdP conditionné à l'agrément PAC (décret n°2026-413, arrêté du 02/07/2026) depuis le 01/09/2026</div>
  `);
  const baremeWrap = bareme(body, buildBareme171);
  const compareWrap = compare171(body);

  function surfBand(type, surf){
    if(type==='maison') return surf<70?'<70':(surf<90?'70-90':'>=90');
    return surf<35?'<35':(surf<60?'35-60':'>=60');
  }
  function calcCore171(surf){
    const zone=document.getElementById('f-zone').value;
    const type=document.getElementById('f-type').value;
    const etas=parseFloat(document.getElementById('f-etas').value)||0;
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const pp=parseFloat(document.getElementById('f-pp').value)||0;
    const cdp=document.getElementById('f-cdp').value==='oui';
    const agree=document.getElementById('f-agree').value==='oui';
    const band = surfBand(type, surf);
    const idx = etas>=140 ? 1 : 0;
    const kwhc = REF171[zone][type][band][idx];
    const hh = hhCtx('BAR-TH-171', pc, pp);
    const respr = document.getElementById('f-respr').value==='oui';
    const rpOk = hh.regime==='old' || respr;   // résidence principale exigée pour un engagement à partir du 16/11/2026 (art. 3-6 III 1°)
    const bonif = cdp && agree && rpOk;
    const mult = bonif ? hh.coef : 1;
    const forfait = bonif ? hh.forfait : 0;      // forfait (kWhc) ajouté après le coefficient, à partir du 11/12/2026
    const brutBonifie = kwhc*mult + forfait;
    const plafonne = bonif && hh.plafond > 0 && brutBonifie > hh.plafond;
    const kwhcBonifie = plafonne ? hh.plafond : brutBonifie;
    return {kwh: kwhcBonifie, kwhBrut: kwhc, prime: kwhcBonifie/1000*hh.price, hh, cdp, agree, rpOk, mult, forfait, bonif, plafonne};
  }
  let adjWrap;
  let revWrap;
  function calc(){
    const surf=parseFloat(document.getElementById('f-surf').value)||0;
    const {kwh:kwhc, kwhBrut, prime, hh, cdp, agree, rpOk, mult, forfait, bonif, plafonne} = calcCore171(surf);
    const showMpr = hhIs1112() || hhInDerog();
    document.getElementById('f-mpr-row').style.display = showMpr ? '' : 'none';
    document.getElementById('f-derog-wrap').style.display = hhInDerog() ? '' : 'none';
    hhUpdateNote('BAR-TH-171');
    const warn = document.getElementById('warnAgree171');
    if(cdp && agree && !rpOk){
      warn.innerHTML = `⚠ <b>Coup de Pouce non applicable :</b> pour un engagement à partir du 16/11/2026, la bonification ne vaut que pour les logements occupés à titre de résidence principale (arrêté du 5 novembre 2026).`;
      warn.classList.add('show');
    } else if(cdp && !agree){
      warn.innerHTML = `⚠ <b>Coup de Pouce non applicable :</b> depuis le 01/09/2026, la bonification Coup de Pouce sur BAR-TH-171 exige que le modèle de PAC figure sur la liste des PAC agréées "qualité et résilience industrielle" (bonus-pac.ademe.fr). Sans agrément, seul le forfait de base s'applique.`;
      warn.classList.add('show');
    } else {
      warn.classList.remove('show');
    }
    document.getElementById('results').innerHTML = `
      <div class="result-row"><span class="result-label">kWh cumac ${bonif?`(bonifié ×${mult}${forfait?` + forfait ${kwh(forfait)}`:''}${plafonne?`, plafonné à ${kwh(hh.plafond)}`:''}, brut ${kwh(kwhBrut)})`:''}</span><span class="result-val" style="font-size:14px">${kwh(kwhc)}</span></div>
      <div class="result-row ${hhRowClass(hh, bonif)}"><span class="result-label">${hhPrimeLabel(hh)}</span><span class="result-val">${eur(prime)}</span></div>
    `;

    if(!adjWrap){
      adjWrap = adjustableTable(body, {
        unitLabel:'m²', paramLabel:'Surface', defaultStep:10, defaultRep:2,
        getBase: () => parseFloat(document.getElementById('f-surf').value)||0,
        minValid: 0,
        calc: (val) => { const r = calcCore171(val); return {kwh:r.kwh, prime:r.prime}; }
      });
    } else {
      adjWrap.refresh();
    }

    if(!revWrap){
      revWrap = reverseSolver(body, {
        quantityLabel:'surface', unitLabel:'m²', min:0, max:1000,
        calc: (val) => { const r = calcCore171(val); return {prime:r.prime}; }
      });
    } else {
      revWrap.refresh();
    }

    baremeWrap.refresh();
    compareWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
  hhWatch(body, calc);
}

function buildBareme171(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const pp=parseFloat(document.getElementById('f-pp').value)||0;
  const hh = hhCtx('BAR-TH-171', pc, pp);
  const curZone=document.getElementById('f-zone').value;
  const curType=document.getElementById('f-type').value;
  const curSurf=parseFloat(document.getElementById('f-surf').value)||0;
  const curEtas=parseFloat(document.getElementById('f-etas').value)||0;
  const curIdx = curEtas>=140?1:0;
  const curBand = curType==='maison'
    ? (curSurf<70?'<70':(curSurf<90?'70-90':'>=90'))
    : (curSurf<35?'<35':(curSurf<60?'35-60':'>=60'));

  const rows = [
    {type:'maison', label:'Maison', bands:[['< 70 m²','<70'],['70–90 m²','70-90'],['≥ 90 m²','>=90']]},
    {type:'appt', label:'Appartement', bands:[['< 35 m²','<35'],['35–60 m²','35-60'],['≥ 60 m²','>=60']]},
  ];
  let html = `<table class="bareme"><thead><tr>
    <th>Zone</th><th>Type</th><th>Surface</th>
    <th>kWh cumac<br>Etas1 / Etas2</th>
    <th>Prime sans bonification<br>Etas1 / Etas2</th>
    <th>Prime avec Coup de Pouce ×${hh.coef}${hh.forfait?` + ${num(hh.forfait)} kWhc`:''}${hh.plafond?` (plafond ${num(hh.plafond)})`:''}<br>Etas1 / Etas2</th>
  </tr></thead><tbody>`;
  ['H1','H2','H3'].forEach(zone=>{
    rows.forEach(grp=>{
      grp.bands.forEach(([label,bandKey],i)=>{
        const [e1,e2] = REF171[zone][grp.type][bandKey];
        const isCur = zone===curZone && grp.type===curType && bandKey===curBand;
        const isGrpEnd = i===grp.bands.length-1;
        html += `<tr class="${isCur?'hl':''} ${isGrpEnd?'grp-end':''}">`;
        if(grp.type==='maison' && i===0){
          html += `<td class="zone-cell z-${zone.toLowerCase()}" rowspan="6">${zone}</td>`;
        }
        html += `<td style="text-align:left;font-weight:${i===0?'700':'400'}">${i===0?grp.label:''}</td>`;
        html += `<td>${label}</td>`;
        html += `<td>${num(e1)} / ${num(e2)}</td>`;
        html += `<td class="${hh.kind==='prec'?'num-p':'num-c'}">${eur(e1/1000*hh.price)} / ${eur(e2/1000*hh.price)}</td>`;
        html += `<td class="num-cdp">${eur(cap171(e1*hh.coef+hh.forfait, hh.plafond)/1000*hh.price)} / ${eur(cap171(e2*hh.coef+hh.forfait, hh.plafond)/1000*hh.price)}</td>`;
        html += `</tr>`;
      });
    });
  });
  html += `</tbody></table><div class="source-note">Montants pour le profil sélectionné : ${HH_LABELS[hh.profil]} (${hh.priceLabel}).</div>`;
  wrap.innerHTML = html;
}


// Volume bonifié plafonné (0 = pas de plafond)
function cap171(v, plafond){ return plafond > 0 ? Math.min(v, plafond) : v; }

// ═════════════════════════════════════════════════════════════════════
// COMPARATIF ANCIEN / NOUVEAU BARÈME
// Ancien : engagement du 16/11/2026 au 10/12/2026 (arrêté du 5 novembre 2026)
// Nouveau : engagement à partir du 11/12/2026 (arrêté du 8 décembre 2026) — HH_1112 (household.js)
// Hypothèse : conditions du Coup de Pouce remplies (remplacement chaudière fossile, PAC agréée, résidence principale)
// ═════════════════════════════════════════════════════════════════════
function compare171(container){
  container.insertAdjacentHTML('beforeend', `
    <button type="button" class="bareme-toggle" id="cmp171Btn">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
      <span id="cmp171Label">Voir le comparatif ancien / nouveau barème (11/12/2026)</span>
    </button>
    <div class="bareme-wrap" id="cmp171Wrap"></div>
  `);
  const btn = container.querySelector('#cmp171Btn');
  const wrap = container.querySelector('#cmp171Wrap');
  const label = container.querySelector('#cmp171Label');
  btn.addEventListener('click', ()=>{
    const isOpen = wrap.classList.toggle('open');
    btn.classList.toggle('expanded', isOpen);
    label.textContent = isOpen ? 'Masquer le comparatif ancien / nouveau barème (11/12/2026)' : 'Voir le comparatif ancien / nouveau barème (11/12/2026)';
    if(isOpen) buildCompare171(wrap);
  });
  wrap.refresh = () => { if(wrap.classList.contains('open')) buildCompare171(wrap); };
  return wrap;
}

const CMP171_PROFILS = [
  { p:'tresmodeste',   label:'Très modeste',   kind:'prec' },
  { p:'modeste',       label:'Modeste',        kind:'prec' },
  { p:'intermediaire', label:'Intermédiaire',  kind:'class' },
  { p:'autre',         label:'Autres ménages', kind:'class' },
];
function buildCompare171(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const pp=parseFloat(document.getElementById('f-pp').value)||0;
  if(!pc || !pp){
    wrap.innerHTML = `<div style="padding:12px;font-size:12px;color:var(--text-3)">Renseignez le prix classique et le prix précarité pour afficher le comparatif.</div>`;
    return;
  }
  const ancien = HH_COEF['BAR-TH-171'].new;
  const nouveau = HH_1112['BAR-TH-171'];
  const versions = [
    { titre:'ANCIEN BARÈME — engagement du 16/11/2026 au 10/12/2026', coef:p=>(ancien[p] ?? ancien.autre), forfait:()=>0, plafond:()=>0 },
    { titre:'NOUVEAU BARÈME — engagement à partir du 11/12/2026 (arrêté du 8 décembre 2026)', coef:p=>nouveau.coef[p], forfait:p=>nouveau.forfait[p], plafond:p=>nouveau.plafond[p] },
  ];
  const rows = [
    {type:'maison', label:'Maison', bands:[['< 70 m²','<70'],['70–90 m²','70-90'],['≥ 90 m²','>=90']]},
    {type:'appt', label:'Appartement', bands:[['< 35 m²','<35'],['35–60 m²','35-60'],['≥ 60 m²','>=60']]},
  ];
  const f = n => n.toLocaleString('fr-FR');
  const prime = (v, prof, ver) => {
    const price = prof.kind==='prec' ? pp : pc;
    return eur(cap171(v*ver.coef(prof.p) + ver.forfait(prof.p), ver.plafond(prof.p))/1000*price);
  };
  // Tableau resserré pour tenir dans la largeur du simulateur, sans défilement horizontal
  let html = `<style>table.cmp171{font-size:10.5px;min-width:0}table.cmp171 th,table.cmp171 td{padding:6px 3px;white-space:nowrap}table.cmp171 th{white-space:normal}</style>`;
  versions.forEach(ver=>{
    html += `<div style="font-weight:700;padding:12px 4px 6px;color:var(--navy-dk);font-size:12.5px">${ver.titre}</div><table class="bareme cmp171"><thead><tr>
      <th>Zone</th><th>Type</th><th>Surface</th><th>kWh cumac<br>Etas1 / Etas2</th><th>Sans bonif.</th>
      ${CMP171_PROFILS.map(pr=>`<th>${pr.label}</th>`).join('')}
    </tr></thead><tbody>`;
    ['H1','H2','H3'].forEach(zone=>{
      rows.forEach(grp=>{
        grp.bands.forEach(([lab,band],i)=>{
          const [e1,e2] = REF171[zone][grp.type][band];
          html += `<tr class="${i===grp.bands.length-1?'grp-end':''}">`;
          if(grp.type==='maison' && i===0) html += `<td class="zone-cell z-${zone.toLowerCase()}" rowspan="6">${zone}</td>`;
          html += `<td style="text-align:left;font-weight:${i===0?'700':'400'}">${i===0?grp.label:''}</td><td>${lab}</td>`;
          html += `<td>${num(e1)} / ${num(e2)}</td><td class="num-c">${eur(e1/1000*pc)} / ${eur(e2/1000*pc)}</td>`;
          CMP171_PROFILS.forEach(pr=>{
            html += `<td class="${pr.kind==='prec'?'num-p':'num-cdp'}">${prime(e1,pr,ver)} / ${prime(e2,pr,ver)}</td>`;
          });
          html += `</tr>`;
        });
      });
    });
    html += `</tbody></table>`;
  });
  html += `<div class="source-note" style="padding:10px 12px">Prix : classique ${f(pc)} €/MWhc · précarité ${f(pp)} €/MWhc. Prix précarité : très modestes et modestes · prix classique : revenus intermédiaires et autres ménages. Etas1 : 111 % ≤ Etas &lt; 140 % · Etas2 : Etas ≥ 140 %. Conditions du Coup de Pouce supposées remplies (remplacement d'une chaudière charbon, fioul ou gaz ; PAC agréée ; résidence principale). Ancien barème : très modeste ×5, modeste ×3, intermédiaire et autres ménages ×5. Nouveau barème : très modeste ×5 + 358 000 kWhc, modeste ×3 + 358 000 kWhc (volume plafonné à 800 000 kWhc pour ces deux catégories), revenus intermédiaires ×5 + 690 000 kWhc, autres ménages ×5 ; ne s'applique pas si un dossier MaPrimeRénov' a été déposé avant le 01/01/2027 (hors refus).</div>`;
  wrap.innerHTML = html;
}
