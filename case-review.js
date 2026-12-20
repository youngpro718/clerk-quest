// The session owns the transcript. No saved data, rewards or recall updates on replay.
const CaseReview = (() => {
  function record(round, choice) {
    const { id, i, q, hint } = round;
    if (!round.transcript) round.transcript = [];
    // nextQuestion creates a fresh question object for each turn.
    round.transcript[i] = { id, q, choice, hinted: !!hint, ok: choice === q.a };
  }

  function summary(round, title) {
    const items = round.transcript || [];
    const correct = round.results.filter(Boolean).length;
    const total = round.results.length;
    const misses = total - correct;
    const hints = items.filter(x => x.ok && x.hinted).length;
    const action = misses ? 'Retry missed questions' : hints ? 'Try without hints' : 'Review answers';
    return `<section class="cr-ticket" aria-label="Round results">
      <div class="cr-top"><span>BECOMING A CLERK</span><span>CASE REVIEW</span></div>
      <div class="cr-overview">
        <div class="cr-ring" style="--fill:${100 * correct / (total || 1)}%">
          <strong>${correct}<small> / ${total}</small></strong><span>RIGHT</span>
        </div>
        <div><h1>${esc(title)}</h1>
          <p>${misses ? misses + (misses === 1 ? ' missed question' : ' missed questions') : 'All correct'}${hints ? ' · ' + hints + ' right with hints' : ''}</p>
        </div>
      </div>
      <div class="cr-track" aria-hidden="true">${items.map(x => `<i class="${!x.ok ? 'miss' : x.hinted ? 'hinted' : ''}">${!x.ok ? '×' : x.hinted ? 'H' : '✓'}</i>`).join('')}</div>
      ${items.length ? `<button class="cr-action" data-cr="open">${action} <span aria-hidden="true">→</span></button>
      ${misses && hints ? '<button class="cr-all" data-cr="hints">Try hinted answers without help</button>' : ''}
      ${misses || hints ? '<button class="cr-all" data-cr="all">Review all answers</button>' : ''}` : ''}
    </section>`;
  }

  function pairs(q, reveal) {
    if (q.type !== 'table') return '';
    return `<table><thead><tr><th>#</th><th>Original</th><th>Copy</th></tr></thead>
      <tbody>${q.rows.map(([a,b], i) => {
        const [left,right] = reveal && a !== b ? markDiff(a,b) : [esc(a),esc(b)];
        return `<tr><th>${i+1}</th><td>${left}</td><td>${right}</td></tr>`;
      }).join('')}</tbody></table>`;
  }

  function open(items, mode) {
    const missed = items.filter(x => !x.ok);
    const queue = mode === 'hints' || !missed.length ? items.filter(x => x.ok && x.hinted) : missed;
    const retry = queue.length > 0 && mode !== 'all';
    const list = retry ? queue : items;
    if (!list.length) return;
    const wrap = openSheet('<div class="cr-file"></div>');
    const sheet = wrap.querySelector('.sheet'), root = wrap.querySelector('.cr-file');
    sheet.setAttribute('aria-label', 'Case review');
    let at = 0, right = 0, picked = null, options;
    function paint() {
      const entry = list[at];
      const bar = `<div class="cr-top"><span>${retry ? 'RETRY' : 'ANSWERS'} · ${Math.min(at+1,list.length)} OF ${list.length}</span>
        <button data-act="sheet-close" aria-label="Close review">✕</button></div>`;
      if (!entry) {
        root.innerHTML = `${bar}<h2 tabindex="-1">${right} of ${list.length} right on retry</h2>
          <p>${right === list.length ? 'You got them all this time.' : 'You can review each answer from your results.'} Your original score stays the same.</p>
          <button class="cr-action" data-act="sheet-close">Back to results</button>`;
      } else {
        const { q, id, choice, hinted } = entry, card = byId(id);
        const reveal = !retry || picked !== null;
        const answer = retry ? picked : choice;
        const feedback = reveal ? `<div class="cr-note">
          <strong tabindex="-1">${answer === q.a ? 'Correct' : 'Correct answer · ' + esc(q.a)}</strong>
          ${retry ? '<div>First answer · ' + esc(choice) + '</div>' : hinted ? '<div>Hint used · ' + esc(q.h || '') + '</div>' : ''}
          ${q.raw ? q.w : '<p>' + esc(q.w || '') + '</p>'}
          ${card?.source?.cite ? '<small>' + esc(card.source.cite) + '</small>' : ''}
        </div>` : '';
        root.innerHTML = `${bar}<div class="cr-name">${esc(card?.name || '')}</div>
          <h2 tabindex="-1">${esc(q.q)}</h2>${pairs(q,reveal)}
          ${options.map((o,i) => {
            const label = !reveal ? '' : o === q.a ? (answer === o ? '✓ Your answer' : '✓ Correct') : o === answer ? '× Your answer' : '';
            return `<button class="cr-opt ${label ? o === q.a ? 'yes' : 'no' : ''}" data-option="${i}" ${reveal ? 'disabled' : ''}>${esc(o)}${label ? '<b>'+label+'</b>' : ''}</button>`;
          }).join('')}
          ${feedback}
          ${reveal ? `<div class="cr-nav">${!retry && at ? '<button data-prev>Back</button>' : ''}
            <button class="cr-action" ${!retry && at+1 === list.length ? 'data-act="sheet-close"' : 'data-next'}>${at+1 < list.length ? 'Next question →' : retry ? 'Finish retry' : 'Back to results'}</button></div>`
            : '<p>Practice only · Your score and XP stay the same.</p>'}`;
      }
      sheet.scrollTop = 0;
      const focus = root.querySelector('.cr-note strong') || root.querySelector('h2');
      focus.focus({preventScroll:true});
      if (picked !== null) {
        const note = root.querySelector('.cr-note');
        const nav = root.querySelector('.cr-nav');
        if (note.offsetHeight + nav.offsetHeight + 40 > sheet.clientHeight) note.scrollIntoView({block:'start'});
        else nav.scrollIntoView({block:'nearest'});
      }
    }
    function turn() {
      picked = null;
      const q = list[at]?.q;
      if (q) options = retry && q.type === 'mc' ? shuffle(q.opts) : q.opts;
      paint();
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled || !root.contains(b)) return;
      if (b.hasAttribute('data-option') && retry && picked === null) {
        picked = options[+b.dataset.option];
        if (picked === list[at].q.a) right++;
        paint();
      } else if (b.hasAttribute('data-next')) { at++; turn(); }
      else if (b.hasAttribute('data-prev')) { at--; turn(); }
    });
    turn();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('.cr-ticket [data-cr]');
    if (b && sess?.transcript) open(sess.transcript, b.dataset.cr);
  });
  return { record, summary };
})();

document.head.insertAdjacentHTML('beforeend', `<style>
.cr-ticket,.cr-file{font:500 16px/1.45 system-ui,sans-serif;text-align:left;overflow-wrap:anywhere;color:#fff6df}
.cr-ticket{margin:14px auto 16px;padding:16px 20px 10px;background:radial-gradient(ellipse at 12% 28%,#244c55,transparent 62%),#112333;border:1px solid #bd995a;border-radius:19px;box-shadow:inset 0 0 0 4px #112333,inset 0 0 0 5px #ffde8b40,0 7px 18px #0005}
.cr-top,.cr-overview,.cr-nav{display:flex;align-items:center;justify-content:space-between;gap:14px}
.cr-top,.cr-name,.cr-ring span{font:bold 11px/1.4 system-ui;letter-spacing:.14em;color:#ffda91}
.cr-ticket .cr-top{border-bottom:1px dashed #f0d09155;padding-bottom:11px}
.cr-overview{justify-content:flex-start;margin:18px 0}
.cr-ring{flex:none;display:grid;place-content:center;text-align:center;position:relative;width:92px;aspect-ratio:1;border-radius:50%;background:conic-gradient(#80e3c6 var(--fill),#ffffff24 0)}
.cr-ring:before{content:'';position:absolute;inset:6px;background:#112333;border-radius:50%}
.cr-ring>*{position:relative}
.cr-ring strong{font:700 29px/1.2 system-ui}
.cr-ring small{font-size:16px;color:#d4e4ea}
.results .cr-ticket h1,.cr-file h2{margin:0;color:#fff6df;font:400 clamp(27px,6vw,35px)/1.06 "Bangers",sans-serif;letter-spacing:.025em;text-shadow:none;-webkit-text-stroke:0;text-transform:none}
.cr-overview p,.cr-file>p{margin:7px 0 0;font-size:14px;color:#dbe6ed}
.cr-track{display:grid;grid-template-columns:repeat(auto-fit,minmax(21px,1fr));gap:4px;margin-bottom:14px}
.cr-track i{font:bold 15px/24px system-ui;color:#93efd4;background:#183f40;text-align:center;border-bottom:2px solid;border-radius:4px}
.cr-track .miss{color:#ffb4a0;background:#4c3031}
.cr-track .hinted{color:#ffda91;background:#493c2a}
.cr-ticket button,.cr-file button{font:700 16px/1.3 system-ui;min-height:46px;border:0;border-radius:10px;background:transparent;color:inherit;padding:10px;cursor:pointer}
.cr-ticket button,.cr-file .cr-action{width:100%}
.cr-ticket .cr-action,.cr-file .cr-action{background:linear-gradient(#ffdf91,#edb653);color:#241a0a;box-shadow:0 3px #865220;margin-bottom:6px}
.cr-action span{float:right}
.cr-ticket .cr-all{font-size:14px;color:#e1ecf3}
.cr-ticket button:hover,.cr-file button:enabled:hover{filter:brightness(1.09);text-decoration:underline}
.cr-ticket button:focus-visible,.cr-file button:focus-visible{outline:3px solid white;outline-offset:2px}
.sheet:has(.cr-file){background:#112333;border-top:2px solid #d6b377}
.cr-file .cr-top button{min-width:46px;background:#ffffff0e}
.cr-file h2{font:400 24px/1.1 "Patrick Hand",sans-serif;letter-spacing:0;margin:8px 0 16px}
.cr-file .cr-opt{display:block;width:100%;color:#172737;background:#faf4e6;text-align:left;margin:8px 0;opacity:1;padding:13px}
.cr-file .cr-opt:disabled{cursor:default}
.cr-file .cr-opt b{display:block;font-size:13px;margin-top:4px}
.cr-file .yes{background:#bbefdb;color:#094437}
.cr-file .no{background:#ffdbcb;color:#702a1b}
.cr-file .cr-note{padding:14px;margin:14px 0;border-left:3px solid #ffda91;background:#ffffff0c}
.cr-note strong,.cr-note small{color:#ffda91}
.cr-note p{margin:6px 0}
.cr-note .cols span{display:block}
.cr-file table{table-layout:fixed;width:100%;font:14px/1.45 monospace}
.cr-file th:first-child{width:22px}
.cr-file td{border-top:1px solid #ffffff30;padding:4px 0}
.cr-file mark{background:#ffe188;color:#201914}
@media(max-width:380px){.cr-ticket{padding:14px}.cr-ring{width:78px}.cr-overview{gap:10px}.cr-top{font-size:10px}}
@media(prefers-reduced-motion:no-preference){html:not(.cq-reduce-motion) .cr-ring{animation:cr-seal .42s ease-out}html:not(.cq-reduce-motion) .cr-note{animation:cr-show .22s ease-out}}
@keyframes cr-seal{from{opacity:0;transform:scale(1.22) rotate(-10deg)}}
@keyframes cr-show{from{opacity:0;transform:translateY(6px)}}
</style>`);
