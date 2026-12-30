/* ========= 音を出すしくみ =========
 P = 曲。tracks の中身:
  midi / drum … notes:[[高さ, 始まり(拍), 長さ(拍), 強さ, 音色?]]、bend:[[拍, セント]]、drum は swing(0〜100)
  audio       … clips:[{id, src, at(拍), off(秒), dur(秒), gain, fi, fo}]。src は AUD の番号 */
let P=null,ctx=null,G=null,PL=null,SF=null,sfP=null;
const AUD={}; // {name, bytes, mime, buf, pk(5ms ごとの大きさ)}
function initAudio(){if(ctx)return ctx;ctx=new AudioContext({latencyHint:'interactive'});G=newGraph(ctx,ctx.destination);return ctx}
function wake(){initAudio();if(ctx.state!=='running')ctx.resume().catch(()=>{})}
function ensureSf(){return sfP||(sfP=(async()=>{initAudio();const raw=b64buf($('sfData').textContent.trim()),u=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());SF=parseSf(u);$('sfData').textContent='';return SF})().catch(e=>{sfP=null;throw e}))}

/* --- 時間:拍 ⇔ 秒(途中で速さが変わる曲は、小節ごとの倍率 tm を使う) --- */
const bpb=()=>P.ts,endBeat=()=>P.bars*P.ts,spb=bar=>60/P.bpm*(P.tm&&P.tm.length?P.tm[Math.max(0,Math.min(bar,P.tm.length-1))]:1);
let TM={};
function tmap(){if(TM.tm!==P.tm||TM.bpm!==P.bpm||TM.ts!==P.ts){const a=[0];for(let i=0;i<P.tm.length;i++)a.push(a[i]+spb(i)*P.ts);TM={tm:P.tm,bpm:P.bpm,ts:P.ts,a}}return TM.a}
function b2s(b){if(!P.tm||!P.tm.length)return b*60/P.bpm;if(b<=0)return b*spb(0);const a=tmap(),i=Math.min(a.length-1,Math.floor(b/P.ts+1e-9));return a[i]+(b-i*P.ts)*spb(i)}
function s2b(s){if(!P.tm||!P.tm.length)return s*P.bpm/60;if(s<=0)return s/spb(0);const a=tmap();let l=0,h=a.length-1;while(l<h){const m=(l+h+1)>>1;a[m]<=s+1e-9?l=m:h=m-1}return l*P.ts+(s-a[l])/spb(l)}
const clipEnd=c=>s2b(b2s(c.at)+c.dur);

/* --- 音の通り道:トラック → 低音・高音 → 音量 → 左右 → 全体。響きは別の道で足す --- */
let irc=null;
function irBuf(c){if(irc)return irc;const sr=48000,n=sr*2.2|0,b=c.createBuffer(2,n,sr);let r=1;const rnd=()=>(r=(r*16807)%2147483647)/1073741823.5-1;
  for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const t=i/n,a=.75-.6*t;y+=(rnd()-y)*a;d[i]=i<sr*.012?0:y*Math.pow(1-t,3.2)}}return irc=b}
function newGraph(c,dest){exclu={};const g={c,tr:{},src:[],out:c.createGain(),rev:c.createGain(),comp:c.createDynamicsCompressor(),end:c.createGain()};
  const cv=c.createConvolver();if(c.sampleRate===48000){cv.buffer=irBuf(c)}else{cv.normalize=true;cv.buffer=resampleIr(c)}
  g.comp.threshold.value=-10;g.comp.ratio.value=4;g.comp.knee.value=12;g.comp.attack.value=.004;g.comp.release.value=.18;
  g.rev.connect(cv).connect(g.out);g.out.connect(g.comp).connect(g.end).connect(dest);g.an=c.createAnalyser();g.an.fftSize=1024;g.end.connect(g.an);g.out.gain.value=masterGain();return g}
const irm={};function resampleIr(c){const sr=c.sampleRate;if(irm[sr])return irm[sr];const a=irBuf(c),n=Math.floor(a.length*sr/48000),b=c.createBuffer(2,n,sr);for(let k=0;k<2;k++){const x=a.getChannelData(k),y=b.getChannelData(k);for(let i=0;i<n;i++){const p=i*48000/sr,j=p|0,f=p-j;y[i]=x[j]*(1-f)+(x[j+1]||0)*f}}return irm[sr]=b}
const masterGain=()=>Math.pow((P?P.master:80)/80,2)*.9;
const VG=v=>Math.pow(v/80,2); // つまみ 80 で元の大きさ
const clG=c=>VG(c.gain??80)*(c.nz||1); // 録音 1 つの大きさ(ノーマライズこみ)
const heard=t=>P.tracks.some(q=>q.solo)?!!t.solo:!t.off;
const tGain=t=>heard(t)?VG(t.vol)*(t.kind==='audio'?1:1.0):0;
function chain(g,t){let q=g.tr[t.id];if(q)return q;const c=g.c;q=g.tr[t.id]={in:c.createGain(),hp:c.createBiquadFilter(),cp:null,lo:c.createBiquadFilter(),hi:c.createBiquadFilter(),vol:c.createGain(),pan:c.createStereoPanner(),send:c.createGain(),an:c.createAnalyser()};
  q.lo.type='lowshelf';q.lo.frequency.value=220;q.hi.type='highshelf';q.hi.frequency.value=4500;q.an.fftSize=1024;
  q.hp.type='highpass';q.hp.frequency.value=10;q.hp.Q.value=.6;q.in.connect(q.lo);q.lo.connect(q.hi).connect(q.vol).connect(q.pan).connect(g.out);q.pan.connect(q.send).connect(g.rev);q.pan.connect(q.an);setMix(q,t,0);return q}
/* 録音だけ:低い雑音を切る(cut)→ コンプ(comp 0〜100)。使わないときは通さない */
function route(q,t){const w=t.kind==='audio'?(t.cut?1:0)+(t.comp>0?2:0):0;if(q.w===w||(!w&&q.w==null))return;q.w=w;q.in.disconnect();q.hp.disconnect();if(q.cp)q.cp.disconnect();let p=q.in;if(w&1){q.hp.frequency.value=85;p=p.connect(q.hp)}if(w&2){if(!q.cp){q.cp=q.in.context.createDynamicsCompressor();q.cp.knee.value=10;q.cp.attack.value=.006;q.cp.release.value=.16}p=p.connect(q.cp)}p.connect(q.lo)}
const CPL=.006; // コンプの中で遅れる時間(秒)
function setMix(q,t,at){route(q,t);if(q.cp&&t.comp>0){const k=t.comp/100,o=(p,v)=>at?p.setTargetAtTime(v,at,.02):p.value=v;o(q.cp.threshold,-12-24*k);o(q.cp.ratio,1.6+3.4*k)}const s=(p,v)=>at?p.setTargetAtTime(v,at,.02):p.value=v;s(q.lo.gain,t.lo||0);s(q.hi.gain,t.hi||0);s(q.vol.gain,tGain(t));s(q.pan.pan,(t.pan||0)/50);s(q.send.gain,Math.pow((t.rev||0)/100,1.6)*1.3)}
function applyMix(){if(!ctx)return;for(const t of P.tracks)if(G.tr[t.id])setMix(G.tr[t.id],t,ctx.currentTime);G.out.gain.setTargetAtTime(masterGain(),ctx.currentTime,.02)}

/* --- 音符を鳴らす順に並べた表(トラックの notes を作り直すたびに更新) --- */
const EV=new WeakMap();
function swB(b,sw){if(!sw)return b;const i=Math.floor(b+1e-6),f=Math.max(0,b-i),s=.5+sw/600;return i+(f<.5?f*2*s:s+(f-.5)*2*(1-s))}
function evs(t){const sw=t.swing||0;let e=EV.get(t.notes);if(!e||e.sw!==sw){e={sw,l:t.notes.map(n=>[swB(n[1],sw),n]).sort((a,b)=>a[0]-b[0])};EV.set(t.notes,e)}return e.l}
const lower=(l,b)=>{let a=0,z=l.length;while(a<z){const m=(a+z)>>1;l[m][0]<b-1e-7?a=m+1:z=m}return a};
function noteOut(g,t,n,at,durS){
  let c=null;if(t.bend&&t.bend.length){c=[];let cur=0;for(const [q,v] of t.bend){if(q<=n[1]+1e-6)cur=v;else if(q<n[1]+n[2]+1)c.push([at+b2s(q)-b2s(n[1]),v]);else break}c.unshift([at,cur]);if(c.length===1&&!cur)c=null}
  sfNote(t.kind==='drum',n[4]??t.prog??0,n[0],n[3],at,durS,chain(g,t).in,c)}
/* a〜b 拍に始まるものを予約する。T(拍) = 鳴らす時刻 */
function sched(g,a,b,T,o={}){
  for(const t of P.tracks){if(o.only&&o.only!==t.id)continue;
    if(t.kind==='audio'){if(o.rec!==t.id)for(const c of t.clips)if(c.at>=a-1e-7&&c.at<b-1e-7)playClip(g,t,c,T(c.at),0,o.lim)}
    else{const l=evs(t);for(let i=lower(l,a);i<l.length&&l[i][0]<b-1e-7;i++){const n=l[i][1],at=T(l[i][0]);if(o.late&&at<o.late)continue;let d=b2s(l[i][0]+n[2])-b2s(l[i][0]);if(o.lim)d=Math.min(d,Math.max(.03,o.lim-at));noteOut(g,t,n,at,d)}}}}
function playClip(g,t,c,at,skip,lim){const A=AUD[c.src];if(!A||!A.buf)return;let dur=c.dur-skip;if(lim)dur=Math.min(dur,lim-at);if(dur<=.005)return;
  if(t.comp>0)at=Math.max(g.c.currentTime,at-CPL);const s=g.c.createBufferSource(),e=g.c.createGain(),fi=Math.max(.004,c.fi||0),fo=Math.max(.004,c.fo||0),gn=clG(c),f=x=>Math.max(0,Math.min(1,x/fi,(c.dur-x)/fo))*gn;
  s.buffer=A.buf;s.connect(e).connect(chain(g,t).in);e.gain.setValueAtTime(f(skip),at);
  for(const x of [...new Set([Math.min(fi,c.dur*fi/(fi+fo)),Math.max(c.dur-fo,c.dur*fi/(fi+fo)),c.dur])].sort((a,b)=>a-b))if(x>skip+1e-4)e.gain.linearRampToValueAtTime(f(x),at+x-skip);
  s.start(at,c.off+skip,dur);g.src.push(s);s.onended=()=>{const i=g.src.indexOf(s);if(i>=0)g.src.splice(i,1);try{e.disconnect()}catch(x){}}}
/* from 拍から始めるとき、すでに鳴っているはずの音(のばしている音・録音)を途中から鳴らす */
function chase(g,from,at,o={}){const s0=b2s(from);
  for(const t of P.tracks){if(o.only&&o.only!==t.id)continue;
    if(t.kind==='audio'){if(o.rec!==t.id)for(const c of t.clips){const k=s0-b2s(c.at);if(k>1e-6&&k<c.dur)playClip(g,t,c,at,k,o.lim)}}
    else if(t.kind==='midi')for(const [b,n] of evs(t)){if(b>=from-1e-6)break;if(b+n[2]>from+.2)noteOut(g,t,n,at,b2s(b+n[2])-s0)}}}
function clickAt(g,at,hi){const o=g.c.createOscillator(),e=g.c.createGain();o.type='square';o.frequency.value=hi?1760:1175;e.gain.setValueAtTime(.16,at);e.gain.exponentialRampToValueAtTime(.001,at+.045);o.connect(e).connect(g.out);o.start(at);o.stop(at+.05);o.onended=()=>e.disconnect()}

/* --- 再生 --- */
const HOR=.22;
async function play(from,o={}){
  wake();if(!SF){toast('音を準備しています…');try{await ensureSf()}catch(e){console.error(e);return toast('音の準備ができませんでした。Chrome か Edge の新しい版で開いてください。')}hideToast()}
  if(PL)halt();const count=o.count?bpb():0,sp=spb(Math.floor(from/bpb())),lp=!o.rec&&P.loop&&P.loop.on&&P.loop.b>P.loop.a?P.loop:null;
  if(lp&&(from<lp.a-1e-6||from>=lp.b-1e-6))from=lp.a;
  const t0=ctx.currentTime+(o.rec?.35:.12)+count*sp;PL={from,t0,s0:b2s(from),cur:from,rec:o.rec||null,back:o.back!==false,marks:[],nc:Math.ceil(from-1e-6)};
  PL.marks.push({at:-1,t0,s0:PL.s0});for(let i=0;i<count;i++)clickAt(G,t0-(count-i)*sp,i===0);PL.count=count;PL.sp=sp;
  if(PL.back)chase(G,from,t0,{rec:PL.rec,lim:lp?t0+b2s(lp.b)-PL.s0:0});tick();PL.tm=setInterval(tick,25);onPlay(true);return PL}
function tick(){const L=PL;if(!L)return;const hor=ctx.currentTime+(L.rec?.5:HOR);
  for(let k=0;k<64;k++){const T=b=>L.t0+b2s(b)-L.s0;if(T(L.cur)>=hor)return;
    const lp=!L.rec&&P.loop&&P.loop.on&&L.cur<P.loop.b-1e-6?P.loop:null,end=lp?lp.b:L.rec?1e9:Math.max(endBeat(),L.from+.01),nb=Math.min(end,Math.max(L.cur+1e-4,s2b(L.s0+hor-L.t0)));
    if(L.back)sched(G,L.cur,nb,T,{rec:L.rec,late:ctx.currentTime-.05,lim:lp?T(lp.b):0});
    if(P.click||(L.rec&&!L.back))for(let b=Math.ceil(L.cur-1e-6);b<nb-1e-6;b++)clickAt(G,T(b),b%bpb()===0);
    L.cur=nb;
    if(nb>=end-1e-6){if(lp){const at=T(lp.b);L.t0=at;L.s0=b2s(lp.a);L.cur=lp.a;L.marks.push({at,t0:at,s0:L.s0});if(L.marks.length>8)L.marks.shift();chase(G,lp.a,at,{lim:at+b2s(lp.b)-b2s(lp.a)})}
      else{clearInterval(L.tm);const w=T(end)-ctx.currentTime+1.2;L.endT=setTimeout(()=>{if(PL===L)stop(true)},Math.max(0,w*1000));return}}}}
/* 今の位置(拍)。カウント中はマイナスの拍数を count で返す */
function nowPos(){if(!PL)return {b:CUR};const t=ctx.currentTime-(ctx.outputLatency||0),m=PL.marks.filter(m=>m.at<=t).pop()||PL.marks[0];if(t<PL.marks[0].t0)return {b:PL.from,count:Math.max(1,Math.min(PL.count,PL.count-Math.ceil((PL.marks[0].t0-t)/PL.sp)+1))};return {b:s2b(m.s0+t-m.t0)}}
function halt(){const L=PL;if(!L)return;PL=null;clearInterval(L.tm);clearTimeout(L.endT);const g=G;g.end.gain.setTargetAtTime(0,ctx.currentTime,.015);setTimeout(()=>{try{g.end.disconnect()}catch(e){}g.src.forEach(s=>{try{s.stop()}catch(e){}})},150);G=newGraph(ctx,ctx.destination)}
function stop(atEnd){if(!PL)return;const b=PL.from;halt();CUR=atEnd?0:b;onPlay(false)}
function reseek(){if(PL&&!PL.rec){const b=nowPos();if(b.count==null)play(Math.min(b.b,endBeat()-.01)).then(()=>{})}} // 録音クリップを動かしたとき、鳴っている音を合わせ直す
let lastTry=0;function tryNote(t,p,v=100,d=.35){if(!SF||!ctx||PL)return;const n=performance.now();if(n-lastTry<40)return;lastTry=n;noteOut(G,{...t,bend:null},[p,0,1,v],ctx.currentTime+.005,d)}

/* --- 音声ファイルにする(ステレオ)。長い曲でも速く作れるよう、少しずつ予約しながら進める --- */
async function renderMix(a,b,only,prog=()=>{}){
  await ensureSf();const sr=44100,s0=b2s(a),dur=b2s(b)-s0,oc=new OfflineAudioContext(2,Math.ceil((dur+2.4)*sr),sr),live=ctx,lx=exclu;
  const use=f=>{const kc=ctx,kx=exclu;ctx=oc;exclu=ox;try{f()}finally{ox=exclu;ctx=kc;exclu=kx}};let ox={},g;
  use(()=>{g=newGraph(oc,oc.destination);chase(g,a,0,{only})});ox={};exclu=lx;
  const STEP=1.5,T=x=>Math.max(0,b2s(x)-s0);let cur=a;const fill=s=>use(()=>{const nb=Math.min(b,s2b(s0+s));if(nb>cur){sched(g,cur,nb,T,{only,lim:dur+1.5});cur=nb}});fill(STEP+.5);
  for(let t=STEP;t<dur;t+=STEP)oc.suspend(t).then(()=>{fill(t+STEP+.5);prog(t/dur);oc.resume()});
  g.end.gain.setValueAtTime(1,dur+1.2);g.end.gain.linearRampToValueAtTime(0,dur+2.3);
  const r=await oc.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1);let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
  const k=pk>1e-5?Math.min(4,.94/pk):1,I=x=>{const o=new Int16Array(x.length);for(let i=0;i<x.length;i++)o[i]=Math.round(x[i]*k*32767);return o};return {l:I(L),r:I(R),sr,pk}}
function wav2(l,r,sr){const n=l.length,b=new ArrayBuffer(44+n*4),d=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');d.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,sr,true);d.setUint32(28,sr*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,n*4,true);const o=new Int16Array(b,44);for(let i=0;i<n;i++){o[2*i]=l[i];o[2*i+1]=r[i]}return b}
async function mp3(l,r,sr,prog){const e=new lamejs.Mp3Encoder(2,sr,192),out=[],B=1152*40;for(let i=0;i<l.length;i+=B){const m=e.encodeBuffer(l.subarray(i,i+B),r.subarray(i,i+B));if(m.length)out.push(new Uint8Array(m));prog(i/l.length);await new Promise(q=>setTimeout(q))}const m=e.flush();if(m.length)out.push(new Uint8Array(m));return new Blob(out,{type:'audio/mpeg'})}

/* --- MIDI ファイルにする(フォーマット 1) --- */
function vlq(n){const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b}
function trackChunk(evs){evs.sort((a,b)=>a.t-b.t||a.o-b.o);let last=0;const d=[];for(const e of evs){for(const x of vlq(Math.max(0,e.t-last)))d.push(x);for(const x of e.b)d.push(x);last=Math.max(last,e.t)}d.push(0,0xFF,0x2F,0);const n=d.length;return [0x4D,0x54,0x72,0x6B,(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].concat(d)}
function toMidi(){const Q=480,T=b=>Math.round(b*Q),bp=bpb(),meta=(t,ty,s)=>{const d=[...new TextEncoder().encode(s)];return {t,o:0,b:[0xFF,ty,...vlq(d.length),...d]}},tempo=(t,k)=>{const u=Math.round(60e6/P.bpm*k);return {t,o:0,b:[0xFF,0x51,3,(u>>16)&255,(u>>8)&255,u&255]}},ki=MM.keyInfo(P.key);
  const t0=[meta(0,3,P.title||'M-Studio'),tempo(0,P.tm?P.tm[0]:1),{t:0,o:0,b:[0xFF,0x58,4,bp,2,24,8]},{t:0,o:0,b:[0xFF,0x59,2,(MM.FIFTHS[MM.NOTE_NAMES[ki.major]]||0)&255,ki.minor?1:0]}];
  if(P.tm)P.tm.forEach((k,i)=>{if(i&&i<P.bars&&k!==P.tm[i-1])t0.push(tempo(T(i*bp),k))});for(const s of P.sections)t0.push(meta(T((s.bar-1)*bp),6,s.name));
  P.chords.forEach((c,i)=>{const q=c.split(' ').filter(Boolean);q.forEach((x,k)=>t0.push(meta(T(i*bp+k*bp/q.length),1,x)))});
  const chs=[0,1,2,3,4,5,6,7,8,10,11,12,13,14,15];let k=0;const out=[t0];
  for(const t of P.tracks){if(t.kind==='audio'||!t.notes.length||!heard(t))continue;const c=t.kind==='drum'?9:chs[k++%15],e=[meta(0,3,t.name),{t:0,o:0,b:[0xC0|c,t.prog||0]},{t:0,o:0,b:[0xB0|c,7,Math.min(127,Math.round(t.vol*1.25))]},{t:0,o:0,b:[0xB0|c,10,Math.max(0,Math.min(127,64+Math.round((t.pan||0)*1.27)))]}];
    if(t.bend&&t.bend.length){e.push({t:0,o:0,b:[0xB0|c,101,0]},{t:0,o:0.1,b:[0xB0|c,100,0]},{t:0,o:0.2,b:[0xB0|c,6,12]});for(const [q,v] of t.bend){const w=Math.max(0,Math.min(16383,8192+Math.round(v/1200*8192)));e.push({t:T(q),o:1,b:[0xE0|c,w&127,w>>7]})}}
    let pg=t.prog||0;for(const [b,n] of evs(t)){if(b>=endBeat())continue;const g=n[4]??(t.prog||0);if(g!==pg){e.push({t:T(b),o:1,b:[0xC0|c,g]});pg=g}e.push({t:T(b),o:2,b:[0x90|c,n[0],n[3]]},{t:Math.max(T(b)+1,T(b+n[2])),o:0,b:[0x80|c,n[0],0]})}out.push(e)}
  const a=[0x4D,0x54,0x68,0x64,0,0,0,6,0,1,0,out.length,Q>>8,Q&255];return new Uint8Array(out.reduce((x,t)=>x.concat(trackChunk(t)),a))}
