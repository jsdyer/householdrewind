import {desktop} from './desktop.mjs';
import {forPeople} from './rewind.mjs';
import {readLink,selection,gap,differences,rank,pixels,scope,exportCsv,questionSet,withConnections,viewFor,trend} from './model.mjs';
const $ = id => document.getElementById(id);
const label = (id,value) => { $(id).textContent=value; };
const el = (name,cls='',text='') => {
  const node=document.createElement(name);
  node.className=cls;
  node.textContent=text;
  return node;
};
async function read(filename) {
  const response=await fetch('./data/'+filename+'.json');
  if (!response.ok) throw Error('Could not load '+filename);
  return response.json();
}
const pct = value => value==null ? '—' : value.toFixed(1)+'%';
const estimate = (item,key) => pct(item.values[key])+(item.flags.includes(key)?'*':'');
function select(id,record,value) {
  const entries=Object.entries(record).map(([key,name]) => new Option(name.title||name.label||name,key));
  $(id).replaceChildren(...entries);
  $(id).value=value;
}
function bar(value,cls) {
  const rail=el('span','rail');
  const fill=el('span','fill '+cls);
  fill.style.width=value+'%';
  rail.append(fill);
  return rail;
}
function setup(data,presets) {
  let state=readLink(data,location.hash,presets[0]);
  const current=()=>viewFor(data,state);
  const active=()=>current().series[state.activity];
  function writeURL() {
    const params=new URLSearchParams(state);
    if(state.view==='web') params.delete('view');
    const focus=new URLSearchParams(location.hash.slice(1)).get('focus');
    if(['2000','2003'].includes(focus)) params.set('focus',focus);
    history.replaceState(null,'','#'+params.toString());
    label('notice','');
    $('manual').hidden=true;
  }
  function change(opts,scroll=false) {
    state=selection(data,{...state,...opts},presets[0]);
    writeURL();
    render();
    if(scroll) {
      $('comparison').focus({preventScroll:true});
      $('comparison').scrollIntoView({block:'nearest'});
    }
  }
  function drawResult() {
    const {left,right}=state;
    const item=active(), view=current();
    label('title',item.label);
    label('base',scope(view));
    for(const [side,key] of [['A',left],['B',right]]) {
      label('place'+side,view.groups[key]);
      label('value'+side,estimate(item,key));
      $('pixels'+side).replaceChildren(...pixels(item.values[key]).map(p=>{
        const square=el('span');
        square.style.setProperty('--lit',p+'%');
        return square;
      }));
    }
    const diff=gap(item.values[left],item.values[right]);
    const number=Math.abs(diff).toFixed(1);
    const winner=view.groups[diff>0?left:right];
    const points=number+' percentage point'+(Math.abs(diff)===1?'':'s');
    label('difference',diff===0?'Same reported share':view.years?
      points+' higher for '+winner.toLowerCase():winner+' higher by '+points);
    label('heroYear',state.year||'2003');
    label('surveyDate','Survey results / '+(state.year||'2003'));
    $('source').href=item.source||view.source;
    label('source','Table '+(item.table||view.table)+' ↗');
    $('warn').hidden=![left,right].some(k=>item.flags.includes(k));
    label('warn','* Lower reliability due to sample size.');
  }
  function drawRank() {
    const item=active(), {groups}=current();
    label('rankTitle',item.label);
    $('rank').replaceChildren(...rank(item.values,$('sort').value).map(([key,value])=>{
      const cls=key===state.left?'a':key===state.right?'b':'';
      const button=el('button','row '+cls);
      button.append(el('span','who',groups[key]),bar(value,cls),el('b','',estimate(item,key)));
      button.title='Set group '+($('side').value==='left'?'A':'B')+' to '+groups[key];
      button.onclick=()=>pick($('side').value,key,true);
      return button;
    }));
  }
  function drawPairs() {
    const {left,right}=state;
    const {groups,series}=current();
    $('legend').replaceChildren(el('span','a','A · '+groups[left]),el('span','b','B · '+groups[right]));
    $('pairs').replaceChildren(...differences(series,left,right).map(item=>{
      const button=el('button','row pairrow');
      const gauges=el('span','gauges'),numbers=el('span','numbers');
      for(const [side,key] of [['a',left],['b',right]]) {
        gauges.append(bar(item.values[key],side));
        numbers.append(el('b',side,estimate(item,key)));
      }
      button.append(el('span','who',item.label),gauges,numbers);
      button.setAttribute('aria-pressed',String(state.activity===item.id));
      button.onclick=()=>change({activity:item.id},true);
      return button;
    }));
  }
  function drawConnections(view) {
    const {years,groups,mix}=view;
    for(const id of ['calendar','connectionTrend','intensity'])$(id).hidden=!years;
    label('csv',years?'3 years CSV ↓':'CSV ↓');
    if(!years)return;
    const {left,right,year}=state;
    const item=active();
    label('trendTitle',item.label);
    $('trendLink').href=item.source;
    label('trendLink','Activity · Table '+item.table+' ↗');
    $('mixLink').href=mix.source;
    $('trendLegend').replaceChildren(el('span','a','A · '+groups[left]),el('span','b','B · '+groups[right]));
    const annual=trend(item,years,left,right);
    $('trendYears').replaceChildren(...annual.map(row=>{
      const button=el('button','trendYear');
      button.setAttribute('aria-pressed',String(row.year===year));
      button.append(el('strong','',row.year));
      for(const side of ['a','b']) {
        const v=row[side];
        const line=el('span',side);
        line.append(el('b','',side.toUpperCase()+' · '+pct(v)),bar(v,side));
        button.append(line);
      }
      const lead=row.diff===0?'Tie':(row.diff>0?'A':'B')+' +'+Math.abs(row.diff).toFixed(1)+' pp';
      button.append(el('span','lead',lead));
      button.onclick=()=>change({year:row.year},true);
      return button;
    }));
    const head=el('tr');
    head.append(el('th','','Group'));
    for(const y of years)head.append(el('th','',y));
    $('mix').replaceChildren(head,...Object.keys(mix.byYear[year]).map(key=>{
      const row=el('tr',key===left?'a':key===right?'b':'');
      const name=el('th','',groups[key]);
      name.scope='row';
      row.append(name);
      for(const y of years)row.append(el('td',y===year?'selectedYear':'',pct(mix.byYear[y][key])));
      return row;
    }));
    for(const [i,button] of [...$('matches').children].entries()){
      const pair=view.pairs[i];
      button.setAttribute('aria-pressed',String(left===pair.left && right===pair.right));
    }
    for(const button of $('yearButtons').children)button.setAttribute('aria-pressed',String(button.value===year));
  }
  function drawHome() {
    const groups=data.views.web.groups;
    const {region,access}=state;
    const household=forPeople(region,access);
    $('household-figures').hidden=!household.length;
    const focus=new URLSearchParams(location.hash.slice(1)).get('focus');
    $('householdLinks').replaceChildren(...household.map(item=>{
      const link=el('a',item.year===focus?'current':'',item.label+' →');
      link.href=item.href;
      return link;
    }));
    $('region').value=region;
    $('access').value=access;
    $('homeLink').href=data.homeSource;
    const [start,end]=data.home[region][access];
    const delta=gap(end,start);
    const verb=delta==null?'2000 unavailable.':(delta===0?'No change.':(delta>0?'Up ':'Down ')+Math.abs(delta).toFixed(1)+' percentage points from '+pct(start)+' in 2000.');
    label('history',groups[region]+' · '+pct(end)+' in 2003. '+verb);
    $('homes').replaceChildren(...Object.entries(data.home).map(([key,v])=>{
      const [a,b]=v[access],d=gap(b,a);
      const row=el('button','homeRow');
      const graph=el('span','slope');
      const link=el('span','bridge');
      link.style.left=Math.min(a??b,b)+'%';
      link.style.width=Math.abs(d)+'%';
      graph.append(link);
      for(const [cls,point] of [['b',a],['a',b]]) {
        if(point==null) continue;
        const marker=el('span',cls+' dot');
        marker.style.left=point+'%';
        graph.append(marker);
      }
      row.append(el('span','who',groups[key]),el('b','b',pct(a)),graph,el('b','a',pct(b)),
        el('span','delta',d==null?'—':(d>0?'+':'')+d.toFixed(1)));
      row.setAttribute('aria-pressed',String(key===region));
      row.onclick=()=>{
        state.region=key;
        writeURL();
        drawHome();
        $('homes').querySelector('[aria-pressed=true]').focus({preventScroll:true});
      };
      return row;
    }));
  }
  function render() {
    const v=current();
    select('view',data.views,state.view);
    select('activity',v.series,state.activity);
    for(const axis of ['left','right'])select(axis,v.groups,state[axis]);
    drawResult();
    drawRank();
    drawPairs();
    drawHome();
    drawConnections(v);
    for (const node of document.querySelectorAll('.scope'))node.textContent=(state.year||'2003')+' · '+scope(v)+'. Each bar runs from 0 to 100%.';
    label('caveat',v.years?'Groups A and B use the same survey year. Differences may reflect sampling variation.':
      'Groups A and B use the same table. Estimates may differ by chance.'+
      (Object.values(v.series).some(t=>t.flags.length)?' * Less reliable estimate due to sample size.':''));
    for(const [i,b] of [...$('presets').querySelectorAll('button')].entries()) {
      b.setAttribute('aria-pressed',String(['view','activity','left','right'].every(k=>state[k]===presets[i][k]) && (!presets[i].year||state.year===presets[i].year)));
    }
  }
  function pick(side,key,scroll=false) {
    const other=side==='left'?'right':'left';
    const changes={[side]:key};
    if(state[other]===key)changes[other]=state[side];
    change(changes,scroll);
  }
  for(const {label:name,left,right} of data.views.connection.pairs) {
    const button=el('button','',name);
    button.onclick=()=>change({left,right},true);
    $('matches').append(button);
  }
  for(const year of data.views.connection.years) {
    const button=el('button','',year);
    button.value=year;
    button.onclick=()=>change({year});
    $('yearButtons').append(button);
  }
  select('region',data.views.web.groups,state.region);
  for(const p of presets) {
    const button=el('button','',p.label);
    button.onclick=()=>change(p,true);
    $('presets').append(button);
  }
  $('swap').onclick=()=>change({left:state.right,right:state.left});
  for(const side of ['left','right'])$(side).onchange=e=>pick(side,e.target.value);
  $('view').onchange=e=>{
    const view=e.target.value,v=data.views[view];
    const keys=Object.keys(v.groups);
    let {left,right}=state;
    if(!Object.hasOwn(v.groups,left)||!Object.hasOwn(v.groups,right)) {
      const example=presets.find(p=>p.view===view && v.years);
      left=example?.left || (keys.includes('CA')?'CA':keys[0]);
      right=example?.right || (keys.includes('US')?'US':keys.includes('BC')?'BC':keys.at(-1));
    }
    change({view,left,right,activity:Object.hasOwn(v.series,state.activity)?state.activity:Object.keys(v.series)[0]});
  };
  $('activity').onchange=e=>change({activity:e.target.value});
  $('sort').onchange=drawRank;
  $('side').onchange=drawRank;
  for(const key of ['access','region'])$(key).onchange=e=>{state[key]=e.target.value;writeURL();drawHome();};
  $('copy').onclick=async()=>{
    writeURL();
    const url=location.href;
    try {
      await navigator.clipboard.writeText(url);
      label('notice','Link copied.');
    } catch {
      $('manual').hidden=false;
      $('manual').value=url;
      $('manual').select();
      label('notice','Copy the selected link.');
    }
  };
  $('csv').onclick=()=>{
    const a=el('a');
    const url=URL.createObjectURL(new Blob([exportCsv(current())],{type:'text/csv;charset=utf-8'}));
    a.href=url;
    a.download=state.year?'first-online-households-2001-2003.csv':'first-online-table-'+current().table+'.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  const game=desktop(data.views.devices,opts=>{
    change(opts,true);
  });
  $('open-tables').onclick=()=>{
    game.hide();
    change({});
    $('view').focus();
  };
  function showAccess(){
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('map')||!['2000','2003'].includes(params.get('focus')))return;
    $('access-title').focus({preventScroll:true});
    $('access-title').scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#main')return;
    state=readLink(data,location.hash,presets[0]);
    render();
    game.load();
    showAccess();
  });
  runQuiz(data.views);
  render();
  game.load();
  $('loading').hidden=true;
  $('tool').hidden=false;
  showAccess();
}
Promise.all([read('survey'),read('presets'),read('connections')])
  .then(([survey,presets,connections])=>setup(withConnections(survey,connections),presets)).catch(e=>{
  label('loading','The tables could not load. Reload this page or open the source below.');
  console.error(e);
});

function runQuiz(views) {
  let round=0, correct=0;
  const quiz=questionSet(views,5);
  if(!quiz.length){document.querySelector('.quiz').hidden=true;return;}
  function ask() {
    const q=quiz[round], v=views[q.id];
    const answers=q.pair.map(([,r])=>r);
    const win=answers[0].values[q.group] > answers[1].values[q.group] ? 0 : 1;
    const base=v.base.replace('in each age group ','');
    label('prompt',q.name+' · '+base+' in a typical month'+(v.table===7?' · Computer time at home':''));
    label('score','Question '+(round+1)+' of '+quiz.length+' · '+correct+' correct');
    $('after').hidden=true;
    label('feedback','');
    $('check').href=v.source;
    let done=false;
    $('answers').replaceChildren(...answers.map((row,i)=>{
      const answer=el('button','',row.label);
      answer.onclick=()=>{
        if(done)return;
        done=true;
        const last=round===quiz.length-1;
        if(i===win)correct++;
        [...$('answers').children].forEach((button,j)=>{
          button.disabled=true;
          button.textContent+=' · '+pct(answers[j].values[q.group]);
          if(j===win)button.classList.add('winner');
        });
        label('feedback',(i===win?'Correct. ':'The larger estimate was for '+
          answers[win].label.toLowerCase()+'. ')+'The gap was '+q.diff.toFixed(1)+' percentage points.');
        label('score',(last?'Final score': 'Score')+' · '+correct+' / '+(round+1));
        label('next',last?'Play again ↻':'Next question →');
        $('after').hidden=false;
        $('next').focus({preventScroll:true});
      };
      return answer;
    }));
  }
  $('next').onclick=()=>{
    if(++round<quiz.length)ask();
    else runQuiz(views);
    $('answers').firstElementChild.focus({preventScroll:true});
  };
  ask();
}
