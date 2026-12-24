import {compare,options} from './model.mjs';
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
};
const p=new URLSearchParams(location.hash.slice(1));
const ids=['geo','year','sex','age'];
const picks=['vcr','tie','games'];
const fmt=v=>v===null?'Unavailable':v+'%';
let db, pool, group, band, result, score=0, attempts=0;
const scored=new Set();
function menu(id,values,current){
  $(id).replaceChildren(...values.map(s=>new Option(s,s)));
  if(values.includes(current)) $(id).value=current;
}
function years(wanted){
  const choices=options(db.groups.filter(g=>g[0]===$('geo').value),1);
  menu('year',choices,choices.includes(wanted)?wanted:choices.at(-1));
}
function stack(n,cls){
  const div=make('span',undefined,'stack '+cls);
  div.append(make('em',fmt(n)));
  for(let j=0;j<n;j+=5){
    const mark=make('i');
    mark.setAttribute('aria-hidden','true');
    mark.style.setProperty('--cut',Math.max(0,5-n+j)*20+'%');
    div.append(mark);
  }
  return div;
}
function sources(){
  $('evidence').textContent=group.slice(0,4).join(' · ')+' · '+db.bands[band]+' · 13100193.csv · '+
    result.pair.map((r,i)=>{
      const name=i?'Play computer games':'Watch VCR movies';
      const source=r?' (row '+r[2]+', '+r[1]+')':' (no row)';
      return name+' '+fmt(result.shares[i])+source;
    }).join(' · ');
}
function reveal(pick=null){
  const {winner,shares,profiles}=result;
  const key=JSON.stringify([...group.slice(0,4),band]);
  let verdict='';
  if(!winner){
    verdict=profiles.map((pr,i)=>{
      const subject=i?'Games':'VCR movies';
      if(pr.absent) return subject+' unavailable.';
      return pr.valid?'':subject+' total '+pr.total+'%. Check the source before using these figures.';
    }).join(' ')+' No points for this group.';
  }else{
    if(pick){
      verdict=winner===pick?'You got it! ':winner==='tie'?'A tie! ':'Other way around. ';
      if(!scored.has(key)){
        score+=Number(pick===winner);
        attempts++;
      }else verdict+='Practice round. ';
    }
    scored.add(key);
    verdict+='VCR movies '+fmt(shares[0])+' · Computer games '+fmt(shares[1])+'.';
  }
  $('result').textContent=verdict;
  $('score').textContent='Score '+score+' / '+attempts;
  for(const id of picks){
    $(id).disabled=true;
    $(id).setAttribute('aria-pressed',String(pick===id));
  }
  $('unveil').hidden=true;
  $('distribution').hidden=false;
  $('caption').textContent=group.slice(0,4).join(' · ')+' · share of surveyed students';
  $('bars').replaceChildren();
  db.bands.forEach((label,i)=>{
    const row=make('button',undefined,'row');
    const [a,b]=compare(group[4],i).shares;
    row.append(stack(a,'vcr'),make('span',label),stack(b,'games'));
    row.setAttribute('aria-label',label+', VCR movies '+fmt(a)+', games '+fmt(b));
    row.setAttribute('aria-pressed',String(band===i));
    row.onclick=()=>{
      $('band').value=label;
      load(true);
      $('bars').children[i].focus({preventScroll:true});
    };
    $('bars').append(row);
  });
  sources();
  updateLink(true);
}
function updateLink(open){
  const state=new URLSearchParams(ids.map(id=>[id,$(id).value]));
  state.set('band',band);
  if(open)state.set('show','1');
  history.replaceState(null,'','#'+state);
}
function load(open=false){
  group=db.groups.find(g=>ids.every((id,i)=>g[i]===$(id).value));
  band=$('band').selectedIndex;
  result=compare(group[4],band);
  $('group').textContent=group.slice(0,4).join(' · ');
  $('prompt').textContent=band===0?'Which activity did more students skip entirely?':
    'Which activity did more students report for '+db.bands[band].toLowerCase()+' per week?';
  $('result').textContent='';
  $('distribution').hidden=true;
  $('unveil').hidden=false;
  $('evidence').textContent=group.slice(0,4).join(' · ')+' · '+db.bands[band]+' · Select a side or see all hours to inspect the survey rows.';
  for(const id of picks){$(id).disabled=false;$(id).setAttribute('aria-pressed','false');}
  if(!result.winner || open) reveal();
  else updateLink(false);
}
function random(){
  const g=pool[Math.floor(Math.random()*pool.length)];
  $('geo').value=g[0];
  years(g[1]);
  $('sex').value=g[2];
  $('age').value=g[3];
  $('band').selectedIndex=Math.floor(Math.random()*db.bands.length);
  load();
  $('vcr').focus();
}
fetch('./survey.json').then(r=>r.json()).then(data=>{
  db=data;
  pool=db.groups.filter(g=>compare(g[4],0).winner);
  const geos=options(db.groups,0);
  menu('geo',geos,geos.includes(p.get('geo'))?p.get('geo'):'Canada');
  years(p.get('year')||'1998');
  menu('sex',options(db.groups,2),p.get('sex')||'Males');
  menu('age',options(db.groups,3),p.get('age')||'13 years');
  menu('band',db.bands,db.bands[p.get('band')]||db.bands.at(-1));
  for(const id of [...ids,'band']) $(id).onchange=()=>{
    if(id==='geo') years($('year').value);
    load();
  };
  for(const id of picks) $(id).onclick=()=>reveal(id);
  $('unveil').onclick=()=>reveal();
  $('next').onclick=random;
  load(p.get('show')==='1');
  $('game').disabled=false;
  $('game').setAttribute('aria-busy','false');
}).catch(()=>{$('game').setAttribute('aria-busy','false');$('error').textContent='The survey did not load. Use the original file below.';});
