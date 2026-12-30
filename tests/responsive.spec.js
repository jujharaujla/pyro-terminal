import {test,expect} from '@playwright/test';
for (const [width,height] of [[320,640],[390,844],[844,390],[1280,800]]) {
  test('all three views and the staged LCD at '+width+' × '+height,async({page:p})=>{
    await p.setViewportSize({width,height});
    await p.goto('./');
    const fits=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    await expect(p.locator('#apps a')).toHaveCount(3);
    await fits();
    await p.locator('#apps [href="#controller"]').click();
    const frame=p.frameLocator('iframe');
    await frame.locator('body[data-pane=lcd]').waitFor();
    await expect(frame.locator('.home-menu')).toBeVisible();
    await fits();
    const box=await frame.locator('#screen').boundingBox();
    const space=await p.locator('#viewport').boundingBox();
    expect(Math.abs(box.width/box.height-4/3)).toBeLessThan(.03);
    expect(box.width).toBeLessThanOrEqual(space.width+1);
    expect(box.height).toBeLessThanOrEqual(space.height+1);
    for (const k of ['3','*','7','Enter']) await p.locator('[data-key="'+k+'"]').click();
    await expect(frame.locator('output').last()).toHaveText('21');
    await p.locator('.switch-views [data-open=studio]').click();
    await frame.locator('body[data-pane=desk]').waitFor();
    await expect(p.locator('#present')).toBeInViewport();
    await fits();
    await p.locator('.switch-views [data-open=calculator]').click();
    await frame.locator('body[data-pane=device]').waitFor();
    await expect(frame.locator('output').last()).toHaveText('21');
    await fits();
  });
}
