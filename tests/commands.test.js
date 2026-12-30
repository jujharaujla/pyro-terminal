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
