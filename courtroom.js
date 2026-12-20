// Courtroom Shift is optional applied practice. It uses its own best scores so
// replaying a short assignment never changes Recall, Today, coins or exam marks.
const Courtroom = (() => {
  const game = ShiftGame, shifts = game.shifts;
  const current = () => game.progress(S.shifts);
  const two = x => String(x).padStart(2,'0');
  const spark = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 1 3.2 6.9 7.6 1-5.6 5.3 1.5 7.6-6.7-3.7-6.7 3.7 1.5-7.6L1.2 9l7.6-1Z" fill="currentColor"/></svg>';
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
  const stars = n => `<span class="cs-stars" role="img" aria-label="${n} out of 3 stars">${[1,2,3].map(i=>`<i class="${i<=n?'lit':''}">${spark}</i>`).join('')}</span>`;
  const scene = d => `style="--scene:url('${artSrcJpg(d.scene)}')"`;
  const face = (id,mood) => `<img class="cs-face" src="${artSrc('face_'+shifts[id].id+'_'+mood)}" alt="">`;
  const counter = p => `<span class="cs-total">${spark} ${p.stars} / 12</span>`;
  let audio, sound = false;
  try { sound = localStorage.getItem('cq-shift-sound')==='on'; } catch (_) {}
  function cue(kind) {
    if (!sound) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
      const notes = { tap:[440], stamp:[523,784], fix:[330,294], finish:[392,523,659,784] }[kind];
      notes.forEach((hz,i) => {
        const t=audio.currentTime+i*.095, len=kind==='tap' ? .065 : .27;
        const o=audio.createOscillator(), g=audio.createGain();
        o.type='triangle'; o.frequency.value=hz;
        g.gain.setValueAtTime(.0001,t);
        g.gain.exponentialRampToValueAtTime(.075,t+.008);
        g.gain.exponentialRampToValueAtTime(.0001,t+len);
        o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t+len+.01);
      });
    } catch (_) { /* Muted contexts still get the visible stamp. */ }
  }
  const audioButton = () => `<button class="cs-audio" data-shift="sound" aria-label="Shift sounds" aria-pressed="${sound}">Sound ${sound?'on':'off'}</button>`;
  function banner() {
    const p=current();
    return `<button type="button" class="cs-launch" data-act="push" data-s="shifts" ${scene(shifts[0])}>
      <img src="${artSrc('character_calendarcall_1')}" alt="">
      <span><small>${p.completed || p.runs.some(Boolean) ? p.rank+' · '+p.completed+'/4 shifts' : 'Play a shift · 3 tasks'}</small>
      <b>Courtroom Shift</b><em>${p.runs.some(Boolean)?'Resume your files':'Work the calendar, copies & files'}</em></span>
      ${arrow}</button>`;
  }
  function lobby() {
    const p=current();
    const next=p.runs.findIndex(Boolean), suggest=next>=0 ? next : p.best.indexOf(null);
    const hero = shifts[3];
    const cards=shifts.map((d,i)=>{
      const score=p.best[i], run=p.runs[i], locked=i===3 && !p.unlocked;
      const label=locked ? 'Finish the first 3 to unlock' : run ? 'Resume task '+(run.grades.length+1) : score!==null ? 'Play again' : 'Start shift';
      return `<button class="cs-post ${locked?'locked':''} ${i===suggest?'current':''}" data-shift="start" data-i="${i}" ${locked?'disabled':''} ${scene(d)}>
        <span class="cs-frame"><img alt="" src="${artSrc(d.art)}">${score===3?'<span class="cs-foil"></span>':''}</span>
        <span class="cs-info"><span class="cs-small">${two(i+1)} &nbsp; / &nbsp; ${d.time}${score!==null?stars(score):''}</span>
          <b>${d.name}</b><span class="cs-desc">${d.desc}</span>
          <strong>${label}${locked?'':arrow}</strong></span></button>`;
    }).join('');
    return {title:'Courtroom Shift',hideLarge:true,right:audioButton(),body:`
      <div class="cs cs-lobby">
        <section class="cs-hero" ${scene(shifts[0])}>
          <img alt="" src="${artSrc(p.completed===4?hero.art:'desk4_gavel_mascot')}">
          <div><div class="cs-small">Your shift rank</div><h1>${p.rank}</h1>
          <div class="cs-meter" aria-hidden="true">${shifts.map((_,i)=>`<i class="${p.completed>i?'filled':''}"></i>`).join('')}</div>
          <div class="cs-small">${p.completed} of 4 complete ${counter(p)}</div></div>
        </section>
        <p class="cs-intro">${p.completed<4 ? 'Finish a shift to become a '+game.ranks[p.completed+1]+'.' : p.stars===12 ? 'All four shifts cleared with perfect scores.' : 'You made Chief Clerk. Replay a shift to improve your best.'} Earn a star for each task you get right the first time.</p>
        <div class="cs-board">${cards}</div>
        <p class="cs-foot">Fictional files · Untimed practice · No effect on exam readiness</p>
      </div>`};
  }

  function guidance(t,r) {
    if (game.correct(t,r)) return t.why;
    if (t.kind==='multi') {
      const missed=t.answer.filter(i=>!r.picks.includes(i)).map(i=>t.labels[i]);
      const extra=r.picks.filter(i=>i>=0 && !t.answer.includes(i)).map(i=>t.labels[i]);
      return [missed.length ? 'Changed lines you missed: '+missed.join(', ')+'.' : '',
        extra.length ? 'Already identical: '+extra.join(', ')+'.' : ''].filter(Boolean).join(' ');
    }
    if (t.kind==='one') {
      const a=t.rows[t.answer[0]], b=t.rows[r.picks[0]];
      return a.map((v,i)=>v!==b[i] ? t.columns[i]+' should be '+v+' instead of '+b[i]+'.' : '').filter(Boolean).join(' ');
    }
    const k=t.answer.findIndex((v,i)=>r.picks[i]!==v);
    const correct=t.rows[t.answer[k]], picked=t.rows[r.picks[k]];
    return 'In position '+(k+1)+', use '+correct.join(' · ')+' instead of '+picked.join(' · ')+'. '+t.tip;
  }
  function expected(t,i) {
    return i===-1 ? t.answer.length===0 : t.answer.includes(i);
  }
  function fields(t, r) {
    const reveal=r.checked;
    const rows = t.rows.map((row,i)=>{
      const pos=r.picks.indexOf(i), selected=pos>=0;
      const target=t.answer.indexOf(i);
      const bad=reveal && (t.kind==='order' ? pos!==target : selected!==expected(t,i));
      const values = reveal && t.kind==='multi' && row[0]!==row[1] ? markDiff(...row) : row.map(esc);
      const flag=selected ? (t.kind==='order'?pos+1:'✓') : '';
      const state = bad ? (t.kind==='order'?target<0?'Skip':'#'+(target+1):selected?'×':'Pick') : flag;
      return `<button class="cs-row ${bad?'wrong':selected?'picked':''}" data-shift="pick" data-i="${i}" aria-pressed="${selected}" ${reveal?'disabled':''}>
        <span class="cs-flag">${state==='×'?'<span class="sr-only">Remove</span>':''}${state}</span>${values.map((v,j)=>`<span><span class="sr-only">${t.columns[j]} </span>${v}</span>`).join('')}</button>`;
    }).join('');
    return `<div class="cs-list c${t.columns.length} ${t.kind}">
      <div class="cs-cols" aria-hidden="true"><span>#</span>${t.columns.map(s=>'<span>'+s+'</span>').join('')}</div>
      ${rows}
      ${t.kind==='multi' ? `<button class="cs-same" data-shift="pick" data-i="-1" aria-pressed="${r.picks[0]===-1}" ${reveal?'disabled':''}>${r.picks[0]===-1?'✓ ':''}Exact copy</button>` : ''}
    </div>`;
  }
  function controls(t,r) {
    if (r.checked) {
      const ok=game.correct(t,r);
      const label=ok ? (r.grades.length===2?'Finish shift':'Next task') : 'Fix my work';
      return `<div class="cs-note ${ok?'right':'revise'}" tabindex="-1">
        <b>${ok?r.changed?'Corrected':'Filed!':'Check again'}</b> ${esc(guidance(t,r))}</div>
        <button class="cs-go" data-shift="next">${label} ${arrow}</button>`;
    }
    const count=t.kind==='order'?' · '+r.picks.length+' / '+t.answer.length:'';
    return `<div class="cs-actions"><button class="cs-clear" data-shift="clear" ${r.picks.length?'':'disabled'}>Clear</button>
      <button class="cs-go" data-shift="check" ${game.ready(t,r)?'':'disabled'}>Check work${count} ${arrow}</button></div>`;
  }
  function work(id,r) {
    const d=shifts[id], t=game.task(id,r), done=r.checked && game.correct(t,r);
    const mood=r.checked ? (done?'excited':'curious') : 'focused';
    return `<div class="cs-work">
      <section class="cs-stage" ${scene(d)}>
        <div class="cs-small">${d.time} &nbsp; / &nbsp; Task ${r.grades.length+1} of 3</div>
        <h1 tabindex="-1">${t.title}</h1>
        <div class="cs-meter">${[0,1,2].map(i=>`<i class="${i<r.grades.length?'filled':i===r.grades.length?'now':''}"></i>`).join('')}</div>
        ${face(t.skill,mood)}
      </section>
      <div class="cs-slip">
        <div class="cs-small">${esc(t.label)}</div><p>${esc(t.prompt)}</p>
        ${fields(t,r)}
      </div>
      <div class="cs-controls">${controls(t,r)}</div>
    </div>`;
  }
  function receipt(id, result) {
    const p=current(), score=result.grades.filter(Boolean).length, d=shifts[id];
    const tasks=result.grades.map((ok,i)=>game.task(id,{seed:result.seed,grades:result.grades.slice(0,i)}));
    const missed=result.grades.indexOf(false);
    const coach=missed<0 ? null : tasks[missed];
    const practice=coach && shifts[coach.skill];
    const unlocked=result.promoted && id!==3 && p.unlocked;
    return `<div class="cs-finish">
      <div class="cs-prize ${score===3?'gold':''}" ${scene(d)}>
        <span class="cs-small">${score===3?'Perfect shift':'Shift complete'}</span>
        <img src="${artSrc(score===3 && [1,2].includes(id)?d.id+'_evolved':d.art)}" alt="">
        ${score===3?'<span class="cs-foil"></span>':''}
        ${stars(score)}
        <b>${d.name}</b>
      </div>
      <div class="cs-recap">
        <div class="cs-small">${result.promoted?'Promoted to':'Shift rank'} · ${p.rank}</div>
        <h1 tabindex="-1">${score} of 3 on the first try</h1>
        ${tasks.map((t,i)=>`<div class="cs-line"><span>${t.title}</span><b>${result.grades[i]?'★ Filed':'✓ Corrected'}</b></div>`).join('')}
        <p>${coach ? esc(coach.tip) : p.stars===12?'All 12 stars earned. You cleared every station.':'Three clean tasks. Your best score is saved.'}</p>
        <button class="cs-go" data-shift="lobby">${unlocked?'Last Call unlocked':'Back to shifts'} ${arrow}</button>
        <button class="cs-extra" data-shift="again">Replay with fresh files</button>
        ${practice ? `<button class="cs-extra" data-act="study" data-id="${practice.id}">Study ${esc(byId(practice.id).name)}</button>` : ''}
      </div></div>`;
  }
  function assignment(p) {
    const id=Number(p.id);
    if (!game.validId(id)) return lobby();
    const state=current(), run=state.runs[id];
    if ((!run && !p.result) || (id===3 && !state.unlocked)) return lobby();
    return {title:shifts[id].name, hideLarge:true, right:audioButton(),
      body:`<div class="cs cs-task">${p.result?receipt(id,p.result):work(id,run)}</div>`};
  }
  function persist(p) {
    draft=null;
    S.shifts={v:1,best:p.best,runs:p.runs};
    save();
  }
  function focusTask() {
    const screen=currentScreenEl(), scr=screen.querySelector('.scr');
    scr.scrollTop=0;
    screen.querySelector('.cs h1')?.focus({preventScroll:true});
  }
  // Only sync a partial selection when leaving the task, not on each tap.
  let draft=null;
  function flushDraft() {
    if (draft && S.shifts===draft) save();
    draft=null;
  }
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) flushDraft(); });
  window.addEventListener('pagehide',flushDraft);
  window.addEventListener('popstate',flushDraft);
  function onClick(e) {
    const b=e.target.closest('.screen.current [data-shift]');
    if (!b || b.disabled) {
      if (e.target.closest('[data-act="tab"],[data-act="back"]')) flushDraft();
      return;
    }
    const action=b.dataset.shift, index=Number(b.dataset.i), page=topEntry();
    if (action==='sound') {
      sound=!sound;
      try { localStorage.setItem('cq-shift-sound',sound?'on':'off'); } catch (_) {}
      b.textContent=sound?'Sound on':'Sound off'; b.setAttribute('aria-pressed',String(sound));
      cue('stamp'); return;
    }
    const p=current();
    if (action==='start') {
      if (!game.validId(index) || (index===3 && !p.unlocked)) return;
      if (!p.runs[index]) { p.runs[index]=game.fresh(); persist(p); }
      push('assignment',{id:index}); focusTask(); cue('tap'); return;
    }
    const id=Number(page.p.id);
    if (page.s!=='assignment' || !game.validId(id)) return;
    if (action==='lobby') return goBack();
    if (action==='again' && page.p.result) {
      delete page.p.result; p.runs[id]=game.fresh(); persist(p); showScreen(); focusTask(); return;
    }
    const r=p.runs[id];
    if (!r || page.p.result) return;
    const t=game.task(id,r);
    const root=b.closest('.cs-work');
    if (action==='pick' || action==='clear') {
      if (r.checked) return;
      if (action==='clear') r.picks=[];
      else if (!game.select(t,r,index)) { toast('Tap a numbered row to remove it first.'); return; }
      // Keep focus under the finger or keyboard instead of rebuilding the screen.
      root.querySelectorAll('[data-shift="pick"]').forEach(el=>{
        const i=+el.dataset.i, pos=r.picks.indexOf(i), on=pos>=0;
        el.setAttribute('aria-pressed',String(on));
        if (i===-1) el.textContent=(on?'✓ ':'')+'Exact copy';
        else {
          el.classList.toggle('picked',on);
          el.querySelector('.cs-flag').textContent=on?(t.kind==='order'?pos+1:'✓'):'';
        }
      });
      const controlsBox=root.querySelector('.cs-controls');
      controlsBox.innerHTML=controls(t,r);
      if (action==='clear') root.querySelector('.cs-row').focus({preventScroll:true});
      cue('tap');
      draft=S.shifts;
      return;
    }
    if (action==='check' && game.check(t,r)) {
      persist(p);
      const ok=game.correct(t,r);
      nativeFeedback(ok?'correct':'wrong'); cue(ok?'stamp':'fix');
      const host=root.parentNode;
      host.innerHTML=work(id,r);
      host.querySelector('.cs-note').focus({preventScroll:true});
      host.querySelector('.cs-controls').scrollIntoView({block:'nearest'});
    } else if (action==='next' && game.advance(t,r)) {
      if (r.grades.length===3) {
        const score=r.grades.filter(Boolean).length;
        page.p.result={seed:r.seed,grades:r.grades,promoted:p.best[id]===null};
        p.best[id]=Math.max(p.best[id]||0,score); p.runs[id]=null;
        nativeFeedback('levelup'); cue('finish');
      }
      persist(p);
      page.scroll=0;
      showScreen(); focusTask();
    }
  }
  document.addEventListener('click',onClick);
  return {banner, screens:{shifts:lobby,assignment}};
})();

document.head.insertAdjacentHTML('beforeend', `<style>
/* The same paper, gold and comic lettering as the collectible cards. */
.cs,.cs-launch{--amber:#ffcd56;--ivory:#fff0cf;--shadow:#140e0b;--cs-head:400 28px/1 "Bangers",sans-serif;--cs-meta:bold 13px/1.15 "Courier Prime",monospace}
.cs{margin:0 auto;max-width:920px;color:var(--ivory);font:19px/1.18 "Patrick Hand",sans-serif}
.cs button,.cs-launch,.cs-audio{border:0;background:none;text-align:left;padding:0;touch-action:manipulation}
.cs button:disabled{cursor:default;opacity:1}
.cs button:focus-visible,.cs-launch:focus-visible,.cs-audio:focus-visible{outline:3px solid #9bdcff;outline-offset:2px}
.cs h1,.cs h2,.cs p{margin:0}
.cs h1,.cs-note:focus{outline:none}
.cs svg,.cs-launch svg{width:20px;height:20px;flex:none;vertical-align:middle}
.cs-small,.cs-launch small{font:var(--cs-meta);letter-spacing:.055em;text-transform:uppercase;color:var(--amber)}
.cs-hero,.cs-stage,button.cs-launch{position:relative;isolation:isolate;overflow:hidden;border:1px solid #ad7845;border-radius:17px;background:#31180d;box-shadow:0 3px 0 #100d0a}
.cs-hero:before,.cs-stage:before,.cs-launch:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#180e07fb,#29160ddd 40%,#28160b33 86%),var(--scene) center 40%/cover}
button.cs-launch{display:flex;align-items:center;width:100%;min-height:108px;color:#fff3db;margin:0 0 14px;padding:13px 15px;justify-content:space-between}
.cs-launch:before{background:linear-gradient(90deg,#28190d22,#211107cc 30%,#18100c 95%),var(--scene) center 42%/cover}
.cs-launch span{display:grid;gap:4px;margin-left:clamp(72px,27%,138px)}
.cs-launch img{position:absolute;left:2%;width:23%;max-width:124px;bottom:0;height:100%;object-fit:contain;filter:drop-shadow(2px 4px 3px #0009)}
.cs-launch b{font:var(--cs-head);font-size:clamp(24px,6vw,32px);letter-spacing:.03em}
.cs-launch em{font:17px/1.1 "Patrick Hand",sans-serif}
.cs-launch svg{color:var(--amber)}
.cs-audio{font:17px/1 "Patrick Hand",sans-serif;min-height:44px;color:var(--mustard);white-space:nowrap}
.cs-hero,.cs-stage{display:flex;align-items:center;min-height:145px;padding:18px 6%}
.cs-hero{margin:14px 0 0}
.cs-hero>div{width:min(60%,320px)}
.cs-hero img,.cs-stage img{position:absolute;right:2%;bottom:-2%;height:98%;width:38%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 3px 6px #100b0899);pointer-events:none}
.cs-hero h1,.cs-stage h1,.cs-recap h1{font:400 clamp(33px,7.5vw,50px)/1 "Luckiest Guy",sans-serif;color:#fff2ca;text-shadow:0 3px 0 #27130b;letter-spacing:.01em;margin:6px 0 0;text-wrap:balance}
.cs-hero .cs-small:last-child{color:var(--ivory);display:flex;align-items:center;gap:9px;flex-wrap:wrap;font-size:12px}
.cs-meter{display:flex;gap:5px;margin:8px 0 10px}
.cs-meter i{flex:1;height:6px;border-radius:3px;background:#ffffff38}
.cs-meter .filled{background:#ffc74a}.cs-meter .now{background:var(--ivory)}
.cs-total{color:var(--amber);display:flex;align-items:center;gap:4px}
.cs-total svg{width:15px;height:15px}
.cs p.cs-intro{margin:16px 4px;line-height:1.24;text-wrap:pretty}
.cs-board{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
.cs button.cs-post{display:grid;grid-template-columns:38% 1fr;position:relative;overflow:hidden;border-radius:16px;border:1px solid #765a3a;box-shadow:inset 0 1px #fff3,0 3px #100c09;background:linear-gradient(143deg,#493427,#281e16);color:var(--ivory)}
.cs button.cs-post.current{border-color:var(--amber);box-shadow:0 0 0 2px #ffcb542b,0 4px 0 #100c09}
.cs-frame{display:flex;position:relative;overflow:hidden;align-items:center;justify-content:center;background:linear-gradient(0deg,#28140670,transparent 80%),var(--scene) center/cover;border-right:2px solid #100a06}
.cs-frame img{width:98%;height:94%;position:absolute;bottom:0;object-fit:contain;object-position:center bottom;filter:drop-shadow(2px 3px 2px #0009)}
.cs-info{padding:15px 14px;display:flex;flex-direction:column;gap:5px;min-width:0}
.cs-info .cs-small{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:3px;font-size:12px}
.cs-info b{font:var(--cs-head);letter-spacing:.035em}
.cs-desc{font-size:18px;line-height:1.15;flex:1;color:#f8e7cf}
.cs-info strong,.cs button.cs-go{font:var(--cs-head);font-size:20px;color:var(--amber);letter-spacing:.04em;display:flex;align-items:center;gap:9px}
.cs-info strong{margin-top:5px}
.cs-info svg{width:18px;height:18px}
.cs-post.locked .cs-frame{filter:grayscale(1) brightness(.7)}
.cs-post.locked strong{font:17px/1 "Patrick Hand",sans-serif;color:#eed8bd;letter-spacing:0}
.cs-stars{display:inline-flex;align-items:center;gap:1px}
.cs-stars i{display:flex;color:#fff4d34a}
.cs-stars .lit{color:var(--amber);filter:drop-shadow(0 1px 2px #0008)}
.cs-info .cs-stars svg{width:14px;height:14px}
.cs .cs-foot{text-align:center;color:#deceb7;font-size:16px;margin:20px 0 0}
.cs-task{max-width:580px;margin-top:12px}
.cs-stage{display:block;border-radius:16px 16px 0 0;padding:18px 16px 16px;min-height:118px}
.cs-stage img{width:26%;height:95%}
.cs-stage h1{font-size:clamp(25px,6.9vw,34px);max-width:70%}
.cs-stage .cs-meter{width:55%;margin:11px 0 0}
.cs-slip{background:linear-gradient(#fffcf1,#f6e8ca);padding:16px 14px 12px;border-radius:0 0 12px 12px;color:#241d17;box-shadow:0 3px #b79c73,0 5px #674a30}
.cs-slip .cs-small{color:#8d3521}
.cs-slip>p{margin:6px 0 12px;font-size:21px;line-height:1.15}
.cs-list{--cols:36px 1fr;--cs-type:bold 16px/1.14 "Courier Prime",monospace}
.cs-list.c2{--cols:32px 1.17fr 1fr}
.cs-list.multi{--cols:30px 1fr 1fr}
.cs-list.c3{--cols:33px 1.55fr .93fr .6fr}
.cs-cols,.cs-list .cs-row{width:100%;display:grid;align-items:center;grid-template-columns:var(--cols);column-gap:6px;text-align:left}
.cs-cols{color:#6b5741;background:#e8d8b7;border-bottom:1px solid #b29b72;padding:6px 5px 4px;font:var(--cs-meta);text-transform:uppercase;letter-spacing:.04em}
.cs-cols span:first-child{text-align:center}
.cs-list .cs-row{min-height:48px;border-bottom:1px solid #c1ae89;padding:6px 5px;font:var(--cs-type);color:#24201a}
.cs-list .cs-row>span:not(.cs-flag){min-width:0;overflow-wrap:anywhere}
.cs-row .cs-flag{justify-self:center;min-width:24px;min-height:24px;border:1.5px solid #a39274;display:grid;place-content:center;border-radius:6px;background:#fff9e8;font:700 16px/1 system-ui,sans-serif}
.cs-list.order .cs-flag{border-radius:50%}
.cs-list .cs-row.picked,.cs button.cs-same[aria-pressed=true]{background:#d5e9d5;color:#093827}
.cs-row.picked .cs-flag{background:#175441;color:white;border-color:#175441}
.cs-list .cs-row.wrong{background:#ffe0c6;color:#7c250c}
.cs-row.wrong .cs-flag{font:700 11px/1 system-ui,sans-serif;background:#933314;color:white;border-color:#933314;padding:2px;border-radius:4px;max-width:100%}
.cs-row mark{color:#52130b;background:#ffc742}
.cs button.cs-same{display:block;width:100%;font:19px "Patrick Hand";text-align:center;min-height:44px;margin-top:8px;border:1px dashed #a39274;border-radius:7px}
.cs-slip button:focus-visible{outline:3px solid #176598;outline-offset:-3px}
.cs-controls{margin-top:16px;scroll-margin-bottom:12px}
.cs-actions{display:flex;gap:10px}
.cs button.cs-go,.cs button.cs-clear{min-height:49px;padding:11px 16px;border-radius:11px;justify-content:center;box-shadow:0 3px #7c4c18;background:linear-gradient(#ffe395,#ecac30);color:#27190b;width:100%;font-size:23px}
.cs button.cs-clear{width:auto;font:20px "Patrick Hand";background:#40382c;box-shadow:0 3px #120e0b;color:var(--ivory)}
.cs button.cs-go:disabled,.cs button.cs-clear:disabled{background:#40382c;box-shadow:none;color:#c7baaa}
.cs-note{background:#452318;color:#ffeadb;padding:11px 13px;margin-bottom:10px;border-radius:9px;border-left:4px solid #ff864b;font-size:18px}
.cs-note b{display:inline-block;transform:rotate(-3deg);font:var(--cs-head);letter-spacing:.04em;font-size:20px;border:2px solid;padding:3px 5px 1px;border-radius:4px;margin-right:6px;color:#ffb48b}
.cs-note.right{background:#18392f;border-color:#8ae4b3;color:#e3fff2}
.cs-note.right b{color:#9be9b8}
.cs-finish{display:grid;grid-template-columns:1fr;gap:20px;align-items:center;margin:24px auto;max-width:440px}
.cs-prize{position:relative;isolation:isolate;overflow:hidden;border:4px solid #efca82;outline:1px solid #685029;width:194px;max-width:76%;aspect-ratio:5/6;justify-self:center;border-radius:17px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:12px 4px;background:linear-gradient(#1c0c05eb,transparent 40%,#1c0c05 91%),var(--scene) center/cover;box-shadow:0 6px 12px #0007,0 0 32px #f581243d}
.cs-prize.gold{border-color:var(--amber);box-shadow:0 6px 12px #0007,0 0 34px #fb0a}
.cs-prize .cs-stars{margin-top:auto}
.cs-prize .cs-stars svg{width:28px;height:28px}
.cs-prize img{position:absolute;left:8%;top:13%;width:84%;height:60%;object-fit:contain;z-index:-1}
.cs-prize b{font:var(--cs-head);font-size:24px;letter-spacing:.025em}
.cs-foil{position:absolute;inset:-60%;background:linear-gradient(115deg,transparent 41%,#a3f9ff33 46%,#fff9 50%,#ffd0f550 54%,transparent 58%);transform:translateX(-100%);pointer-events:none}
.cs-recap{text-align:center}.cs-recap h1{margin:10px 0 12px;font-size:30px}
.cs-line{display:flex;justify-content:space-between;gap:10px;padding:7px;border-bottom:1px solid #fff2}
.cs-line b{font-weight:400;color:var(--amber)}
.cs-recap p{margin:16px 0}
.cs button.cs-extra{color:var(--ivory);text-decoration:underline;min-height:45px;display:block;margin:5px auto;text-align:center}
@media(max-width:759px){
  .cs-board{grid-template-columns:1fr;gap:12px}
  .cs-info{padding:11px 12px;gap:3px}
  .cs-info b{font-size:25px}.cs-desc{font-size:17px}
  .cs-hero{padding:15px;min-height:123px}
  .cs-hero img{height:93%}
  .cs-launch small{font-size:11px}
}
@media(max-width:420px){
  .cs-slip{padding:13px 10px 9px}.cs-slip>p{font-size:20px}
  .cs-list{--cs-type:bold 15px/1.12 "Courier Prime",monospace}
  .cs-list .cs-row,.cs-cols{column-gap:4px;padding-left:2px;padding-right:2px}
  .cs-stage{padding:14px 12px;min-height:100px}
  .cs .cs-small{letter-spacing:.015em;font-size:12px}
}
@media(max-width:359px){
  .cs-list{--cs-type:bold 14px/1.1 "Courier Prime",monospace}
  .cs-launch span{margin-left:65px}.cs-launch small{font-size:10px}.cs-launch img{width:22%}.cs-launch svg{display:none}
  .cs-info{padding:10px}.cs-hero h1{font-size:28px}
  .cs-info .cs-small,.cs-hero .cs-small{font-size:11px}
}
@media(min-width:850px){
  .scr:has(>.cs-launch){width:100%;max-width:948px;margin:0 auto}
  .cs-lobby{padding-top:10px}.cs-hero{min-height:184px}
  .cs-hero img{right:7%;width:30%}
  .cs-stage{min-height:140px;padding:24px}
  .cs-slip{padding:20px 24px 16px}.cs-slip>p{font-size:23px}
  .cs-list{--cs-type:bold 18px/1.2 "Courier Prime",monospace}
  .cs-finish{grid-template-columns:215px 1fr;gap:24px;max-width:none}
  .cs-prize{max-width:100%}
}
@media(hover:hover){
  .cs button.cs-post:enabled:hover,.cs-launch:hover{border-color:var(--amber);filter:brightness(1.11)}
  .cs-row:enabled:hover,.cs-same:enabled:hover{box-shadow:inset 0 0 0 2px #986023}
  .cs-go:enabled:hover{filter:brightness(1.07)}
}
@media(prefers-reduced-motion:no-preference){
  html:not(.cq-reduce-motion) .cs-note b{animation:cs-stamp .24s ease-out}
  html:not(.cq-reduce-motion) .cs-prize{animation:cs-deal .45s ease-out}
  html:not(.cq-reduce-motion) .cs-foil{animation:cs-glint 1.55s .25s ease-in-out}
  html:not(.cq-reduce-motion) .cs-frame img{transition:transform .24s ease}
  html:not(.cq-reduce-motion) .cs-post:enabled:hover .cs-frame img{transform:scale(1.06)}
}
@keyframes cs-stamp{from{transform:rotate(-12deg) scale(1.4);opacity:0}}
@keyframes cs-deal{from{transform:translateY(24px) rotate(-7deg) scale(.87);opacity:0}}
@keyframes cs-glint{to{transform:translateX(100%)}}
</style>`);
