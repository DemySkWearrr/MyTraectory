'use strict';

// 2-й триместр, 2026/27. Даты уроков взяты из календаря журнала.
// Идентификаторы существующих уроков сохраняются: к ним привязаны работы и прогресс.
function applyGrade10WinterPlan(plan) {
  const dates = [
    '2026-11-23','2026-11-24','2026-11-26','2026-11-27','2026-11-30',
    '2026-12-01','2026-12-03','2026-12-04','2026-12-07','2026-12-08','2026-12-10','2026-12-11',
    '2026-12-14','2026-12-15','2026-12-17','2026-12-18','2026-12-21','2026-12-22','2026-12-24','2026-12-25','2026-12-28','2026-12-29',
    '2027-01-11','2027-01-12','2027-01-14','2027-01-15','2027-01-18','2027-01-19','2027-01-21','2027-01-22','2027-01-25','2027-01-26','2027-01-28','2027-01-29',
    '2027-02-01','2027-02-02','2027-02-04','2027-02-05','2027-02-08','2027-02-09','2027-02-11','2027-02-12'
  ];
  const entries = [
    ['a10_01'],['a10_02'],['a10_03'],['a10_04'],
    ['a10_05'],['a10_15'],['a10_06'],['a10_16'],
    ['a10_07'],['a10_08'],['a10_17'],['a10_18'],
    ['a10_09'],
    ['a10_winter_control', 'Проверочная по алгоритмам и циклам',
      'Проверочная уже прошла. Эта запись нужна для календаря. Сданные ответы остаются в «Промежуточном контроле».',
      'total = 0\nfor x in [2, 5, 8]:\n    if x % 2 == 0:\n        total += x\nprint(total)',
      'Для разбора после работы: запиши значения total после каждого прохода примера.',
      '2, 2, 10. Число 5 не чётное, поэтому сумма на втором шаге не меняется.'],
    ['a10_19'],['a10_10'],['a10_13'],['a10_11'],['a10_12'],['a10_20'],['a10_14'],

  ];
  const existing = new Map(plan.lessons.map(l => [l.id,l]));
  if (entries.length !== 21 || dates.length !== 42 || existing.size !== 20 ||
      entries.filter(e => e.length === 1).some(([id]) => !existing.has(id))) {
    throw new Error('Invalid 10th-grade winter plan');
  }
  let week = 0, session = 0, priorMonday = null;
  plan.lessons = entries.map(([id,title,summary,code,task,answer], i) => {
    const scheduledDate = dates[i];
    const d = new Date(scheduledDate + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - (d.getUTCDay()+6)%7);
    const monday = d.toISOString().slice(0,10);
    if (monday !== priorMonday) { week++; session = 0; priorMonday = monday; }
    const meta = {plannedDate: scheduledDate.slice(8,10)+'.'+scheduledDate.slice(5,7),
      scheduledDate, week, session: ++session, sourceSchedule: true};
    if (existing.has(id)) return {...existing.get(id),...meta};
    return {id,title,level:'Углублённый',minutes:45,...meta,
      theory:'<p>'+summary+'</p>',code,task,
      experimentBasic:'Проследи пример на коротком наборе данных.',experimentAdvanced:'Запусти пример и проверь одно граничное значение.',
      selfCheck:[{q:'Как проверить результат?',a:answer}], practiceOnly:true,
      calendarOnly:id==='a10_winter_control'};
  });
  plan.description = 'Углублённый курс: алгоритмы и циклы. Даты занятий сопоставлены с расписанием. Темы для остальных дат уточняются.';
}
