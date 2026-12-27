/* Переклад інтерфейсу: українська (основна), English, Nederlands.
   Як це працює: після кожного показу сторінки текст інтерфейсу замінюється за словником нижче
   (довші фрази першими). Імена людей не перекладаються. Щоб виправити переклад — змініть рядок тут. */
(function (root) {
  var D = [
    // ---- шапка, ролі, меню
    ['Бюрократична машина — демо-шаблон', 'Bureaucratic Machine — demo template', 'Bureaucratische machine — demosjabloon'],
    ['демо-шаблон університетської системи · усі люди вигадані', 'demo template of a university system · all people are fictional', 'demosjabloon van een universiteitssysteem · alle personen zijn fictief'],
    ['Бюрократична машина', 'Bureaucratic Machine', 'Bureaucratische machine'],
    ['Роль', 'Role', 'Rol'], ['Адміністратор', 'Administrator', 'Beheerder'], ['Деканат', 'Dean’s office', 'Decanaat'],
    ['Кафедра ставить пари лише зі своїх предметів', 'A department can only schedule its own subjects', 'Een vakgroep kan alleen eigen vakken inroosteren'],
    ['Кафедри, викладачі й ставки', 'Departments, teachers and FTE', 'Vakgroepen, docenten en aanstellingen'],
    ['Кафедри й ставки', 'Departments & FTE', 'Vakgroepen & fte'],
    ['Кафедра', 'Department', 'Vakgroep'], ['Студенти', 'Students', 'Studenten'], ['Студент', 'Student', 'Student'],
    ['Головна', 'Home', 'Start'], ['Моя картка', 'My record', 'Mijn dossier'],
    ['Заявки на зміну даних', 'Data change requests', 'Verzoeken tot gegevenswijziging'],
    ['Заявка на зміну даних', 'Request a data change', 'Verzoek tot gegevenswijziging'],
    ['Оцінки', 'Grades', 'Cijfers'], ['Предмети', 'Subjects', 'Vakken'], ['Розклад', 'Timetable', 'Rooster'], ['Цикли', 'Rotations', 'Blokken'],
    ['Списки: стипендія й переведення', 'Lists: scholarship & promotion', 'Lijsten: beurs & bevordering'],
    ['Журнал і накази', 'Log & orders', 'Logboek & besluiten'], ['Налаштування', 'Settings', 'Instellingen'],
    ['Дата демо: ', 'Demo date: ', 'Demodatum: '], [' · тиждень №', ' · week #', ' · week nr. '], [' · тип А', ' · type A', ' · type A'], [' · тип Б', ' · type B', ' · type B'],
    // ---- головна
    ['Шаблон університетської системи на вигаданих даних. Роль угорі змінює, що видно й що можна редагувати.', 'A university system template on fictional data. The role at the top changes what you see and can edit.', 'Sjabloon van een universiteitssysteem met fictieve gegevens. De rol bovenaan bepaalt wat je ziet en mag bewerken.'],
    ['студентів (вигаданих)', 'students (fictional)', 'studenten (fictief)'], ['пар у розкладі', 'classes in timetable', 'lessen in rooster'],
    ['заявок чекають', 'requests waiting', 'verzoeken wachten'], ['викладачів', 'teachers', 'docenten'], ['предметів', 'subjects', 'vakken'],
    ['циклів', 'rotations', 'blokken'], ['журнал (', 'log (', 'logboek ('], [' записів)', ' entries)', ' items)'], [' записів', ' entries', ' items'],
    ['зламано на №', 'broken at #', 'gebroken bij #'], ['ціле', 'intact', 'intact'],
    ['Що спробувати', 'Things to try', 'Probeer dit'],
    [' → «Моя картка» → подати заявку на зміну прізвища.', ' → “My record” → request a surname change.', ' → “Mijn dossier” → vraag een naamswijziging aan.'],
    [' → «Заявки» → погодити; зміна потрапить у журнал з хешем.', ' → “Requests” → approve; the change goes into the hashed log.', ' → “Verzoeken” → goedkeuren; de wijziging komt in het gehashte logboek.'],
    ['«Розклад» → перетягнути пару в іншу клітинку: система не пустить, якщо зайнятий викладач, група чи аудиторія.', '“Timetable” → drag a class to another cell: the system refuses if the teacher, group or room is busy.', '“Rooster” → sleep een les naar een ander vak: het systeem weigert als docent, groep of lokaal bezet is.'],
    ['«Кафедри й ставки» → змінити ставку викладача й побачити, на скільки відсотків він заповнений.', '“Departments & FTE” → change a teacher’s FTE and see how full their load is.', '“Vakgroepen & fte” → wijzig de aanstelling van een docent en zie hoe vol de taak is.'],
    ['«Списки» → стипендійний рейтинг і переведення на наступний курс, експорт у CSV або PDF.', '“Lists” → scholarship ranking and promotion to the next year, export to CSV or PDF.', '“Lijsten” → beursranglijst en bevordering naar het volgende jaar, export naar CSV of PDF.'],
    ['«Налаштування» → змінити години пар, частку стипендіатів, норму годин на ставку.', '“Settings” → change class times, scholarship share, hours per FTE.', '“Instellingen” → wijzig lestijden, beursaandeel, uren per fte.'],
    // ---- студенти, картка
    ['Пошук за ПІБ', 'Search by name', 'Zoeken op naam'], ['Усі групи', 'All groups', 'Alle groepen'],
    ['Фінансування', 'Funding', 'Financiering'], ['Статус', 'Status', 'Status'], ['Сер. бал', 'Avg', 'Gem.'], ['Борги', 'Debts', 'Achterstanden'],
    ['ПІБ', 'Full name', 'Naam'], ['Група', 'Group', 'Groep'], ['Групи', 'Groups', 'Groepen'],
    ['бюджет', 'state-funded', 'staatsgefinancierd'], ['контракт', 'fee-paying', 'betalend'], ['навчається', 'enrolled', 'ingeschreven'], ['денна', 'full-time', 'voltijd'],
    ['← До списку', '← Back to list', '← Terug naar lijst'], ['Дані', 'Data', 'Gegevens'],
    ['Прізвище', 'Surname', 'Achternaam'], ['Ім’я', 'First name', 'Voornaam'], ['По батькові', 'Patronymic', 'Patroniem'], ['Дата народження', 'Date of birth', 'Geboortedatum'],
    ['Пошта', 'Email', 'E-mail'], ['Телефон', 'Phone', 'Telefoon'],
    ['Змінити дані (з підставою)', 'Change data (with legal basis)', 'Gegevens wijzigen (met grondslag)'],
    ['Змінити і записати в журнал', 'Change and write to log', 'Wijzigen en vastleggen'], ['Подати заявку', 'Submit request', 'Verzoek indienen'],
    ['Нове значення', 'New value', 'Nieuwe waarde'], ['Підстава (документ)', 'Basis (document)', 'Grondslag (document)'],
    ['напр. свідоцтво про зміну імені №…', 'e.g. name change certificate no. …', 'bijv. akte van naamswijziging nr. …'],
    ['Поле', 'Field', 'Veld'], ['Заявки', 'Requests', 'Verzoeken'], ['Немає.', 'None.', 'Geen.'],
    ['Успішність (', 'Performance (', 'Resultaten ('], [' курс)', ' yr)', 'e jaar)'], ['Бал (з 200)', 'Score (of 200)', 'Score (van 200)'],
    ['перескладання', 'retake', 'herkansing'], ['Середній бал: ', 'Average: ', 'Gemiddelde: '], [' · додаткові бали: ', ' · extra points: ', ' · extra punten: '], [' · рейтинговий бал: ', ' · rating score: ', ' · rangscore: '],
    ['Історія змін', 'Change history', 'Wijzigingsgeschiedenis'], ['Змін ще не було.', 'No changes yet.', 'Nog geen wijzigingen.'],
    ['Коли', 'When', 'Wanneer'], ['Було → стане', 'Was → becomes', 'Was → wordt'], ['Підстава', 'Basis', 'Grondslag'], ['Стан', 'State', 'Stand'],
    ['Погодити', 'Approve', 'Goedkeuren'], ['Відхилити', 'Reject', 'Afwijzen'],
    ['Заявок немає. Перейди в роль «Студент» і подай заявку з картки.', 'No requests. Switch to the “Student” role and submit one from the record.', 'Geen verzoeken. Kies de rol “Student” en dien er een in vanuit het dossier.'],
    ['очікує', 'pending', 'in behandeling'], ['погоджено', 'approved', 'goedgekeurd'], ['відхилено', 'rejected', 'afgewezen'],
    // ---- оцінки
    ['Бал (0–200)', 'Score (0–200)', 'Score (0–200)'], ['Перескладання', 'Retake', 'Herkansing'],
    ['Лише перегляд: вносить кафедра «', 'View only: entered by “', 'Alleen lezen: ingevoerd door “'],
    ['Прохідний бал у демо: ', 'Pass mark in demo: ', 'Voldoende in demo: '], [' (змінюється в Налаштуваннях). Кожна зміна оцінки йде в журнал.', ' (change in Settings). Every grade change goes into the log.', ' (aan te passen in Instellingen). Elke cijferwijziging gaat in het logboek.'],
    // ---- предмети
    ['Потреба в годинах рахується сама: лекції один раз на потік (факультет), практичні — на кожну групу курсу. Звідси й потрібні ставки.', 'Hour needs are computed: lectures once per stream (faculty), practicals for each group of the year. That gives the FTE needed.', 'De urenbehoefte wordt berekend: hoorcolleges één keer per stroom (faculteit), practica per groep. Daaruit volgt de benodigde fte.'],
    ['Предмет', 'Subject', 'Vak'], ['Курс', 'Year', 'Jaar'], ['Лекції, год/потік', 'Lectures, h/stream', 'Hoorcollege, u/stroom'], ['Практичні, год/групу', 'Practicals, h/group', 'Practicum, u/groep'],
    ['Контроль', 'Assessment', 'Toetsing'], ['Форма', 'Format', 'Vorm'], ['Груп', 'Groups', 'Groepen'], ['Потрібно годин', 'Hours needed', 'Benodigde uren'], ['Потрібно ставок', 'FTE needed', 'Benodigde fte'],
    ['Ставки = години ÷ (норма на ставку × частка семестру) = години ÷ (', 'FTE = hours ÷ (hours per FTE × semester share) = hours ÷ (', 'Fte = uren ÷ (uren per fte × semesteraandeel) = uren ÷ ('],
    ['іспит', 'exam', 'tentamen'], ['залік', 'pass/fail', 'voldaan/niet'],
    // ---- розклад
    ['Тиждень А', 'Week A', 'Week A'], ['Тиждень Б', 'Week B', 'Week B'], ['тиждень А', 'week A', 'week A'], ['тиждень Б', 'week B', 'week B'],
    ['лише А', 'A only', 'alleen A'], ['лише Б', 'B only', 'alleen B'], ['щотижня', 'every week', 'elke week'],
    ['PDF / друк', 'PDF / print', 'PDF / afdrukken'], ['Викладач', 'Teacher', 'Docent'], ['Аудиторія', 'Room', 'Lokaal'],
    ['Перетягни пару в іншу клітинку, щоб перенести. Клацни порожню клітинку, щоб додати. Накладки система не пропустить.', 'Drag a class to another cell to move it. Click an empty cell to add one. The system blocks clashes.', 'Sleep een les naar een ander vak om te verplaatsen. Klik op een leeg vak om toe te voegen. Het systeem blokkeert overlappingen.'],
    ['Години пар — приклад, їх виставляє адміністратор у Налаштуваннях. Цикли клінічних кафедр — на вкладці «Цикли».', 'Class times are an example; the administrator sets them in Settings. Clinical rotations are on the “Rotations” tab.', 'Lestijden zijn een voorbeeld; de beheerder stelt ze in bij Instellingen. Klinische blokken staan op het tabblad “Blokken”.'],
    ['лекція', 'lecture', 'hoorcollege'], ['практичне', 'practical', 'practicum'],
    ['Нова пара', 'New class', 'Nieuwe les'], ['Пара', 'Class', 'Les'], [' пара', ' period', 'e lesuur'], ['Тиждень', 'Week', 'Week'], ['Тип', 'Type', 'Type'],
    ['Зберегти', 'Save', 'Opslaan'], ['Видалити', 'Delete', 'Verwijderen'], ['Скасувати', 'Cancel', 'Annuleren'],
    ['Пн', 'Mon', 'ma'], ['Вт', 'Tue', 'di'], ['Ср', 'Wed', 'wo'], ['Чт', 'Thu', 'do'], ['Пт', 'Fri', 'vr'],
    // ---- цикли
    ['Клінічні предмети йдуть циклами: група кілька днів поспіль на одній кафедрі. Накладки за датами перевіряються так само, як у розкладі.', 'Clinical subjects run in rotations: a group spends several days in a row at one department. Date clashes are checked as in the timetable.', 'Klinische vakken lopen in blokken: een groep is meerdere dagen achter elkaar bij één vakgroep. Datumoverlappingen worden gecontroleerd zoals in het rooster.'],
    ['Група ', 'Group ', 'Groep '], ['Днів', 'Days', 'Dagen'], ['Год/день', 'h/day', 'u/dag'], ['База', 'Site', 'Locatie'],
    // ---- ставки
    ['Викладачі впорядковані за посадою. Навантаження рахується з розкладу й циклів: пара = ', 'Teachers are ordered by position. Load is computed from the timetable and rotations: a class = ', 'Docenten staan op functie. De taak wordt berekend uit rooster en blokken: een les = '],
    [' тижнів (пара лише в тиждень А або Б — половина). Норма на ставку: ', ' weeks (a class in week A or B only counts half). Norm per FTE: ', ' weken (een les alleen in week A of B telt half). Norm per fte: '],
    [' год/рік × ', ' h/year × ', ' u/jaar × '], [' на семестр.', ' per semester.', ' per semester.'], [' год × ', ' h × ', ' u × '],
    ['Посада', 'Position', 'Functie'], ['Ступінь', 'Degree', 'Graad'], ['Ставка', 'FTE', 'Fte'], ['Год. за розкладом', 'Timetable h', 'Roosteruren'], ['Год. циклів', 'Rotation h', 'Blokuren'],
    ['Разом', 'Total', 'Totaal'], ['Норма', 'Norm', 'Norm'], ['Заповнення', 'Fill', 'Bezetting'],
    ['Ставок на кафедрі: ', 'FTE in department: ', 'Fte in vakgroep: '], [' · розподілено годин: ', ' · hours assigned: ', ' · toegewezen uren: '],
    [' · потреба предметів кафедри за планом: ', ' · planned need of the department’s subjects: ', ' · geplande behoefte van de vakken: '], [' год ≈ ', ' h ≈ ', ' u ≈ '], [' ставки.', ' FTE.', ' fte.'],
    ['Завідувач кафедри', 'Head of department', 'Vakgroepvoorzitter'], ['Професор', 'Professor', 'Hoogleraar'], ['Доцент', 'Associate professor', 'Universitair hoofddocent'],
    ['Старший викладач', 'Senior lecturer', 'Universitair docent'], ['Асистент', 'Assistant', 'Docent-assistent'], ['д.мед.н.', 'DMedSc', 'dr. med. habil.'], ['к.мед.н.', 'PhD (med)', 'PhD (med)'],
    // ---- списки
    ['Стипендійний рейтинг · ', 'Scholarship ranking · ', 'Beursranglijst · '], ['Переведення · ', 'Promotion · ', 'Bevordering · '],
    [' курс', ' yr', 'e jaar'], ['З', 'From', 'Van'], ['По', 'To', 'Tot'], ['Списки', 'Lists', 'Lijsten'], ['Рейтинговий бал = ', 'Rating score = ', 'Rangscore = '],
    [' × середній бал + додаткові бали (не більше ', ' × average + extra points (max ', ' × gemiddelde + extra punten (max '],
    ['). У рейтингу лише бюджет, денна форма. Ліміт: ', '). Ranking includes state-funded full-time students only. Limit: ', '). Alleen staatsgefinancierde voltijdstudenten. Limiet: '],
    ['% від ', '% of ', '% van '], [' осіб. Підвищена: перші ', ' people. Increased: top ', ' personen. Verhoogd: top '], ['% рейтингу (', '% of ranking (', '% van de ranglijst ('],
    [' місць) і бал не нижче ', ' places) and score at least ', ' plaatsen) en score minstens '],
    ['Сформувати проєкт наказу', 'Draft an order', 'Conceptbesluit maken'], ['Дод.', 'Extra', 'Extra'], ['Рейтинг', 'Rating', 'Rang'], ['Результат', 'Result', 'Resultaat'], ['Чому', 'Why', 'Waarom'],
    ['Без боргів — переведення; до ', 'No debts — promoted; up to ', 'Geen achterstand — bevorderd; tot '],
    [' боргів — умовно з терміном ліквідації; більше — рішення деканату.', ' debts — conditionally with a deadline; more — dean’s office decides.', ' achterstanden — voorwaardelijk met termijn; meer — besluit decanaat.'],
    ['підвищена', 'increased', 'verhoogd'], ['звичайна', 'standard', 'standaard'], ['поза лімітом', 'over the limit', 'buiten limiet'], ['не має права', 'not eligible', 'niet gerechtigd'],
    ['було перескладання', 'had a retake', 'had een herkansing'], ['борг: ', 'debt: ', 'achterstand: '],
    ['перевести умовно, ліквідувати борги до ', 'promote conditionally, clear debts by ', 'voorwaardelijk bevorderen, achterstand wegwerken vóór '],
    ['на розгляд деканату (повторний курс або відрахування)', 'to the dean’s office (repeat year or expulsion)', 'naar decanaat (jaar overdoen of uitschrijving)'],
    ['перевести на наступний курс: ', 'promote to year ', 'bevorderen naar jaar '], ['до випуску', 'to graduation', 'naar diploma'],
    // ---- журнал
    ['Кожна дія записується з хешем SHA-256 попереднього запису. Якщо хтось тихо підправить старий запис, ланцюжок зламається, і перевірка це покаже.', 'Every action is logged with the SHA-256 hash of the previous entry. If someone quietly edits an old entry, the chain breaks and the check shows it.', 'Elke handeling wordt vastgelegd met de SHA-256-hash van het vorige item. Wie stil een oud item wijzigt, breekt de keten en de controle laat dat zien.'],
    ['Перевірити ланцюжок', 'Verify chain', 'Keten controleren'], ['Ціле: ', 'Intact: ', 'Intact: '], ['Зламано на записі №', 'Broken at entry #', 'Gebroken bij item #'],
    ['Вивантажити журнал (JSON)', 'Export log (JSON)', 'Logboek exporteren (JSON)'], ['Демо: «підробити» запис №1', 'Demo: “tamper with” entry #1', 'Demo: item #1 “vervalsen”'],
    ['Хто', 'Who', 'Wie'], ['Що', 'What', 'Wat'], ['Деталі', 'Details', 'Details'], ['Хеш', 'Hash', 'Hash'],
    ['зміна даних студента', 'student data change', 'wijziging studentgegevens'], ['заявку відхилено', 'request rejected', 'verzoek afgewezen'],
    ['перенесення пари', 'class moved', 'les verplaatst'], ['видалення пари', 'class deleted', 'les verwijderd'], ['нова пара', 'class added', 'les toegevoegd'], ['зміна пари', 'class changed', 'les gewijzigd'],
    ['зміна ставки', 'FTE changed', 'fte gewijzigd'], ['зміна циклу', 'rotation changed', 'blok gewijzigd'], ['оцінка', 'grade', 'cijfer'],
    ['проєкт наказу: стипендія', 'draft order: scholarship', 'conceptbesluit: beurs'], ['проєкт наказу: переведення', 'draft order: promotion', 'conceptbesluit: bevordering'], ['відомість кафедри', 'department grade sheet', 'cijferlijst vakgroep'],
    // ---- налаштування
    ['Дзвінки (години пар)', 'Bells (class times)', 'Lestijden'], ['Приклад. Постав справжні години свого закладу.', 'Example. Enter your institution’s real times.', 'Voorbeeld. Vul de echte tijden van je instelling in.'],
    ['+ пара', '+ period', '+ lesuur'], ['− пара', '− period', '− lesuur'], ['Семестр', 'Semester', 'Semester'],
    ['Початок семестру (тиждень А)', 'Semester start (week A)', 'Start semester (week A)'], ['Дата для демо', 'Demo date', 'Demodatum'], ['Тижнів у семестрі', 'Weeks in semester', 'Weken per semester'],
    ['Академ. годин у парі', 'Academic hours per class', 'Contacturen per les'], ['Навантаження', 'Workload', 'Onderwijstaak'],
    ['Норма годин на 1 ставку за рік', 'Teaching hours per 1 FTE per year', 'Onderwijsuren per 1 fte per jaar'], ['Частка семестру', 'Semester share', 'Semesteraandeel'],
    ['Стипендія', 'Scholarship', 'Beurs'], ['Частка стипендіатів (0–1)', 'Share of recipients (0–1)', 'Aandeel ontvangers (0–1)'], ['Вага успішності', 'Weight of grades', 'Gewicht cijfers'],
    ['Додаткові бали, частка максимуму', 'Extra points, share of maximum', 'Extra punten, aandeel van maximum'], ['Максимальний бал', 'Maximum score', 'Maximale score'], ['Прохідний бал', 'Pass mark', 'Voldoende'],
    ['Підвищена: частка рейтингу', 'Increased: share of ranking', 'Verhoogd: aandeel ranglijst'], ['Підвищена: мінімальний бал', 'Increased: minimum score', 'Verhoogd: minimumscore'],
    ['Перескладання позбавляє права на стипендію', 'A retake removes scholarship eligibility', 'Een herkansing ontneemt het recht op een beurs'], ['Переведення', 'Promotion', 'Bevordering'],
    ['Найбільше боргів для умовного переведення', 'Max debts for conditional promotion', 'Max. achterstanden voor voorwaardelijke bevordering'], ['Термін ліквідації боргів', 'Deadline to clear debts', 'Termijn achterstanden'],
    ['Скинути демо до початкового стану', 'Reset demo to initial state', 'Demo terugzetten'], ['Вивантажити всі дані (JSON)', 'Export all data (JSON)', 'Alle gegevens exporteren (JSON)'], ['Завантажити JSON', 'Load JSON', 'JSON laden'],
    // ---- повідомлення
    ['Потрібні нове значення й підстава', 'A new value and a basis are required', 'Nieuwe waarde en grondslag zijn verplicht'], ['Немає групи ', 'No such group ', 'Geen groep '],
    ['Заявку подано, її бачить деканат', 'Request submitted; the dean’s office can see it', 'Verzoek ingediend; het decanaat ziet het'], ['Змінено, запис у журналі', 'Changed, logged', 'Gewijzigd, vastgelegd'],
    ['Погоджено, записано в журнал', 'Approved and logged', 'Goedgekeurd en vastgelegd'], ['Збережено', 'Saved', 'Opgeslagen'], ['Обери хоча б одну групу', 'Choose at least one group', 'Kies minstens één groep'],
    ['Не перенесено: ', 'Not moved: ', 'Niet verplaatst: '], ['Перенесено: ', 'Moved: ', 'Verplaatst: '], ['Накладка: ', 'Clash: ', 'Overlapping: '], ['Не змінено: ', 'Not changed: ', 'Niet gewijzigd: '],
    [' уже має пару (', ' already has a class (', ' heeft al een les ('], [' вже має пару (', ' already has a class (', ' heeft al een les ('], [' зайнята циклом групи ', ' is taken by a rotation of group ', ' is bezet door blok van groep '], [' зайнята (', ' is taken (', ' is bezet ('],
    [' в цей час на циклі «', ' is on the rotation “', ' zit dan in blok “'], [' веде цикл у групі ', ' teaches a rotation in group ', ' geeft een blok in groep '],
    ['викладач ', 'teacher ', 'docent '], ['група ', 'group ', 'groep '], ['Початок пізніше за кінець', 'Start is after end', 'Begin ligt na einde'],
    ['Проєкт наказу №', 'Draft order #', 'Conceptbesluit #'], [' у журналі', ' in the log', ' in het logboek'], ['Скинуто', 'Reset done', 'Teruggezet'], ['Завантажено', 'Loaded', 'Geladen'],
    ['Це не файл цієї системи', 'This is not a file of this system', 'Dit is geen bestand van dit systeem'], ['Скинути всі демо-дані?', 'Reset all demo data?', 'Alle demogegevens terugzetten?'],
    ['Журнал порожній: спершу зроби будь-яку зміну', 'The log is empty: make any change first', 'Het logboek is leeg: maak eerst een wijziging'],
    ['Запис №1 змінено без перерахунку хешу — ланцюжок зламано', 'Entry #1 changed without rehashing — the chain is broken', 'Item #1 gewijzigd zonder nieuwe hash — de keten is gebroken'],
    ['На останній парі є заняття: спершу перенеси їх', 'The last period has classes: move them first', 'Het laatste lesuur heeft lessen: verplaats ze eerst'],
    ['Робоча комунікація: лише ', 'Work communication: only ', 'Werkcommunicatie: alleen '],
    [' (Telegram для робочих питань не використовується)', ' (Telegram is not used for work matters)', ' (Telegram wordt niet gebruikt voor werkzaken)'],
    ['Telegram для робочих питань не використовується', 'Telegram is not used for work matters', 'Telegram wordt niet gebruikt voor werkzaken'],
    ['Робоча комунікація', 'Work communication', 'Werkcommunicatie'], ['Офіційний месенджер', 'Official messenger', 'Officiële messenger'],
    ['Робочий чат групи', 'Group work chat', 'Werkchat van de groep'], ['Пошта закладу', 'Institution email', 'E-mail van de instelling'],
    ['зміна офіційного месенджера', 'official messenger changed', 'officiële messenger gewijzigd'], ['правило про Telegram', 'Telegram rule', 'Telegram-regel'],
    ['не використовується', 'not used', 'niet gebruikt'], ['дозволено', 'allowed', 'toegestaan'],
    ['Поточні оцінки на кожному з ', 'Current grades for each of the ', 'Lopende cijfers voor elk van de '],
    [' занять за 5-бальною шкалою. Одне заняття: «5» = ', ' classes on a 5-point scale. One class: “5” = ', ' lessen op een 5-puntsschaal. Eén les: “5” = '],
    [', «4» = ', ', “4” = ', ', “4” = '], [', «3» = ', ', “3” = ', ', “3” = '], [', «2» = 0 балів. Зараховано від ', ', “2” = 0 points. Passed from ', ', “2” = 0 punten. Voldaan vanaf '],
    [' балів (E).', ' points (E).', ' punten (E).'],
    ['Шкала ECTS і правило перерахунку змінюються в Налаштуваннях. Кожна зміна оцінки йде в журнал.', 'The ECTS scale and conversion rule are set in Settings. Every grade change goes into the log.', 'De ECTS-schaal en omrekenregel staan in Instellingen. Elke cijferwijziging gaat in het logboek.'],
    ['Поточні (з ', 'Current (of ', 'Lopend (van '], ['Підсумковий (з ', 'Final (of ', 'Eindtoets (van '], ['Разом (з 200)', 'Total (of 200)', 'Totaal (van 200)'],
    ['Сер. поточна (2–5)', 'Avg current (2–5)', 'Gem. lopend (2–5)'], ['Занять', 'Classes', 'Lessen'],
    ['Оцінювання', 'Assessment', 'Beoordeling'], ['Поточний контроль, максимум', 'Current assessment, maximum', 'Lopende toetsing, maximum'],
    ['Підсумковий контроль, максимум', 'Final assessment, maximum', 'Eindtoets, maximum'], ['«3» як частка максимуму', '“3” as share of maximum', '“3” als aandeel van maximum'],
    ['Мінімум для зарахування (E)', 'Minimum to pass (E)', 'Minimum voor voldoende (E)'], ['Від балів', 'From points', 'Vanaf punten'], ['Національна', 'National', 'Nationaal'],
    ['відмінно', 'excellent', 'uitstekend'], ['добре', 'good', 'goed'], ['задовільно', 'satisfactory', 'voldoende'], ['незадовільно', 'fail', 'onvoldoende'],
    ['поточна оцінка', 'current grade', 'lopend cijfer'], ['підсумковий контроль', 'final assessment', 'eindtoets'], [', заняття ', ', class ', ', les '], [': підсумковий', ': final', ': eindtoets'], ['журнал кафедри', 'department register', 'register vakgroep'],
    // ---- дані (назви)
    ['Педіатричний факультет (демо)', 'Faculty of Paediatrics (demo)', 'Faculteit Kindergeneeskunde (demo)'], ['Медичний факультет (демо)', 'Faculty of Medicine (demo)', 'Faculteit Geneeskunde (demo)'],
    ['Кафедра патології (демо)', 'Dept. of Pathology (demo)', 'Vakgroep Pathologie (demo)'], ['Кафедра мікробіології (демо)', 'Dept. of Microbiology (demo)', 'Vakgroep Microbiologie (demo)'],
    ['Кафедра фармакології (демо)', 'Dept. of Pharmacology (demo)', 'Vakgroep Farmacologie (demo)'], ['Кафедра педіатрії (демо)', 'Dept. of Paediatrics (demo)', 'Vakgroep Kindergeneeskunde (demo)'],
    ['Кафедра внутрішньої медицини (демо)', 'Dept. of Internal Medicine (demo)', 'Vakgroep Interne Geneeskunde (demo)'], ['Кафедра хірургії (демо)', 'Dept. of Surgery (demo)', 'Vakgroep Heelkunde (demo)'],
    ['Кафедра неврології та психіатрії (демо)', 'Dept. of Neurology & Psychiatry (demo)', 'Vakgroep Neurologie & Psychiatrie (demo)'], ['Кафедра акушерства (демо)', 'Dept. of Obstetrics (demo)', 'Vakgroep Verloskunde (demo)'],
    ['Патоморфологія', 'Pathomorphology', 'Pathologische anatomie'], ['Патофізіологія', 'Pathophysiology', 'Pathofysiologie'], ['Мікробіологія', 'Microbiology', 'Microbiologie'],
    ['Фармакологія', 'Pharmacology', 'Farmacologie'], ['Педіатрія', 'Paediatrics', 'Kindergeneeskunde'], ['Внутрішня медицина', 'Internal medicine', 'Interne geneeskunde'],
    ['Хірургія', 'Surgery', 'Heelkunde'], ['Неврологія', 'Neurology', 'Neurologie'], ['Психіатрія', 'Psychiatry', 'Psychiatrie'], ['Акушерство і гінекологія', 'Obstetrics & gynaecology', 'Verloskunde & gynaecologie'],
    ['Лекційна зала', 'Lecture hall', 'Collegezaal'], ['Клінічна база', 'Clinical site', 'Klinische locatie'], ['Ауд. ', 'Room ', 'Lokaal '], ['Каб. ', 'Office ', 'Kamer '],
    ['пари', 'classes', 'lessen'], ['цикл', 'rotation', 'blok'], ['груп', 'groups', 'groepen'], [' осіб', ' people', ' personen']
  ];
  D.sort(function (a, b) { return b[0].length - a[0].length; });
  var lang = (function () { try { return localStorage.getItem('nmu-lang') || 'uk'; } catch (e) { return 'uk'; } })();
  function tr(s) {
    if (lang === 'uk' || !s || !/[А-Яа-яІіЇїЄєҐґ]/.test(s)) return s;
    var k = lang === 'en' ? 1 : 2, t = s.trim();
    for (var i = 0; i < D.length; i++) {
      var u = D[i][0];
      if (u.length < 5) { if (t === u.trim()) return s.replace(t, D[i][k]); continue; }
      if (s.indexOf(u) >= 0) s = s.split(u).join(D[i][k]);
    }
    return s;
  }
  function translateDom(rootEl) {
    if (lang === 'uk') return;
    var w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (x) { var v = tr(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; });
    rootEl.querySelectorAll('[placeholder]').forEach(function (e) { e.placeholder = tr(e.placeholder); });
  }
  root.I18N = {
    get: function () { return lang; },
    set: function (l) { lang = l; try { localStorage.setItem('nmu-lang', l); } catch (e) {} document.documentElement.lang = l; },
    tr: tr, translateDom: translateDom, dict: D
  };
})(window);
