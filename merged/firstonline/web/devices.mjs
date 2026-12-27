import {gap} from './model.mjs';

// A tile for every subnational estimate. Coordinates are schematic.
export const places = {
  YT:[1,1], NT:[2,1], NU:[3,1], NL:[7,1],
  BC:[1,2], AB:[2,2], SK:[3,2], MB:[4,2], QC:[6,2], PE:[7,2],
  ON:[5,3], NB:[6,3], NS:[7,3]
};
export const defaults = {place:'NU',first:'fax',second:'mobile'};

export function matches(view) {
  const ids = Object.keys(view.series);
  const pairs = ids.flatMap((k,i)=>ids.slice(i+1).map(l=>[k,l]));
  return pairs.map(pair=>pair.includes(defaults.first) && pair.includes(defaults.second)
    ? [defaults.first,defaults.second] : pair);
}

export function decode(view,hash) {
  const params=new URLSearchParams(hash.replace(/^#/,''));
  const pairs=matches(view);
  const pair=pairs.find(p=>p.join('-')===params.get('pair')) ||
    pairs.find(p=>p[0]===defaults.first && p[1]===defaults.second) || pairs[0];
  const ids=Object.keys(view.groups).filter(k=>k!=='CA');
  const place=ids.includes(params.get('map'))?params.get('map'):
    ids.includes(defaults.place)?defaults.place:ids[0];
  const mode=['answer','all'].includes(params.get('mode')) && params.get('map')===place &&
    params.get('pair')===pair.join('-') ? params.get('mode'):'play';
  return {pair,place,mode};
}
export const encode=(pair,place,mode)=>'#'+new URLSearchParams({map:place,pair:pair.join('-'),mode});

export function compare(view,pair) {
  return Object.entries(view.groups).filter(([key])=>key!=='CA').map(([key,name])=>{
    const values=pair.map(k=>view.series[k].values[key]);
    const diff=gap(...values);
    return {key,name,values,diff,win:diff==null ? null : diff===0 ? 'tie' : pair[diff>0 ? 0:1]};
  });
}

export function tally(rows,pair) {
  return [...pair,'tie'].map(k=>rows.filter(r=>r.win===k).length);
}
export function nextPlace(rows,place,answered) {
  const i=rows.findIndex(r=>r.key===place);
  return [...rows.slice(i+1),...rows.slice(0,i)]
    .find(r=>r.win!=null && !answered.has(r.key))?.key;
}
