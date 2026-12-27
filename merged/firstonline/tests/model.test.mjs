import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {readLink,selection,gap,differences,rank,pixels,scope,exportCsv,questionSet,withConnections,viewFor,trend} from '../web/model.mjs';
const load=name=>JSON.parse(readFileSync(new URL('../web/data/'+name+'.json',import.meta.url)));
const data=withConnections(load('survey'),load('connections')), presets=load('presets'), start=presets[0];
const {web,age,pc,hours,opinions}=data.views;
test('all presets and arbitrary valid pairs round-trip. Unknown fragments fall back',()=>{
  for(const p of presets){
    const {label,...opts}=p;
    const actual=readLink(data,'#'+new URLSearchParams(opts),start);
    for(const k of Object.keys(opts))assert.equal(actual[k],opts[k]);
  }
  const arbitrary=readLink(data,'#view=global&activity=games&left=CH&right=US&access=computer&region=PE',start);
  assert.deepEqual(arbitrary,{view:'global',activity:'games',left:'CH',right:'US',region:'PE',access:'computer'});
  assert.deepEqual(readLink(data,'#view=constructor&left=__proto__&activity=toString&right=<img>',start),
    selection(data,{},start));
  const pair=selection(data,{left:'QC',right:'QC'},start);
  assert.notEqual(pair.left,pair.right);
});
test('new measures beyond presets need no extra switch cases',()=>{
  const more=structuredClone(data);
  more.views.web.series.example={label:'Example',flags:[],values:{BC:1,NS:2}};
  assert.equal(selection(more,{activity:'example'},start).activity,'example');
  assert.equal(differences(more.views.web.series,'BC','NS').length,Object.keys(web.series).length+1);
});
test('one hundred blocks show exact fractional percentages',()=>{
  for(const n of [0,8,13.5,51.1,99.9,100]){
    const p=pixels(n);
    assert.equal(p.length,100);
    assert.equal(p.reduce((a,b)=>a+b,0),Math.round(n*100));
    assert.ok(p.every(k=>k>=0&&k<=100));
  }
});
test('rounded changes are signed percentage points. Missing home access stays absent',()=>{
  assert.equal(gap(44.4,39.9),4.5);
  assert.equal(gap(83.5,91.1),-7.6);
  assert.equal(gap(0,0),0);
  assert.equal(gap(...data.home.NU.computer),null);
  assert.equal(gap(data.home.CA.internet[1],data.home.CA.internet[0]),18.7);
  assert.equal(rank(age.series.music.values,'high')[0][0],'16');
  assert.equal(rank(age.series.music.values,'low')[0][0],'56');
  assert.equal(differences(age.series,'16','56')[0].diff,60.5);
});
test('source flags, populations and CSV precision',()=>{
  const csv=exportCsv(pc);
  assert.match(csv,/"Prince Edward Island","Writing computer code",.*,"8","true"/);
  assert.equal(csv.split('\r\n').filter(Boolean).length,1+Object.keys(pc.series).length*Object.keys(pc.groups).length);
  assert.match(scope(hours),/computer time/);
  assert.match(scope(opinions),/agreed/);
  assert.match(scope(web),/Internet users/);
});
test('quiz never mixes tables, includes a tie or uses a flagged value',()=>{
  for(let i=0;i<30;i++){
    const q=questionSet(data.views,5,()=>i/30);
    assert.equal(q.length,5);
    assert.equal(new Set(q.map(x=>x.id)).size,5);
    for(const {pair,id,group,diff} of q){
      assert.ok(diff>=5&&diff<=24);
      for(const [key,row] of pair){
        assert.equal(row,data.views[id].series[key]);
        assert.ok(!row.flags.includes(group));
      }
    }
  }
  assert.deepEqual(questionSet({},5),[]);
});

test('household comparisons stay in the selected year and keep URLs compatible',()=>{
  const link='#view=connection&activity=buy&left=LH&right=HL&year=2002';
  const state=readLink(data,link,start);
  const view=viewFor(data,state);
  assert.equal(state.year,'2002');
  assert.equal(view.series.buy.values.LH,32.9);
  assert.equal(view.series.buy.values.HL,30.1);
  assert.match(scope(view),/households/);
  assert.equal(readLink(data,link+'&year=1900',start).year,'2003');
  assert.equal(readLink(data,'#view=web&year=2001',start).year,undefined);
  assert.deepEqual(trend(view.series.buy,view.years,'LH','HL').map(t=>t.diff),[6.9,2.8,5]);
  assert.deepEqual(trend(view.series.leisure,view.years,'LH','HL').map(t=>t.diff),[2.4,0.1,-1.4]);
  assert.equal(viewFor(data,selection(data,{...state,year:'2003'},start)).series.buy.values.LH,37.6);
  assert.equal(view.series.buy.values.LH,32.9);
  const csv=exportCsv(view);
  assert.equal(csv.split('\r\n').filter(Boolean).length,88);
  assert.match(csv,/"2001","Broadband · high use","Made an online purchase",.*"37.4",.*t030-eng/);
  assert.match(csv,/"2003","Dial-up · low use","Share of online households",.*"26.2",.*t028-eng/);
  assert.equal(csv.includes('undefined'),false);
});
test('a custom connection measure appears in year comparisons',()=>{
  const custom=structuredClone(data);
  custom.views.connection.series.example={...custom.views.connection.series.email,label:'Extra'};
  const state=selection(custom,{view:'connection',activity:'example',year:'2001'},start);
  assert.equal(viewFor(custom,state).series[state.activity].values.all,95.4);
  assert.equal(questionSet({connection:custom.views.connection},5).length,0);
});
