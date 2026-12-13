const production = (() => {
  const box = document.querySelector('.movie');
  const get = selector => box.querySelector(selector);
  const list = selector => [...box.querySelectorAll(selector)];
  const scenes = [
    {name:'追风',genre:'冒险短片',slug:'外景 · 花田 · 清晨',line:'风一吹，热气球离开了花田。',actor:'领航员',dialog:'“下一站，云上见。”',still:'热气球飞过盛开的花田',clip:'花田'},
    {name:'独奏',genre:'音乐短片',slug:'内景 · 琴房 · 午后',line:'琴弓落下，台下空无一人。',actor:'小提琴手',dialog:'“这一首，拉给我自己。”',still:'小提琴手在窗边演奏',clip:'琴房'},
    {name:'回声',genre:'科幻短片',slug:'外景 · 近地轨道 · 夜',line:'头盔上，地球缓缓转入视野。',actor:'宇航员',dialog:'“地面，听得见我吗？”',still:'宇航员的面罩映出地球',clip:'太空'}
  ];
  const tabs = list('[role=tab]'), panels = list('[role=tabpanel]');
  const sketches = list('.layouts button'), clips = list('.video-track i');
  const scrub = get('#scrub'), preview = get('#monitor'), play = get('#playMovie');
  const score = get('#score'), reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const length = +scrub.max, beat = length / scenes.length;
  let sheet = 0, page = -1, order = [0,1,2], writing = [];
  let position = 0, start = 0, request = null;
  let audio = null, soundtrack = null, source = null, sound = false;

  function write(animate) {
    writing.forEach(a=>a.cancel());
    writing = [];
    const s = scenes[sheet];
    get('#sceneTitle').textContent = s.name;
    get('#scriptSlug').textContent = s.slug;
    get('#directions').textContent = s.line;
    get('#speaker').textContent = s.actor;
    get('#dialogue').textContent = s.dialog;
    get('#genre').textContent = s.genre + ' · 剧本节选';
    if (!animate || reduced.matches) return;
    list('.writing p').forEach((line,i) => {
      const animation = line.animate(
        [{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:360,delay:i*370,easing:'ease-out',fill:'backwards'});
      writing.push(animation);
    });
  }
  function choose(i, isDraft) {
    pause();
    if (isDraft) sheet = i;
    order = scenes.map((_,offset)=>(i+offset)%scenes.length);
    sketches.forEach((button,index)=>button.setAttribute('aria-pressed',index===i));
    get('#firstFrame').textContent = '片头 · ' + scenes[i].clip;
    clips.forEach((item,k)=>{
      item.dataset.scene = order[k];
      item.textContent = scenes[order[k]].clip;
    });
    render(0);
    if (isDraft) write(true);
  }
  function step(i) {
    if(i===page) return;
    pause();
    page = i;
    tabs.forEach((button,k)=>{
      button.setAttribute('aria-selected',k===page);
      button.tabIndex = k===page ? 0 : -1;
      panels[k].hidden = k!==page;
    });
    get('#stepCount').textContent = '0'+(page+1)+' / 03';
    if (page===0) write(!box.hidden);
    if (page===2 && position===length) render(0);
  }
  get('#newDraft').onclick = () => choose((sheet+1)%scenes.length,true);
  sketches.forEach((button,i)=>button.onclick = () => choose(i,false));
  tabs.forEach((button,i)=>button.onclick = () => step(i));
  box.addEventListener('keydown',e=>{
    if (e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    const next = {ArrowLeft:(page+2)%3,ArrowRight:(page+1)%3,Home:0,End:2}[e.key];
    if (next===undefined) return;
    e.stopPropagation();
    if (e.target===scrub) return;
    e.preventDefault();
    step(next);
    tabs[page].focus({preventScroll:true});
  });

  // Nine-second local score, synthesized on the first explicit sound request.
  function compose(ctx) {
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1,Math.ceil(rate * length / 1000),rate);
    const out = buffer.getChannelData(0);
    const melody = [64,67,71,74,72,67,62,66,69,73,71,66,60,64,67,72,71,67];
    function chime(at,note,gain,duration) {
      const freq = Math.PI*2*440*Math.pow(2,(note-69)/12);
      const pos = Math.floor(at*rate);
      const size = Math.min(out.length-pos, Math.floor(duration*rate));
      for(let n=0;n<size;n++){
        const t = n/rate, wave = freq*t;
        const envelope = Math.min(1,60*t,(size-n)/(rate*.09))*Math.exp(-3.7*t/duration);
        out[pos+n] += gain*envelope*(Math.sin(wave)+.2*Math.sin(2.001*wave)+.08*Math.sin(3*wave));
      }
    }
    melody.forEach((note,k)=>chime(k*.5,note,.094,1.45));
    [48,47,45,43,41,48].forEach((note,k)=>chime(k*1.5,note,.062,2.1));
    return buffer;
  }
  function quiet() {
    if (source) {source.stop();source.disconnect();source=null}
  }
  function syncMusic() {
    quiet();
    if(!sound || !audio || request===null || position>=length) return;
    source = audio.createBufferSource();
    source.buffer = soundtrack;
    source.connect(audio.destination);
    source.start(0,position/1000);
  }
  score.onclick = async () => {
    try {
      if(!sound) {
        audio ||= new AudioContext();
        await audio.resume();
        soundtrack ||= compose(audio);
      }
      sound = !sound;
      score.setAttribute('aria-pressed',sound);
      score.setAttribute('aria-label',sound?'关闭配乐':'开启配乐');
      if(sound && request===null) begin();
      else syncMusic();
    } catch {
      sound = false;
      quiet();
      score.setAttribute('aria-pressed','false');
      score.querySelector('span').textContent = '配乐不可用';
    }
  };
  const wave = Array.from({length:120},(_,i)=>{
    const h=1+5*Math.exp(-(i%7)*.22)*(.65+.35*Math.sin(i*1.37));
    return 'M'+(i*2.5+1)+' '+(8-h)+'v'+(h*2);
  }).join(' ');
  get('.music-track path').setAttribute('d',wave);
  function controls() {
    const playing = request!==null, done = position===length;
    play.dataset.symbol = playing?'pause':done?'replay':'play';
    play.setAttribute('aria-label',playing?'暂停样片':done?'重播样片':'播放样片');
  }
  function render(value) {
    position = Math.max(0,Math.min(length,value));
    const index = order[Math.min(2,Math.floor(position/beat))];
    const seconds = Math.floor(position/1000);
    if (preview.dataset.scene!==String(index)) {
      preview.dataset.scene=index;
      preview.setAttribute('aria-label',scenes[index].still);
    }
    get('.tracks').style.setProperty('--position',100*position/length+'%');
    scrub.value=position;
    const time = '00:0'+seconds;
    if(get('#elapsed').textContent!==time || !position){
      get('#elapsed').textContent=time;
      scrub.setAttribute('aria-valuetext',seconds+' 秒，共 9 秒，'+scenes[index].clip);
      if(position===0)controls();
    }
  }
  function pause() {
    if(request!==null) cancelAnimationFrame(request);
    request=null;
    quiet();
    controls();
  }
  function tick(now) {
    render(Math.max(position,now-start));
    if (position>=length) pause();
    else request = requestAnimationFrame(tick);
  }
  function begin() {
    if(page!==2 || box.hidden || document.hidden || document.querySelector('dialog[open]')) return;
    if(position===length) render(0);
    start=performance.now()-position;
    request=requestAnimationFrame(tick);
    syncMusic();
    controls();
  }
  play.onclick=()=>request===null?begin():pause();
  scrub.addEventListener('pointerdown',pause);
  scrub.oninput=()=>{pause();render(Number(scrub.value));controls()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  step(0);choose(0,false);
  return {pause,show(){if(page===0)write(true)}};
})();
