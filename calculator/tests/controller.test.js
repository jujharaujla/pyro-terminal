import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validKey} from '../web/controller.js';

test('a controller key is a single public calculator input',()=>{
  for (const value of ['7','^','x','pi','Return','ArrowLeft',' ','.','Enter','scratch','square']) assert.equal(validKey(value),true);
  for (const value of ['restore','erase','profile','constructor','2+2','toString','open-update','__proto__',1,[],{},null]) assert.equal(validKey(value),false);
  for (const value of ['Enter','t','Tab','ArrowLeft','ArrowUp','square']) assert.equal(validKey(value,true),true);
  for (const value of ['Home','capture','w','delete','x']) assert.equal(validKey(value,true),false);
});
