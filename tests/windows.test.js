import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fit} from '../windows.js';
import {validFile} from '../files.js';
import {preferences} from '../desktop.js';

test('resize never puts the title bar or the corner off screen',()=>{
  for(const width of [267,320,734,1011,1700])for(const height of [168,455,985])
    for(const top of [-33,124,1550])for(const left of [-281,15,875])for(const size of [24,462,911,1880]) {
      const area={width,height,top:35,left:7};
      const b=fit({left,top,width:size,height:size},area,{width:340,height:420});
      assert.ok(b.left>=7 && b.top>=35 && b.left+b.width<=width+7 && b.top+b.height<=height+35);
      assert.ok(b.width>=Math.min(width,340)&&b.height>=Math.min(height,420));
    }
});
test('desktop preferences and plain files ignore arbitrary imported values',()=>{
  const p=value=>preferences({getItem:()=>JSON.stringify(value)});
  const defaults={start:'desktop',theme:'ember',welcome:true};
  assert.deepEqual(preferences(),defaults);
  assert.deepEqual(p({start:'https://example.com/',theme:'constructor',welcome:'false'}),defaults);
  assert.deepEqual(p({start:'studio',theme:'marine',welcome:false}),{start:'studio',theme:'marine',welcome:false});
  const file={type:'note',name:'Class',text:'<img>',date:1,id:'0123456789abcdef'};
  assert.ok(validFile(file));
  for(const data of [{type:'executable'},{id:'constructor'},{parent:'../private'},{name:'../App'},{text:'0'.repeat(60001)}])
    assert.ok(!validFile({...file,...data}));
});
