import {places,matches,decode,encode,compare,tally,nextPlace} from './devices.mjs';

import {forPeople} from './rewind.mjs';

const $=id=>document.getElementById(id);
const node=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
const pct=v=>v==null?'—':v.toFixed(1)+'%';
const icons='http://www.w3.org/2000/svg';

export function desktop(view, openChart) {
  let pair,place,rows,all;
  const picks=new Map();
  const name=k=>view.series[k].label;
  const matchLabel=p=>p.map(k=>k==='keys'?'Touchtone':name(k)).join(' vs ');
  const current=()=>rows.find(r=>r.key===place);
  const isOpen=key=>all || picks.has(key);
  const link=()=>encode(pair,place,all?'all':isOpen(place)?'answer':'play');
  const next=()=>nextPlace(rows,place,picks);

  $('device-source').href=view.source;
  for(const p of matches(view)) $('device-pair').add(new Option(matchLabel(p),p.join('-')));
  const options=[];
  for(let i=0;i<2;i++) {
    const card=node('button');
    const icon=document.createElementNS(icons,'svg');
    icon.setAttribute('aria-hidden','true');
    icon.setAttribute('viewBox','0 0 88 64');
    const pic=document.createElementNS(icons,'use');
    icon.append(pic);
    const label=node('span'),value=node('b'),meter=node('i');
    card.append(icon,label,value,meter);
    $('hardware').append(card);
    options.push({card,pic,label,value,meter});
    card.onclick=()=>{
      if(isOpen(place) || current().win==null)return;
      picks.set(place,pair[i]);
      if (picks.size===rows.length) all=true;
      paint();
      $('device-feedback').focus({preventScroll:true});
    };
  }
  function selectPlace(k,focus=false) {
    place=k;
    paint();
    if(focus || matchMedia('(max-width:790px)').matches) {
      $('device-prompt').focus({preventScroll:true});
      $('device-prompt').scrollIntoView({block:'nearest'});
    }
  }
  const tiles=new Map();
  function buildTiles() {
    $('tiles').replaceChildren();
    tiles.clear();
    for(const {key} of rows) {
      const b=node('button');
      if(places[key]) {
        b.style.gridColumn=places[key][0];
        b.style.gridRow=places[key][1];
      }
      b.append(node('strong',key),node('span'));
      b.onclick=()=>selectPlace(key);
      $('tiles').append(b);
      tiles.set(key,b);
    }
  }
  function paint(write=true) {
    const r=current(),shown=isOpen(place),answered=[...picks.values()].filter(Boolean).length;
    const correct=rows.filter(item=>picks.has(item.key) && picks.get(item.key) &&
      [picks.get(item.key),'tie'].includes(item.win)).length;
    const remaining=!!next();
    const counts=tally(rows,pair);
    const local=forPeople(place,'internet').find(item=>item.year==='2003');
    $('tile-home').hidden=!local;
    if(local){
      $('tile-home').textContent=local.label+' →';
      $('tile-home').href=local.href;
    }
    $('device-score').textContent=answered?correct+' / '+answered+' right':all?'Map revealed':rows.length+' places';
    $('device-prompt').textContent=shown?'Device use in '+r.name:'Which did more people use in '+r.name+'?';
    pair.forEach((k,i)=>{
      const {card,pic,label,value,meter}=options[i];
      pic.setAttribute('href','#pic-'+k);
      label.textContent=name(k);
      value.textContent=shown?pct(r.values[i]):'Pick →';
      card.setAttribute('aria-disabled',String(shown));
      card.classList.toggle('winner',shown && r.win===k);
      meter.style.width=shown?r.values[i]+'%':'0%';
    });
    const feedback=$('device-feedback');
    feedback.textContent='';
    if(shown){
      const guess=picks.get(place);
      const verdict=!guess?'':r.win==='tie' || guess===r.win?'Correct! ':'You picked '+name(guess).toLowerCase()+'. ';
      const finding=!r.win?'Estimate unavailable.':r.win==='tie'?'Both estimates were equal.':
        name(r.win)+' led by '+Math.abs(r.diff).toFixed(1)+' percentage points.';
      feedback.textContent=verdict+finding;
      if (r.win && r.win!=='tie') {
        const national=view.series[r.win].values.CA;
        feedback.append(node('small',name(r.win)+' across Canada · '+pct(national)));
      }
    } else feedback.textContent='Pick a device to colour this tile.';
    for(const row of rows) {
      const tile=tiles.get(row.key);
      const open=isOpen(row.key);
      const i=pair.indexOf(row.win);
      const key=i===0?'A':i===1?'B':row.win==='tie'?'=':'–';
      tile.lastChild.textContent=open?key:'?';
      tile.setAttribute('aria-pressed',String(row.key===place));
      const notes=open ? pair.map((k,j)=>name(k)+' '+pct(row.values[j])).join(', '):'Guess';
      tile.setAttribute('aria-label',row.name+' · '+notes);
      tile.title=row.name+' · '+notes;
      tile.dataset.mark=open?key:'';
    }
    $('tile-key').textContent=pair.map((k,i)=>(i?'B':'A')+' · '+name(k)+(all?' ('+counts[i]+')':'')).join('     ')+
      (all && counts[2]?'    = Tie ('+counts[2]+')':'');
    if(all && pair.join('-')==='fax-mobile' && rows.length===13 && rows.every(row=>
      ['YT','NT','NU'].includes(row.key)?row.win==='fax':row.win==='mobile')) {
      $('tile-key').append(node('strong','Fax led in all three territories. Cellphones led in every province.'));
    } else if(!all) $('tile-key').append(node('strong','Pick any tile to visit that province or territory.'));
    $('advance-map').hidden=all || !remaining;
    $('reveal-map').hidden=all;
    $('new-map').hidden=!all && !picks.size;
    $('match-data').textContent='Compare with Canada ↓';
    $('manual-map').hidden=true;
    $('map-status').textContent='';
    if(write) history.replaceState(null,'',link());
  }

  function start(hash,write) {
    const state=decode(view,hash);
    ({pair,place}=state);
    all=state.mode==='all';
    picks.clear();
    if(state.mode==='answer') picks.set(place,null);
    rows=compare(view,pair);
    for(const row of rows)if(!row.win)picks.set(row.key,null);
    $('device-pair').value=pair.join('-');
    buildTiles();
    paint(write);
  }
  $('device-feedback').tabIndex=-1;
  $('device-pair').onchange=e=>start(encode(e.target.value.split('-'),place,'play'),true);
  $('advance-map').onclick=()=>selectPlace(next(),true);
  $('reveal-map').onclick=()=>{
    all=true;
    paint();
    $('tiles').querySelector('[aria-pressed=true]').focus();
  };
  $('new-map').onclick=()=>{
    start(encode(pair,place,'play'),true);
    $('device-prompt').focus();
  };
  $('match-copy').onclick=async()=>{
    const url=new URL(link(),location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      $('map-status').textContent='Link copied without your score.';
    } catch {
      $('manual-map').hidden=false;
      $('manual-map').value=url;
      $('manual-map').select();
    }
  };
  $('match-data').onclick=()=>{
    const win=current().win;
    const activity=isOpen(place)&&pair.includes(win)?win:pair[0];
    openChart({view:'devices',activity,left:place,right:'CA',region:place});
  };
  $('open-map').onclick=()=>{
    $('desktop').hidden=false;
    mark();
    paint();
    $('device-prompt').focus();
  };
  function mark() {
    $('open-map').setAttribute('aria-pressed',String(!$('desktop').hidden));
    $('open-tables').setAttribute('aria-pressed',String($('desktop').hidden));
    if(!$('desktop').hidden)$('heroYear').textContent='2003';
  }
  function hide(){
    $('desktop').hidden=true;
    mark();
  }
  function load() {
    const show=!location.hash || new URLSearchParams(location.hash.slice(1)).has('map');
    $('desktop').hidden=!show;
    start(location.hash,false);
    mark();
  }
  return {load,hide};
}
