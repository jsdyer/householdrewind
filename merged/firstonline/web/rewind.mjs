import data from './rewind-data.mjs';

function homeLink(area, year, row) {
  return '../#' + new URLSearchParams({milestone:year,g:area.g,a:row.item,above:50});
}

export function forHouseholds(name, year, computers) {
  const match = Object.entries(data.areas).find(([,v]) => v.name === name);
  if (!match) return null;
  const [region, area] = match;
  const access = computers ? 'computer' : 'internet';
  const years = Object.keys(area[access]);
  if (!years.length) return null;
  const focus = years.sort((a,b) => Math.abs(a-year) - Math.abs(b-year))[0];
  const row = area[access][focus];
  const params = new URLSearchParams({region,access,focus,activity:'email',left:region,right:region==='CA'?'BC':'CA'});
  return {
    title: name+' · '+focus+' · '+(computers?'Home computers':'Home Internet'),
    people: row.people.toFixed(1)+'% of people aged '+(focus==='2000'?'15+':'16+')+' had access at home.',
    households: row.households+'% of households '+(computers?'had a home computer.':'used the Internet at home.'),
    note: region==='CA' && focus==='2003' ? 'The household survey includes territories. The individual survey excludes them.' : '',
    href: './firstonline/#'+params,
    source: data.source, reference: row.vector+' · CSV row '+row.record, table: data.table
  };
}

export function forPeople(region, access) {
  const area = data.areas[region];
  if (!area || !['internet','computer'].includes(access)) return [];
  return Object.entries(area[access]).map(([year,row]) => ({
    year, href:homeLink(area,year,row),
    label:area.name+' · '+year+' · '+row.households+'% of households '+
      (access==='computer'?'had a home computer':'used the Internet at home')
  }));
}
