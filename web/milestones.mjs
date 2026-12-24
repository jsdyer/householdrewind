import {keyGeo,matchYear,observation,topics} from './model.mjs';

// Published percentages have one decimal place. Equality never counts as passing.
export function passes(row, state) {
  return row.n !== null && (state.direction === 'below' ? row.n < state.limit : row.n > state.limit);
}

export function threshold(value) {
  const n=Number(value);
  return String(value??'').trim() && Number.isInteger(n*10) && n>=0 && n<=100 ? n : null;
}

export function timeline(t,state) {
  const rows=t.years.map(y=>observation(t,state.g,state.a,1,y));
  const numeric=rows.filter(o=>o.n!==null);
  const i=numeric.findIndex(o=>passes(o,state));
  const first=numeric[i], prior=numeric[i-1];
  const focus=rows.find(o=>o.y===state.y);
  const evidence=rows.filter(o=>o===focus || o===first || o===prior);
  const choices=[];
  // Use a nearby observation on each side if possible, otherwise slide the window.
  if(prior && numeric.length>=3) {
    const start=Math.max(0,Math.min(i-(Number(state.a)+Number(state.g)+Math.floor(state.limit)+1)%3,numeric.length-3));
    choices.push(...numeric.slice(start,start+3).map(o=>o.y));
  }
  return {rows,numeric,first,prior,focus,evidence,choices};
}

export function provinceRows(t,state,codes) {
  return Object.entries(codes).map(([abbr,geo])=>{
    const g=keyGeo(t,geo);
    if(!g)return null;
    return {...observation(t,g,state.a,1,state.y),abbr};
  }).filter(Boolean);
}

export function readMilestone(db,config,hash) {
  const params=new URLSearchParams(hash.replace(/^#/,''));
  const [start,,dir,level]=config.cards[0];
  const t=matchYear(db,+params.get('milestone')) || matchYear(db,start);
  const area=params.get('g'), topic=params.get('a');
  const g=Object.hasOwn(t.geo,area)?area:'1';
  const list=topics(t,'1');
  const fromCard=config.cards.find(([y])=>t.years.includes(y));
  const a=list.includes(topic)?topic:String(fromCard?.[1]??list[0]);
  const direction=params.has('below')?'below':params.has('above')?'above':dir;
  const limit=threshold(params.get(direction))??level;
  const year=+params.get('milestone');
  const y=t.years.includes(year)?year:t.years[0];
  const state={y,g,a,direction,limit};
  return {state,guess:(!params.has('milestone')||params.get('guess')==='1') && !!timeline(t,state).choices.length};
}

export function milestoneLink(t,state,guess=false) {
  const {g,a,direction,limit}=state;
  // Use the edition start in a challenge URL so the answer and visitor guesses stay out of it.
  return '#'+new URLSearchParams({milestone:guess?t.years[0]:state.y,g,a,[direction]:limit,...(guess?{guess:1}:{})});
}

export function questionDeck(db,config,opening,random=Math.random) {
  const key=state=>milestoneLink(matchYear(db,state.y),state,true);
  const seen=new Set([key(opening)]), others=[];
  for(const [y,item,direction,limit] of config.cards) {
    const state={y,g:'1',a:String(item),direction,limit};
    const table=matchYear(db,y);
    if(!table || !topics(table,'1').includes(state.a) || threshold(limit)===null ||
      !['above','below'].includes(direction) || !timeline(table,state).choices.length)
      throw Error('Check milestone preset for '+y+' / '+item);
    if(!seen.has(key(state)))others.push(state);
    seen.add(key(state));
  }
  for(let i=others.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [others[i],others[j]]=[others[j],others[i]];
  }
  return [{...opening},...others].slice(0,config.rounds);
}
