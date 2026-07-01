/* ================= DEFAULT DATA ================= */
const DEFAULT_KRITERIA = [
  { id:'harga', nama:'Harga Jual',             satuan:'Rp',   tipe:'cost',    bobot:25 },
  { id:'tahun', nama:'Tahun Produksi',         satuan:'Thn',  tipe:'benefit', bobot:20 },
  { id:'mesin', nama:'Kondisi Mesin',          satuan:'Skor', tipe:'benefit', bobot:25 },
  { id:'km',    nama:'Jarak Tempuh (Odometer)',satuan:'Km',   tipe:'cost',    bobot:15 },
  { id:'surat', nama:'Kelengkapan Surat/Pajak',satuan:'Skor', tipe:'benefit', bobot:15 },
];
const DEFAULT_ALTERNATIF = [
  { id:'A1',  nama:'Honda Beat 2020',         harga:12000000, tahun:2020, mesin:85, km:15000, surat:90 },
  { id:'A2',  nama:'Yamaha NMAX 2019',        harga:22000000, tahun:2019, mesin:80, km:25000, surat:85 },
  { id:'A3',  nama:'Honda Vario 150 2021',    harga:18500000, tahun:2021, mesin:90, km:8000,  surat:95 },
  { id:'A4',  nama:'Yamaha Mio M3 2018',      harga:9500000,  tahun:2018, mesin:70, km:32000, surat:75 },
  { id:'A5',  nama:'Honda Scoopy 2020',       harga:14000000, tahun:2020, mesin:82, km:18000, surat:88 },
  { id:'A6',  nama:'Suzuki Nex II 2019',      harga:10500000, tahun:2019, mesin:75, km:22000, surat:80 },
  { id:'A7',  nama:'Yamaha Aerox 155 2021',   harga:21000000, tahun:2021, mesin:88, km:10000, surat:92 },
  { id:'A8',  nama:'Honda PCX 150 2020',      harga:24000000, tahun:2020, mesin:85, km:20000, surat:90 },
  { id:'A9',  nama:'Yamaha XMAX 250 2019',    harga:45000000, tahun:2019, mesin:80, km:15000, surat:85 },
  { id:'A10', nama:'Honda CBR150R 2018',      harga:28000000, tahun:2018, mesin:78, km:20000, surat:80 },
  { id:'A11', nama:'Yamaha R15 2019',         harga:30000000, tahun:2019, mesin:82, km:17000, surat:88 },
  { id:'A12', nama:'Kawasaki Ninja 250 2017', harga:38000000, tahun:2017, mesin:75, km:28000, surat:78 },
  { id:'A13', nama:'Honda Supra X125 2016',   harga:8000000,  tahun:2016, mesin:65, km:40000, surat:70 },
  { id:'A14', nama:'Yamaha Jupiter Z 2015',   harga:7000000,  tahun:2015, mesin:60, km:45000, surat:65 },
  { id:'A15', nama:'Honda ADV150 2021',       harga:26000000, tahun:2021, mesin:90, km:9000,  surat:93 },
];

let kriteria   = DEFAULT_KRITERIA.map(k=>({...k}));
let alternatif = DEFAULT_ALTERNATIF.map(a=>({...a}));
let nextAltNum = alternatif.length + 1;

let sortState = { key:null, dir:1 };
let openDetailId = null;

const fmtRp  = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const fmtNum = n => Number(n).toLocaleString('id-ID');
const fmt3   = n => n.toFixed(3);
const fmt4   = n => n.toFixed(4);

/* ================= KRITERIA RENDER ================= */
function renderKriteria(){
  const tbody = document.getElementById('tbl-kriteria');
  tbody.innerHTML = '';
  kriteria.forEach((k,idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${k.id.toUpperCase()}</td>
      <td class="name">${k.nama}</td>
      <td>${k.satuan}</td>
      <td>
        <select onchange="updateKriteria(${idx}, 'tipe', this.value)">
          <option value="benefit" ${k.tipe==='benefit'?'selected':''}>BENEFIT</option>
          <option value="cost" ${k.tipe==='cost'?'selected':''}>COST</option>
        </select>
      </td>
      <td style="width:150px;">
        <input type="number" min="0" max="100" value="${k.bobot}" style="width:70px;display:inline-block;"
          onchange="updateKriteria(${idx}, 'bobot', this.value)">
      </td>
    `;
    tbody.appendChild(tr);
  });
  const total = kriteria.reduce((s,k)=>s+Number(k.bobot),0);
  const badge = document.getElementById('total-badge');
  badge.textContent = `Total bobot: ${total}%`;
  badge.className = 'total-badge ' + (total===100 ? 'ok' : 'bad');
}
function updateKriteria(idx, field, val){
  kriteria[idx][field] = field==='bobot' ? Number(val) : val;
  renderKriteria();
  computeAll();
}

/* ================= ALTERNATIF CRUD ================= */
function renderAlternatif(){
  const theadAlt = document.getElementById('thead-alt');
  const cols = [{k:'id',l:'Kode'},{k:'nama',l:'Nama Unit'}].concat(kriteria.map(k=>({k:k.id,l:k.nama})));
  theadAlt.innerHTML = cols.map(c=>`<th class="sortable" onclick="sortAlt('${c.k}')">${c.l}${sortState.key===c.k ? (sortState.dir===1?' ▲':' ▼') : ''}</th>`).join('') + '<th></th>';

  const q = (document.getElementById('search-alt')?.value || '').toLowerCase();
  let rows = alternatif.filter(a => a.nama.toLowerCase().includes(q));

  if(sortState.key){
    rows.sort((a,b)=>{
      const va = a[sortState.key], vb = b[sortState.key];
      if(typeof va === 'string') return va.localeCompare(vb) * sortState.dir;
      return (va - vb) * sortState.dir;
    });
  }

  const tbody = document.getElementById('tbl-alternatif');
  tbody.innerHTML = '';
  if(rows.length === 0){
    tbody.innerHTML = `<tr><td colspan="${cols.length+1}" class="empty-msg">Tidak ada unit yang cocok dengan pencarian.</td></tr>`;
  }
  rows.forEach(a=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${a.id}</td>
      <td class="name">${a.nama}</td>
      <td>${fmtRp(a.harga)}</td>
      <td>${a.tahun}</td>
      <td>${a.mesin}</td>
      <td>${fmtNum(a.km)} km</td>
      <td>${a.surat}</td>
      <td>
        <div class="btn-row">
          <button class="btn small" onclick="openAltModal('${a.id}')">Ubah</button>
          <button class="btn small danger" onclick="deleteAlt('${a.id}')">Hapus</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
  const countEl = document.getElementById('alt-count');
  if(countEl) countEl.textContent = `${rows.length} dari ${alternatif.length} unit ditampilkan`;
}
function sortAlt(key){
  sortState.dir = (sortState.key === key) ? sortState.dir * -1 : 1;
  sortState.key = key;
  renderAlternatif();
}
function openAltModal(id){
  document.getElementById('alt-form').reset();
  document.getElementById('f-editid').value = id || '';
  document.getElementById('alt-modal-title').textContent = id ? 'Ubah Alternatif' : 'Tambah Alternatif';
  if(id){
    const a = alternatif.find(x=>x.id===id);
    document.getElementById('f-nama').value  = a.nama;
    document.getElementById('f-harga').value = a.harga;
    document.getElementById('f-tahun').value = a.tahun;
    document.getElementById('f-mesin').value = a.mesin;
    document.getElementById('f-km').value    = a.km;
    document.getElementById('f-surat').value = a.surat;
  }
  document.getElementById('alt-overlay').classList.add('active');
}
function closeAltModal(){ document.getElementById('alt-overlay').classList.remove('active'); }
function saveAltForm(e){
  e.preventDefault();
  const editId = document.getElementById('f-editid').value;
  const data = {
    nama:  document.getElementById('f-nama').value.trim(),
    harga: Number(document.getElementById('f-harga').value),
    tahun: Number(document.getElementById('f-tahun').value),
    mesin: Number(document.getElementById('f-mesin').value),
    km:    Number(document.getElementById('f-km').value),
    surat: Number(document.getElementById('f-surat').value),
  };
  if(editId){
    const a = alternatif.find(x=>x.id===editId);
    Object.assign(a, data);
  } else {
    alternatif.push({ id:'A'+(nextAltNum++), ...data });
  }
  closeAltModal();
  renderAlternatif();
  computeAll();
}
function deleteAlt(id){
  if(!confirm('Hapus unit ini dari daftar alternatif?')) return;
  alternatif = alternatif.filter(a=>a.id!==id);
  renderAlternatif();
  computeAll();
}
function resetData(){
  if(!confirm('Kembalikan seluruh data kriteria & alternatif ke pengaturan awal?')) return;
  kriteria   = DEFAULT_KRITERIA.map(k=>({...k}));
  alternatif = DEFAULT_ALTERNATIF.map(a=>({...a}));
  nextAltNum = alternatif.length + 1;
  sortState = { key:null, dir:1 };
  openDetailId = null;
  renderKriteria();
  renderAlternatif();
  computeAll();
}

/* ================= COMPUTE: NORMALISASI + SAW ================= */
let normalisasi = [], hasil = [], ranked = [];

function computeAll(){
  if(alternatif.length === 0 || kriteria.length === 0){
    normalisasi = []; hasil = []; ranked = [];
    renderNormalisasi(); renderCalc(); renderRanking(); renderChart(); renderWinner();
    return;
  }
  const maxVal = {}, minVal = {};
  kriteria.forEach(k=>{
    const vals = alternatif.map(a=>Number(a[k.id]));
    maxVal[k.id] = Math.max(...vals);
    minVal[k.id] = Math.min(...vals);
  });

  normalisasi = alternatif.map(a=>{
    const row = { id:a.id, nama:a.nama, r:{} };
    kriteria.forEach(k=>{
      const x = Number(a[k.id]);
      row.r[k.id] = k.tipe === 'benefit'
        ? (maxVal[k.id] === 0 ? 0 : x / maxVal[k.id])
        : (x === 0 ? 0 : minVal[k.id] / x);
    });
    return row;
  });

  hasil = normalisasi.map(row=>{
    let v = 0;
    const parts = kriteria.map(k=>{
      const w = Number(k.bobot) / 100;
      const contrib = w * row.r[k.id];
      v += contrib;
      return { k, r:row.r[k.id], w, contrib };
    });
    return { id:row.id, nama:row.nama, v, parts };
  });

  ranked = [...hasil].sort((a,b)=>b.v - a.v);

  renderNormalisasi();
  renderCalc();
  renderRanking();
  renderChart();
  renderWinner();
}

function renderNormalisasi(){
  const theadNorm = document.getElementById('thead-norm');
  theadNorm.innerHTML = '<th>Kode</th><th>Nama Unit</th>' + kriteria.map(k=>`<th>r — ${k.id.toUpperCase()}</th>`).join('');
  const tblNorm = document.getElementById('tbl-normalisasi');
  tblNorm.innerHTML = '';
  if(normalisasi.length===0){
    tblNorm.innerHTML = `<tr><td colspan="${kriteria.length+2}" class="empty-msg">Belum ada data untuk dinormalisasi.</td></tr>`;
    return;
  }
  normalisasi.forEach(row=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${row.id}</td><td class="name">${row.nama}</td>` +
      kriteria.map(k=>`<td>${fmt4(row.r[k.id])}</td>`).join('');
    tblNorm.appendChild(tr);
  });
}

function renderCalc(){
  const calcSteps = document.getElementById('calc-steps');
  calcSteps.innerHTML = '';
  if(hasil.length===0){
    calcSteps.innerHTML = `<div class="empty-msg">Belum ada alternatif untuk dihitung.</div>`;
    return;
  }
  hasil.forEach(h=>{
    const div = document.createElement('div');
    div.className = 'step-block';
    const terms = h.parts.map(p=>`(${p.w} &times; ${fmt4(p.r)})`).join(' + ');
    const sumTerms = h.parts.map(p=>fmt4(p.contrib)).join(' + ');
    div.innerHTML = `
      <h3>${h.id} — ${h.nama}</h3>
      <div class="formula" style="margin:0;">
        V(${h.id}) = ${terms}<br>
        V(${h.id}) = ${sumTerms}<br>
        V(${h.id}) = <b>${fmt4(h.v)}</b>
      </div>
    `;
    calcSteps.appendChild(div);
  });
}

function renderRanking(){
  const tblRank = document.getElementById('tbl-ranking');
  tblRank.innerHTML = '';
  if(ranked.length===0){
    tblRank.innerHTML = `<tr><td colspan="4" class="empty-msg">Belum ada hasil ranking — tambahkan alternatif terlebih dahulu.</td></tr>`;
    return;
  }
  const maxV = ranked[0].v || 1;
  ranked.forEach((h,i)=>{
    const tr = document.createElement('tr');
    tr.className = 'clickable' + (i===0 ? ' rank-1' : '');
    tr.onclick = () => toggleDetail(h.id);
    tr.innerHTML = `
      <td class="podium-rank">#${i+1}</td>
      <td class="name">${h.id} — ${h.nama}</td>
      <td>${fmt4(h.v)}</td>
      <td style="width:160px;">
        <div class="score-bar-wrap">
          <div class="score-track"><div class="score-fill" style="width:${(h.v/maxV*100).toFixed(1)}%"></div></div>
        </div>
      </td>
    `;
    tblRank.appendChild(tr);

    const detailTr = document.createElement('tr');
    detailTr.className = 'detail-row' + (openDetailId===h.id ? ' open' : '');
    detailTr.id = 'detail-' + h.id;
    const alt = alternatif.find(a=>a.id===h.id);
    detailTr.innerHTML = `<td colspan="4"><div class="detail-grid">` +
      h.parts.map(p=>`
        <div class="detail-item">
          <div class="k">${p.k.nama} (${p.k.tipe.toUpperCase()}, bobot ${p.k.w*100}%)</div>
          <div style="font-family:'IBM Plex Mono',monospace;font-size:14px;margin-top:3px;">
            nilai asli: ${alt ? (p.k.id==='harga'? fmtRp(alt[p.k.id]) : (p.k.id==='km' ? fmtNum(alt[p.k.id])+' km' : alt[p.k.id])) : '-'}
          </div>
          <div style="font-family:'IBM Plex Mono',monospace;font-size:11.5px;color:var(--muted);margin-top:2px;">
            r = ${fmt4(p.r)} &middot; kontribusi = ${fmt4(p.contrib)}
          </div>
          <div class="dbar-track"><div class="dbar-fill" style="width:${(p.r*100).toFixed(1)}%"></div></div>
        </div>
      `).join('') +
      `</div></td>`;
    tblRank.appendChild(detailTr);
  });
}
function toggleDetail(id){
  openDetailId = (openDetailId === id) ? null : id;
  renderRanking();
}

function renderChart(){
  const el = document.getElementById('chart-ranking');
  el.innerHTML = '';
  if(ranked.length===0){
    el.innerHTML = `<div class="empty-msg">Belum ada data untuk ditampilkan pada grafik.</div>`;
    return;
  }
  const maxV = ranked[0].v || 1;
  ranked.forEach((h,i)=>{
    const pct = Math.max((h.v/maxV*100), 4);
    const row = document.createElement('div');
    row.className = 'chart-row';
    row.innerHTML = `
      <div class="chart-label">${h.id} — ${h.nama}</div>
      <div class="chart-track"><div class="chart-fill ${i===0?'gold':''}" style="width:${pct}%"><span>${fmt3(h.v)}</span></div></div>
    `;
    el.appendChild(row);
  });
}

function renderWinner(){
  const box = document.getElementById('winner-card');
  if(ranked.length===0){
    box.innerHTML = `<div class="empty-msg">Belum ada pemenang — tambahkan alternatif untuk melihat rekomendasi.</div>`;
    return;
  }
  const winner = ranked[0];
  const winnerData = alternatif.find(a=>a.id===winner.id);
  const scorePct = Math.min(winner.v * 100, 100);
  box.innerHTML = `
    <div class="gauge-box">
      <svg viewBox="0 0 200 120" width="220">
        <path d="M20,110 A80,80 0 0,1 180,110" fill="none" stroke="#1c2743" stroke-width="14" stroke-linecap="round"/>
        <path d="M20,110 A80,80 0 0,1 180,110" fill="none" stroke="#d3ac68" stroke-width="14" stroke-linecap="round"
              stroke-dasharray="251" stroke-dashoffset="${251 - (251*scorePct/100)}"/>
        <line x1="100" y1="110" x2="${100 + 62*Math.cos(Math.PI - (Math.PI*scorePct/100))}" y2="${110 - 62*Math.sin(Math.PI - (Math.PI*scorePct/100))}" stroke="#eaf0fb" stroke-width="3"/>
        <circle cx="100" cy="110" r="6" fill="#93b4ff"/>
      </svg>
      <div class="needle-label">${fmt3(winner.v)}</div>
      <div class="needle-sub">Nilai Preferensi (V)</div>
    </div>
    <div class="winner-info">
      <div class="eyebrow2">★ Alternatif Terbaik — Rank #1</div>
      <h3>${winnerData.nama}</h3>
      <p style="color:var(--muted);margin:0;font-size:13.5px;max-width:480px;">
        Berdasarkan perhitungan metode SAW terhadap ${kriteria.length} kriteria terbobot, unit ini memperoleh
        nilai preferensi tertinggi di antara ${alternatif.length} alternatif dan direkomendasikan sebagai
        pilihan motor bekas terbaik.
      </p>
      <div class="winner-specs">
        <div class="spec"><div class="k">Harga</div><div class="v">${fmtRp(winnerData.harga)}</div></div>
        <div class="spec"><div class="k">Tahun</div><div class="v">${winnerData.tahun}</div></div>
        <div class="spec"><div class="k">Kondisi Mesin</div><div class="v">${winnerData.mesin}/100</div></div>
        <div class="spec"><div class="k">Odometer</div><div class="v">${fmtNum(winnerData.km)} km</div></div>
        <div class="spec"><div class="k">Surat/Pajak</div><div class="v">${winnerData.surat}/100</div></div>
      </div>
    </div>
  `;
}

/* ================= EXPORT CSV ================= */
function exportCSV(){
  if(ranked.length===0){ alert('Belum ada data ranking untuk diekspor.'); return; }
  let csv = 'Rank,Kode,Nama Unit,Nilai Preferensi (V)\n';
  ranked.forEach((h,i)=> csv += `${i+1},${h.id},"${h.nama}",${h.v.toFixed(4)}\n`);
  const blob = new Blob([csv], { type:'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'hasil-ranking-spk-motor-bekas.csv';
  link.click();
  URL.revokeObjectURL(url);
}

/* ================= NAVIGATION ================= */
const panelIds = ['p0','p1','p2','p3','p4'];
const steps = document.querySelectorAll('.step');
let current = 0;
function renderNav(){
  panelIds.forEach((p,i)=>{
    document.getElementById(p).classList.toggle('active', i===current);
    steps[i].classList.toggle('active', i===current);
  });
}
function goTo(delta){
  current = Math.min(panelIds.length-1, Math.max(0, current+delta));
  renderNav();
  window.scrollTo({top:0, behavior:'smooth'});
}
steps.forEach((s,i)=>s.addEventListener('click', ()=>{ current = i; renderNav(); }));

/* ================= INIT ================= */
renderKriteria();
renderAlternatif();
computeAll();
renderNav();
