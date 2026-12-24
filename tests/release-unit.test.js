import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { parseSkills, rankIssues, isBeginnerLabel, isExcludedLabel, summarizeMatches } from '../ranking.js';
import { addSkills, toggleSkill } from '../skills.js';
import { parseRepoUrls, requestGitHub, fetchRepoIssues } from '../github.js';
import { discoveryQueries, discoverIssues } from '../discovery.js';
import { searchRepos } from '../search.js';
import { relativeActivity, isInactive, issueActivity } from '../activity.js';
import { displayIssueTags, resultPage, groupIssues, resultsHeading } from '../display.js';
import { changeSaved, loadSaved, persistSaved } from '../saved.js';
import { readSearchUrl, searchUrl } from '../search-url.js';
import { loadPreferences } from '../preferences.js';

const base = { title: '', body: '', state: 'open', labels: [], html_url: 'https://github.com/a/b/issues/1' };
const score = (skill, fields) => rankIssues([{ ...base, ...fields }], [skill])[0]?.skillMatchCount ?? 0;
const unit = (n, fn) => test('T' + String(n).padStart(3, '0'), fn);
const parses = [
  ['Python',['python']],[' Python , CSS ',['python','css']],['Python,python,PYTHON',['python']],
  [',,Python,,',['python']],['',[]],[' , , ',[]],['js',['javascript']],['ts',['typescript']],
  ['py',['python']],['cpp',['c++']],['c sharp',['c#']],['node',['node.js']],['nodejs',['node.js']],
  ['k8s',['kubernetes']],['golang',['go']],['JS',['javascript']],['js, JavaScript',['javascript']],
  ['Svelte',['svelte']],['Machine learning',['machine learning']],['日本語',['日本語']]
];
parses.forEach(([input, expected], i) => unit(i+1, () => assert.deepEqual(parseSkills(input), expected)));
unit(21, () => assert.equal(addSkills('Python, CSS','Python'),'Python, CSS'));
unit(22, () => assert.equal(addSkills('Python','py'),'Python'));
unit(23, () => assert.equal(addSkills('','HTML, CSS'),'HTML, CSS'));
unit(24, () => assert.equal(toggleSkill('Python, CSS','CSS'),'Python'));
unit(25, () => assert.equal(toggleSkill('py, CSS','Python'),'CSS'));
const matches = [
  [26,'java',{title:'Fix JavaScript parser'},0],[27,'java',{title:'Fix Java parser'},1],
  [28,'javascript',{title:'Fix Java parser'},0],[29,'c',{title:'Write a C parser'},1],
  [30,'c',{title:'Fix C++ build'},0],[31,'c',{title:'Port C# client'},0],
  [32,'c',{title:'Fix Objective-C bridge'},0],[33,'c++',{title:'Fix C++ build'},1],
  [34,'c++',{title:'Write a C parser'},0],[35,'c#',{title:'Port C# client'},1],
  [36,'r',{title:'render error'},0],[37,'r',{title:'Add R examples'},1],
  [38,'go',{title:'Links go to the wrong page'},0],[39,'go',{body:'go to settings'},0],
  [40,'go',{labels:['go']},1],[41,'go',{language:'Go'},1],
  [42,'css',{title:'CSS'},1],[43,'css',{title:'css,'},1],[44,'css',{title:'cssnano'},0],
  [45,'node.js',{title:'Node.js 22 support'},1],[46,'node.js',{title:'nodeXjs'},0],
  [47,'a+b(', {title:'a+b('},1],[48,'python',{body:null},0],[49,'python',{title:undefined},0]
];
matches.forEach(([n, skill, fields, expected]) => unit(n, () => assert.equal(score(skill, fields),expected)));
unit(50, () => {
  const start = performance.now();
  assert.equal(score('python',{body:'x'.repeat(60000)}),0);
  assert.ok(performance.now()-start < 100);
});
const labels = ['good first issue','good-first-issue','Good First Issue','good first issue 🎉',
  'first-timers-only','good first bug','starter','beginner','beginner-friendly','difficulty: easy',
  'level: beginner','easy','not easy','non: beginner','bug',''];
labels.forEach((label, i) => unit(i+51, () => assert.equal(isBeginnerLabel(label),i<12)));
['wontfix',"won't fix",'duplicate','invalid','work in progress','work-in-progress','status: duplicate','bug']
  .forEach((label,i) => unit(i+67, () => assert.equal(isExcludedLabel(label),i<7)));
unit(75, () => {
  const results = rankIssues([{...base,labels:['starter']},{...base,labels:[{name:'starter'}]}],[]);
  assert.ok(results.every(x=>x.beginner));
});
const ranked = (fields, skills=['python']) => rankIssues(fields.map((f,i)=>({...base,html_url:base.html_url+i,...f})),skills);
unit(76, () => assert.equal(ranked([{title:'Python'},{labels:['starter']}])[0].beginner,true));
unit(77, () => assert.equal(ranked([{title:'Python',labels:['starter']},{title:'Python CSS',labels:['starter']}],['python','css'])[0].skillMatchCount,2));
unit(78, () => assert.ok(ranked([{title:'Python'},{body:'Python'}])[0].skillScore>2));
unit(79, () => {const r=ranked([{title:'Python'},{labels:['Python']}]); assert.equal(r[0].skillScore,r[1].skillScore);});
unit(80, () => {const r=ranked([{body:'Python'},{language:'Python'}]); assert.ok(r[0].skillScore>r[1].skillScore);});
unit(81, () => assert.equal(ranked([{title:'Python',body:'Python'}])[0].skillScore,3));
unit(82, () => assert.equal(ranked([{}, {labels:['help wanted']}])[0].help,true));
unit(83, () => assert.equal(ranked([{updated_at:'2020-01-01'},{updated_at:'2025-01-01'}])[0].updated_at,'2025-01-01'));
unit(84, () => assert.deepEqual(ranked([{html_url:'b'},{html_url:'a'}]).map(x=>x.html_url),['a','b']));
[{state:'closed'},{assignee:{}},{assignees:[{}]},{pull_request:{}}].forEach((f,i)=>unit(85+i,()=>assert.equal(ranked([f]).length,0)));
unit(89,()=>assert.equal(ranked([{assignees:undefined}]).length,1));
unit(90,()=>assert.deepEqual(rankIssues([],[]),[]));
unit(91,()=>assert.equal(rankIssues([base],[]).length,1));
unit(92,()=>assert.equal(ranked([{updated_at:'bad'},{}]).length,2));
unit(93,()=>{const input=[{...base,title:'a'},{...base,title:'b'}];const copy=structuredClone(input);rankIssues(input,[]);assert.deepEqual(input,copy);});
unit(94,()=>assert.deepEqual(summarizeMatches([{skillMatchCount:0},{skillMatchCount:2}]),{total:2,matched:1}));
unit(95,()=>assert.equal(ranked([{title:'Python CSS'}],['python','css'])[0].skillMatchCount,2));
const urls = ['https://github.com/a/b','http://github.com/a/b','github.com/a/b','www.github.com/a/b',
  'https://github.com/a/b/','https://github.com/a/b.git','https://github.com/a/b/issues',
  'https://github.com/a/b/issues/12','https://github.com/a/b/issues?q=is:open'];
urls.forEach((url,i)=>unit(96+i,()=>assert.deepEqual(parseRepoUrls(url),['a/b'])));
unit(105,()=>assert.equal(parseRepoUrls('github.com/A/B\ngithub.com/a/b').length,1));
unit(106,()=>assert.deepEqual(parseRepoUrls('github.com/a/b\n\ngithub.com/c/d'),['a/b','c/d']));
unit(107,()=>assert.deepEqual(parseRepoUrls('github.com/a/b\r\ngithub.com/c/d'),['a/b','c/d']));
unit(108,()=>assert.throws(()=>parseRepoUrls('https://gitlab.com/a/b'),/GitHub/));
unit(109,()=>assert.throws(()=>parseRepoUrls('https://github.com/a'),/GitHub/));
unit(110,()=>assert.throws(()=>parseRepoUrls('https://github.com/a/b/pull/3'),/GitHub/));
unit(115,()=>assert.throws(()=>parseRepoUrls('not a url'),/GitHub/));
const response = (status, headers={}, data={}) => ({ok:status===200,status,headers:{get:k=>headers[k]??null},json:async()=>data});
unit(117,async()=>{await requestGitHub('mock',async(_,opts)=>{assert.equal(opts.headers.Accept,'application/vnd.github+json');return response(200);});});
unit(118,async()=>{let pages=0;await fetchRepoIssues('a/b',async url=>url.includes('/issues?') ? (pages++,response(200,pages===1?{link:'<next>; rel="next"'}:{},[])) : response(200,{},{}));assert.equal(pages,2);});
unit(119,async()=>{let pages=0;await fetchRepoIssues('a/b',async url=>url.includes('/issues?') ? (pages++,response(200,{link:'<next>; rel="next"'},[])) : response(200,{},{}));assert.equal(pages,3);});
unit(120,async()=>{const r=await fetchRepoIssues('a/b',async url=>url.includes('/issues?')?response(200,{},[base]):response(200,{},{language:'CSS'}));assert.equal(r[0].language,'CSS');});
unit(121,async()=>{const r=await fetchRepoIssues('a/b',async url=>url.includes('/issues?')?response(200,{},[{...base,pull_request:{}}]):response(200));assert.equal(r.length,0);});
for (const [n,status,headers,kind] of [[122,404,{},'not-found'],[123,429,{},'rate-limit'],[124,403,{'x-ratelimit-remaining':'0'},'rate-limit'],[125,403,{'retry-after':'10'},'rate-limit'],[126,403,{},'http'],[129,500,{},'http'],[130,410,{},'http']]) {
  unit(n,async()=>assert.rejects(requestGitHub('mock',async()=>response(status,headers)),e=>e.kind===kind && (status<500 || e.message.includes(String(status)))));
}
unit(127,async()=>assert.rejects(requestGitHub('mock',async()=>response(429,{'x-ratelimit-reset':'1800000000'})),e=>e.resetAt===1800000000000));
unit(128,async()=>{const before=Date.now();await assert.rejects(requestGitHub('mock',async()=>response(429,{'retry-after':'10'})),e=>e.resetAt>=before+10000);});
unit(131,async()=>assert.rejects(requestGitHub('mock',async()=>{throw Error('offline');}),/Could not reach GitHub/));
unit(132,async()=>assert.rejects(requestGitHub('mock',async()=>({ok:true,json:async()=>{throw Error('parse');}})),/unreadable response/));
unit(133,async()=>assert.rejects(requestGitHub('mock',()=>new Promise(()=>{}),10),e=>e.kind==='timeout'));
for (const n of [134,135]) unit(n,async()=>{const r=await searchRepos(['a/b','c/d'],async repo=>{if(repo==='c/d')throw Error('missing');return [base];});assert.equal(r.issues.length,1);assert.equal(r.failures[0].repo,'c/d');assert.equal(r.failures[0].reason,'missing');});
for (const [n,skill,term] of [[136,'Python','language:"Python"'],[137,'C++','language:"C++"'],[138,'C#','language:"C#"'],[139,'React','"react"']])
  unit(n,()=>assert.ok(discoveryQueries([skill])[0].query.includes(term)));
for (const [n,term] of [[140,'is:issue is:open no:assignee'],[141,'archived:false'],[142,'label:"good first issue"']])
  unit(n,()=>assert.ok(discoveryQueries(['Python'])[0].query.includes(term)));
unit(143,()=>assert.equal(discoveryQueries(['js','JavaScript']).length,1));
for (const n of [144,145]) unit(n,async()=>{let calls=0;const r=await discoverIssues(['Python','Java','Go','CSS',...(n===145?['React','Ruby']:[])],async()=>{calls++;return response(200,{},{items:[]});});assert.equal(calls,4);assert.equal(r.skipped,n===145?2:0);});
unit(147,()=>assert.equal(discoveryQueries(['!!!']).length,0));
const mockSearch = async () => response(200,{},{items:[{...base,repository_url:'https://api.github.com/repos/a/b'}]});
unit(148,async()=>assert.equal((await discoverIssues(['Python','React'],mockSearch)).issues.length,1));
for (const [n,skills] of [[149,['JavaScript','React']],[150,['React','JavaScript']]])
  unit(n,async()=>assert.equal((await discoverIssues(skills,mockSearch)).issues[0].language,'JavaScript'));
unit(151,async()=>assert.equal((await discoverIssues(['Python'],mockSearch)).issues[0].repository,'a/b'));
unit(152,async()=>assert.equal((await discoverIssues(['Python'],async()=>response(200,{},{items:[base]}))).issues[0].repository,''));
unit(153,async()=>assert.deepEqual(await discoverIssues(['Python'],async()=>response(200,{},{items:[]})),{issues:[],failures:[],skipped:0}));
unit(154,async()=>{const r=await discoverIssues(['Python','React'],async url=>url.includes('Python')?response(429):mockSearch());assert.equal(r.issues.length,1);assert.equal(r.failures.length,1);});
unit(155,async()=>{const r=await discoverIssues(['Python'],async()=>{throw Error('offline');});assert.equal(r.issues.length,0);assert.equal(r.failures.length,1);});
