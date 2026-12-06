// Subject detection (app.html detectSubject): every topic must win on its own
// terms, and 39 realistic note snippets must get the right label. Pure
// JavaScript - runs under Node or macOS's JavaScriptCore, no page needed:
//   /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc check_detect.js
// It reads the TOPICS list and termIn() straight out of app.html, so it tests
// the code that ships. Prints "DETECT OK" when everything holds.
var read = (typeof readFile === 'function') ? readFile : function (f) { return require('fs').readFileSync(f, 'utf8'); };
var say = (typeof print === 'function') ? print : console.log;
var path = (typeof __dirname !== 'undefined' ? __dirname + '/../../../../' : '') + 'app.html';
var src = read(path);
var a = src.indexOf('var TOPICS = [') + 'var TOPICS = '.length, b = src.indexOf('\n    ];', a) + 6;
var ti = src.indexOf('function termIn'), te = src.indexOf('function detectSubject');
var TOPICS = eval('(' + src.slice(a, b).replace(/;\s*$/, '') + ')');
eval(src.slice(ti, te));
function score(text) {
  var best = '', bs = 0, i, j, h, sc;
  for (i = 0; i < TOPICS.length; i++) {
    h = 0;
    for (j = 0; j < TOPICS[i][2].length; j++) if (termIn(text, TOPICS[i][2][j])) h++;
    if (h) { sc = h * TOPICS[i][1]; if (sc > bs) { bs = sc; best = TOPICS[i][0]; } }
  }
  return [best, bs];
}
var fails = 0;
function ok(c, m) { if (!c) { fails++; say('FAIL ' + m); } }
// 1. Enough topics, no repeated label.
var seen = {};
TOPICS.forEach(function (t) { ok(!seen[t[0]], 'repeated label ' + t[0]); seen[t[0]] = 1; });
ok(TOPICS.length >= 200, 'at least 200 named topics (' + TOPICS.length + ')');
// 2. Each topic wins on its own first five terms (a topic another one beats
//    on its own words can never be reached).
TOPICS.forEach(function (t) {
  var r = score(t[2].slice(0, 5).join(' and ').toLowerCase());
  ok(r[0] === t[0], t[0] + ' loses to ' + r[0] + ' on its own terms');
});
// 3. Short words must stand alone ('tip' is not in "multiple").
ok(!termIn('a multiple choice test', 'tip'), "'tip' must not match inside multiple");
ok(!termIn('the kingdom of hawaii', 'dom'), "'dom' must not match inside kingdom");
ok(termIn('the dom tree', 'dom'), "'dom' matches as a word");
ok(termIn('integrals and derivatives', 'derivative'), 'a long term still takes a suffix');
// 4. Realistic notes.
var cases = [["Chapter 5: Solving two-step equations. To solve for x, isolate the variable using inverse operations. 3x + 4 = 19", "Linear Equations"], ["The quadratic formula gives the roots of a parabola. Check the discriminant first.", "Quadratics"], ["Photosynthesis happens in the chloroplast. Chlorophyll absorbs light; the Calvin cycle makes glucose.", "Photosynthesis & Respiration"], ["The Cold War began after WWII. The Iron Curtain, NATO, the Berlin Wall and the Cuban Missile Crisis.", "Cold War"], ["The Roman Republic became an empire under Augustus. Julius Caesar, the Senate and the legions.", "Ancient Rome"], ["Shakespeare's Macbeth: soliloquy, iambic pentameter and the three witches.", "Shakespeare"], ["A balance sheet lists assets, liabilities and equity. Debit and credit entries go in the ledger.", "Accounting"], ["Intro to Python: def functions, print statements, elif, and list comprehension.", "Python"], ["Scales and chords. The key signature and time signature tell you the rhythm and tempo on the staff.", "Music Theory"], ["Impressionism, Cubism and Surrealism. Monet, Picasso and the modern art movement.", "Art History"], ["Protein, carbohydrates, fat and vitamins. Calories and a balanced diet from the food groups.", "Nutrition"], ["First aid: CPR, AED use, choking, bleeding and the recovery position.", "First Aid & CPR"], ["The plaintiff and defendant appeared in court. The jury heard evidence; the judge cited precedent.", "Law & the Courts"], ["Utilitarian ethics versus Kant's categorical imperative. The trolley problem is a moral dilemma.", "Ethics & Morality"], ["Road signs and right of way: yield, speed limit, and parking rules for the driver permit test.", "Driver's Education"], ["Knife skills and recipe prep: mise en place, simmer the sauce, season the ingredients in the kitchen.", "Cooking & Culinary Skills"], ["Hiragana and katakana, then kanji. The particle wa and the verb desu.", "Japanese"], ["German verbs: der die das and the nominativ, akkusativ and dativ cases. Guten Tag!", "German"], ["The Industrial Revolution: the steam engine, textile mills, child labor and the factory system.", "Industrial Revolution"], ["The Civil Rights Movement: Rosa Parks, Martin Luther King, segregation and the Voting Rights Act.", "Civil Rights Movement"], ["Meiosis and mitosis: prophase, metaphase, anaphase and telophase.", "Cell Division"], ["Supply and demand. Opportunity cost, scarcity and market equilibrium.", "Economics"], ["Newton's laws: force, acceleration, friction and momentum.", "Physics \u2014 Motion & Forces"], ["Igneous, sedimentary and metamorphic rocks form the rock cycle. Weathering and erosion.", "Rocks & Minerals"], ["Fractions: numerator, denominator, common denominator, improper fraction and mixed number.", "Fractions & Arithmetic"], ["SAT prep: digital SAT math and reading strategy from the College Board.", "SAT / ACT Test Prep"], ["Marketing mix: the four Ps. Target market, brand positioning and market research.", "Marketing"], ["Buddhism, Hinduism, Islam, Christianity and Judaism: sacred texts, the Torah, Quran and Bible.", "World Religions"], ["Sleep, stress and mindfulness for mental health and coping skills.", "Mental Health & Wellness"], ["Dosage, medication, side effects and the route of administration in pharmacology.", "Pharmacology"], ["The French Revolution: the Bastille, Robespierre, Louis XVI and the Reign of Terror.", "French Revolution"], ["Machine learning: a neural network is trained on training data; watch for overfitting.", "AI & Machine Learning"], ["Mean median mode, bar graph, box plot and a scatter plot of the data set.", "Data & Graphs"], ["Aperture, shutter speed, ISO and the rule of thirds in photography.", "Photography"], ["Hawaiian kingdom: Kamehameha, Queen Liliuokalani and the annexation of Hawaii.", "Hawaiian History"], ["Latitude, longitude, the equator and the prime meridian on a map with a compass rose.", "Map Skills"], ["Sociology looks at social class, deviance, socialization and institutions.", "Sociology"], ["Business plan for a startup: the entrepreneur pitches to venture capital.", "Entrepreneurship"], ["Welding, plumbing and wiring: apprentice electricians read blueprints.", "Electrical & Trades"]];
cases.forEach(function (c) {
  var r = score(c[0].toLowerCase());
  ok(r[0] === c[1] && r[1] >= 8, 'want ' + c[1] + ', got ' + r[0] + ' (' + r[1] + ') for: ' + c[0].slice(0, 60));
});
say(fails ? fails + ' FAILED' : 'DETECT OK');
