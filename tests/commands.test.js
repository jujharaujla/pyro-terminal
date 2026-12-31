import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parse} from '../commands.js';
import {supported} from '../usb.js';
test('command dispatch selects only known apps',()=>{
  for (const [input,app] of [['1','calculator'],['calc','calculator'],[' OPEN  MAC ','studio'],['3','controller'],['usb','usb']])
    assert.deepEqual(parse(input),{app});
  for (const input of ['open //other.example','javascript:alert(1)','constructor','__proto__','1;ls','<script>'])
    assert.ok(parse(input).error);
});
test('the chooser and the application both filter calculator hardware',()=>{
  const d=(productId,vendorId=0x451)=>({vendorId,productId});
  assert.equal(supported(d(0xe022)),true);
  assert.equal(supported(d(0xe012)),true);
  assert.equal(supported(d(0xe022,0x11)),false);
  assert.equal(supported(d(0x1234)),false);
});

import {complete} from '../commands.js';
import {examples,matches} from '../programs.js';
const rows=[
  {type:'folder',name:'Group A',id:'1',parent:''},
  {type:'note',name:'Study notes',id:'2',parent:'1'},
  {type:'note',name:'Algebra',id:'3',parent:''},
  {type:'note',name:'calc',id:'4',parent:''},
];
test('navigation uses known folders and note IDs, with space and app name support',()=>{
  assert.equal(parse('cd Group A',rows).item.id,'1');
  assert.equal(parse('open "study notes"',rows,'1').item.id,'2');
  assert.equal(parse('cat ~/Group A/Study notes',rows).item.id,'2');
  assert.equal(parse('open /Algebra',rows,'1').item.id,'3');
  assert.equal(parse('open ./calc',rows).item.id,'4');
  assert.equal(parse('open calc',rows).app,'calculator');
  assert.equal(parse('ls ..',rows,'1').item.id,'');
  assert.equal(parse('cd',rows,'1').item.id,'');
  assert.equal(parse('ls',rows,'deleted-folder').item.id,'');
  for(const bad of ['cat ../Algebra','cd Algebra','ls Group A/no','cat //Algebra','open user/.','cat Group A/../Algebra','cat Group A','cat ~','open .\\Algebra','open http://other','cat Study notes','cat Group A/Study notes\npwd'])
    assert.ok(parse(bad,rows).error,bad);
  assert.match(parse('cat Algebra',[...rows,rows[2]]).error,/More than one/);
  assert.deepEqual(complete('cd Gr',rows),['cd Group A/']);
  assert.deepEqual(complete('cat Group A/s',rows),['cat Group A/Study notes']);
  assert.deepEqual(complete('cat Stu',rows,'1'),['cat Study notes']);
  assert.deepEqual(complete('run b'),['run beam']);
  assert.deepEqual(complete('stu'),['studio']);
});
test('the terminal accepts only the two games and numbered lesson drafts',()=>{
  for (const [command,value] of [['run beam',1],['RUN number hop',2],['run hop',2]])
    assert.deepEqual(parse(command),{game:value});
  for (const {number} of examples)assert.deepEqual(parse('example '+number),{number});
  for (const invalid of ['example -1','example 0','example 15','example 2+2','run 1','run hop && ls','run https://example.org'])
    assert.ok(parse(invalid).error);
  assert.deepEqual(examples.filter(ex=>matches(ex,'graphs')).map(v=>v.number),[2,14]);
  assert.deepEqual(examples.filter(ex=>matches(ex,'#6')).map(v=>v.number),[6]);
  assert.deepEqual(examples.filter(ex=>matches(ex,'SOLVE algebra lin')).map(v=>v.number),[6]);
});
