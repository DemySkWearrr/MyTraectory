/* Seasonal decoration only. No account data, grades, storage or network calls. */
(() => {
  'use strict';
  const start=Date.parse('2026-12-15T00:00:00+03:00');
  const end=Date.parse('2027-01-11T00:00:00+03:00');
  if(Date.now()<start || Date.now()>=end)return;

  const login=document.getElementById('login');
  const force=document.getElementById('forcePassword');
  const app=document.getElementById('app');
  const header=document.querySelector('body > header');
  const brand=header?.querySelector('.brand-book');
  const studentExam=document.getElementById('studentGrade10View');
  const teacherExam=document.getElementById('teacherGrade10View');
  if(!login || !app || !header || !brand || !studentExam || !teacherExam)return;

  const art={
  "background": "<svg class=\"winter2027-decor-bg\" viewBox=\"0 0 820 780\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><g transform=\"translate(655 -10) scale(1.3)\" fill=\"none\" stroke=\"var(--pine)\" stroke-linecap=\"round\"><path d=\"M0 0Q41 26 121 41\" stroke-width=\"3\"/><path d=\"M6 8.818163074019441l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M13 12.97998459167036l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M20 16.09968943799849l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M27 18.706148721743876l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M34 20.991426821443085l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M41 23.051247254758255l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M48 24.941531628991832l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M55 26.69831455354439l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M62 28.346428346442522l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M69 29.90384590650507l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M76 31.384072393492854l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M83 32.79756088491948l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M90 34.1525987298185l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M97 35.455888086465976l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M104 36.71294049786805l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/></g><g transform=\"translate(-55 747) scale(1.5)\" fill=\"none\" stroke=\"var(--pine)\" stroke-linecap=\"round\"><path d=\"M0 0Q41 26 121 41\" stroke-width=\"3\"/><path d=\"M6 8.818163074019441l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M13 12.97998459167036l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M20 16.09968943799849l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M27 18.706148721743876l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M34 20.991426821443085l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M41 23.051247254758255l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M48 24.941531628991832l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M55 26.69831455354439l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M62 28.346428346442522l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M69 29.90384590650507l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M76 31.384072393492854l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M83 32.79756088491948l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M90 34.1525987298185l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M97 35.455888086465976l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M104 36.71294049786805l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/></g><g transform=\"translate(806 740) scale(-1.45)\" fill=\"none\" stroke=\"var(--pine)\" stroke-linecap=\"round\"><path d=\"M0 0Q41 26 121 41\" stroke-width=\"3\"/><path d=\"M6 8.818163074019441l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M13 12.97998459167036l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M20 16.09968943799849l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M27 18.706148721743876l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M34 20.991426821443085l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M41 23.051247254758255l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M48 24.941531628991832l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M55 26.69831455354439l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M62 28.346428346442522l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M69 29.90384590650507l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M76 31.384072393492854l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M83 32.79756088491948l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M90 34.1525987298185l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M97 35.455888086465976l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/><path d=\"M104 36.71294049786805l-9-19m8 18l3 15m5-12l10-14\" stroke-width=\"2\"/></g><path fill=\"#e1f3fc\" transform=\"translate(718 106) scale(0.7)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(790 141) scale(0.6)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(22 92) scale(0.5)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(12 453) scale(0.55)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(807 469) scale(0.55)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(754 750) scale(0.8)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(100 746) scale(0.75)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(352 745) scale(0.48)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#e1f3fc\" transform=\"translate(534 759) scale(0.5)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/></svg>",
  "hat": "<svg class=\"winter2027-santa-hat\" viewBox=\"0 0 35 25\" aria-hidden=\"true\"><path d=\"M5 18C7 8 15 0 25 4c4 2 5 6 6 10l-6-4-4 9Z\" fill=\"#d9475a\"/><path d=\"M5 17q8-1 16 1l2 5q-11 0-19-2Z\" fill=\"#fff4e6\"/><circle cx=\"31\" cy=\"14\" r=\"3.6\" fill=\"#fff4e6\"/></svg>",
  "garland": "<svg class=\"winter2027-garland\" viewBox=\"0 0 800 43\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><path d=\"M0 5 Q136 45 275 5 Q412 45 550 5 Q682 45 800 5\" stroke=\"var(--wire)\" stroke-width=\"1.7\" fill=\"none\"/><g transform=\"translate(5 7.084687406392591) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffce87\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffce87\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(38 13.991476261146163) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffa6bc\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffa6bc\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(71 19.775886023903134) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#fff0a9\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#fff0a9\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(104 23.625513533457298) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#9ce6b8\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#9ce6b8\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(137 24.999690046324353) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ef7958\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ef7958\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(170 23.705416555017592) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffce87\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffce87\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(203 19.92446992509951) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffa6bc\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffa6bc\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(236 14.18787287461373) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#fff0a9\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#fff0a9\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(269 7.301313411416677) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#9ce6b8\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#9ce6b8\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(302 11.768011653201237) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ef7958\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ef7958\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(335 18.027236622368534) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffce87\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffce87\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(368 22.597271950183355) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffa6bc\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffa6bc\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(401 24.83626975597772) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#fff0a9\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#fff0a9\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(434 24.429769451728873) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#9ce6b8\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#9ce6b8\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(467 21.434862797140518) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ef7958\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ef7958\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(500 16.272175531656366) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffce87\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffce87\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(533 9.666791739360942) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffa6bc\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffa6bc\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(566 9.453582055842197) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#fff0a9\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#fff0a9\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(599 16.088910514576288) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#9ce6b8\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#9ce6b8\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(632 21.307281473525357) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ef7958\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ef7958\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(665 24.375790239337185) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffce87\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffce87\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(698 24.863473874775764) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ffa6bc\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ffa6bc\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(731 22.701838662530516) rotate(0)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#fff0a9\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#fff0a9\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(764 18.194479844264524) rotate(12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#9ce6b8\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#9ce6b8\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g><g transform=\"translate(797 11.974442571140266) rotate(-12)\"><rect x=\"-2.5\" y=\"-1\" width=\"5\" height=\"6\" rx=\"1\" fill=\"#576b70\"/><ellipse cy=\"9\" rx=\"10\" ry=\"12\" fill=\"#ef7958\" opacity=\".17\"/><path d=\"M-3.5 4h7L4 9Q0 17-4 9Z\" fill=\"#ef7958\"/><path d=\"M-1.6 6v3\" stroke=\"#fff\" opacity=\".8\" stroke-linecap=\"round\"/></g></svg>",
  "hero": "<svg class=\"winter2027-hero-art\" viewBox=\"0 0 410 190\" preserveAspectRatio=\"xMaxYMid slice\" aria-hidden=\"true\"><defs><radialGradient id=\"gg\"><stop stop-color=\"#995445\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#45242a\" stop-opacity=\"0\"/></radialGradient><pattern id=\"tex\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><circle cx=\"1\" cy=\"1\" r=\".7\" fill=\"#ffe2ad\" opacity=\".18\"/></pattern></defs><ellipse cx=\"324\" cy=\"91\" rx=\"200\" ry=\"130\" fill=\"url(#gg)\"/><path d=\"M200 -7Q310 64 410 12M239 -7Q278 38 411 45\" stroke=\"#dcaa73\" opacity=\".56\" fill=\"none\"/><g stroke=\"#ffca87\" fill=\"none\"><path d=\"M283 30v27m66-26v71m45-57v20\"/><circle cx=\"283\" cy=\"82\" r=\"25\" fill=\"#6e3740\"/><circle cx=\"349\" cy=\"133\" r=\"30\" fill=\"#763b3d\"/><circle cx=\"394\" cy=\"83\" r=\"18\" fill=\"#663442\"/><circle cx=\"283\" cy=\"82\" r=\"20\" stroke-dasharray=\"2 3\" opacity=\".7\"/><path d=\"M324 134q25-30 50 0q-25 30-50 0zm59-51h22m-11-10v20\" opacity=\".76\"/></g><rect x=\"235\" width=\"175\" height=\"190\" fill=\"url(#tex)\"/><path fill=\"#ffe0a6\" transform=\"translate(283 82) scale(0.85)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#ffdea6\" transform=\"translate(349 134) scale(1.25)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#ffca87\" transform=\"translate(234 117) scale(0.57)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#fce0a7\" transform=\"translate(376 43) scale(0.52)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#fce0a7\" transform=\"translate(306 50) scale(0.51)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#ffca87\" transform=\"translate(309 162) scale(0.55)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/></svg>",
  "tree": "<svg class=\"winter2027-tree-scene\" viewBox=\"0 0 204 175\" aria-hidden=\"true\"><ellipse cx=\"93\" cy=\"148\" rx=\"77\" ry=\"15\" fill=\"var(--heroedge)\" opacity=\".42\"/><path fill=\"var(--pine)\" transform=\"translate(136 132) scale(0.95)\" d=\"M0 -38l14 20h-6l12 15h-17v9h-6v-9h-17l12-15h-6z\"/><path fill=\"var(--pine)\" transform=\"translate(35 137) scale(1.06)\" d=\"M0 -38l14 20h-6l12 15h-17v9h-6v-9h-17l12-15h-6z\"/><path fill=\"#286e66\" transform=\"translate(88 136) scale(2.52)\" d=\"M0 -38l14 20h-6l12 15h-17v9h-6v-9h-17l12-15h-6z\"/><path fill=\"#ffdea2\" transform=\"translate(88 36) scale(1.1)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path d=\"M69 68q18 17 42 13M59 96q28 25 61 10M49 119q38 26 84 9\" fill=\"none\" stroke=\"#fff0b9\" stroke-width=\"2\" opacity=\".68\"/><circle cx=\"77\" cy=\"53\" r=\"2.7\" fill=\"#ffce87\"/><circle cx=\"97\" cy=\"73\" r=\"3.5\" fill=\"#ffa6bc\"/><circle cx=\"69\" cy=\"92\" r=\"2.7\" fill=\"#fff0a9\"/><circle cx=\"110\" cy=\"105\" r=\"3.5\" fill=\"#9ce6b8\"/><circle cx=\"89\" cy=\"117\" r=\"2.7\" fill=\"#ef7958\"/><circle cx=\"58\" cy=\"127\" r=\"3.5\" fill=\"#ffce87\"/><circle cx=\"126\" cy=\"125\" r=\"2.7\" fill=\"#ffa6bc\"/><circle cx=\"107\" cy=\"45\" r=\"3.5\" fill=\"#fff0a9\"/><g stroke=\"#ffda9d\" stroke-width=\"2\"><path fill=\"var(--gift)\" d=\"M33 133h25v18H33z\"/><path d=\"M46 133v18m-13-10h25\"/><path fill=\"var(--toy)\" d=\"M103 144h28v17h-28z\"/><path d=\"M117 144v17m-14-10h28\"/><path fill=\"none\" d=\"M117 144q-14-8-7-10q6-1 7 10q5-11 10-7q1 4-10 7\"/></g><path fill=\"#ffe9b7\" transform=\"translate(161 54) scale(0.7)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/><path fill=\"#ffedcc\" transform=\"translate(26 79) scale(0.46)\" d=\"M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z\"/></svg>"
};
  const css=document.createElement('style');
  css.textContent=`
body:is(.winter2027,.winter2027-login) {
  --bg:#251820;--panel:#34232b;--panel2:#432c36;--text:#fff4ea;--muted:#ead1c1;
  --accent:#ffcb86;--border:#694e57;--green:#94e7b5;
  --school-board:#432730;--school-mint:#ffcb86;--school-rule:rgba(255,215,191,.075);
  --wire:#b9926d;--pine:#6a8c72;--toy:#b83f62;--gift:#ba5365;--heroedge:#7c5155;
  background:radial-gradient(ellipse at 92% 8%,#613448 0,transparent 58%),radial-gradient(ellipse at 0% 100%,#4b293a 0,transparent 52%),#251820;
}
.winter2027-banner,.winter2027-decor-bg,.winter2027-santa-hat,.winter2027-garland{display:none}
body:is(.winter2027,.winter2027-login) > header{position:relative;padding-top:42px;background:#34232b;border-bottom-color:#694e57}
body.winter2027 #studentWelcomeCard{--muted:#ead1c1;border-color:#694e57}
body:is(.winter2027,.winter2027-login) .brand-book{color:#41241f}
body:is(.winter2027,.winter2027-login) .winter2027-garland{display:block;position:absolute;inset:0 0 auto;width:100%;height:35px;pointer-events:none}
body:is(.winter2027,.winter2027-login) .winter2027-brand-icon{position:relative;display:inline-flex;flex:none;align-items:center}
body:is(.winter2027,.winter2027-login) .winter2027-santa-hat{display:block;position:absolute;width:25px;height:20px;top:-11px;left:-9px;transform:rotate(-18deg);pointer-events:none}
body:is(.winter2027,.winter2027-login) .winter2027-decor-bg{display:block;position:fixed;inset:0;width:100%;height:100%;opacity:.58;pointer-events:none;z-index:0}
body:is(.winter2027,.winter2027-login) > main,body:is(.winter2027,.winter2027-login) > footer,body:is(.winter2027,.winter2027-login) > header{position:relative;z-index:1}
body.winter2027 .winter2027-banner {
  display:flex;flex-direction:column;justify-content:center;position:relative;isolation:isolate;overflow:hidden;
  min-height:186px;border:1px solid #7c5155;border-radius:17px;margin:0 0 16px;padding:22px 205px 22px 24px;
  background:#45242a;color:#fff4e8;
}
.winter2027-banner h2{color:#fff4e8;margin:3px 0 6px;font-size:clamp(23px,3vw,34px);line-height:1.15;letter-spacing:-.03em}
.winter2027-banner p{color:#f4dac8;margin:0;font-size:14px}
.winter2027-banner .winter2027-kicker{color:#ffcb86;font-size:11px;font-weight:800;letter-spacing:.14em}
.winter2027-hero-art,.winter2027-tree-scene{position:absolute;pointer-events:none;z-index:-1}
.winter2027-hero-art{inset:0 0 0 auto;width:min(62%,580px);height:100%;opacity:.78}
.winter2027-tree-scene{right:18px;bottom:2px;width:207px;height:177px}
.winter2027-ornament {
  position:absolute;right:26px;bottom:18px;width:44px;height:44px;padding:0;display:grid;place-items:center;
  border:1px solid #ffd1d6;border-radius:50%;font-size:23px;line-height:1;color:#fff1b7;
  box-shadow:0 4px 15px #0007,inset 0 0 0 4px #fff2;
  background:radial-gradient(circle at 30% 23%,#fff8,transparent 30%),#b83f62;
}
.winter2027-ornament::before{content:'';position:absolute;left:17px;top:-6px;background:#d9ac72;width:9px;height:6px;border-radius:2px 2px 0 0}
.winter2027-ornament:hover{filter:brightness(1.13)}
.winter2027-ornament:focus-visible,#winter2027Puzzle button:focus-visible,#winter2027Puzzle input:focus-visible{outline:2px solid #ffde9e;outline-offset:3px}
#winter2027Puzzle{width:min(410px,calc(100% - 24px));max-height:85dvh;overflow:auto;border:1px solid #7c5155;border-radius:16px;padding:19px;color:#fff4ea;background:#34232b}
#winter2027Puzzle:not([open]){display:none}
#winter2027Puzzle::backdrop{background:#1d1018cc}
#winter2027Puzzle h2{margin:0}
#winter2027Puzzle code{color:#ffcb86;letter-spacing:.09em;font-size:20px}
#winter2027Puzzle label{margin:8px 0 4px}
#winter2027Puzzle .winter2027-actions{margin-top:12px}
#winter2027Puzzle .winter2027-success{color:#94e7b5}
/* Keep all form controls in the original DOM, with the same keyboard order. */
.winter2027-login-art{display:none}
body.winter2027-login:has(#login:not(.hidden)) > main{padding-top:clamp(16px,4vh,42px)}
body.winter2027-login .school-sketches{opacity:.12;pointer-events:none}
body.winter2027-login #login {
  max-width:490px;margin:0 auto;border-radius:20px;padding:clamp(16px,4vw,25px);
  border-color:#93626c;background:#34232b;box-shadow:0 12px 42px #1c101966;
}
body.winter2027-login #login > h1{font-size:clamp(24px,4vw,33px);margin:9px 0 5px}
body.winter2027-login #login > h1 + p{margin:0 0 13px}
body.winter2027-login #login input{background:#281b23;border-color:#946a76}
body.winter2027-login #login input::placeholder{color:#c6a9ad}
body.winter2027-login #login input:focus-visible,
body.winter2027-login #login button:focus-visible{outline:2px solid #ffde9e;outline-offset:3px}
body.winter2027-login #loginButton{min-width:110px}
body.winter2027-login #loginError:empty{margin:0}
body.winter2027-login .winter2027-login-art{
  display:flex;flex-direction:column;justify-content:center;isolation:isolate;position:relative;overflow:hidden;
  min-height:122px;margin:0 0 15px;padding:14px min(35vw,138px) 14px 14px;border:1px solid #94626c;border-radius:13px;
  background:linear-gradient(112deg,#58303e,#432731 70%);color:#fff3e6;
}
.winter2027-login-art .winter2027-tree-scene{right:-2px;bottom:-6px;width:144px;height:124px}
.winter2027-login-art .winter2027-hero-art{opacity:.46}
.winter2027-login-art .winter2027-login-kicker{color:#ffcb86;font-size:10px;font-weight:800;letter-spacing:.13em}
.winter2027-login-art .winter2027-login-greeting{margin:4px 0 0;font-size:clamp(18px,4vw,25px);line-height:1.16;font-weight:800;color:#fff4ea}
@media(max-width:390px){
  body.winter2027-login .winter2027-login-art{min-height:98px;padding-right:98px}
  .winter2027-login-art .winter2027-tree-scene{right:-6px;width:116px;height:100px}
}
@media(max-width:700px){
 body:is(.winter2027,.winter2027-login) > header{padding-top:32px}
 body:is(.winter2027,.winter2027-login) .winter2027-garland{height:24px}
 body.winter2027 .winter2027-banner{min-height:145px;padding:15px min(36vw,135px) 16px 15px}
 .winter2027-banner p{font-size:12px;line-height:1.45}
 .winter2027-tree-scene{right:0;width:135px;height:120px;opacity:.82}
 .winter2027-ornament{right:10px;bottom:12px}
}
`;
  document.head.append(css);

  header.insertAdjacentHTML('afterbegin',art.garland);
  const icon=document.createElement('span');
  icon.className='winter2027-brand-icon';
  brand.before(icon);icon.append(brand);icon.insertAdjacentHTML('beforeend',art.hat);
  document.body.insertAdjacentHTML('afterbegin',art.background);
  const loginHero=art.hero.replaceAll('id="gg"','id="winterLoginGlow"').replaceAll('#gg','#winterLoginGlow')
    .replaceAll('id="tex"','id="winterLoginDots"').replaceAll('#tex','#winterLoginDots');
  login.insertAdjacentHTML('afterbegin',`
    <div class="winter2027-login-art">
      ${loginHero}${art.tree}
      <span class="winter2027-login-kicker">ТЁПЛЫЙ ДЕКАБРЬ</span>
      <p class="winter2027-login-greeting"></p>
    </div>
  `);
  const greeting=login.querySelector('.winter2027-login-greeting');
  if(force){
    const artCopy=login.querySelector('.winter2027-login-art').innerHTML
      .replaceAll('winterLoginGlow','winterPasswordGlow').replaceAll('winterLoginDots','winterPasswordDots');
    force.insertAdjacentHTML('afterbegin','<div class="winter2027-login-art">'+artCopy+'</div>');
    force.querySelector('.winter2027-login-greeting').textContent='Личный пароль';
  }
  app.insertAdjacentHTML('afterbegin',`
    <section class="winter2027-banner" aria-labelledby="winter2027Title">
      ${art.hero}${art.tree}
      <p class="winter2027-kicker">ЗИМА · 2026 / 2027</p>
      <h2 id="winter2027Title"></h2>
      <p>Пусть в новом году будет больше открытий!</p>
      <button type="button" class="winter2027-ornament" aria-label="Рассмотреть ёлочную игрушку" title="Рассмотреть игрушку">✦</button>
    </section>
  `);
  const heading=document.getElementById('winter2027Title');
  const opener=app.querySelector('.winter2027-ornament');
  const puzzle=document.createElement('dialog');puzzle.id='winter2027Puzzle';
  puzzle.setAttribute('aria-labelledby','winter2027PuzzleTitle');
  puzzle.innerHTML=`
    <div class="row between"><h2 id="winter2027PuzzleTitle">Секретная игрушка</h2><button class="secondary" type="button">Закрыть</button></div>
    <p>Кто-то спрятал год в двоичном коде: <code>11111101011</code></p>
    <form>
      <label for="winter2027Answer">Какой это год?</label>
      <input id="winter2027Answer" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="Четыре цифры" autocomplete="off" required>
      <div class="row winter2027-actions"><button type="submit">Проверить</button></div>
      <p id="winter2027Result" role="status"></p>
    </form>
  `;
  document.body.append(puzzle);
  const answer=puzzle.querySelector('input'),result=document.getElementById('winter2027Result');
  opener.onclick=()=>{
    if(!document.body.classList.contains('winter2027')||puzzle.open)return;
    answer.value=''; result.textContent='';result.classList.remove('winter2027-success');puzzle.showModal();
  };
  puzzle.querySelector('button').onclick=()=>puzzle.close();
  puzzle.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const correct=answer.value===String(parseInt('11111101011',2));
    result.classList.toggle('winter2027-success',correct);
    result.textContent=correct?'🎉 2027 расшифрован. С Новым годом, кодолом!':'Не тот год. Начни с 1024 и сложи разряды, в которых стоит 1.';
  };
  function sync(){
    const now=Date.now();
    const inSeason=now>=start && now<end;
    const inApp=!app.classList.contains('hidden');
    const onLogin=inSeason && !inApp && (!login.classList.contains('hidden') || !force?.classList.contains('hidden'));
    const active=inSeason && inApp && studentExam.classList.contains('hidden') &&
      teacherExam.classList.contains('hidden');
    document.body.classList.toggle('winter2027-login',onLogin);
    document.body.classList.toggle('winter2027',active);
    if(!active && puzzle.open)puzzle.close();
    const message=now<Date.parse('2027-01-01T00:00:00+03:00')?'С наступающим!':'С Новым годом!';
    if(active)heading.textContent=message;
    if(onLogin)greeting.textContent=message;
  }
  const watch=new MutationObserver(sync);
  for(const node of [login,force,app,studentExam,teacherExam])watch.observe(node,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  setInterval(sync,60000);
  sync();
})();
