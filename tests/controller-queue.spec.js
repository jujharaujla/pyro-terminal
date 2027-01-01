import {test,expect} from '@playwright/test';

for(const detached of [false,true])test('rapid formulas stay ordered on the '+(detached?'detached':'Studio')+' keypad',async({page})=>{
  await page.goto('./#controller');
  const lcd=s=>page.frameLocator('iframe').locator(s);
  await expect(page.locator('#pair-state')).toHaveText('Connected');
  let keypad=page;
  if(detached){
    const popup=page.waitForEvent('popup');
    await page.locator('#detach').click();
    keypad=await popup;
    await expect(keypad.locator('#pair-state')).toHaveText('Connected');
  }
  // Click the live form buttons within one task, so the first reply cannot
  // arrive before the next draft. Exercise the real MessagePort in both views.
  await keypad.evaluate(()=>{
    const field=document.querySelector('#formula');
    function type(text){
      field.value=text;
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }
    for(const text of ['1+2','3*4','5+6','7*8','1/2+1/3']){
      type(text);
      document.querySelector('#evaluate').click();
    }
    type('100-1');
  });
  await expect(lcd('output')).toHaveText(['3','12','11','56','5/6']);
  const input=keypad.locator('#formula');
  await expect(input).toHaveValue('100-1');
  await input.press('Enter');
  await expect(lcd('output').last()).toHaveText('99');
  await input.fill('1;2');
  await input.press('Enter');
  await expect(keypad.locator('#feedback')).toContainText('Unsupported');
  await expect(input).toHaveValue('1;2');
  await input.fill('8/9');
  await keypad.locator('#keys [data-key="Control"]').click();
  await input.press('Enter');
  await expect(lcd('output').last()).toHaveText('0.8888888889');
  await expect(keypad.locator('#keys [data-key="Control"]')).toHaveAttribute('aria-pressed','false');
  if(detached)await keypad.close();
});

test('Select All replaces the active editor without changing another view',async({page:p})=>{
  await p.goto('./#controller');
  const lcd=s=>p.frameLocator('iframe').locator(s);
  const key=async(...list)=>{
    for (const k of list){
      const selector='[data-key="'+k+'"]';
      if(await p.locator('#alpha '+selector).count()&&await p.locator('#alpha').isHidden())
        await p.locator('#keys [data-key=alphabet]').click();
      await p.locator('#keys '+selector).click();
    }
  };
  await expect(p.locator('#pair-state')).toHaveText('Connected');
  await key('a','Control','/','1','7','Tab','2','3','Control','a');
  await expect(lcd('.entry mark .ratio')).toBeVisible();
  await key('6','*','7','Enter');
  await expect(lcd('output')).toHaveText('42');
  await key('Control','n','6','r','e','d','Enter','5','6','ArrowLeft','Control','a','9');
  await expect(lcd('#notes')).toHaveValue('9');
  await key('scratch');
  await expect(lcd('output')).toHaveText('42');
  await key('6','4');
  await lcd('.entry').click();
  await p.keyboard.press('Control+a');
  await expect(lcd('.entry mark')).toHaveText('64');
  await key('7','Enter');
  await expect(lcd('output').last()).toHaveText('7');
});
