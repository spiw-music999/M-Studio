/* ========= コードを選んで、音符を置く(下の画面の「コード」) ========= */
Object.assign(ED,{ch:'',cv:90,cl:'bar',cs:'block'});
const CLEN=[['bar','1小節'],['2','2拍'],['1','1拍'],['0.5','半拍']],CSTY=[['block','同時に'],['strum','じゃらん'],['arp','1音ずつ']];
/* ギターの押さえ方。低い弦から、-1 は弾かない。開放で押さえる形と、6 弦・5 弦がルートの形 */
const GTR={open:{C:[-1,3,2,0,1,0],G:[3,2,0,0,0,3],D:[-1,-1,0,2,3,2],Dm:[-1,-1,0,2,3,1],C7:[-1,3,2,3,1,0],G7:[3,2,0,0,0,1],D7:[-1,-1,0,2,1,2],B7:[-1,2,1,2,0,2],CM7:[-1,3,2,0,0,0],Dm7:[-1,-1,0,2,1,1],DM7:[-1,-1,0,2,2,2],GM7:[3,2,0,0,0,2],Cadd9:[-1,3,2,0,3,0]},
 e:{'':[0,2,2,1,0,0],m:[0,2,2,0,0,0],7:[0,2,0,1,0,0],m7:[0,2,0,0,0,0],M7:[0,2,1,1,0,0],sus4:[0,2,2,2,0,0],'7sus4':[0,2,0,2,0,0]},a:{'':[0,2,2,2,0],m:[0,2,2,1,0],7:[0,2,0,2,0],m7:[0,2,0,1,0],M7:[0,2,1,2,0],sus4:[0,2,2,3,0],sus2:[0,2,2,0,0],'7sus4':[0,2,0,3,0]}},STR=[40,45,50,55,59,64];
const isGtr=t=>t.prog>=24&&t.prog<=31,isBs=t=>t.prog>=32&&t.prog<=39;
function chVoice(t,sym,near){const c=MM.parseChord(sym);if(!c)return [];const low=(p,lo)=>lo+((p-lo)%12+12)%12;if(isBs(t))return [low(c.bass,28)];
  if(isGtr(t)&&c.bass===c.root){const m=/^([A-G][#b]?)(.*)$/.exec(sym),q=({maj7:'M7','△7':'M7',min:'m','-':'m',maj:'',sus:'sus4'})[m[2]]??m[2],o=GTR.open[m[1]+q],e=((c.root-4)%12+12)%12,a=((c.root-9)%12+12)%12;
    const f=o||(GTR.e[q]&&(e<=a||!GTR.a[q])?GTR.e[q].map(x=>x+e):GTR.a[q]?[-1,...GTR.a[q].map(x=>x+a)]:null);if(f)return f.map((x,i)=>x<0?null:STR[i]+x).filter(x=>x!=null)}
  // 鍵盤:押した高さにいちばん近い積み方
  const pcs=[...new Set(c.iv.map(i=>(c.root+i)%12))],av=v=>v.reduce((x,y)=>x+y,0)/v.length,to=near??(isGtr(t)?55:62);let best=null;
  for(let b=30;b<=96;b++){const wide=c.iv.some(i=>i>12);if(wide?b%12!==c.root:!pcs.includes(b%12))continue;const v=wide?c.iv.map(i=>b+i):[b,...pcs.filter(p=>p!==b%12).map(p=>low(p,b+1))].sort((x,y)=>x-y),d=Math.abs(av(v)-to);if(v[v.length-1]<=108&&(!best||d<best.d))best={v,d}}
  const v=best.v;if(c.bass!==c.root){const b=low(c.bass,v[0]-12);if(b<v[0])v.unshift(b)}return v}
const chLen=()=>ED.cl==='bar'?bpb():+ED.cl;
/* 和音を音符にする。s 拍から len 拍 */
function chNotes(v,s,len,vel){if(ED.cs==='arp'&&len>=1){const up=[...v,...v.slice(1,-1).reverse()],o=[];for(let k=0;k*.5<len-1e-6;k++)o.push([up[k%up.length],r4(s+k*.5),.48,vel]);return o}
  const st=ED.cs==='strum'?Math.min(.045,len*.5/v.length):0;return v.map((p,i)=>[p,r4(s+i*st),r4(Math.max(.05,len*.96-i*st)),vel])}
const swapIn=(t,a,b,l)=>t.notes=t.notes.filter(n=>n[1]<a-1e-6||n[1]>=b-1e-6).concat(l);
function chPlay(v){if(PL||!v.length)return;const t=cur();ensureSf().then(()=>{if(PL||!ctx||!SF)return;const st=ED.cs==='block'?0:ED.cs==='arp'?.16:.025;v.forEach((p,i)=>noteOut(G,{...t,bend:null},[p,0,1,ED.cv],ctx.currentTime+.01+i*st,.7))}).catch(()=>{})}
/* 押した所にコードを置く。そこにあった音符は入れ替える */
function chPut(b,near){const t=cur(),L=chLen(),s=r4(Math.floor(b/L+1e-6)*L),e=Math.min(endBeat(),s+L),v=chVoice(t,ED.ch,near);if(!v.length)return toast('先に、下の画面の上でコードを選んでください。');
  edit('コードを置く',()=>{const l=chNotes(v,s,e-s,ED.cv);t.notes=t.notes.map(n=>n[1]<s-1e-6&&n[1]+n[2]>s+.01?[n[0],n[1],r4(Math.max(.05,s-n[1]-.02)),...n.slice(3)]:n);swapIn(t,s,e,l);SEL=new Set(l)});
  const H=vE.sc.clientHeight-ET-VL,y=p=>(127-p)*15-vE.sc.scrollTop;if(y(v[v.length-1])<0||y(v[0])+15>H)vE.sc.scrollTop=(127-(v[0]+v[v.length-1])/2)*15-H/2+7;chPlay(v)}
/* コードの帯のとおりに、まとめて入れる。小節を選んでいればそこを入れ替え、選んでいなければ空いている小節だけ */
function chFill(){const t=cur(),bp=bpb(),r=RNG&&RNG.id===t.id?RNG:null,has=new Set(t.notes.map(n=>Math.floor(n[1]/bp+1e-6))),L=chLen();let n=0,cs=0,near=null;
  edit('コードの帯から入れる',()=>{const all=[];for(let i=r?r.a:0;i<(r?r.b:P.bars);i++){const q=(P.chords[i]||'').split(' ').filter(Boolean);if(!q.length)continue;cs++;if(!r&&has.has(i))continue;const sg=bp/q.length,l=[];q.forEach((c,k)=>{const v=chVoice(t,c,near);if(!v.length)return;if(!isGtr(t))near=v.reduce((x,y)=>x+y,0)/v.length*.6+62*.4;const d=Math.min(L,sg);for(let x=0;x<sg-1e-6;x+=d)l.push(...chNotes(v,r4(i*bp+k*sg+x),Math.min(d,sg-x),x?Math.max(1,ED.cv-8):ED.cv))});swapIn(t,i*bp,(i+1)*bp,l);all.push(...l);n++}if(n)SEL=new Set(all)});
  toast(n?n+' 小節に、コードの帯のとおりに入れました。':cs?'空いている小節がありません。入れ替えたいときは、上の段で小節を選んでから押してください。':'コードの帯が空です。「曲の構成」か、上のコードの帯でコードを決めてください。')}
function chTools(){const l=palette();if(!ED.ch)ED.ch=l[0];return '<span class="grp"><button data-t="pen">書く</button><button data-t="sel">選ぶ</button><button data-t="ch" aria-pressed="true">コード</button></span><span class="pal" id="ecP">'+l.map(c=>'<button data-c="'+esc(c)+'" aria-pressed="'+(c===ED.ch)+'">'+esc(c)+'</button>').join('')+'</span><label title="ここに書いても選べます">ほか<input type="text" id="ecT" value="'+(l.includes(ED.ch)?'':esc(ED.ch))+'" placeholder="例 Gsus4" maxlength="12" autocomplete="off" spellcheck="false" style="width:86px"></label><label>強さ<input type="range" id="ecV" min="10" max="127" value="'+ED.cv+'" style="width:100px"><span id="ecN" class="mut" style="min-width:22px">'+ED.cv+'</span></label><label>長さ<select id="ecL">'+CLEN.map(([v,n])=>opt(v,n,ED.cl)).join('')+'</select></label><label>弾き方<select id="ecS">'+CSTY.map(([v,n])=>opt(v,n,ED.cs)).join('')+'</select></label><button id="ecF" title="上のコードの帯に書いてあるコードを、この長さと弾き方で入れる">'+(RNG&&RNG.id===TR?'選んだ小節に、コードの帯から入れる':'空いた小節に、コードの帯から入れる')+'</button><span class="grp"><button data-e="zo" aria-label="縮小">−</button><button data-e="zi" aria-label="拡大">＋</button></span>'}
function chBind(S){S.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ED.tool=b.dataset.t;edUI();actUI()});S.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>edDo[b.dataset.e]());
  const pick=c=>{ED.ch=c;SEL.clear();ui();chPlay(chVoice(cur(),c))};$('ecP').onclick=e=>{const b=e.target.closest('[data-c]');if(b)pick(b.dataset.c)};
  $('ecT').onchange=e=>{const v=e.target.value.trim().replace(/♯/g,'#').replace(/♭/g,'b');if(!v)return;if(!MM.parseChord(v))return toast('「'+v+'」は読めないコードです。C、Am、G7、FM7、C/E のように書いてください。');pick(v)};
  $('ecV').oninput=e=>{ED.cv=+e.target.value;$('ecN').textContent=ED.cv;if(SEL.size)mapNotes('強さ',n=>{n[3]=ED.cv;return n},'chv')};$('ecL').onchange=e=>ED.cl=e.target.value;$('ecS').onchange=e=>ED.cs=e.target.value;$('ecF').onclick=chFill}

/* ========= 小節の追加・削除(全部のトラック) ========= */
/* 曲の先頭にあるカウントの小節数。4 小節ごとの線やドラムの型は、そのあとから数える */
const cntBars=()=>{const s=P.sections.find(s=>s.bar===1&&s.name==='カウント');return s?Math.min(s.bars,P.bars-1):0};
/* map = 新しい小節ごとの、元の小節(-1 は空)。音符とベンドを移す */
function remapNotes(o,t,map,oldBars,bp){const N=map.length,by=new Map(),bb=new Map(),g=(M,b,x)=>{const i=Math.floor(b/bp+1e-6);(M.get(i)||M.set(i,[]).get(i)).push(x)};for(const n of o.notes)g(by,n[1],n);for(const q of o.bend||[])g(bb,q[0],q);t.notes=[];t.bend=[];
  map.forEach((m,i)=>{if(m<0)return;const d=(i-m)*bp;let run=1;while(map[i+run]===m+run)run++;const lim=i+run<N&&m+run<oldBars?(i+run)*bp:N*bp;for(const n of by.get(m)||[]){const s=r4(n[1]+d);t.notes.push([n[0],s,r4(Math.max(.03,Math.min(n[2],lim-s))),...n.slice(3)])}for(const q of bb.get(m)||[])t.bend.push([r4(q[0]+d),q[1]])})}
function barsDo(k,a,b){const n=b-a,bp=bpb(),O=JSON.parse(snap()),B=O.bars;if(REC)return;if(k!=='del'&&B+n>400)return toast('曲は 400 小節までです。');if(k==='del'&&n>=B)return toast('全部の小節は消せません。');
  const all=[...Array(B).keys()],at=k==='after'?b:a,map=k==='del'?all.filter(i=>i<a||i>=b):[...all.slice(0,at),...Array(n).fill(-1),...all.slice(at)],T0=[...all,B].map(i=>b2s(i*bp));
  const lab=all.map(i=>O.sections.findIndex(s=>i>=s.bar-1&&i<s.bar-1+s.bars)),c=O.sections.findIndex(s=>s.bar===1&&s.name==='カウント');let ref=k==='before'?lab[a]:lab[b-1]??-1;if(ref===c&&c>=0)ref=k==='before'?-1:lab[b]??-1; // カウントは伸ばさない
  const runs=[];map.forEach((m,i)=>{const r=runs[runs.length-1];if(m<0)return;if(r&&r.m1===m&&r.i0+m-r.m0===i)r.m1++;else runs.push({m0:m,m1:m+1,i0:i})});
  edit(k==='del'?'小節を削除':'小節を追加',()=>{P.bars=map.length;P.chords=map.map(m=>m<0?'':O.chords[m]||'');if(O.tm&&O.tm.length){let l=O.tm[Math.min(at,O.tm.length-1)];P.tm=map.map(m=>m<0?l:O.tm[Math.min(m,O.tm.length-1)])}
    const nl=map.map(m=>m<0?ref:lab[m]),S=[];nl.forEach((x,i)=>{if(x<0)return;if(i&&nl[i-1]===x)S[S.length-1].bars++;else S.push({...O.sections[x],bar:i+1,bars:1})});P.sections=S;
    if(O.loop){const la=map.indexOf(Math.round(O.loop.a/bp)),lb=map.indexOf(Math.round(O.loop.b/bp)-1);P.loop=la>=0&&lb>=la?{...O.loop,a:la*bp,b:(lb+1)*bp}:null}
    P.tracks.forEach((t,j)=>{const o=O.tracks[j];if(t.notes)return remapNotes(o,t,map,B,bp);
      // 録音は、足した所で分かれて後ろだけ動く。消した所は切り取る
      t.clips=o.clips.flatMap(c=>{const m=c.at/bp,s=c.at>=B*bp?T0[B]:T0[Math.floor(m+1e-6)]+(c.at-Math.floor(m+1e-6)*bp)*(T0[Math.min(B,Math.floor(m+1e-6)+1)]-T0[Math.floor(m+1e-6)])/bp,e=s+c.dur,q=[];for(const r of runs){const x=T0[r.m0],y=r.m1===B?1e9:T0[r.m1],p=Math.max(s,x),z=Math.min(e,y);if(z-p<.05)continue;const cut=p>s+1e-6;q.push({...c,id:q.length?uid():c.id,at:r4((cut?r.m0*bp:c.at)+(r.i0-r.m0)*bp),off:c.off+p-s,dur:z-p,fi:cut?.01:Math.min(c.fi,z-p),fo:z<e-1e-6?.01:Math.min(c.fo,z-p)})}return q})});
    SEL.clear();const w=RNG;RNG=w&&k!=='del'?{id:w.id,a:at,b:at+n}:null;CUR=clamp(at*bp,0,endBeat()-1e-3)});
  if(PL)reseek();toast(k==='del'?(n>1?(a+1)+'〜'+b+' 小節目':(a+1)+' 小節目')+'を、全部のトラックから削除しました。':(at+1)+' 小節目に、空の小節を '+n+' つ入れました。')}
$('bBars').onclick=e=>{if(REC)return;const w=RNG&&T(RNG.id)?RNG:null,a=w?w.a:Math.min(P.bars-1,Math.floor(CUR/bpb()+1e-6)),b=w?w.b:a+1,n=b-a,m=$('menu'),r=e.currentTarget.getBoundingClientRect(),nm=n>1?(a+1)+'〜'+b:a+1;
  m.innerHTML='<span class="mt">'+nm+' 小節目(全部のトラック)</span><button data-m="before">前に '+n+' 小節追加</button><button data-m="after">後ろに '+n+' 小節追加</button><button data-m="del"'+(n<P.bars?'':' disabled')+'>'+nm+' 小節目を削除</button>';m.hidden=false;m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=r.bottom+4+'px';m.querySelector('button').focus();
  m.onclick=e=>{const k=e.target.dataset.m;if(!k)return;m.hidden=true;barsDo(k,a,b)}};
