/* Демо-дані. УСІ ЛЮДИ ВИГАДАНІ: імена складені випадково з переліків, збіги випадкові.
   Години, кафедри, предмети й дзвінки — ПРИКЛАД, усе змінюється в інтерфейсі. */
(function (root) {
  function rng(seed) { return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }
  var SURN = ['Коваленко','Бондаренко','Ткаченко','Кравченко','Олійник','Шевчук','Поліщук','Мельник','Лисенко','Гнатюк','Савчук','Руденко','Марченко','Петренко','Іваненко','Мороз','Левченко','Кушнір','Гончаренко','Захарченко','Яковенко','Литвиненко','Остапенко','Дяченко','Панченко','Рибак','Вовк','Білик','Сидоренко','Головко','Демченко','Карпенко','Зінченко','Пономаренко','Кузьмук','Тарасюк'];
  var FN_M = ['Олег','Тарас','Богдан','Максим','Назар','Остап','Ярослав','Денис','Роман','Ігор','Мирон','Захар','Кирило','Артем','Віктор'];
  var FN_F = ['Олена','Ірина','Соломія','Дарина','Марта','Оксана','Яна','Христина','Вікторія','Зоряна','Леся','Надія','Софія','Уляна','Катерина'];
  var PAT_M = ['Олегович','Тарасович','Богданович','Іванович','Петрович','Миколайович','Васильович','Андрійович'];
  var PAT_F = ['Олегівна','Тарасівна','Богданівна','Іванівна','Петрівна','Миколаївна','Василівна','Андріївна'];

  root.makeDemoData = function () {
    var r = rng(20261226);
    function pick(a) { return a[Math.floor(r() * a.length)]; }
    function person() {
      var f = r() < 0.55;
      return { last: pick(SURN), first: f ? pick(FN_F) : pick(FN_M), middle: f ? pick(PAT_F) : pick(PAT_M) };
    }
    var settings = {
      title: 'Бюрократична машина — демо-шаблон',
      semesterStart: '2027-02-01',
      semesterWeeks: 18,
      today: '2027-02-15',
      days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'],
      bells: [ // ПРИКЛАД, виставляється адміністратором
        { start: '08:30', end: '09:50' }, { start: '10:10', end: '11:30' },
        { start: '11:50', end: '13:10' }, { start: '13:30', end: '14:50' }, { start: '15:10', end: '16:30' }],
      loadNorm: 600, semesterShare: 0.5, hoursPerPair: 2,
      stip: { share: 0.40, successWeight: 0.9, bonusMaxShare: 0.10, maxScore: 200, raisedShare: 0.10, raisedMin: 170, excludeRetake: true },
      transfer: { maxDebts: 2, deadline: '2027-09-15' },
      comms: { official: 'WhatsApp', noTelegram: true },
      // Оцінювання за силабусами НМУ ім. О. О. Богомольця (див. README): поточний до 80, підсумковий до 120
      grading: { currentMax: 80, examMax: 120, threePct: 0.6, passTotal: 111,
        ects: [{ min: 170, ects: 'A', nat: 'відмінно' }, { min: 155, ects: 'B', nat: 'добре' }, { min: 140, ects: 'C', nat: 'добре' },
          { min: 125, ects: 'D', nat: 'задовільно' }, { min: 111, ects: 'E', nat: 'задовільно' }, { min: 60, ects: 'FX', nat: 'незадовільно' }, { min: 0, ects: 'F', nat: 'незадовільно' }] }
    };
    var ranks = ['Завідувач кафедри', 'Професор', 'Доцент', 'Старший викладач', 'Асистент'];
    var faculties = [{ id: 'f1', name: 'Педіатричний факультет (демо)' }, { id: 'f2', name: 'Медичний факультет (демо)' }];
    var D = [
      ['d1', 'Кафедра патології (демо)'], ['d2', 'Кафедра мікробіології (демо)'], ['d3', 'Кафедра фармакології (демо)'],
      ['d4', 'Кафедра педіатрії (демо)'], ['d5', 'Кафедра внутрішньої медицини (демо)'], ['d6', 'Кафедра хірургії (демо)'],
      ['d7', 'Кафедра неврології та психіатрії (демо)'], ['d8', 'Кафедра акушерства (демо)']];
    var departments = D.map(function (x) { return { id: x[0], name: x[1] }; });
    var teachers = [], tid = 1;
    departments.forEach(function (d) {
      var n = 4 + Math.floor(r() * 2);
      for (var i = 0; i < n; i++) {
        var p = person();
        var rank = i === 0 ? ranks[0] : ranks[Math.min(4, 1 + Math.floor(r() * 4))];
        var deg = (rank === 'Завідувач кафедри' || rank === 'Професор') ? 'д.мед.н.' : (rank === 'Доцент' ? 'к.мед.н.' : (r() < 0.4 ? 'PhD' : '—'));
        teachers.push({ id: 't' + (tid++), last: p.last, first: p.first, middle: p.middle, deptId: d.id, rank: rank, degree: deg, stavka: pick([0.25, 0.5, 0.75, 1, 1, 1]) });
      }
    });
    var rooms = ['Ауд. 101', 'Ауд. 102', 'Лекційна зала 1', 'Лекційна зала 2', 'Каб. 210', 'Каб. 211', 'Каб. 305', 'Клінічна база 1', 'Клінічна база 2', 'Клінічна база 3']
      .map(function (n, i) { return { id: 'r' + (i + 1), name: n }; });
    var S = [ // id, назва, кафедра, курс, ECTS, лекційні год (на потік), практичні год (на групу), контроль, форма
      ['s1', 'Патоморфологія', 'd1', 3, 6, 20, 70, 'іспит', 'пари'],
      ['s2', 'Патофізіологія', 'd1', 3, 6, 20, 70, 'іспит', 'пари'],
      ['s3', 'Мікробіологія', 'd2', 3, 4, 14, 46, 'залік', 'пари'],
      ['s4', 'Фармакологія', 'd3', 3, 6, 20, 70, 'іспит', 'пари'],
      ['s5', 'Педіатрія', 'd4', 4, 6, 10, 80, 'іспит', 'цикл'],
      ['s6', 'Внутрішня медицина', 'd5', 4, 6, 10, 80, 'іспит', 'цикл'],
      ['s7', 'Хірургія', 'd6', 4, 5, 10, 60, 'залік', 'цикл'],
      ['s8', 'Неврологія', 'd7', 4, 4, 6, 50, 'залік', 'цикл'],
      ['s9', 'Психіатрія', 'd7', 4, 4, 6, 50, 'залік', 'цикл'],
      ['s10', 'Акушерство і гінекологія', 'd8', 4, 5, 10, 60, 'іспит', 'цикл']];
    var subjects = S.map(function (x) { return { id: x[0], name: x[1], deptId: x[2], course: x[3], credits: x[4], lecH: x[5], pracH: x[6], control: x[7], mode: x[8], nLessons: x[8] === 'цикл' ? 10 : 12 }; });
    var G = [['g1', '3101', 'f1', 3], ['g2', '3102', 'f1', 3], ['g3', '3103', 'f1', 3], ['g4', '4101', 'f1', 4], ['g5', '4102', 'f1', 4], ['g6', '4103', 'f1', 4], ['g7', '4201', 'f2', 4], ['g8', '4202', 'f2', 4]];
    var groups = G.map(function (x) { return { id: x[0], name: x[1], facultyId: x[2], course: x[3] }; });
    var students = [], sid = 1;
    groups.forEach(function (g) {
      for (var i = 0; i < 12; i++) {
        var p = person(), base = 2.9 + r() * 2.1, cur = {}, exam = {}, retake = [];
        subjects.filter(function (s) { return s.course === g.course; }).forEach(function (s) {
          var weak = r() < 0.06, row = [];
          for (var k = 0; k < s.nLessons; k++) row.push(Math.max(2, Math.min(5, Math.round(base + (r() - 0.5) * 1.6 - (weak ? 1 : 0)))));
          cur[s.id] = row;
          var e = Math.round(72 + (base - 3) * 24 + (r() - 0.5) * 20);
          if (weak) e = Math.round(r() * 60);
          exam[s.id] = Math.max(0, Math.min(120, e));
          if (!weak && r() < 0.015) retake.push(s.id);
        });
        students.push({ id: 'st' + (sid++), groupId: g.id, last: p.last, first: p.first, middle: p.middle,
          birth: (1999 + Math.floor(r() * 6)) + '-0' + (1 + Math.floor(r() * 9)) + '-1' + Math.floor(r() * 9),
          funding: r() < 0.7 ? 'бюджет' : 'контракт', form: 'денна', status: 'навчається',
          email: 'student' + sid + '@demo.invalid', phone: '+380 00 000 00 ' + String(sid).padStart(2, '0'),
          bonus: r() < 0.25 ? Math.round(r() * 20) : 0, cur: cur, exam: exam, retake: retake });
      }
    });
    return { version: 2, settings: settings, ranks: ranks, faculties: faculties, departments: departments, teachers: teachers, rooms: rooms,
      subjects: subjects, groups: groups, students: students, lessons: [], cycles: [], requests: [], ledger: [] };
  };
})(window);
