import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compare,options} from '../web/tapes-vs-games/model.mjs';
const {groups}=JSON.parse(readFileSync(new URL('../web/tapes-vs-games/survey.json',import.meta.url)));
const group=(place,year,age)=>groups.find(r=>r[0]===place&&r[1]===year&&r[2]==='Males'&&r[3]===age)[4];
test('honour absent rows, unavailable zero series and improbable totals',()=>{
  assert.equal(options(groups,0).length,30);
  assert.deepEqual(compare(group('Canada','1998','13 years'),5).shares,[3,14]);
  assert.deepEqual(compare(group('Austria','1998','13 years'),5).shares,[null,8]);
  assert.equal(compare(group('Lithuania','1994','13 years'),5).winner,null);
  assert.equal(compare(group('Wales','1990','15 years'),5).winner,null);
  assert.equal(compare(group('Wales','1990','15 years'),5).profiles[1].total,156);
  assert.equal(compare(group('Canada','1998','13 years'),5).winner,'games');
  assert.equal(compare(group('Canada','1998','13 years'),2).winner,'vcr');
  assert.equal(compare(Array(12).fill([17]),2).winner,'tie');
});
