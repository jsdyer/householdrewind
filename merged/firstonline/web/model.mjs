// All selections are allowlisted against this edition of the survey.
export function selection(data, opts, start) {
  const choose = (obj, requested, fallback) => Object.hasOwn(obj,requested) ? requested :
    Object.hasOwn(obj,fallback) ? fallback : Object.keys(obj)[0];
  const view = choose(data.views, opts.view, start.view);
  const {series,groups} = data.views[view];
  const left = choose(groups, opts.left, start.left);
  let right = choose(groups, opts.right, start.right);
  if (left === right) right = Object.keys(groups).filter(c => c !== left).at(-1);
  const {years}=data.views[view];
  const year=years?.includes(opts.year) ? opts.year : years?.at(-1);
  return {view,...(years ? {year} : {}),activity:choose(series,opts.activity,start.activity),left,right,
          region:choose(data.home,opts.region, Object.hasOwn(data.home,left) ? left : 'CA'),
          access:opts.access === 'computer' ? 'computer' : 'internet'};
}
export function readLink(data, hash, start) {
  const opts = Object.fromEntries(new URLSearchParams(hash.replace(/^#/,'')));
  return selection(data,opts,start);
}
export function gap(a,b) {
  if (a == null || b == null) return null;
  return (Math.round(a*10)-Math.round(b*10))/10;
}
export function differences(series,left,right) {
  return Object.entries(series).map(([id,row]) => ({
    ...row,id,diff:Math.abs(gap(row.values[left],row.values[right]))
  })).sort((a,b)=>b.diff-a.diff);
}
export function rank(values,mode) {
  const all=Object.entries(values);
  if (mode==='original') return all;
  return all.sort((a,b)=>(mode==='high'?-1:1)*(a[1]-b[1]));
}
export function pixels(value) {
  return Array.from({length:100},(_,i)=>Math.max(0,Math.min(100,Math.round((value-i)*100))));
}
export function scope(view) {
  if (view.years) return 'Share within each group of Canadian households online at home in a typical month';
  if (view.table===10) return 'Share of '+view.base+' who agreed';
  if (view.table===7) return 'Home computer time · '+view.base+' in a typical month';
  return 'Share of '+view.base+' in a typical month';
}
export function exportCsv(view) {
  if(view.years) {
    const lines=[['year','group','measure','population','percent','source']];
    for(const item of [...Object.values(view.series), view.mix]){
      for(const year of view.years){
        for(const [key,value] of Object.entries(item.byYear[year])){
          const base=item===view.mix?'All Canadian households using the Internet at home in a typical month':scope(view);
          lines.push([year,view.groups[key],item.label,base,value,item.source]);
        }
      }
    }
    return encodeCsv(lines);
  }
  const lines=[['year','group','measure','population','percent','lower_reliability','source']];
  for (const item of Object.values(view.series)) {
    for (const [key,label] of Object.entries(view.groups)) {
      lines.push([2003,label,item.label,scope(view),item.values[key],item.flags.includes(key),view.source]);
    }
  }
  return encodeCsv(lines);
}
function encodeCsv(lines){
  return lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}

// Draw only within one table and population. Remove flagged estimates.
// Each round uses a different body of evidence when enough tables exist.
export function questionSet(views, count, random=Math.random) {
  const available = [];
  for(const [id, view] of Object.entries(views)) {
    // Keep this quiz within the 2003 individual survey.
    if(view.table===10 || view.years)continue;
    const questions=[];
    for(const [group,name] of Object.entries(view.groups)) {
      const rows=Object.entries(view.series).filter(([,r])=>!r.flags.includes(group));
      for(let i=0;i<rows.length;i++) {
        for(let j=0;j<i;j++) {
          const [a,b]=[rows[i],rows[j]];
          const diff=Math.abs(gap(a[1].values[group],b[1].values[group]));
          if(diff>=5&&diff<=24)questions.push({id,name,group,diff,pair:[a,b]});
        }
      }
    }
    if(questions.length)available.push(questions);
  }
  const result=[];
  while(available.length&&result.length<count) {
    const [choices]=available.splice(Math.floor(random()*available.length),1);
    const q=choices[Math.floor(random()*choices.length)];
    if(random()<.5)q.pair.reverse();
    result.push(q);
  }
  return result;
}

// Keep the household survey separate. Each measure uses a different source
// table, and only the selected year's shares belong in the comparison.
export function withConnections(survey,connections) {
  const connection={...connections,title:'Dial-up vs broadband · 2001–03'};
  return {...survey,views:{...survey.views,connection}};
}
export function viewFor(data,state) {
  const view=data.views[state.view];
  if(!view.years)return view;
  const series={};
  for(const [key,item] of Object.entries(view.series)) {
    series[key]={...item,values:item.byYear[state.year],flags:[]};
  }
  return {...view,series};
}
export function trend(item,years,left,right) {
  return years.map(year=>{
    const a=item.byYear[year][left],b=item.byYear[year][right];
    return {year,a,b,diff:gap(a,b)};
  });
}
