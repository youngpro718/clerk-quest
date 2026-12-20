// Midnight Archives. Each rule has two directions and two examples per direction.
// Saves hold small indices, never markup, question text or computed answer keys.
const ArchiveGame = (() => {
  const rooms = {
    quill:{title:'Paper Trail', name:'Inspector Ink', mission:'Match each request to the right paper.', skill:'Court papers', label:'File the request', color:'#08564b', light:'#82f0c0'},
    tower:{title:'Clock Tower', name:'Tick Tock', mission:'Set the clock and find what starts it.', skill:'Civil deadlines', label:'Set the clock', color:'#17477e', light:'#96dfff'},
    mirror:{title:'Mirror Room', name:'The Stamp Twins', mission:'Spot the detail that changes the answer.', skill:'Look-alike rules', label:'Pick a stamp', color:'#713563', light:'#ffc2db'},
    vault:{title:'The Night Vault', name:'Night Keeper', mission:'Nine shuffled files. All three rooms. No briefing.', skill:'Mixed review', color:'#704217', light:'#ffdc86'}
  };
  const ids=Object.keys(rooms), first=ids.slice(0,3);
  const papers=['Motion','Subpoena for testimony','Subpoena duces tecum'];
  const clocks=['8','30','120'];
  const triggers=['Before the noticed hearing','After service of the order with written notice of entry','After filing the note of issue'];
  const q=(prompt,options,key,why)=>({prompt,options,key,why});
  const rule=(title,tip,ref,label,questions)=>({title,tip,ref,label,questions});
  const rules=[
    rule('Motion','Ask the court for an order. The judge decides whether to grant it.','CVP/2211','CPLR 2211',[
      q('Counsel asks the judge for an order extending a deadline. What kind of request is that?',papers,0,'The giveaway is who must act. A motion asks the court to issue an order.'),
      q('The defense wants the court to dismiss a civil claim. Which paper asks for that ruling?',papers,0,'The defense needs a ruling from the judge. A subpoena would direct a person to do something.'),
      q('The cover reads “Notice of Motion.” What is the moving party trying to get?',['A witness’s testimony','An order from the court','A box of original records'],1,'A motion requests an order. Filing the request does not mean the court granted it.'),
      q('Three requests arrive together. Which one belongs in the motions file?',['Order a new trial','Bring the payroll ledger','Appear as a witness'],0,'Only the first asks the court to rule. The other two direct a witness to act.')
    ]),
    rule('Subpoena for testimony','A witness must appear and testify. Look for a person’s account of what happened.','CVP/2301','CPLR 2301',[
      q('The driver saw the collision. The court needs the driver to appear and describe it. No records are requested. Which paper fits?',papers,1,'The driver needs to tell the story in person. There is nothing to produce.'),
      q('A neighbor is required to come to a hearing and testify about a noise complaint. Which paper calls the neighbor in?',papers,1,'The neighbor is a witness. The only thing required here is testimony.'),
      q('You read “subpoena for testimony only.” What is the witness required to do?',['Produce a signed lease','Appear and answer questions','Decide the motion'],1,'Testimony means giving evidence as a witness. No document is demanded here.'),
      q('Which demand calls only for testimony?',['Bring the security video','Issue an order','Appear and describe the incident'],2,'Describing an event is testimony. Asking for a video adds production of evidence.')
    ]),
    rule('Subpoena duces tecum','Look for something to produce, like a ledger, a photo or a set of keys.','CVP/2301','CPLR 2301',[
      q('A records keeper must bring the original rent ledger to the hearing. Which paper specifically requires the ledger?',papers,2,'Duces tecum signals production. The keeper must bring the ledger, even if testimony is also required.'),
      q('A store is directed to produce its security footage. Which type of subpoena covers that demand?',papers,2,'A recording is something to produce. Testimony alone would leave the footage behind.'),
      q('The file says “duces tecum.” Which detail explains why?',['The witness must bring the lease','Counsel asks for a ruling','The witness only needs to speak'],0,'The lease is the clue. A demand to produce an item is what makes this duces tecum.'),
      q('A witness was going to testify. What added demand points to a subpoena duces tecum?',['Arrive at 10 a.m.','Testify under oath','Bring the original photographs'],2,'The photographs make it a demand for production. The time of appearance does not.')
    ]),
    rule('Motion on notice','At least 8 days before the hearing. Use the ordinary civil rule with personal service and no special schedule.','CVP/2214','CPLR 2214(b)',[
      q('Ordinary civil motion, personal service. How many days before the hearing, at minimum, must the notice and supporting affidavits be served?',clocks,0,'Count back from the hearing. Eight days is the base minimum here. Other service methods or a special schedule can change timing.'),
      q('Counsel personally serves the motion notice and supporting affidavits. With no special schedule, what is the minimum lead time in days?',clocks,0,'For this ordinary motion, personal service must be at least eight days before the hearing.'),
      q('File tab “8 days · ordinary notice of motion.” Which way do you count for personal service?',triggers,0,'This is advance notice. Work back from the hearing date in the notice.'),
      q('You know the ordinary 8-day personal service rule for motion papers. Which date anchors it?',triggers,0,'The hearing named in the notice is the anchor. A prior order is not required.')
    ]),
    rule('Leave to reargue','30 days after service of a copy of the order with written notice of entry. Think trial court.','CVP/2221','CPLR 2221(d)(3)',[
      q('A trial court order is served with written notice of entry. How many days does a party generally have to move for leave to reargue?',clocks,1,'The trial court rule allows 30 days. The judge signing the order alone does not start that period.'),
      q('The motion says “leave to reargue.” A copy of the trial court order was personally served with written notice of its entry. What is the base period in days?',clocks,1,'Thirty days runs from that service, not simply from the date printed on the order.'),
      q('A party wants leave to reargue a trial court ruling. What starts the 30-day period?',triggers,1,'Look for service of the order together with written notice of entry. Entry by itself is not enough.'),
      q('A clerk sees “30 days to seek reargument” in a trial court file. Which event should the clerk look for?',triggers,1,'The critical event is service of a copy of the order with written notice of its entry.')
    ]),
    rule('Summary judgment','120 days after the note of issue is filed if the court sets no date. Issue must be joined. A late motion needs leave for good cause.','CVP/3212','CPLR 3212(a)',[
      q('Issue is joined. The court set no summary judgment deadline. Without leave, how many days after filing the note of issue is the ordinary limit?',clocks,2,'Use 120 days when the court sets no date. A late motion needs the court’s leave on good cause.'),
      q('The note of issue is filed after issue was joined. How many days is the default summary judgment window after that filing, absent a court-set date or leave?',clocks,2,'Count 120 days from filing the note of issue. A court-set date can change this.'),
      q('No date was set for a summary judgment motion. What starts the default 120-day period?',triggers,2,'Filing the note of issue starts this period. Joining issue is a prerequisite to moving.'),
      q('The court set no deadline. A clerk checks the 120-day limit for summary judgment. Which event belongs on the calendar?',triggers,2,'The anchor is filing the note of issue. The court can give leave for a late motion on good cause.')
    ]),
    rule('Reargue or renew?','Reargue points to something the court missed in the original record. Renew brings qualifying new facts or a change in law.','CVP/2221','CPLR 2221(d)–(e)',[
      q('“The judge overlooked page 7 of the affidavit we already submitted.” No new facts. Which relief fits?',['Reargue','Renew'],0,'Page 7 was already before the court. Reargument points to an overlooked or misunderstood fact or law.'),
      q('Counsel says the court misunderstood a statute argued on the first motion. Nothing new is offered. Which is it?',['Reargue','Renew'],0,'The argument is about how the court read the original material. There is no new evidence or change in law.'),
      q('New facts would change the ruling. Counsel gives a reasonable justification for leaving them out the first time. Which relief fits?',['Reargue','Renew'],1,'Renewal can rest on new facts that would change the result, with a reasonable justification for the earlier omission.'),
      q('The law has changed since the ruling. Applying the change would alter the result. Which relief fits?',['Reargue','Renew'],1,'A change in law that would change the determination supports renewal. Reargument looks back at the original ruling.')
    ]),
    rule('Conviction or judgment?','A guilty plea or guilty verdict on an indictment gives a conviction. Judgment adds the sentence and is complete when the sentence is imposed and entered.','CPL/1.20','CPL 1.20(13)–(15)',[
      q('A guilty plea on an indictment has been entered. Sentencing is next month. Which stage has been reached?',['Conviction','Judgment'],0,'The plea gives a conviction. The sentence has yet to be imposed and entered.'),
      q('The jury returns a guilty verdict on an indictment. The sentence is still pending. What does the verdict establish?',['Conviction','Judgment'],0,'The conviction is in place. A complete judgment must also include the sentence.'),
      q('After conviction, the sentence is imposed and entered. What has just been completed?',['Conviction','Judgment'],1,'The conviction came first. Imposition and entry of sentence complete the judgment.'),
      q('The entry includes both the conviction on the indictment and the sentence imposed and entered. What names the combination?',['Conviction','Judgment'],1,'A criminal judgment combines the conviction and sentence. The verdict alone would give you only the conviction.')
    ]),
    rule('Arrest or bench warrant?','A warrant of arrest brings the defendant in for initial arraignment. A bench warrant can bring an already arraigned defendant back.','CPL/1.20','CPL 1.20(28), (30)',[
      q('A local criminal court directs police to bring a defendant in for initial arraignment on the instrument that began the case. Which warrant?',['Warrant of arrest','Bench warrant'],0,'The first arraignment on the initial instrument is the clue. A bench warrant secures a return.'),
      q('A new criminal action begins in local criminal court. Police are directed to bring the named defendant before the court for the first arraignment. Which warrant?',['Warrant of arrest','Bench warrant'],0,'This is the initial appearance for arraignment, before the defendant has been arraigned in this action.'),
      q('The defendant was arraigned in this case last month. A warrant now directs police to bring the defendant back to the pending case. Which warrant?',['Warrant of arrest','Bench warrant'],1,'The defendant has already been arraigned on the initial instrument. This is a return to court.'),
      q('The first arraignment is over. The court issues a warrant to secure the defendant’s return in the same pending case. Which kind?',['Warrant of arrest','Bench warrant'],1,'Watch for the word “return.” An earlier arraignment in this case points to a bench warrant.')
    ])
  ];
  const group=i=>first[Math.floor(i/3)];
  const topics=id=>rules.map((_,i)=>i).filter(i=>id==='vault'||group(i)===id);
  const size=id=>id==='vault'?9:6;
  function shuffle(list) {
    const a=list.slice();
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const coin=()=>Math.floor(Math.random()*2);
  const question=n=>rules[Math.floor(n/4)].questions[n%4];
  const numeric=n=>question(n).options===clocks;
  function deal(run) {
    const n=run.queue[0];
    run.order=shuffle(question(n).options.map((_,i)=>i));
    run.pick=null; run.hint=false;
  }
  function start(id) {
    const firstPass=shuffle(topics(id)).map(i=>4*i+(id==='vault'||id==='mirror'?coin()*2:0)+coin());
    const second=shuffle(firstPass).map(n=>(n^2)^coin());
    if ((second[0]>>2)===(firstPass.at(-1)>>2)) second.push(second.shift());
    const queue=id==='vault'?firstPass:firstPass.concat(second);
    const run={queue,missed:[],order:[],pick:null,hint:false};
    deal(run);
    return run;
  }
  // One seal per independent answer. If the learner needed help, deal the
  // alternate example later. Cap the queue, not the number of attempts.
  function valid(id,r) {
    const ok=n=>Number.isInteger(n)&&n>=0&&n<36&&(id==='vault'||group(n>>2)===id);
    if(!r||!Array.isArray(r.queue)||!r.queue.length||r.queue.length>size(id)||!r.queue.every(ok)||
      !Array.isArray(r.missed)||r.missed.length>size(id)||!r.missed.every(ok)||typeof r.hint!=='boolean') return false;
    const q=question(r.queue[0]);
    if(!Array.isArray(r.order)||[...r.order].sort().join()!==q.options.map((_,i)=>i).join()||!r.order.every(Number.isInteger))return false;
    return r.pick===null || typeof r.pick==='string' && (numeric(r.queue[0])?/^[0-9]{1,3}$/.test(r.pick):q.options.includes(r.pick));
  }
  function result(r) {
    const q=question(r.queue[0]),right=q.options[q.key];
    const ok=r.pick===right;
    return {right,ok,earned:ok&&!r.hint};
  }
  function advance(r) {
    if(r.pick===null)return;
    const {earned}=result(r),n=r.queue.shift();
    if(!earned) {
      if(!r.missed.some(v=>(v>>1)===(n>>1)))r.missed.push(n);
      r.queue.push(n^1);
    }
    if(r.queue.length) deal(r);
  }
  const DAY=86400000;
  function state(s,id) {
    const a=s?.[id]||{},best=Number.isInteger(a.best)&&a.best>=0&&a.best<=size(id)?a.best:null;
    return {best,run:valid(id,a.run)?a.run:null,level:[0,1,2].includes(a.level)?a.level:0,
      due:Number.isFinite(a.due)?a.due:0,at:Number.isFinite(a.at)?a.at:0};
  }
  function complete(id,a,now) {
    const score=size(id)-a.run.missed.length;
    // Early replays can improve a personal best but never extend the interval.
    if(a.best===null||now>=a.due||score<size(id)) {
      a.level=score<size(id)||a.best===null?0:Math.min(a.level+1,2);
      const due=now+[1,3,7][a.level]*DAY;
      a.due=a.due>now?Math.min(due,a.due):due;
    }
    a.best=Math.max(score,a.best||0);
    a.run=null;
    return score;
  }
  return {rooms,ids,first,rules,group,topics,size,question,numeric,start,valid,result,advance,state,complete};
})();
if(typeof module==='object' && module.exports) module.exports=ArchiveGame;
