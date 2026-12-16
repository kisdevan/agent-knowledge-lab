(()=>{
const pane=document.createElement('dialog');
pane.style.cssText='margin:auto 0 auto auto;width:min(490px,100%);height:100dvh;max-height:100dvh;max-width:100%;border:0;padding:22px;color:#17231d;background:#f5f7f1;overflow:auto';
pane.innerHTML=`<button class="button light" style="float:right" id="hc-close">닫기</button><h2>Hermes 학습 튜터</h2>
<details class="panel"><summary style="cursor:pointer">처음 연결하기 · 내 PC에서 실행</summary>
<p>모델을 설정한 수업용 Hermes 환경과 Python 3.9 이상이 필요합니다. 개인 자료와 도구 권한을 분리한 환경에서 사용하세요. 기존 게이트웨이가 8642 포트를 쓰면 먼저 종료하세요.</p>
<a href="lab_hermes.py" download>① 로컬 서버 다운로드</a> · <a href="https://hermesagent.com/docs/user-guide/features/api-server" target="_blank" rel="noopener">공식 설정</a>
<p>② Hermes가 설치된 터미널에서 다운로드 폴더로 이동해 실행하세요. Windows에서 WSL을 쓰면 WSL 터미널에서 실행합니다.</p><pre>python3 lab_hermes.py</pre>
<p>③ 아래에 터미널의 연결 코드를 넣고 연결하세요. 로컬 네트워크 접근 요청이 뜨면 허용하세요. 종료는 Ctrl+C입니다. 코드는 다른 사람에게 공유하지 마세요.</p></details>
<p><input id="hc-code" style="padding:9px;width:65%" type="password" autocomplete="off" placeholder="터미널 연결 코드" aria-label="연결 코드"> <button class="button" id="hc-connect">연결</button></p>
<p role="status" id="hc-state">연결 대기 중</p>
<details class="panel"><summary style="cursor:pointer">2회차 실습 · 근거가 답을 바꿀까?</summary><p>한 가지 질문을 정하세요. 예를 들어 “수업 중 질문이 없으면 어떻게 진행할까요?”를 사용합니다.</p><p>① 자료 없이 ② 설문 원문으로 ③ 판단 기준을 정리한 위키로 질문하세요. 조건이 바뀌면 화면 대화가 초기화됩니다. Hermes 자체 기억은 남을 수 있습니다.</p><p>브라우저 → 내 PC의 연결 서버 → Hermes → 설정된 모델 순서로 전달됩니다. 응답에서 출처와 예외를 찾아 2회차 실험표에 기록하세요.</p><button class="button light" id="hc-wiki">실험표 열기</button></details>
<p><label>질문에 첨부할 자료 <select id="hc-src" style="max-width:100%;padding:8px"></select></label></p>
<details><summary>전송 자료 미리보기</summary><pre id="hc-preview" style="max-height:180px;overflow:auto;white-space:pre-wrap"></pre></details>
<p style="font-size:13px">질문과 선택 자료, 최근 대화 최대 5쌍이 Hermes와 설정한 모델에 전달됩니다. 외부 모델 비용이 발생할 수 있습니다. 대화는 LMS에 자동 저장되지 않습니다.</p>
<div id="hc-log" aria-live="polite"></div><textarea style="width:100%;padding:12px" rows="3" id="hc-q" placeholder="질문을 입력하세요" maxlength="3000"></textarea>
<button class="button" id="hc-send">질문 보내기</button> <button class="button light" id="hc-clear">새 대화</button> <button class="button light" id="hc-off">연결 해제</button>`;
document.body.append(pane);
const el=id=>pane.querySelector('#hc-'+id);
let history=[],data=[],session=0,token='',pending=false;
function reset(){session++;history=[];el('log').replaceChildren();pending=false;el('send').disabled=false;el('connect').disabled=false;el('state').textContent=token?'연결됨':'연결 대기 중'}
function disconnect(){token='';el('code').value='';el('q').value='';reset();data=[];el('src').replaceChildren();el('preview').textContent='';pane.close()}
function show(){
const p=state.project,idx=Number(document.querySelector('#ds-list')?.value||0),d=idx?p.designs[idx-1]:p;
const rows=[['A · 자료 없음',''],['수업 · 2회차',JSON.stringify(lessons[1])]];
if(document.querySelector('#ds-list')){
for(const f of Array.isArray(d.markdownFiles)?d.markdownFiles:[])if(typeof f?.text==='string')rows.push(['B · '+f.name,f.text]);
const wiki=['KNOWLEDGE_MAP','KNOWHOW','WIKI_RULES','INDEX','GLOSSARY','SOURCES','SKILL'].filter(k=>d[k]).map(k=>k+'.md\n'+d[k]).join('\n');
if(wiki)rows.push(['C · '+(d.name||'현재 에이전트')+' 위키',wiki]);
}
if(JSON.stringify(rows)!==JSON.stringify(data)){reset();data=rows;el('src').replaceChildren(...rows.map(([s],i)=>new Option(s,String(i))));el('preview').textContent='원문과 위키는 디자이너에서 에이전트를 선택하고 열어 주세요.'}
pane.showModal()}
const button=document.createElement('button');button.className='button';button.textContent='Hermes 튜터';button.onclick=show;document.querySelector('.top').replaceChild(button,document.querySelector('.top .tag'));
const mobile=button.cloneNode(true);mobile.onclick=show;mobile.className='mobile-tutor';document.querySelector('.nav').append(mobile);const style=document.createElement('style');style.textContent='.nav .mobile-tutor{display:none}@media(max-width:1000px){.nav .mobile-tutor{display:block}}';document.head.append(style);
el('close').onclick=()=>pane.close();el('off').onclick=disconnect;el('clear').onclick=reset;
el('wiki').onclick=()=>{pane.close();location.hash='wiki'};
el('src').onchange=()=>{reset();el('preview').textContent=data[el('src').value][1]||'자료 없음'};
window.addEventListener('hashchange',()=>{pane.close();reset();el('q').value=''});
const previous=window.labAccount;window.labAccount=(...args)=>{disconnect();previous?.(...args)};
function line(name,value){const p=document.createElement('p');p.style.cssText='padding:14px;background:white;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere';p.textContent=name+'\n'+value;el('log').append(p)}
async function request(ping){
if(pending)return;
const key=ping?el('code').value.trim():token,question=el('q').value.trim(),status=el('state');
if(!key){status.textContent='터미널 연결 코드를 입력하고 연결하세요.';return}
if(!ping&&!question){status.textContent='질문을 입력하세요.';return}
const [label,source]=data[el('src').value],turns=history.slice(-10).concat(question),messages=turns.slice();
if(source)messages[messages.length-1]=JSON.stringify({question,reference:label,source});
const body=JSON.stringify(ping?{ping:true}:{messages});
if(new Blob([body]).size>120000){status.textContent='자료와 대화가 너무 깁니다. 새 대화를 시작하거나 짧은 자료를 선택하세요.';return}
const id=session;pending=true;el('connect').disabled=el('send').disabled=true;status.textContent=ping?'연결 확인 중…':'답변을 기다리는 중…';
try{
const response=await fetch('http://127.0.0.1:8765/chat',{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json','X-Lab-Token':key},body,signal:AbortSignal.timeout(ping?8000:125000)});
const result=await response.json();if(id!==session)return;
if(!response.ok){status.textContent=result.message;return}
token=key;status.textContent='Hermes 연결됨';
if(!ping){history=turns.concat(result.message);line('나 · '+label,question);line('Hermes',result.message);if(el('q').value.trim()===question)el('q').value='';el('q').scrollIntoView({block:'nearest'})}
}catch(e){if(id===session)status.textContent='응답을 받지 못했습니다. 내 PC의 서버 실행 상태와 브라우저 로컬 네트워크 권한을 확인하세요.'}
finally{if(id===session){pending=false;el('send').disabled=el('connect').disabled=false}}}
el('connect').onclick=()=>request(true);el('send').onclick=()=>request(false);
})();