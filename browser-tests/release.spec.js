import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
const issues = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)));
const api = 'https://api.github.com/**';
const response = (route, data, status = 200, headers = {}) => route.fulfill({ status, json: data, headers });
async function mockGitHub(page) {
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.route('https://fonts.gstatic.com/**', route => route.abort());
  await page.route(api, async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/search/issues') {
      const q = url.searchParams.get('q') || '';
      const language = /language:"([^"]+)"/.exec(q)?.[1];
      return response(route, { items: language ? issues.filter(i => i.language === language) : issues });
    }
    if (url.pathname.includes('/missing')) return response(route, {}, 404);
    if (url.pathname.endsWith('/issues')) return response(route, issues);
    return response(route, { language: 'Python' });
  });
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => console.error('Page error:', error.message));
  page.on('requestfailed', request => {
    if (request.url().startsWith('http://127.0.0.1')) console.error('Local request failed:', request.url(), request.failure());
  });
  await mockGitHub(page); await page.goto('/');
  await expect(page.locator('#popular-skills button').first()).toBeVisible();
});
const pick = async (page, name) => page.locator('#popular-skills').getByRole('button', { name, exact: true }).click();
const search = async page => {
  await page.getByRole('button', { name: 'Find issues' }).click();
  await expect(page.locator('#results-title')).toHaveText(/\d+ issues? for/);
};
const example = async page => {
  await page.getByRole('button', { name: 'Try an example' }).click();
  await expect(page.locator('#results-title')).toHaveText(/\d+ issues? for/);
};

test('T156 T157 T158 T159 T160 T161 T162 T163 T164 T165 skill selection', async ({ page }) => {
  await expect(page.locator('#hero-title')).toContainText('a few skills');
  await expect(page.locator('#popular-skills button:visible')).toHaveCount(10);
  await pick(page,'Python');
  await expect(page.getByRole('button',{name:'Remove Python'})).toBeVisible();
  await expect(page.locator('#popular-skills').getByRole('button',{name:'Python'})).toHaveCount(0);
  await page.getByRole('button',{name:'Remove Python'}).click();
  await expect(page.locator('#popular-skills').getByRole('button',{name:'Python'})).toBeVisible();
  await page.locator('#more-skills summary').click();
  await expect(page.locator('#more-skills')).toHaveAttribute('open','');
  await expect(page.locator('#skill-chips fieldset')).toHaveCount(5);
  const ts=page.locator('#skill-chips').getByRole('button',{name:'TypeScript'});
  await ts.click(); await expect(ts).toHaveAttribute('aria-pressed','true');
  await page.locator('#more-skills summary').click();
  await expect(page.locator('#more-skills')).not.toHaveAttribute('open','');
});

test('T166 T167 T168 T169 T170 T171 T172 T173 custom skill entry', async ({ page }) => {
  const input=page.locator('#new-skill');
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#skill-error')).toBeVisible();
  await page.getByRole('button',{name:'Add',exact:true}).click();
  await expect(page.locator('.selected-skill')).toHaveCount(0);
  await input.fill('Markdown'); await page.getByRole('button',{name:'Add',exact:true}).click();
  await expect(input).toHaveValue(''); await expect(page.locator('#skill-error')).toBeHidden();
  await input.fill('HTML, CSS'); await input.press('Enter');
  await expect(page.locator('.selected-skill')).toHaveCount(3);
  await expect(page).not.toHaveURL(/skills=/);
  await input.fill('Markdown'); await input.press('Enter');
  await expect(page.locator('.selected-skill')).toHaveCount(3);
  await input.fill('Python'); await search(page);
  await expect(page.locator('#results-title')).toContainText('Python');
  await expect(input).toHaveValue('');
});

test('T174 T239 T295 T296 T297 narrow layout and zoom', async ({ page }) => {
  await page.setViewportSize({width:320,height:800});
  await page.locator('#new-skill').fill('a'.repeat(80)); await page.locator('#new-skill').press('Enter');
  for (const width of [320,390,768,1280]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({width:390,height:844});
  const heights=await page.locator('button:visible').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
  expect(heights.every(h=>h>=44)).toBeTruthy();
  await page.evaluate(()=>{document.documentElement.style.zoom='2';});
  await expect(page.locator('#hero-title')).toBeVisible();
  const dimensions=await page.evaluate(()=>({width:document.documentElement.scrollWidth,
    overflow:[...document.querySelectorAll('body *')].map(el=>({tag:el.tagName,cls:el.className,right:el.getBoundingClientRect().right}))
      .filter(x=>x.right>innerWidth+1).slice(0,12)}));
  expect(dimensions.width).toBeLessThanOrEqual(390);
});

test('T176 T177 T178 T181 T182 T191 loading and completion', async ({ page }) => {
  let release; const gate=new Promise(resolve=>{release=resolve;}); let calls=0;
  await page.route(api,async route=>{calls++;await gate;return response(route,{items:issues.slice(0,1)});});
  await pick(page,'Python'); await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#status')).toContainText('Searching');
  await expect(page.getByRole('button',{name:'Find issues'})).toBeDisabled();
  await expect(page.getByRole('button',{name:'Try an example'})).toBeDisabled();
  release();
  await expect(page.locator('#results-title')).toBeFocused();
  await expect(page.getByRole('button',{name:'Find issues'})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Try an example'})).toBeEnabled();
  expect(calls).toBe(1);
});

test('T179 T187 T188 T189 network and rate limit states', async ({ page }) => {
  await pick(page,'Python');
  await page.route(api,route=>route.abort());
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#results-title')).toHaveText('Search unavailable');
  await expect(page.getByRole('button',{name:'Find issues'})).toBeEnabled();
  await page.unroute(api);
  await page.route(api,route=>response(route,{},429,{'x-ratelimit-reset':'1900000000','access-control-expose-headers':'x-ratelimit-reset'}));
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#failures')).toContainText('Limit resets at');
  await expect(page.locator('#results-title')).toHaveText('Search unavailable');
  await expect(page.getByRole('button',{name:'Try an example'})).toBeEnabled();
});

test('T186 T190 T195 empty and limited searches', async ({ page }) => {
  await page.route(api,route=>response(route,{items:[]}));
  await pick(page,'Python'); await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#status')).toContainText('Try another skill');
  await page.locator('#repo-options summary').click();
  await page.locator('#repos').fill('github.com/example/demo');
  await page.unroute(api);
  await page.route(api,route=>response(route,{},429));
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#rate-hint')).toBeVisible();
  await page.locator('#repos').fill('');
  await page.locator('#new-skill').fill('JavaScript, Java, CSS, React');
  await page.getByRole('button',{name:'Add',exact:true}).click();
  await page.unroute(api); await mockGitHub(page);
  await search(page); await expect(page.locator('#status')).toContainText('first four skills');
});

test('T192 T193 T194 latest search wins', async ({ page }) => {
  let release; const gate=new Promise(resolve=>{release=resolve;}); let started=false;
  await page.route(api,async route=>{
    const q=new URL(route.request().url()).searchParams.get('q') || '';
    if(q.includes('Python')) {started=true;await gate;return response(route,{items:[issues[0]]});}
    return response(route,{items:[issues[13]]});
  });
  await pick(page,'Python'); await page.getByRole('button',{name:'Find issues'}).click();
  await expect.poll(()=>started).toBeTruthy();
  await page.getByRole('button',{name:'Remove Python'}).click();
  await pick(page,'JavaScript');
  await expect(page.locator('#results-title')).toContainText('Searching');
  await page.evaluate(()=>document.querySelector('#finder').requestSubmit());
  await expect(page.locator('#results-title')).toHaveText('1 issue for JavaScript');
  release();
  await expect(page.locator('.issue h4')).toContainText('JavaScript');
  await expect(page).toHaveURL(/skills=JavaScript/);
  await page.getByRole('button',{name:'Remove JavaScript'}).click(); await pick(page,'Python');
  await expect(page.locator('#results-title')).toHaveText('1 issue for JavaScript');
});

test('T196 T197 T198 T199 T200 T201 T202 T203 T204 T205 T206 T207 T208 T209 T210 repositories', async ({ page }) => {
  const details=page.locator('#repo-options'), repos=page.locator('#repos');
  await expect(details).not.toHaveAttribute('open','');
  await details.locator('summary').click(); await expect(repos).toBeVisible();
  await repos.fill('bad input'); await pick(page,'Python');
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(repos).toBeFocused(); await expect(details).toHaveAttribute('open','');
  await repos.fill('github.com/example/demo'); await repos.press('Enter');
  await expect(repos).toHaveValue('github.com/example/demo\n');
  await search(page); await expect(page.locator('.issue')).toHaveCount(20);
  await repos.fill('github.com/example/demo\ngithub.com/example/other\ngithub.com/example/missing');
  await page.route(api,async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path.includes('/missing')) return response(route,{},404);
    return response(route,path.endsWith('/issues')?issues.slice(0,1):{language:'Python'});
  });
  await search(page); await expect(page.locator('#failures')).toContainText('example/missing');
  await expect(page.locator('.issue')).toHaveCount(2);
  await page.reload(); await expect(details).toHaveAttribute('open','');
  await repos.fill(''); await search(page); await expect(page.locator('#repo-options')).toBeVisible();
  await page.getByRole('button',{name:'Try an example'}).click(); await expect(repos).toHaveValue('');
  await expect(page.locator('#results-title')).toHaveText(/issues for Python and JavaScript/);
});

test('T180 request timeout restores buttons', async ({ page }) => {
  await page.clock.install();
  let release; const gate=new Promise(resolve=>{release=resolve;});
  await page.route(api,async route=>{await gate;await response(route,{items:[]}).catch(()=>{});});
  await pick(page,'Python'); await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.getByRole('button',{name:'Find issues'})).toBeDisabled();
  await page.clock.fastForward(16000);
  await expect(page.getByRole('button',{name:'Find issues'})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Try an example'})).toBeEnabled();
  await expect(page.locator('#failures')).toContainText('in time');
  release();
});

test('T211 T212 T213 T214 T215 T216 T217 T218 T219 T220 grouped pagination', async ({ page }) => {
  await example(page);
  await expect(page.getByRole('heading',{name:'Nobody has replied yet'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'People are talking'})).toBeVisible();
  await expect(page.locator('.issue')).toHaveCount(20);
  const first=await page.locator('.issue h4').allTextContents();
  await page.getByRole('button',{name:'Show more'}).click();
  await expect(page.locator('.issue')).toHaveCount(25);
  expect((await page.locator('.issue h4').allTextContents()).slice(0,20)).toEqual(first);
  await expect(page.getByRole('button',{name:'Show more'})).toBeHidden();
  await page.route(api,route=>response(route,{items:issues.slice(0,20).map(i=>({...i,comments:0}))}));
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(page.locator('.issue')).toHaveCount(20);
  await expect(page.getByRole('heading',{name:'People are talking'})).toBeHidden();
  await expect(page.getByRole('button',{name:'Show more'})).toBeHidden();
  await page.unroute(api);
  await page.route(api,route=>response(route,{items:issues.slice(0,21)}));
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(page.getByRole('button',{name:'Show more'})).toBeVisible();
});

test('T221 T222 T223 T224 T225 T226 T227 T228 T229 T230 T231 T232 T233 T234 T235 T236 T239 issue details', async ({ page }) => {
  const now=Date.now();
  const dates=[0,1,3,7,45,400,null,190,150];
  const rows=dates.map((days,i)=>({...issues[i],title:i===0?'Long title '.repeat(20):issues[i].title,
    comments:i===0?1:2,updated_at:days===null?null:new Date(now-days*86400000).toISOString()}));
  await page.route(api,route=>response(route,{items:rows}));
  await page.setViewportSize({width:320,height:800}); await example(page);
  await expect(page.locator('.beginner-badge')).toHaveCount(rows.length);
  expect((await page.locator('.tags').allTextContents()).join(' ')).not.toContain('good first issue');
  await expect(page.locator('.tags .tag').first()).toHaveText('help wanted');
  expect(await page.locator('.issue').first().locator('.tag').count()).toBe(3);
  await expect(page.locator('.tags').first()).toContainText('+1');
  const meta=(await page.locator('.issue-meta').allTextContents()).join(' ');
  for(const text of ['1 reply','2 replies','Today','Yesterday','3 days ago','1 week ago','1 month ago','1 year ago','Activity date unavailable']) expect(meta).toContain(text);
  await expect(page.getByText('May be inactive')).toHaveCount(2);
  const link=page.locator('.issue h4 a').first();
  await expect(link).toHaveAttribute('target','_blank'); await expect(link).toHaveAttribute('rel','noopener');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('T241 T242 T243 T244 T245 T246 T247 T248 T249 T250 T251 T252 filters', async ({ page }) => {
  await page.route(api,route=>{
    const q=new URL(route.request().url()).searchParams.get('q') || '';
    const language=/language:"([^"]+)"/.exec(q)?.[1];
    return response(route,{items:issues.filter(i=>!language || i.language===language).map(i=>{
      return {...i,labels:i.language==='JavaScript'?[{name:'bug'}]:[{name:'docs'}]};
    })});
  });
  await example(page);
  const menu=page.locator('#filters'); await menu.locator('summary').click();
  await expect(page.locator('#label-filter option')).toHaveCount(3);
  await expect(page.locator('#language-filter option')).toHaveCount(3);
  await page.locator('#label-filter').selectOption('bug');
  await expect(page.locator('.issue')).toHaveCount(12);
  await page.locator('#language-filter').selectOption('JavaScript');
  await expect(page.locator('.issue')).toHaveCount(12);
  await page.locator('#skills-filter').check();
  await expect(page.locator('#status')).toContainText('12 of 12');
  await page.locator('#label-filter').selectOption('');
  await expect(page.locator('.issue')).toHaveCount(12);
  await page.locator('#label-filter').selectOption('bug');
  await page.locator('#language-filter').selectOption('Python');
  await expect(page.locator('#status')).toContainText('Change the filters');
  await expect(page.locator('.issue')).toHaveCount(0);
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(page.locator('#skills-filter')).not.toBeChecked();
  await expect(page.locator('#label-filter')).toHaveValue('');
  await expect(page.locator('#language-filter')).toHaveValue('');
  await expect(page.locator('.issue')).toHaveCount(20);
  await page.route(api,route=>response(route,{items:[]}));
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(menu).toBeHidden();
});

test('T253 T254 T255 T256 T257 T258 T259 T260 T261 saved issues', async ({ page }) => {
  await page.getByRole('button',{name:'Saved issues'}).click();
  await expect(page.locator('#status')).toHaveText('No saved issues yet.');
  await page.getByRole('button',{name:'Back to results'}).click();
  await example(page);
  const bookmark=page.locator('.save-issue').first(); await bookmark.click();
  await expect(page.locator('.save-issue').first()).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Saved issues'}).click();
  await expect(page.locator('#status')).toContainText('1 saved issue.');
  await page.reload();
  await page.getByRole('button',{name:'Saved issues'}).click();
  await expect(page.locator('.issue')).toHaveCount(1);
  await page.locator('.save-issue').click();
  await expect(page.locator('.issue')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Back to results'})).toBeFocused();
  await page.getByRole('button',{name:'Back to results'}).click();
  await expect(page.locator('#results-title')).toContainText('issues for');
});

test('T262 T263 T264 saved list isolates search notices', async ({ page }) => {
  await page.route(api,route=>response(route,{},429));
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(page.locator('#snapshot-note')).toBeVisible();
  await page.getByRole('button',{name:'Saved issues'}).click();
  await expect(page.locator('#snapshot-note')).toBeHidden();
  await expect(page.locator('#failures')).toBeHidden();
  await page.getByRole('button',{name:'Back to results'}).click();
  await expect(page.locator('#snapshot-note')).toBeVisible();
  let release; const gate=new Promise(resolve=>{release=resolve;});
  await page.route(api,async route=>{await gate;return response(route,{},500);});
  await page.getByRole('button',{name:'Find issues'}).click();
  await page.getByRole('button',{name:'Saved issues'}).click();
  release();
  await expect(page.locator('#status')).toHaveText('No saved issues yet.');
  await expect(page.locator('#failures')).toBeHidden();
  await expect(page.locator('#snapshot-note')).toBeHidden();
});

test('T265 T266 T267 T268 T269 saved storage behavior', async ({ page, context }) => {
  await example(page);
  const other=await context.newPage(); await mockGitHub(other); await other.goto('/');
  await other.getByRole('button',{name:'Try an example'}).click();
  await expect(other.locator('.save-issue').first()).toBeVisible();
  await page.locator('.save-issue').nth(0).click();
  await other.locator('.save-issue').nth(1).click();
  await page.getByRole('button',{name:'Saved issues'}).click();
  await expect(page.locator('.issue')).toHaveCount(2);
  const key='swoc-issue-finder.saved.v1';
  const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  expect(stored.every(i=>!('body' in i))).toBeTruthy();
  await other.evaluate(key=>localStorage.setItem(key,JSON.stringify([null,{},...JSON.parse(localStorage.getItem(key))])),key);
  await expect(page.locator('.issue')).toHaveCount(2);
  await other.close();
  await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}});});
  await page.goto('/'); await page.getByRole('button',{name:'Try an example'}).click();
  await page.locator('.save-issue').first().click();
  await expect(page.locator('#status')).toContainText('Storage is unavailable');
});

test('T270 T271 T272 T273 T274 T275 T276 shared links and clipboard', async ({ page }) => {
  await page.goto('/?repos=github.com%2Fexample%2Fdemo&skills=C%2B%2B%2C+C%23');
  await expect(page.locator('#results-title')).toContainText('C++ and C#');
  await expect(page.locator('#repos')).toHaveValue('github.com/example/demo');
  await expect(page.locator('#repo-options')).toHaveAttribute('open','');
  await page.goto('/?repos=github.com%2Fexample%2Fdemo');
  await expect(page.locator('#results-title')).toHaveText('Example issues');
  await page.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.copied=text;};});
  await page.getByRole('button',{name:'Copy search link'}).click();
  await expect(page.locator('#copy-status')).toHaveText('Search link copied.');
  expect(await page.evaluate(()=>window.copied)).toContain('repos=');
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked');};});
  await page.getByRole('button',{name:'Copy search link'}).click();
  await expect(page.locator('#copy-fallback')).toBeVisible();
});

test('T277 T278 T279 T280 T281 history and remembered input', async ({ page }) => {
  await pick(page,'Python'); await search(page);
  await page.getByRole('button',{name:'Remove Python'}).click(); await pick(page,'JavaScript'); await search(page);
  await page.goBack(); await expect(page.locator('#results-title')).toContainText('Python');
  await page.goBack(); await expect(page.locator('#results-title')).toHaveText('Example issues');
  await page.goForward(); await expect(page.locator('#results-title')).toContainText('Python');
  await page.goForward(); await expect(page.locator('#results-title')).toContainText('JavaScript');
  await page.goto('/');
  await expect(page.getByRole('button',{name:'Remove JavaScript'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button',{name:'Remove JavaScript'})).toBeVisible();
  await page.evaluate(()=>localStorage.setItem('swoc-issue-finder.preferences.v1','{broken'));
  await page.reload(); await expect(page.locator('#hero-title')).toContainText('a few skills');
});

test('T282 T283 T284 T285 T286 theme preferences', async ({ page }) => {
  await page.emulateMedia({colorScheme:'dark'}); await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.getByRole('button',{name:'Light mode'})).toBeVisible();
  await page.getByRole('button',{name:'Light mode'}).click(); await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.getByRole('button',{name:'Use system theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('#theme-system')).toBeHidden();
  let release; const gate=new Promise(resolve=>{release=resolve;});
  await page.route('**/styles.css*',async route=>{await gate;await route.continue();});
  await page.goto('/',{waitUntil:'commit'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  release();
});

test('T287 T288 T289 example live response and fallbacks', async ({ page }) => {
  await example(page);
  await expect(page.locator('#results-title')).toHaveText('25 issues for Python and JavaScript');
  await page.route(api,route=>response(route,{},429));
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(page.locator('#snapshot-note')).toContainText('Saved example results');
  await page.unroute(api); await page.route(api,route=>route.abort());
  await page.getByRole('button',{name:'Try an example'}).click();
  await expect(page.locator('#snapshot-note')).toContainText('Saved example results');
});

test('T291 T292 keyboard navigation and visible focus', async ({ page }) => {
  await page.keyboard.press('Tab'); await expect(page.getByRole('link',{name:'Skip to results'})).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.locator('#results-title')).toBeFocused();
  for(const theme of ['light','dark']) {
    if(await page.locator('html').getAttribute('data-theme')!==theme) await page.locator('#theme-toggle').click();
    await page.keyboard.press('Tab');
    await page.locator('#popular-skills button').first().focus();
    const outline=await page.locator('#popular-skills button').first().evaluate(el=>getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
    await page.keyboard.press('Enter'); await expect(page.getByRole('button',{name:'Remove Python'})).toBeVisible();
    await page.getByRole('button',{name:'Remove Python'}).focus(); await page.keyboard.press('Enter');
  }
});

for(const theme of ['light','dark']) test((theme==='light'?'T293':'T294')+' accessibility scan '+theme, async ({ page }) => {
  await page.emulateMedia({colorScheme:theme}); await page.goto('/');
  for(const selector of ['#more-skills summary','#repo-options summary','#filters summary']) await page.locator(selector).click();
  const results=await new AxeBuilder({page}).analyze();
  expect(results.violations).toEqual([]);
});

test('T183 T184 T185 T240 result headings and singular counts', async ({ page }) => {
  await page.route(api,route=>response(route,{items:[issues[0]]}));
  await pick(page,'Python'); await search(page);
  await expect(page.locator('#results-title')).toHaveText('1 issue for Python');
  await expect(page.locator('#status')).toContainText('1 of 1 issue matches');
  await page.locator('#new-skill').fill('JavaScript, React'); await page.locator('#new-skill').press('Enter');
  await search(page);
  await expect(page.locator('#results-title')).toHaveText('1 issue for Python, JavaScript, and React');
  await page.getByRole('button',{name:'Remove React'}).click();
  await page.unroute(api);
  await page.route(api,route=>response(route,{items:Array.from({length:60},(_,i)=>({
    ...issues[0],html_url:'https://github.com/example/demo/issues/'+(i+1)
  }))}));
  await search(page);
  await expect(page.locator('#results-title')).toHaveText('60 issues for Python and JavaScript');
});

test('T208 T209 empty and assigned-only repositories', async ({ page }) => {
  await page.locator('#repo-options summary').click();
  await page.locator('#repos').fill('github.com/example/demo');
  await pick(page,'Python');
  let assigned=false;
  await page.route(api,route=>{
    const path=new URL(route.request().url()).pathname;
    return response(route,path.endsWith('/issues') ? (assigned ? [{...issues[0],assignees:[{login:'example'}]}] : []) : {language:'Python'});
  });
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#status')).toContainText('No open, unassigned issues');
  assigned=true;
  await page.getByRole('button',{name:'Find issues'}).click();
  await expect(page.locator('#status')).toContainText('No open, unassigned issues');
  await expect(page.locator('.issue')).toHaveCount(0);
});

test('T290 complete keyboard workflow', async ({ page }) => {
  async function tabTo(selector) {
    for (let i=0;i<100;i++) {
      if (await page.evaluate(s=>document.activeElement.matches(s),selector)) return;
      await page.keyboard.press('Tab');
    }
    throw Error('Could not reach '+selector+' using Tab');
  }
  const activate=async selector=>{await tabTo(selector);await page.keyboard.press('Enter');};
  await activate('#theme-toggle');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await activate('#theme-system');
  await activate('#popular-skills button');
  await activate('#selected-skills button');
  await activate('#more-skills summary');
  await activate('#skill-chips button');
  await tabTo('#new-skill'); await page.keyboard.type('Markdown, Python');
  await page.keyboard.press('Enter');
  await activate('#repo-options summary');
  await tabTo('#repos'); await page.keyboard.type('github.com/example/demo');
  await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.press('Backspace');
  await activate('button[type="submit"]');
  await expect(page.locator('#results-title')).toBeFocused();
  await activate('#filters summary');
  await tabTo('#skills-filter'); await page.keyboard.press('Space');
  await activate('.save-issue');
  await activate('#view-saved');
  await expect(page.locator('#results-title')).toHaveText('Saved issues');
  await activate('#view-saved');
  await activate('#copy-link');
  await activate('#try-example');
  await expect(page.locator('#results-title')).toContainText('Python and JavaScript');
  await activate('#show-more');
  await expect(page.locator('.issue')).toHaveCount(25);
});
