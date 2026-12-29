import {code,label,matchYear,span,keyGeo,topics,serialize} from './model.mjs';
import {readMilestone,milestoneLink,passes,provinceRows,questionDeck,threshold,timeline} from './milestones.mjs';

import {forHouseholds} from './firstonline/rewind.mjs';

export function milestones(db,spec,ui) {
  const {$,el,button,options,link,copy,caveats,showSeries}=ui;
  const config=spec.milestones;
  let table,state,asking,deck,track=0,score=0,timer;
  const target=()=>state.direction+' '+state.limit+'%';
  const subject=()=>label(spec,table,state.a);
  const fragment=(challenge=asking)=>milestoneLink(table,state,challenge);
  function stop(){
    clearInterval(timer);
    timer=null;
    $('mPlay').textContent='▶ Play';
  }
  function save(){
    history.replaceState(null,'',fragment());
    $('share').replaceChildren();
  }
  function reset(){
    asking=false;
    deck=null;
    $('verdictBar').hidden=true;
  }
  function start(first){
    stop();
    deck=questionDeck(db,config,first);
    score=track=0;
    ask();
  }
  function ask(){
    asking=true;
    state={...deck[track]};
    table=matchYear(db,state.y);
    const line=timeline(table,state);
    $('gameRound').textContent='Round '+(track+1)+' / '+deck.length;
    $('gameScore').textContent=score+(score===1?' point':' points');
    const opening=state.g==='1' && state.a==='24' && code(table)==='11100216' && state.limit===50 && state.direction==='above';
    $('yearPrompt').textContent=opening?'When did most Canadian households use the internet at home?':
      subject()+' · When did the share first go '+target()+'?';
    $('yearHint').textContent=(opening?'First survey above 50%':table.geo[state.g]+' households')+' · '+span(table);
    $('yearChoices').replaceChildren(...line.choices.map(y=>button(y,()=>answer(y))));
    $('bypass').onclick=()=>answer(null);
    $('gameRoom').append($('art'));
    $('art').dataset.age=table.years[0]<2010?'tape':'digital';
    $('display').textContent='????';
    $('channel').textContent='PICK A YEAR';
    $('milestoneView').hidden=true;
    $('yearGame').hidden=false;
    save();
  }
  function answer(y){
    if(!asking)return;
    asking=false;
    const {first}=timeline(table,state);
    state.y=first.y;
    if(y!==null){
      const hit=y===first.y;
      if(hit)score++;
      const done=track===deck.length-1;
      $('gameResult').textContent=(hit?'Correct! ':'You picked '+y+'. ')+first.y+' · '+first.display+' · '+
        (done?'Final score ':'Score ')+score+' / '+(track+1);
      $('nextCard').textContent=done?'Play again ↺':'Next round →';
      $('verdictBar').hidden=false;
      $('nextCard').onclick=()=>{
        if(done)start(readMilestone(db,config,'').state);
        else{track++;ask();}
        $('yearPrompt').focus({preventScroll:true});
        $('yearGame').scrollIntoView({block:'start'});
      };
    }else reset();
    results();
    if(y!==null)$('gameResult').focus({preventScroll:true});
    else $('mItem').focus({preventScroll:true});
    $('milestoneView').scrollIntoView({block:'start'});
  }
  function results(){
    asking=false;
    $('yearGame').hidden=true;
    $('milestoneView').hidden=false;
    options('mEdition',Object.fromEntries(db.map(t=>[code(t),span(t)])),code(table));
    options('mItem',Object.fromEntries(topics(table,'1').map(k=>[k,label(spec,table,k)])),state.a);
    options('mArea',table.geo,state.g);
    $('mLimit').value=state.limit;
    $('mDirection').value=state.direction;
    $('mWarning').textContent='';
    render();
  }
  function finding({numeric,first,prior}){
    const box=$('mFinding');
    $('mSubject').textContent=table.geo[state.g]+' · '+subject();
    if(!first){
      box.replaceChildren(el('b',numeric.length?'No survey '+target():'No published estimates'),
        el('span',numeric.length?'Try another target, item or area.':'Choose another item or area.'));
      return;
    }
    const detail=prior?prior.y+' · '+prior.display+'  →  '+first.y+' · '+first.display :
      first.display+' in the earliest available survey for this series.';
    box.replaceChildren(el('b',first.y+' · First '+target()),el('span',detail));
  }
  function changeYear(y){
    state.y=y;
    render();
  }
  function chart({rows,first,focus}){
    $('mYear').textContent=focus.y;
    $('mValue').textContent=focus.display;
    $('mFirst').disabled=!first;
    $('mFirst').title=first?'Jump to the first survey '+target():'No survey '+target();
    $('mFirst').onclick=()=>{stop();if(first)changeYear(first.y);};
    const plot=$('mChart');
    plot.style.setProperty('--limit',state.limit+'%');
    const focused=plot.contains(document.activeElement);
    plot.replaceChildren(...rows.map(o=>{
      const b=button('',()=>{stop();changeYear(o.y);});
      const mark=el('span','','mBar');
      mark.style.height=o.n===null?'0%':o.n+'%';
      if(o.n===null)b.classList.add('absent');
      b.append(mark,el('span',o.n===null?'—':String(o.y).slice(-2),'mDate'));
      b.setAttribute('aria-pressed',String(o===focus));
      b.classList.toggle('hit',passes(o,state));
      b.title=o.y+' · '+o.display;
      b.setAttribute('aria-label',b.title);
      return b;
    }));
    if(focused)plot.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    $('mTicks').replaceChildren(el('span',rows[0].y),el('span',target()),el('span',rows.at(-1).y));
    const input=$('mScrub');
    input.max=rows.length-1;
    input.value=rows.indexOf(focus);
    input.setAttribute('aria-valuetext',focus.y+' · '+focus.display);
  }
  function compareAccess(){
    const card=forHouseholds(table.geo[state.g],state.y,code(table)==='11100216' && state.a==='23');
    $('accessStory').hidden=!card;
    if(!card)return;
    $('accessTitle').textContent=card.title;
    $('homeBase').textContent=card.households;
    $('personBase').textContent=card.people;
    $('homeSource').href=card.source;
    $('homeSource').textContent=card.reference;
    $('personSource').href=card.table;
    $('accessNote').textContent=card.note;
    $('compareAccess').href=card.href;
  }
  // These edition-specific survey codes differ. Match the place by name only.
  const depotAreas = new Map(['Canada','Newfoundland and Labrador','Prince Edward Island',
    'Nova Scotia','New Brunswick','Quebec','Ontario','Manitoba','Saskatchewan','Alberta',
    'British Columbia'].map((name,i)=>[name,String(i+1)]));
  function street(){
    compareAccess();
    const area=table.geo[state.g], depotCode=depotAreas.get(area);
    $('dropOff').hidden=!depotCode;
    if(depotCode){
      $('dropOffLink').href='/householdrewind/junkdrawer/#device=computers&action=depot&year=2023&place='+depotCode+'&vs=tv&view=compare';
      $('dropOffLink').textContent='TVs vs computers · Compare 2023 drop-off rates in '+area+' →';
    }
    const places=provinceRows(table,state,config.provinces);
    const available=places.filter(o=>o.n!==null);
    const count=available.filter(o=>passes(o,state)).length;
    $('streetYear').textContent='Provinces · '+state.y;
    $('lights').textContent=available.length?count+' of '+available.length+' lit':'No estimates';
    $('lightLabel').textContent=subject()+' · '+target();
    $('streetNote').textContent='Each house stands for one province. The national estimate counts households, so provinces with more households carry more weight. Missing provinces are excluded from the light count.';
    $('national').setAttribute('aria-pressed',String(state.g==='1'));
    const row=$('regions');
    // Keep each house in the same position for keyboard focus and playback.
    if(row.children.length!==places.length)row.replaceChildren(...places.map(o=>{
      const home=button('',()=>place(home.dataset.area));
      const facade=el('i','','house');
      facade.setAttribute('aria-hidden','true');
      facade.append(el('i','','windows'),el('i','','door'));
      home.append(facade,el('span',o.abbr),el('strong'));
      return home;
    }));
    places.forEach((o,i)=>{
      const house=row.children[i];
      const lit=passes(o,state);
      house.className=lit?'lit':o.n===null?'empty':'';
      house.dataset.area=o.g;
      house.children[1].textContent=(lit?'★ ':o.n===null?'— ':'○ ')+o.abbr;
      house.lastChild.textContent=o.n===null?'—':o.display;
      house.setAttribute('aria-pressed',String(o.g===state.g));
      house.title=o.geo+' · '+o.y+' · '+o.display+(o.n===null?'':lit?' · meets target':' · outside target');
      house.setAttribute('aria-label',house.title);
    });
  }
  function proof({evidence,prior,first}){
    $('mRef').textContent='Statistics Canada · '+table.id+' · '+span(table)+' · Checked '+table.checked;
    $('mProof').replaceChildren(el('p',table.geo[state.g]+' · '+table.items[state.a]+' · '+evidence[0].vector),
      ...evidence.map(o=>{
        const p=el('p');
        p.append(el('strong',o.y+' · '+o.display+' · '));
        if(o.record){
          p.append(link('CSV record '+o.record.toLocaleString('en-CA'),table.url));
          if(o.terminated)p.append(' · t');
        }else p.append('No source row');
        if(o===prior)p.append(' · Previous estimate');
        if(o===first)p.append(' · First '+target());
        return p;
      }));
    $('mTable').href=table.page;
    $('mCSV').href=table.url;
    $('mLimitations').textContent='The CSV header counts as record 1. The first published estimate '+target()+
      ' in this table may come after the actual change. Equality doesn’t count. '+
      (table===db[0]&&state.g==='1'?'Canada includes the territories in 1998, 1999 and odd years from 2001. ':'')+caveats(table)+
      ' Small differences may reflect sampling. The survey design changed in 2010.';
  }
  function render(){
    const line=timeline(table,state);
    $('shareCard').hidden=!line.choices.length;
    $('playCustom').textContent='New game';
    finding(line);
    chart(line);
    street();
    proof(line);
    save();
  }
  function place(g){
    stop();
    state.g=g;
    $('mArea').value=g;
    render();
  }
  function change(patch){
    stop();
    Object.assign(state,patch);
    results();
  }
  $('mEdition').onchange=e=>{
    const next=db.find(t=>code(t)===e.target.value);
    const g=keyGeo(next,table.geo[state.g])??'1';
    // Match descriptions across tables only for selecting the new view.
    const a=topics(next,'1').find(a=>next.items[a]===table.items[state.a]) ??
      String(config.cards.find(([y])=>next.years.includes(y))?.[1]??topics(next,'1')[0]);
    table=next;
    change({g,a,y:table.years[0]});
  };
  $('mItem').onchange=e=>change({a:e.target.value});
  $('mArea').onchange=e=>place(e.target.value);
  $('mDirection').onchange=e=>change({direction:e.target.value});
  $('mLimit').oninput=e=>{
    stop();
    const limit=threshold(e.target.value);
    $('mWarning').textContent=limit===null?'Enter 0–100 with up to one decimal place. Showing '+state.limit+'%.':'';
    if(limit!==null){state.limit=limit;render();}
  };
  $('mLimit').onchange=e=>{
    e.target.value=state.limit;
    $('mWarning').textContent='';
  };
  $('mScrub').oninput=e=>{stop();changeYear(table.years[e.target.value]);};
  $('mPlay').onclick=()=>{
    if(timer)return stop();
    if(state.y===table.years.at(-1))changeYear(table.years[0]);
    $('mPlay').textContent='Ⅱ Pause';
    timer=setInterval(()=>{
      changeYear(table.years[table.years.indexOf(state.y)+1]);
      if(state.y===table.years.at(-1))stop();
    },config.playInterval);
  };
  $('national').onclick=()=>place('1');
  $('visitRoom').onclick=()=>ui.visitRoom(state);
  $('compareSeries').onclick=()=>{
    const {y,g,a}=state;
    showSeries({y,g,a,h:'1',b:g==='1'?'':a,stat:'1'});
  };
  $('playCustom').onclick=()=>{
    const game=questionDeck(db,config,readMilestone(db,config,'').state);
    start(game.at(-1));
    $('yearPrompt').focus({preventScroll:true});
    $('yearGame').scrollIntoView({block:'start'});
  };
  $('sendGame').onclick=$('shareCard').onclick=()=>copy(fragment(true),'Challenge link copied.');
  $('saveChart').onclick=()=>copy(fragment(false),'Chart link copied.');
  function open(hash){
    stop();
    if(hash!==undefined || !state){
      reset();
      const input=readMilestone(db,config,hash??'');
      state=input.state;
      table=matchYear(db,state.y);
      if(input.guess)return start(state);
    }
    if(asking)ask();
    else results();
  }
  return {open,fragment,stop};
}
