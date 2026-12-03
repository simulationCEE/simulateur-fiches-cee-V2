// ═══════════════════════════════════════════════════════════════════════
// RENDER: RES-CH-105 (Passage d'un réseau de chaleur en basse température)
// Source : fiche RES-CH-105 vA36-3 à compter du 12-10-2020 · Durée de vie 30 ans
// kWh cumac = Σ portions ( montant unitaire selon le DN initial × longueur L ) × facteur durée annuelle d'utilisation
// DN = diamètre nominal de la tuyauterie ALLER avant le passage en basse température
// ═══════════════════════════════════════════════════════════════════════
const DN_CH105 = { 32:3200, 40:3500, 50:3900, 65:4500, 80:5000, 100:5800, 125:6500, 150:7200, 175:8000, 200:8700, 250:10000, 300:11300, 350:12600, 400:13800, 450:14900, 500:16100, 550:17300, 600:18400, 700:20700, 800:22900, 900:25300, 1000:27800 };
const DUREE_CH105 = { 12:1, 11:0.92, 10:0.83, 9:0.75, 8:0.67, 7:0.58, 6:0.5 };

function renderRESCH105(body){
  body.insertAdjacentHTML('beforeend', `<div class="cond-box"><b>Conditions :</b> Réseau de chaleur existant (première livraison de chaleur au moins un an avant l'engagement) · Passage de tout ou partie du réseau de la haute pression (eau surchauffée) à la basse pression et basse température · Température maximale de service abaissée sous 120 °C dans toute la partie concernée · Mise en place par un professionnel · Preuve de réalisation : courrier de déclaration à l'administration compétente du passage en basse pression et basse température · Document spécifique, daté et signé par le bénéficiaire et le gestionnaire du réseau : descriptif des portions passées en basse pression (réseau, durée annuelle d'utilisation, longueur et DN initial de chaque portion) · Date d'achèvement = date du passage en basse température · Durée d'utilisation = celle de l'année calendaire précédant l'achèvement</div>`);
  const dureeOpts = Object.keys(DUREE_CH105).sort((a,b)=>b-a).map(m=>`<option value="${m}">${m} mois (×${String(DUREE_CH105[m]).replace('.',',')})</option>`).join('');
  body.insertAdjacentHTML('beforeend', `
    <div class="field-row align-inputs">
      <div class="field"><label>Durée annuelle d'utilisation du réseau <span class="hint">année calendaire précédant l'achèvement</span></label><select id="f-duree105">${dureeOpts}</select></div>
      <div class="field"><label>Température maximale de service après travaux <span class="hint">°C · doit être &lt; 120</span></label><input type="number" id="f-tms105" value="" step="1" placeholder="ex : 110"></div>
    </div>
    <div class="field-row align-inputs">
      <div class="field"><label>Prix Classique <span class="hint">€/MWhc</span></label><input type="number" id="f-pc" value="" step="0.1" placeholder="ex : 7,8"></div>
      <div class="field"></div>
    </div>
    <div style="font-weight:700;font-size:13px;color:var(--navy-dk);margin:6px 0 4px">Portions de réseau passées en basse température <span class="hint" style="font-weight:400">DN initial de la tuyauterie aller · longueur en m</span></div>
    <div id="portions105"></div>
    <button type="button" class="bareme-toggle" id="addPortion105" style="margin:2px 0 10px">+ Ajouter une portion</button>
    <div class="warn-box" id="warnElig105ch"></div>
    <div class="divider"></div>
    <div class="results" id="results"></div>
    <div class="source-note">Source : RES-CH-105 vA36-3 à compter du 12-10-2020 · Réseaux · Durée de vie 30 ans · Montant = Σ (montant unitaire selon DN × longueur) × facteur durée annuelle d'utilisation</div>
  `);
  const baremeWrap = bareme(body, buildBaremeCH105);
  const box = document.getElementById('portions105');
  const dnOpts = sel => Object.keys(DN_CH105).map(d=>`<option value="${d}" ${+d===sel?'selected':''}>DN ${d} (${num(DN_CH105[d])} kWhc/m)</option>`).join('');
  function addPortion(dn, len){
    box.insertAdjacentHTML('beforeend', `
      <div class="field-row align-inputs portion105">
        <div class="field"><label>Diamètre nominal initial</label><select class="p-dn">${dnOpts(dn)}</select></div>
        <div class="field"><label>Longueur <span class="hint">m</span> <a href="#" class="p-del" style="float:right;font-size:11px">retirer</a></label><input type="number" class="p-len" value="${len}" min="0"></div>
      </div>`);
  }
  addPortion(200, 500);
  addPortion(100, 300);
  document.getElementById('addPortion105').addEventListener('click', ()=>{ addPortion(150, 0); calc(); });
  box.addEventListener('input', ()=>calc());
  box.addEventListener('click', e=>{
    const del = e.target.closest('.p-del'); if(!del) return;
    e.preventDefault();
    if(box.querySelectorAll('.portion105').length > 1){ del.closest('.portion105').remove(); calc(); }
  });

  function portions(){
    return [...box.querySelectorAll('.portion105')].map(r=>({dn:+r.querySelector('.p-dn').value, len:parseFloat(r.querySelector('.p-len').value)||0}));
  }
  // k = coefficient appliqué à toutes les longueurs (tableau d'écart)
  function calcCoreCH105(k){
    const f=DUREE_CH105[document.getElementById('f-duree105').value];
    const pc=parseFloat(document.getElementById('f-pc').value)||0;
    const lignes=portions().map(p=>({...p, kwh:DN_CH105[p.dn]*p.len*k*f}));
    const total=lignes.reduce((a,l)=>a+l.kwh,0);
    return {kwh:total, prime:total/1000*pc, lignes, f};
  }
  let adjWrap;
  function calc(){
    const t=document.getElementById('f-tms105').value;
    const ineligible = t!=='' && parseFloat(t) >= 120;
    const warn=document.getElementById('warnElig105ch');
    if(ineligible){ warn.innerHTML=`⚠ <b>Opération non éligible en l'état :</b> température maximale de service ${t} °C : doit être inférieure à 120 °C.`; warn.classList.add('show'); }
    else warn.classList.remove('show');
    const r=calcCoreCH105(1);
    const k=ineligible?0:r.kwh, pr=ineligible?0:r.prime;
    const lenTot=r.lignes.reduce((a,l)=>a+l.len,0);
    document.getElementById('results').innerHTML = `
      ${r.lignes.filter(l=>l.len>0).map(l=>`<div class="result-row"><span class="result-label">DN ${l.dn} : ${num(DN_CH105[l.dn])} × ${num(l.len)} m × ${String(r.f).replace('.',',')}</span><span class="result-val" style="font-size:14px">${kwh(l.kwh)}</span></div>`).join('')}
      <div class="result-row"><span class="result-label">kWh cumac total (${num(lenTot)} m)${ineligible?' (non éligible)':''}</span><span class="result-val" style="font-size:14px">${kwh(k)}</span></div>
      <div class="result-row hi"><span class="result-label">Prime Classique</span><span class="result-val">${eur(pr)}</span></div>
      <div class="result-row"><span class="result-label">Prime / mètre de réseau</span><span class="result-val" style="font-size:14px">${lenTot>0?eur2(pr/lenTot):'—'}</span></div>
    `;
    if(!adjWrap){
      adjWrap = adjustableTable(body, {
        unitLabel:'%', paramLabel:'Longueurs (en % des longueurs saisies)', defaultStep:10, defaultRep:2,
        getBase: () => 100,
        minValid: 0,
        calc: (val) => { const r = calcCoreCH105(val/100); return {kwh:r.kwh, prime:r.prime}; }
      });
    } else {
      adjWrap.refresh();
    }
    baremeWrap.refresh();
  }
  body.querySelectorAll('input,select').forEach(i=>i.addEventListener('input',calc));
  calc();
}

function buildBaremeCH105(wrap){
  const pc=parseFloat(document.getElementById('f-pc').value)||0;
  const m=document.getElementById('f-duree105').value, f=DUREE_CH105[m];
  let html = `<table class="bareme"><thead><tr><th>DN initial</th><th>kWh cumac / m<br>(12 mois)</th><th>kWh cumac / m<br>(${m} mois, ×${String(f).replace('.',',')})</th><th>Prime / m<br>prix classique</th><th>Prime pour 100 m</th></tr></thead><tbody>`;
  Object.keys(DN_CH105).forEach(d=>{
    const v=DN_CH105[d];
    html += `<tr><td>DN ${d}</td><td>${num(v)}</td><td>${num(Math.round(v*f))}</td><td class="num-c">${eur2(v*f/1000*pc)}</td><td class="num-c">${eur(v*f*100/1000*pc)}</td></tr>`;
  });
  html += `</tbody></table>`;
  wrap.innerHTML = html;
}
