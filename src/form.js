/* ========= 曲の構成:パート(イントロ・Aメロ・サビ…)と、コード進行をまとめて決める ========= */
/* コード進行は C のキーで書いておき、曲のキーに合わせて移す。| で小節を区切る */
const PROG=[['王道(F G Em Am)','F|G|Em|Am'],['明るい定番(C G Am F)','C|G|Am|F'],['小室(Am F G C)','Am|F|G|C'],['カノン(8小節)','C|G|Am|Em|F|C|F|G'],['50年代(C Am F G)','C|Am|F|G'],['おしゃれ(FM7 E7 Am7 C7)','FM7|E7|Am7|C7'],['ジャズ風(Dm7 G7 CM7 Am7)','Dm7|G7|CM7|Am7'],['切ない(Am G F E7)','Am|G|F|E7'],['ブルース(12小節)','C7|F7|C7|C7|F7|F7|C7|C7|G7|F7|C7|G7']];
const FORMS=[['1番だけ(32小節)','イントロ4 Aメロ8 Bメロ8 サビ8 アウトロ4'],['短い曲(24小節)','イントロ4 Aメロ8 サビ8 アウトロ4'],['フルの曲(76小節)','イントロ4 Aメロ8 Bメロ8 サビ8 間奏4 Aメロ8 Bメロ8 サビ8 ソロ8 大サビ8 アウトロ4']];
const toKey=s=>{const k=MM.keyInfo(P.key).major;return k?MM.trSym(s,k):s};
/* そのキーでよく使うコード(押すだけで入るように) */
function palette(){const m=MM.keyInfo(P.key).minor;return (m?['Am','Bdim','C','Dm','Em','E7','F','G','Am7','Dm7','FM7','CM7']:['C','Dm','Em','F','G','Am','G7','CM7','FM7','Dm7','Am7','E7']).map(toKey)}
const palHTML=()=>'<span class="mut">キー '+P.key+' でよく使うコード</span>'+palette().map(c=>'<button type="button" data-ch="'+esc(c)+'">'+esc(c)+'</button>').join('');
/* 「C | G | Am F」→ 小節ごと。| がないときは、空白で小節を区切る */
function readProg(s){s=String(s).replace(/♯/g,'#').replace(/♭/g,'b').replace(/　/g,' ').replace(/[｜\n]/g,'|').trim().replace(/^\|+|\|+$/g,'').trim();if(!s)return {l:[]};
  const l=(s.includes('|')?s.split('|'):s.split(/\s+/)).map(b=>b.trim().split(/\s+/).filter(c=>c&&c!=='-').join(' '));
  for(const b of l){const q=b.split(' ').filter(Boolean),x=q.find(c=>!MM.parseChord(c));if(x)return {l,err:'「'+x+'」は読めないコードです。C、Am、G7、FM7、C/E のように書いてください。'};if(q.length>4)return {l,err:'コードは 1 小節に 4 つまでです。小節は | で区切ってください。'}}return {l}}
/* くり返しは、いちばん短い形で見せる */
function showProg(l){if(!l.some(Boolean))return '';let p=1;while(p<l.length&&!l.every((c,i)=>c===l[i%p]))p++;return l.slice(0,p).map(c=>c||'-').join(' | ')}
let FR=[],fAct=0,fNew=false; // 並んでいるパート {name, bars, txt, src:{a,n}|null, base}
function readForm(){const o=[],put=(name,a,n)=>{const l=P.chords.slice(a,a+n),t=showProg(l);o.push({name,bars:n,txt:t,src:{a,n},base:t})};let b=0;for(const s of [...P.sections].sort((x,y)=>x.bar-y.bar)){const a=Math.max(b,s.bar-1),e=Math.min(P.bars,s.bar-1+s.bars);if(a>b)put('',b,a-b);if(e>a){put(s.name,a,e-a);b=e}}if(b<P.bars)put('',b,P.bars-b);return o}
const songEmpty=()=>!P.sections.length&&!P.chords.some(Boolean)&&!P.tracks.some(t=>(t.notes||t.clips).length);
const formRows=s=>s.split(' ').map(x=>{const m=/^(.+?)(\d+)$/.exec(x);return {name:m[1],bars:+m[2],txt:'',src:null,base:''}});
/* 曲の先頭のカウント:ドラムのハイハットを 1 拍ずつ鳴らす、コードなしの 1 小節。コードを入れられないよう、パートの並びには出さず、チェックだけで扱う */
const CNT='カウント';let fCnt=false,fOld=null; // fOld = 今の曲にあるカウント {n, ch}
function takeCnt(){fOld=null;const r=FR[0];if(r&&r.name===CNT){FR.shift();fOld={n:r.bars,ch:!!r.txt}}if(!FR.length)FR.push({name:'',bars:8,txt:'',src:null,base:''})}
function openForm(){if(REC||busy)return;fNew=songEmpty();FR=fNew?formRows(FORMS[0][1]):readForm();takeCnt();fCnt=fNew||!!fOld;fAct=0;$('fmCtN').textContent=fOld&&(fOld.n>1||fOld.ch)?'「決める」を押すと、カウントをコードなしの 1 小節に直します':'';$('fmT').hidden=!fNew;$('fmTL').innerHTML=FORMS.map((f,i)=>'<button type="button" data-f="'+i+'">'+f[0]+'</button>').join('');
  $('fmK').innerHTML=MM.NOTE_NAMES.map(n=>opt(n,n+' メジャー',P.key)).join('')+MM.NOTE_NAMES.map(n=>opt(n+'m',n+' マイナー',P.key)).join('');
  $('fmNames').innerHTML=Object.keys(SECC).filter(n=>n!==CNT).map(n=>'<option value="'+n+'">').join('');$('fmDS').innerHTML=Object.entries(MM.STYLES).filter(([k,s])=>(s.steps===12)===(P.ts===3)).map(([k,s])=>opt(k,s.n,'8beat')).join('');
  $('fmC').checked=fNew||P.tracks.some(t=>t.role==='keys'&&t.notes.length);let dp=true;try{dp=localStorage.getItem('mst.fmD')!=='0'}catch(e){}const c0=P.sections.find(q=>q.name===CNT&&q.bar===1);$('fmD').checked=dp&&(fNew||!P.tracks.some(t=>t.kind==='drum'&&t.notes.some(n=>n[1]>=(c0?c0.bars:0)*bpb()-1e-6)));$('fmDL').hidden=!P.tracks.some(t=>t.kind==='drum');$('fmNo').textContent=fNew?'あとで決める':'やめる';$('fmN').hidden=fNew;$('fmKT').textContent=fNew?'歌いやすい高さがわからなければ、このままで大丈夫です':'コードのボタンと「よくある進行」に使います。入っている音符の高さは変わりません';$('fmE').textContent='';fPal();fDraw();$('formDlg').showModal();$('formDlg').scrollTop=0}
const fPal=()=>$('fmP').innerHTML=palHTML()+'<button type="button" data-ch="" title="最後のコードを消す">← 消す</button>';
function fDraw(){const L=$('fmL');L.innerHTML=FR.map((r,i)=>'<div class="fr'+(i===fAct?' on':'')+'" data-i="'+i+'" style="--c:'+(r.name?secCol(r.name):'#46566b')+'"><span class="no"></span><input type="text" list="fmNames" data-k="name" maxlength="20" value="'+esc(r.name)+'" placeholder="パート名" aria-label="パート名"><label><input type="number" data-k="bars" min="1" max="400" value="'+r.bars+'" aria-label="小節数">小節</label><input type="text" data-k="txt" value="'+esc(r.txt)+'" placeholder="コード  例:C | G | Am | F" aria-label="コード進行" autocomplete="off" spellcheck="false"><select data-k="prog" aria-label="よくある進行"><option value="">よくある進行…</option>'+PROG.map((p,k)=>'<option value="'+k+'">'+p[0]+'</option>').join('')+'</select><span class="bt"><button type="button" data-b="up" title="上へ" aria-label="上へ"'+(i?'':' disabled')+'>↑</button><button type="button" data-b="dn" title="下へ" aria-label="下へ"'+(i<FR.length-1?'':' disabled')+'>↓</button><button type="button" data-b="dup" title="同じパートを下に足す">複製</button><button type="button" data-b="del" title="このパートを消す" aria-label="消す"'+(FR.length>1?'':' disabled')+'>×</button></span></div>').join('');fInfo()}
function fInfo(){$('fmCt').checked=fCnt;let b=fCnt?2:1;$('fmL').querySelectorAll('.fr').forEach((d,i)=>{const r=FR[i];d.classList.toggle('on',i===fAct);d.style.setProperty('--c',r.name?secCol(r.name):'#46566b');d.querySelector('.no').textContent=b+'〜';b+=r.bars});const n=b-1;$('fmS').textContent='全部で '+n+' 小節(約 '+mmss(n*P.ts*60/P.bpm)+')';$('fmS').style.color=n>400?'var(--red)':''}
function fAdd(c){const r=FR[fAct];if(!r)return;const q=readProg(r.txt).l;c?q.push(c):q.pop();r.txt=q.map(x=>x||'-').join(' | ');r.bars=Math.max(r.bars,Math.min(400,q.length));const d=$('fmL').children[fAct];d.querySelector('[data-k=txt]').value=r.txt;d.querySelector('[data-k=bars]').value=r.bars;$('fmE').textContent='';fInfo()}
{const L=$('fmL'),idx=e=>{const d=e.target.closest('.fr');return d?+d.dataset.i:-1};
 L.addEventListener('focusin',e=>{const i=idx(e);if(i>=0&&i!==fAct){fAct=i;fInfo()}});
 L.addEventListener('input',e=>{const r=FR[idx(e)],k=e.target.dataset.k;if(!r||!k)return;if(k==='name')r.name=e.target.value.trim();if(k==='bars'){const v=Math.round(+e.target.value);if(v>=1)r.bars=Math.min(400,v)}if(k==='txt')r.txt=e.target.value;$('fmE').textContent='';fInfo()});
 L.addEventListener('change',e=>{const i=idx(e),r=FR[i],k=e.target.dataset.k;if(!r)return;if(k==='bars')e.target.value=r.bars;if(k==='txt'){const q=readProg(r.txt);if(q.err)$('fmE').textContent=(r.name||'名前のないパート')+':'+q.err;else if(q.l.length>r.bars){r.bars=Math.min(400,q.l.length);fDraw()}}
  if(k==='prog'&&e.target.value!==''){const p=PROG[+e.target.value][1].split('|').map(toKey);r.txt=p.join(' | ');r.bars=Math.max(r.bars,p.length);fAct=i;fDraw();$('fmL').children[i].querySelector('[data-k=txt]').focus()}});
 L.addEventListener('click',e=>{const b=e.target.closest('[data-b]'),i=idx(e);if(!b)return;const k=b.dataset.b,r=FR[i];if(k==='up'||k==='dn'){const j=i+(k==='up'?-1:1);[FR[i],FR[j]]=[FR[j],r];fAct=j}else if(k==='dup'){FR.splice(i+1,0,{...r});fAct=i+1}else{FR.splice(i,1);fAct=Math.min(i,FR.length-1)}fDraw()});
 $('fmP').onclick=e=>{const b=e.target.closest('[data-ch]');if(b)fAdd(b.dataset.ch)};
 $('fmA').onclick=()=>{FR.push({name:'',bars:8,txt:'',src:null,base:''});fAct=FR.length-1;fDraw();$('fmL').children[fAct].querySelector('input').focus()};
 $('fmTL').onclick=e=>{const b=e.target.closest('[data-f]');if(b){FR=formRows(FORMS[+b.dataset.f][1]);fAct=0;fDraw()}};
 $('fmCt').onchange=e=>{fCnt=e.target.checked;fInfo()};
 $('fmK').onchange=e=>{const a=MM.keyInfo(P.key).major,k=e.target.value,d=(MM.keyInfo(k).major-a+12)%12;fKey=fKey??P.key;P.key=k;fPal();if(fNew&&d)for(const r of FR){const q=readProg(r.txt);if(!q.err)r.txt=q.l.map(c=>c?MM.trSym(c,d):'-').join(' | ')}fDraw()};
 $('fmNo').onclick=()=>$('formDlg').close();$('fmOk').onclick=applyForm;
 $('formDlg').addEventListener('close',()=>{if(fKey!=null){P.key=fKey;fKey=null}});
 $('formDlg').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.isComposing){e.preventDefault();e.target.blur();e.target.focus()}})}
let fKey=null; // キーは「決める」まで本決まりにしない
$('bForm').onclick=openForm;$('fmD').onchange=e=>{try{localStorage.setItem('mst.fmD',e.target.checked?'1':'0')}catch(x){}};
/* 決めた並びを曲にする。前からあるパートは、音符も録音も一緒に動かす */
function applyForm(){const L=[];for(const r of FR){const q=readProg(r.txt);if(q.err)return $('fmE').textContent=(r.name||'名前のないパート')+':'+q.err;const n=Math.max(r.bars,q.l.length);L.push({...r,bars:n,ch:r.src&&r.txt===r.base?null:q.l})}
  if(fCnt)L.unshift({name:CNT,cnt:true,bars:1,txt:'',src:fOld?{a:0,n:1}:null,base:'',ch:fOld&&!fOld.ch?null:[]});
  const N=L.reduce((a,r)=>a+r.bars,0);if(N>400)return $('fmE').textContent='曲は 400 小節までです(今は '+N+' 小節)。';
  const key=P.key,mk1=$('fmC').checked,dr=!$('fmDL').hidden&&$('fmD').checked&&$('fmDS').value;if(fKey!=null){P.key=fKey;fKey=null}
  const bp=bpb(),O=JSON.parse(snap()),keep=new Set(L.flatMap(r=>r.src?Array.from({length:Math.min(r.bars,r.src.n)},(_,i)=>r.src.a+i):[])),same=L.every((r,i)=>r.src&&r.src.a===L.slice(0,i).reduce((a,q)=>a+q.bars,0)&&r.src.n===r.bars)&&N===P.bars;
  // 始まりの小節がなくなる録音は、残る小節から先だけを残す
  for(const t of O.tracks)if(t.clips)t.clips=t.clips.flatMap(c=>{let m=Math.floor(c.at/bp+1e-6);if(m>=O.bars||keep.has(m))return [c];while(m<O.bars&&!keep.has(m))m++;const d=b2s(m*bp)-b2s(c.at);return m<O.bars&&d<c.dur-.05?[{...c,at:m*bp,off:c.off+d,dur:c.dur-d,fi:.01}]:[]});
  edit('曲の構成',()=>{P.key=key;let at=0;const map=[];for(const r of L){for(let i=0;i<r.bars;i++)map.push(r.src&&i<r.src.n?r.src.a+i:-1);r.at=at;at+=r.bars}
    if(!same){const sec=O.tracks.map(t=>t.clips&&t.clips.map(c=>c.at));P.bars=N;P.loop=null;P.chords=map.map(m=>m<0?'':O.chords[m]);if(O.tm){let l=1;P.tm=map.map(m=>m<0?l:l=O.tm[Math.min(m,O.tm.length-1)])}
      P.tracks.forEach((t,k)=>{const o=O.tracks[k];
        if(t.notes){const by=new Map(),bb=new Map(),g=(M,b,x)=>{const i=Math.floor(b/bp+1e-6);(M.get(i)||M.set(i,[]).get(i)).push(x)};for(const n of o.notes)g(by,n[1],n);for(const q of o.bend||[])g(bb,q[0],q);t.notes=[];t.bend=[];
          map.forEach((m,i)=>{if(m<0)return;const d=(i-m)*bp;let run=1;while(map[i+run]===m+run)run++;const lim=i+run<N&&m+run<O.bars?(i+run)*bp:N*bp;for(const n of by.get(m)||[]){const s=r4(n[1]+d);t.notes.push([n[0],s,r4(Math.max(.03,Math.min(n[2],lim-s))),...n.slice(3)])}for(const q of bb.get(m)||[])t.bend.push([r4(q[0]+d),q[1]])})}
        else{t.clips=[];for(const c of o.clips){const m=Math.min(O.bars-1,Math.floor(c.at/bp+1e-6));let f=true;map.forEach((x,i)=>{if(x===m){t.clips.push({...c,id:f?c.id:uid(),at:r4(c.at+(i-m)*bp)});f=false}})}}})}
    P.sections=L.filter(r=>r.name).map(r=>({name:r.name.slice(0,20),bar:r.at+1,bars:r.bars}));
    // コードと、コード・ベースの音
    const want=P.chords.slice();for(const r of L){const q=r.ch||readProg(r.txt).l;for(let i=r.ch?0:r.src.n;i<r.bars;i++)want[r.at+i]=q.length?q[i%q.length]:''}
    const re=mk1;if(mk1&&want.some(Boolean)){const need=[['keys','コード',0,60,'whole'],['bass','ベース',33,70,'quarter']];for(const [role,name,prog,vol,rhy] of need){if(P.tracks.some(t=>t.role===role&&t.notes.length))continue;let t=P.tracks.find(t=>t.role===role)||(role==='keys'?P.tracks.find(t=>t.kind==='midi'&&!t.role&&!t.notes.length):null);
        if(!t){t=mk('midi',{name,prog,vol});let i=P.tracks.findIndex(q=>q.kind!=='midi');P.tracks.splice(i<0?P.tracks.length:i,0,t)}t.role=role;t.rhy=t.rhy||rhy;let pv=null;t.notes=want.flatMap((c,i)=>{const q=MM.chordNotes(c,bp,t.rhy,t.rhy,pv);pv=q.prev||pv;return q[role].map(n=>[n[0],r4(n[1]+i*bp),n[2],n[3]])});t._n=1}}
    const fresh=P.tracks.filter(t=>t._n);for(const t of fresh)t.role0=t.role,delete t.role;want.forEach((c,i)=>putChord(i,c,re||(!i&&L[0].cnt)));for(const t of fresh){t.role=t.role0;delete t.role0;delete t._n}
    for(const r of L)if(r.cnt&&!r.src){let t=P.tracks.find(t=>t.kind==='drum');if(!t){t=mk('drum',{name:'ドラム'});const i=P.tracks.findIndex(q=>q.kind==='audio');P.tracks.splice(i<0?P.tracks.length:i,0,t)}for(let b=r.at*bp;b<(r.at+r.bars)*bp;b++)t.notes=t.notes.concat([[MM.DRUMS.hh.m,b,.25,(b-r.at*bp)%bp?96:120]])}
    if(dr){const t=P.tracks.find(t=>t.kind==='drum'&&t.id===TR)||P.tracks.find(t=>t.kind==='drum'),has=new Set(t.notes.map(n=>Math.floor(n[1]/bp+1e-6))),was=O.tracks.some(q=>q.id===t.id&&q.notes.length);let k=0;L.forEach((r,j)=>{for(let i=0;i<r.bars;i++){const b=r.at+i;if(has.has(b)||r.cnt)continue;t.notes=t.notes.concat(MM.drumNotes({style:dr,int:/サビ/.test(r.name)?'loud':'normal',fill:0},P.ts,b,b+1,N,r.at));if(i===r.bars-1&&j<L.length-1)putFill(t,b,'t1');k++}});if(k){t.style=dr;if(!was)t.swing=MM.STYLES[dr].swing}}
    SEL.clear();RNG=null});
  $('formDlg').close();CUR=clamp(CUR,0,endBeat()-1e-3);if(PL)reseek();toast(fNew?'曲の構成ができました。コードの帯をクリックすると、1 小節ずつ変えられます。':'曲の構成を変えました。「戻す」で元に戻せます。')}

/* ========= ドラムのフィル(おかず) =========
 1 文字 = 16 分音符。x 強い、o 弱い、数字 1〜9 はだんだん強く。小節の終わりに合わせて置き、そこにあった音は入れ替える */
const FILLS={t1:['1拍:タム回し',{snare:'x...',tom1:'.x..',tom2:'..x.',tom3:'...x',kick:'x...'}],s1:['1拍:スネア連打',{snare:'5679',kick:'x...'}],
 t2:['2拍:タム回し',{snare:'xx......',tom1:'..xx....',tom2:'....xx..',tom3:'......xx',kick:'x...x...'}],s2:['2拍:スネアでだんだん強く',{snare:'23456789',kick:'x...x...'}],g2:['2拍:タムを散らす',{snare:'x..x..x.',tom2:'.o..o...',tom3:'..x..x.x',kick:'x...x...'}],
 t4:['1小節:タム回し',{snare:'xoxo............',tom1:'....xoxo........',tom2:'........xoxo....',tom3:'............xxxx',kick:'x...x...x...x...'}],s4:['1小節:スネアで盛り上げ',{snare:'2.2.3.3.44556789',kick:'x...x...x...x...'}],
 br:['最後の1拍を休む(キメ)',{}]};
function putFill(t,bar,k){const bp=bpb(),F=FILLS[k],p={...F[1]},n=Math.min(bp*4,k==='br'?4:p.kick.length),e=(bar+1)*bp,s=e-n/4,at=x=>x[1]>=s-1e-6&&x[1]<e-1e-6,o=[];
  for(const d in p){const q=p[d].slice(-n);for(let i=0;i<n;i++){const c=q[i];if(c!=='.')o.push([MM.DRUMS[d].m,r4(s+i/4),.25,c==='x'?112:c==='o'?74:40+c*8])}}
  t.notes=t.notes.filter(x=>!at(x)).concat(o);
  const cr=MM.DRUMS.crash.m;if(bar+1<P.bars&&t.notes.some(x=>x[1]>=e-1e-6&&x[1]<e+bp-1e-6)&&!t.notes.some(x=>x[0]===cr&&Math.abs(x[1]-e)<.06))t.notes=t.notes.concat([[cr,e,.25,108]])}
/* 入れる小節:選んだ小節の最後。選んでいなければ、白い線のある小節 */
const fillBar=()=>RNG&&RNG.id===TR?RNG.b-1:Math.min(P.bars-1,Math.floor(CUR/bpb()+1e-6));
function fillMenu(b){const t=cur();if(!t||t.kind!=='drum'||REC)return;const n=fillBar(),m=$('menu'),r=b.getBoundingClientRect();m.innerHTML='<span class="mt">'+(n+1)+' 小節目の終わりに入れる</span>'+Object.entries(FILLS).map(([k,f])=>'<button data-m="'+k+'">'+f[0]+'</button>').join('');m.hidden=false;m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=(r.bottom+4+m.offsetHeight>innerHeight-8?Math.max(8,r.top-m.offsetHeight-4):r.bottom+4)+'px';m.querySelector('button').focus();
  m.onclick=e=>{const k=e.target.dataset.m;if(!k)return;m.hidden=true;const t=cur();if(REC||!t||t.kind!=='drum')return;edit('フィル',()=>{putFill(t,n,k);SEL.clear()});const x=n*bpb()*EP();if(x<vE.sc.scrollLeft||x+bpb()*EP()>vE.sc.scrollLeft+vE.sc.clientWidth-KW())vE.sc.scrollLeft=Math.max(0,x-40);toast((n+1)+' 小節目に「'+FILLS[k][0]+'」を入れました。')}}
$('bFill').onclick=e=>fillMenu(e.currentTarget);
