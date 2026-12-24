import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {observation,selection,answer,pair,topics,asCSV,parseLink,serialize,unit,searchIndex,search} from '../web/model.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../web/'+name+'.json',import.meta.url)));
const spec=read('presets'),db=spec.tables.map(read),[old,modern]=db;
test('every source row has a coordinate and an unambiguous unit',()=>{
  for(const t of db){
    const ids=new Set();
    for(const [key,[,,,observations]] of Object.entries(t.series)){
      const [g,stat,a]=key.split('.');
      for(const y of Object.keys(observations)){
        const o=observation(t,g,a,stat,y);
        assert.ok(o.unit && o.item && o.geo);
        assert.equal(o.n==null,['F','..'].includes(o.status));
        ids.add(o.record);
      }
    }
    assert.equal(ids.size,t.rows);
    assert.equal(Math.min(...ids),2);
    assert.equal(Math.max(...ids),t.rows+1);
  }
});
test('a different room set can add two refrigerators',()=>{
  const expanded=structuredClone(spec);
  expanded.editions['11100216'].sets[0].push(6);
  assert.equal(selection(expanded,old,1997).at(-1).display,'22.3%');
});
test('room and replay links use distinct published estimates',()=>{
  assert.deepEqual(selection(spec,old,1997).slice(0,2).map(x=>[x.n,x.record]),[[24.5,23],[17.4,25]]);
  assert.deepEqual(selection(spec,old,1999).slice(0,2).map(x=>x.n),[28.1,33.4]);
  for(const hash of ['#room=1999&g=1','#year=1997&g=1&a=22&b=24','#year=2005&g=17&a=24&b=24&h=28','#year=2023&g=1&a=3&b=&stat=2']){
    assert.equal(serialize(parseLink(db,spec,hash)),hash);
  }
  assert.equal(serialize(parseLink(db,spec,'#year=-1&g=__proto__&a=15Z&b=a')),'#year=1997&g=1&a=22&b=24');
});
test('incompatible statistics cannot be compared',()=>{
  assert.deepEqual(topics(modern,'2','3'),['3']);
  assert.equal(unit(modern,2,4),'People per household');
  assert.equal(observation(modern,1,4,2,2023).display,'2.45');
  assert.equal(parseLink(db,spec,'#year=2023&g=1&a=3&b=4&stat=2').b,'');
  assert.equal(observation(old,1,22,2,1997).scale,'thousands');
});
test('preserve missing rows, unreliable and unavailable estimates and terminated series',()=>{
  assert.equal(observation(old,29,24,1,2009).status,'F');
  assert.equal(observation(modern,1,59,1,2013).status,'..');
  assert.equal(observation(modern,1,35,1,2013).terminated,'t');
  assert.equal(observation(modern,1,35,1,2014).record,null);
  const rows=pair(old,parseLink(db,spec,'#year=2009&g=29&a=24&b=43'));
  const csv=asCSV(old,rows);
  assert.match(csv,/"Victoria, British Columbia"/);
  assert.match(csv,/"F"/);
  assert.equal(csv.trim().split('\r\n').length,1+rows.flat().filter(r=>r.record).length);
});
test('search across both editions, geography, aliases and exact vectors',()=>{
  const i=searchIndex(db,spec);
  assert.equal(search(i,'v28469594')[0].a,'22');
  assert.ok(search(i,'halifax 2005 vhs').length);
  assert.ok(search(i,'Quebec 2023 fiber').length);
});
test('published quiz estimates determine every answer',()=>{
  assert.deepEqual(spec.quiz.map(q=>answer(db,q).winner),[1,0,1,1,0,1]);
  assert.throws(()=>answer(db,[1997,20,20]));
  assert.throws(()=>answer(db,[1997,43,22]));
});
