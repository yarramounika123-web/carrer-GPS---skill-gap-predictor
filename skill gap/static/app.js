/* Styles are injected first so they always apply */
(function(){const st=document.createElement('style');st.id='extra-styles';st.textContent=`.proj-closes{font-size:10px!important;color:#168d69!important;min-height:0!important;margin:4px 0 10px!important}.proj-level{background:#fff5e7;color:#b17b34}

.bc-row{grid-template-columns:110px 1fr 44px!important}.bc-row .bc-sub{grid-column:2/4;font-size:9px;color:#8c958e;margin-top:-6px}.bc-val b{font-size:12px;color:var(--ink)}

:root{--muted:#5b655f}
body{font-size:15px}
.sidebar{width:262px}.main{margin-left:262px;width:calc(100% - 262px)}
.nav-label{font-size:11px;color:#6b746e}.nav-item b{font-size:15px}.nav-item small{font-size:12px;color:#6b746e}.nav-item>span:first-child{width:28px;height:28px;font-size:16px}
.brand b{font-size:17px}.brand small{font-size:10px;color:#6b746e}.sidebar-bottom{font-size:12px;color:#6b746e}
.top-actions{font-size:13px;color:#5b655f}.new-btn,.icon-btn,.outline-btn{font-size:13px}
.eyebrow{font-size:12px;color:#4f8a74}h1{font-size:34px}.subtitle{font-size:16px;color:#5b655f}
.count-pill,.step-tag,.skill-count{font-size:12px;color:#4d5852}
.panel-heading h2,.results-heading h2{font-size:21px}.panel-heading p{font-size:14px}
.field{font-size:14px}.field input,.field select{font-size:15px;padding:14px}
.skills-heading h3{font-size:17px}.skills-heading p{font-size:13px;color:#5b655f}
.skill-row-top{font-size:14px}.primary-btn{font-size:15px;padding:14px 20px}
.fine-print{font-size:12px;color:#5b655f}.muted{font-size:14px;color:#5b655f}
.quiz-intro .muted{font-size:15px;line-height:1.6}
.result-summary h2{font-size:24px}.result-summary p{font-size:14px}.readiness span{font-size:11px}.readiness b{font-size:18px}
.stat-card span,.stat-card small{font-size:13px}.stat-card b{font-size:30px}
.role-card h3{font-size:16px}.gap-top{font-size:14px}.priority{font-size:11px;padding:5px 8px}.gap-meta{font-size:13px;color:#5b655f}
.recommendation h3{font-size:15px}.recommendation p{font-size:14px;color:#4d5852}.rec-number{width:30px;height:30px;font-size:13px}
.project-card h3{font-size:17px}.project-card p{font-size:14px;color:#4d5852}.tag{font-size:12px}
.history-row{font-size:14px}.history-row.header{font-size:12px}
footer{font-size:12px}.toast{font-size:14px}
.quiz-skill{font-size:12px}.quiz-q{font-size:20px;line-height:1.4}.quiz-opt{font-size:16px;padding:14px 16px}
.quiz-nav .muted{font-size:14px}.quiz-box{padding:24px}
.chart-legend{font-size:13px;color:#4d5852}.bc-row{font-size:14px}.bc-row .bc-sub{font-size:12px!important}.bc-val b{font-size:15px!important}
.review-skill{font-size:11px}.review-item h3{font-size:16px}.review-item p{font-size:14px}
.proj-closes{font-size:13px!important}
@media(max-width:900px){.sidebar{width:215px}.main{margin-left:215px;width:calc(100% - 215px)}}
@media(max-width:650px){.sidebar{width:65px}.main{margin-left:65px;width:calc(100% - 65px)}h1{font-size:25px}}
body.dark{--muted:#b5beb8}body.dark .muted,body.dark .subtitle,body.dark .gap-meta,body.dark .recommendation p,body.dark .project-card p{color:#b5beb8}
.review-filter{display:flex;gap:10px;margin-bottom:10px}.rf.active{background:#168d69;color:#fff;border-color:#168d69}.r-badge{font-size:11px;font-weight:800;margin-left:8px}.r-badge.ok{color:#168d69}.r-badge.bad{color:#c45f59}
body{zoom:1.15}
`;document.head.appendChild(st)})();
const roleSelect=document.getElementById('careerRole');
const skillInputs=document.getElementById('skillInputs');
const toast=document.getElementById('toast');
let lastReport=null, roleData={};

function notify(message){toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2600)}
async function loadRoles(){
  try{
    const response=await fetch('/api/roles'); if(!response.ok) throw new Error('Could not load career roles');
    roleData=await response.json();
    roleSelect.innerHTML=Object.keys(roleData).map(role=>`<option value="${escapeHtml(role)}">${escapeHtml(role)}</option>`).join('');
    renderSkills();
    document.getElementById('roleCount').textContent=`${Object.keys(roleData).length} career paths`;
  }catch(error){notify(error.message)}
}
let quizData={}, quizList=[], quizIndex=0, quizAnswers={}, quizActive=false;
function renderSkills(){
  quizActive=false;
  const skills=roleData[roleSelect.value]||{};
  document.getElementById('skillCount').textContent=`${Object.keys(skills).length} skills`;
  skillInputs.innerHTML=`<div class="quiz-intro" style="grid-column:1/-1"><p class="muted">You will answer multiple-choice questions for each skill of <b>${escapeHtml(roleSelect.value)}</b>. Your skill score is calculated from your correct answers. No time limit.</p><p class="muted">Skills: ${Object.keys(skills).map(escapeHtml).join(' · ')}</p></div>`;
  btnReset();
}
function btnReset(){const b=document.getElementById('analyzeBtn');b.disabled=false;b.innerHTML='Start skill quiz <span>→</span>'}
function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
roleSelect.addEventListener('change',renderSkills);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const isAnswered=x=>quizAnswers[x.skill][x.qid]!==undefined;
async function startQuiz(){
  if(!document.getElementById('studentName').value.trim()){notify('Please enter your name first.');return}
  const btn=document.getElementById('analyzeBtn');btn.disabled=true;btn.textContent='Loading questions…';
  try{
    const r=await fetch('/api/questions?role='+encodeURIComponent(roleSelect.value));
    const data=await r.json();if(!r.ok)throw new Error(data.error||'Could not load questions');
    quizData=data;quizList=[];quizAnswers={};
    Object.entries(data).forEach(([skill,qs])=>{quizAnswers[skill]={};qs.forEach(q=>quizList.push({skill,qid:q.qid,q}))});
    if(!quizList.length)throw new Error('No questions available for this role.');
    shuffle(quizList);
    quizIndex=0;quizActive=true;renderQuestion();
  }catch(e){notify(e.message);btnReset()}
}
function renderQuestion(){
  const item=quizList[quizIndex];const chosen=quizAnswers[item.skill][item.qid];
  const answered=quizList.filter(isAnswered).length;
  const last=quizIndex===quizList.length-1;
  skillInputs.innerHTML=`<div class="quiz-box">
    <div class="quiz-top"><span class="quiz-skill">${escapeHtml(item.skill)}</span><span class="muted">Question ${quizIndex+1} of ${quizList.length}</span></div>
    <div class="quiz-bar"><div style="width:${answered/quizList.length*100}%"></div></div>
    <h3 class="quiz-q">${escapeHtml(item.q.q)}</h3>
    <div class="quiz-options">${item.q.options.map(o=>`<label class="quiz-opt ${chosen===o.k?'selected':''}"><input type="radio" name="opt" value="${o.k}" ${chosen===o.k?'checked':''}><span>${escapeHtml(o.t)}</span></label>`).join('')}</div>
    <div class="quiz-nav"><button class="outline-btn" id="qPrev" ${quizIndex===0?'disabled':''}>← Previous</button><span class="muted">${answered}/${quizList.length} answered</span><button class="outline-btn" id="qNext">${last?'Finish':'Next →'}</button></div>
  </div>`;
  skillInputs.querySelectorAll('input[name=opt]').forEach(inp=>inp.addEventListener('change',()=>{quizAnswers[item.skill][item.qid]=Number(inp.value);renderQuestion()}));
  document.getElementById('qPrev').addEventListener('click',()=>{quizIndex--;renderQuestion()});
  document.getElementById('qNext').addEventListener('click',()=>{if(last){submitQuiz()}else{quizIndex++;renderQuestion()}});
  const btn=document.getElementById('analyzeBtn');
  btn.disabled=answered<quizList.length;btn.innerHTML='Submit quiz & analyze <span>→</span>';
}
function submitQuiz(){
  const left=quizList.filter(x=>!isAnswered(x)).length;
  if(left){notify(`${left} question(s) unanswered. Use Previous to go back.`);return}
  submitAnswers();
}
document.getElementById('analyzeBtn').addEventListener('click',()=>{quizActive?submitQuiz():startQuiz()});
async function submitAnswers(){
  const btn=document.getElementById('analyzeBtn'); btn.disabled=true;btn.textContent='Analyzing…';
  try{
    const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:document.getElementById('studentName').value,role:roleSelect.value,answers:quizAnswers})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'Analysis failed');
    lastReport=data;renderReport(data);notify('Your skill gap report is ready.');
    renderSkills();
  }catch(error){notify(error.message);btn.disabled=false}
}
function renderReport(data){
  document.getElementById('results').classList.remove('hidden');
  document.getElementById('resultTitle').textContent=`${data.role} skill gap report`;
  document.getElementById('resultSubtitle').textContent=`Prepared for ${data.name}`;
  document.getElementById('readinessText').textContent=data.readiness;
  document.getElementById('gapsCount').textContent=data.total-data.matched;
  document.getElementById('matchedCount').textContent=data.matched;
  document.getElementById('averageGap').textContent=data.average_gap;
  const items=Object.entries(data.gaps).sort((a,b)=>b[1].gap-a[1].gap);
  document.getElementById('gapCards').innerHTML=`<article class="role-card"><h3>${escapeHtml(data.role)}</h3>${items.map(([skill,item])=>{
    const priority=item.gap>=25?'Critical':item.gap>=10?'Moderate':item.gap>0?'Low':'On target';
    const cls=item.gap>=25?'':item.gap>=10?'moderate':'low';
    return `<div class="gap-item"><div class="gap-top"><span>${escapeHtml(skill)}</span><span class="priority ${cls}">${priority}</span></div><div class="gap-track"><div class="gap-fill" style="width:${item.current}%"></div></div><div class="gap-meta">${data.quiz&&data.quiz[skill]?`Correct: ${data.quiz[skill].correct}/${data.quiz[skill].total} · `:''}Score: ${item.current}% · Target: ${item.required} · Gap: ${item.gap}</div></div>`;
  }).join('')}</article>`;
  const recs=data.recommendations;
  document.getElementById('recommendations').innerHTML=recs.length?recs.map((rec,i)=>`<div class="recommendation"><div class="rec-number">${i+1}</div><div><h3>${escapeHtml(rec.skill)} <span class="priority ${rec.priority==='Low'?'low':rec.priority==='Medium'?'moderate':''}">${rec.priority} priority</span></h3>${rec.resources.map(r=>`<p>• ${escapeHtml(r)}</p>`).join('')}</div></div>`).join(''):'<p class="muted">Great work — all assessed skills meet the selected role targets.</p>';
  renderExtras(data);renderProjects(data.projects,data.role);
  document.getElementById('results').scrollIntoView({behavior:'smooth',block:'start'});
  loadHistory();
}
document.getElementById('editAssessment').addEventListener('click',()=>{document.getElementById('assessmentPanel').scrollIntoView({behavior:'smooth'});document.getElementById('results').classList.add('hidden')});
document.getElementById('newAnalysis').addEventListener('click',()=>{renderSkills();document.getElementById('studentName').value='';document.getElementById('results').classList.add('hidden');document.getElementById('assessmentPanel').scrollIntoView({behavior:'smooth'});});
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>showSection(btn.dataset.target)));
document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>showSection(btn.dataset.go)));
function showSection(id){document.querySelectorAll('.page-section').forEach(s=>s.classList.toggle('active',s.id===id));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.target===id));if(id==='history')loadHistory();window.scrollTo({top:0,behavior:'smooth'})}
document.getElementById('themeBtn').addEventListener('click',()=>document.body.classList.toggle('dark'));
document.getElementById('refreshHistory').addEventListener('click',loadHistory);
async function loadHistory(){
  const target=document.getElementById('historyList');
  try{
    const response=await fetch('/api/history');const data=await response.json();
    if(!data.items.length){target.innerHTML='<p class="muted">No saved assessments yet. Complete your first analysis to see your progress.</p>';return}
    target.innerHTML='<div class="history-row header"><span>STUDENT</span><span>CAREER ROLE</span><span>READINESS</span><span>DATE</span></div>'+data.items.map(item=>`<div class="history-row"><span>${escapeHtml(item.name)}</span><span>${escapeHtml(item.role)}</span><span>${escapeHtml(item.readiness)}</span><span>${escapeHtml(item.created_at||'')}</span></div>`).join('');
  }catch(e){target.innerHTML='<p class="muted">Could not load saved assessments. Please refresh.</p>'}
}
loadRoles();loadHistory();
function radarChart(gaps){
  const skills=Object.keys(gaps),n=skills.length;
  if(n<3){return '<p class="muted">Not enough skills for a radar chart.</p>'}
  const cx=190,cy=170,R=110,pt=(i,v)=>{const ang=-Math.PI/2+i*2*Math.PI/n,r=R*v/100;return [cx+r*Math.cos(ang),cy+r*Math.sin(ang)]};
  const poly=vals=>vals.map((v,i)=>pt(i,v).join(',')).join(' ');
  const rings=[25,50,75,100].map(l=>`<polygon points="${poly(skills.map(()=>l))}" fill="none" stroke="currentColor" stroke-opacity=".15"/>`).join('');
  const axes=skills.map((_,i)=>{const [x,y]=pt(i,100);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="currentColor" stroke-opacity=".15"/>`}).join('');
  const labels=skills.map((s,i)=>{const [x,y]=pt(i,122);const anchor=x<cx-5?'end':x>cx+5?'start':'middle';return `<text x="${x}" y="${y}" font-size="13" text-anchor="${anchor}" dominant-baseline="middle" fill="currentColor">${escapeHtml(s)}</text>`}).join('');
  const tgt=skills.map(s=>gaps[s].required),cur=skills.map(s=>gaps[s].current);
  return `<svg viewBox="0 0 380 340" class="radar" role="img" aria-label="Radar chart of your quiz scores against role targets">${rings}${axes}
    <polygon points="${poly(tgt)}" fill="#c38a38" fill-opacity=".12" stroke="#c38a38" stroke-width="2" stroke-dasharray="5 3"/>
    <polygon points="${poly(cur)}" fill="#168d69" fill-opacity=".25" stroke="#168d69" stroke-width="2"/>${labels}</svg>
    <div class="chart-legend"><span><i style="background:#168d69"></i>Your score (%)</span><span><i style="background:#c38a38"></i>Role target</span></div>`;
}
function barChart(gaps,quiz){
  return Object.entries(gaps).map(([s,g])=>{
    const q=quiz&&quiz[s]?quiz[s]:null;
    const right=q?`${q.correct}/${q.total}`:`${g.current}%`;
    return `<div class="bc-row"><span class="bc-name">${escapeHtml(s)}</span><div class="bc-track"><div class="bc-fill" style="width:${g.current}%"></div><div class="bc-target" style="left:${g.required}%"></div></div><span class="bc-val"><b>${right}</b></span><span class="bc-sub">Score ${g.current}% · Target ${g.required}%</span></div>`}).join('');
}
function renderExtras(data){
  const results=document.getElementById('results');
  results.querySelectorAll('.extra-panel').forEach(e=>e.remove());
  const anchor=document.querySelector('.roadmap-panel');
  const chart=`<div class="panel extra-panel"><div class="panel-heading"><div><div class="eyebrow">VISUAL SUMMARY</div><h2>Your skills vs role target</h2></div></div><div class="chart-grid"><div>${radarChart(data.gaps)}</div><div class="bars">${barChart(data.gaps,data.quiz)}<p class="muted">Right side shows correct answers (for example 3/5). Green bar = your score, orange marker = role target.</p></div></div></div>`;
  const rev=data.review||[];
  const wrong=rev.filter(r=>!r.ok).length;
  const item=r=>`<div class="review-item ${r.ok?'is-ok':'is-bad'}" data-ok="${r.ok?1:0}"><div class="review-skill">${escapeHtml(r.skill)}</div> <span class="r-badge ${r.ok?'ok':'bad'}">${r.ok?'✓ Correct':'✗ Wrong'}</span><h3>${escapeHtml(r.q)}</h3>${r.ok?'':`<p class="r-wrong">Your answer: ${r.your===null?'Not answered':escapeHtml(r.your)}</p>`}<p class="r-right">Correct answer: ${escapeHtml(r.correct)}</p><p class="r-exp">${escapeHtml(r.explanation)}</p></div>`;
  const sorted=[...rev].sort((x,y)=>(x.ok-y.ok));
  const review=`<div class="panel extra-panel review-panel"><div class="panel-heading"><div><div class="eyebrow">LEARN FROM MISTAKES</div><h2>Answer review</h2></div><span class="step-tag">${wrong} wrong · ${rev.length-wrong} correct</span></div><div class="review-filter"><button class="outline-btn rf active" data-f="bad">Wrong answers (${wrong})</button> <button class="outline-btn rf" data-f="all">All questions (${rev.length})</button></div>${wrong===0?'<p class="success-note">Perfect score! You answered every question correctly.</p>':''}<div class="review-list">${sorted.map(item).join('')}</div></div>`;
  anchor.insertAdjacentHTML('beforebegin',chart);
  anchor.insertAdjacentHTML('afterend',review);
  const panel=document.querySelector('.review-panel');
  const apply=f=>{panel.querySelectorAll('.review-item').forEach(el=>{el.style.display=(f==='all'||el.dataset.ok==='0')?'':'none'});panel.querySelectorAll('.rf').forEach(b=>b.classList.toggle('active',b.dataset.f===f))};
  panel.querySelectorAll('.rf').forEach(b=>b.addEventListener('click',()=>apply(b.dataset.f)));
  apply(wrong?'bad':'all');
}

function projectCard(p){
  const closes=p.closes?`<p class="proj-closes">Closes your gap in: <b>${p.closes.map(escapeHtml).join(', ')}</b></p>`:'';
  return `<article class="project-card"><span class="project-icon">◇</span><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.desc)}</p>${closes}<span class="tag">${p.skills.map(escapeHtml).join(' · ')}</span> <span class="tag proj-level">${escapeHtml(p.level)}</span></article>`;
}
async function loadAllProjects(){
  try{const r=await fetch('/api/projects');const all=await r.json();paintProjects(all,false)}catch(e){}
}
function renderProjects(list,role){
  if(list&&list.length)paintProjects(list,true,role);
}
function paintProjects(list,personal,role){
  const grid=document.querySelector('#projects .project-grid');if(!grid)return;
  const sub=document.querySelector('#projects .subtitle');
  if(sub)sub.textContent=personal?`Recommended for you based on your ${role} skill gaps, most important first.`:'Small projects help turn a skill into something you can demonstrate. Take an assessment to get personal suggestions.';
  grid.innerHTML=list.map(projectCard).join('');
}
loadAllProjects();