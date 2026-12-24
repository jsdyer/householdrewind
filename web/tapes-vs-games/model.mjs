// A complete distribution has six rounded percentages. All zeros can be a missing series.
export function profile(values) {
  const total = values.reduce((s,row)=>s+(row?.[0]??0),0);
  const absent = !total || values.some(row=>row===null);
  return {absent, total, valid:!absent && Math.abs(total-100)<=3};
}
export function compare(data,band) {
  const profiles=[profile(data.slice(0,6)),profile(data.slice(6))];
  const pair=[data[band],data[band+6]];
  const shares=pair.map((v,i)=>profiles[i].absent?null:v[0]);
  const [a,b]=shares;
  const winner=profiles.every(p=>p.valid)?a===b?'tie':a>b?'vcr':'games':null;
  return {profiles,shares,pair,winner};
}
export const options=(groups,key)=>[...new Set(groups.map(g=>g[key]))].sort();
