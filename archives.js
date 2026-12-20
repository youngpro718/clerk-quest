// Optional applied study. A seal requires an unaided answer. These collectibles
// stay separate from exam readiness, coins, card XP and the daily plan.
const Archives = (() => {
  const g=ArchiveGame, {rooms,first,ids}=g;
  const progress=id=>g.state(S.archives,id);
  const won=id=>progress(id).best!==null;
  const ready=()=>first.every(won);
  const due=id=>won(id)&&progress(id).due<=Date.now();
  const count=()=>first.filter(won).length;
  const art=id=>'art/archives_'+id+'.webp';
  const style=id=>`style="--deep:${rooms[id].color};--mint:${rooms[id].light}"`;
  const num=id=>'0'+(ids.indexOf(id)+1);
  const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const lock='<svg viewBox="0 0 34 36" aria-hidden="true"><path d="M8 16V11a9 9 0 0 1 18 0v5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M4 15h26v18H4z" fill="currentColor"/><circle cx="17" cy="22" r="3" fill="#282136"/><path stroke="#282136" stroke-width="3" d="M17 23v6"/></svg>';
  const moon='<svg viewBox="0 0 56 56" aria-hidden="true"><path fill="currentColor" d="M33 3a25 25 0 1 0 20 33A22 22 0 0 1 33 3Z"/><path fill="currentColor" d="m39 6 3 10 9 3-9 2-3 10-2-10-9-2 9-3Z"/></svg>';
  const source=t=>`<a class="ma-source" href="https://www.nysenate.gov/legislation/laws/${t.ref}" target="_blank" rel="noopener noreferrer">${t.label} ↗</a>`;
  const date=a=>new Date(a.due).toLocaleDateString('en-US',{month:'short',day:'numeric'});
  const action=(label,act,extra='')=>`<button class="ma-action" data-ma="${act}" ${extra}>${label} ${arrow}</button>`;
  const startLabel=id=>progress(id).run?'Resume':due(id)?'Review now':won(id)?'Play again':'Start';
  function banner(home=false) {
    const next=ids.find(id=>progress(id).run)||ids.find(due)||ids.find(id=>!won(id))||'quill';
    if(home && count()===3 && !progress(next).run && !due(next) && won('vault'))return '';
    const cue=progress(next).run?'Resume '+rooms[next].title:due(next)?'Review due · '+rooms[next].title:won('vault')?'Practice all nine rules':ready()?'Night Vault unlocked':'Win 3 illustrated study cards';
    return `<button class="ma-banner" data-act="push" data-s="archives">
      <img src="${art(next==='vault'&&!won(next)?'quill':next)}" alt="" loading="lazy">
      <span><small class="ma-label">${moon} ${won('vault')?'Full set':count()+'/3 cards'} · NY practice</small><b>Midnight Archives</b><em>${cue}</em></span>${arrow}</button>`;
  }
  function collection() {
    const cards=ids.filter(won);
    if(!cards.length)return '';
    return `<div class="sec-h"><span>Midnight Archives · ${cards.length}/4</span><button data-act="push" data-s="archives">Play</button></div>
      <div class="ma-shelf">${cards.map(id=>`<button data-ma="card" data-id="${id}" aria-label="Study ${rooms[id].name}">${portrait(id)}</button>`).join('')}</div>`;
  }
  function portrait(id) {
    return `<span class="ma-portrait" ${style(id)}>
      <img src="${art(id)}" alt=""><span class="ma-no">MA · ${num(id)}</span>
      <span class="ma-ribbon"><small>✦ &nbsp; Midnight Archives &nbsp; ✦</small>${rooms[id].name}</span>
      <span class="ma-shine"></span></span>`;
  }
  function lobby(){
    const n=count(),open=ready(),v=progress('vault');
    const posts=first.map(id=>{
      const d=rooms[id],a=progress(id);
      return `<article class="ma-post" ${style(id)}>
        <button class="ma-door" data-ma="enter" data-id="${id}">
          <span class="ma-art"><img src="${art(id)}" alt="">${won(id)?'<span class="ma-shine"></span>':''}</span>
          <span class="ma-info">
            <small class="ma-label">${num(id)} &nbsp; / &nbsp; ${d.skill}</small><b>${d.title}</b>
            <span>${d.mission}</span>
            <strong>${startLabel(id)} ${arrow}</strong>
          </span>
        </button>
        ${won(id)?`<button class="ma-owned" data-ma="card" data-id="${id}"><span>★ &nbsp; View card</span><span>Best ${a.best}/6</span></button>`:''}
      </article>`;
    }).join('');
    return {title:'Midnight Archives',navTitle:'Special Collection',hideLarge:true,body:`
      <div class="ma ma-hall">
        <header class="ma-mast">
          <div class="ma-label"><i></i>${moon} ${won('vault')?'Full set · 4 cards':n+' of 3 room cards'}<i></i></div>
          <h1>Midnight <span>Archives</span></h1>
          <p>${won('vault')?'You earned the Night Keeper. Try for a perfect run.':open?'Solve nine mixed cases for a secret fourth card.':'Earn all three cards to open the Night Vault.'}</p>
        </header>
        <div class="ma-doors">${posts}</div>
        <button class="ma-vault" data-ma="enter" data-id="vault" ${open?'':'disabled'}>
          ${open?moon:lock}<span><b>${rooms.vault.title}</b><small>${open?(v.run?'Resume mixed review':won('vault')?'Best '+v.best+'/9 · '+startLabel('vault'):'Play all 9 rules together'):'Needs '+(3-n)+' more card'+(n===2?'':'s')}</small></span>
          ${open?arrow:`<span class="ma-keys">${first.map(k=>`<i class="${won(k)?'on':''}"></i>`).join('')}</span>`}
        </button>
        ${won('vault')?`<button class="ma-owned ma-bonus" data-ma="card" data-id="vault"><span>★ &nbsp; Night Keeper</span><span>View bonus card</span></button>`:''}
        <p class="ma-foot">New York study practice · No timer · Separate from exam scores</p>
      </div>`};
  }
  function clues(id) {
    return `<div class="ma-paper ma-clues">${g.topics(id).map((i,j)=>{
      const t=g.rules[i];
      return `<section><b>${j+1}. ${t.title}</b><p>${t.tip}</p>${source(t)}</section>`;
    }).join('')}</div>`;
  }
  function brief(id,owner) {
    const d=rooms[id],a=progress(id);
    const story={quill:'“The labels came off six files. Help me sort them before court opens.”',
      tower:'“My clocks got mixed up. Find the number of days, then tell me where to count from.”',
      mirror:'“One detail gives us away. Read each file and pick the right stamp.”'};
    return `<div class="ma-pair">
      <div>${owner?`<button class="ma-flip" data-ma="flip" aria-label="Flip ${d.name} to study the rules">${portrait(id)}</button>
        <p class="ma-foot">Tap the card to flip it</p>`:`<div class="ma-host"><img src="${art(id)}" alt=""><div><div class="ma-label">Meet your guide</div><h1 tabindex="-1">${d.name}</h1><p>${story[id]}</p></div></div>`}</div>
      <div class="ma-notes" ${owner?'hidden':''}>
        ${owner?'<button class="ma-link" data-ma="flip">↶ Show artwork</button>':''}
        ${clues(id)}
      </div>
      <div class="ma-end">
        ${owner?`<h1 tabindex="-1">${d.title}</h1><p>Best ${a.best}/${g.size(id)} · ${due(id)?'Review due': 'Next review '+date(a)}</p>`:''}
        ${action(owner?startLabel(id):'I’m ready · 6 cases','play')}
        ${owner?'':'<p class="ma-foot">Earn six seals to collect this card. Use a clue anytime and try that rule again.</p>'}
      </div>
    </div>`;
  }
  function choices(r,n) {
    const q=g.question(n), face=g.group(n>>2);
    if(g.numeric(n))return `<form class="ma-dial" autocomplete="off">
      <label><input type="text" name="days" inputmode="numeric" aria-label="Number of days" maxlength="3" pattern="[0-9]{1,3}" placeholder="– –" required><span>days</span></label>
      <button type="submit" class="ma-action">Set ${arrow}</button></form>`;
    return `<div class="ma-options ma-${face}">
      ${r.order.map((k,i)=>`<button data-ma="choose" data-order="${i}">
        <i>${face==='mirror'?'✦':face==='quill'?String.fromCharCode(65+i):'◷'}</i><span>${esc(q.options[k])}</span></button>`).join('')}
      </div>`;
  }
  function work(id,r,p) {
    const n=r.queue[0],t=g.rules[n>>2],q=g.question(n),face=g.group(n>>2),d=rooms[face];
    const seen=r.missed.some(v=>(v>>1)===(n>>1)),size=g.size(id),graded=r.pick!==null;
    const {ok,right,earned}=g.result(r);
    const tally=size-r.queue.length+Number(graded&&earned);
    const numeric=g.numeric(n), reveal=p.show || numeric || r.hint;
    const label=seen?'Second look':id==='vault'?'Night Vault':face==='tower'&&!numeric?'Find the trigger':d.label;
    const unit=numeric?' days':'';
    if(graded) return frame(`<section class="ma-reason ${earned?'right':'retry'}" tabindex="-1">
      <div class="ma-call">${earned?'Seal earned!':ok?'Right with help':'Take another look'}</div>
      ${ok?'':`<p class="ma-pick">You chose ${esc(String(r.pick))}${unit}</p>`}
      <strong>${esc(right)}${unit}</strong><p>${esc(q.why)}</p>${source(t)}
      ${earned?'':'<p class="ma-return">Try this rule again in a different case.</p>'}
      </section>${action(tally===size?id==='vault'?'Open the vault':won(id)?'See results':'Reveal my card' :'Next case','next')}`);
    const prompt=`${r.hint?`<aside class="ma-tip"><b>${t.title}</b> · ${t.tip}</aside>`:''}
      ${reveal?choices(r,n):`<div class="ma-pause"><p>Say the answer to yourself first.</p>${action(face==='mirror'?'Show the stamps':face==='tower'?'Show the dates':'Show the files','show')}</div>`}
      ${r.hint?'<div class="ma-foot">Use the clue now. Try again later for the seal.</div>':'<button class="ma-link" data-ma="clue">I need a clue</button>'}`;
    return frame(prompt);
    function frame(content) {
    return `<div class="ma-table" ${style(face)}>
      <div class="ma-host"><img src="${art(face)}" alt=""><div>
        <div class="ma-label">${tally} / ${size} seals</div>
        <div class="ma-meter" aria-hidden="true">${Array.from({length:size},(_,i)=>`<i class="${i<tally?'on':i===tally?'now':''}"></i>`).join('')}</div>
        <b>${d.name}</b></div></div>
      <div class="ma-desk">
        <section class="ma-paper ma-file"><div class="ma-label">${label}</div><h1 tabindex="-1">${esc(q.prompt)}</h1></section>
        ${content}
      </div>
    </div>`;
  }
  }
  function reward(id,result) {
    const a=progress(id),mix=id==='vault',total=g.size(id);
    const weak=[...new Set(result.missed.map(v=>v>>2))];
    return `<div class="ma-reward"><div class="ma-label">${mix&&result.fresh?'Bonus card · Vault opened':result.fresh?'New card in your collection':'Review complete'}</div>
      <h1 tabindex="-1">${mix?'Night Keeper!':rooms[id].name}</h1>
      <button class="ma-flip" data-ma="flip" aria-label="Flip card to see rules">${portrait(id)}</button>
        <div class="ma-notes" hidden><button class="ma-link" data-ma="flip">↶ Show artwork</button>${clues(id)}</div>
      <p><b>${result.score} of ${total}</b> unassisted on the first try</p>
      ${weak.length?`<div class="ma-paper ma-recap"><b>You corrected</b>${weak.map(i=>`<details><summary>${g.rules[i].title}</summary><p>${g.rules[i].tip}</p>${source(g.rules[i])}</details>`).join('')}</div>`:'<p>Perfect round. Every seal on the first try.</p>'}
      <p>Next review · ${date(a)}</p>
      ${action(!mix&&ready()&&!won('vault')?'Night Vault unlocked':'Back to the Archives','exit')}
      <button class="ma-link" data-ma="flip">Flip card</button>
      </div>`;
  }
  function room(p) {
    const id=p.id;
    if(!ids.includes(id)||(id==='vault'&&!ready()))return lobby();
    const a=progress(id);
    const body=p.result?reward(id,p.result):p.card&&won(id)?brief(id,true):a.run?work(id,a.run,p):id==='vault'?'':brief(id,false);
    if(!body)return lobby();
    return {title:rooms[id].title,hideLarge:true,body:`<div class="ma ma-room" ${style(id)}>${body}</div>`};
  }
  function write(id,a) {
    S.archives={...S.archives,[id]:{...a,at:Date.now()}};
    save();
  }
  function redraw(target='h1') {
    topEntry().scroll=0;
    showScreen();
    const el=currentScreenEl().querySelector('.ma '+target);
    if(el){ el.focus({preventScroll:true}); el.scrollIntoView({block:'nearest'}); }
  }
  function mark(id,a,pick) {
    if(!a.run || a.run.pick!==null)return;
    a.run.pick=pick;
    if(!g.valid(id,a.run)){a.run.pick=null;return;}
    write(id,a);
    nativeFeedback(g.result(a.run).ok?'correct':'wrong');
    redraw('.ma-reason');
    currentScreenEl().querySelector('[data-ma=next]')?.scrollIntoView({block:'nearest'});
  }
  document.addEventListener('submit',e=>{
    if(!e.target.matches('.screen.current .ma-dial'))return;
    e.preventDefault();
    const id=topEntry().p.id,a=progress(id);
    if(!a.run||!g.numeric(a.run.queue[0]))return;
    const raw=e.target.elements.days.value.trim();
    if(/^[0-9]{1,3}$/.test(raw))mark(id,a,String(Number(raw)));
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('.screen.current [data-ma]');
    if(!el||el.disabled)return;
    const act=el.dataset.ma,page=topEntry(),p=page.p;
    const id=el.dataset.id||p.id;
    if(!ids.includes(id)||(id==='vault'&&!ready()))return;
    const a=progress(id);
    if(act==='enter'||act==='card') {
      const card=act==='card'&&won(id);
      if(!card&&!a.run&&(won(id)||id==='vault')){a.run=g.start(id);write(id,a);}
      push('archiveRoom',{id,card});return;
    }
    if(page.s!=='archiveRoom')return;
    if(act==='exit'){
      if(id!=='vault'&&ready()&&!won('vault')) {
        const stack=nav.stacks[nav.tab];
        if(stack.at(-2)?.s==='archives')stack.at(-2).scroll=1e5;
      }
      return goBack();
    }
    if(act==='flip') {
      const screen=currentScreenEl(),note=screen.querySelector('.ma-notes'),button=screen.querySelector('.ma-flip');
      note.hidden=!note.hidden;
      (screen.querySelector('.ma-pair')?button.parentElement:button).hidden=!note.hidden;
      const target=note.hidden?button:note.querySelector('button');
      target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
      return;
    }
    if(act==='play') {
      if(!a.run){a.run=g.start(id);write(id,a);}
      p.card=false;p.show=false;redraw();return;
    }
    const r=a.run;
    if(!r||p.result)return;
    if(act==='next'&&r.pick!==null) {
      g.advance(r);p.show=false;
      if(!r.queue.length){
        const fresh=a.best===null,missed=r.missed.slice(),score=g.complete(id,a,Date.now());
        p.result={fresh,missed,score};
        nativeFeedback('levelup');
      }
      write(id,a);redraw();return;
    }
    if(r.pick!==null)return;
    if(act==='show'){p.show=true;redraw('.ma-options button');}
    if(act==='clue'){r.hint=true;write(id,a);redraw();currentScreenEl().querySelector('.ma-tip')?.scrollIntoView({block:'nearest'});}
    if(act==='choose') {
      const q=g.question(r.queue[0]),k=r.order[Number(el.dataset.order)];
      if(q.options[k]!=null)mark(id,a,q.options[k]);
    }
  });
  return {screens:{archives:lobby,archiveRoom:room},banner,collection};
})();
document.head.insertAdjacentHTML('beforeend',`<style>
.ma,.ma-banner,.ma-shelf{--gold:#ffd776;--ivory:#fff2d4;--edge:#b38143;--night:#111727;--paperstock:#fff1cf;--swirl:radial-gradient(ellipse at 0% 0%,#ffffff12 1%,transparent 65%),repeating-linear-gradient(117deg,transparent 0 5px,#fff1ba05 6px 7px);font:19px/1.16 "Patrick Hand",sans-serif;color:var(--ivory)}
.ma [hidden]{display:none!important}
.ma{margin:0 auto;max-width:960px}
.ma :is(p,h1),.ma-label{margin:0}
.ma :is(h1,[tabindex="-1"]):focus{outline:0}
.ma button,.ma-shelf button{border:0;padding:0;color:inherit;background:none}
.ma :is(button,a,input):focus-visible,.ma-shelf button:focus-visible,.ma-banner:focus-visible{outline:3px solid #ffa83d;outline-offset:3px}
.ma button:active:not(:disabled),.ma-banner:active{transform:translateY(2px)}
.ma svg,.ma-banner svg{width:21px;height:21px;flex:none;vertical-align:middle}
.ma-label,.ma-source,.ma-no{font:bold 13px/1.1 "Courier Prime",monospace;letter-spacing:.045em;text-transform:uppercase}
.ma-label{color:var(--gold)}
.ma p.ma-foot{margin:12px 0 0;text-align:center;font:16px/1.2 "Patrick Hand";color:#d2c2ac}
button.ma-banner{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;gap:12px;width:100%;background:var(--swirl),linear-gradient(110deg,#184743,#0c2432 51%,#211d38);border:1px solid var(--edge);border-radius:17px;margin:0 0 13px;min-height:99px;box-shadow:0 3px 0 #130f0e;text-align:left;padding:12px 12px 12px 106px}
.ma-banner img{position:absolute;left:0;top:0;height:100%;width:94px;object-fit:cover;object-position:50% 45%;border-right:2px solid #d1a257}
.ma-banner .ma-label{display:flex;align-items:center;gap:5px;font-size:11.5px}
.ma-banner span{flex:1}
.ma-banner b,.ma-door b,.ma-host b,.ma-vault b{display:block;font:400 29px/1.02 "Bangers";letter-spacing:.035em;text-shadow:1px 2px #09090d}
.ma-banner b{margin:3px 0;font-size:clamp(23px,6.25vw,29px)}
.ma-banner em{font:17px/1.1 "Patrick Hand"}
.ma-banner>svg{color:var(--gold)}
.scr:has(>.ma-hall),.scr:has(>.ma-room){background:radial-gradient(ellipse at 50% 12%,#2d374c 0,transparent 78%),linear-gradient(174deg,#101825,#13131f 75%,#171422)}
.ma-mast{text-align:center;padding:17px 0 21px;position:relative}
.ma-mast .ma-label{display:flex;justify-content:center;align-items:center;gap:9px}
.ma-mast i{height:1px;width:13%;max-width:86px;background:linear-gradient(90deg,transparent,var(--gold))}
.ma-mast i:last-child{transform:scaleX(-1)}
.ma-mast h1,.ma-reward h1{font:400 clamp(36px,10.4vw,64px)/1.03 "Bangers";color:var(--ivory);letter-spacing:.045em;text-shadow:0 3px #713829,0 5px #0e0d13;margin:6px 0 8px}
.ma-mast h1 span,.ma-reward .ma-label,.ma-vault svg{color:var(--gold)}
.ma-mast p{font-size:18px;color:#f6e8ce}
.ma-doors{display:grid;gap:12px}
.ma-post,.ma-host,.ma-vault,.ma-paper{overflow:hidden;border-radius:17px;position:relative}
.ma-post,.ma-host{border:1px solid var(--edge);background:var(--swirl),linear-gradient(145deg,var(--deep) 12%,#121622 112%);box-shadow:0 4px 0 #090911,inset 0 1px #fff4d134}
.ma-door{display:grid;grid-template-columns:34% 1fr;text-align:left;width:100%;min-height:143px}
.ma-art{position:relative;overflow:hidden;width:100%;border-right:2px solid var(--edge)}
.ma-art img,.ma-host img{display:block;position:absolute;width:100%;height:100%;object-fit:cover;object-position:50% 46%;inset:0}
.ma-info{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:13px 12px 10px;gap:5px}
.ma-info .ma-label,.ma-host .ma-label{font-size:12px;color:var(--mint)}
.ma-info>span{font-size:18px;line-height:1.12}
.ma-info strong,.ma-owned,.ma-action,.ma-link{font:400 20px/1.1 "Bangers";letter-spacing:.05em}
.ma-info strong{display:flex;align-items:center;gap:5px;margin-top:3px;color:var(--gold)}
.ma-info strong svg{height:17px}
button.ma-owned{display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px;padding:10px 15px;border-top:1px solid #c69450;background:#0003;color:var(--gold);font-size:18px;min-height:44px}
.ma-owned span+span{color:#ffe8bd;font:17px "Patrick Hand"}
button.ma-vault{width:100%;display:flex;align-items:center;text-align:left;padding:12px 18px;gap:16px;border:1px solid var(--edge);margin:16px 0 2px;background:var(--swirl),#583321}
button.ma-bonus{border:1px solid #896339;background:#3a271a;border-radius:12px;margin-top:9px}
.ma-vault svg:first-child{width:32px;height:36px}
.ma-vault span:first-of-type{flex:1}
.ma-vault small{display:block;font-size:17px;margin-top:4px}
.ma-vault b{font-size:25px}
.ma-vault:disabled{border-color:#6e6456;background:var(--swirl),#242333;color:#e3d5bc;cursor:default}
.ma-keys,.ma-meter{display:flex;gap:9px;padding:5px 2px}
.ma-keys i,.ma-meter i{width:12px;height:12px;border:1.5px solid #cdb48c;background:#0f1323;transform:rotate(45deg);border-radius:2px}
.ma-keys i.on,.ma-meter i.on{background:linear-gradient(130deg,#fff6ad,#f8a412);border-color:#fff2a4;box-shadow:0 0 10px #ffb73280}
.ma-meter i.now{border-color:#fff4db;outline:2px solid var(--mint);outline-offset:1px}
.ma-room{padding:10px 0;max-width:560px}
.ma-host{display:flex;align-items:center;min-height:138px;padding:12px 14px 12px 38%;margin-bottom:14px}
.ma-host img{width:34%;border-right:2px solid var(--edge)}
.ma-host h1,.ma-end h1{font:400 31px/1.05 "Bangers";letter-spacing:.035em;margin:4px 0;color:#ffedb6}
.ma-host p{font-size:18px}
.ma-paper,.ma-reason,.ma-tip{color:#281e17;background:repeating-linear-gradient(0deg,transparent 0 3px,#8b582c07 4px),linear-gradient(108deg,#ffe6af,#fffaea 43%,#ffebc1);border:2px solid #27180f;border-radius:12px;box-shadow:0 3px #070910,inset 0 0 0 3px #ffefcd,inset 0 0 0 4px #b98951;padding:16px;text-align:left}
.ma-clues section+section{border-top:1px dashed #a18a67;margin-top:9px;padding-top:10px}
.ma-clues b,.ma-recap>b,.ma-reason strong{font:400 23px/1.12 "Bangers";letter-spacing:.035em;color:var(--deep)}
.ma-clues p,.ma-reason p,.ma-recap p{margin-top:3px}
.ma-source{display:inline-block;color:#633a22;text-underline-offset:3px;line-height:1.45;padding:4px 0 2px}
.ma-end,.ma-reward{text-align:center}
.ma-end{margin-top:15px}
button.ma-action{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:52px;margin-top:12px;padding:10px;border-radius:13px;background:linear-gradient(#ffe491,#efb239);color:#301906;border:2px solid #2e1a0b;box-shadow:inset 0 2px #fff3be,0 3px #9b551d;font-size:24px}
button.ma-link{display:block;margin:10px auto 2px;min-height:44px;font:19px "Patrick Hand";letter-spacing:0;color:#f9e7bc;text-decoration:underline;text-underline-offset:4px}
.ma-table .ma-host{min-height:124px}
.ma-table .ma-meter{margin:7px 0 10px}
.ma-table .ma-label{font-size:14px}
.ma-file{padding:19px 18px}
.ma-file .ma-label{color:var(--deep);display:flex;align-items:center;gap:9px}
.ma-file .ma-label::after{content:"";flex:1;border-top:1px solid var(--deep);opacity:.5}
.ma-file h1{margin:8px 0 0;font:400 23px/1.18 "Patrick Hand"}
.ma-pause{text-align:center;color:#e4d4bb;margin:20px 0 0}
.ma-options,.ma-dial,.ma-tip,.ma-reason{margin-top:16px}
.ma-options{display:grid;gap:10px}
.ma-options button{display:flex;align-items:center;text-align:left;gap:12px;background:linear-gradient(100deg,#ebc084,#ffecc7 30%);min-height:57px;color:#251d17;border:2px solid #21130a;border-radius:10px;padding:8px 11px;box-shadow:0 3px #714824,inset 0 2px #fff2dc;font:21px/1.1 "Patrick Hand"}
.ma-options i{display:grid;place-items:center;min-width:32px;height:32px;background:var(--deep);border-radius:50%;color:var(--ivory);font:20px "Bangers"}
.ma-quill button{border-top-left-radius:2px;position:relative}
.ma-quill button::before{content:"";position:absolute;top:-7px;left:-1px;width:50px;height:6px;background:#efc68e;border-radius:4px 9px 0 0}
.ma-mirror{grid-template-columns:1fr 1fr;gap:13px}
.ma-mirror button{font:400 24px/1.08 "Bangers";letter-spacing:.045em;text-align:center;justify-content:center;flex-direction:column;gap:6px;min-height:106px;background:#ffeccd;box-shadow:inset 0 0 0 4px #ffeccd,inset 0 0 0 6px currentColor,0 4px currentColor;color:#8b2332;padding:11px}
.ma-mirror button+button{color:#602c71}
.ma-mirror i{background:none;border:2px solid;height:26px;min-width:26px;color:inherit;font-size:16px}
.ma-dial{display:flex;gap:10px;align-items:stretch;padding:12px;border-radius:13px;border:1px solid #ae8246;background:var(--swirl),#0c1e31}
.ma-dial label{display:flex;align-items:center;gap:8px;color:var(--gold);flex:1;min-width:0}
.ma-dial input{background:#fff3d2;color:var(--ink);border-radius:8px;border:3px solid #d99f46;font:400 38px "Bangers";letter-spacing:.12em;text-align:center;min-height:56px;width:100%;max-width:140px;min-width:70px}
.ma-dial button{width:36%;margin:0}
.ma-tip{background:#f3dfae;font-size:18px}
.ma-reason{position:relative;padding-top:18px}
.ma-reason strong{color:#231914;font-size:25px}
.ma-reason .ma-pick{margin:0 0 6px;color:#792c28;font-size:17px}
.ma-call{display:inline-block;transform:rotate(-2deg);margin-bottom:10px;font:22px/1.1 "Bangers";letter-spacing:.06em;padding:3px 9px;color:#8f3425;border:3px double currentColor;border-radius:5px}
.ma-reason .ma-call+strong{display:block}
.ma-reason.right .ma-call{color:#085b42}
.ma-return{border-top:1px dashed #ab8c60;color:#743e16;padding-top:7px;font-size:18px}
.ma-reward{padding-top:10px}.ma-reward h1{font-size:42px}
.ma-reward p,.ma-reward .ma-paper{margin-top:12px}
.ma-reward b{color:var(--gold)}
.ma-reward .ma-recap b{color:var(--deep)}
.ma-recap summary{padding:9px 0;cursor:pointer}
.ma-shelf{display:flex;gap:11px;padding:4px 0 16px;overflow-x:auto}
.ma-shelf button{flex:0 0 clamp(100px,30%,145px)}
.ma-flip{width:min(70%,260px);display:block;margin:14px auto 0}
.ma-portrait{position:relative;display:block;aspect-ratio:4/5.6;width:100%;background:linear-gradient(130deg,#fef0a0 4%,#9b5118 21%,#ffda6c 31%,#fff9d6 44%,#9e5f19 69%,#ffe999 86%,#ac642e);border:1px solid #ffeeb9;border-radius:7%/5%;overflow:hidden;isolation:isolate;box-shadow:0 4px 12px #0008;container-type:inline-size}
.ma-portrait::after{content:"";position:absolute;inset:3.3% 4.6% 5%;border-radius:4%;border:1px solid #ffe29888;pointer-events:none;z-index:-1}
.ma-portrait img{position:absolute;inset:1.7% 2.5% auto;width:95%;height:86%;object-fit:cover;border-radius:5% 5% 0 0;border:1.3cqw solid #281612;z-index:-2}
.ma-no,.ma-ribbon{position:absolute;color:var(--ivory);background:var(--deep);box-shadow:0 2px 0 #291404}
.ma-no{font-size:6cqw;top:4%;left:5.6%;padding:2cqw 3cqw;border-radius:2cqw;border:1px solid #ffdd87}
.ma-ribbon{bottom:2%;left:3%;width:94%;border:1cqw solid #381805;border-radius:2cqw 2cqw 5cqw 5cqw;padding:2cqw 0 2.4cqw;font:400 11.7cqw/1.05 "Bangers";text-shadow:0 1.3cqw #0008;letter-spacing:.03em}
.ma-ribbon small{display:block;color:#ffdd93;font:400 5.1cqw/1.35 "Bangers";letter-spacing:.12em;text-shadow:none}
.ma-shine{position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,#74ffcf35 44%,#fff7 49%,#ffb6ed38 54%,transparent 60%);background-size:390% 100%;pointer-events:none;mix-blend-mode:screen}
@keyframes ma-gleam{0%{background-position:96% 0}72%,100%{background-position:3% 0}}
@keyframes ma-reveal{0%{opacity:.1;transform:perspective(850px) rotateY(80deg) scale(.87)}70%{transform:perspective(850px) rotateY(-6deg) scale(1.02)}100%{transform:none}}
@keyframes ma-stamp{0%{transform:scale(1.5) rotate(-6deg);opacity:.25}80%{transform:scale(.96) rotate(-2deg)}}
@media(prefers-reduced-motion:no-preference){
html:not(.cq-reduce-motion) .ma-shine{animation:ma-gleam 2.3s ease-out 2}
html:not(.cq-reduce-motion) :is(.ma-flip,.ma-reward .ma-notes,.ma-pair .ma-notes:not([hidden])){animation:ma-reveal .42s ease-out}
html:not(.cq-reduce-motion) .ma-call{animation:ma-stamp .23s ease-out}
}
@media(hover:hover){
.ma :is(button:not(:disabled),a):hover,.ma-banner:hover,.ma-shelf button:hover{filter:brightness(1.12)}
.ma-door:hover img{transform:scale(1.04)}.ma-door img{transition:transform .3s}
}
@media(max-width:370px){
.ma-mast{padding:11px 0 14px}.ma-mast h1{font-size:33px}
.ma-info{padding:11px 9px 9px}.ma-door{min-height:131px}.ma-info b,.ma-host b,.ma-host h1{font-size:25px}
.ma-info .ma-label,.ma-banner .ma-label{font-size:10.5px}.ma-banner>svg{display:none}
button.ma-banner{padding-left:88px}.ma-banner img{width:78px}
.ma-info>span,.ma-banner em{font-size:16px}
.ma-host{padding-right:8px}.ma-table .ma-meter{gap:7px}.ma-meter i{width:10px;height:10px}
.ma-file h1{font-size:21px}.ma-mirror button{font-size:21px}.ma-vault{gap:10px}
}
@media(min-width:760px){
.ma-doors{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;align-items:start}
.ma-door{display:block}
.ma-art{display:block;aspect-ratio:4/4.45;max-height:40vh;border:0;border-bottom:2px solid var(--edge)}
.ma-info{padding:16px 17px 15px;gap:7px}
.ma-info>span{min-height:2.25em;font-size:20px}
.ma-door b{font-size:33px}
.ma-mast{padding:18px 0 25px}
.ma-mast p{font-size:21px}
.ma-room:has(.ma-table),.ma-room:has(.ma-pair:not(:has([hidden]))){max-width:890px;padding-top:5vh}
.ma-table,.ma-pair:not(:has([hidden])){display:grid;grid-template-columns:36% 1fr;column-gap:24px;align-items:start}
.ma-host,.ma-table .ma-host{display:block;text-align:center;padding:0 0 18px}
.ma-host img{position:static;width:100%;aspect-ratio:4/4.3;height:auto;border:0;border-bottom:2px solid var(--edge);margin-bottom:15px}
.ma-host>div{padding:0 14px}.ma-meter{justify-content:center}
.ma-end{grid-column:2}.ma-pair:not(:has([hidden]))>div:first-child{grid-row:1/3}
.ma-desk .ma-paper,.ma-clues{padding:22px}
.ma-file h1{font-size:26px}.ma-clues p,.ma-reason p{font-size:21px}
}
</style>`);
