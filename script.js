// ===== DATA: [nama, kategori, satuan, harga per satuan (Rp)] =====
const BAHAN = {
  beras:['Beras','Karbohidrat','g',15], mie:['Mie telur','Karbohidrat','g',24], kentang:['Kentang','Karbohidrat','g',18],
  telur:['Telur','Protein','butir',2200], ayam:['Daging ayam','Protein','g',40], sapi:['Daging sapi','Protein','g',140],
  lele:['Ikan lele','Protein','g',30], tempe:['Tempe','Protein','g',16], tahu:['Tahu','Protein','g',14],
  bayam:['Bayam','Sayur','g',14], kangkung:['Kangkung','Sayur','g',12], wortel:['Wortel','Sayur','g',18],
  kol:['Kol','Sayur','g',12], buncis:['Buncis','Sayur','g',20], tauge:['Tauge','Sayur','g',14],
  bawangM:['Bawang merah','Bumbu & Lainnya','g',45], bawangP:['Bawang putih','Bumbu & Lainnya','g',42],
  cabai:['Cabai','Bumbu & Lainnya','g',60], kecap:['Kecap manis','Bumbu & Lainnya','ml',35],
  minyak:['Minyak goreng','Bumbu & Lainnya','ml',19], santan:['Santan','Bumbu & Lainnya','ml',30],
  kacang:['Kacang tanah','Bumbu & Lainnya','g',32]
};
// waktu: 0 = sarapan, 1 = siang, 2 = malam. Takaran untuk 1 porsi.
const MENU = {
  nasgor:['Nasi goreng telur',[0,2],{beras:75,telur:1,kecap:10,bawangM:8,bawangP:4,minyak:10}],
  bubur:['Bubur ayam',[0],{beras:50,ayam:40,bawangP:3,kecap:5}],
  dadar:['Nasi telur dadar',[0],{beras:75,telur:1,bawangM:5,minyak:10}],
  miegor:['Mie goreng sayur',[0,2],{mie:80,telur:1,kol:30,wortel:20,kecap:10,minyak:10}],
  gado:['Gado-gado',[1,2],{kentang:60,tahu:50,tempe:50,kol:40,tauge:30,kacang:35,telur:1}],
  kecap:['Nasi ayam kecap',[1,2],{beras:100,ayam:100,kecap:20,bawangM:8,bawangP:4,minyak:10}],
  orek:['Orek tempe & bayam bening',[1,2],{beras:100,tempe:75,bayam:75,cabai:5,kecap:10,bawangM:8,minyak:8}],
  lele:['Pecel lele & kangkung',[1,2],{beras:100,lele:130,kangkung:75,cabai:10,bawangP:5,minyak:20}],
  sop:['Sop ayam sayur',[1,2],{beras:100,ayam:75,wortel:40,kentang:40,kol:30,bawangP:5}],
  rendang:['Nasi rendang',[1,2],{beras:100,sapi:80,santan:60,cabai:12,bawangM:12,bawangP:6}],
  tahu:['Tumis tahu buncis',[1,2],{beras:100,tahu:100,buncis:60,cabai:5,bawangM:8,minyak:10}]
};
const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const WAKTU = ['Sarapan','Makan Siang','Makan Malam'];
const KATEGORI = ['Protein','Karbohidrat','Sayur','Bumbu & Lainnya'];
const KUNCI = 'mealprep-v1';
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const rupiah = n => 'Rp' + Math.round(n).toLocaleString('id-ID');

// ===== PENYIMPANAN =====
let state = {porsi:1, rencana:{}, dibeli:{}, filter:'Semua'};
try { state = {...state, ...JSON.parse(localStorage.getItem(KUNCI))}; } catch (e) {}
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(state)); } catch (e) {} };

// ===== HITUNGAN =====
const biayaMenu = id => MENU[id]
  ? Object.entries(MENU[id][2]).reduce((t,[b,q]) => t + q * BAHAN[b][3], 0) : 0;
const pilihan = w => Object.keys(MENU).filter(id => MENU[id][1].includes(w));

// ===== TAMPILAN =====
function buatGrid() {
  $('#grid').innerHTML = HARI.map((h,d) => `
    <article class="hari reveal" style="--delay:${(d % 4) * 90}ms"><h3>${h}</h3>
    ${WAKTU.map((nama,w) => `<label>${nama}
      <select data-slot="${d}-${w}"><option value="">Belum dipilih</option>
      ${pilihan(w).map(id => `<option value="${id}">${MENU[id][0]}</option>`).join('')}
      </select></label><small data-harga="${d}-${w}"></small>`).join('')}
    <footer data-hari="${d}"></footer></article>`).join('');
}

function render() {
  const p = state.porsi, jumlah = {};
  let total = 0, terisi = 0;
  $('#porsi').textContent = p;
  $('#minus').disabled = p <= 1;
  $('#plus').disabled = p >= 20;

  HARI.forEach((_,d) => {
    let perHari = 0;
    WAKTU.forEach((_,w) => {
      const slot = `${d}-${w}`, id = state.rencana[slot], harga = biayaMenu(id) * p;
      $(`[data-slot="${slot}"]`).value = MENU[id] ? id : '';
      $(`[data-harga="${slot}"]`).textContent = harga ? rupiah(harga) : '';
      perHari += harga;
      if (!MENU[id]) return;
      terisi++;
      // Gabungkan bahan yang sama dari semua menu
      for (const [b,q] of Object.entries(MENU[id][2])) jumlah[b] = (jumlah[b] || 0) + q * p;
    });
    total += perHari;
    $(`[data-hari="${d}"]`).textContent = rupiah(perHari);
  });

  $('#total').textContent = rupiah(total);
  $('#terisi').textContent = `${terisi} / 21`;
  $('#rata').textContent = rupiah(terisi ? total / (terisi * p) : 0);
  $('#infoCetak').textContent = `${p} porsi, ${terisi} jadwal makan. Total ${rupiah(total)}`;
  renderBelanja(jumlah);
  simpan();
}

function takaran(q, satuan) {
  if (q >= 1000 && satuan === 'g') return (q/1000).toLocaleString('id-ID') + ' kg';
  if (q >= 1000 && satuan === 'ml') return (q/1000).toLocaleString('id-ID') + ' L';
  return `${q} ${satuan}`;
}

function renderBelanja(jumlah) {
  const kunci = Object.keys(jumlah);
  $('#filter').innerHTML = ['Semua', ...KATEGORI].map(k =>
    `<button data-filter="${k}" aria-pressed="${state.filter === k}">${k}</button>`).join('');
  $('#status').textContent = kunci.length
    ? `${kunci.filter(k => state.dibeli[k]).length} dari ${kunci.length} bahan sudah dibeli`
    : 'Daftar masih kosong. Pilih menu di atas atau tekan Auto-fill Hemat.';
  $('#daftar').innerHTML = KATEGORI.map(kat => {
    const item = kunci.filter(k => BAHAN[k][1] === kat);
    if (!item.length) return '';
    const sembunyi = state.filter !== 'Semua' && state.filter !== kat;
    return `<div class="kategori ${sembunyi ? 'hidden' : ''}"><h3>${kat}</h3>${item.map(k => `
      <label><input type="checkbox" data-bahan="${k}" ${state.dibeli[k] ? 'checked' : ''}>
      <span>${BAHAN[k][0]} (${takaran(jumlah[k], BAHAN[k][2])})</span>
      <b>${rupiah(jumlah[k] * BAHAN[k][3])}</b></label>`).join('')}</div>`;
  }).join('');
}

// ===== AKSI =====
const aksi = {
  hemat() {
    if (Object.keys(state.rencana).length && !confirm('Ganti semua menu dengan pilihan hemat?')) return;
    WAKTU.forEach((_,w) => {
      // 3 menu termurah, digilir agar tidak bosan
      const murah = pilihan(w).sort((a,b) => biayaMenu(a) - biayaMenu(b)).slice(0,3);
      HARI.forEach((_,d) => state.rencana[`${d}-${w}`] = murah[d % murah.length]);
    });
    state.dibeli = {};
    render();
  },
  reset() {
    if (!confirm('Kosongkan menu dan centang belanja minggu ini?')) return;
    state.rencana = {}; state.dibeli = {};
    render();
  },
  cetak() { window.print(); }
};

$('#minus').onclick = () => { state.porsi = Math.max(1, state.porsi - 1); render(); };
$('#plus').onclick = () => { state.porsi = Math.min(20, state.porsi + 1); render(); };

document.addEventListener('change', e => {
  const {slot, bahan} = e.target.dataset;
  if (slot) state.rencana[slot] = e.target.value;
  if (bahan) state.dibeli[bahan] = e.target.checked;
  render();
  if (bahan) $(`[data-bahan="${bahan}"]`).focus(); // jaga posisi keyboard
});

// ===== DROPDOWN =====
const dd = $('.dropdown'), ddBtn = $('#ddBtn');
function bukaMenu(buka) {
  dd.classList.toggle('open', buka);
  ddBtn.setAttribute('aria-expanded', buka);
}
ddBtn.onclick = () => bukaMenu(!dd.classList.contains('open'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && dd.classList.contains('open')) { bukaMenu(false); ddBtn.focus(); }
});

// ===== KLIK: tutup dropdown, aksi, filter, smooth scroll =====
const gerakMinim = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('click', e => {
  if (!dd.contains(e.target)) bukaMenu(false);
  const tombol = e.target.closest('[data-aksi]');
  if (tombol) { bukaMenu(false); aksi[tombol.dataset.aksi](); }
  const f = e.target.closest('[data-filter]');
  if (f) {
    state.filter = f.dataset.filter;
    render();
    $(`[data-filter="${state.filter}"]`).focus();
  }
  const link = e.target.closest('a[href^="#"]');
  if (link) {
    e.preventDefault();
    const target = $(link.getAttribute('href'));
    const atas = target.getBoundingClientRect().top + scrollY - $('#header').offsetHeight - 8;
    scrollTo({top: atas, behavior: gerakMinim.matches ? 'auto' : 'smooth'});
    history.replaceState(null, '', link.getAttribute('href'));
  }
});

// ===== HEADER & PROGRES SCROLL =====
function saatScroll() {
  const maks = document.documentElement.scrollHeight - innerHeight;
  $('#header').classList.toggle('scrolled', scrollY > 10);
  $('#progress').style.transform = `scaleX(${maks > 0 ? Math.min(scrollY / maks, 1) : 0})`;
}
addEventListener('scroll', saatScroll, {passive:true});
addEventListener('resize', saatScroll);

// ===== MULAI + SCROLL REVEAL =====
buatGrid();
render();
saatScroll();
if ('IntersectionObserver' in window) {
  const pengamat = new IntersectionObserver(daftar => daftar.forEach(d => {
    if (!d.isIntersecting) return;
    d.target.classList.add('show');
    pengamat.unobserve(d.target);
  }), {threshold:0.1});
  $$('.reveal').forEach(el => pengamat.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('show'));
}
