'use strict';
const $=s=>document.querySelector(s), status=(msg,err=false)=>{$('#status').textContent=msg;$('#status').classList.toggle('error',err);};
const el=(tag,props={},children=[])=>{const n=document.createElement(tag);Object.assign(n,props);for(const c of children)n.append(c);return n;};
let data, selected='profile', edits=[];
const projectFields=[['name','프로젝트명'],['kind','프로젝트 유형'],['desc','한 줄 소개','textarea'],['startDate','실제 개발 시작일','date'],['endDate','실제 개발 종료일','date'],['ongoing','진행 중 (종료일 대신 진행 중 표시)','checkbox'],['period','기간 참고 메모 (정확한 날짜 미입력 시 표시)'],['role','담당 역할'],['personal','내가 맡은 일','textarea'],['context','프로젝트 범위와 팀 성과','textarea'],['team','팀 인원 / 구성'],['status','서비스 상태'],['progress','개발 진행 중 상태 강조','checkbox'],['cats','분류 (한 줄에 하나)','list'],['goal','프로젝트 목적','textarea'],['stack','기술 스택 (한 줄에 하나)','list'],['techUsage','기술별 사용 목적 / 적용 방법','rows',['사용 기술','활용 방법']],['work','상세 개발 내용','rows',['개발 기능','개발 내용 및 개인 기여']],['architecture','시스템 구성도','paths'],['process','서비스·데이터 처리 순서도','paths'],['diagramNote','구성도 설명 및 설계/구현 구분','textarea'],['troubles','문제 및 해결 과정','rows',['문제','원인','해결 방법','결과']],['metric','대표 성과 수치'],['metricLabel','대표 성과 수치 설명'],['result','성과 및 검증 결과 (한 줄에 하나)','list'],['operation','서비스 배포 및 운영 경험','textarea'],['skills','습득 역량 (한 줄에 하나)','list'],['repo','GitHub 주소','url'],['live','실제 서비스 URL','url'],['screenCaptions','스크린샷 캡션 (파일 순서대로 한 줄에 하나)','list'],['extra','추가 자료','rows',['이름','URL','설명']]];
projectFields.push(
 ['question','평가에서 확인한 질문'],['insight','평가 해석','textarea'],
 ['publicScore','대회 Public 점수'],['privateScore','대회 Private 점수'],
 ['chart','비교 그래프 (첫 줄 제목, 다음 줄부터 항목|양수)','list'],
 ['layers','아키텍처 구성 요소','rows',['역할','기술','처리 내용']],
 ['entities','ERD (엔티티명|PK 키|FK 키|필드, 한 줄에 한 개)','list'],
 ['links','ERD 연결 (엔티티 입력 순서 기준, 1부터 시작)','rows',['출발 번호','도착 번호','관계','설명']],
 ['physical','외래키 기반 물리 ERD','checkbox'],
 ['focus','직접 맡은 구성 요소 (구성도와 같은 이름, 한 줄에 하나)','list'],
 ['source','코드 및 스키마 출처 (한 줄에 하나)','list'],
 ['erdNote','ERD 설명 및 범위','textarea'],
 ['thumbnail','목록 썸네일 (프로젝트의 thumb.jpg 경로 또는 아래 캡처 경로)'],
 ['thumbnailAlt','목록 썸네일 설명'],
 ['captures','화면 파일 경로 (한 줄에 하나, 예시 screenshots/ship/01.png)','list']
);
const profileFields=[['name','이름'],['role','희망 직무 / 제목'],['intro','소개','textarea'],['gpa','학점'],['github','GitHub 프로필 URL','url'],['blog','개발 블로그 URL','url'],['certifications','취득 자격증','rows',['자격증명','취득일 / 발급기관 / 상태']],['experience','학력·경력 (첫 행에 학점 표시)','rows',['경력명','기간 | 담당 업무']],['learning','준비 중인 자격증','rows',['항목','내용']],['skills','보유 기술','rows',['구분','기술 목록']]];
function field(obj,[key,label,type='text',cols],parent){
 const box=el('div',{className:'field'}), id='edit-'+key;box.append(el('label',{htmlFor:id,textContent:label}));parent.append(box);
 if(type==='rows'){
  const holder=el('div'), labels=el('div',{className:'rowlabels'});labels.style.setProperty('--n',cols.length);cols.forEach(c=>labels.append(el('span',{textContent:c})));box.append(labels,holder);
  const add=(values=[])=>{const row=el('div',{className:'row-edit'});row.style.setProperty('--n',cols.length);cols.forEach((c,i)=>row.append(el('textarea',{value:values[i]||'',rows:2,placeholder:c,ariaLabel:c})));const del=el('button',{type:'button',textContent:'삭제',className:'danger'});del.onclick=()=>row.remove();row.append(del);holder.append(row);};
  (obj[key]||[]).forEach(add);const btn=el('button',{type:'button',textContent:'+ 항목 추가'});btn.onclick=()=>add();box.append(btn);edits.push(()=>{obj[key]=[...holder.children].map(r=>[...r.querySelectorAll('textarea')].map(x=>x.value.trim())).filter(r=>r.some(Boolean));});return;
 }
 const isText=['textarea','paths','list'].includes(type), input=el(isText?'textarea':'input',{id});if(!isText)input.type=type;else input.rows=type==='paths'?5:type==='list'?4:3;
 const value=obj[key];if(type==='checkbox')input.checked=Boolean(value);else if(type==='paths')input.value=(value||[]).map(path=>path.join(' → ')).join('\n');else if(type==='list')input.value=(value||[]).join('\n');else input.value=value||'';
 box.append(input);if(type==='paths'){box.append(el('span',{className:'hint',textContent:'한 줄에 하나의 경로를 입력하세요. 예: 브라우저 → FastAPI → PostgreSQL / 다른 줄: FastAPI → Redis. 동일한 이름은 한 노드로 연결됩니다.'}));}
 if(type==='checkbox')edits.push(()=>{obj[key]=input.checked;});else if(type==='paths')edits.push(()=>{obj[key]=input.value.split('\n').map(l=>l.split(/→|->/).map(s=>s.trim()).filter(Boolean)).filter(r=>r.length);});else if(type==='list')edits.push(()=>{obj[key]=input.value.split('\n').map(s=>s.trim()).filter(Boolean);});else edits.push(()=>{obj[key]=input.value.trim();});
}
function sync(){edits.forEach(f=>f());}
function persist(){sync();validateData(data);localStorage.setItem(PREVIEW_KEY,JSON.stringify(data));status('임시 저장되었습니다. 미리보기에서 확인하거나 JSON을 다운로드하세요.');}
function navigate(id){sync();selected=id;render();}
function render(){const nav=$('#nav'), editor=$('#editor');nav.replaceChildren();editor.replaceChildren();edits=[];const navbutton=(id,name)=>{const b=el('button',{type:'button',textContent:name});b.setAttribute('aria-current',String(id===selected));b.onclick=()=>navigate(id);nav.append(b);};navbutton('profile','프로필 · 경력 · 자격');data.projects.forEach(p=>navbutton(p.id,p.name));const p=data.projects.find(p=>p.id===selected);if(!p){selected='profile';editor.append(el('h2',{textContent:'프로필 및 이력'}));profileFields.forEach(f=>field(data.profile,f,editor));}else{editor.append(el('h2',{textContent:p.name+' 편집'}),el('p',{className:'hint',textContent:'프로젝트 ID: '+p.id+' · 스크린샷 위치: screenshots/'+p.id+'/01.png, 02.jpg …'}));if(!p.links&&p.relations)p.links=p.relations.map((v,i)=>[String(i+1),String(i+2),v,'']);projectFields.forEach(f=>field(p,f,editor));const s=el('section',{className:'form-section'});s.append(el('h3',{textContent:'서비스 화면 및 원본 자료'}));editor.append(s);field(p.screen,['note','서비스 화면 설명','textarea'],s);field(p.screen,['refs','원본 자료 링크','rows',['자료명','URL']],s);s.append(el('p',{className:'path-list',textContent:'실제 PNG 또는 JPG 파일을 저장소의 screenshots/'+p.id+'/01.png, 02.jpg … 경로에 추가하고 화면 파일 경로를 입력하면 상세 페이지에 표시됩니다. 포트폴리오에 공개할 권한이 있는 화면만 사용하세요.'}));}for(const id of ['up','down','remove'])$('#'+id).disabled=!p;}
const blank=(id,name)=>({id,name,kind:'개인 프로젝트',status:'개발 중',desc:'',startDate:'',endDate:'',ongoing:true,period:'',role:'',team:'',progress:true,cats:[],goal:'',stack:[],techUsage:[],work:[],architecture:[],process:[],diagramNote:'',troubles:[],metric:'',metricLabel:'',result:[],operation:'',skills:[],repo:'',live:'',screenCaptions:['실제 화면 01','실제 화면 02','실제 화면 03','실제 화면 04'],extra:[],screen:{note:'',refs:[]}});
function action(fn){return async()=>{try{await fn();}catch(err){status(err.message,true);}};}
$('#save').onclick=action(persist);
$('#preview').onclick=action(()=>{persist();window.open('../?preview=1'+(selected==='profile'?'':'#project/'+selected),'_blank','noopener');});
$('#export').onclick=action(()=>{persist();const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));const a=el('a',{href:url,download:'portfolio.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('portfolio.json을 다운로드했습니다. 저장소의 data/portfolio.json을 교체한 후 커밋하세요.');});
$('#import').onclick=()=>$('#file').click();$('#file').onchange=action(async()=>{const f=$('#file').files[0];if(!f)return;const next=validateData(JSON.parse(await f.text()));if(confirm('현재 임시 편집 내용을 가져온 파일로 교체하시겠습니까?')){data=next;selected='profile';render();persist();}$('#file').value='';});
$('#add').onclick=action(()=>{sync();const id=prompt('프로젝트 ID (영문 소문자·숫자·하이픈):');if(id===null)return;if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)||data.projects.some(p=>p.id===id)||id==='profile')throw Error('ID가 올바르지 않거나 중복됩니다.');const name=prompt('프로젝트명:');if(!name?.trim())return;data.projects.push(blank(id,name.trim()));selected=id;render();});
$('#remove').onclick=action(()=>{sync();if(!confirm('이 프로젝트를 임시 편집본에서 삭제하시겠습니까?'))return;data.projects=data.projects.filter(p=>p.id!==selected);selected='profile';render();});
function move(delta){sync();const i=data.projects.findIndex(p=>p.id===selected),j=i+delta;if(i<0||j<0||j>=data.projects.length)return;[data.projects[i],data.projects[j]]=[data.projects[j],data.projects[i]];render();}
$('#up').onclick=action(()=>move(-1));$('#down').onclick=action(()=>move(1));
$('#reset').onclick=action(async()=>{if(!confirm('이 브라우저의 임시 편집본만 초기화하시겠습니까?'))return;localStorage.removeItem(PREVIEW_KEY);data=await loadData('../data/portfolio.json');selected='profile';render();status('공개 JSON 내용으로 초기화했습니다.');});
(async()=>{try{data=await loadData('../data/portfolio.json',true);render();status('편집할 항목을 선택하세요.');}catch(err){status(err.message+' — 로컬에서는 HTTP 서버로 열어 주세요.',true);}})();
