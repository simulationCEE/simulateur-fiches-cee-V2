// ═══════════════════════════════════════════════════════════════════════
// RENDER: BAT-TH-163 (PAC tertiaire)
// ═══════════════════════════════════════════════════════════════════════
// Montants en kWh cumac / m² (fiche BAT-TH-163 vA81-2)
const FORFAIT163_LE400 = {
  '111-126': {H1:1100,H2:900,H3:600},
  '126-175': {H1:1200,H2:1000,H3:700},
  '175+':    {H1:1300,H2:1000,H3:700},
};
const FORFAIT163_GT400 = {
  '3.4-4.5': {H1:1100,H2:900,H3:600},
  '4.5+':    {H1:1200,H2:1000,H3:700},
};

// Fourchettes proposées dans le menu de chaque PAC, selon son régime de puissance
const BANDES163 = {
  le400: [['111-126','111 % ≤ Etas < 126 %'], ['126-175','126 % ≤ Etas < 175 %'], ['175+','Etas ≥ 175 %']],
  gt400: [['3.4-4.5','3,4 ≤ COP < 4,5'], ['4.5+','COP ≥ 4,5']],
};
// Montant /m² d'une PAC selon son régime (≤ 400 / > 400 kW) et la fourchette choisie
function forfaitPac163(pac, zone){
  const t = pac.regime === 'gt400' ? FORFAIT163_GT400 : FORFAIT163_LE400;
  return t[pac.bande] ? t[pac.bande][zone] : null;
}

function renderBAT163(body){
  body.insertAdjacentHTML('beforeend', `<div class="cond-box"><b>Conditions :</b> PAC tertiaire · Pas de précarité en tertiaire · Pour chaque PAC, choisir son régime (≤ 400 kW → fourchette d'Etas, seuil 111 %, 126 % en basse température · &gt; 400 kW → fourchette de COP EN 14511-2, seuil 3,4) · <b>Plusieurs PAC</b> : PAC identiques → montant de la PAC ; PAC différentes (régime de puissance, classe d'Etas ou de COP) → montant de la PAC la moins performante · Facteur R calculé sur la <b>somme</b> des puissances des PAC installées / puissance utile de la chaufferie après travaux (équipements de secours non comptés) · Coup de Pouce ×3 si remplacement d'une chaudière au charbon, fioul ou gaz</div>`);
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row">
      <div class="field"><label>Zone climatique</label><select id="f-zone"><option>H1</option><option>H2</option><option>H3</option></select></div>
      <div class="field"><label>Secteur d'activité</label>
        <select id="f-sect"><option value="1.2">Bureaux (×1,2)</option><option value="1.1">Santé (×1,1)</option>
        <option value="0.8">Enseignement (×0,8)</option><option value="0.9">Commerces (×0,9)</option>
        <option value="0.7">Hôtellerie-Restauration (×0,7)</option><option value="0.7">Autres (×0,7)</option></select>
      </div>
    </div>
    <div class="field-row">
      <div class="field"><label>Surface totale chauffée <span class="hint">m² — chauffée par la ou les PAC</span></label><input type="number" id="f-surf" value="1000"></div>
      <div class="field"></div>
    </div>
    <div style="font-weight:700;font-size:13px;color:var(--navy-dk);margin:6px 0 4px">Pompe(s) à chaleur installée(s) <span class="hint" style="font-weight:400">une ligne par PAC · « Dupliquer » pour plusieurs PAC du même modèle</span></div>
    <div id="pacs163"></div>
    <button type="button" class="bareme-toggle" id="addPac163" style="margin:2px 0 10px">+ Ajouter une PAC</button>
    <div class="field-row">
      <div class="field"><label>Puissance nominale de la ou des pompes à chaleur nouvellement installée(s) <span class="hint">kW — somme des PAC ci-dessus</span></label><input type="number" id="f-ppac" value="0" readonly tabindex="-1" style="background:var(--bg);color:var(--text-2);cursor:default"></div>
      <div class="field"><label>Puissance totale utile de la nouvelle chaufferie <span class="hint">kW — après travaux, PAC comprises · <b>équipements de secours non comptés</b> · à renseigner si des anciens équipements ont été gardés (vide = PAC seules)</span></label><input type="number" id="f-pch" value="" placeholder="ex : 400"></div>
    </div>
    <div class="field">
      <label>Remplacement d'une chaudière à combustible fossile</label>
      <select id="f-remplacement-fossile">
        <option value="non">Non</option>
        <option value="oui">Oui — charbon / fioul / gaz (Coup de Pouce ×3)</option>
      </select>
    </div>
    <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
    <div class="warn-box" id="warnElig163"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : BAT-TH-163 vA81-2 à compter du 30-04-2026 (opérations engagées jusqu'au 31/12/2030) · DV : 22 ans · Montant = forfait /m² (PAC la moins performante) × facteur secteur × surface chauffée × facteur R · Prime toujours calculée sur la surface totale (jamais un prix au m²) · Coup de Pouce ×3 en cas de remplacement d'une chaudière charbon, fioul ou gaz</div>
  `);
  const baremeWrap = bareme(body, buildBareme163);

  // ── Liste des PAC (ajout, duplication, suppression) ──
  const box = document.getElementById('pacs163');
  let nPac = 0;
  const bandeOpts = (regime, sel) => BANDES163[regime].map(([k,l])=>`<option value="${k}" ${k===sel?'selected':''}>${l}</option>`).join('');
  function pacHtml(regime, p, bande){
    return `
      <div class="pac163" style="border:1px solid var(--border);border-radius:8px;padding:8px 10px 2px;margin-bottom:8px">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--navy-dk);margin-bottom:4px">
          <span class="pac-title">PAC</span>
          <span><a href="#" class="pac-dup" style="font-weight:500;margin-right:12px">Dupliquer</a><a href="#" class="pac-del" style="font-weight:500">Retirer</a></span>
        </div>
        <div class="field-row align-inputs">
          <div class="field"><label>Puissance de la PAC</label><select class="pac-reg">
            <option value="le400" ${regime==='le400'?'selected':''}>PAC ≤ 400 kW (critère Etas)</option>
            <option value="gt400" ${regime==='gt400'?'selected':''}>PAC &gt; 400 kW (critère COP)</option></select></div>
          <div class="field"><label class="pac-bande-lbl">Fourchette</label><select class="pac-bande">${bandeOpts(regime, bande)}</select></div>
        </div>
        <div class="field-row align-inputs">
          <div class="field"><label>Puissance nominale de la PAC <span class="hint">kW · sert au facteur R</span></label><input type="number" class="pac-p" value="${p}" min="0"></div>
          <div class="field"></div>
        </div>
      </div>`;
  }
  function addPac(regime, p, bande, after){
    if(after) after.insertAdjacentHTML('afterend', pacHtml(regime, p, bande));
    else box.insertAdjacentHTML('beforeend', pacHtml(regime, p, bande));
  }
  addPac('le400', 200, '126-175');
  document.getElementById('addPac163').addEventListener('click', ()=>{ addPac('le400', '', '126-175'); calc(); });
  box.addEventListener('click', e=>{
    const dup = e.target.closest('.pac-dup'), del = e.target.closest('.pac-del');
    if(!dup && !del) return;
    e.preventDefault();
    const row = e.target.closest('.pac163');
    if(dup) addPac(row.querySelector('.pac-reg').value, row.querySelector('.pac-p').value, row.querySelector('.pac-bande').value, row);
    if(del && box.querySelectorAll('.pac163').length > 1) row.remove();
    calc();
  });
  box.addEventListener('input', e=>{
    // Changement de régime : le menu des fourchettes passe de l'Etas au COP (ou l'inverse)
    if(e.target.classList.contains('pac-reg')){
      const row = e.target.closest('.pac163');
      row.querySelector('.pac-bande').innerHTML = bandeOpts(e.target.value, e.target.value==='gt400' ? '3.4-4.5' : '126-175');
    }
    calc();
  });

  function pacs(){
    return [...box.querySelectorAll('.pac163')].map((r,i)=>{
      const regime = r.querySelector('.pac-reg').value;
      r.querySelector('.pac-title').textContent = `PAC ${i+1} — ${regime==='gt400' ? '> 400 kW : critère COP' : '≤ 400 kW : critère Etas'}`;
      r.querySelector('.pac-bande-lbl').textContent = regime==='gt400' ? 'Fourchette de COP (EN 14511-2, sortie 35 °C)' : "Fourchette d'Etas";
      return { regime, gt: regime==='gt400', bande: r.querySelector('.pac-bande').value, p: parseFloat(r.querySelector('.pac-p').value)||0 };
    });
  }

  // Fonction de calcul unique — résultat principal, tableau ajustable et reverse solver
  function calcCore163(surf){
    const zone=document.getElementById('f-zone').value;
    const sect=parseFloat(document.getElementById('f-sect').value);
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const remplacementFossile = document.getElementById('f-remplacement-fossile').value === 'oui';
    const liste = pacs();
    const ppac = liste.reduce((a,x)=>a+x.p, 0);
    const pchSaisie = parseFloat(document.getElementById('f-pch').value);
    const pch = pchSaisie > 0 ? pchSaisie : ppac;
    const forfaits = liste.map(x=>forfaitPac163(x, zone));
    // PAC incomplète (puissance, Etas ou COP non saisi) ≠ PAC sous le seuil
    const incompl = liste.map((x,i)=>!(x.p>0) ? i+1 : 0).filter(Boolean);
    // Puissance saisie incohérente avec le régime choisi dans le menu
    const incoh = liste.map((x,i)=>((x.gt && x.p>0 && x.p<=400) || (!x.gt && x.p>400)) ? i+1 : 0).filter(Boolean);
    const nonElig = forfaits.map((f,i)=>(f==null && !incompl.includes(i+1)) ? i+1 : 0).filter(Boolean);
    const brut = (nonElig.length || incompl.length) ? 0 : Math.min(...forfaits);
    const ratio = pch > 0 ? ppac/pch : 0;
    const R = ratio >= 0.4 ? 1 : ratio;
    const coefficientCoupDePouce = remplacementFossile ? 3 : 1;
    const kwhc = brut*sect*surf*R*coefficientCoupDePouce;
    const differentes = new Set(forfaits.map((f,i)=>`${liste[i].gt}|${f}`)).size > 1;
    // Montant de chaque mode de calcul (≤ 400 kW : Etas · > 400 kW : COP) : plus petit montant des PAC de ce mode
    const modeMin = gt => { const fs = forfaits.filter((f,i)=>liste[i].gt===gt && f!=null); return fs.length ? Math.min(...fs) : null; };
    const modes = { le400: modeMin(false), gt400: modeMin(true), nLe: liste.filter(x=>!x.gt).length, nGt: liste.filter(x=>x.gt).length };
    return { kwh:kwhc, modes, incompl, incoh, prime:kwhc/1000*pc, R, ratio, ppac, pch, pchSaisie, brut, nonElig, differentes, liste, remplacementFossile };
  }

  let adjWrap;
  let revWrap;

  function calc(){
    const surf=parseFloat(document.getElementById('f-surf').value)||0;
    const r = calcCore163(surf);
    document.getElementById('f-ppac').value = r.ppac;

    const pbs=[];
    if(r.incompl.length) pbs.push(`PAC ${r.incompl.join(', ')} : puissance nominale à renseigner (elle sert au facteur R)`);
    // Information seulement (le calcul suit le menu) : mélanger des PAC ≤ 400 kW et > 400 kW est autorisé
    if(r.incoh.length) pbs.push(`PAC ${r.incoh.map(n=>`${n} (${num(r.liste[n-1].p)} kW)`).join(', ')} : la puissance saisie relève de l'autre régime (la fiche distingue « ≤ 400 kW » → Etas et « &gt; 400 kW » → COP ; une PAC de 400 kW pile est donc ≤ 400 kW). Le calcul suit le choix du menu : vérifiez-le`);
    if(r.pchSaisie > 0 && r.pchSaisie < r.ppac) pbs.push(`la puissance utile de la chaufferie (${num(r.pchSaisie)} kW) ne peut pas être inférieure à la somme des PAC (${num(r.ppac)} kW)`);
    const warn=document.getElementById('warnElig163');
    if(pbs.length){ warn.innerHTML=`⚠ <b>À vérifier :</b> ${pbs.join(' · ')}.`; warn.classList.add('show'); }
    else warn.classList.remove('show');

    const nb = r.liste.length;
    const montantTxt = nb === 1 ? 'Montant /m² de la PAC'
      : (r.differentes ? 'Montant /m² — PAC différentes : PAC la moins performante' : `Montant /m² — ${nb} PAC identiques`);
    const m = r.modes, deuxModes = m.nLe > 0 && m.nGt > 0;
    const modesHtml = deuxModes ? `
      <div class="result-row"><span class="result-label">Mode PAC ≤ 400 kW (Etas) — ${m.nLe} PAC</span><span class="result-val" style="font-size:14px">${m.le400!=null ? num(m.le400)+' kWhc/m²' : '—'}</span></div>
      <div class="result-row"><span class="result-label">Mode PAC &gt; 400 kW (COP) — ${m.nGt} PAC</span><span class="result-val" style="font-size:14px">${m.gt400!=null ? num(m.gt400)+' kWhc/m²' : '—'}</span></div>` : '';
    const montantLbl = deuxModes ? 'Montant /m² retenu — PAC ≤ 400 kW et &gt; 400 kW : mode le moins disant' : montantTxt;
    document.getElementById('results').innerHTML = `${modesHtml}
      <div class="result-row"><span class="result-label">${montantLbl}</span><span class="result-val" style="font-size:14px">${r.brut ? num(r.brut)+' kWhc/m²' : '—'}</span></div>
      <div class="result-row"><span class="result-label">Facteur R : ${num(r.ppac)} kW de PAC / ${num(r.pch)} kW de chaufferie = ${(r.ratio*100).toLocaleString('fr-FR',{maximumFractionDigits:1})} % ${r.ratio>=0.4?'(≥ 40 % → R = 1)':'(&lt; 40 % → R = rapport)'}</span><span class="result-val" style="font-size:14px">${r.R.toFixed(2).replace('.',',')}</span></div>
      <div class="result-row"><span class="result-label">Bonification Coup de Pouce</span><span class="result-val" style="font-size:14px">${r.remplacementFossile ? '×3' : 'Aucune'}</span></div>
      <div class="result-row"><span class="result-label">kWh cumac total</span><span class="result-val" style="font-size:14px">${kwh(r.kwh)}</span></div>
      <div class="result-row hi"><span class="result-label">Prime Classique (totale)</span><span class="result-val">${eur(r.prime)}</span></div>
    `;

    if(!adjWrap){
      adjWrap = adjustableTable(body, {
        unitLabel:'m²', paramLabel:'Surface', defaultStep:50, defaultRep:2,
        getBase: () => parseFloat(document.getElementById('f-surf').value)||0,
        minValid: 0,
        calc: (val) => { const x = calcCore163(val); return {kwh:x.kwh, prime:x.prime}; }
      });
    } else {
      adjWrap.refresh();
    }

    if(!revWrap){
      revWrap = reverseSolver(body, {
        quantityLabel:'surface', unitLabel:'m²', min:0, max:50000,
        calc: (val) => { const x = calcCore163(val); return {prime:x.prime}; }
      });
    } else {
      revWrap.refresh();
    }

    baremeWrap.refresh();
  }

  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
}

function buildBareme163(wrap){
  const curZone=document.getElementById('f-zone').value;
  // Surlignage : PAC la moins performante (celle qui fixe le montant)
  const rows=[...document.querySelectorAll('#pacs163 .pac163')].map(r=>({regime:r.querySelector('.pac-reg').value, bande:r.querySelector('.pac-bande').value}));
  const worst = rows.reduce((w,x)=>{ const f=forfaitPac163(x,curZone)||0, fw=w?(forfaitPac163(w,curZone)||0):Infinity; return f<fw?x:w; }, null) || {regime:'le400', bande:'126-175'};
  const curGt400 = worst.regime === 'gt400';
  const curEtas = {'111-126':115,'126-175':140,'175+':180}[worst.bande] || 0;
  const curCop = {'3.4-4.5':4,'4.5+':5}[worst.bande] || 0;

  let html = `<table class="bareme"><thead><tr>
    <th colspan="5">PAC de puissance thermique nominale ≤ 400 kW — seuil sur Etas</th>
  </tr><tr>
    <th>Zone</th><th>111%≤Etas&lt;126%</th><th>126%≤Etas&lt;175%</th><th>175%≤Etas</th><th></th>
  </tr></thead><tbody>`;

  ['H1','H2','H3'].forEach(zone=>{
    const isCur = !curGt400 && zone===curZone;
    const bandCur = curEtas<126?'111-126':(curEtas<175?'126-175':'175+');

    html += `<tr class="${isCur?'hl':''}">
      <td class="zone-cell z-${zone.toLowerCase()}">${zone}</td>
      <td ${isCur&&bandCur==='111-126'?'style="box-shadow:inset 0 0 0 1.5px #E8C15A"':''}>${num({H1:1100,H2:900,H3:600}[zone])}</td>
      <td ${isCur&&bandCur==='126-175'?'style="box-shadow:inset 0 0 0 1.5px #E8C15A"':''}>${num({H1:1200,H2:1000,H3:700}[zone])}</td>
      <td ${isCur&&bandCur==='175+'?'style="box-shadow:inset 0 0 0 1.5px #E8C15A"':''}>${num({H1:1300,H2:1000,H3:700}[zone])}</td>
      <td></td>
    </tr>`;
  });

  html += `</tbody></table><div style="height:14px"></div><table class="bareme"><thead><tr>
    <th colspan="4">PAC de puissance thermique nominale &gt; 400 kW — seuil sur COP (EN 14511-2)</th>
  </tr><tr>
    <th>Zone</th><th>3,4≤COP&lt;4,5</th><th>4,5≤COP</th><th></th>
  </tr></thead><tbody>`;

  ['H1','H2','H3'].forEach(zone=>{
    const isCur = curGt400 && zone===curZone;
    const bandCur = curCop>=4.5?'4.5+':'3.4-4.5';

    html += `<tr class="${isCur?'hl':''}">
      <td class="zone-cell z-${zone.toLowerCase()}">${zone}</td>
      <td ${isCur&&bandCur==='3.4-4.5'?'style="box-shadow:inset 0 0 0 1.5px #E8C15A"':''}>${num({H1:1100,H2:900,H3:600}[zone])}</td>
      <td ${isCur&&bandCur==='4.5+'?'style="box-shadow:inset 0 0 0 1.5px #E8C15A"':''}>${num({H1:1200,H2:1000,H3:700}[zone])}</td>
      <td></td>
    </tr>`;
  });

  html += `</tbody></table>
  <div style="padding:10px 12px;font-size:10.5px;color:var(--text-3);line-height:1.6">
    Valeurs en kWh cumac par m² de surface chauffée. La prime réelle = ce forfait × facteur secteur × surface totale chauffée × facteur R × coefficient Coup de Pouce × prix ÷ 1 000.
    Le coefficient Coup de Pouce est de ×3 lorsque la PAC remplace une chaudière au charbon, au fioul ou au gaz.
  </div>`;

  wrap.innerHTML = html;
}
