// Plans whose first day is a lesson in bites, made from the real saved replies
// in bites/*.json exactly as app.html makes them: clean, settle, derive.
const fs = require('fs'), path = require('path');
const B = require(path.resolve(__dirname, '../../../../sf-bites.js')), fx = require('./fixture');
const copy = x => JSON.parse(JSON.stringify(x));
const ABOUT = {
  photo: ['Biology: photosynthesis', 'science', 'works'], twostep: ['Algebra: two-step equations', 'math', 'method'],
  revolution: ['History: the American Revolution', 'history', 'story'], opportunity: ['Economics: opportunity cost', 'economics', 'idea'],
  mainidea: ['English: finding the main idea', 'english', 'reading'], spanish: ['Spanish: present tense verbs', 'language', 'language'],
  fractions: ['Fractions: adding with different bottoms', 'math', 'method'], loops: ['Python: for loops', 'cs', 'method'],
  comma: ['English grammar: comma splices', 'english', 'grammar'], bones: ['Anatomy: the bones', 'science', 'facts'], debit: ['Accounting: debits and credits', 'business', 'method']
};
module.exports.names = Object.keys(ABOUT);
module.exports.plan = (name, more) => {
  const a = ABOUT[name], raw = JSON.parse(fs.readFileSync(__dirname + '/bites/' + name + '.json', 'utf8'));
  const L = B.clean(raw, { rnd: () => 0.4 }), d = copy(fx.plan.days[0]);
  ['steps', 'concepts', 'keyTerms', 'misconceptions', 'content', 'workedExample', 'diagram', 'visual', 'caseStudy', 'pillars', 'data'].forEach(k => delete d[k]);
  Object.assign(d, { day: 1, title: L.title, microTopic: L.microTopic, briefing: L.briefing, bites: L.bites, myth: L.myth, recap: L.recap });
  B.derive(d, a[2]);
  return Object.assign({ id: 'bt-' + name, subject: a[0], subjectType: a[1], createdAt: Date.now(), days: [d] }, more || {});
};
