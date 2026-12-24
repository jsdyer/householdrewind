// The stable series key inside a table is the publisher's coordinate.
// Keep the reported string and scale even for estimates that look like integers.
export const code = table => table.id.replaceAll('-', '').slice(0,8);
export const span = table => table.years[0]+'–'+table.years.at(-1);
export const matchYear = (db, y) => db.find(t=>t.years.includes(+y));
export const forGeo = (db, name) => db.filter(t=>Object.values(t.geo).includes(name)).flatMap(t=>t.years);
export const keyGeo = (t, name) => Object.keys(t.geo).find(g=>t.geo[g]===name);
export const label = (spec, t, a) => spec.editions[code(t)].short[a] ||
  t.items[a].replace(/^Households having (an? )?/i,'').replace(/^./,s=>s.toUpperCase());
export function selection(spec,t,y,g='1'){
  const sets = spec.editions[code(t)].sets;
  return sets.filter(([since])=>since<=y).at(-1).slice(1).map(a=>observation(t,g,a,1,y));
}
export function unit(t,stat,a){
  if (+stat===1) return '% of households';
  if (t.series['1.1.'+a]) return 'Households (thousands)';
  return ({1:'Households sampled',2:'All households (thousands)',3:'Average pre-tax income (CAD)',4:'People per household'})[a];
}
export function topics(t,stat,like=null){
  return Object.keys(t.items).filter(a=>t.series['1.'+stat+'.'+a] &&
    (!like || unit(t,stat,a)===unit(t,stat,like)));
}
export function observation(t,g,a,stat,y){
  const key = [g,stat,a].join('.');
  const [vector,scale,digits,rows] = t.series[key];
  const [raw,record,terminated=''] = rows[y] ?? ['',null];
  const n = raw!=='' && Number.isFinite(Number(raw)) ? Number(raw) : null;
  const status = n!=null ? '' : raw;
  const statusLabel = ({'':'No row','..':'Unavailable','F':'Unreliable'})[status];
  const display = n==null ? statusLabel : n.toLocaleString('en-CA',{
    minimumFractionDigits:digits, maximumFractionDigits:digits
  }) + (+stat===1?'%':'');
  return {g:String(g), a:String(a), stat:String(stat), y:+y, key, geo:t.geo[g], item:t.items[a],
    unit:unit(t,stat,a), vector, scale, digits, raw:n===null?'':raw, n, record, terminated, status, display};
}
export function pair(t,s){
  return t.years.map(y=>[observation(t,s.g,s.a,s.stat,y),
    ...(s.b?[observation(t,s.h,s.b,s.stat,y)]:[])]);
}
export function answer(db,question){
  const [y,a,b,detail]=question,t=matchYear(db,y);
  const parts=[a,b].map(k=>observation(t,1,k,1,y));
  if(parts.some(o=>o.n==null) || parts[0].n===parts[1].n) throw Error('Need two clear published estimates.');
  return {t,y,parts,detail,winner:parts[0].n>parts[1].n?0:1};
}
export function defaultPair(spec,t){
  const [a,b]=spec.editions[code(t)].pair;
  return {a:String(a), b:String(b),stat:'1'};
}
export function parseLink(db,spec,hash){
  const p=new URLSearchParams(hash.replace(/^#/,''));
  const mode=p.has('year')?'year':p.has('quiz')?'quiz':'room';
  let y=+p.get(mode), t=matchYear(db,y);
  if(!t){y=spec.initialYear;t=matchYear(db,y)}
  let g=p.get('g'),h=p.get('h'),stat=p.get('stat')??'1',a=p.get('a'),b=p.get('b');
  if(!Object.hasOwn(t.geo,g))g='1';
  if(!Object.hasOwn(t.geo,h))h=g;
  if(!['1','2'].includes(stat)||!topics(t,stat).includes(a)){
    ({a,b,stat}=defaultPair(spec,t));
  }
  if(!topics(t,stat,a).includes(b)|| (a===b&&g===h))b='';
  return {mode,y,g,h,stat,a,b};
}
export function serialize(s){
  if(s.mode==='quiz')return '#quiz';
  if(s.mode==='room')return '#room='+s.y+'&g='+s.g;
  const {y,g,h,a,b,stat}=s;
  return '#'+new URLSearchParams({year:y,g,a,b,...(h!==g&&b?{h}:{}),...(stat==='2'?{stat}:{})});
}
export function asCSV(t,rows){
  const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
  return [['Table','Release','CSV record (header = 1)','Year','Place','Statistic','Item','Vector',
           'Coordinate','Display unit','Value','Scale factor','Status','Terminated'],
    ...rows.flat().filter(o=>o.record!=null).map(o=>[t.id,t.released,o.record,o.y,o.geo,
      o.stat==='1'?'Percent of households reporting':'Estimated number of households reporting',
      o.item,o.vector,o.key,o.unit,o.raw,o.scale,o.status,o.terminated])]
      .map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}
function normalize(s){
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
export function searchIndex(db,spec){
  return db.flatMap(t=>Object.entries(t.series).map(([k,[vector,,,values]])=>{
    const [g,stat,a]=k.split('.');
    const years=Object.keys(values).map(Number);
    const name=label(spec,t,a),area=t.geo[g],units=unit(t,stat,a);
    const alias=(name.includes('VCR')?' VHS tape':'')+(name.includes('Cell')?' mobile':'')+
      (name.includes('Fibre')?' fiber':'');
    return {g,a,stat,vector,years,name,area,units,terms:normalize([name,alias,t.items[a],area,units,vector,...years].join(' '))};
  }));
}
export function search(index,query){
  const words=normalize(query).split(' ').filter(Boolean);
  return words.length?index.filter(x=>words.every(k=>x.terms.includes(k))):[];
}
