/* HantuDompet v1 — static vanilla JS, no dependencies, no backend.
   Data lives in localStorage only (SPEC §7). Pure logic is exported for
   node testing; all DOM wiring is guarded so the file also loads in node. */
'use strict';

/* ---------- Data keys (SPEC §7) ---------- */
var K = {
  expenses: 'hd.expenses.v1',
  budget: 'hd.budget.v1',
  rules: 'hd.rules.v1',
  corrections: 'hd.corrections.v1',
  streak: 'hd.streak.v1',
  settings: 'hd.settings.v1'
};

var store = (function () {
  if (typeof localStorage !== 'undefined') return localStorage;
  var mem = {};
  return {
    getItem: function (k) { return k in mem ? mem[k] : null; },
    setItem: function (k, v) { mem[k] = String(v); },
    removeItem: function (k) { delete mem[k]; }
  };
})();

function loadJSON(key, fallback) {
  try {
    var raw = store.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function saveJSON(key, val) { store.setItem(key, JSON.stringify(val)); }

/* ---------- Categories (SPEC §3.2) ---------- */
var CATEGORIES = [
  { id: 'food',      icon: '🍜', name: 'Makan & Minum', keywords: ['kopi','nasi','bakso','mie','ayam','makan','minum','sarapan','resto','warung','soto','sate','bubur','roti','teh','jus','es','snack','jajan','pizza','burger','gado','pecel','rendang','telur','sayur','buah','susu','coklat','kue','donat','indomie','seblak','cilok','gorengan','siomay','batagor','nasi padang','ayam geprek','soto ayam','kopi susu'] },
  { id: 'transport', icon: '🛵', name: 'Transport', keywords: ['bensin','ojol','ojek','grab','gojek','parkir','tol','bus','angkot','kereta','taksi','travel','bbm','solar','pertamax','motor','mobil','tiket','maxim','go-ride'] },
  { id: 'shopping',  icon: '🛍️', name: 'Belanja', keywords: ['belanja','baju','celana','sepatu','tas','toko','indomaret','alfamart','shopee','tokopedia','skincare','sabun','sampo','deterjen','hp','charger','mainan','dompet','kacamata','topi'] },
  { id: 'bills',     icon: '🧾', name: 'Tagihan', keywords: ['listrik','air','wifi','internet','pulsa','paket data','langganan','netflix','spotify','sewa','kos','kontrakan','iuran','pajak','bpjs','pln','pdam','cicilan'] },
  { id: 'fun',       icon: '🎮', name: 'Hiburan', keywords: ['game','nonton','bioskop','film','konser','karaoke','topup','diamond','hiburan','liburan','wisata','hotel','youtube premium','tiktok'] },
  { id: 'health',    icon: '💊', name: 'Kesehatan', keywords: ['obat','dokter','klinik','rumah sakit','vitamin','apotek','periksa','gigi','pijat','gym','salon','masker'] },
  { id: 'edu',       icon: '📚', name: 'Pendidikan', keywords: ['buku','kursus','les','sekolah','kuliah','spp','ujian','seminar','workshop','belajar','modul','bimbel'] },
  { id: 'other',     icon: '👻', name: 'Lainnya', keywords: [] }
];
function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
  return CATEGORIES[CATEGORIES.length - 1];
}

/* ---------- Amount parsing: "kopi 25rb" -> 25000 ---------- */
function parseAmount(text) {
  var m = text.match(/(\d+(?:[.,]\d{3})*(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i);
  if (!m) return null;
  var numStr = m[1];
  var suffix = (m[2] || '').toLowerCase();
  // "25.000" / "25,000" = thousands; "1,5" = decimal 1.5
  if (/[.,]\d{3}(?:[.,]\d{3})*$/.test(numStr)) {
    numStr = numStr.replace(/[.,]/g, '');
  } else {
    numStr = numStr.replace(',', '.');
  }
  var n = parseFloat(numStr);
  if (!isFinite(n) || n <= 0) return null;
  if (suffix === 'jt' || suffix === 'juta') n *= 1000000;
  else if (suffix === 'rb' || suffix === 'ribu' || suffix === 'k') n *= 1000;
  return Math.round(n);
}

function guessCategory(text, rules) {
  var t = ' ' + text.toLowerCase() + ' ';
  rules = rules || {};
  // Personal rules first (learned from 2x corrections).
  var words = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  for (var w = 0; w < words.length; w++) {
    if (rules[words[w]]) return rules[words[w]];
  }
  // Longest keyword match wins (so "kopi susu" beats "kopi" alone is same cat; keeps multi-word phrases).
  var best = null, bestLen = 0;
  for (var i = 0; i < CATEGORIES.length; i++) {
    var cat = CATEGORIES[i];
    for (var j = 0; j < cat.keywords.length; j++) {
      var kw = cat.keywords[j];
      if (t.indexOf(kw) !== -1 && kw.length > bestLen) { best = cat.id; bestLen = kw.length; }
    }
  }
  return best || 'other';
}

function parseQuickText(text, rules) {
  var amount = parseAmount(text || '');
  var category = guessCategory(text || '', rules);
  var note = (text || '').replace(/(\d+(?:[.,]\d{3})*(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i, '').trim();
  return { amount: amount, category: category, note: note };
}

/* ---------- Learning from corrections (SPEC §3.2) ---------- */
function learnCorrection(note, newCategoryId) {
  var firstWord = (note || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)[0];
  if (!firstWord) return null;
  var corrections = loadJSON(K.corrections, {});
  corrections[firstWord] = corrections[firstWord] || {};
  corrections[firstWord][newCategoryId] = (corrections[firstWord][newCategoryId] || 0) + 1;
  saveJSON(K.corrections, corrections);
  if (corrections[firstWord][newCategoryId] >= 2) {
    var rules = loadJSON(K.rules, {});
    rules[firstWord] = newCategoryId;
    saveJSON(K.rules, rules);
    return { word: firstWord, category: newCategoryId };
  }
  return null;
}

/* ---------- Dates ---------- */
function dayStr(d) {
  var y = d.getFullYear();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var dd = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + dd;
}
function todayStr() { return dayStr(new Date()); }
function addDaysStr(base, n) { var d = new Date(base + 'T12:00:00'); d.setDate(d.getDate() + n); return dayStr(d); }

/* ---------- Streak (SPEC §3.5) ---------- */
var BADGES = { '3': 'Kuntilanak Ramah', '7': 'Penjaga Gerbang', '14': 'Penjaga Makam', '30': 'Tuan Rumah Abadi' };
function markRitual(dateStr) {
  var s = loadJSON(K.streak, { lastRitualDate: null, streak: 0, best: 0, badges: [] });
  if (s.lastRitualDate === dateStr) return s; // already lit today
  if (s.lastRitualDate === addDaysStr(dateStr, -1)) s.streak += 1;
  else s.streak = 1;
  s.lastRitualDate = dateStr;
  if (s.streak > s.best) s.best = s.streak;
  Object.keys(BADGES).forEach(function (n) {
    if (s.streak >= +n && s.badges.indexOf(n) === -1) s.badges.push(n);
  });
  saveJSON(K.streak, s);
  return s;
}

/* ---------- Budget status (SPEC §3.4) ---------- */
function budgetStatus(spentToday, dailyBudget) {
  if (!dailyBudget || dailyBudget <= 0) return { pct: 0, level: 'none', left: null };
  var pct = spentToday / dailyBudget;
  var level = pct >= 1 ? 'crit' : pct >= 0.9 ? 'danger' : pct >= 0.75 ? 'warn' : 'ok';
  return { pct: pct, level: level, left: dailyBudget - spentToday };
}
function budgetMessage(status) {
  if (status.level === 'crit') return 'Lilinmu sudah habis terbakar — anggaran harian jebol. Hantu tanggal tua sudah mengintip dari jendela.';
  if (status.level === 'danger') return 'Lilinmu tinggal sumbu — sudah 90% anggaran harian terpakai, hati-hati, hantu tanggal tua sudah mengintip.';
  if (status.level === 'warn') return 'Lilinmu sudah menyusut 75% — pelan-pelan, dompetmu mulai merinding.';
  return null;
}
/* Payday-ghost projection: if the last-7-day pace holds, when does the monthly budget run out? */
function paydayProjection(expenses, monthlyBudget, now) {
  if (!monthlyBudget || monthlyBudget <= 0) return null;
  now = now || new Date();
  var monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  var spentMonth = 0, spent7 = 0;
  var sevenAgo = now.getTime() - 7 * 86400000;
  expenses.forEach(function (e) {
    if (e.ts >= monthStart.getTime()) spentMonth += e.amount;
    if (e.ts >= sevenAgo) spent7 += e.amount;
  });
  var daysElapsed = Math.max(1, now.getDate());
  var rate = spent7 / 7;
  if (rate <= 0) return { spentMonth: spentMonth, rate: 0, runsOut: null, daysLeft: null };
  var remaining = monthlyBudget - spentMonth;
  if (remaining <= 0) return { spentMonth: spentMonth, rate: rate, runsOut: dayStr(now), daysLeft: 0 };
  var daysLeft = Math.floor(remaining / rate);
  var out = new Date(now.getTime() + daysLeft * 86400000);
  var monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { spentMonth: spentMonth, rate: rate, runsOut: dayStr(out), daysLeft: daysLeft, beforeMonthEnd: out <= monthEnd };
}

/* ---------- Expenses ---------- */
function getExpenses() { return loadJSON(K.expenses, []); }
function addExpense(amount, categoryId, note, ts, source) {
  if (!amount || amount < 1) return null;
  var list = getExpenses();
  var exp = {
    id: 'e' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
    ts: ts || Date.now(),
    amount: Math.round(amount),
    category: categoryById(categoryId).id,
    note: (note || '').slice(0, 80),
    source: source || 'manual'
  };
  list.push(exp);
  saveJSON(K.expenses, list);
  markRitual(dayStr(new Date(exp.ts)));
  return exp;
}
function deleteExpense(id) {
  saveJSON(K.expenses, getExpenses().filter(function (e) { return e.id !== id; }));
}
function changeExpenseCategory(id, newCategoryId) {
  var list = getExpenses();
  var learned = null;
  list.forEach(function (e) {
    if (e.id === id) { learned = learnCorrection(e.note, newCategoryId); e.category = newCategoryId; }
  });
  saveJSON(K.expenses, list);
  return learned;
}
function getBudget() {
  var b = loadJSON(K.budget, {});
  return { daily: b.daily != null ? b.daily : 100000, monthly: b.monthly != null ? b.monthly : null };
}
function sumBetween(expenses, fromTs, toTs) {
  return expenses.filter(function (e) { return e.ts >= fromTs && e.ts < toTs; })
    .reduce(function (s, e) { return s + e.amount; }, 0);
}
function topCategory(expenses) {
  var totals = {};
  expenses.forEach(function (e) { totals[e.category] = (totals[e.category] || 0) + e.amount; });
  var best = null, bestAmt = 0;
  Object.keys(totals).forEach(function (k) { if (totals[k] > bestAmt) { best = k; bestAmt = totals[k]; } });
  return best ? { id: best, amount: bestAmt } : null;
}

/* ---------- Formatting ---------- */
function rp(n) { return 'Rp' + Math.round(n).toLocaleString('id-ID'); }

/* ---------- DOM (browser only) ---------- */
if (typeof document !== 'undefined') {
  var addDateOffset = 0; // 0 = hari ini, -1 = kemarin
  var selectedCategory = 'other';
  var guessedCategory = 'other';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.remove('active'); });
    $('screen-' + name).classList.add('active');
    document.querySelectorAll('.nav-btn[data-nav]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === name);
    });
    if (name === 'history') renderHistory();
    if (name === 'summary') renderSummary();
    if (name === 'settings') renderSettings();
    window.scrollTo(0, 0);
  }

  function renderHome() {
    var expenses = getExpenses();
    var budget = getBudget();
    var now = new Date();
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var todayList = expenses.filter(function (e) { return e.ts >= startToday; });
    var spentToday = todayList.reduce(function (s, e) { return s + e.amount; }, 0);
    $('today-total').textContent = rp(spentToday);
    $('today-count').textContent = todayList.length;
    var top = topCategory(todayList);
    $('today-top').textContent = top ? categoryById(top.id).icon + ' ' + categoryById(top.id).name : '—';
    var st = budgetStatus(spentToday, budget.daily);
    var fill = $('candle-fill');
    fill.style.height = Math.max(0, Math.min(100, 100 - st.pct * 100)) + '%';
    fill.className = 'candle-fill' + (st.level === 'crit' || st.level === 'danger' ? ' crit' : st.level === 'warn' ? ' warn' : '');
    $('budget-left').textContent = st.left == null ? '—' : rp(Math.max(0, st.left));
    $('budget-daily').textContent = rp(budget.daily);
    var banner = $('budget-banner');
    var msg = budgetMessage(st);
    if (msg) { banner.textContent = msg; banner.className = 'banner' + (st.level === 'crit' ? ' danger' : ''); banner.classList.remove('hidden'); }
    else { banner.classList.add('hidden'); }
    var ghost = $('ghost');
    var mouth = $('ghost-mouth');
    ghost.classList.toggle('pale', st.level === 'crit');
    mouth.className = 'mouth ' + (st.level === 'crit' ? 'pale' : st.level === 'warn' || st.level === 'danger' ? 'worried' : 'smile');
    $('ghost-line').textContent =
      todayList.length === 0 ? 'Rumah masih sepi… belum ada pengeluaran yang gentayangan hari ini.' :
      st.level === 'crit' ? 'Si Dompet pucat pasi — anggaran hari ini sudah habis.' :
      st.level === 'warn' ? 'Si Dompet mulai cemas — lilinmu menyusut cepat.' :
      'Si Dompet tersenyum — dompetmu masih aman malam ini.';
    // Streak
    var s = loadJSON(K.streak, { lastRitualDate: null, streak: 0, best: 0, badges: [] });
    $('streak-count').textContent = s.streak;
    var candles = '';
    for (var i = 6; i >= 0; i--) {
      var d = addDaysStr(todayStr(), -i);
      var lit = s.lastRitualDate && d <= s.lastRitualDate && (new Date(d) >= new Date(addDaysStr(s.lastRitualDate, -(s.streak - 1))));
      candles += '<span class="' + (lit ? 'lit' : 'unlit') + '">🕯️</span>';
    }
    $('streak-candles').innerHTML = candles;
    $('streak-note').textContent =
      s.lastRitualDate === todayStr() ? 'Lilin malam ini sudah menyala. Para penghuni rumah bangga.' :
      s.streak > 0 ? 'Streak ' + s.streak + ' malam — jangan biarkan lilin padam malam ini.' :
      'Catat satu pengeluaran (atau tandai hari tanpa pengeluaran) untuk menyalakan lilin malam ini.';
    $('badges').innerHTML = (s.badges || []).map(function (n) {
      return '<span class="badge">🏅 ' + BADGES[n] + ' · ' + n + ' hari</span>';
    }).join('');
  }

  function renderHistory() {
    var list = getExpenses().slice().sort(function (a, b) { return b.ts - a.ts; });
    var box = $('history-list');
    if (!list.length) { box.innerHTML = '<p class="empty">Lorong masih kosong — belum ada arwah catatan yang lewat.</p>'; return; }
    var byDay = {};
    list.forEach(function (e) { var d = dayStr(new Date(e.ts)); (byDay[d] = byDay[d] || []).push(e); });
    var html = '';
    Object.keys(byDay).sort().reverse().forEach(function (d) {
      var dayList = byDay[d];
      var total = dayList.reduce(function (s, e) { return s + e.amount; }, 0);
      html += '<div class="history-day"><h3>' + esc(d) + ' · ' + rp(total) + '</h3>';
      dayList.forEach(function (e) {
        var c = categoryById(e.category);
        html += '<div class="history-item"><div><span class="cat" data-id="' + e.id + '" title="Ketuk untuk ubah kategori">' + c.icon + ' ' + esc(c.name) + '</span><div class="note">' + esc(e.note || '—') + '</div></div><span class="amount">' + rp(e.amount) + '</span><button class="del" data-del="' + e.id + '" aria-label="Hapus">✕</button></div>';
      });
      html += '</div>';
    });
    box.innerHTML = html;
    box.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (confirm('Hapus catatan ini? Arwahnya tidak bisa kembali.')) { deleteExpense(b.getAttribute('data-del')); renderHistory(); renderHome(); }
      });
    });
    box.querySelectorAll('[data-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-id');
        var exp = getExpenses().find(function (e) { return e.id === id; });
        if (!exp) return;
        var names = CATEGORIES.map(function (c, i) { return (i + 1) + '. ' + c.icon + ' ' + c.name; }).join('\n');
        var pick = prompt('Ubah kategori menjadi (isi nomor):\n' + names, String(CATEGORIES.findIndex(function (c) { return c.id === exp.category; }) + 1));
        var idx = parseInt(pick, 10) - 1;
        if (CATEGORIES[idx] && CATEGORIES[idx].id !== exp.category) {
          var learned = changeExpenseCategory(id, CATEGORIES[idx].id);
          renderHistory(); renderHome();
          if (learned) alert('Si Dompet mengingat: kata "' + learned.word + '" sekarang berarti ' + categoryById(learned.category).name + '.');
        }
      });
    });
  }

  function renderSummary() {
    var expenses = getExpenses();
    var now = new Date();
    var todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var weekTotal = 0, dayTotals = [];
    for (var i = 6; i >= 0; i--) {
      var from = todayStart - i * 86400000, to = from + 86400000;
      var t = sumBetween(expenses, from, to);
      dayTotals.push({ label: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][new Date(from).getDay()], total: t });
      weekTotal += t;
    }
    $('week-total').textContent = rp(weekTotal);
    var weekList = expenses.filter(function (e) { return e.ts >= todayStart - 6 * 86400000; });
    var top = topCategory(weekList);
    $('week-top').textContent = top ? categoryById(top.id).icon + ' ' + categoryById(top.id).name + ' (' + rp(top.amount) + ')' : '—';
    var max = Math.max.apply(null, dayTotals.map(function (d) { return d.total; }).concat([1]));
    $('week-chart').innerHTML = dayTotals.map(function (d) {
      return '<div class="bar-col"><div class="bar" style="height:' + Math.round(d.total / max * 100) + '%"></div><span>' + d.label + '</span></div>';
    }).join('');
    var prevWeek = sumBetween(expenses, todayStart - 13 * 86400000, todayStart - 6 * 86400000);
    if (prevWeek > 0) {
      var diff = Math.round((weekTotal - prevWeek) / prevWeek * 100);
      $('week-compare').textContent = diff >= 0
        ? 'Minggu ini ' + rp(weekTotal) + ' vs minggu lalu ' + rp(prevWeek) + ' — naik ' + diff + '%. Hantu-hantu belanja sedang ramai.'
        : 'Minggu ini ' + rp(weekTotal) + ' vs minggu lalu ' + rp(prevWeek) + ' — turun ' + Math.abs(diff) + '%. Dompetmu bernapas lega.';
    } else {
      $('week-compare').textContent = 'Belum ada data minggu lalu untuk dibandingkan — isi seminggu dulu, nanti Si Dompet membandingkannya.';
    }
    var budget = getBudget();
    var proj = paydayProjection(expenses, budget.monthly, now);
    if (!proj) {
      $('payday-ghost').textContent = 'Atur anggaran bulanan di Pengaturan supaya Si Dompet bisa meramal tanggal dompetmu habis.';
    } else if (proj.rate <= 0) {
      $('payday-ghost').textContent = 'Belum ada pengeluaran 7 hari terakhir — hantu tanggal tua belum punya jejak untuk diikuti.';
    } else if (proj.daysLeft <= 0) {
      $('payday-ghost').textContent = 'Anggaran bulanan sudah habis — hantu tanggal tua sudah mengetuk pintumu.';
    } else if (proj.beforeMonthEnd) {
      $('payday-ghost').textContent = 'Dengan laju ' + rp(Math.round(proj.rate)) + '/hari, anggaran bulananmu habis sekitar ' + proj.runsOut + ' (' + proj.daysLeft + ' hari lagi) — sebelum akhir bulan. Pelan-pelan!';
    } else {
      $('payday-ghost').textContent = 'Dengan laju ' + rp(Math.round(proj.rate)) + '/hari, anggaran bulananmu aman sampai akhir bulan. Hantu tanggal tua mundur teratur.';
    }
  }

  function renderSettings() {
    var budget = getBudget();
    $('input-budget-daily').value = budget.daily;
    $('input-budget-monthly').value = budget.monthly == null ? '' : budget.monthly;
    var rules = loadJSON(K.rules, {});
    var list = $('rules-list');
    var keys = Object.keys(rules);
    list.innerHTML = keys.length ? keys.map(function (w) {
      return '<li><span>“' + esc(w) + '” → ' + esc(categoryById(rules[w]).name) + '</span><button data-word="' + esc(w) + '">hapus</button></li>';
    }).join('') : '<li class="muted">Belum ada aturan pribadi.</li>';
    list.querySelectorAll('[data-word]').forEach(function (b) {
      b.addEventListener('click', function () {
        var r = loadJSON(K.rules, {}); delete r[b.getAttribute('data-word')]; saveJSON(K.rules, r); renderSettings();
      });
    });
  }

  function renderChips() {
    $('category-chips').innerHTML = CATEGORIES.map(function (c) {
      var cls = 'chip' + (c.id === selectedCategory ? ' selected' : '') + (c.id === guessedCategory && c.id !== selectedCategory ? ' guess' : '');
      return '<button class="' + cls + '" data-cat="' + c.id + '">' + c.icon + ' ' + esc(c.name) + '</button>';
    }).join('');
    $('category-chips').querySelectorAll('[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () { selectedCategory = b.getAttribute('data-cat'); renderChips(); });
    });
  }

  function openAdd() {
    addDateOffset = 0;
    $('add-date-label').textContent = 'Hari ini';
    $('input-quick').value = ''; $('input-amount').value = ''; $('input-note').value = '';
    $('add-error').classList.add('hidden');
    guessedCategory = 'other'; selectedCategory = 'other';
    renderChips();
    $('add-modal').classList.remove('hidden');
    $('input-quick').focus();
  }
  function closeAdd() { $('add-modal').classList.add('hidden'); }

  function syncFromQuick() {
    var q = $('input-quick').value.trim();
    if (!q) return;
    var rules = loadJSON(K.rules, {});
    var parsed = parseQuickText(q, rules);
    if (parsed.amount) $('input-amount').value = String(parsed.amount);
    if (parsed.note && !$('input-note').value) $('input-note').value = parsed.note;
    guessedCategory = parsed.category; selectedCategory = parsed.category;
    renderChips();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.nav-btn[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () { showScreen(b.getAttribute('data-nav')); });
    });
    $('nav-add').addEventListener('click', openAdd);
    $('btn-open-add').addEventListener('click', openAdd);
    $('btn-cancel-add').addEventListener('click', closeAdd);
    $('add-modal').addEventListener('click', function (e) { if (e.target === $('add-modal')) closeAdd(); });
    $('input-quick').addEventListener('input', syncFromQuick);
    $('input-note').addEventListener('input', function () {
      var rules = loadJSON(K.rules, {});
      var g = guessCategory($('input-note').value, rules);
      guessedCategory = g; selectedCategory = g; renderChips();
    });
    $('keypad').addEventListener('click', function (e) {
      var k = e.target.getAttribute('data-k');
      if (!k) return;
      var inp = $('input-amount');
      if (k === '⌫') inp.value = inp.value.slice(0, -1);
      else if (inp.value.replace(/\D/g, '').length < 12) inp.value += k;
    });
    $('btn-yesterday').addEventListener('click', function () {
      addDateOffset = addDateOffset === 0 ? -1 : 0;
      $('add-date-label').textContent = addDateOffset === -1 ? 'Kemarin' : 'Hari ini';
    });
    $('btn-save-expense').addEventListener('click', function () {
      var amount = parseAmount(($('input-amount').value || '').replace(/\D/g, '')) || parseInt(($('input-amount').value || '').replace(/\D/g, ''), 10);
      var err = $('add-error');
      if (!amount || amount < 1) {
        err.textContent = 'Hantu bingung — nominalnya belum jelas. Isi angka, mis. 25000 atau tulis “kopi 25rb”.';
        err.classList.remove('hidden'); return;
      }
      var note = $('input-note').value.trim() || $('input-quick').value.trim();
      var ts = Date.now() + addDateOffset * 86400000;
      addExpense(amount, selectedCategory, note, ts, $('input-quick').value.trim() ? 'quicktext' : 'manual');
      closeAdd(); renderHome();
      var line = $('ghost-line');
      line.textContent = 'Tercatat! ' + rp(amount) + ' untuk ' + categoryById(selectedCategory).name + '. Arwah catatan sudah masuk lorong. 👻';
    });
    $('btn-nospend').addEventListener('click', function () {
      markRitual(todayStr());
      renderHome();
      alert('Ritual malam terjaga — hari tanpa pengeluaran dihitung. Lilin menyala. 🌙');
    });
    $('btn-save-budget').addEventListener('click', function () {
      var d = parseInt($('input-budget-daily').value, 10);
      var m = parseInt($('input-budget-monthly').value, 10);
      saveJSON(K.budget, { daily: isFinite(d) && d > 0 ? d : 100000, monthly: isFinite(m) && m > 0 ? m : null });
      renderHome();
      alert('Jimat anggaran tersimpan.');
    });
    $('btn-export').addEventListener('click', function () {
      var data = { expenses: getExpenses(), budget: getBudget(), rules: loadJSON(K.rules, {}), streak: loadJSON(K.streak, {}) };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'hantudompet-backup.json'; a.click();
    });
    $('input-import').addEventListener('change', function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var data = JSON.parse(r.result);
          if (Array.isArray(data.expenses)) saveJSON(K.expenses, data.expenses);
          if (data.budget) saveJSON(K.budget, data.budget);
          if (data.rules) saveJSON(K.rules, data.rules);
          if (data.streak) saveJSON(K.streak, data.streak);
          renderHome(); renderSettings(); alert('Data berhasil diimpor.');
        } catch (err) { alert('File tidak bisa dibaca — pastikan itu backup HantuDompet.'); }
      };
      r.readAsText(f);
    });
    $('btn-wipe').addEventListener('click', function () {
      if (confirm('Hapus SEMUA data HantuDompet di perangkat ini?')) {
        if (confirm('Yakin sekali? Arwah catatan, streak, dan aturan pribadimu ikut lenyap.')) {
          Object.keys(K).forEach(function (k) { store.removeItem(K[k]); });
          renderHome(); renderSettings();
        }
      }
    });
    renderHome();
  });
}

/* ---------- Node export for tests ---------- */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    parseAmount: parseAmount, parseQuickText: parseQuickText, guessCategory: guessCategory,
    learnCorrection: learnCorrection, markRitual: markRitual, budgetStatus: budgetStatus,
    budgetMessage: budgetMessage, paydayProjection: paydayProjection, addExpense: addExpense,
    getExpenses: getExpenses, changeExpenseCategory: changeExpenseCategory, CATEGORIES: CATEGORIES,
    K: K, _store: store
  };
}
