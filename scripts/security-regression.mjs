import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { createServer } from 'node:net';

const standalone = '.next-security/standalone';
assert(!existsSync(join(standalone, '.gamiarc-data/ads-db.json')), 'Private database in build');
assert(!existsSync(join(standalone, '.env.local')), 'Private environment in build');
cpSync('.next-security/static', join(standalone,'.next-security/static'), {recursive:true});
cpSync('public', join(standalone,'public'), {recursive:true});
const temp = mkdtempSync(join(tmpdir(), 'gamiarc-security-'));
const server = createServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = String(server.address().port);
await new Promise(resolve => server.close(resolve));
const origin = 'http://127.0.0.1:' + port;
const password = randomBytes(24).toString('hex');
const child = spawn(process.execPath, [join(standalone,'server.js')], {
  stdio: 'inherit',
  env: { ...process.env, PORT:port, HOSTNAME:'127.0.0.1', GAMIARC_TEST_BUILD: '1', NODE_ENV: 'production',
    GAMIARC_REQUIRE_ADMIN_MFA: '0', GAMIARC_ADMIN_TOTP_SECRET: '', PLAYER_FEATURES_ENABLED: '0',
    USERS_MYSQL_URL: '', PLAYER_MYSQL_URL: '', GAMES_MYSQL_URL: '', ADMIN_MYSQL_URL: '',
    GAMIARC_ORIGIN: origin, GAMIARC_ADMIN_PASSWORD: password, GAMIARC_AD_DATA_DIR: temp,
    GAMIARC_ADMIN_SECRET: randomBytes(32).toString('hex'), GAMIARC_TRUST_PROXY: '0' },
});
let browser, cookie = '';
const admin = '/api/admin/ads/';
async function api(path, method='GET', body, expected=200, source=origin) {
  const url = path.startsWith('/') ? path : admin + path;
  const r = await fetch(origin + url, { method, headers: { origin: source, cookie,
    'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal(r.status, expected, method+' '+url+' returned '+r.status);
  if (path === 'auth' && method === 'POST' && expected === 200) {
    const header = r.headers.get('set-cookie');
    assert.match(header,/HttpOnly/i);
    assert.match(header,/Secure/i);
    cookie = header.split(';')[0];
  }
  return r.json();
}
try {
  for(let i=0;i<100;i++) {
    if(child.exitCode !== null) throw Error('Server stopped');
    if(await fetch(origin+admin+'auth').catch(()=>null)) break;
    await wait(150);
  }
  const routes = ['advertisers','campaigns','creatives','overview','placements','providers','reports'];
  for(const route of routes) await api(route,'GET',undefined,401);
  await api('/api/admin/users','GET',undefined,401);
  await api('/api/admin/users','PATCH',{id:1,action:'suspend'},401);
  await api('auth','POST',{password},403,'https://example.org');
  await api('auth','POST',{password:'wrong'},401);
  await api('auth','POST',{password});
  for(const route of routes) await api(route);
  await api('placements','PATCH',{},403,'https://example.org');
  await api('advertisers','POST',{name:'x'.repeat(67000)},400);
  const {advertiser} = await api('advertisers','POST',{name:'Test advertiser'},201);
  await api('advertisers','PATCH',{id:advertiser.id,name:'Updated advertiser'});
  await api('providers','PATCH',{providerId:'adsense',publisherId:'ca-pub-1234567890123456'});
  await api('providers','PATCH',{providerId:'adsense',disconnect:true});
  const image = await sharp({create:{width:32,height:32,channels:3,background:'red'}}).webp().toBuffer();
  const {creative} = await api('creatives','POST',{filename:'qa.webp',imageUrl:'data:image/webp;base64,'+image.toString('base64')},201);
  assert.match(creative.imageUrl, /^\/ad-media\/[a-f0-9]{64}\.webp$/);
  const media = await fetch(origin + creative.imageUrl);
  assert.equal(media.headers.get('content-type'), 'image/webp');
  assert.deepEqual(Buffer.from(await media.arrayBuffer()), image);
  assert.equal((await fetch(origin + '/ad-media/ads-db.json')).status, 404);
  await api('creatives','PATCH',{id:creative.id,altText:'Test banner'});
  const {placementId, gameId} = (await api('placements')).placements.find(p=>p.enabled);
  const slot = {placementId,gameId,slotEnabled:true};
  const before = await api('overview');
  assert.equal(before.overview.combinedTraffic.impressions, 0);
  assert.equal(before.stats.activeCampaignsCount, 0);
  const banner = (await api('/api/ads/serve')).placementConfigs[placementId];
  assert(banner.bannerReceipt);
  const trackHouse = (type, expected=200) => api('/api/ads/track','POST',{receipt:banner.bannerReceipt,type},expected);
  await trackHouse('impression');
  assert((await trackHouse('impression')).deduplicated);
  await trackHouse('click');
  const row = (await api('overview')).stats.banners.find(item => item.title === banner.customBanner.title);
  assert.deepEqual([row.impressions, row.clicks], [1, 1]);
  await api('placements','PATCH',{...slot,source:'code',customCode:{htmlCode:'<ins class="adsbygoogle"></ins><script>bad</script>'}});
  await trackHouse('click',400);
  const served = await api('/api/ads/serve');
  assert.equal(served.placementConfigs[placementId].customCode.htmlCode,'<ins class="adsbygoogle"></ins>');
  const {campaign} = await api('campaigns','POST',{name:'Test campaign',advertiser:'Test advertiser',status:'active',targetPlacements:[placementId]},201);
  await api('placements','PATCH',{...slot,settings:{globalMode:'enabled'},source:'direct',customBanner:{},directCampaignId:campaign.id});
  const {receipt} = (await api('/api/ads/serve')).directCampaigns[placementId];
  const track = (type,expected=200) => api('/api/ads/track','POST',{receipt,type},expected);
  await api('/api/ads/track','POST',{type:'click'},400);
  await track('impression');
  assert.equal((await track('impression')).deduplicated,true);
  await track('click');
  const saved = JSON.parse(readFileSync(join(temp,'ads-db.json'))).campaigns.find(c=>c.id===campaign.id);
  assert.deepEqual([saved.impressions,saved.clicks],[1,1]);
  await api('placements','PATCH',{...slot,slotEnabled:false});
  await track('click',400);
  const csv = await fetch(origin+admin+'reports?format=csv',{headers:{cookie}});
  assert.match(csv.headers.get('content-type'),/text\/csv/);
  assert.match(await csv.text(),/Game ID/);
  await api('campaigns','PATCH',{id:campaign.id,status:'paused'});
  await api('campaigns?id='+campaign.id,'DELETE');
  await api('creatives?id='+creative.id,'DELETE');
  console.log('API checks passed');
  browser = await chromium.launch({channel:'chrome',headless:true});
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  await page.route('**/*',r=>r.request().url().startsWith(origin+'/') ? r.continue() : r.abort());
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('console',msg=>{if(/Content Security Policy/i.test(msg.text())) errors.push(msg.text().slice(0,180))});
  await page.goto(origin+'/admin');
  assert.equal(await page.locator('script[src*="googletagmanager"]').count(),0);
  await page.fill('#admin-password',password);
  await page.locator('.admin-login button[type=submit]').click();
  await page.locator('.ga-nav').waitFor();
  assert((await page.locator('.ga-nav button').count()) >= 7);
  for(const button of await page.locator('.ga-nav button').all()) {
    await button.click();
    assert.equal(await button.getAttribute('aria-current'),'page');
  }
  await page.getByText('Sign out',{exact:true}).click();
  await page.locator('#admin-password').waitFor();
  console.log('Admin browser checks passed');
  for (const path of ['/','/games','/about','/contact','/privacy-policy','/terms-of-service']) {
    assert.equal((await page.goto(origin+path)).status(),200);
  }
  for(const width of [1440,390]) {
    await page.evaluate(() => localStorage.clear());
    await page.setViewportSize({width,height:900});
    for(const slug of ['ludo','gravity-shift','nexus','prism','sudoku','tic-tac-toe']) {
      const response=await page.goto(origin+'/games/'+slug);
      assert.equal(response.status(),200);
      assert.match(response.headers()['content-security-policy'],/nonce-/);
      await page.waitForTimeout(350);
      const controls = {
        ludo: [/Launch Match/,'[aria-label="Roll Dice"]'],
        'gravity-shift': [/Endless/,'.gs-hud'],
        nexus: [/Endless/,'.nexus-board-grid'],
        prism: [/Classic Campaign/,'.prism-board-stage'],
        sudoku: [/Start Puzzle/,'.sdk-board'],
        'tic-tac-toe': [/Local 2 Player/,'.ttt-cell'],
      };
      const [label,board] = controls[slug];
      await page.locator('button:visible').filter({hasText:label}).first().click();
      await page.locator(board+':visible').first().waitFor();
      if (slug === 'ludo') {
        const ad = page.locator('aside[data-ad-placement] a').first();
        await ad.waitFor();
        await ad.scrollIntoViewIfNeeded();
        await wait(400);
        const events = JSON.parse(readFileSync(join(temp,'ads-db.json'))).events;
        assert(events.some(e => e.bannerId && e.gameId === slug && e.deviceType === (width === 390 ? 'mobile' : 'desktop')));
      }
      if(slug==='tic-tac-toe') {
        await page.locator('.ttt-cell:visible').first().click();
        await page.locator('.ttt-cell.taken:visible').first().waitFor();
      }
      if(slug==='sudoku') assert.equal(await page.locator('.sdk-board:visible [role=gridcell]').count(),81);
      console.log(width,slug,'board ready');
    }
  }
  assert.deepEqual([...new Set(errors)],[]);
  for(let i=0;i<7;i++) await api('auth','POST',{password:'wrong'},401);
  await api('auth','POST',{password:'wrong'},429);
  console.log('Regression checks passed');
} finally {
  await browser?.close();
  child.kill();
  rmSync(temp,{recursive:true,force:true});
}
