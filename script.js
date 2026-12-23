"use strict";

/* =========================================================
   KALENDER KERJA 2027
   ========================================================= */

const DAY_MS = 86400000;
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
  "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const STORAGE_KEY = "kalenderKerja2027.grup";

/* ---------- Data hari libur & informasi tanggal (34 data) ---------- */
const HOLIDAYS = [
  { date: "2027-01-01", name: "Tahun Baru 2027", type: "national" },
  { date: "2027-01-05", name: "Isra Mikraj Nabi Muhammad SAW", type: "national" },
  { date: "2027-01-09", name: "Ganti Hari", type: "ganti", ref: "2027-07-30" },
  { date: "2027-02-06", name: "Tahun Baru Imlek 2577", type: "national" },
  { date: "2027-02-20", name: "Ganti Hari", type: "ganti", ref: "2027-10-01" },
  { date: "2027-02-26", name: "Stock Opname Komponen (Parts)", type: "stock" },
  { date: "2027-03-01", name: "Stock Opname Barang Jadi (Finish Good)", type: "stock" },
  { date: "2027-03-08", name: "Hari Raya Nyepi (Tahun Baru Saka)", type: "national" },
  { date: "2027-03-09", name: "Cuti Massal Perusahaan (Idulfitri)", type: "cuti" },
  { date: "2027-03-10", name: "Hari Raya Idulfitri 1447 H (Hari ke-1)", type: "national" },
  { date: "2027-03-11", name: "Hari Raya Idulfitri 1447 H (Hari ke-2)", type: "national" },
  { date: "2027-03-12", name: "Cuti Massal Perusahaan (Idulfitri)", type: "cuti" },
  { date: "2027-03-15", name: "Cuti Massal Perusahaan (Idulfitri)", type: "cuti" },
  { date: "2027-03-26", name: "Wafat Isa Almasih", type: "national" },
  { date: "2027-03-28", name: "Paskah", type: "national" },
  { date: "2027-05-01", name: "Hari Buruh", type: "national" },
  { date: "2027-05-06", name: "Kenaikan Isa Almasih", type: "national" },
  { date: "2027-05-17", name: "Iduladha / Hari Raya 1447 H", type: "national" },
  { date: "2027-05-20", name: "Hari Raya Waisak", type: "national" },
  { date: "2027-05-22", name: "Ganti Hari", type: "ganti", ref: "2027-05-31" },
  { date: "2027-05-31", name: "Libur Pengganti", type: "pengganti", ref: "2027-05-22" },
  { date: "2027-06-01", name: "Hari Lahir Pancasila", type: "national" },
  { date: "2027-06-06", name: "Tahun Baru Islam", type: "national" },
  { date: "2027-07-30", name: "Libur Pengganti", type: "pengganti", ref: "2027-01-09" },
  { date: "2027-08-13", name: "Pemeliharaan Kelistrikan (Electric Maintenance)", type: "maint" },
  { date: "2027-08-15", name: "Maulid Nabi Muhammad SAW", type: "national" },
  { date: "2027-08-17", name: "Hari Kemerdekaan RI", type: "national" },
  { date: "2027-08-31", name: "Stock Opname Komponen (Parts)", type: "stock" },
  { date: "2027-09-01", name: "Stock Opname Barang Jadi (Finish Good)", type: "stock" },
  { date: "2027-10-01", name: "Libur Pengganti", type: "pengganti", ref: "2027-02-20" },
  { date: "2027-10-23", name: "Ganti Hari", type: "ganti", ref: "2027-10-29" },
  { date: "2027-10-29", name: "Libur Pengganti", type: "pengganti", ref: "2027-10-23" },
  { date: "2027-12-25", name: "Hari Natal", type: "national" },
  { date: "2027-12-26", name: "Isra Mikraj Nabi Muhammad SAW", type: "national" }
];

const HOLIDAY_MAP = {};
HOLIDAYS.forEach(h => { HOLIDAY_MAP[h.date] = h; });

/* ---------- Rotasi shift ---------- */
const SHIFT_PATTERN = {
  "Wawan": [1, 3, 2],
  "Ahmad Marus": [2, 1, 3],
  "Iwan Nugraha": [3, 2, 1],
  "Patrol Agus Kurniawan" : [3,1,2],
  "Patrol Rohmad Santoso" : [2,3,1],
  "Patrol Agus Budi" : [1,2,3]
};
const ROTATION_ANCHOR = dayNum(2027, 0, 4);

/* ---------- Utilitas tanggal (UTC murni) ---------- */
function dayNum(y, m, d) { return Math.floor(Date.UTC(y, m, d) / DAY_MS); }
function fromDayNum(n) {
  const dt = new Date(n * DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate() };
}
function weekdayMon0(n) { return (((n + 3) % 7) + 7) % 7; }
function pad(n) { return String(n).padStart(2, "0"); }
function isoOf(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
function longDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return d + " " + MONTHS[m - 1] + " " + y;
}
function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }

function getShift(group, n) {
  const monday = n - weekdayMon0(n);
  const weekOffset = Math.round((monday - ROTATION_ANCHOR) / 7);
  const idx = (((weekOffset + 1) % 3) + 3) % 3;
  return SHIFT_PATTERN[group][idx];
}

function describe(h) {
  if (h.type === "ganti") return "Ganti Hari untuk tanggal " + longDate(h.ref);
  if (h.type === "pengganti") return "Libur Pengganti dari " + longDate(h.ref);
  return h.name;
}

/* ---------- State ---------- */
const now = new Date();
const todayNum = dayNum(now.getFullYear(), now.getMonth(), now.getDate());
let viewYear = now.getFullYear();
let viewMonth = now.getMonth();
let currentGroup = "Ahmad Marus";

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && SHIFT_PATTERN[saved]) currentGroup = saved;
} catch (e) { /* localStorage tidak tersedia */ }

/* ---------- Elemen ---------- */
const $body = document.getElementById("calendarBody");
const $title = document.getElementById("monthTitle");
const $workdayCount = document.getElementById("workdayCount");
const $info = document.getElementById("infoContainer");
const $select = document.getElementById("groupSelect");
const $slide = document.getElementById("calendarSlide");
const $wrap = document.getElementById("calendarWrap");
const $groupName = document.getElementById("shiftGroupName");
const $btnInstall = document.getElementById("btnInstall");

/* ---------- Render kalender ---------- */
function render(direction) {
  $title.textContent = MONTHS[viewMonth] + " " + viewYear;
  $groupName.textContent = currentGroup;
  const WORKDAYS_2027 = [20, 21, 16, 22, 18, 21, 21, 20, 22, 20, 22, 22];

  $workdayCount.textContent = viewYear === 2027
    ? WORKDAYS_2027[viewMonth] + " hari kerja"
    : "";

  const firstN = dayNum(viewYear, viewMonth, 1);
  const offset = weekdayMon0(firstN);
  const total = daysInMonth(viewYear, viewMonth);
  const rows = Math.ceil((offset + total) / 7);
  const startN = firstN - offset;

  let html = "";
  for (let r = 0; r < rows; r++) {
    html += "<tr>";
    const rowStart = startN + r * 7;
    const rowShift = getShift(currentGroup, rowStart);

    for (let c = 0; c < 7; c++) {
      const n = rowStart + c;
      const dt = fromDayNum(n);
      const iso = isoOf(dt.y, dt.m, dt.d);
      const h = HOLIDAY_MAP[iso];

      const cls = ["cell", "s" + rowShift];
      if (dt.m !== viewMonth) cls.push("other");
      if (n === todayNum) cls.push("today");

      let tip = DAYS[c] + ", " + longDate(iso) + " — Shift " + rowShift + " (" + currentGroup + ")";
      let eventLabel = "", plain = "", tri = "";
      let hasFullBg = false;

      if (h) {
        tip += " — " + describe(h);
        if (h.type === "national") {
          cls.push("bg-hol"); eventLabel = h.name; hasFullBg = true;
        } else if (h.type === "cuti") {
          cls.push("bg-cuti"); eventLabel = h.name; hasFullBg = true;
        } else if (h.type === "maint") {
          cls.push("bg-maint"); eventLabel = h.name; hasFullBg = true;
        } else if (h.type === "stock") {
          cls.push("stock"); plain = h.name;
        } else if (h.type === "ganti") {
          cls.push("tri-up");
          tri = '<svg class="tri" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,4 97,97 3,97"/></svg>';
        } else if (h.type === "pengganti") {
          cls.push("tri-down");
          tri = '<svg class="tri" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="3,3 97,3 50,96"/></svg>';
        }
      }

      if (!hasFullBg && c >= 5) {
        cls.push("bg-we");
        hasFullBg = true;
      }

      if (n === todayNum) tip += " — Hari ini";

      const stripHtml = hasFullBg ? '<div class="shift-strip s' + rowShift + '"></div>' : "";
      const labelHtml = eventLabel ? '<div class="event-label">' + eventLabel + "</div>" : "";
      const plainHtml = plain ? '<div class="plain">' + plain + "</div>" : "";

      html += '<td><div class="' + cls.join(" ") + '" title="' + tip + '">' +
        '<span class="num">' + dt.d + "</span>" +
        tri + labelHtml + plainHtml + stripHtml +
        "</div></td>";
    }

    html += '<td><div class="shift-box s' + rowShift + '" title="Shift ' + rowShift + " — " + currentGroup + '">' +
      "<b>" + rowShift + "</b><small>Shift " + rowShift + "</small></div></td>";
    html += "</tr>";
  }

  $body.innerHTML = html;
  renderInfo();

  if (direction) {
    $slide.classList.remove("slide-next", "slide-prev");
    void $slide.offsetWidth;
    $slide.classList.add(direction === "next" ? "slide-next" : "slide-prev");
  }
}

/* ---------- Informasi bulan ini ---------- */
function markerFor(type) {
  switch (type) {
    case "national": return '<span class="mk dot hol"></span>';
    case "cuti": return '<span class="mk dot cuti"></span>';
    case "maint": return '<span class="mk dot maint"></span>';
    case "stock": return '<span class="mk stock"></span>';
    case "ganti": return '<span class="mk">▲</span>';
    case "pengganti": return '<span class="mk">▼</span>';
  }
  return '<span class="mk"></span>';
}

function renderInfo() {
  const prefix = viewYear + "-" + pad(viewMonth + 1) + "-";
  const items = HOLIDAYS.filter(h => h.date.startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!items.length) {
    $info.innerHTML = '<p class="info-empty">Tidak ada informasi khusus pada bulan ini.</p>';
    return;
  }
  let html = '<ul class="info-list">';
  items.forEach(h => {
    const [, m, d] = h.date.split("-").map(Number);
    html += "<li>" + markerFor(h.type) + '<span><span class="d">' + d + " " + MONTHS[m - 1] +
      "</span> - " + describe(h) + "</span></li>";
  });
  html += "</ul>";
  $info.innerHTML = html;
}

/* ---------- Navigasi ---------- */
function changeMonth(delta) {
  viewMonth += delta;
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  render(delta > 0 ? "next" : "prev");
}
function goToday() {
  const t = new Date();
  const dir = (t.getFullYear() * 12 + t.getMonth()) >= (viewYear * 12 + viewMonth) ? "next" : "prev";
  viewYear = t.getFullYear();
  viewMonth = t.getMonth();
  render(dir);
}

document.getElementById("btnPrev").addEventListener("click", () => changeMonth(-1));
document.getElementById("btnNext").addEventListener("click", () => changeMonth(1));
document.getElementById("btnToday").addEventListener("click", goToday);
document.getElementById("btnPrint").addEventListener("click", () => window.print());

$select.value = currentGroup;
$select.addEventListener("change", () => {
  currentGroup = $select.value;
  try { localStorage.setItem(STORAGE_KEY, currentGroup); } catch (e) { /* abaikan */ }
  render();
});

document.addEventListener("keydown", e => {
  if (e.target && (e.target.tagName === "SELECT" || e.target.tagName === "INPUT")) return;
  if (e.key === "ArrowLeft") changeMonth(-1);
  if (e.key === "ArrowRight") changeMonth(1);
});

/* ---------- Swipe ---------- */
let touchX = 0, touchY = 0, touching = false;
$wrap.addEventListener("touchstart", e => {
  if (e.touches.length !== 1) { touching = false; return; }
  touching = true;
  touchX = e.touches[0].clientX;
  touchY = e.touches[0].clientY;
}, { passive: true });
$wrap.addEventListener("touchend", e => {
  if (!touching) return;
  touching = false;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchX;
  const dy = t.clientY - touchY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    changeMonth(dx < 0 ? 1 : -1);
  }
}, { passive: true });

/* ---------- PWA Install ---------- */
let deferredPrompt = null;

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* abaikan jika dibuka lewat file:// */ });
  });
}

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
});

window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
  if (window.Swal) {
    Swal.fire({
      title: "Berhasil dipasang",
      text: "Tunggu beberapa menit dan Kalender Kerja Sharp sudah tersedia di layar utama HP Anda.",
      icon: "success",
      confirmButtonColor: "#2563eb"
    });
  }
});

$btnInstall.addEventListener("click", async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    return;
  }

  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  let msg = "Untuk memasang aplikasi ini, buka menu browser (ikon titik tiga) lalu pilih <b>Tambahkan ke layar utama</b> atau <b>Install app</b>.";
  if (isStandalone) {
    msg = "Aplikasi sudah terpasang dan sedang berjalan dalam mode aplikasi.";
  } else if (isIOS) {
    msg = "Di Safari iPhone/iPad: ketuk tombol <b>Share (Bagikan)</b> lalu pilih <b>Add to Home Screen</b>.";
  }

  if (window.Swal) {
    Swal.fire({
      title: "Pasang di Layar HP",
      html: msg,
      confirmButtonText: "Tutup",
      confirmButtonColor: "#2563eb",
      customClass: { popup: "legend-popup" }
    });
  } else {
    alert(msg.replace(/<[^>]+>/g, ""));
  }
});

/* ---------- Pop-up legenda ---------- */
function showLegend() {
  const html =
    '<ul class="legend-list">' +
    '<li><span class="legend-sw hol"></span>Blok merah : Libur Nasional.</li>' +
    '<li><span class="legend-sw cuti"></span>Blok kuning : Cuti Massal.</li>' +
    '<li><span class="legend-sw maint"></span>Blok tosca : Pemeliharaan Kelistrikan.</li>' +
    '<li><span class="legend-sw we"></span>Blok abu-abu : Sabtu &amp; Minggu.</li>' +
    '<li><span class="legend-sw">▲</span>Segitiga ke atas (▲): Ganti Hari.</li>' +
    '<li><span class="legend-sw">▼</span>Segitiga terbalik (▼): Libur Pengganti.</li>' +
    '<li><span class="legend-sw stock"></span>Border tebal: Stock Opname.</li>' +
    '<li><span class="legend-sw today"></span>Bingkai biru: Hari ini.</li>' +
    "</ul>" +
    '<div class="legend-note">Shift berganti setiap hari Senin dengan pola 3 minggu.</div>';

  if (window.Swal) {
    Swal.fire({
      title: "KETERANGAN KALENDER",
      html: html,
      confirmButtonText: "Tutup",
      confirmButtonColor: "#2563eb",
      width: 460,
      backdrop: "rgba(15, 23, 42, 0.35)",
      customClass: { popup: "legend-popup" }
    });
  } else {
    alert("KETERANGAN KALENDER\n\nPutih = Shift 1\n#efedf2 = Shift 2\n#f8cbac = Shift 3\nBlok merah/kuning/tosca/abu = Libur/Cuti/Maint/Weekend (strip shift di bawah)\n▲ Ganti Hari\n▼ Libur Pengganti\nBorder tebal = Stock Opname");
  }
}
document.getElementById("btnInfo").addEventListener("click", showLegend);

/* ---------- Validasi internal ---------- */
console.assert(HOLIDAYS.length === 34, "Data harus berjumlah 34");
console.assert(getShift("Wawan", dayNum(2027, 0, 1)) === 1, "1 Jan Wawan = Shift 1");
console.assert(getShift("Wawan", dayNum(2027, 0, 4)) === 3, "4 Jan Wawan = Shift 3");
console.assert(getShift("Ahmad Marus", dayNum(2027, 0, 11)) === 3, "11 Jan Ahmad = Shift 3");
console.assert(getShift("Iwan Nugraha", dayNum(2027, 0, 18)) === 3, "18 Jan Iwan = Shift 3");
console.assert(weekdayMon0(dayNum(2027, 0, 1)) === 4, "1 Jan 2027 = Jumat");

render();
