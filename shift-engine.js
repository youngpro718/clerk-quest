// One fictional day at the clerk's desk. Only the seed and the player's moves
// are saved. Keep the v1 generators stable so a reopened file stays the same.
const ShiftGame = (() => {
  const shifts = [
    { name:'Calendar call', time:'9:00 AM', id:'calendarcall', art:'character_calendarcall_1', scene:'bg_calendarcall_1', desc:'Pull the right file and update the call list.' },
    { name:'Copy room', time:'11:15 AM', id:'paperjam', art:'paperjam_1', scene:'bg_copyroom', desc:'Find the changes before the copies go out.' },
    { name:'Records room', time:'2:30 PM', id:'missingfile', art:'missingfile_1', scene:'bg_records', desc:'Put look-alike names back in order.' },
    { name:'Last call', time:'4:55 PM', id:'gavel', art:'gavel_evolved', scene:'bg_gavel_evolved', desc:'One last file. All three skills.' }
  ];
  const ranks = ['Trainee','Junior Clerk','Court Clerk','Senior Clerk','Chief Clerk'];
  const people = [
    ['Chen','Cheng','Ari','Aya'], ['Martin','Martinez','Eva','Evan'], ['Hall','Halle','Lee','Lea'],
    ['Reed','Reeds','Maya','Mia'], ['Bell','Bellamy','Joel','Joan'], ['Silva','Silvan','Ali','Alia'],
    ['Stone','Stoner','Tia','Tina'], ['Park','Parker','Ana','Ann'], ['Rose','Rosen','Mira','Milo']
  ];
  const first = ['Casey','Robin','Jordan','Alex','Frankie','Sam','Riley','Devin','Quinn'];
  const when = ['9:15','9:30','9:45','10:00','10:15','10:30','10:45','11:00'];
  const late = ['2:00','2:15','2:30','2:45','3:00','3:15','3:30','3:45'];
  const pad = n => String(n).padStart(2,'0');
  const matches = (a,b) => a.length === b.length && a.every((v,i) => v === b[i]);
  const fresh = () => ({ seed:Math.floor(Math.random()*2147483646)+1, grades:[], picks:[], changed:false, checked:false });
  function random(seed) {
    let n = seed;
    return max => { n = n * 16807 % 2147483647; return Math.floor(n / 2147483647 * max); };
  }
  function mix(a, rand) {
    a = a.slice();
    for (let i = a.length-1; i>0; i--) { const j = rand(i+1); [a[i],a[j]] = [a[j],a[i]]; }
    return a;
  }
  function packet(seed) {
    const rand = random(seed);
    const [last, longer, given, other] = people[rand(people.length)];
    const digits = mix([1,2,3,4,5,6,7,8,9],rand);
    const [x,y,z] = digits, base = 'CQ-' + (10+rand(90));
    const numbers = [base+x+y+z,base+x+z+y,base+y+x+z,base+z+y+x];
    const name = last + ', ' + given;
    return { last, longer, given, other, name, numbers, room:digits[3]+''+digits[4]+digits[5],
      part:digits[1]+''+digits[0], name2:last+', '+other, date:pad(rand(12)+1)+'/'+pad(rand(18)+10), initial:'BDEJMRT'[rand(7)] };
  }

  // A row has a stable slot in the displayed list. Every answer is a list of those slots.
  function calendar(p, step, rand) {
    const {name, name2, longer, given, numbers, part} = p;
    const time = when[rand(4)];
    if (step === 0) {
      const rows = mix([[name,numbers[0]], [name2,numbers[1]], [name,numbers[2]], [longer+', '+given,numbers[3]]],rand);
      return { kind:'one', title:'Pull the file', label:'Part '+part+' · Morning calendar',
        prompt:'Find '+name+' with file number '+numbers[0]+'. Match both fields.',
        columns:['Name','File no.'],rows,answer:[rows.findIndex(r => r[1] === numbers[0])],
        tip:'Two rows have the same name. Check the full number.', why:name+' is listed under '+numbers[0]+'.' };
    }
    if (step === 1) {
      const offset = rand(5);
      const list = [name,name2,longer+', '+given,'Vega, '+first[rand(first.length)]].map((n,i)=>[n,when[offset+i]]);
      const held = list.splice(rand(4),1)[0];
      held[1]='HOLD';
      const rows = mix([...list,held],rand);
      return { kind:'order', title:'Set the call order', label:'Part '+part+' · Revised list',
        prompt:'Tap the three scheduled files from earliest to latest. Leave the file on hold off the list.',
        columns:['Name','Time'],rows,answer:list.map(r=>rows.indexOf(r)),
        tip:'Read the time column first. The file on hold has no time.',why:list.map(r=>r[1]+' '+r[0]).join(' → ')+'.' };
    }
    const next = late[rand(late.length)], other = next.replace(/^[23]/, next.startsWith('2')?'3':'2');
    const rows = mix([[numbers[0],next,part],[numbers[0],other,part],[numbers[1],next,part],[numbers[0],next,part[1]+part[0]]],rand);
    const target = [numbers[0],next,part];
    return { kind:'one', title:'Update the calendar', label:'Proposed entries · PM',
      prompt:'The judge moved '+numbers[0]+' from '+time+' AM to '+next+' PM. Keep it in Part '+part+'. Select the new entry.',
      columns:['File no.','Time','Part'],rows,answer:[rows.findIndex(r=>matches(r,target))],
      tip:'Only the time changes. Keep the same file number and part.',why:target[0]+' stays in Part '+part+' at '+next+' PM.' };
  }

  function copy(p, step, rand) {
    const {numbers,part,date,room,name,name2} = p;
    const labels = ['File no.','Name','Room','Date','Part'];
    const original = [numbers[0],name,room,date,part];
    const altered = [numbers[1],name2,room[0]+room[2]+room[1],date.slice(0,3)+pad(Number(date.slice(3))+1),part[1]+part[0]];
    const count = step===0 ? 1 : step===1 ? rand(3) : 2+rand(2);
    const answer = mix([0,1,2,3,4],rand).slice(0,count).sort((a,b)=>a-b);
    const rows = original.map((v,i)=>[v,answer.includes(i)?altered[i]:v]);
    return { kind:'multi',title:['Check the copy','Verify a reprint','Audit the packet'][step], labels,
      label:'Copy desk · '+numbers[0], prompt:'Mark every line that changed. If the copy matches, choose “Exact copy.”',
      columns:['Original','Copy'], rows, answer,
      tip:'Compare each line on its own, one digit or letter at a time.',
      why:!count ? 'Every field matches the original.' : answer.map(i=>labels[i]+' should read '+original[i]).join('. ')+'.' };
  }

  function filing(p, step, rand) {
    const {last, longer, given, other, name, name2, initial} = p;
    const labels = step===0 ? [last+', '+given,longer+', '+other,'West, '+given,'Baker, '+other]
      : step===1 ? [name,name2,last+', '+first[rand(first.length)],longer+', '+given]
      : [name,name+' '+initial+'.',name2,longer+', '+given,longer+', '+given+' M.'];
    // This exercise uses only A–Z names and at most one middle initial.
    const sorted = labels.slice().sort();
    const rows = mix(labels,rand);
    if (matches(rows,sorted)) rows.push(rows.shift());
    return { kind:'order',title:['Reshelve the folders','Break the tie','File the last batch'][step],
      label:'Records · Alphabetical index', prompt:'Tap the tabs in filing order. Compare last name, first name, then middle initial.',
      columns:['Folder tab'], rows:rows.map(n=>[n]),answer:sorted.map(n=>rows.indexOf(n)),
      tip:'When one name ends where the next continues, file the shorter one first. A blank initial comes first.',
      why:sorted.join(' → ')+'.' };
  }

  function task(id, run) {
    const i=run.grades.length, skill=id===3 ? i : id;
    const seed=run.seed, rand=random((seed+173*(i+1))%2147483646+1);
    const p=packet(id===3 ? seed : (seed+i*3571)%2147483646+1);
    return {skill, ...[calendar,copy,filing][skill](p,id===3 ? 2 : i,rand)};
  }
  function ready(t, run) {
    return t.kind==='multi' ? run.picks.length>0 : run.picks.length===t.answer.length;
  }
  function correct(t, run) {
    const picks=run.picks;
    if (t.kind!=='multi') return matches(t.answer,picks);
    return t.answer.length===0 ? matches(picks,[-1]) : matches(t.answer,picks.slice().sort((a,b)=>a-b));
  }
  function select(t, run, i) {
    if (run.checked || !Number.isInteger(i) || i>=t.rows.length || i<(t.kind==='multi'?-1:0)) return false;
    const a=run.picks;
    if (i===-1 || t.kind==='one' || a[0]===-1) run.picks=[i];
    else if (a.includes(i)) a.splice(a.indexOf(i),1);
    else if (t.kind==='order' && a.length===t.answer.length) return false;
    else a.push(i);
    return true;
  }
  function check(t, run) {
    if (run.checked || !ready(t,run)) return false;
    run.checked=true;
    if (!correct(t,run)) run.changed=true;
    return true;
  }
  function advance(t, run) {
    if (!run.checked) return false;
    if (correct(t,run)) {
      run.grades.push(!run.changed);
      run.changed=false;
    }
    run.picks=[];
    run.checked=false;
    return true;
  }
  const validId = id => Number.isInteger(id) && id>=0 && id<shifts.length;
  const bestScore = n => Number.isInteger(n) && n>=0 && n<=3 ? n : null;
  function validRun(id, r) {
    if (!validId(id) || !r || !Number.isInteger(r.seed) || r.seed<1 || r.seed>2147483646 ||
      !Array.isArray(r.grades) || r.grades.length>=3 || !r.grades.every(g=>typeof g==='boolean') ||
      typeof r.changed!=='boolean' || typeof r.checked!=='boolean' || !Array.isArray(r.picks) || r.picks.length>5) return false;
    const t=task(id,r), copy={picks:[]};
    return r.picks.every(i=>select(t,copy,i)) && matches(r.picks,copy.picks) && (!r.checked || ready(t,r));
  }
  function progress(state) {
    const src=state?.v===1 ? state : {};
    const best=shifts.map((_,i)=>bestScore(src.best?.[i]));
    const runs=shifts.map((_,i)=>validRun(i,src.runs?.[i]) ? src.runs[i] : null);
    const completed=best.filter(x=>x!==null).length;
    const unlocked=best.slice(0,3).every(x=>x!==null);
    return {best,runs,completed,unlocked,rank:ranks[completed],stars:best.reduce((sum,x)=>sum+(x||0),0)};
  }
  return { shifts, ranks, fresh, task, select, ready, check, correct, advance, progress, validId, validRun };
})();
