'use strict';
const $ = s => document.querySelector(s);
const e = escapeHTML;
const preview = new URLSearchParams(location.search).get('preview') === '1';
const main = $('#main');
const dialog = $('dialog');
const arrow = (deg=0) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:rotate(${deg}deg)"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
const github = `<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .7A11.6 11.6 0 0 0 8.3 23.3c.6.1.8-.25.8-.6v-2.2c-3.3.72-4-1.4-4-1.4-.54-1.36-1.33-1.72-1.33-1.72-1.07-.74.08-.72.08-.72 1.2.08 1.82 1.23 1.82 1.23 1.06 1.82 2.8 1.3 3.47 1 .1-.77.41-1.3.76-1.6-2.65-.3-5.42-1.32-5.42-5.86 0-1.3.46-2.36 1.23-3.2-.13-.3-.54-1.5.12-3.15 0 0 1-.32 3.25 1.22a11.6 11.6 0 0 1 5.94 0c2.26-1.54 3.25-1.22 3.25-1.22.66 1.65.25 2.85.12 3.15.77.84 1.23 1.9 1.23 3.2 0 4.55-2.78 5.55-5.43 5.85.43.37.8 1.09.8 2.2v3.21c0 .35.22.71.82.6A11.6 11.6 0 0 0 12 .7Z"/></svg>`;
const link = (url,title,cls='') => safeURL(url) ? `<a class="${cls}" href="${e(safeURL(url))}" target="_blank" rel="noopener noreferrer">${e(title)} ${arrow(-45)}</a>` : '';
const rows = list => `<dl>${list.map(([name,value])=>`<div><dt>${e(name)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>`;
const tags = items => `<div class="tags">${items.map(x=>`<span>${e(x)}</span>`).join('')}</div>`;
let profile, projects, filter='전체', activeProject;
const artIds = new Set(['ship','crime-scene','playmate','escape-home','resident-103','kamp','lol-churn','safe']);
const cover = p => `<img class="cover" src="assets/${artIds.has(p.id)?p.id:'hero'}.svg" alt="">`;
const velog = '<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#0ca678"/><path d="M5 7.2 10 6l1.9 9.6c1.7-2.2 3.4-4.6 3.4-6 0-.8-.6-1.1-1.6-1.1l.5-1.8c.7-.3 1.4-.5 2.1-.5 1.7 0 2.5.9 2.5 2.2 0 2.1-2.7 6-7.1 10.2H9.4L7.5 9c-.1-.6-.7-.7-2.6-.6Z" fill="white"/></svg>';
function profiles(header=false){
  return [[profile.github,'GitHub',github],[profile.blog,header?'Velog':'개발 블로그',velog]]
    .filter(([url])=>safeURL(url))
    .map(([url,title,icon])=>`<a class="${header?'profileLink':'btn'}" href="${e(safeURL(url))}" target="_blank" rel="noopener noreferrer" aria-label="${title} 새 탭에서 열기">${icon}<span>${title}</span>${header?arrow(-45):''}</a>`).join('');
}
function thumbnail(p){
  const src=p.thumbnail||p.captures?.[0];
  return src?`<img class="cover" src="${e(src)}" alt="${e(p.thumbnailAlt||p.screenCaptions[0])}" width="864" height="486" decoding="async">`:cover(p);
}
function list(){
  const categories = ['전체',...new Set(projects.flatMap(p=>p.cats).filter(x=>x!=='전체'))];
  const items = projects.filter(p=>filter==='전체'||p.cats.includes(filter));
  $('#count').textContent = items.length;
  $('#filters').innerHTML = categories.map(c=>`<button data-filter="${e(c)}" aria-pressed="${filter===c}">${e(c)}</button>`).join('');
  $('#cards').innerHTML = items.map(p=>`<a class="card" href="#project/${p.id}">
    <div class="poster">${thumbnail(p)}</div>
    <div class="cardcopy"><div class="meta">${e(p.kind)}${p.progress?' · 개발 중':''}</div>
      <h3>${e(p.name)}${arrow(-45)}</h3>
      <div class="owner">담당 · ${e(p.role)}</div><p>${e(p.desc)}</p>
      <div class="metric"><b>${e(p.metric)}</b> ${e(p.metricLabel)}</div>
      ${tags(p.stack.slice(0,4))}
    </div></a>`).join('');
}
function home(){
  main.innerHTML = `<section id="home"><div class="wrap hero">
    <div class="intro"><div class="eyebrow">${e(profile.role)}</div>
    <h1>${e(profile.name)}<span>.</span></h1>
    <p>${e(profile.intro)}</p>
    <div class="actions"><a class="btn primary" href="#projects">프로젝트 보기 ${arrow(90)}</a>
    ${profiles()}</div></div>
    <img class="heroart" src="assets/hero.svg" alt="코드가 열린 노트북에 데이터베이스와 분석 그래프가 연결된 그림">
  </div></section>
  <div class="wrap">
    <section id="experience" class="homeSection">
      <h2>학력·경력</h2>
      <div class="bio">
        <ol class="timeline">${profile.experience.map(([name,info],i)=>{
          const [date,body]=info.includes('|')?info.split('|') : ['',info];
          return `<li><div><h3>${e(name)}</h3><span>${e(date.trim())}</span></div>
            <p>${e(body.trim())}${i===0?`<b>학점 ${e(profile.gpa)}</b>`:''}</p></li>`;
        }).join('')}</ol>
        <div class="certs"><h3>자격증</h3>${rows(profile.certifications)}
          ${profile.learning.length?`<h3>준비 중인 자격증</h3>${rows(profile.learning)}`:''}</div>
      </div>
    </section>
    <section id="projects" class="homeSection"><div class="bar"><h2>프로젝트 <sup id="count" aria-live="polite"></sup></h2>
    <div id="filters" role="group" aria-label="프로젝트 분야"></div></div><div id="cards"></div></section>
    <section id="skills" class="homeSection"><h2>기술 스택</h2>
    <p class="sub">기술을 선택한 이유와 적용 사례를 프로젝트별로 정리했습니다.</p>
    <div class="skills">${projects.map(p=>`<details><summary>${e(p.name)}</summary>${rows(p.techUsage)}<a class="textlink" href="#project/${p.id}/architecture">구성도와 ERD 보기 ${arrow()}</a></details>`).join('')}</div>
    <details><summary>분야별 기술 목록</summary>${rows(profile.skills)}</details></section>
  </div>`;
  list();
}
function scoreLab(){
  return `<div class="lab">
    <h3>한글 선명에 얼마나 비중을 둘까?</h3>
    <p>같은 검증 데이터에서 한글과 비한글 정확도를 합산하는 비율만 바꿔 보세요. 원래 실험은 한글 70%, 비한글 30%입니다.</p>
    <div class="weights"><label for="weight">한글 <b id="kr"></b></label><span>비한글 <b id="other"></b></span></div>
    <input id="weight" type="range" min="0" max="100" value="70">
    <table><thead><tr><th>모델</th><th>한글</th><th>비한글</th><th>가중 점수</th></tr></thead>
      <tbody><tr><th>기존</th><td>82 / 88</td><td>1,309 / 1,317</td><td id="base"></td></tr>
      <tr><th>특징 +11</th><td>81 / 88</td><td>1,310 / 1,317</td><td id="ext"></td></tr></tbody></table>
    <div class="bar"><output aria-live="polite" id="diff"></output><button class="reset">70%로 초기화</button></div>
    <small>선박 ID 기준 단일 분할 · 학습 4,446척 / 검증 1,405척 · 리더보드와 별도 실험</small>
  </div>`;
}
function weigh(){
  const w=Number($('#weight').value)/100;
  const a=w*82/88+(1-w)*1309/1317, b=w*81/88+(1-w)*1310/1317;
  $('#kr').textContent=Math.round(w*100)+'%';
  $('#other').textContent=Math.round((1-w)*100)+'%';
  $('#base').textContent=a.toFixed(5);
  $('#ext').textContent=b.toFixed(5);
  $('#diff').textContent=`확장 모델 점수 ${Math.abs(b-a).toFixed(5)} ${b>a?'상승':'하락'}`;
}
function chart([title,...data]){
  const values=data.map(row=>row.split('|'));
  const max=Math.max(...values.map(([,v])=>Number(v)));
  return `<figure class="chart"><figcaption>${e(title)}</figcaption>${values.map(([label,value])=>`<div><span>${e(label)}</span><span class="track"><i style="width:${100*Number(value)/max}%"></i></span><b>${e(value)}</b></div>`).join('')}</figure>`;
}

// Keep the editable routes as the single source of truth for the network.
function network(paths,focus=[]){
  const nodes=new Map();
  for(const row of paths) row.forEach((name,i)=>{
    if(!nodes.has(name)) nodes.set(name,{name,depth:0,inputs:new Set(),outputs:new Set()});
    if(i){
      nodes.get(name).inputs.add(row[i-1]);
      nodes.get(row[i-1]).outputs.add(name);
    }
  });
  const queue=[...nodes.values()].filter(n=>!n.inputs.size);
  for(const n of queue){
    for(const name of n.outputs){
      const next=nodes.get(name);
      next.depth=Math.max(next.depth,n.depth+1);
      next.inputs.delete(n.name);
      if(!next.inputs.size) queue.push(next);
    }
  }
  if(queue.length!==nodes.size || !nodes.size) return flow(paths);
  const layers=[];
  for(const n of queue) (layers[n.depth]??=[]).push(n);
  const mx=Math.max(...layers.map(l=>l.length));
  const vertical=matchMedia('(max-width:760px)').matches;
  const width=vertical?mx*157:layers.length*180-32;
  const height=vertical?layers.length*106-30:mx*94;
  const box=142;
  layers.forEach((layer,i)=>layer.forEach((n,j)=>{
    n.x=vertical?width*(j+.5)/layer.length:74+i*180;
    n.y=vertical?38+i*106:height*(j+.5)/layer.length;
  }));
  const line=(a,b)=>vertical?
    `M${a.x} ${a.y+30} C${a.x} ${a.y+55} ${b.x} ${b.y-55} ${b.x} ${b.y-34}`:
    `M${a.x+71} ${a.y} C${a.x+91} ${a.y} ${b.x-96} ${b.y} ${b.x-75} ${b.y}`;
  const edges=queue.map(n=>[...n.outputs].map(k=>`<path d="${line(n,nodes.get(k))}" stroke="#7291ce" stroke-width="1.7" fill="none" marker-end="url(#tip)"/>`).join('')).join('');
  const labels=queue.map(n=>{
    const lines=[''];let len=0;
    for(const word of n.name.split(' ')){
      const w=Array.from(word).reduce((sum,c)=>sum+(c.charCodeAt(0)>127?14:8),0);
      if(len&&len+w>126){lines.push('');len=0}
      lines[lines.length-1]+=(len?' ':'')+word;len+=w+5;
    }
    const dark=focus.length?focus.includes(n.name):n.depth===0;
    return `<g transform="translate(${n.x},${n.y})"><rect x="-71" y="-30" width="${box}" height="60" rx="9" fill="${dark?'#2558db':n.outputs.size?'white':'#dfebff'}" stroke="${dark?'#2558db':'#a7bff4'}"/>${lines.map((s,i)=>`<text text-anchor="middle" y="${5+16*(i-(lines.length-1)/2)}" font-size="13" font-weight="650" fill="${dark?'white':'#17386a'}">${e(s)}</text>`).join('')}</g>`;
  }).join('');
  return `<svg class="network" viewBox="0 0 ${width} ${height}" width="${width}" role="img" aria-label="${e(paths.map(x=>x.join(' → ')).join(', '))}"><defs><marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#7291ce"/></marker></defs>${edges}${labels}</svg>`;
}
function flow(paths){
  return paths.map(path=>`<ol class="flow">${path.map(n=>`<li>${e(n)}</li>`).join('')}</ol>`).join('');
}
function erd(p){
  const links=p.links??(p.relations||[]).map((s,i)=>[i+1,i+2,s,'']);
  const data=p.entities.map(x=>x.split('|'));
  const w=269,h=46+Math.max(...data.map(a=>a.length-1))*31;
  const cols=Math.min(3,data.length),width=cols*(w+84)-80,height=Math.ceil(data.length/cols)*(h+64)-60;
  const pos=i=>[2+(i%cols)*(w+84),2+Math.floor(i/cols)*(h+64)];
  const edges=links.map(([from,to,type])=>{
    const [x,y]=pos(from-1),[a,b]=pos(to-1);
    const dx=Math.sign(a-x),dy=Math.sign(b-y);
    const start=x+w/2+dx*(dy?w/4:w/2),end=a+w/2-dx*(dy?w/4:w/2);
    const top=y+h/2+dy*h/2,bottom=b+h/2-dy*h/2;
    const mid=(top+bottom)/2;
    return `<g class="edge"><path marker-end="url(#tipDb)" d="M${start} ${top} V${mid} H${end}${dy?' V'+bottom:''}" stroke="#688bc6" stroke-width="2" fill="none" ${p.physical?'':'stroke-dasharray="5 4"'}/>
      <g transform="translate(${(start+end)/2},${mid})"><rect x="-30" y="-13" width="60" height="26" rx="13" fill="white" stroke="#aabfe4"/><text text-anchor="middle" y="5" fill="#224d9b" font-size="14" font-weight="700">${e(type)}</text></g></g>`;
  }).join('');
  const tables=data.map(([name,...fields],i)=>{
    const [x,y]=pos(i);
    return `<g class="entity" transform="translate(${x},${y})">
      <rect width="${w}" height="${h}" rx="9" stroke="#b0c5e9" fill="#fff"/>
      <path d="M0 40 V9 Q0 0 9 0 H${w-9} Q${w} 0 ${w} 9 V40 Z" fill="#204683"/>
      <text x="12" y="26" font-size="15" font-weight="650" fill="white"><tspan fill="#abcaff">${i+1}</tspan>　${e(name)}</text>
      ${fields.map((s,j)=>`<text x="14" y="${63+j*31}" font-size="15" fill="#203856">${e(s).replace(/^(PK\/FK|PK|FK|KEY|ID) /,'<tspan font-weight="750" fill="#2459d9">$1　</tspan>')}</text>`).join('')}
    </g>`;
  }).join('');
  return `<svg class="dbboard" viewBox="0 0 ${width} ${height}" role="img" aria-label="${e(p.entities.join(', '))}"><defs><marker id="tipDb" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#688bc6"/></marker></defs>${edges}${tables}</svg>`;
}

function figure(title,body,note){
  return `<figure class="diagram"><figcaption>${title}<button class="zoom">확대 ${arrow(-45)}</button></figcaption><div class="drawing">${body}</div><small>${e(note)}</small></figure>`;
}
function evidence(p){
  const refs=[...(p.extra||[]),...p.screen.refs];
  const unique=refs.filter((r,i)=>refs.findIndex(a=>a[1]===r[1])===i);
  return `<div class="sources">${unique.map(([name,url,note])=>`<div>${link(url,name,'textlink')}${note?`<p>${e(note)}</p>`:''}</div>`).join('')}</div>`;
}
function detail(p){
  const path='#project/'+p.id;
  const section=(id,title,body)=>`<section class="block" id="${id}"><h2>${title}</h2>${body}</section>`;
  const ref=p.extra?.length||p.screen.refs.length||p.live;
  const secs=[['overview','개요'],['results','평가 결과'],['architecture','시스템·ERD'],['technology','기술 선택'],['contribution','구현 과정'],['trouble','문제 해결']];
  const galleryTitle=p.id==='ship'?'대회 기록':p.id==='kamp'?'발표 자료':'서비스 화면';
  if(p.captures?.length) secs.splice(1,0,['screens',galleryTitle]);
  if(ref) secs.push(['evidence','관련 자료']);
  const dates=p.startDate?[p.startDate,p.ongoing?'진행 중':p.endDate].filter(Boolean).join(' – '):p.period;
  const scores=p.publicScore?[[p.metric,p.metricLabel],[p.publicScore,'Public'],[p.privateScore,'Private']]:[[p.metric,p.metricLabel]];
  main.innerHTML=`<div class="wrap detail">
    <a class="back" href="#projects">${arrow(180)} 프로젝트 목록</a>
    <div class="head" id="overview"><div><div class="meta">${e(p.kind)} · ${e(p.status)}</div><h1>${e(p.name)}</h1>
    <p>${e(p.goal)}</p><div class="actions">${link(p.repo,'GitHub 소스','btn primary')}${link(p.live,'서비스 주소','btn')}${p.extra?.[0]&&!p.live?link(p.extra[0][1],p.extra[0][0],'btn'):''}</div></div>
    ${cover(p)}</div>
    <div class="facts"><div><span>담당 역할</span><b>${e(p.role)}</b></div>${p.publicScore?`<div><span>최종 순위</span><b>${e(p.metric)}</b></div><div><span>리더보드</span><b>Public ${e(p.publicScore)} · Private ${e(p.privateScore)}</b></div>`:`<div><span>구성</span><b>${e(p.team)}</b></div><div><span>주요 기록</span><b>${e(dates)}</b></div>`}</div>
    ${p.personal?`<div class="ownership"><b>내가 맡은 일</b><div><p>${e(p.personal)}</p>${p.context?`<p>${e(p.context)}</p>`:''}</div></div>`:''}
    <div class="tabs">${secs.map(([id,title])=>`<a href="${path}/${id}">${title}</a>`).join('')}</div>
    <div class="read">
    ${p.captures?.length?section('screens',galleryTitle,`<p>${e(p.screen.note)}</p>
      <div id="captures" class="${p.id==='ship'?'records':p.id==='kamp'?'slides':''}">${p.captures.map((src,i)=>`
        <figure class="shot"><div class="drawing"><button class="openShot" aria-label="${e(p.screenCaptions[i])} 확대"><img src="${e(src)}" alt="${e(p.screenCaptions[i])}"></button></div>
        <figcaption>${e(p.screenCaptions[i])}<button class="zoom">확대 ${arrow(-45)}</button></figcaption></figure>`).join('')}</div>`):''}
    ${section('results','평가 결과',`<div class="scores">${scores.map(([x,y])=>`<div><strong>${e(x)}</strong><span>${e(y)}</span></div>`).join('')}</div>
      ${p.question?`<h3>${e(p.question)}</h3><p>${e(p.insight)}</p>`:''}
      ${p.id==='ship'?scoreLab():p.chart?.length?chart(p.chart):''}
      <ul>${p.result.map(item=>`<li>${e(item)}</li>`).join('')}</ul>
      <aside id="operation"><b>검증 범위와 한계</b><p>${e(p.operation)}</p></aside>`)}
    ${section('architecture','시스템 구성과 아키텍처',
      figure('시스템 구성도',network(p.architecture,p.focus),(p.focus?.length?'진한 파란색은 제가 직접 맡은 영역입니다. ':'')+p.diagramNote)+
      (p.layers?.length?`<h3>구성 요소별 역할</h3><ol class="layers">${p.layers.map(([name,tech,role])=>`<li><b>${e(name)}</b><span>${e(tech)}</span><p>${e(role)}</p></li>`).join('')}</ol>`:'')+
      `<div id="process"><h3>처리 순서</h3>${flow(p.process)}</div>`+
      (p.entities?.length?figure(p.physical?'ERD · 데이터베이스 구조':'데이터 관계도 · 논리 구조',erd(p),p.erdNote+(p.physical?' PK는 기본키, FK는 외래키입니다. 1:N은 일대다, 1:0..1은 한 건에 최대 한 건까지 연결된다는 뜻입니다.':''))+
      `<div class="relations">${(p.links||[]).map(([from,to,type,note])=>`<div><b>${from} → ${to} <span>${e(type)}</span></b><p>${e(note)}</p></div>`).join('')}</div>`:'')+
      (p.source?.length?`<details class="codeRefs"><summary>구현 근거 · 코드와 데이터 출처</summary>${p.source.map(s=>`<code>${e(s)}</code>`).join('')}</details>`:'')
    )}
    ${section('technology','기술 선택 이유',tags(p.stack)+rows(p.techUsage))}
    ${section('contribution','구현 과정',rows(p.work)+`<div id="capability">${tags(p.skills)}</div>`)}
    ${section('trouble','문제 해결',p.troubles.map(([title,cause,action,result],i)=>`<details ${i?'':'open'}><summary>${e(title)}</summary>${rows([['원인',cause],['접근',action],['결과',result]])}</details>`).join(''))}
    ${ref?section('evidence','관련 자료',`<div>${evidence(p)}</div>${p.live?`<button class="btn" id="embed">서비스 미리보기 열기</button><div id="frame"></div>`:''}`):''}
    <a class="btn" href="#projects">${arrow(180)} 프로젝트 목록</a>
    </div></div>`;
  if($('#weight')){weigh();$('#weight').oninput=weigh;$('.reset').onclick=()=>{$('#weight').value=70;weigh()}}

  if($('#embed')) $('#embed').onclick=()=>{
    const box=$('#frame');
    box.innerHTML=box.childElementCount?'':`<p>삽입을 허용하지 않는 경우 새 탭에서 확인하세요. ${link(p.live,'사이트 열기','textlink')}</p><iframe src="${e(safeURL(p.live))}" title="${e(p.name)}" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer"></iframe>`;
    $('#embed').textContent=box.childElementCount?'미리보기 닫기':'서비스 미리보기 열기';
  };
}
function currentNav(){
  const ids=activeProject?['projects']:['home','experience','projects','skills'];
  const current=!activeProject && scrollY+innerHeight>=document.documentElement.scrollHeight-2?'skills':ids.filter(id=>document.getElementById(id)?.getBoundingClientRect().top<=145).pop()||ids[0];
  document.querySelectorAll('nav a').forEach(a=>a.toggleAttribute('data-current',a.hash==='#'+current));
  if(activeProject){
    const tabs=[...document.querySelectorAll('.tabs a')];
    const a=tabs.filter(x=>document.getElementById(x.hash.split('/')[2]).getBoundingClientRect().top<=175).pop()||tabs[0];
    if(!a.hasAttribute('data-current')) $('.tabs').scrollLeft=a.offsetLeft-18;
    tabs.forEach(x=>x.toggleAttribute('data-current',x===a));
  }
}
function route(){
  dialog.close();
  const [page,id,part]=location.hash.slice(1).split('/');
  const p=page==='project'&&projects.find(x=>x.id===id);
  const was=activeProject;
  activeProject=p||null;
  if(p && p!==was) detail(p);
  if(!p && !$('#home')) home();
  document.title=`${p?p.name+' | ':''}${profile.name} · ${profile.role}`;
  const target=document.getElementById(p?(['screens','demo'].includes(part)?(p.captures?.length?'screens':'evidence'):part):page);
  if(target) target.scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
  currentNav();
}
main.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn)return;
  if(btn.dataset.filter){
    filter=btn.dataset.filter;list();
    $('#filters [aria-pressed=true]').focus({preventScroll:true});
  }
  if(btn.matches('.zoom,.openShot')){
    const clone=btn.closest('figure').querySelector('.drawing').cloneNode(true);
    const svg=clone.querySelector('svg');
    if(svg)svg.innerHTML=svg.innerHTML.replaceAll('id="tip','id="zoomTip').replaceAll('url(#tip','url(#zoomTip');
    $('dialog > div').replaceChildren(clone);
    dialog.showModal();
  }
});
dialog.onclose=()=>{if(!dialog.open) dialog.querySelector("div").replaceChildren()};
dialog.onclick=event=>{if(event.target===dialog||event.target.closest('.openShot'))dialog.close()};
(async()=>{
  try{
    ({profile,projects}=await loadData('data/portfolio.json',preview));
    $('.brand span').textContent=profile.name;
    $('.profiles').innerHTML=profiles(true);
    $('footer span').textContent='© '+profile.name+' · Portfolio';
    if(preview) document.body.insertAdjacentHTML('afterbegin','<aside>편집본 미리보기 · 공개 사이트에는 반영되지 않습니다.</aside>');
    history.scrollRestoration='manual';
    route();
    window.addEventListener('hashchange',route);
    window.addEventListener('scroll',currentNav,{passive:true});
    matchMedia('(max-width:760px)').addEventListener('change',()=>{
      if(activeProject)$('#architecture .drawing').innerHTML=network(activeProject.architecture,activeProject.focus);
    });
  }catch(error){main.textContent='페이지를 표시할 수 없습니다. '+error.message}
})();
