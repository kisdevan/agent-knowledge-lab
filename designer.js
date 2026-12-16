(()=>{
const docs=[
 ['KNOWLEDGE_MAP','지식 지도','어떤 질문에 어떤 출처를 쓸까요? 문서명·날짜·관련 개념을 연결하세요.','질문에 맞는 자료를 아래 지도에서 찾고 출처와 기준일을 밝혀라.'],
 ['KNOWHOW','나의 판단 기준','예: 첫 수업에서 질문이 없으면 익명 질문을 먼저 받는다. 예외와 실제 사례도 적어 보세요.','상황과 예외를 확인하고 경험에서 나온 판단은 사실과 구분하라.'],
 ['WIKI_RULES','위키 관리 규칙','자료가 충돌하면 누구에게 확인하나요? 수정 전 검토 절차도 적으세요.','출처가 다른 주장을 임의로 합치지 말고 변경 이유와 검토 결과를 남겨라.'],
 ['INDEX','위키 본문과 색인','원문에서 확인한 사실마다 출처를 붙이고 관련 주제를 연결하세요.','관련 항목과 출처를 함께 조회하라.'],
 ['GLOSSARY','용어집','용어 · 뜻 · 헷갈리는 표현','아래 정의를 우선하라.'],
 ['SOURCES','출처 목록','자료명 · 날짜 · 링크 · 신뢰 범위','원문과 기준일을 확인하라.'],
 ['SKILL','반복 업무 절차','언제 시작하고 어떤 순서로 처리하나요? 완료 기준과 승인 지점을 적으세요.','필요한 자료와 권한을 먼저 확인하라.']
];
const trials=[['question','공통 질문','예: 초보자 수업에서 질문이 없을 때 어떻게 할까요?'],...['A · 자료 없이','B · 원문만 제공','C · 작성한 위키 제공'].flatMap((v,i)=>[['answer'+i,v,'답변과 근거를 붙여 넣으세요.'],...['정확성','근거','실무 활용성','판단 기준 반영'].map((s,j)=>['score'+i+j,s,'점수'])]),['feedback','동료 피드백','어떤 근거가 빠졌나요? 반례가 있나요?'],['retry','수정 후 다시 받은 답변','변경한 규칙과 결과의 차이를 기록하세요.']];
Object.assign(lessons[1],{title:'에이전트는 어떻게 내 노하우를 축적할까?',summary:'업무 자료를 위키로 만들고 같은 질문에 대한 세 답변을 비교합니다.',goal:'출처가 있는 사실과 내 판단 기준을 구분하고 동료 피드백으로 개선합니다.',concepts:['Hermes Agent는 기억과 스킬을 활용하는 공통 실험 도구입니다. 다른 도구로도 실습할 수 있어요.','위키는 사실과 출처를 연결하고 스킬은 반복할 절차를 설명합니다.','하네스는 도구 사용과 사람의 확인 등 실행 조건을 관리합니다.'],steps:['0–10분 · Hermes 없이도 경험을 남길 수 있을까요?','10–25분 · 기억, 지식, 실행 규칙을 나눠 봅니다.','25–40분 · Anthropic Knowledge Wiki에서 출처와 충돌을 다루는 방법을 살펴봅니다.','40–60분 · 업무 자료 2~3개와 노하우 하나를 위키로 만듭니다.','60–70분 · 휴식과 AI 작업 결과 확인','70–95분 · 서로 시연하고 세 답변을 평가합니다.','95–110분 · 동료의 반례를 반영해 다시 질문합니다.','110–120분 · 좋아진 점과 나빠진 점을 공유합니다.'],result:'지식 지도, 노하우, 위키 규칙과 비교 실험 기록',homework:'새 자료를 추가하고 같은 질문의 답변이 어떻게 달라지는지 확인해 오세요.',prompt:'첨부한 자료만 사용해 주제별 위키를 Markdown으로 만들어 줘. 각 사실에 출처와 날짜를 달고 충돌하는 내용은 나란히 남겨 줘. 나의 경험은 적용 조건과 예외로 구분하고 추측은 확인 질문으로 바꿔 줘.',check:['출처를 확인했다','세 답변을 비교했다','피드백을 반영해 다시 실험했다']});
const list=p=>[p,...(Array.isArray(p.designs)?p.designs.filter(d=>d&&typeof d==='object'):[])];
let n=0,owner,admin=null;
const active=()=>list(state.project)[n]||state.project;
const title=(d,i)=>d.name||'에이전트 '+(i+1);
const md=(d,fields,h)=>'# '+h+'\n\n'+fields.map(([k,l])=>'## '+l+'\n\n'+(d[k]||'작성 필요')).join('\n\n');
const btn=(k,l)=>'<button class="button light" data-design="'+k+'">'+l+'</button>';
function fields(rows,d){return rows.map(([k,l,h],i)=>h==='점수'?'<label style="display:inline-block;margin:6px">'+l+' <select data-dfield="'+k+'">'+['',1,2,3,4,5].map(v=>'<option value="'+v+'" '+(String(v)===d[k]?'selected':'')+'>'+(v||'–')+'</option>').join('')+'</select></label>':'<div class="field" style="margin:16px 0"><label for="ds-'+k+'">'+l+'</label><textarea id="ds-'+k+'" data-dfield="'+k+'" placeholder="'+esc(h)+'">'+esc(d[k]||'')+'</textarea></div>').join('')}
const notice='로그인하면 교육 관리자가 피드백을 위해 저장된 기획서, 위키, 실험, 노트와 회차 기록을 읽을 수 있습니다. 민감한 자료는 제외하세요.';
const uploads=d=>Array.isArray(d.markdownFiles)?d.markdownFiles.filter(x=>typeof x?.name==='string'&&typeof x.text==='string'):[];
function fileRows(d,review=false){return uploads(d).map((f,i)=>'<details style="margin:12px 0;overflow-wrap:anywhere"><summary style="cursor:pointer">'+esc(f.name)+'</summary><pre style="white-space:pre-wrap;max-height:320px;overflow:auto">'+esc(f.text)+'</pre>'+(review?'':btn('file'+i,'원문 다운로드')+' '+btn('use'+i,'위키에 추가')+' '+btn('remove'+i,'첨부 삭제'))+'</details>').join('')}
function filePanel(d){return '<section class="panel" style="margin-bottom:18px"><h2>내 Markdown 자료</h2><p>선택한 에이전트에 원문을 보관합니다. 여러 파일 선택 가능 · 파일당 300KB, 전체 에이전트 합계 2MB. 로그인 시 관리자가 읽을 수 있습니다.</p><label class="button light" for="md-upload">MD 파일 업로드</label><input hidden multiple type="file" id="md-upload" accept=".md,.markdown"><p role="status" id="md-message"></p><div id="md-files">'+fileRows(d)+'</div></section>'}
document.addEventListener('change',async e=>{
const input=e.target;if(input.id!=='md-upload')return;
const d=active(),msg=document.querySelector('#md-message'),files=Array.from(input.files);input.disabled=true;
try{
let size=list(state.project).flatMap(uploads).reduce((s,f)=>s+new Blob([f.text]).size,0),added=[];
for(const f of files){
if(!/\.(md|markdown)$/i.test(f.name)||f.size>300000||!f.size)throw Error('비어 있지 않은 300KB 이하 MD 파일을 선택하세요.');
const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer());
if(!text.trim()||text.includes('\0'))throw Error('텍스트가 있는 Markdown 파일을 선택하세요.');
if([...uploads(d),...added].some(x=>x.name===f.name&&x.text===text))continue;
if((size+=f.size)>2000000)throw Error('전체 첨부 용량이 2MB를 넘습니다.');
added.push({name:f.name,text})
}
if(!input.isConnected||active()!==d)return;
if(!added.length){msg.textContent='이미 첨부된 자료입니다.';return}
d.markdownFiles=uploads(d).concat(added);
msg.textContent=save()?added.length+'개 추가 · 계정에서 동기화 상태를 확인하세요.':'저장 실패 · 원본을 보관하세요.';
document.querySelector('#md-files').innerHTML=fileRows(d);
}catch(err){msg.textContent=err instanceof TypeError?'UTF-8 형식으로 저장한 뒤 다시 시도하세요.':err.message}finally{input.disabled=false;input.value=''}
});
function designer(){
const d=active(),all=list(state.project);
return pageHead('AGENT DESIGNER','에이전트 디자이너','기획서와 2회차 실험은 에이전트별로 저장됩니다. 리서치와 공통 작업 공간은 함께 사용합니다.')+'<div class="note">'+notice+'</div><section class="panel" style="margin:18px 0"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><select style="padding:12px;max-width:100%;flex:1;min-width:140px;border-radius:9px" aria-label="에이전트 선택" id="ds-list">'+all.map((a,i)=>'<option '+(i===n?'selected':'')+' value="'+i+'">'+(i+1)+' · '+esc(title(a,i))+'</option>').join('')+'</select>'+btn('new','＋ 새 에이전트')+btn('copy','복제')+'</div><p role="status" id="ds-status">총 '+all.length+'개 · 저장 상태는 학습 기록 계정에서 확인하세요.</p><details '+(location.hash==='#project'?'open':'')+'><summary style="cursor:pointer;font-weight:bold">기획서 편집</summary>'+fields(projectFields,d)+btn('brief','AGENTS.md 다운로드')+'</details></section>'+filePanel(d)+'<section class="panel"><h2>02 · 노하우를 위키로 만들기</h2><p>예를 들어 교육 운영자는 설문 결과를 사실로, “질문이 없으면 익명으로 먼저 받는다”를 경험으로 구분합니다. PM은 기능 우선순위, 마케터는 고객 반응을 판단한 사례로 시작해 보세요.</p><a href="#lesson/1">수업 순서와 AI 요청문</a> · <a target="_blank" rel="noopener" href="https://github.com/anthropics/claude-quickstarts/tree/main/managed-agents/knowledge-wiki">Anthropic 예제 보기 ↗</a>'+docs.map((r,i)=>(i===3?'<details><summary>선택 문서 4개 더 보기</summary>':'')+fields([r],d)+btn(i,r[0]+'.md ↓')).join('')+'</details></section><section class="panel" style="margin-top:18px"><h2>같은 질문으로 비교하기</h2><p>같은 모델에서 매번 새 대화를 열고 기억 기능을 끈 뒤 자료만 바꿔 보세요. 각 항목을 1점(미흡)부터 5점(충분)까지 평가하세요.</p>'+fields(trials,d)+btn('test','비교 실험.md ↓')+'</section>'}
project=designer;
document.addEventListener('input',e=>{
let k=e.target.dataset.dfield;if(!k)return;
active()[k]=e.target.value;
if(k==='name')document.querySelector('#ds-list').options[n].textContent=(n+1)+' · '+title(active(),n);
document.querySelector('#ds-status').textContent=save()?'변경 반영 · 계정에서 동기화 상태를 확인하세요.':'저장 실패 · 기록을 백업하세요.';
});
document.addEventListener('change',e=>{if(e.target.id==='ds-list'){n=Number(e.target.value);render()}});
document.addEventListener('click',e=>{
let k=e.target.dataset.design;if(k==null)return;
let d=active();
const match=k.match(/^(file|use|remove)(\d+)$/);
if(match){
const i=Number(match[2]),items=uploads(d),f=items[i];if(!f)return;
if(match[1]==='file')return labDownload(f.name,f.text,'text/markdown;charset=utf-8');
if(match[1]==='remove'){if(!confirm(f.name+' 첨부를 삭제할까요? 위키에 추가한 내용은 유지됩니다.'))return;items.splice(i,1);d.markdownFiles=items}
else{const target=docs.find(r=>r[0].toLowerCase()===f.name.replace(/\.(md|markdown)$/i,'').toLowerCase())?.[0]||'INDEX';
if(!confirm(target+'.md 끝에 원문을 추가할까요? 기존 내용은 유지됩니다.'))return;
d[target]=[d[target],f.text].filter(Boolean).join('\n\n');}
const ok=save();render();if(!ok)alert('저장 실패 · 원본을 보관하세요.');return}
if(k==='new'||k==='copy'){
let {designs,...copy}=d;
let next=k==='new'?{}:{...copy,name:title(d,n)+' 복사본'};
state.project.designs=list(state.project).slice(1).concat(next);n=state.project.designs.length;
let ok=save();render();if(!ok)alert('저장 실패 · 백업을 확인하세요.');document.querySelector('#ds-name')?.focus();return}
let [file,body]=k==='brief'?['AGENTS',md(d,projectFields,title(d,n))]:k==='test'?['experiment',md(d,trials.map(([key,l,h])=>[key,h==='점수'?('ABC'[Number(key[5])]+' · '+l):l]),title(d,n)+' 비교 실험')]:[docs[k][0],'# '+docs[k][1]+' · '+title(d,n)+'\n\n'+docs[k][3]+'\n\n'+(d[docs[k][0]]||'작성 필요')];
if(file==='SKILL')body='---\nname: lab-agent-'+(n+1)+'\ndescription: '+JSON.stringify(String(d.task||title(d,n)))+'\n---\n'+body;
labDownload(file+'.md',body,'text/markdown;charset=utf-8')
});
function readFields(d,rows){return rows.filter(([k])=>d?.[k]!=null&&d[k]!=='').map(([k,l])=>'<p style="white-space:pre-wrap;overflow-wrap:anywhere"><strong>'+esc(l)+'</strong><br>'+esc(d[k])+'</p>').join('')}
function reviewRow({body:b,kind:k}){
if(!b)return '';
if(k==='project')return list(b).map((d,i)=>'<h3>'+esc(title(d,i))+'</h3>'+fileRows(d,true)+readFields(d,[...projectFields,...docs,...trials.map(([key,l,h])=>[key,h==='점수'?('ABC'[Number(key[5])]+' · '+l):l])])).join('');
if(k==='research')return '<h3>리서치 노트</h3>'+readFields(b,researchFields);
if(k==='workspaces')return labSpaces.map((s,i)=>b[i]?'<h3>'+esc(s.title)+'</h3>'+readFields(b[i],s.fields):'').join('');
return '<p>완료 표시 '+Object.values(b).filter(Boolean).length+'개</p>'}
async function review(){
app.innerHTML=pageHead('READ ONLY','교육생 자료','계정에 저장된 자료만 표시됩니다. 이름 옆 번호로 동명이인을 구분하세요.')+'<div id="students">권한과 기록을 확인하고 있습니다.</div>';
const el=document.querySelector('#students');if(!admin){el.textContent='관리자 로그인이 필요합니다.';return}
try{const groups=new Map();for(let start=0;;start+=100){const {data,error}=await admin.rpc('lab_review').order('learner_id').order('kind').range(start,start+99);if(error)throw error;
for(const row of data){if(!groups.has(row.learner_id))groups.set(row.learner_id,[]);groups.get(row.learner_id).push(row)}if(data.length<100)break}
el.innerHTML=[...groups].map(([id,rows])=>'<details class="panel" style="margin-bottom:12px"><summary style="cursor:pointer">'+esc(rows[0].learner)+' · '+esc(id.slice(0,8))+'</summary>'+rows.map(reviewRow).join('')+'</details>').join('')||'저장된 기록이 없습니다.'
}catch{el.textContent='열람 권한 또는 연결 상태를 확인하세요.'}}
window.labAccount=(client,user)=>{admin=user?.email==='kisdevan@gmail.com'?client:null;document.querySelector('#reviewNav')?.remove();if(admin)document.querySelector('.nav').insertAdjacentHTML('beforeend','<button id="reviewNav" data-view="review">교육생 자료 · 읽기 전용</button>')};
const base=render;
window.removeEventListener('hashchange',labRender);window.removeEventListener('hashchange',labEnhance);
render=function(){
if(owner!==state.project){owner=state.project;n=0}
if(location.hash==='#review'){review();return}
if(location.hash==='#wiki'){app.innerHTML=designer();app.querySelector('details').open=false;window.scrollTo(0,0);return}
base();
if(['#lesson/1','#workspace/1'].includes(location.hash))app.insertAdjacentHTML('afterbegin','<section class="panel" style="margin-bottom:18px"><h2>2회차 · 위키 실험</h2><p>공개 자료 2~3개와 본인의 노하우 한 가지를 준비하세요.</p><button class="button" data-go="wiki">에이전트별 위키와 실험 열기</button></section>');
if(location.hash!=='#project'&&app.querySelector('textarea,[data-check]'))app.insertAdjacentHTML('afterbegin','<div class="note">'+notice+'</div>')
};
window.addEventListener('hashchange',render);render();
})();