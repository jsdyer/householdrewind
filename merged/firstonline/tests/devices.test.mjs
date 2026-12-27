import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {places,compare,decode,encode,matches,tally,nextPlace} from '../web/devices.mjs';
const view=JSON.parse(readFileSync(new URL('../web/data/survey.json',import.meta.url))).views.devices;
const pair=['fax','mobile'];
test('The 2003 map compares device use in each province and territory, excluding the national row',()=>{
  const rows=compare(view,pair);
  assert.equal(rows.length,13);
  assert.equal(new Set(Object.values(places).map(String)).size,13);
  assert.deepEqual(Object.keys(places).sort(),rows.map(r=>r.key).sort());
  assert.deepEqual(tally(rows,pair),[3,10,0]);
  assert.deepEqual(rows.filter(r=>r.win==='fax').map(r=>r.key).sort(),['NT','NU','YT']);
  assert.deepEqual(rows.find(r=>r.key==='NU'),{key:'NU',name:'Nunavut',values:[46.4,16.5],diff:29.9,win:'fax'});
});
test('Each of 130 comparisons can be visited, shared and scored against Table 6',()=>{
  const pairs=matches(view);
  assert.equal(new Set(pairs.map(p=>p.slice().sort().join())).size,10);
  for(const pair of pairs) {
    const rows=compare(view,pair);
    const left=view.series[pair[0]],right=view.series[pair[1]];
    const seen=new Map();
    let place='NU';
    while(place) {
      const {win,diff,values}=rows.find(r=>r.key===place);
      const x=left.values[place],y=right.values[place];
      assert.deepEqual(values,[x,y]);
      assert.equal(win,x===y?'tie':pair[x>y?0:1]);
      assert.equal(diff,Number((x-y).toFixed(1)));
      for(const mode of ['play','answer','all'])
        assert.deepEqual(decode(view,encode(pair,place,mode)),{pair,place,mode});
      assert.ok(!seen.has(place));
      seen.set(place,win);
      place=nextPlace(rows,place,seen);
    }
    assert.equal(seen.size,13);
  }
});
test('Bad selections never reveal a different answer and added source groups are not dropped',()=>{
  assert.deepEqual(decode(view,'#map=CA&pair=bad&mode=all'),{pair,place:'NU',mode:'play'});
  const extended=structuredClone(view);
  extended.groups.XX='Example';
  for(const k of pair) extended.series[k].values.XX=12.2;
  assert.deepEqual(tally(compare(extended,pair),pair),[3,10,1]);
  extended.series.fax.values.XX=null;
  assert.equal(compare(extended,pair).at(-1).win,null);
  assert.equal(decode(extended,'#map=XX').place,'XX');
});
