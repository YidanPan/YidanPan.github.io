const {projects,notes}=JSON.parse(document.getElementById('portfolio-data').textContent);
const byId=id=>document.getElementById(id);
const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const names=['kairos','movie-agent','agentic-mini-rag','handwritten-digit-recognition','personal-website','cs61a'];
const content=[
  {label:'Kairos',category:'桌面应用',tag:'1.0.0 Preview',lead:'把今天的待办放在桌面上。',text:'支持重复提醒，清单和备份都留在本机。\n打开全屏应用时，智能模式会自动让开。',tip:'Windows 11 x64 或 macOS 12 及以上的 Apple Silicon 设备。页面中的任务仅供试用，刷新后会重置。'},
  {label:'Movie Agent',category:'AI 影像',tag:'2026.09',lead:'从一句故事梗概，到一组分镜。',text:'编剧、导演和分镜智能体一起拆解故事。\n每个镜头都能单独重做，进度随时保存。',tip:'这里用三组预设剧本、分镜草稿和彩色插画演示制作过程。任选一张分镜作为片头，再到剪辑页预览九秒样片。打开 ModelScope 可以体验完整的智能体工作流程。'},
  {label:'Agentic Mini RAG',category:'文档问答',tag:'2026.08',lead:'让本地文档回答你的问题。',text:'先检索相关段落，再交给本地模型组织回答。这里可以按关键词检索我的笔记标题和主题。',tip:'网页只演示关键词检索。完整项目通过 FAISS、Ollama 和 LangChain 在本地检索文档、生成回答并支持追问。'},
  {label:'手写数字识别',category:'机器学习',tag:'2026.09',lead:'随手写一个数字，让模型猜一猜。',text:'用 PyTorch 在 MNIST 上训练卷积神经网络。这里的识别直接在浏览器中运行，笔迹不会上传。',tip:'网页使用原项目 ImprovedCNN 权重的量化版本。预测值可能和桌面端略有差别，尤其是较细或不规则的笔迹。'},
  {label:'Personal Website',category:'个人网站',tag:'2026.08 – Now',lead:'给笔记、项目和日记找个家。',text:'用 Hexo 和自定义模板搭起这个网站。最近给笔记页加了一本能演示二叉树遍历的手绘笔记本。',tip:'点击缩略图可直接打开线上笔记页，试试前序、中序和后序遍历。'},
  {label:'CS 61A',category:'课程实践',tag:'2026.08',lead:'从一个函数，写到一个解释器。',text:'整理 CS 61A 的作业、实验和课程项目。用阶乘函数走一遍递归调用，看看每一层怎么返回结果。',tip:'页面上可以逐步查看 factorial(4) 的求值过程。项目仓库中保留了课程练习与实验代码。'}
];
const icon=id=>'<svg class="'+id+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const link=(href,label,cls='',title='')=>'<a class="'+cls+'" href="'+href+'" '+(title?'title="'+title+'" aria-label="'+title+'" ':'')+'target="_blank" rel="noopener">'+label+'</a>';
const escapeText=t=>{const e=document.createElement('span');e.textContent=t;return e.innerHTML};
const directory=$('.directory');
const descriptions=['桌面待办','AI 电影分镜','本地文档问答','卷积神经网络','个人网站','编程课程实践'];
let selected=-1;
directory.innerHTML=names.map((id,i)=>
  '<a class="project-entry" href="#'+id+'" aria-controls="feature">'+
  '<span class="number" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span>'+
  '<span class="node" aria-hidden="true"></span>'+
  '<span class="art" data-art="'+i+'" aria-hidden="true"></span>'+
  '<span class="project-label"><b>'+content[i].label+'</b><small>'+descriptions[i]+'</small></span></a>'
).join('');
const entries=all('.project-entry');
function select(index,action){
  const i=(index+names.length)%names.length,id=names[i],p=projects[id],copy=content[i];
  if(id!=="movie-agent")production.pause();
  selected=i;
  if(action&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
  entries.forEach((entry,n)=>{
    if(i===n)entry.setAttribute('aria-current','location');
    else entry.removeAttribute('aria-current');
  });
  directory.style.setProperty('--progress', (i / (names.length - 1) * 100) + '%');
  byId('pageIndex').textContent=String(i+1).padStart(2,'0');
  $('.showcase').dataset.work=id;
  byId('kind').innerHTML=copy.category+'<i></i><span>'+copy.tag+'</span>';
  byId('project').textContent=p.name;
  byId('lead').textContent=copy.lead;
  byId('blurb').textContent=copy.text;
  const github=p.links[i===0?2:0];
  const git=link(github,icon('git')+'GitHub'+icon('out'));
  const detail='<button class="open-details" aria-haspopup="dialog">项目介绍 '+icon('out')+'</button>';
  const extra=['','ModelScope','','','访问网站',''][i];
  if(i===0){
    byId('cta').innerHTML=link(p.links[0],icon('win')+'Windows'+icon('get'),'btn primary','下载 Windows 11 x64 预览版')+
      link(p.links[1],icon('mac')+'macOS'+icon('get'),'btn','下载 macOS 12+ Apple Silicon 预览版');
    byId('support').innerHTML=git+'<i></i>'+link(p.links[3],'使用说明'+icon('out'))+'<i></i>'+detail;
  } else {
    byId('cta').innerHTML=link(github,icon('git')+'GitHub'+icon('out'),'btn primary')+(extra?link(p.links[1],extra+icon('out'),'btn'):'');
    byId('support').innerHTML=detail+(i===4?'<i></i>'+link('/Notes/','打开笔记'+icon('out')):'');
  }
  all('[data-demo]').forEach(d=>d.hidden=d.dataset.demo!==id);
  if(id==='movie-agent')production.show();
  if(action&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for (const block of [$('.copy'),$('[data-demo="'+id+'"]')])block.animate([{opacity:0.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
  }
  if(action&&directory.getBoundingClientRect().top<$('.nav').offsetHeight) {
    directory.scrollIntoView({block:'start',behavior:'instant'});
  }
}
function fromURL(){
  const n=names.indexOf(location.hash.slice(1));
  if(modal.open)modal.close();
  if(selected<0||n>=0||!location.hash||location.hash==='#overview')select(Math.max(n,0),false);
}
entries.forEach((entry,i)=>entry.addEventListener('click',e=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();select(i,true);
}));
window.addEventListener('hashchange',fromURL);
$('.next').onclick=()=>select(selected+1,true);
$('.prev').onclick=()=>select(selected-1,true);
const modal=byId('more');
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal&&!e.target.closest('#detail')){
 const b=modal.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)modal.close()
}});
byId('support').addEventListener('click',e=>{
 if(!e.target.closest('.open-details'))return;
 const p=projects[names[selected]],d=content[selected];
 const labels=selected===0?['Windows 11 x64','macOS · Apple Silicon','GitHub','中文使用说明']:['GitHub',selected===1?'ModelScope':'线上网站'];
 byId('detail').innerHTML='<h2 id="moreTitle">'+p.name+'</h2><div class="tech">'+(p.tech||'Windows 11 · macOS 12+ · 1.0.0 Preview')+'</div><p>'+d.tip+'</p><ul>'+p.bullets.map(t=>'<li>'+escapeText(t)+'</li>').join('')+'</ul><div class="support">'+p.links.map((l,i)=>link(l,labels[i]+icon('out'))).join('')+'</div>'+(selected===0?'<img src="/img/projects/kairos-today.png" alt="Kairos 原版 Windows 窗口">':'');
 modal.setAttribute('aria-labelledby','moreTitle');
 production.pause();modal.showModal();modal.scrollTop=0;
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.matches('input,textarea')||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 const inList=e.target.closest('.project-entry');
 const count=matchMedia('(max-width: 979px)').matches?3:1;
 const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-count,ArrowDown:count};
 if(['ArrowLeft','ArrowRight'].includes(e.key)||inList&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();
   const index=e.key==='Home'?0:e.key==='End'?names.length-1:selected+delta[e.key];
   select(index,true);
   if(inList)entries[selected].focus({preventScroll:true});
 }
});
const menu=$('.menu'),links=byId('navLinks');
function toggleMenu(open){menu.setAttribute('aria-expanded',open);links.classList.toggle('open',open)}
menu.onclick=()=>toggleMenu(!links.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggleMenu(false);menu.focus()}});
const mode = document.getElementById('mode');
  const root = document.documentElement;
  const key = 'user-color-scheme';
  function setTheme(dark) {
    root.dataset.userColorScheme = dark ? 'dark' : 'light';
    mode.setAttribute('aria-pressed', String(dark));
  }
  setTheme(root.dataset.userColorScheme === 'dark');
  mode.addEventListener('click', () => {
    setTheme(root.dataset.userColorScheme !== 'dark');
    try { localStorage.setItem(key, root.dataset.userColorScheme); } catch (_) {}
  });
  window.addEventListener('storage', event => {
    if (event.key === key) setTheme(event.newValue === 'dark');
  });



const date=new Date();
byId('date').textContent=date.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
const tasks=byId('tasks'),form=byId('taskForm'),field=form.querySelector('input');
function progress(){
 const n=tasks.querySelectorAll('input:checked').length,total=tasks.children.length;
 const pct=Math.round(n/total*100)+'%';
 byId('done').textContent='已完成 '+n+' / '+total;
 byId('pct').textContent=pct;byId('fill').style.width=pct;
}
function addTask(name,checked=false){
 const label=document.createElement('label'),checkbox=document.createElement('input'),text=document.createElement('span');
 checkbox.type='checkbox';checkbox.checked=checked;text.textContent=name;
 label.append(checkbox,text);tasks.append(label);
}
function showForm(show){
 form.hidden=!show;byId('newTask').setAttribute('aria-expanded',String(show));
 if(show)field.focus({preventScroll:true});else field.value='';
}
function reset(){
 showForm(false);tasks.replaceChildren();
 addTask('发布新版笔记页',true);addTask('整理项目作品集');addTask('跑一遍模型测试');addTask('傍晚出门散步');
 progress();tasks.scrollTop=0;
}
reset();tasks.addEventListener('change',progress);
byId('reset').onclick=reset;
byId('newTask').onclick=()=>showForm(form.hidden);
field.addEventListener('keydown',e=>{if(e.key==='Escape')showForm(false)});
form.onsubmit=e=>{
 e.preventDefault();if(!field.value.trim())return;
 addTask(field.value.trim());progress();showForm(false);
 tasks.scrollTop=tasks.scrollHeight;tasks.lastElementChild.firstElementChild.focus({preventScroll:true});
};
function find(){
 const q=byId('query').value.trim().toLowerCase();
 const results=notes.filter(n=>(n.title+' '+n.group+' '+n.category).toLowerCase().includes(q));
 $('.results').innerHTML=results.length?results.map(n=>link(n.permalink,escapeText(n.title)+icon('out'))).join(''):'<p>没有匹配的笔记，试试其他关键词。</p>';
 $('.results').scrollTop=0;
}
byId('query').oninput=find;
all('.samples button').forEach(b=>b.onclick=()=>{byId('query').value=b.textContent;find()});find();
const trace=['factorial(4)','4 × factorial(3)','4 × 3 × factorial(2)','4 × 3 × 2 × factorial(1)','4 × 3 × 2 × 1','4 × 3 × 2','4 × 6','24'];
let pos=0;
function showStep(){
 byId('expr').textContent=trace[pos];byId('step').textContent=(pos+1)+' / '+trace.length;
 byId('before').disabled=pos===0;byId('after').textContent=pos===trace.length-1?'重播':'下一步';
}
byId('before').onclick=()=>{pos=Math.max(0,pos-1);showStep()};
byId('after').onclick=()=>{pos=(pos+1)%trace.length;showStep()};
showStep();fromURL();
