import {test,expect} from '@playwright/test';
import {examples} from '../programs.js';

const dock=(p,id)=>p.locator('#dock [data-open='+id+']').click();
const win=(p,id)=>p.locator('[data-window='+id+']');
const child=(p,s)=>p.frameLocator('iframe').locator(s);
const run=async(p,value)=>{
  const prompt=p.locator('#prompt');
  await prompt.fill(value);await prompt.press('Enter');
};
const last=p=>p.locator('#log p').last();

test('cd, cat, open, completion and history use real Files with no markup or rejected pastes',async({page:p})=>{
  await p.goto('./#desktop/files');
  const files=win(p,'files'),editor=win(p,'notes'),prompt=p.locator('#prompt');
  await files.locator('[data-new=folder]').click();
  await files.getByLabel('Folder name').fill('Study group');
  await files.getByLabel('Folder name').press('Enter');
  await files.locator('.file-list').getByText('Study group').click();
  await files.locator('[data-new=note]').click();
  await editor.getByLabel('Note name').fill('Day 1');
  const note='A < B\n<img src=x onerror=alert(1)>';
  await editor.getByLabel('Note text').fill(note);
  await editor.locator('[data-file=new]').click();
  await dock(p,'terminal');
  await run(p,'ls');await expect(last(p)).toContainText('Study group/');
  await prompt.fill('cd stu');await prompt.press('Tab');await expect(prompt).toHaveValue('cd Study group/');
  await prompt.press('Enter');await expect(p.locator('#cwd')).toHaveText('~/Study group');
  await run(p,'pwd');await expect(last(p)).toContainText('~/Study group');
  await run(p,'ls');await expect(last(p)).toContainText('Day 1');
  await run(p,'cat "Day 1"');await expect(last(p)).toContainText(note);
  await expect(p.locator('#log img')).toHaveCount(0);
  await run(p,'cat pasted personal words');await run(p,'this accidental paste');
  await expect(p.locator('#log')).not.toContainText(/personal words|accidental paste/);
  await prompt.fill('current');await prompt.press('ArrowUp');await expect(prompt).toHaveValue('cat "Day 1"');
  await prompt.press('ArrowDown');await expect(prompt).toHaveValue('current');
  await run(p,'open Day 1');await expect(editor.getByLabel('Note text')).toHaveValue(note);
  await editor.locator('[data-file=trash]').click();
  await dock(p,'terminal');
  await run(p,'cat Day 1');await expect(last(p)).toContainText('No matching item');
  await run(p,'cd ..');await expect(p.locator('#cwd')).toHaveText('~');
  await run(p,'open Study group');await expect(files.locator('.file-path')).toContainText('Study group');
  await dock(p,'terminal');await run(p,'clear');
  await expect(p.locator('#log')).toBeHidden();
  await expect(p.locator('#log')).toHaveText('');
  await prompt.press('ArrowUp');await expect(prompt).toHaveValue('');
  await expect(p.locator('iframe')).toHaveCount(0);
});
test('classic terminal paths transition into desktop apps without losing the note',async({page:p})=>{
  await p.goto('./#desktop/notes');
  await p.getByLabel('Note name').fill('Evening');
  await p.getByLabel('Note text').fill('Second draft');
  await p.goto('./#home');
  await run(p,'cat Evening');await expect(last(p)).toContainText('Second draft');
  await run(p,'open Evening');
  await expect(p.locator('body')).toHaveAttribute('data-active','notes');
  await expect(p.getByLabel('Note text')).toHaveValue('Second draft');
});
test('shell starts a math draft and both games, leaving the draft unchanged',async({page:p})=>{
  await p.goto('./');await run(p,'lessons');
  await expect(last(p)).toContainText('A piecewise function');
  await run(p,'example 6');
  const text=examples[5].text;
  await expect(child(p,'.entry')).toHaveAttribute('aria-valuetext',text);
  await dock(p,'terminal');await run(p,'example 4');
  await expect(p.locator('#feedback')).toContainText('Finish');
  for(const [title,cmd] of [['Beam Grove','run beam'],['Number Hop','run hop']]){
    await dock(p,'terminal');await run(p,cmd);
    await expect(child(p,'#program-screen')).toHaveAccessibleName(new RegExp('^'+title));
    await child(p,'[data-key=Escape]').click();
    await expect(child(p,'.entry')).toHaveAttribute('aria-valuetext',text);
  }
  await child(p,'[data-key=Enter]').click();
  await expect(child(p,'output').last()).toHaveText('{1/3,1/3}');
});
test('filter programs on a phone, open the piecewise graph and keep downloads reachable',async({page:p})=>{
  await p.setViewportSize({width:360,height:690});
  await p.goto('./#desktop/programs');
  const host=win(p,'programs'),search=host.getByLabel('Find an example');
  await search.fill('zzz');await expect(host.locator('.no-example')).toBeVisible();
  await search.fill('graphs');await expect(host.locator('#samples button:visible')).toHaveCount(2);
  await search.fill('piecewise');await search.press('Enter');
  await expect(host.locator('#samples button:visible')).toBeFocused();
  await p.keyboard.press('Enter');
  await expect(child(p,'.entry')).toHaveAttribute('aria-valuetext',examples[13].text);
  await child(p,'[data-key=Enter]').click();
  await expect(child(p,'#plot text[data-cmd]').first()).toHaveAttribute('aria-label',/piecewise/);
  await dock(p,'programs');
  await search.press('Escape');
  await expect(host.locator('#samples button:visible')).toHaveCount(14);
  await expect.poll(()=>host.locator('.window-body').evaluate(n=>n.scrollWidth-n.clientWidth)).toBeLessThan(2);
  await host.locator('.pack-link').click();
  await expect(host.locator('.download-games')).toBeInViewport();
  await expect(p).not.toHaveURL(/#downloads/);
});
test('controller sends list punctuation and the Ctrl plus equals menu to Scratchpad',async({page:p})=>{
  await p.goto('./#controller');
  await expect(p.locator('#pair-state')).toHaveText('Connected');
  await p.keyboard.type('mean({1,2,3})');
  await expect(child(p,'.entry')).toHaveAttribute('aria-valuetext','mean({1,2,3})');
  await p.keyboard.press('Enter');await expect(child(p,'output')).toHaveText('2');
  await p.keyboard.type('x');await p.keyboard.press('Control+=');
  await expect(child(p,'[data-menu=comparisons]')).toBeVisible();
  await p.keyboard.press('5');await p.keyboard.press('0');
  await expect(child(p,'.entry')).toHaveAttribute('aria-valuetext','x<0');
});
test('all lessons can be opened, edited and evaluated at the calculator',async({page:p})=>{
  test.setTimeout(90000);
  await p.goto('./');
  const expected=['5/6',null,'−3.','385','56','{1/3,1/3}','−213/2−1/2','0.3125','16','11/6',
    '−231.9936184','{−ⅈ,ⅈ}','0.5',null];
  let history=0,plot=0;
  for(const item of examples){
    if(item.number>1)await dock(p,'terminal');
    await run(p,'example '+item.number);
    await expect(child(p,'.entry'),item.title).toHaveAttribute('aria-valuetext',item.text);
    await child(p,'[data-key=Enter]').click();
    if(item.graph){
      await expect(child(p,'#plot text[data-cmd="plot:edit:'+plot+++'"]'),item.title).toBeVisible();
    } else {
      await expect(child(p,'.history'),item.title).toHaveCount(++history);
      await expect(child(p,'output').last(),item.title).toHaveText(expected[item.number-1]);
    }
  }
});
