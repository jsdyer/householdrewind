import {milestones} from './milestone-view.mjs';
import {code,span,forGeo,keyGeo,matchYear,label,selection,observation,pair,topics,searchIndex,search,
  answer,defaultPair,parseLink,serialize,asCSV} from './model.mjs';

const $=id=>document.getElementById(id);
const el=(tag,txt='',cls='')=>{
  const node=document.createElement(tag);
  node.textContent=txt; node.className=cls; return node;
};
function link(txt,url){
  const a=el('a',txt);a.href=url;return a;
}
function button(txt,cb){
  const b=el('button',txt);b.type='button';b.onclick=cb;return b;
}
function options(id,map,value){
  const s=$(id);s.replaceChildren(...Object.entries(map).map(([k,v])=>new Option(v,k)));s.value=value;
}
const fmt=n=>n.toLocaleString('en-CA');
let spec,db,s,t,timer,round=0,score=0,shown=false;
const title=o=>label(spec,t,o.a);
const rowText=o=>o.record?'record '+fmt(o.record)+(o.status?' · '+o.status:'')+(o.terminated?' · t':''):'no row';
const sourceText=o=>o.vector+' · '+rowText(o);
const first=t=>t.years[0];
let index, milestonesView;

function source(id,table,parts){
  const box=$(id);
  const head=el('div','','row');
  head.append(link('Statistics Canada · '+table.id,table.page),
    link('Download '+code(table)+'.csv (ZIP)',table.url));
  const body=el('details');
  body.append(el('summary','Check the original records'));
  const list=el('ol');
  for(const o of parts){
    const item=el('li',o.y+' · '+o.geo+' · '+o.item+' · '+o.display+' · '+sourceText(o)+' · ');
    const sel={mode:'year',g:o.g,h:o.g,a:o.a,b:'',y:o.y,stat:o.stat};
    item.append(link('View series',serialize(sel)));list.append(item);
  }
  body.append(list,el('p','The CSV header is record 1. Vector IDs and survey years still identify rows if the publisher changes their order.'));
  box.replaceChildren(head,el('p',table.title+' · '+span(table)+' · Released '+table.released),body);
}

function caveats(table){
  return table===db[0]
    ? 'National coverage varies by year. From 2006, equipment reflects the interview date instead of December 31. Some local estimates are unavailable.'
    : 'The national figures cover the ten provinces. Internet categories can overlap from 2012. The survey ran every two years after 2017.';
}
function updateLink(){
  history.replaceState(null,'',serialize(s));
  $('share').replaceChildren();
}
function show(mode,hash){
  stop();
  s.mode=mode;
  $('milestone').hidden=mode!=='milestone';
  $('room').hidden=mode!=='room'; $('yearView').hidden=mode!=='year'; $('quiz').hidden=mode!=='quiz';
  for(const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  if(mode==='milestone')milestonesView.open(hash);
  if(mode==='room'){
    document.querySelector('#room .scene').prepend($('art'));
    room();
  }
  if(mode==='year') explorer();
  if(mode==='quiz') { updateLink(); quiz(); }
}
function openView(params={}){
  Object.assign(s,params);
  t=matchYear(db,s.y);
  show('year');
  $('measures').focus({preventScroll:true});
  $('measures').scrollIntoView({block:'start'});
}
function bar(o,fn,table=t){
  const b=button('',fn),track=el('span','','track'),fill=el('span','','fill');
  b.className='bar';b.title=o.item+' · '+sourceText(o);
  b.append(el('span',label(spec,table,o.a)),el('b',o.display));
  if(o.n!=null) fill.style.width=o.n+'%';else track.classList.add('gap');
  track.append(fill);b.append(track);
  return b;
}
function stop(){
  milestonesView?.stop();
  clearInterval(timer);timer=null;$('play').textContent='▶︎ Play';
}
function stepBy(n){
  const years=forGeo(db,t.geo[s.g]);
  const i=years.indexOf(s.y)+n;
  if(i>=0&&i<years.length) setYear(years[i]);
  if(i>=years.length-1)stop();
}
function setYear(y){
  const next=matchYear(db,y);
  if(t!==next){
    const g=keyGeo(next,t.geo[s.g])??'1';
    t=next;Object.assign(s,defaultPair(spec,t),{g,h:g});
  }
  s.y=y;room();
}
function room(){
  const name=t.geo[s.g],years=forGeo(db,name),i=years.indexOf(s.y);
  const year=$('year');year.max=years.length-1;year.value=i;
  year.setAttribute('aria-valuetext',s.y);
  $('stamp').textContent=$('display').textContent=s.y;
  $('ticks').replaceChildren(...[0,1,2,3,4].map(n=>{
    const i=Math.round(n*(years.length-1)/4);
    const tick=el('span',years[i]);
    tick.style.left=100*i/(years.length-1)+'%';
    return tick;
  }));
  $('back').disabled=i===0;$('next').disabled=i===years.length-1;
  const stage=$('art');stage.dataset.age=s.y<2001?'tape':s.y<2010?'disc':s.y<2017?'digital':'stream';
  $('channel').textContent=s.y<2001?'◀◀ REWIND':s.y<2010?'DVD  •  01':s.y<2017?'HDMI  1':'▶ STREAM';
  const locations=Object.fromEntries(db.flatMap(group=>Object.values(group.geo)).map(v=>[v,v]));
  options('place',locations,name);
  const parts=selection(spec,t,s.y,s.g);
  $('tape').textContent='Tape '+(db.indexOf(t)+1)+' / 2   ·   '+span(t);
  $('roomTitle').textContent=s.y+' · % of households';
  $('bars').replaceChildren(...parts.map((o,i)=>bar(o,()=>{
    const second=parts[i===0?1:0];
    openView({a:o.a,b:second.a,h:s.g,stat:'1'});
  })));
  $('roomNote').textContent='Illustrated room · Slider steps through survey years for '+name+'. '+
    (years.length===t.years.length?'Only this edition lists this area. ':'The survey changed in 2010. ')+caveats(t);
  const story=$('story');
  story.replaceChildren();
  if(t===db[0] && s.g==='1' && s.y<=2000){
    const [vcr,net]=parts;
    const gap=vcr.n-net.n;
    const y=gap>0?1999:1997;
    if(vcr.n!=null&&net.n!=null&&gap!==0){
      const lead=gap>0?'Two or more VCRs':'Internet use at home';
      story.append(el('p',lead+' led by '+Math.abs(gap).toFixed(1)+' percentage points in '+s.y+'.'),
                   button('See the flip in '+y+' →',()=>{stop();setYear(y)}));
    }
  }
  story.hidden=!story.childElementCount;
  source('roomSource',t,parts);updateLink();
}
function setPlace(name){
  const candidates=db.filter(x=>keyGeo(x,name));
  const table=candidates.includes(t)?t:candidates[0];
  if(table!==t){
    Object.assign(s,defaultPair(spec,table));
    s.y=table.years.reduce((best,y)=>Math.abs(y-s.y)<Math.abs(best-s.y)?y:best);
    t=table;
  }
  s.g=s.h=keyGeo(t,name);room();
}

function explorer(){
  options('edition',Object.fromEntries(db.map(x=>[code(x),span(x)+' · '+(x===db[0]?'Original':'Redesigned')])),code(t));
  $('stat').value=s.stat;
  options('g',t.geo,s.g);options('h',t.geo,s.h);
  const choices=topics(t,s.stat);
  if(!choices.includes(s.a))s.a=choices[0];
  const compared=topics(t,s.stat,s.a).filter(b=>b!==s.a||s.g!==s.h);
  if(!compared.includes(s.b))s.b='';
  const names=list=>Object.fromEntries(list.map(a=>[a,label(spec,t,a)]));
  options('a',names(choices),s.a);
  const second=$('b');
  second.replaceChildren(new Option('No comparison',''),...compared.map(b=>new Option(label(spec,t,b),b)));
  second.value=s.b;
  $('quick').replaceChildren(button('Halifax vs Vancouver',()=>openView({y:2005,g:'17',h:'28',a:'24',b:'24',stat:'1'})),
    button('VCR vs DVD',()=>openView({y:2006,g:'1',h:'1',a:'20',b:'43',stat:'1'})),
    button('Fibre vs dial-up',()=>openView({y:2023,g:'1',h:'1',a:'62',b:'40',stat:'1'})));
  const rows=pair(t,s);
  const max=s.stat==='1'?100:Math.max(1,...rows.flat().map(o=>o.n||0));
  $('axis').textContent=rows[0][0].unit+' · '+span(t);
  $('max').textContent='Scale   0 – '+fmt(max);
  $('spacing').textContent='Choose a year to see its figures. Columns mark survey years, with equal spacing between surveys. A dash means no published value.';
  const marks=rows.map(parts=>{
    const y=parts[0].y;
    const b=button('',()=>{s.y=y;selectYear(rows)});
    b.className='mark';b.dataset.y=y;
    const descr=y+' · '+parts.map(o=>o.geo+' · '+title(o)+' '+o.display).join(' / ');
    b.title=descr;b.setAttribute('aria-label',descr);
    const pair=el('span','','stacks');
    parts.forEach((o,i)=>{
      const block=el('span',o.n===null?'–':'','stack '+(i?'second':'first'));
      if(o.n!=null)block.style.height=100*o.n/max+'%';
      else block.classList.add('missing');
      pair.append(block);
    });
    b.append(pair,el('span',String(y).slice(-2),'date'));
    return b;
  });
  $('chart').replaceChildren(...marks);
  const headers=el('tr'),table=el('table');
  headers.append(el('th','Year'));
  rows[0].forEach((_,i)=>headers.append(el('th',(i?'B':'A')+' · Figure / CSV record')));
  const head=el('thead');head.append(headers);table.append(head);
  const body=el('tbody');
  for(const parts of rows){
    const tr=el('tr'),th=el('th');th.append(link(parts[0].y,serialize({...s,y:parts[0].y})));tr.append(th);
    for(const o of parts)tr.append(el('td',o.display+' · '+rowText(o)));
    body.append(tr);
  }
  table.append(body);$('sheet').replaceChildren(table);
  $('compareNote').textContent=caveats(t)+' Counts use the source scale shown on the chart. Categories can overlap.';
  selectYear(rows);
}
function selectYear(rows){
  const parts=rows.find(r=>r[0].y===s.y);
  $('measures').replaceChildren(...parts.map((o,i)=>{
    const chip=el('div','',i?'b':'a');
    chip.append(el('span',(i?'B':'A')+' · '+o.geo+' · '+title(o)),el('b',o.display));return chip;
  }));
  for(const b of $('chart').children)b.setAttribute('aria-pressed',String(+b.dataset.y===s.y));
  $('evidence').replaceChildren(el('h3',s.y+' · '+parts[0].unit),...parts.map((o,i)=>{
    const p=el('p');p.append(el('b',(i?'B':'A')+' · '+o.display+' · '),o.geo+' · '+o.item+' · ',link(sourceText(o),t.url));
    return p;
  }));
  if(s.stat==='1'&&parts.length===2&&parts.every(o=>o.n!==null)){
    const gap=parts[0].n-parts[1].n;
    $('evidence').append(el('p',gap===0?'The two estimates are equal.':
      (gap>0?'A':'B')+' leads by '+Math.abs(gap).toFixed(1)+' percentage points in the published estimates. Small differences may reflect sampling variation.'));
  }
  source('compareSource',t,parts);updateLink();
}
function quiz(){
  const q=answer(db,spec.quiz[round]);
  const done=round===spec.quiz.length-1;
  $('quizYear').textContent=q.y;$('round').textContent='Track '+(round+1)+' of '+spec.quiz.length;
  $('score').textContent='Score '+score+' / '+spec.quiz.length;
  $('reveal').hidden=!shown;
  $('quizSource').hidden=!shown;
  const opts=q.parts.map((o,i)=>{
    const b=button(label(spec,q.t,o.a),()=>{
      if(shown)return;
      shown=true;
      if(i===q.winner)score++;
      const right=q.parts[q.winner];
      $('outcome').textContent=(i===q.winner?'Correct! ':'The higher estimate was ')+
        label(spec,q.t,right.a)+' at '+right.display+'.'+(done?' Final score '+score+' out of '+spec.quiz.length+'.':'');
      $('extra').textContent=q.detail;
      quiz();$('advance').focus({preventScroll:true});
    });
    if(shown){
      b.disabled=true;
      b.append(el('strong',o.display),el('small',sourceText(o)));
      if(i===q.winner)b.className='winner';
    }
    return b;
  });
  $('answers').replaceChildren(...opts);
  if(shown){
    source('quizSource',q.t,q.parts);
    $('advance').textContent=done?'Play again ↺':'Next question →';
    $('advance').onclick=()=>{
      shown=false;
      if(done){round=0;score=0}else round++;
      quiz();$('prompt').focus({preventScroll:true});
    };
    $('investigate').onclick=()=>openView({y:q.y,g:'1',h:'1',a:q.parts[0].a,b:q.parts[1].a,stat:'1'});
  }
}
function loadLink(){
  const hash=location.hash;
  s=parseLink(db,spec,hash);t=matchYear(db,s.y);
  show(!hash || hash.startsWith('#milestone=')?'milestone':s.mode,hash);
}
async function copy(fragment,message){
  stop();
  const url=new URL(fragment,location.href).href;
  const output=$('share');
  const trigger=document.activeElement;
  try{
    await navigator.clipboard.writeText(url);
    output.textContent=message;
    if(trigger?.matches('#saveChart,#shareCard,#sendGame,#copy')){
      const label=trigger.textContent;
      if(label!=='Copied!'){
        trigger.textContent='Copied!';
        setTimeout(()=>{trigger.textContent=label;},1600);
      }
    }
    return;
  }
  catch{
    const input=el('input');input.readOnly=true;input.value=url;input.setAttribute('aria-label','Copy this link');
    output.replaceChildren('Copy this link ',input);input.select();
  }
  output.scrollIntoView({block:'nearest'});
}
function connect(){
  milestonesView=milestones(db,spec,{$,el,button,options,link,copy,caveats,showSeries:openView,visitRoom:({y,g})=>{
    t=matchYear(db,y);
    Object.assign(s,defaultPair(spec,t),{g,h:g,y});
    show('room');
    $('modes').scrollIntoView();
  }});
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>show(b.dataset.mode));
  $('query').oninput=e=>{
    const term=e.target.value.trim(),box=$('hits');box.replaceChildren();
    if(!term)return;
    index??=searchIndex(db,spec);
    const hits=search(index,term);
    box.append(el('p',hits.length?(hits.length>8?'First 8 of '+fmt(hits.length)+' matches · Add a place, year or item to narrow it down.':fmt(hits.length)+' matches'):'No matching series. Try a place, an item or a vector ID.'));
    for(const x of hits.slice(0,8)){
      const y=x.years.find(v=>term.includes(String(v)))??(x.years.includes(s.y)?s.y:x.years.at(-1));
      box.append(button(x.name+' · '+x.area+' · '+x.units+' · '+x.years[0]+'–'+x.years.at(-1)+' · '+x.vector,()=>{
        e.target.value='';box.replaceChildren();
        openView({y,g:x.g,h:x.g,a:x.a,b:'',stat:x.stat});
      }));
    }
  };
  $('see').onclick=e=>{e.preventDefault();$('measures').scrollIntoView();$('measures').focus({preventScroll:true})};
  $('adjust').onclick=()=>{$('modes').scrollIntoView();$('a').focus({preventScroll:true})};
  $('toRoom').onclick=()=>{show('room');$('modes').scrollIntoView()};
  $('year').oninput=e=>{stop();setYear(forGeo(db,t.geo[s.g])[e.target.value])};
  $('back').onclick=()=>{stop();stepBy(-1)};
  $('next').onclick=()=>{stop();stepBy(1)};
  $('place').onchange=e=>{stop();setPlace(e.target.value)};
  $('play').onclick=()=>{
    if(timer)return stop();
    if($('next').disabled)setYear(forGeo(db,t.geo[s.g])[0]);
    timer=setInterval(()=>stepBy(1),1750);$('play').textContent='Ⅱ Pause';
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  $('edition').onchange=e=>{
    const next=db.find(x=>code(x)===e.target.value);
    const g=keyGeo(next,t.geo[s.g])??'1';
    openView({...defaultPair(spec,next),g,h:g,y:next===db[0]?first(next):next.years.at(-1)});
  };
  for(const key of ['stat','g','h','a','b'])$(key).onchange=e=>{
    const old=s[key];s[key]=e.target.value;
    if(key==='g'&&s.h===old)s.h=s.g;
    if(key==='h'&&s.h!==s.g)s.b=s.a;
    explorer();
  };
  $('download').onclick=()=>{
    const text=asCSV(t,pair(t,s));
    const url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}));
    const a=link('',url);a.download='household-rewind-'+code(t)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  $('copy').onclick=()=>copy(s.mode==='milestone'?milestonesView.fragment():serialize(s),
    s.mode==='quiz'?'Quiz link copied. Scores stay here.':'Link copied.');
  window.addEventListener('hashchange',()=>{
    if(!location.hash||/^#(year=|room=|quiz|milestone=)/.test(location.hash)){loadLink();$('modes').scrollIntoView()}
    else if(location.hash==='#sources'){stop();$('sources').open=true}
  });
  const notes=location.hash==='#sources';
  loadLink();
  if(s.mode==='year'&&innerWidth<761)$('measures').scrollIntoView();
  if(notes){$('sources').open=true;$('sources').scrollIntoView()}
  $('loading').hidden=true;$('modes').hidden=false;
}
async function get(key){
  const response=await fetch('./'+key+'.json');
  if(!response.ok)throw Error('Data unavailable');
  return response.json();
}
try{
  spec=await get('presets');db=await Promise.all(spec.tables.map(get));connect();
}catch(error){
  $('loading').textContent='The saved survey tables could not load. Reload the page or open the original data below.';
  console.error(error);
}
