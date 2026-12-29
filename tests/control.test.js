'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const S=require('../src/control.js');
test('Cue changes are frame-exact at 128 BPM, 24 fps',()=>{
  const cuts=[0,180,360,540,900,1260,1440];
  for(let frame=0;frame<=1440;frame++){
    const expected=cuts.filter(x=>x<=frame).length-1;
    assert.equal(S.at(frame/24),expected);
  }
});
test('Manual takeover, pressure-independent blackout, explicit reveal',()=>{
  const s=S.create();S.go(s);S.seek(s,15);assert.equal(s.cue,2);
  S.take(s,4);S.seek(s,23);assert.equal(s.cue,4);
  S.take(s,6);S.seek(s,42);assert.ok(s.blackout);assert.ok(s.running);
  S.take(s,9);assert.ok(s.blackout);
  S.take(s,0);assert.ok(!s.blackout);assert.equal(s.cue,0);
});
test('Auto mode cannot reveal a latched black frame',()=>{
  const s=S.create();S.go(s);S.take(s,6);S.seek(s,52.5);
  assert.equal(s.cue,5);assert.ok(s.blackout);assert.ok(s.running);
  S.seek(s,61);assert.equal(s.position,60);assert.equal(s.running,false);assert.ok(s.blackout);
  S.go(s);assert.deepEqual(s,{...S.create(),running:true});
});
test('Bass response is clamped, fast on attack, slower on release',()=>{
  const up=S.level(0,1,4,.032),down=S.level(1,0,1,.032);
  assert.ok(up>.6 && up<.7);assert.ok(down>.8 && down<1);
  assert.equal(S.level(0,.003,4,.1),0);assert.equal(S.level(0,.99,0,1),0);
  assert.ok(S.level(1,9,4,3)<=1);
});
