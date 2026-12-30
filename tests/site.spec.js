import {test,expect} from '@playwright/test';
test('published pages, terms, source and progress are reachable',async({page:p,request})=>{
  await p.goto('./');
  await p.locator('[data-popup=help-menu]').click();
  for(const file of ['about.html','status.html']) {
    const href='./'+file;
    await expect(p.locator('#help-menu a[href="'+href+'"]')).toBeVisible();
    const response=await request.get(href);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('Pyro');
  }
  await p.keyboard.press('Escape');
  await p.locator('#prompt').fill('status');await p.keyboard.press('Enter');
  await expect(p.locator('#log')).toContainText('WebUSB');
  await p.keyboard.type('clear');await p.keyboard.press('Enter');
  await expect(p.locator('#log')).toBeHidden();
});
test('typing a first expression at Home and pressing Enter evaluates it',async({page:p})=>{
  await p.goto('./#controller');
  await expect(p.locator('#pair-state')).toHaveText('Connected');
  await p.locator('#formula').fill('1/2+1/3');await p.keyboard.press('Enter');
  await expect(p.frameLocator('iframe').locator('output').last()).toHaveText('5/6');
});
test('the two separate worker caches boot and reconnect offline',async({page:p,context,browserName})=>{
  test.skip(browserName!=='chromium','Offline simulation is specific to the Chromium runner.');
  await p.goto('./#controller');
  const f=p.frameLocator('iframe');
  await expect(p.locator('#pair-state')).toHaveText('Connected');
  test.skip(!await p.locator('html').getAttribute('data-release'),'Use a release build.');
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await f.locator('body').evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  const scopes=await p.evaluate(async()=>(await navigator.serviceWorker.getRegistrations()).map(r=>new URL(r.scope).pathname).sort());
  expect(scopes).toEqual(['/firebird-calculator/','/pyro-terminal/']);
  await context.setOffline(true);
  await p.reload({waitUntil:'domcontentloaded'});
  await expect(p.locator('#pair-state')).toHaveText('Connected');
  await p.locator('#formula').fill('6*7');await p.locator('#evaluate').click();
  await expect(f.locator('output').last()).toHaveText('42');
});
