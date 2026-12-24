import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {code,topics,matchYear} from '../web/model.mjs';
import {milestoneLink,passes,provinceRows,questionDeck,readMilestone,threshold,timeline} from '../web/milestones.mjs';

const read=k=>JSON.parse(readFileSync(new URL('../web/'+k+'.json',import.meta.url)));
const spec=read('presets'),db=spec.tables.map(read),[old,modern]=db;
const config=spec.milestones, open=hash=>readMilestone(db,config,hash);
const example='#milestone=2002&g=1&a=24&above=50';

test('2002 milestone uses two original records and a separate published national total',()=>{
  const {state,guess}=open(example);
  assert.equal(guess,false);
  const {first,prior,evidence,choices}=timeline(old,state);
  assert.equal(first.vector,'v28469596');
  assert.deepEqual([prior.y,prior.n,prior.record],[2001,49.9,9874]);
  assert.deepEqual([first.y,first.n,first.record],[2002,54.5,12602]);
  assert.deepEqual(evidence,[prior,first]);
  assert.equal(choices.length,3);
  assert(choices.includes(first.y));
  const houses=provinceRows(old,state,config.provinces);
  assert.deepEqual(houses.filter(o=>passes(o,state)).map(o=>o.abbr),['BC','AB','ON']);
  assert.equal(houses.length,10);
  assert.equal(milestoneLink(old,state),example);
  const challenge=milestoneLink(old,state,true);
  assert(!challenge.includes('2002'));
  assert.deepEqual(open(challenge),open(''));
  assert.equal(open(example+'&guess=1').guess,true);
});

test('equality, missing, first and sparse observations have distinct meanings',()=>{
  const computers=open('#milestone=1999&g=1&a=23&above=50').state;
  const result=timeline(old,computers);
  assert.equal(result.focus.n,50);
  assert.equal(result.first.y,2000);
  const landline=open('#milestone=2010&g=1&a=59&below=50').state;
  const curve=timeline(modern,landline);
  assert.equal(curve.focus.n,null);
  assert(!passes(curve.focus,landline));
  assert.deepEqual([curve.prior.y,curve.first.y],[2019,2021]);
  const sparse=open('#milestone=2023&g=1&a=63&above=50&guess=1');
  assert.equal(sparse.guess,false);
  assert.equal(timeline(modern,sparse.state).first.y,2023);
  assert.equal(timeline(modern,sparse.state).prior,undefined);
  assert.equal(timeline(modern,{...landline,limit:0}).first,undefined);
  assert.equal(timeline(old,{...computers,g:'29',a:'24',y:2009}).focus.status,'F');
});

test('expanded quiz cards stay unique, published and inside the original survey',()=>{
  const richer=structuredClone(config);
  richer.rounds=100;
  richer.cards.push([1997,23,'above',60]);
  const deck=questionDeck(db,richer,open('').state,()=>0);
  assert.equal(deck.length,richer.cards.length);
  assert.equal(new Set(deck.map(o=>milestoneLink(matchYear(db,o.y),o,true))).size,deck.length);
  for(const state of deck){
    const table=matchYear(db,state.y);
    const {prior,first,choices}=timeline(table,state);
    assert(!passes(prior,state));
    assert(passes(first,state));
    assert.equal(choices.length,3);
    assert(choices.includes(first.y));
    assert(choices.every(y=>table.years.includes(y)));
  }
  assert.equal(code(modern),'11100228');
  assert.equal(provinceRows(modern,open('#milestone=2010&g=1&a=39&above=50').state,config.provinces)[0].g,'13');
});

test('every percentage series has a usable timeline and normalizes invalid fragments',()=>{
  assert.equal(threshold('49.9'),49.9);
  assert.equal(threshold('0'),0);
  for(const bad of ['-1','100.01','-0.1','70.33','','NaN','Infinity'])assert.equal(threshold(bad),null);
  assert.deepEqual(open('#milestone=1776&g=__proto__&a=foo&above=-2').state,open('').state);
  for(const table of db){
    for(const g of Object.keys(table.geo)){
      for(const a of topics(table,'1')){
        const state={...open('').state,g,a,y:table.years.at(-1)};
        const {rows,first,choices}=timeline(table,state);
        assert.equal(rows.length,table.years.length);
        assert.equal(first,rows.find(o=>o.n!==null && o.n>50));
        if(choices.length)assert(choices.includes(first.y));
      }
    }
  }
});
