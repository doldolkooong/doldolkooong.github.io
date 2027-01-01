'use strict';
const PREVIEW_KEY='portfolio-v3-draft';
const safeURL=u=>{try{const v=new URL(u);return ['https:','http:'].includes(v.protocol)?v.href:'';}catch{return '';}};
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function validateData(d){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x), str=x=>typeof x==='string', strings=x=>Array.isArray(x)&&x.every(str), rows=(x,n)=>Array.isArray(x)&&x.every(r=>strings(r)&&r.length===n);
 if(!obj(d)||!obj(d.profile)||!Array.isArray(d.projects))throw Error('프로필 또는 프로젝트 데이터가 올바르지 않습니다.');
 const f=d.profile; for(const k of ['name','role','intro','gpa','github'])if(!str(f[k]))throw Error('프로필 필드 오류: '+k);
 for(const k of ['certifications','experience','learning','skills'])if(!rows(f[k],2))throw Error('프로필 목록 오류: '+k);
 if(!f.name.trim()||(f.github&&!safeURL(f.github)))throw Error('프로필 이름 또는 GitHub 주소를 확인하세요.');
 if(f.blog!=null&&(!str(f.blog)||(f.blog&&!safeURL(f.blog))))throw Error('블로그 URL을 확인하세요.');
 const ids=new Set();
 for(const p of d.projects){
  if(!obj(p)||!str(p.id)||! /^[a-z0-9][a-z0-9-]{0,63}$/.test(p.id)||ids.has(p.id))throw Error('프로젝트 ID는 중복되지 않는 영문 소문자·숫자·하이픈이어야 합니다.');ids.add(p.id);
  for(const k of ['name','kind','status','desc','period','role','team','metric','metricLabel','goal','operation','diagramNote','startDate','endDate'])if(!str(p[k]))throw Error(p.id+' 필드 오류: '+k);
  if(!p.name.trim())throw Error(p.id+' 프로젝트명이 비어 있습니다.');
  for(const k of ['cats','stack','result','skills','screenCaptions'])if(!strings(p[k]))throw Error(p.id+' 목록 오류: '+k);
  for(const k of ['work','techUsage'])if(!rows(p[k],2))throw Error(p.id+' 표 오류: '+k);
  if(!rows(p.troubles,4))throw Error(p.id+' 트러블슈팅 오류');
  for(const k of ['architecture','process'])if(!Array.isArray(p[k])||!p[k].every(r=>strings(r)&&r.length>=2&&r.every(v=>v.trim())))throw Error(p.id+' 구성도 오류: '+k);
  if(typeof p.ongoing!=='boolean'||typeof p.progress!=='boolean')throw Error(p.id+' 상태 오류');
  for(const k of ['startDate','endDate'])if(p[k]&&!/^\d{4}-\d{2}-\d{2}$/.test(p[k]))throw Error(p.id+' 날짜 형식 오류');
  if(p.startDate&&p.endDate&&p.endDate<p.startDate)throw Error(p.id+' 종료일이 시작일보다 빠릅니다.');
  if(!obj(p.screen)||!str(p.screen.note)||!rows(p.screen.refs,2))throw Error(p.id+' 화면 자료 오류');
  for(const u of [p.repo,p.live,p.unverifiedRepo,...p.screen.refs.map(r=>r[1]),...(p.extra||[]).map(r=>r[1])])if(u&&!safeURL(u))throw Error(p.id+' 링크는 HTTP(S) 주소만 허용합니다.');
  if(p.extra&&!rows(p.extra,3))throw Error(p.id+' 추가 자료 오류');
  for(const k of ['question','insight','erdNote','publicScore','privateScore','personal','context'])if(p[k]!=null&&!str(p[k]))throw Error(p.id+' 텍스트 필드 오류 '+k);
  for(const k of ['captures','entities','relations','chart','source','focus'])if(p[k]!=null&&!strings(p[k]))throw Error(p.id+' 목록 오류 '+k);
  if(p.layers&&!rows(p.layers,3))throw Error(p.id+' 구성 요소 입력 오류');
  if(p.links!=null&&(!rows(p.links,4)||p.links.some(([a,b,label])=>a===b||!label.trim()||[a,b].some(i=>!/^[1-9][0-9]*$/.test(i)||!p.entities?.[Number(i)-1]))))throw Error(p.id+' ERD 연결 번호와 관계를 확인하세요.');
  if(p.physical!=null&&typeof p.physical!=='boolean')throw Error(p.id+' ERD 형식 오류');
  if(p.captures?.length>p.screenCaptions.length)throw Error(p.id+' 화면별 설명을 입력하세요.');
  if(p.thumbnail!=null&&(!str(p.thumbnail)||(p.thumbnail&&p.thumbnail!=='screenshots/'+p.id+'/thumb.jpg'&&!p.captures?.includes(p.thumbnail))))throw Error(p.id+' 썸네일 파일 경로를 확인하세요.');
  if(p.thumbnailAlt!=null&&!str(p.thumbnailAlt))throw Error(p.id+' 썸네일 설명을 확인하세요.');
  if(p.captures?.some(path=>!path.startsWith('screenshots/'+p.id+'/')||!/^screenshots\/[a-z0-9-]+\/\d\d\.(?:png|jpe?g)$/.test(path)))throw Error(p.id+' 화면 경로 오류');
  if(p.chart?.length&&(p.chart.length<2||p.chart.slice(1).some(x=>!/^.+\|\d+(\.\d+)?$/.test(x)||!(Number(x.split('|')[1])>0))))throw Error(p.id+' 차트는 제목 다음에 항목|양수 형식으로 입력하세요.');
 }
 return d;
}
async function loadData(path,preview=false){
 if(preview){const v=localStorage.getItem(PREVIEW_KEY);if(v)return validateData(JSON.parse(v));}
 const res=await fetch(path,{cache:'no-cache'});if(!res.ok)throw Error('portfolio.json 로드 실패: '+res.status);return validateData(await res.json());
}
