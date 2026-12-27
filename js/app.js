/* Бюрократична машина — демо-шаблон університетської системи.
   Працює офлайн з file:// — без сервера й інтернету. Дані лежать у браузері (localStorage). */
(function () {
  'use strict';
  var KEY = 'nmu-systema-demo-v2';
  var S; // стан
  var ui = { view: 'home', role: 'admin', deptId: 'd1', studentId: null, week: 'A', schedFor: 'group', schedId: 'g1', listCourse: 3, listFac: 'f1', gradeGroup: 'g1', gradeSubj: 's1', stuFilter: '', stuGroup: '' };

  /* ---------- утиліти ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function fio(p) { return p ? p.last + ' ' + p.first + ' ' + p.middle : '—'; }
  function short(p) { return p ? p.last + ' ' + p.first[0] + '. ' + p.middle[0] + '.' : '—'; }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* file:// з мережевої теки: без збереження, але працює */ } }
  function nowIso() { return new Date().toISOString().replace('T', ' ').slice(0, 19); }
  function round1(x) { return Math.round(x * 10) / 10; }
  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function csv(rows) { // крапка з комою + BOM: так українська Windows-версія Excel відкриває без «кракозябр»
    return '\ufeff' + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'); }).join('\r\n');
  }
  function toast(msg, bad) { var t = $('#toast'); t.textContent = I18N.tr(msg); t.className = 'toast show' + (bad ? ' bad' : ''); clearTimeout(t._h); t._h = setTimeout(function () { t.className = 'toast'; }, 3500); }

  function commsLine() { var c = S.settings.comms; return 'Робоча комунікація: лише ' + c.official + (c.noTelegram ? ' (Telegram для робочих питань не використовується)' : ''); }

  /* ---------- журнал з хеш-ланцюжком ---------- */
  function ledgerHash(e) { return sha256hex([e.prev, e.n, e.ts, e.type, e.actor, JSON.stringify(e.payload)].join('|')); }
  function addLedger(type, payload) {
    var prev = S.ledger.length ? S.ledger[S.ledger.length - 1].hash : '0'.repeat(64);
    var e = { n: S.ledger.length + 1, ts: nowIso(), type: type, actor: roleName(ui.role), payload: payload, prev: prev };
    e.hash = ledgerHash(e); S.ledger.push(e); save(); return e;
  }
  function verifyLedger() {
    var prev = '0'.repeat(64);
    for (var i = 0; i < S.ledger.length; i++) {
      var e = S.ledger[i];
      if (e.prev !== prev || ledgerHash(e) !== e.hash) return { ok: false, at: e.n };
      prev = e.hash;
    }
    return { ok: true, count: S.ledger.length };
  }

  /* ---------- тижні А/Б ---------- */
  function weekOf(dateStr) {
    var d0 = new Date(S.settings.semesterStart + 'T00:00:00'), d = new Date(dateStr + 'T00:00:00');
    var w = Math.floor((d - d0) / (7 * 864e5));
    return { index: w + 1, type: (w % 2 === 0) ? 'A' : 'B' };
  }
  function weeksOverlap(a, b) { return a === 'AB' || b === 'AB' || a === b; }
  function weekLabel(w) { return w === 'AB' ? 'щотижня' : (w === 'A' ? 'тиждень А' : 'тиждень Б'); }

  /* ---------- перевірка накладок ---------- */
  function lessonClashes(L, ignoreId) {
    var out = [];
    S.lessons.forEach(function (o) {
      if (o.id === ignoreId || o.day !== L.day || o.pair !== L.pair || !weeksOverlap(o.week, L.week)) return;
      if (o.teacherId === L.teacherId) out.push('викладач ' + short(byId(S.teachers, o.teacherId)) + ' уже має пару (' + byId(S.subjects, o.subjectId).name + ')');
      if (o.roomId === L.roomId) out.push(byId(S.rooms, o.roomId).name + ' зайнята (' + byId(S.subjects, o.subjectId).name + ')');
      L.groupIds.forEach(function (g) { if (o.groupIds.indexOf(g) >= 0) out.push('група ' + byId(S.groups, g).name + ' вже має пару (' + byId(S.subjects, o.subjectId).name + ')'); });
    });
    // заняття групи на циклі в той самий семестр не блокуємо: цикли — окремий графік за датами
    return out;
  }
  function dateRangesOverlap(a1, a2, b1, b2) { return a1 <= b2 && b1 <= a2; }
  function cycleClashes(C, ignoreId) {
    var out = [];
    S.cycles.forEach(function (o) {
      if (o.id === ignoreId || !dateRangesOverlap(o.start, o.end, C.start, C.end)) return;
      if (o.groupId === C.groupId) out.push('група ' + byId(S.groups, o.groupId).name + ' в цей час на циклі «' + byId(S.subjects, o.subjectId).name + '»');
      if (o.teacherId === C.teacherId) out.push('викладач ' + short(byId(S.teachers, o.teacherId)) + ' веде цикл у групі ' + byId(S.groups, o.groupId).name);
      if (o.roomId === C.roomId) out.push(byId(S.rooms, o.roomId).name + ' зайнята циклом групи ' + byId(S.groups, o.groupId).name);
    });
    return out;
  }
  function workdays(a, b) {
    var n = 0, d = new Date(a + 'T00:00:00'), e = new Date(b + 'T00:00:00');
    while (d <= e) { var w = d.getDay(); if (w > 0 && w < 6) n++; d.setDate(d.getDate() + 1); }
    return n;
  }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(s, k) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + k); return ymd(d); }
  function addWorkdays(s, k) { var d = new Date(s + 'T00:00:00'); var n = 1; while (n < k) { d.setDate(d.getDate() + 1); var w = d.getDay(); if (w > 0 && w < 6) n++; } return ymd(d); }

  /* ---------- генерація демо-розкладу ---------- */
  function deptTeachers(deptId) { return S.teachers.filter(function (t) { return t.deptId === deptId; }); }
  function buildDemoSchedule() {
    S.lessons = []; S.cycles = [];
    var days = S.settings.days.length, pairs = S.settings.bells.length, lid = 1, rooms = S.rooms;
    function place(base) {
      for (var d = 0; d < days; d++) for (var p = 0; p < pairs; p++) for (var ri = 0; ri < rooms.length; ri++) {
        var L = Object.assign({}, base, { id: 'l' + (lid), day: d, pair: p, roomId: base.roomPref ? base.roomPref[ri % base.roomPref.length] : rooms[ri].id });
        delete L.roomPref;
        if (!lessonClashes(L).length) { lid++; S.lessons.push(L); return; }
      }
    }
    var c3 = S.groups.filter(function (g) { return g.course === 3; });
    S.subjects.filter(function (s) { return s.mode === 'пари'; }).forEach(function (s, si) {
      var ts = deptTeachers(s.deptId);
      place({ subjectId: s.id, teacherId: ts[0].id, groupIds: c3.map(function (g) { return g.id; }), type: 'лекція', week: si % 2 ? 'B' : 'A', roomPref: ['r3', 'r4'] });
      c3.forEach(function (g, gi) {
        var t = ts[1 + (gi % (ts.length - 1))];
        place({ subjectId: s.id, teacherId: t.id, groupIds: [g.id], type: 'практичне', week: 'AB', roomPref: ['r5', 'r6', 'r7', 'r1', 'r2'] });
        if (s.pracH >= 70) place({ subjectId: s.id, teacherId: t.id, groupIds: [g.id], type: 'практичне', week: gi % 2 ? 'A' : 'B', roomPref: ['r5', 'r6', 'r7', 'r1', 'r2'] });
      });
    });
    // цикли 4 курсу: кожна група проходить предмети по черзі, зі зсувом
    var c4 = S.groups.filter(function (g) { return g.course === 4; });
    var cs = S.subjects.filter(function (s) { return s.mode === 'цикл'; }), cid = 1;
    c4.forEach(function (g, gi) {
      var start = S.settings.semesterStart;
      for (var k = 0; k < cs.length; k++) {
        var s = cs[(k + gi) % cs.length], len = Math.max(5, Math.round(s.pracH / 6));
        var end = addWorkdays(start, len), ts = deptTeachers(s.deptId), placed = false;
        for (var ti = 0; ti < ts.length && !placed; ti++) {
          var C = { id: 'c' + (cid), groupId: g.id, subjectId: s.id, teacherId: ts[(gi + ti) % ts.length].id, roomId: 'r' + (8 + (gi % 3)), start: start, end: end, hoursPerDay: 6 };
          var room = ['r8', 'r9', 'r10'];
          for (var r = 0; r < 3 && cycleClashes(C).length; r++) C.roomId = room[(gi + r) % 3];
          if (!cycleClashes(C).length) { S.cycles.push(C); cid++; placed = true; }
        }
        start = addDays(end, 1); while ([0, 6].indexOf(new Date(start + 'T00:00:00').getDay()) >= 0) start = addDays(start, 1);
      }
    });
  }

  /* ---------- навантаження ---------- */
  function lessonHours(L) { return S.settings.hoursPerPair * S.settings.semesterWeeks * (L.week === 'AB' ? 1 : 0.5); }
  function teacherLoad(t) {
    var sch = 0, cyc = 0;
    S.lessons.forEach(function (L) { if (L.teacherId === t.id) sch += lessonHours(L); });
    S.cycles.forEach(function (C) { if (C.teacherId === t.id) cyc += workdays(C.start, C.end) * C.hoursPerDay; });
    var norm = t.stavka * S.settings.loadNorm * S.settings.semesterShare;
    return { sch: sch, cyc: cyc, total: sch + cyc, norm: norm, pct: norm ? Math.round((sch + cyc) / norm * 100) : 0 };
  }
  function subjectNeed(s) { // скільки годин і ставок потрібно предмету: лекції на потік + практичні на кожну групу
    var gs = S.groups.filter(function (g) { return g.course === s.course; });
    var streams = {}; gs.forEach(function (g) { streams[g.facultyId] = 1; });
    var nStreams = Object.keys(streams).length;
    var hours = s.lecH * nStreams + s.pracH * gs.length;
    return { groups: gs.length, streams: nStreams, hours: hours, stavky: round1(hours / (S.settings.loadNorm * S.settings.semesterShare) * 100) / 100 };
  }

  /* ---------- рейтинг і списки ---------- */
  /* ---------- оцінювання: поточні 2–5 → до 80, підсумковий до 120, разом 200 → ECTS ---------- */
  function lessonPoints(s) { // бали за одне заняття: «5» = макс/N, «3» = частка×макс/N, «4» посередині, «2» = 0
    var G = S.settings.grading, n = Math.max(1, s.nLessons || 1), p5 = G.currentMax / n, p3 = G.currentMax * G.threePct / n;
    return { 5: p5, 4: (p5 + p3) / 2, 3: p3, 2: 0 };
  }
  function ectsOf(total) { var t = S.settings.grading.ects; for (var i = 0; i < t.length; i++) if (total >= t[i].min) return t[i]; return t[t.length - 1]; }
  function subjectResult(st, s) {
    var G = S.settings.grading, pts = lessonPoints(s), row = (st.cur && st.cur[s.id]) || [], cur = 0, cnt = 0, sum5 = 0;
    row.forEach(function (v) { if (v) { cur += pts[v] || 0; cnt++; sum5 += v; } });
    cur = Math.min(G.currentMax, Math.round(cur * 10) / 10);
    var ex = st.exam && st.exam[s.id] != null ? st.exam[s.id] : null, total = Math.round((cur + (ex || 0)) * 10) / 10, e = ectsOf(total);
    return { avg5: cnt ? Math.round(sum5 / cnt * 100) / 100 : null, cur: cur, exam: ex, total: total, ects: e.ects, nat: e.nat, pass: ex != null && total >= G.passTotal };
  }
  function studentStats(st) {
    var g = byId(S.groups, st.groupId), cfg = S.settings.stip;
    var subs = S.subjects.filter(function (s) { return s.course === g.course; });
    var sum = 0, n = 0, debts = [];
    subs.forEach(function (s) { var rs = subjectResult(st, s); if (!rs.pass) debts.push(s.name); sum += rs.total; n++; });
    var avg = n ? sum / n : 0;
    var bonus = Math.min(st.bonus || 0, cfg.maxScore * cfg.bonusMaxShare);
    var rating = round1(avg * cfg.successWeight + bonus);
    return { avg: round1(avg), bonus: bonus, rating: rating, debts: debts, retake: (st.retake || []).length > 0 };
  }
  function scholarshipList(facId, course) {
    var cfg = S.settings.stip;
    var pool = S.students.filter(function (st) { var g = byId(S.groups, st.groupId); return g.facultyId === facId && g.course === course && st.funding === 'бюджет' && st.form === 'денна' && st.status === 'навчається'; });
    var rows = pool.map(function (st) {
      var x = studentStats(st), why = [];
      if (x.debts.length) why.push('борг: ' + x.debts.join(', '));
      if (cfg.excludeRetake && x.retake) why.push('було перескладання');
      return { st: st, x: x, eligible: !why.length, why: why.join('; ') };
    });
    rows.sort(function (a, b) { return b.x.rating - a.x.rating || b.x.avg - a.x.avg || a.st.last.localeCompare(b.st.last, 'uk'); });
    var limit = Math.floor(pool.length * cfg.share), raisedLimit = Math.floor(pool.length * cfg.raisedShare), given = 0;
    rows.forEach(function (r, i) {
      r.place = i + 1;
      if (r.eligible && given < limit) { given++; r.result = (i < raisedLimit && r.x.rating >= cfg.raisedMin) ? 'підвищена' : 'звичайна'; }
      else r.result = r.eligible ? 'поза лімітом' : 'не має права';
    });
    return { rows: rows, pool: pool.length, limit: limit, raisedLimit: raisedLimit };
  }
  function transferList(facId, course) {
    var cfg = S.settings.transfer;
    return S.students.filter(function (st) { var g = byId(S.groups, st.groupId); return g.facultyId === facId && g.course === course && st.status === 'навчається'; })
      .map(function (st) {
        var x = studentStats(st), res;
        if (!x.debts.length) res = course >= 6 ? 'до випуску' : 'перевести на наступний курс: ' + (course + 1);
        else if (x.debts.length <= cfg.maxDebts) res = 'перевести умовно, ліквідувати борги до ' + cfg.deadline;
        else res = 'на розгляд деканату (повторний курс або відрахування)';
        return { st: st, x: x, result: res };
      }).sort(function (a, b) { return byId(S.groups, a.st.groupId).name.localeCompare(byId(S.groups, b.st.groupId).name) || a.st.last.localeCompare(b.st.last, 'uk'); });
  }

  /* ---------- ролі ---------- */
  var ROLES = { student: 'Студент', kafedra: 'Кафедра', deanery: 'Деканат', admin: 'Адміністратор' };
  function roleName(r) { return ROLES[r] + (r === 'kafedra' ? ' (' + (byId(S.departments, ui.deptId) || {}).name + ')' : ''); }
  var NAV = [
    ['home', 'Головна', ['student', 'kafedra', 'deanery', 'admin']],
    ['card', 'Моя картка', ['student']],
    ['students', 'Студенти', ['deanery', 'admin']],
    ['requests', 'Заявки на зміну даних', ['deanery', 'admin']],
    ['grades', 'Оцінки', ['kafedra', 'deanery', 'admin']],
    ['subjects', 'Предмети', ['kafedra', 'deanery', 'admin']],
    ['schedule', 'Розклад', ['student', 'kafedra', 'deanery', 'admin']],
    ['cycles', 'Цикли', ['student', 'kafedra', 'deanery', 'admin']],
    ['teachers', 'Кафедри й ставки', ['kafedra', 'deanery', 'admin']],
    ['lists', 'Списки: стипендія й переведення', ['deanery', 'admin']],
    ['ledger', 'Журнал і накази', ['deanery', 'admin']],
    ['settings', 'Налаштування', ['admin']]];
  function can(what) {
    var r = ui.role;
    if (what === 'editSchedule') return r === 'admin' || r === 'deanery' || r === 'kafedra';
    if (what === 'editGrades') return r === 'admin' || r === 'kafedra';
    if (what === 'editStudents') return r === 'admin' || r === 'deanery';
    return r === 'admin';
  }
  function canEditSubject(s) { return ui.role === 'admin' || ui.role === 'deanery' || (ui.role === 'kafedra' && s.deptId === ui.deptId); }

  /* ---------- рендер ---------- */
  function render() {
    var nav = NAV.filter(function (n) { return n[2].indexOf(ui.role) >= 0; });
    if (!nav.some(function (n) { return n[0] === ui.view; })) ui.view = 'home';
    $('#nav').innerHTML = nav.map(function (n) { return '<button data-view="' + n[0] + '" class="' + (ui.view === n[0] ? 'on' : '') + '">' + n[1] + '</button>'; }).join('');
    $('#role').value = ui.role;
    $('#deptPick').style.display = ui.role === 'kafedra' ? '' : 'none';
    $('#stuPick').style.display = ui.role === 'student' ? '' : 'none';
    var w = weekOf(S.settings.today);
    $('#weekNow').textContent = 'Дата демо: ' + S.settings.today + ' · тиждень №' + w.index + ' · тип ' + (w.type === 'A' ? 'А' : 'Б');
    var v = VIEWS[ui.view]; $('#main').innerHTML = v ? v() : '';
    if (AFTER[ui.view]) AFTER[ui.view]();
    document.querySelectorAll('#lang button').forEach(function (b) { b.className = b.dataset.lang === I18N.get() ? 'on' : ''; });
    I18N.translateDom(document.body); document.title = I18N.tr('Бюрократична машина — демо-шаблон');
  }
  function opts(arr, sel, label) { return arr.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === sel ? ' selected' : '') + '>' + esc(label ? label(x) : x.name) + '</option>'; }).join(''); }

  var VIEWS = {}, AFTER = {};

  VIEWS.home = function () {
    var v = verifyLedger();
    return '<h2>Головна</h2><p class="lead">Шаблон університетської системи на вигаданих даних. Роль угорі змінює, що видно й що можна редагувати.</p>' +
      '<div class="tiles">' +
      tile(S.students.length, 'студентів (вигаданих)') + tile(S.groups.length, 'груп') + tile(S.subjects.length, 'предметів') +
      tile(S.teachers.length, 'викладачів') + tile(S.lessons.length, 'пар у розкладі') + tile(S.cycles.length, 'циклів') +
      tile(S.requests.filter(function (r) { return r.status === 'очікує'; }).length, 'заявок чекають') +
      tile(v.ok ? 'ціле' : 'зламано на №' + v.at, 'журнал (' + S.ledger.length + ' записів)') + '</div>' +
      '<p class="rule">' + esc(commsLine()) + '</p>' +
      '<h3>Що спробувати</h3><ol class="tryit">' +
      '<li>Роль <b>Студент</b> → «Моя картка» → подати заявку на зміну прізвища.</li>' +
      '<li>Роль <b>Деканат</b> → «Заявки» → погодити; зміна потрапить у журнал з хешем.</li>' +
      '<li>«Розклад» → перетягнути пару в іншу клітинку: система не пустить, якщо зайнятий викладач, група чи аудиторія.</li>' +
      '<li>«Кафедри й ставки» → змінити ставку викладача й побачити, на скільки відсотків він заповнений.</li>' +
      '<li>«Списки» → стипендійний рейтинг і переведення на наступний курс, експорт у CSV або PDF.</li>' +
      '<li>«Налаштування» → змінити години пар, частку стипендіатів, норму годин на ставку.</li></ol>';
  };
  function tile(n, l) { return '<div class="tile"><b>' + esc(n) + '</b><span>' + esc(l) + '</span></div>'; }

  /* --- студенти --- */
  VIEWS.students = function () {
    var q = ui.stuFilter.toLowerCase();
    var rows = S.students.filter(function (st) { return (!ui.stuGroup || st.groupId === ui.stuGroup) && (!q || fio(st).toLowerCase().indexOf(q) >= 0); });
    return '<h2>Студенти</h2><div class="bar"><input id="stuQ" placeholder="Пошук за ПІБ" value="' + esc(ui.stuFilter) + '"> <select id="stuG"><option value="">Усі групи</option>' + opts(S.groups, ui.stuGroup) + '</select>' +
      ' <button id="stuCsv">CSV</button></div><table><thead><tr><th>ПІБ</th><th>Група</th><th>Фінансування</th><th>Статус</th><th>Сер. бал</th><th>Борги</th></tr></thead><tbody>' +
      rows.map(function (st) { var x = studentStats(st); return '<tr class="click" data-stu="' + st.id + '"><td>' + esc(fio(st)) + '</td><td>' + esc(byId(S.groups, st.groupId).name) + '</td><td>' + st.funding + '</td><td>' + st.status + '</td><td>' + x.avg + '</td><td>' + (x.debts.length ? '<span class="bad">' + x.debts.length + '</span>' : '0') + '</td></tr>'; }).join('') +
      '</tbody></table>';
  };
  AFTER.students = function () {
    $('#stuQ').oninput = function (e) { ui.stuFilter = e.target.value; var p = e.target.selectionStart; render(); var i = $('#stuQ'); i.focus(); i.setSelectionRange(p, p); };
    $('#stuG').onchange = function (e) { ui.stuGroup = e.target.value; render(); };
    $('#stuCsv').onclick = function () {
      download('studenty.csv', csv([['ПІБ', 'Група', 'Дата народження', 'Фінансування', 'Форма', 'Статус', 'Середній бал', 'Борги']].concat(S.students.map(function (st) { var x = studentStats(st); return [fio(st), byId(S.groups, st.groupId).name, st.birth, st.funding, st.form, st.status, x.avg, x.debts.join(', ')]; }))));
    };
  };
  var FIELDS = [['last', 'Прізвище'], ['first', 'Ім’я'], ['middle', 'По батькові'], ['birth', 'Дата народження'], ['email', 'Пошта'], ['phone', 'Телефон'], ['groupId', 'Група'], ['funding', 'Фінансування'], ['status', 'Статус']];
  VIEWS.card = function () {
    var st = byId(S.students, ui.studentId) || S.students[0]; ui.studentId = st.id;
    var x = studentStats(st), g = byId(S.groups, st.groupId), staff = ui.role !== 'student';
    var hist = S.ledger.filter(function (e) { return e.payload && e.payload.studentId === st.id; });
    var pend = S.requests.filter(function (r) { return r.studentId === st.id; });
    return '<h2>' + esc(fio(st)) + '</h2>' + (staff ? '<button id="back">← До списку</button>' : '') +
      '<div class="cols"><div><h3>Дані</h3><table class="kv">' + FIELDS.map(function (f) { var v = st[f[0]]; if (f[0] === 'groupId') v = g.name; return '<tr><th>' + f[1] + '</th><td>' + esc(v) + '</td></tr>'; }).join('') + '<tr><th>Робочий чат групи</th><td>' + esc(S.settings.comms.official) + ' · група ' + esc(g.name) + '</td></tr></table>' +
      '<h3>' + (staff ? 'Змінити дані (з підставою)' : 'Заявка на зміну даних') + '</h3><div class="form">' +
      '<label>Поле <select id="rqF">' + FIELDS.filter(function (f) { return staff || ['groupId', 'funding', 'status'].indexOf(f[0]) < 0; }).map(function (f) { return '<option value="' + f[0] + '">' + f[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Нове значення <input id="rqV"></label><label>Підстава (документ) <input id="rqD" placeholder="напр. свідоцтво про зміну імені №…"></label>' +
      '<button id="rqGo" class="pri">' + (staff ? 'Змінити і записати в журнал' : 'Подати заявку') + '</button></div>' +
      '<h3>Заявки</h3>' + (pend.length ? '<ul>' + pend.map(function (r) { return '<li>' + esc(r.fieldLabel) + ': «' + esc(r.oldV) + '» → «' + esc(r.newV) + '» — <b>' + r.status + '</b></li>'; }).join('') + '</ul>' : '<p class="muted">Немає.</p>') +
      '</div><div><h3>Успішність (' + g.course + ' курс)</h3><table><thead><tr><th>Предмет</th><th>Сер. поточна (2–5)</th><th>Поточні (з 80)</th><th>Підсумковий (з 120)</th><th>Разом (з 200)</th><th>ECTS</th></tr></thead><tbody>' +
      S.subjects.filter(function (s) { return s.course === g.course; }).map(function (s) { var rs = subjectResult(st, s); return '<tr><td>' + esc(s.name) + ((st.retake || []).indexOf(s.id) >= 0 ? ' <span class="tag">перескладання</span>' : '') + '</td><td>' + (rs.avg5 == null ? '—' : rs.avg5) + '</td><td>' + rs.cur + '</td><td>' + (rs.exam == null ? '—' : rs.exam) + '</td><td class="' + (rs.pass ? '' : 'bad') + '"><b>' + rs.total + '</b></td><td>' + rs.ects + '</td></tr>'; }).join('') +
      '</tbody></table><p>Середній бал: <b>' + x.avg + '</b> · додаткові бали: <b>' + x.bonus + '</b> · рейтинговий бал: <b>' + x.rating + '</b></p>' +
      '<h3>Історія змін</h3>' + (hist.length ? '<ul class="hist">' + hist.map(function (e) { return '<li>' + e.ts + ' · ' + esc(e.payload.fieldLabel) + ': «' + esc(e.payload.oldV) + '» → «' + esc(e.payload.newV) + '» · ' + esc(e.payload.doc) + ' <code>' + e.hash.slice(0, 10) + '…</code></li>'; }).join('') + '</ul>' : '<p class="muted">Змін ще не було.</p>') +
      '</div></div>';
  };
  AFTER.card = function () {
    if ($('#back')) $('#back').onclick = function () { ui.view = 'students'; render(); };
    $('#rqGo').onclick = function () {
      var st = byId(S.students, ui.studentId), f = $('#rqF').value, v = $('#rqV').value.trim(), d = $('#rqD').value.trim();
      if (!v || !d) return toast('Потрібні нове значення й підстава', true);
      if (f === 'groupId') { var gg = S.groups.filter(function (g) { return g.name === v; })[0]; if (!gg) return toast('Немає групи ' + v, true); v = gg.id; }
      var label = FIELDS.filter(function (x) { return x[0] === f; })[0][1];
      var oldShown = f === 'groupId' ? byId(S.groups, st[f]).name : st[f];
      var req = { id: uid('rq'), studentId: st.id, field: f, fieldLabel: label, oldV: oldShown, newV: f === 'groupId' ? byId(S.groups, v).name : v, rawV: v, doc: d, status: 'очікує', ts: nowIso() };
      if (ui.role === 'student') { S.requests.push(req); save(); toast('Заявку подано, її бачить деканат'); }
      else { applyRequest(req); toast('Змінено, запис у журналі'); }
      render();
    };
  };
  function applyRequest(req) {
    var st = byId(S.students, req.studentId); st[req.field] = req.rawV; req.status = 'погоджено';
    if (S.requests.indexOf(req) < 0) S.requests.push(req);
    addLedger('зміна даних студента', { studentId: st.id, field: req.field, fieldLabel: req.fieldLabel, oldV: req.oldV, newV: req.newV, doc: req.doc });
  }
  VIEWS.requests = function () {
    var rs = S.requests.slice().reverse();
    return '<h2>Заявки на зміну даних</h2>' + (rs.length ? '<table><thead><tr><th>Коли</th><th>Студент</th><th>Поле</th><th>Було → стане</th><th>Підстава</th><th>Стан</th><th></th></tr></thead><tbody>' +
      rs.map(function (r) { var st = byId(S.students, r.studentId); return '<tr><td>' + r.ts + '</td><td>' + esc(fio(st)) + '</td><td>' + esc(r.fieldLabel) + '</td><td>«' + esc(r.oldV) + '» → «' + esc(r.newV) + '»</td><td>' + esc(r.doc) + '</td><td>' + r.status + '</td><td>' + (r.status === 'очікує' ? '<button data-ok="' + r.id + '" class="pri">Погодити</button> <button data-no="' + r.id + '">Відхилити</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="muted">Заявок немає. Перейди в роль «Студент» і подай заявку з картки.</p>');
  };
  AFTER.requests = function () {
    document.querySelectorAll('[data-ok]').forEach(function (b) { b.onclick = function () { applyRequest(S.requests.filter(function (r) { return r.id === b.dataset.ok; })[0]); toast('Погоджено, записано в журнал'); render(); }; });
    document.querySelectorAll('[data-no]').forEach(function (b) { b.onclick = function () { var r = S.requests.filter(function (r) { return r.id === b.dataset.no; })[0]; r.status = 'відхилено'; addLedger('заявку відхилено', { studentId: r.studentId, fieldLabel: r.fieldLabel, oldV: r.oldV, newV: r.newV, doc: r.doc }); render(); }; });
  };

  /* --- оцінки --- */
  VIEWS.grades = function () {
    var g = byId(S.groups, ui.gradeGroup) || S.groups[0];
    var subs = S.subjects.filter(function (s) { return s.course === g.course; });
    var s = byId(S.subjects, ui.gradeSubj); if (!s || s.course !== g.course) { s = subs[0]; ui.gradeSubj = s.id; }
    var editable = can('editGrades') && (ui.role === 'admin' || s.deptId === ui.deptId);
    var sts = S.students.filter(function (x) { return x.groupId === g.id; }), G = S.settings.grading, pts = lessonPoints(s), dis = editable ? '' : ' disabled';
    var head = '<th>Студент</th>'; for (var k = 0; k < s.nLessons; k++) head += '<th class="ls">' + (k + 1) + '</th>';
    head += '<th>Поточні (з ' + G.currentMax + ')</th><th>Підсумковий (з ' + G.examMax + ')</th><th>Разом (з 200)</th><th>ECTS</th><th>Перескладання</th>';
    return '<h2>Оцінки</h2><div class="bar"><select id="grG">' + opts(S.groups, g.id) + '</select> <select id="grS">' + opts(subs, s.id) + '</select>' +
      (editable ? '' : ' <span class="muted">Лише перегляд: вносить кафедра «' + esc(byId(S.departments, s.deptId).name) + '».</span>') + ' <button id="grCsv">CSV</button></div>' +
      '<p class="muted">Поточні оцінки на кожному з ' + s.nLessons + ' занять за 5-бальною шкалою. Одне заняття: «5» = ' + round2(pts[5]) + ', «4» = ' + round2(pts[4]) + ', «3» = ' + round2(pts[3]) + ', «2» = 0 балів. Зараховано від ' + G.passTotal + ' балів (E).</p>' +
      '<div class="scroll"><table class="grades"><thead><tr>' + head + '</tr></thead><tbody>' +
      sts.map(function (st) {
        var row = (st.cur && st.cur[s.id]) || [], rs = subjectResult(st, s), cells = '';
        for (var k = 0; k < s.nLessons; k++) cells += '<td class="ls"><select data-cl="' + st.id + '" data-k="' + k + '"' + dis + '>' + ['', 5, 4, 3, 2].map(function (v) { return '<option value="' + v + '"' + (row[k] === v || (v === '' && !row[k]) ? ' selected' : '') + '>' + (v === '' ? '·' : v) + '</option>'; }).join('') + '</select></td>';
        return '<tr><td>' + esc(fio(st)) + '</td>' + cells + '<td>' + rs.cur + '</td><td><input type="number" class="n" min="0" max="' + G.examMax + '" data-ex="' + st.id + '" value="' + (rs.exam == null ? '' : rs.exam) + '"' + dis + '></td><td class="' + (rs.pass ? '' : 'bad') + '"><b>' + rs.total + '</b></td><td>' + rs.ects + ' · ' + rs.nat + '</td><td><input type="checkbox" data-rt="' + st.id + '"' + ((st.retake || []).indexOf(s.id) >= 0 ? ' checked' : '') + dis + '></td></tr>';
      }).join('') +
      '</tbody></table></div><p class="muted">Шкала ECTS і правило перерахунку змінюються в Налаштуваннях. Кожна зміна оцінки йде в журнал.</p>';
  };
  function round2(x) { return Math.round(x * 100) / 100; }
  AFTER.grades = function () {
    $('#grG').onchange = function (e) { ui.gradeGroup = e.target.value; render(); };
    $('#grS').onchange = function (e) { ui.gradeSubj = e.target.value; render(); };
    var subj = byId(S.subjects, ui.gradeSubj);
    document.querySelectorAll('[data-cl]').forEach(function (i) { i.onchange = function () {
      var st = byId(S.students, i.dataset.cl), k = +i.dataset.k; st.cur = st.cur || {}; var row = st.cur[subj.id] = st.cur[subj.id] || [];
      var old = row[k] || null, v = i.value === '' ? null : +i.value; row[k] = v;
      addLedger('поточна оцінка', { studentId: st.id, fieldLabel: subj.name + ', заняття ' + (k + 1), oldV: old, newV: v, doc: 'журнал кафедри' }); render();
    }; });
    document.querySelectorAll('[data-ex]').forEach(function (i) { i.onchange = function () {
      var st = byId(S.students, i.dataset.ex); st.exam = st.exam || {}; var old = st.exam[subj.id], v = i.value === '' ? null : Math.max(0, Math.min(S.settings.grading.examMax, parseFloat(i.value)));
      st.exam[subj.id] = v; addLedger('підсумковий контроль', { studentId: st.id, fieldLabel: subj.name + ': підсумковий', oldV: old, newV: v, doc: 'відомість кафедри' }); render();
    }; });
    document.querySelectorAll('[data-rt]').forEach(function (i) { i.onchange = function () {
      var st = byId(S.students, i.dataset.rt); st.retake = (st.retake || []).filter(function (x) { return x !== ui.gradeSubj; }); if (i.checked) st.retake.push(ui.gradeSubj); save();
    }; });
    $('#grCsv').onclick = function () {
      var g = byId(S.groups, ui.gradeGroup), hdr = ['ПІБ']; for (var k = 0; k < subj.nLessons; k++) hdr.push('Заняття ' + (k + 1));
      hdr = hdr.concat(['Поточні', 'Підсумковий', 'Разом', 'ECTS', 'Національна']);
      download('vidomist-' + g.name + '-' + subj.id + '.csv', csv([hdr].concat(S.students.filter(function (x) { return x.groupId === g.id; }).map(function (st) {
        var rs = subjectResult(st, subj), row = (st.cur && st.cur[subj.id]) || [], out = [fio(st)];
        for (var k = 0; k < subj.nLessons; k++) out.push(row[k] || '');
        return out.concat([rs.cur, rs.exam == null ? '' : rs.exam, rs.total, rs.ects, rs.nat]);
      }))));
    };
  };

  /* --- предмети --- */
  VIEWS.subjects = function () {
    return '<h2>Предмети</h2><p class="lead">Потреба в годинах рахується сама: лекції один раз на потік (факультет), практичні — на кожну групу курсу. Звідси й потрібні ставки.</p>' +
      '<table><thead><tr><th>Предмет</th><th>Кафедра</th><th>Курс</th><th>ECTS</th><th>Лекції, год/потік</th><th>Практичні, год/групу</th><th>Занять</th><th>Контроль</th><th>Форма</th><th>Груп</th><th>Потрібно годин</th><th>Потрібно ставок</th></tr></thead><tbody>' +
      S.subjects.map(function (s) { var n = subjectNeed(s), ed = canEditSubject(s) ? '' : ' disabled';
        return '<tr><td>' + esc(s.name) + '</td><td>' + esc(byId(S.departments, s.deptId).name) + '</td><td>' + s.course + '</td><td>' + s.credits +
          '</td><td><input type="number" class="n" data-sub="' + s.id + '" data-k="lecH" value="' + s.lecH + '"' + ed + '></td><td><input type="number" class="n" data-sub="' + s.id + '" data-k="pracH" value="' + s.pracH + '"' + ed + '></td><td><input type="number" class="n" data-sub="' + s.id + '" data-k="nLessons" value="' + s.nLessons + '"' + ed + '></td><td>' + s.control + '</td><td>' + s.mode + '</td><td>' + n.groups + '</td><td>' + n.hours + '</td><td><b>' + n.stavky + '</b></td></tr>'; }).join('') +
      '</tbody></table><p class="muted">Ставки = години ÷ (норма на ставку × частка семестру) = години ÷ (' + S.settings.loadNorm + ' × ' + S.settings.semesterShare + ').</p>';
  };
  AFTER.subjects = function () { document.querySelectorAll('[data-sub]').forEach(function (i) { i.onchange = function () { byId(S.subjects, i.dataset.sub)[i.dataset.k] = Math.max(i.dataset.k === 'nLessons' ? 1 : 0, parseInt(i.value, 10) || 0); save(); render(); }; }); };

  /* --- розклад --- */
  VIEWS.schedule = function () {
    if (ui.role === 'student') { ui.schedFor = 'group'; ui.schedId = byId(S.students, ui.studentId || S.students[0].id).groupId; }
    var list = ui.schedFor === 'group' ? S.groups : ui.schedFor === 'teacher' ? S.teachers.slice().sort(rankSort) : S.rooms;
    if (!byId(list, ui.schedId)) ui.schedId = list[0].id;
    var edit = can('editSchedule');
    var h = '<h2>Розклад</h2><div class="bar">' + (ui.role === 'student' ? '' :
      '<select id="scFor"><option value="group"' + (ui.schedFor === 'group' ? ' selected' : '') + '>Група</option><option value="teacher"' + (ui.schedFor === 'teacher' ? ' selected' : '') + '>Викладач</option><option value="room"' + (ui.schedFor === 'room' ? ' selected' : '') + '>Аудиторія</option></select> ' +
      '<select id="scId">' + opts(list, ui.schedId, ui.schedFor === 'teacher' ? function (t) { return short(t) + ' — ' + t.rank; } : null) + '</select> ') +
      '<span class="seg"><button data-wk="A" class="' + (ui.week === 'A' ? 'on' : '') + '">Тиждень А</button><button data-wk="B" class="' + (ui.week === 'B' ? 'on' : '') + '">Тиждень Б</button></span>' +
      ' <button onclick="window.print()">PDF / друк</button></div>' +
      (edit ? '<p class="muted">Перетягни пару в іншу клітинку, щоб перенести. Клацни порожню клітинку, щоб додати. Накладки система не пропустить.</p>' : '') +
      '<table class="grid"><thead><tr><th></th>' + S.settings.days.map(function (d) { return '<th>' + d + '</th>'; }).join('') + '</tr></thead><tbody>';
    S.settings.bells.forEach(function (b, p) {
      h += '<tr><th class="bell">' + (p + 1) + '<small>' + b.start + '–' + b.end + '</small></th>';
      S.settings.days.forEach(function (_, d) {
        var ls = S.lessons.filter(function (L) { return L.day === d && L.pair === p && weeksOverlap(L.week, ui.week) && matchSched(L); });
        h += '<td class="cell" data-d="' + d + '" data-p="' + p + '">' + ls.map(function (L) {
          var s = byId(S.subjects, L.subjectId);
          return '<div class="les ' + (L.type === 'лекція' ? 'lec' : '') + '"' + (edit ? ' draggable="true"' : '') + ' data-les="' + L.id + '"><b>' + esc(s.name) + '</b><span>' + L.type + ' · ' + weekLabel(L.week) + '</span><span>' + esc(short(byId(S.teachers, L.teacherId))) + ' · ' + esc(byId(S.rooms, L.roomId).name) + '</span><span>' + L.groupIds.map(function (g) { return byId(S.groups, g).name; }).join(', ') + '</span></div>';
        }).join('') + '</td>';
      });
      h += '</tr>';
    });
    return h + '</tbody></table><p class="muted">Години пар — приклад, їх виставляє адміністратор у Налаштуваннях. Цикли клінічних кафедр — на вкладці «Цикли».</p><div id="dlg"></div>';
  };
  function matchSched(L) { return ui.schedFor === 'group' ? L.groupIds.indexOf(ui.schedId) >= 0 : ui.schedFor === 'teacher' ? L.teacherId === ui.schedId : L.roomId === ui.schedId; }
  function rankSort(a, b) { return S.ranks.indexOf(a.rank) - S.ranks.indexOf(b.rank) || a.last.localeCompare(b.last, 'uk'); }
  AFTER.schedule = function () {
    if ($('#scFor')) { $('#scFor').onchange = function (e) { ui.schedFor = e.target.value; ui.schedId = null; render(); }; $('#scId').onchange = function (e) { ui.schedId = e.target.value; render(); }; }
    document.querySelectorAll('[data-wk]').forEach(function (b) { b.onclick = function () { ui.week = b.dataset.wk; render(); }; });
    if (!can('editSchedule')) return;
    document.querySelectorAll('.les').forEach(function (el) {
      el.ondragstart = function (e) { e.dataTransfer.setData('text/plain', el.dataset.les); };
      el.onclick = function (e) { e.stopPropagation(); lessonDialog(byId(S.lessons, el.dataset.les)); };
    });
    document.querySelectorAll('.cell').forEach(function (c) {
      c.ondragover = function (e) { e.preventDefault(); c.classList.add('over'); };
      c.ondragleave = function () { c.classList.remove('over'); };
      c.ondrop = function (e) {
        e.preventDefault(); c.classList.remove('over');
        var L = byId(S.lessons, e.dataTransfer.getData('text/plain')); if (!L) return;
        var moved = Object.assign({}, L, { day: +c.dataset.d, pair: +c.dataset.p });
        var cl = lessonClashes(moved, L.id);
        if (cl.length) return toast('Не перенесено: ' + cl.join('; '), true);
        var from = S.settings.days[L.day] + ' ' + (L.pair + 1) + ' пара', to = S.settings.days[moved.day] + ' ' + (moved.pair + 1) + ' пара';
        L.day = moved.day; L.pair = moved.pair;
        addLedger('перенесення пари', { subject: byId(S.subjects, L.subjectId).name, groups: L.groupIds.map(function (g) { return byId(S.groups, g).name; }).join(', '), from: from, to: to });
        toast('Перенесено: ' + from + ' → ' + to); render();
      };
      c.onclick = function () { lessonDialog(null, +c.dataset.d, +c.dataset.p); };
    });
  };
  function lessonDialog(L, d, p) {
    var isNew = !L;
    L = L || { id: uid('l'), day: d, pair: p, week: ui.week === 'A' ? 'A' : 'B', type: 'практичне', subjectId: S.subjects[0].id, teacherId: S.teachers[0].id, roomId: S.rooms[0].id, groupIds: ui.schedFor === 'group' ? [ui.schedId] : [S.groups[0].id] };
    if (ui.role === 'kafedra' && isNew) { var own = S.subjects.filter(function (s) { return s.deptId === ui.deptId; }); if (own.length) { L.subjectId = own[0].id; L.teacherId = deptTeachers(ui.deptId)[0].id; } }
    var dl = $('#dlg');
    dl.innerHTML = '<div class="modal"><div class="box"><h3>' + (isNew ? 'Нова пара' : 'Пара') + ' · ' + S.settings.days[L.day] + ', ' + (L.pair + 1) + ' пара</h3>' +
      '<label>Предмет <select id="lS">' + opts(S.subjects, L.subjectId) + '</select></label>' +
      '<label>Викладач <select id="lT">' + opts(S.teachers.slice().sort(rankSort), L.teacherId, function (t) { return short(t) + ' — ' + t.rank + ' (' + byId(S.departments, t.deptId).name + ')'; }) + '</select></label>' +
      '<label>Аудиторія <select id="lR">' + opts(S.rooms, L.roomId) + '</select></label>' +
      '<label>Тип <select id="lY"><option' + (L.type === 'практичне' ? ' selected' : '') + '>практичне</option><option' + (L.type === 'лекція' ? ' selected' : '') + '>лекція</option></select></label>' +
      '<label>Тиждень <select id="lW"><option value="AB"' + (L.week === 'AB' ? ' selected' : '') + '>щотижня</option><option value="A"' + (L.week === 'A' ? ' selected' : '') + '>лише А</option><option value="B"' + (L.week === 'B' ? ' selected' : '') + '>лише Б</option></select></label>' +
      '<label>Групи <select id="lG" multiple size="4">' + S.groups.map(function (g) { return '<option value="' + g.id + '"' + (L.groupIds.indexOf(g.id) >= 0 ? ' selected' : '') + '>' + g.name + '</option>'; }).join('') + '</select></label>' +
      '<p id="lErr" class="bad"></p><div class="row"><button id="lSave" class="pri">Зберегти</button>' + (isNew ? '' : ' <button id="lDel">Видалити</button>') + ' <button id="lX">Скасувати</button></div></div></div>';
    I18N.translateDom(dl);
    $('#lX').onclick = function () { dl.innerHTML = ''; };
    if ($('#lDel')) $('#lDel').onclick = function () { S.lessons = S.lessons.filter(function (x) { return x.id !== L.id; }); addLedger('видалення пари', { subject: byId(S.subjects, L.subjectId).name, at: S.settings.days[L.day] + ' ' + (L.pair + 1) }); render(); };
    $('#lSave').onclick = function () {
      var N = Object.assign({}, L, { subjectId: $('#lS').value, teacherId: $('#lT').value, roomId: $('#lR').value, type: $('#lY').value, week: $('#lW').value,
        groupIds: Array.prototype.map.call($('#lG').selectedOptions, function (o) { return o.value; }) });
      if (!N.groupIds.length) return ($('#lErr').textContent = 'Обери хоча б одну групу');
      if (ui.role === 'kafedra' && byId(S.subjects, N.subjectId).deptId !== ui.deptId) return ($('#lErr').textContent = 'Кафедра ставить пари лише зі своїх предметів');
      var cl = lessonClashes(N, L.id); if (cl.length) return ($('#lErr').textContent = I18N.tr('Накладка: ' + cl.join('; ')));
      if (isNew) S.lessons.push(N); else Object.assign(L, N);
      addLedger(isNew ? 'нова пара' : 'зміна пари', { subject: byId(S.subjects, N.subjectId).name, at: S.settings.days[N.day] + ' ' + (N.pair + 1), week: weekLabel(N.week) });
      render();
    };
  }

  /* --- цикли --- */
  VIEWS.cycles = function () {
    var gs = ui.role === 'student' ? [byId(S.groups, byId(S.students, ui.studentId || S.students[0].id).groupId)] : S.groups.filter(function (g) { return S.cycles.some(function (c) { return c.groupId === g.id; }); });
    return '<h2>Цикли</h2><p class="lead">Клінічні предмети йдуть циклами: група кілька днів поспіль на одній кафедрі. Накладки за датами перевіряються так само, як у розкладі.</p>' +
      gs.map(function (g) {
        return '<h3>Група ' + g.name + '</h3><table><thead><tr><th>Предмет</th><th>З</th><th>По</th><th>Днів</th><th>Год/день</th><th>Викладач</th><th>База</th></tr></thead><tbody>' +
          S.cycles.filter(function (c) { return c.groupId === g.id; }).sort(function (a, b) { return a.start < b.start ? -1 : 1; }).map(function (c) {
            var ed = can('editSchedule') && (ui.role !== 'kafedra' || byId(S.subjects, c.subjectId).deptId === ui.deptId);
            return '<tr><td>' + esc(byId(S.subjects, c.subjectId).name) + '</td><td>' + (ed ? '<input type="date" data-cy="' + c.id + '" data-k="start" value="' + c.start + '">' : c.start) + '</td><td>' + (ed ? '<input type="date" data-cy="' + c.id + '" data-k="end" value="' + c.end + '">' : c.end) + '</td><td>' + workdays(c.start, c.end) + '</td><td>' + c.hoursPerDay + '</td><td>' + esc(short(byId(S.teachers, c.teacherId))) + '</td><td>' + esc(byId(S.rooms, c.roomId).name) + '</td></tr>';
          }).join('') + '</tbody></table>';
      }).join('');
  };
  AFTER.cycles = function () {
    document.querySelectorAll('[data-cy]').forEach(function (i) { i.onchange = function () {
      var c = byId(S.cycles, i.dataset.cy), N = Object.assign({}, c); N[i.dataset.k] = i.value;
      if (N.start > N.end) { toast('Початок пізніше за кінець', true); return render(); }
      var cl = cycleClashes(N, c.id); if (cl.length) { toast('Не змінено: ' + cl.join('; '), true); return render(); }
      addLedger('зміна циклу', { subject: byId(S.subjects, c.subjectId).name, group: byId(S.groups, c.groupId).name, from: c.start + '…' + c.end, to: N.start + '…' + N.end });
      c[i.dataset.k] = i.value; save(); render();
    }; });
  };

  /* --- кафедри й ставки --- */
  VIEWS.teachers = function () {
    var deps = ui.role === 'kafedra' ? [byId(S.departments, ui.deptId)] : S.departments;
    return '<h2>Кафедри, викладачі й ставки</h2><p class="lead">Викладачі впорядковані за посадою. Навантаження рахується з розкладу й циклів: пара = ' + S.settings.hoursPerPair + ' год × ' + S.settings.semesterWeeks + ' тижнів (пара лише в тиждень А або Б — половина). Норма на ставку: ' + S.settings.loadNorm + ' год/рік × ' + S.settings.semesterShare + ' на семестр.</p><p class="rule">' + esc(commsLine()) + '</p>' +
      deps.map(function (d) {
        var ts = S.teachers.filter(function (t) { return t.deptId === d.id; }).sort(rankSort), sumL = 0, sumS = 0;
        var need = S.subjects.filter(function (s) { return s.deptId === d.id; }).reduce(function (a, s) { return a + subjectNeed(s).hours; }, 0);
        var body = ts.map(function (t) { var l = teacherLoad(t); sumL += l.total; sumS += t.stavka;
          var cls = l.pct > 100 ? 'bad' : (l.pct < 70 ? 'warn' : 'good');
          return '<tr><td>' + esc(fio(t)) + '</td><td>' + t.rank + '</td><td>' + t.degree + '</td><td><select data-stv="' + t.id + '"' + (can('editStudents') || ui.role === 'admin' ? '' : ' disabled') + '>' + [0.25, 0.5, 0.75, 1, 1.25, 1.5].map(function (v) { return '<option' + (v === t.stavka ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></td><td>' + l.sch + '</td><td>' + l.cyc + '</td><td><b>' + l.total + '</b></td><td>' + l.norm + '</td><td class="' + cls + '">' + l.pct + '%</td></tr>'; }).join('');
        return '<h3>' + esc(d.name) + '</h3><table><thead><tr><th>ПІБ</th><th>Посада</th><th>Ступінь</th><th>Ставка</th><th>Год. за розкладом</th><th>Год. циклів</th><th>Разом</th><th>Норма</th><th>Заповнення</th></tr></thead><tbody>' + body +
          '</tbody></table><p class="muted">Ставок на кафедрі: ' + sumS + ' · розподілено годин: ' + sumL + ' · потреба предметів кафедри за планом: ' + need + ' год ≈ ' + round1(need / (S.settings.loadNorm * S.settings.semesterShare)) + ' ставки.</p>';
      }).join('');
  };
  AFTER.teachers = function () {
    document.querySelectorAll('[data-stv]').forEach(function (s) { s.onchange = function () { var t = byId(S.teachers, s.dataset.stv), old = t.stavka; t.stavka = parseFloat(s.value); addLedger('зміна ставки', { teacher: fio(t), oldV: old, newV: t.stavka }); render(); }; });
  };

  /* --- списки --- */
  VIEWS.lists = function () {
    var cfg = S.settings.stip, sl = scholarshipList(ui.listFac, ui.listCourse), tl = transferList(ui.listFac, ui.listCourse), fac = byId(S.faculties, ui.listFac);
    return '<h2>Списки</h2><div class="bar"><select id="liF">' + opts(S.faculties, ui.listFac) + '</select> <select id="liC">' + [3, 4].map(function (c) { return '<option' + (c === ui.listCourse ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select> курс</div>' +
      '<section class="printable"><h3>Стипендійний рейтинг · ' + esc(fac.name) + ', ' + ui.listCourse + ' курс</h3>' +
      '<p class="muted">Рейтинговий бал = ' + cfg.successWeight + ' × середній бал + додаткові бали (не більше ' + (cfg.maxScore * cfg.bonusMaxShare) + '). У рейтингу лише бюджет, денна форма. Ліміт: ' + Math.round(cfg.share * 100) + '% від ' + sl.pool + ' = ' + sl.limit + ' осіб. Підвищена: перші ' + Math.round(cfg.raisedShare * 100) + '% рейтингу (' + sl.raisedLimit + ' місць) і бал не нижче ' + cfg.raisedMin + '.</p>' +
      '<div class="bar noprint"><button id="exS">CSV</button> <button onclick="window.print()">PDF / друк</button> <button id="ordS" class="pri">Сформувати проєкт наказу</button></div>' +
      '<table><thead><tr><th>№</th><th>ПІБ</th><th>Група</th><th>Сер. бал</th><th>Дод.</th><th>Рейтинг</th><th>Результат</th><th>Чому</th></tr></thead><tbody>' +
      sl.rows.map(function (r) { return '<tr class="' + (r.result === 'підвищена' ? 'hi' : r.result === 'звичайна' ? 'ok' : '') + '"><td>' + r.place + '</td><td>' + esc(fio(r.st)) + '</td><td>' + byId(S.groups, r.st.groupId).name + '</td><td>' + r.x.avg + '</td><td>' + r.x.bonus + '</td><td><b>' + r.x.rating + '</b></td><td>' + r.result + '</td><td class="muted">' + esc(r.why) + '</td></tr>'; }).join('') +
      '</tbody></table></section><section class="printable"><h3>Переведення · ' + esc(fac.name) + ', ' + ui.listCourse + ' курс</h3>' +
      '<p class="muted">Без боргів — переведення; до ' + S.settings.transfer.maxDebts + ' боргів — умовно з терміном ліквідації; більше — рішення деканату.</p>' +
      '<div class="bar noprint"><button id="exT">CSV</button> <button onclick="window.print()">PDF / друк</button> <button id="ordT" class="pri">Сформувати проєкт наказу</button></div>' +
      '<table><thead><tr><th>ПІБ</th><th>Група</th><th>Фінансування</th><th>Борги</th><th>Результат</th></tr></thead><tbody>' +
      tl.map(function (r) { return '<tr><td>' + esc(fio(r.st)) + '</td><td>' + byId(S.groups, r.st.groupId).name + '</td><td>' + r.st.funding + '</td><td>' + esc(r.x.debts.join(', ') || '—') + '</td><td>' + r.result + '</td></tr>'; }).join('') + '</tbody></table></section>';
  };
  AFTER.lists = function () {
    $('#liF').onchange = function (e) { ui.listFac = e.target.value; var cs = S.groups.filter(function (g) { return g.facultyId === ui.listFac; }).map(function (g) { return g.course; }); if (cs.indexOf(ui.listCourse) < 0) ui.listCourse = cs[0]; render(); };
    $('#liC').onchange = function (e) { ui.listCourse = +e.target.value; render(); };
    var tag = ui.listFac + '-' + ui.listCourse;
    $('#exS').onclick = function () { download('stypendiia-' + tag + '.csv', csv([['Місце', 'ПІБ', 'Група', 'Середній бал', 'Додаткові', 'Рейтинговий бал', 'Результат', 'Причина']].concat(scholarshipList(ui.listFac, ui.listCourse).rows.map(function (r) { return [r.place, fio(r.st), byId(S.groups, r.st.groupId).name, r.x.avg, r.x.bonus, r.x.rating, r.result, r.why]; })))); };
    $('#exT').onclick = function () { download('perevedennia-' + tag + '.csv', csv([['ПІБ', 'Група', 'Фінансування', 'Борги', 'Результат']].concat(transferList(ui.listFac, ui.listCourse).map(function (r) { return [fio(r.st), byId(S.groups, r.st.groupId).name, r.st.funding, r.x.debts.join(', '), r.result]; })))); };
    $('#ordS').onclick = function () { var l = scholarshipList(ui.listFac, ui.listCourse); var e = addLedger('проєкт наказу: стипендія', { faculty: byId(S.faculties, ui.listFac).name, course: ui.listCourse, list: l.rows.filter(function (r) { return r.result === 'звичайна' || r.result === 'підвищена'; }).map(function (r) { return fio(r.st) + ' — ' + r.result; }) }); toast('Проєкт наказу №' + e.n + ' у журналі'); };
    $('#ordT').onclick = function () { var e = addLedger('проєкт наказу: переведення', { faculty: byId(S.faculties, ui.listFac).name, course: ui.listCourse, list: transferList(ui.listFac, ui.listCourse).map(function (r) { return fio(r.st) + ' — ' + r.result; }) }); toast('Проєкт наказу №' + e.n + ' у журналі'); };
  };

  /* --- журнал --- */
  VIEWS.ledger = function () {
    var v = verifyLedger();
    return '<h2>Журнал і накази</h2><p class="lead">Кожна дія записується з хешем SHA-256 попереднього запису. Якщо хтось тихо підправить старий запис, ланцюжок зламається, і перевірка це покаже.</p>' +
      '<div class="bar"><button id="lgV" class="pri">Перевірити ланцюжок</button> <span class="' + (v.ok ? 'good' : 'bad') + '">' + (v.ok ? 'Ціле: ' + v.count + ' записів' : 'Зламано на записі №' + v.at) + '</span> <button id="lgJ">Вивантажити журнал (JSON)</button> <button id="lgT">Демо: «підробити» запис №1</button></div>' +
      '<table><thead><tr><th>№</th><th>Коли</th><th>Хто</th><th>Що</th><th>Деталі</th><th>Хеш</th></tr></thead><tbody>' +
      S.ledger.slice().reverse().map(function (e) { return '<tr><td>' + e.n + '</td><td>' + e.ts + '</td><td>' + esc(e.actor) + '</td><td>' + esc(e.type) + '</td><td class="small">' + esc(describe(e.payload)) + '</td><td><code>' + e.hash.slice(0, 12) + '…</code></td></tr>'; }).join('') + '</tbody></table>';
  };
  function describe(p) { if (!p) return ''; if (p.list) return p.faculty + ', ' + p.course + ' курс: ' + p.list.length + ' осіб'; return Object.keys(p).filter(function (k) { return k !== 'studentId'; }).map(function (k) { return p[k]; }).join(' · '); }
  AFTER.ledger = function () {
    $('#lgV').onclick = render;
    $('#lgJ').onclick = function () { download('zhurnal.json', JSON.stringify(S.ledger, null, 2), 'application/json'); };
    $('#lgT').onclick = function () { if (!S.ledger.length) return toast('Журнал порожній: спершу зроби будь-яку зміну', true); S.ledger[0].ts = '1999-01-01 00:00:00'; save(); render(); toast('Запис №1 змінено без перерахунку хешу — ланцюжок зламано', true); };
  };

  /* --- налаштування --- */
  VIEWS.settings = function () {
    var s = S.settings, st = s.stip;
    return '<h2>Налаштування</h2><div class="cols"><div><h3>Дзвінки (години пар)</h3><p class="muted">Приклад. Постав справжні години свого закладу.</p><table>' +
      s.bells.map(function (b, i) { return '<tr><th>' + (i + 1) + ' пара</th><td><input type="time" data-bell="' + i + '" data-k="start" value="' + b.start + '"></td><td><input type="time" data-bell="' + i + '" data-k="end" value="' + b.end + '"></td></tr>'; }).join('') +
      '</table><button id="bAdd">+ пара</button> <button id="bDel">− пара</button>' +
      '<h3>Семестр</h3>' + num('semesterStart', 'Початок семестру (тиждень А)', s.semesterStart, 'date') + num('today', 'Дата для демо', s.today, 'date') + num('semesterWeeks', 'Тижнів у семестрі', s.semesterWeeks) + num('hoursPerPair', 'Академ. годин у парі', s.hoursPerPair) +
      '<h3>Навантаження</h3>' + num('loadNorm', 'Норма годин на 1 ставку за рік', s.loadNorm) + num('semesterShare', 'Частка семестру', s.semesterShare) +
      '</div><div><h3>Стипендія</h3>' + num('stip.share', 'Частка стипендіатів (0–1)', st.share) + num('stip.successWeight', 'Вага успішності', st.successWeight) + num('stip.bonusMaxShare', 'Додаткові бали, частка максимуму', st.bonusMaxShare) + num('stip.maxScore', 'Максимальний бал', st.maxScore) + num('stip.raisedShare', 'Підвищена: частка рейтингу', st.raisedShare) + num('stip.raisedMin', 'Підвищена: мінімальний бал', st.raisedMin) +
      '<label class="chk"><input type="checkbox" id="exR"' + (st.excludeRetake ? ' checked' : '') + '> Перескладання позбавляє права на стипендію</label>' +
      '<h3>Оцінювання</h3>' + num('grading.currentMax', 'Поточний контроль, максимум', s.grading.currentMax) + num('grading.examMax', 'Підсумковий контроль, максимум', s.grading.examMax) + num('grading.threePct', '«3» як частка максимуму', s.grading.threePct) + num('grading.passTotal', 'Мінімум для зарахування (E)', s.grading.passTotal) +
      '<table class="small"><thead><tr><th>ECTS</th><th>Від балів</th><th>Національна</th></tr></thead><tbody>' + s.grading.ects.map(function (e, i) { return '<tr><td>' + e.ects + '</td><td><input type="number" class="n" data-ect="' + i + '" value="' + e.min + '"></td><td>' + e.nat + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<h3>Переведення</h3>' + num('transfer.maxDebts', 'Найбільше боргів для умовного переведення', s.transfer.maxDebts) + num('transfer.deadline', 'Термін ліквідації боргів', s.transfer.deadline, 'date') +
      '<h3>Робоча комунікація</h3><label class="kvl">Офіційний месенджер <select id="cmO">' + ['WhatsApp', 'Signal', 'Пошта закладу'].map(function (o) { return '<option' + (o === s.comms.official ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>' +
      '<label class="chk"><input type="checkbox" id="cmT"' + (s.comms.noTelegram ? ' checked' : '') + '> Telegram для робочих питань не використовується</label>' +
      '<h3>Дані</h3><button id="rst" class="danger">Скинути демо до початкового стану</button> <button id="exAll">Вивантажити всі дані (JSON)</button> <label class="file">Завантажити JSON <input type="file" id="imp" accept=".json"></label></div></div>';
  };
  function num(k, label, v, type) { return '<label class="kvl">' + label + ' <input data-set="' + k + '" type="' + (type || 'number') + '" step="any" value="' + v + '"></label>'; }
  AFTER.settings = function () {
    document.querySelectorAll('[data-bell]').forEach(function (i) { i.onchange = function () { S.settings.bells[+i.dataset.bell][i.dataset.k] = i.value; save(); }; });
    $('#bAdd').onclick = function () { S.settings.bells.push({ start: '17:00', end: '18:20' }); save(); render(); };
    $('#bDel').onclick = function () { var n = S.settings.bells.length - 1; if (S.lessons.some(function (L) { return L.pair === n; })) return toast('На останній парі є заняття: спершу перенеси їх', true); S.settings.bells.pop(); save(); render(); };
    document.querySelectorAll('[data-set]').forEach(function (i) { i.onchange = function () {
      var path = i.dataset.set.split('.'), o = S.settings; while (path.length > 1) o = o[path.shift()];
      o[path[0]] = i.type === 'number' ? parseFloat(i.value) : i.value; save(); toast('Збережено');
    }; });
    document.querySelectorAll('[data-ect]').forEach(function (i) { i.onchange = function () { S.settings.grading.ects[+i.dataset.ect].min = parseFloat(i.value) || 0; save(); toast('Збережено'); }; });
    $('#exR').onchange = function (e) { S.settings.stip.excludeRetake = e.target.checked; save(); };
    $('#cmO').onchange = function (e) { var old = S.settings.comms.official; S.settings.comms.official = e.target.value; addLedger('зміна офіційного месенджера', { oldV: old, newV: e.target.value }); toast('Збережено'); };
    $('#cmT').onchange = function (e) { S.settings.comms.noTelegram = e.target.checked; addLedger('правило про Telegram', { newV: e.target.checked ? 'не використовується' : 'дозволено' }); toast('Збережено'); };
    $('#rst').onclick = function () { if (confirm(I18N.tr('Скинути всі демо-дані?'))) { reset(); render(); toast('Скинуто'); } };
    $('#exAll').onclick = function () { download('nmu-systema-dani.json', JSON.stringify(S, null, 2), 'application/json'); };
    $('#imp').onchange = function (e) { var f = e.target.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { try { var d = JSON.parse(rd.result); if (!d.students || !d.settings) throw 0; S = d; save(); render(); toast('Завантажено'); } catch (x) { toast('Це не файл цієї системи', true); } }; rd.readAsText(f); };
  };

  /* ---------- старт ---------- */
  function reset() { S = makeDemoData(); buildDemoSchedule(); save(); ui.studentId = S.students[0].id; }
  function init() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || S.version !== 2) reset();
    if (!S.settings.comms) { S.settings.comms = { official: 'WhatsApp', noTelegram: true }; save(); }
    ui.studentId = S.students[0].id;
    $('#role').innerHTML = Object.keys(ROLES).map(function (k) { return '<option value="' + k + '">' + ROLES[k] + '</option>'; }).join('');
    $('#deptPick').innerHTML = opts(S.departments, ui.deptId);
    $('#stuPick').innerHTML = opts(S.students.slice(0, 24), ui.studentId, function (s) { return fio(s) + ' (' + byId(S.groups, s.groupId).name + ')'; });
    $('#role').onchange = function (e) { ui.role = e.target.value; render(); };
    $('#deptPick').onchange = function (e) { ui.deptId = e.target.value; render(); };
    $('#stuPick').onchange = function (e) { ui.studentId = e.target.value; render(); };
    $('#lang').onclick = function (e) { var b = e.target.closest('button'); if (b) { I18N.set(b.dataset.lang); location.reload(); } };
    document.documentElement.lang = I18N.get();
    $('#nav').onclick = function (e) { var b = e.target.closest('button'); if (b) { ui.view = b.dataset.view; render(); } };
    $('#main').addEventListener('click', function (e) { var tr = e.target.closest('[data-stu]'); if (tr) { ui.studentId = tr.dataset.stu; ui.view = 'card'; render(); } });
    render();
  }
  window.NMU = { state: function () { return S; }, scholarshipList: scholarshipList, transferList: transferList, teacherLoad: teacherLoad, lessonClashes: lessonClashes, cycleClashes: cycleClashes, verifyLedger: verifyLedger, addLedger: addLedger, ui: ui, render: render, reset: reset };
  document.addEventListener('DOMContentLoaded', init);
})();
