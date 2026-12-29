/* M-Maker(PC 版)の src から取り出した部品。M-Maker を直したら、ここも合わせる */
const GMN='ピアノ,明るいピアノ,エレクトリック・グランド,ホンキートンク,エレピ 1,エレピ 2,ハープシコード,クラビ,チェレスタ,グロッケン,オルゴール,ビブラフォン,マリンバ,シロフォン,チューブラーベル,ダルシマー,ドローバー・オルガン,パーカッシブ・オルガン,ロック・オルガン,教会オルガン,リード・オルガン,アコーディオン,ハーモニカ,バンドネオン,ナイロン弦ギター,スチール弦ギター,ジャズギター,クリーンギター,ミュートギター,オーバードライブ,ディストーション,ギター・ハーモニクス,アコースティックベース,指弾きベース,ピック弾きベース,フレットレスベース,スラップベース 1,スラップベース 2,シンセベース 1,シンセベース 2,バイオリン,ビオラ,チェロ,コントラバス,トレモロ弦,ピチカート,ハープ,ティンパニ,ストリングス 1,ストリングス 2,シンセ弦 1,シンセ弦 2,コーラス「アー」,コーラス「ウー」,シンセボイス,オーケストラヒット,トランペット,トロンボーン,チューバ,ミュートトランペット,ホルン,ブラス,シンセブラス 1,シンセブラス 2,ソプラノサックス,アルトサックス,テナーサックス,バリトンサックス,オーボエ,イングリッシュホルン,ファゴット,クラリネット,ピッコロ,フルート,リコーダー,パンフルート,ボトル,尺八,口笛,オカリナ,リード(矩形波),リード(ノコギリ波),リード(カリオペ),リード(チフ),リード(チャラン),リード(声),リード(5 度),ベース+リード,パッド(ニューエイジ),パッド(ウォーム),パッド(ポリシンセ),パッド(クワイア),パッド(ボウ),パッド(メタリック),パッド(ハロー),パッド(スイープ),雨,サウンドトラック,クリスタル,アトモスフィア,ブライトネス,ゴブリン,エコー,SF,シタール,バンジョー,三味線,琴,カリンバ,バグパイプ,フィドル,シャナイ,ティンクルベル,アゴゴ,スチールドラム,ウッドブロック,太鼓,メロディックタム,シンセドラム,逆シンバル,ギターのフレット音,ブレス音,波,鳥,電話,ヘリコプター,拍手,銃声'.split(',');
const MM=(()=>{
const DEF={v:1,title:'',kit:'gm',countIn:true,bpm:100,key:'C',ts:4,drums:{on:true,style:'8beat',int:'normal',fill:4,swing:0,custom:null},keys:{on:true,snd:'pad',rhy:'whole'},bass:{on:true,rhy:'quarter'},chords:['C','G','Am','F','C','G','Am','F'],sections:[],mel:{on:true,snd:'lead',notes:[],recOn:true,recBeat:0},vol:{drums:80,keys:60,bass:70,mel:70,rec:80,midi:80}};
const clone=o=>JSON.parse(JSON.stringify(o)),r4=v=>+v.toFixed(4);
const MSND={lead:'リード',flute:'フルート風',piano:'ピアノ',epiano:'エレピ',organ:'オルガン'};
let S=clone(DEF);
const DRUMS={kick:{n:'キック',m:36},snare:{n:'スネア',m:38},rim:{n:'リム',m:37},clap:{n:'クラップ',m:39},hh:{n:'HH',m:42},ohh:{n:'オープンHH',m:46},ride:{n:'ライド',m:51},crash:{n:'クラッシュ',m:49},tom1:{n:'タム1',m:48},tom2:{n:'タム2',m:45},tom3:{n:'フロア',m:41}};
const ROWS_ORDER=['crash','ride','ohh','hh','clap','rim','snare','tom1','tom2','tom3','kick'];
/* 型:16 ステップ(ワルツは 12)。x=強 o=弱 .=休み */
const STYLES={
 '8beat':{n:'8 ビート',swing:0,p:{kick:'x.......x.x.....',snare:'....x.......x...',hh:'x.x.x.x.x.x.x.x.'}},
 '16beat':{n:'16 ビート',swing:0,p:{kick:'x.....x...x.....',snare:'....x.......x..o.',hh:'xoxoxoxoxoxoxoxo'}},
 'shuffle':{n:'シャッフル',swing:100,p:{kick:'x.......x.x.....',snare:'....x.......x...',hh:'x.o.x.o.x.o.x.o.'}},
 'halfshuffle':{n:'ハーフタイム・シャッフル',swing:100,p:{kick:'x.....x...x.....',snare:'..o.o.o.x.o...o.',hh:'x.o.x.o.x.o.x.o.'}},
 'four':{n:'4 つ打ち',swing:0,p:{kick:'x...x...x...x...',clap:'....x.......x...',hh:'x.x.x.x.x.x.x.x.',ohh:'..x...x...x...x.'}},
 '2beat':{n:'2 ビート',swing:0,p:{kick:'x.......x.......',snare:'....x.......x...',hh:'x.x.x.x.x.x.x.x.'}},
 'ballad':{n:'バラード',swing:0,p:{kick:'x.........x.....',rim:'....x.......x...',hh:'x.o.x.o.x.o.x.o.'}},
 'bossa':{n:'ボサノバ',swing:0,p:{kick:'x..xx..xx..xx..x',rim:'x..x..x...x..x..',hh:'xoxoxoxoxoxoxoxo'}},
 'waltz':{n:'ワルツ(3/4)',swing:0,steps:12,p:{kick:'x...........',snare:'....o...o...',hh:'x.o.x.o.x.o.'}}
};
const INTS={quiet:'静か',normal:'普通',loud:'盛り上げ'};
const SOUNDS={pad:'パッド',organ:'オルガン',epiano:'エレピ',piano:'ピアノ',strings:'ストリングス'};
const RHY={whole:'白玉',half:'2分',quarter:'4分','8th':'8分'};
const GM={pad:89,organ:16,epiano:4,piano:0,strings:48};
const MAXBARS=400;
const NOTE_NAMES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const QUAL=[ // 長いものから照合
 ['maj9',[0,4,7,11,14]],['maj7',[0,4,7,11]],['M7',[0,4,7,11]],['△7',[0,4,7,11]],['m7b5',[0,3,6,10]],['mM7',[0,3,7,11]],['madd9',[0,3,7,14]],['m9',[0,3,7,10,14]],['m7',[0,3,7,10]],['m6',[0,3,7,9]],
 ['dim7',[0,3,6,9]],['dim',[0,3,6]],['aug',[0,4,8]],['+',[0,4,8]],['sus2',[0,2,7]],['sus4',[0,5,7]],['sus',[0,5,7]],['7sus4',[0,5,7,10]],['add9',[0,4,7,14]],['add2',[0,2,4,7]],
 ['69',[0,4,7,9,14]],['9',[0,4,7,10,14]],['6',[0,4,7,9]],['7',[0,4,7,10]],['min',[0,3,7]],['m',[0,3,7]],['-',[0,3,7]],['maj',[0,4,7]],['',[0,4,7]]
];
/* ========= コード ========= */
function parseChord(sym){
  sym=String(sym).trim().replace(/♯/g,'#').replace(/♭/g,'b');
  const m=/^([A-Ga-g])([#b]?)(.*?)(?:\/([A-Ga-g])([#b]?))?$/.exec(sym);if(!m)return null;
  const root=(PC[m[1].toUpperCase()]+(m[2]=='#'?1:m[2]=='b'?-1:0)+12)%12;
  let q=m[3]||'';const hit=QUAL.find(([k])=>k===q);if(!hit)return null;
  const bass=m[4]?(PC[m[4].toUpperCase()]+(m[5]=='#'?1:m[5]=='b'?-1:0)+12)%12:root;
  return {root,iv:hit[1],bass,sym};
}
function splitBars(prog){ // "Am | F | C G" → ["Am","F","C G"]
  if(Array.isArray(prog))return prog.map(x=>String(x).trim()).filter(Boolean);
  return String(prog).split(/[|｜]/).map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
}
function validBars(bars){const bad=[];bars.forEach(b=>b.split(' ').forEach(c=>{if(c!=='%'&&c!=='-'&&!parseChord(c))bad.push(c)}));return bad}
function trSym(sym,n){
  return sym.replace(/([A-G])([#b]?)/g,(a,r,acc)=>{const pc=(PC[r]+(acc=='#'?1:acc=='b'?-1:0)+n+120)%12;return NOTE_NAMES[pc]});
}
/* 前の和音から近い押さえ方を選ぶ(C3〜C5 付近) */
function voice(ch,prev){
  const pcs=[...new Set(ch.iv.map(i=>(ch.root+i)%12))];
  const cands=[];
  for(let base=52;base<=64;base++){ // 一番下の音
    if(!pcs.includes(base%12))continue;
    const v=[base];let cur=base;
    const rest=pcs.filter(p=>p!==base%12);
    // 下から順に積む
    const order=[...rest].sort((a,b)=>((a-base%12+12)%12)-((b-base%12+12)%12));
    for(const p of order){let n=cur+1;while(n%12!==p)n++;v.push(n);cur=n}
    if(v[v.length-1]<=79)cands.push(v.slice(0,4));
  }
  if(!cands.length)return pcs.map(p=>60+p);
  if(!prev)return cands.reduce((a,b)=>Math.abs(avg(a)-62)<Math.abs(avg(b)-62)?a:b);
  const cost=v=>v.reduce((s,n)=>s+Math.min(...prev.map(p=>Math.abs(p-n))),0)+Math.abs(avg(v)-avg(prev))*.5;
  return cands.reduce((a,b)=>cost(a)<=cost(b)?a:b);
}
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;

/* ========= ドラムのパターン ========= */
function stepsPerBar(){return S.drums.style==='waltz'||S.ts===3?12:16}
function basePattern(){
  if(S.drums.custom)return S.drums.custom;
  const st=STYLES[S.drums.style]||STYLES['8beat'];return st.p;
}
function grid(str,n){str=String(str||'').replace(/\s/g,'');let o='';for(let i=0;i<n;i++)o+=str[i%Math.max(1,str.length)]||'.';return o}
/* 1 小節分の発音リスト(強弱・フィル・クラッシュ込み) */
function barHits(barNo,loopLen){
  const n=stepsPerBar(),p=basePattern(),hits={};
  for(const k in p){if(DRUMS[k])hits[k]=[...grid(p[k],n)]}
  const it=S.drums.int;
  if(it==='quiet'){
    if(hits.snare&&!S.drums.custom){hits.rim=hits.rim||Array(n).fill('.');hits.snare.forEach((c,i)=>{if(c==='x')hits.rim[i]='x'});delete hits.snare}
    if(hits.ohh)delete hits.ohh;
    if(hits.kick)hits.kick=hits.kick.map((c,i)=>i%4===0?c:'.');
  }
  if(it==='loud'){
    if(hits.hh&&!hits.ride&&S.drums.style!=='four'){hits.ride=hits.hh.map(c=>c==='.'?'.':c==='o'?'o':'x');delete hits.hh}
    if(barNo%Math.max(4,loopLen)===0){hits.crash=Array(n).fill('.');hits.crash[0]='x'}
    if(hits.kick&&n===16&&hits.kick[14]==='.')hits.kick[14]='o';
  }
  const f=+S.drums.fill;
  if(f&&(barNo+1)%f===0){
    const s=n-4; // 最後の 1 拍
    for(const k in hits)if(k!=='kick')for(let i=s;i<n;i++)hits[k][i]='.';
    const seq=it==='quiet'?['snare','snare','snare','snare']:['snare','tom1','tom2','tom3'];
    seq.forEach((k,j)=>{hits[k]=hits[k]||Array(n).fill('.');hits[k][s+j]=j===0?'x':'x'});
    if(hits.kick)hits.kick[n-1]='x';
  }
  if(f&&barNo%f===0&&barNo>0&&it!=='quiet'){hits.crash=hits.crash||Array(n).fill('.');hits.crash[0]='x'}
  return hits;
}
/* ハネ:拍の中の位置をずらす */
function swingPos(step,n){
  const per=4,beat=Math.floor(step/per),inb=(step%per)/per;
  const s=0.5+S.drums.swing/100/6;
  const t=inb<0.5?inb/0.5*s:s+(inb-0.5)/0.5*(1-s);
  return beat+t; // 拍単位
}
function keyInfo(){const k=S.key||'C',minor=/m$/.test(k)&&!/M$/.test(k),r=parseChord(minor?k.slice(0,-1):k);const root=r?r.root:0;return {root,minor,major:minor?(root+3)%12:root}}
function parsePitch(v){if(typeof v==='number')return Math.round(v);const m=/^([A-Ga-g])([#b]?)(-?\d)$/.exec(String(v).trim());if(!m)throw new Error('音の高さが読めません: '+v);return (PC[m[1].toUpperCase()]+(m[2]=='#'?1:m[2]=='b'?-1:0))+(+m[3]+1)*12}
const ALIAS={'Db':'C#','D#':'Eb','Gb':'F#','G#':'Ab','A#':'Bb'};
function normKey(k){const m=/^\s*([A-Ga-g])\s*([#b♯♭]?)\s*(m(?:in(?:or)?)?(?![a-z])|minor|M|maj(?:or)?|マイナー|メジャー)?\s*$/.exec(String(k));if(!m)return null;let r=m[1].toUpperCase()+(m[2]||'').replace('♯','#').replace('♭','b');r=ALIAS[r]||r;if(!NOTE_NAMES.includes(r))return null;return r+(/^(m$|min|minor|マ)/.test(m[3]||'')?'m':'')}
function readSong(text){
  text=String(text).replace(/^\uFEFF/,'');const a=text.indexOf('{'),b=text.lastIndexOf('}');
  if(a<0||b<a)return {errs:['曲データ({ から } まで)が見つかりません。']};
  let t=text.slice(a,b+1),j;
  try{j=JSON.parse(t)}catch(e){try{j=JSON.parse(t.replace(/[“”]/g,'"').replace(/,(\s*[}\]])/g,'$1'))}catch(e2){return {errs:['JSON の形が壊れています(カンマ、かっこ、ダブルクォーテーションを確認)。途中で切れていることもあります。詳細: '+e.message]}}}
  return checkSong(j);
}
function checkSong(j){
  const errs=[],o=j&&j.song||j,s=clone(DEF);s.sections=[];const isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!isO(o)||!('chords' in o))return {errs:['song の中に chords がありません。']};
  const num=(v,lo,hi,name,d)=>{if(v==null)return d;const n=+v;if(!isFinite(n)||n<lo||n>hi){errs.push(name+' は '+lo+'〜'+hi+' の数にしてください(今の値: '+JSON.stringify(v)+')');return d}return n};
  const one=(v,set,name,d)=>{if(v==null)return d;if(!Object.keys(set).includes(String(v))){errs.push(name+' に使えない値 '+JSON.stringify(v)+' があります。使える値: '+Object.keys(set).join(', '));return d}return v};
  const flag=(v,d)=>v==null?d:!!v;
  s.title=String(o.title||'').slice(0,60);s.bpm=Math.round(num(o.bpm,40,240,'bpm',DEF.bpm));s.countIn=flag(o.countIn,true);s.kit=one(o.kit,{gm:1,synth:1},'kit','gm');
  if(o.key!=null){const k=normKey(o.key);if(k)s.key=k;else errs.push('key '+JSON.stringify(o.key)+' が読めません。例: "C" "F#" "Am"')}
  s.ts=+one(o.ts,{3:1,4:1},'ts',4);
  const ch=typeof o.chords==='string'?splitBars(o.chords):o.chords;
  if(!Array.isArray(ch)||!ch.length)errs.push('chords は 1 小節ずつ並べた配列にしてください。');
  else{if(ch.length>MAXBARS)errs.push('chords は '+MAXBARS+' 小節までです(今は '+ch.length+' 小節)。');
    let last='';s.chords=ch.map((c,i)=>{const ps=String(c??'').trim().replace(/♯/g,'#').replace(/♭/g,'b').split(/\s+/).filter(Boolean);if(ps.length>4)errs.push((i+1)+' 小節目:コードは 1 小節に 4 つまでです。');
      return ps.map(p=>{if(p==='%'||p==='-')p=last;else if(!parseChord(p))errs.push((i+1)+' 小節目のコード「'+p.slice(0,20)+'」が読めません。');last=p;return p}).filter(Boolean).join(' ')})}
  const d=isO(o.drums)?o.drums:{};
  s.drums={on:flag(d.on,true),style:one(d.style,STYLES,'drums.style','8beat'),int:one(d.int,INTS,'drums.int','normal'),fill:+one(d.fill,{0:1,2:1,4:1,8:1},'drums.fill',4),swing:Math.round(num(d.swing,0,100,'drums.swing',0)),custom:null};
  if(s.drums.style==='waltz')s.ts=3;
  if(d.custom!=null){const p={},n=s.ts===3?12:16;if(!isO(d.custom))errs.push('drums.custom は {"kick":"x...",…} の形か null にしてください。');else{for(const k in d.custom){const v=String(d.custom[k]).replace(/\s/g,'');if(!DRUMS[k])errs.push('drums.custom の楽器名「'+k+'」は使えません。');else if(!/^[xo.]+$/.test(v)||v.length>n)errs.push('drums.custom の '+k+' は x o . だけで '+n+' 文字にしてください。');else p[k]=v}if(Object.keys(p).length)s.drums.custom=p}}
  const k=isO(o.keys)?o.keys:{},b=isO(o.bass)?o.bass:{},m=isO(o.mel)?o.mel:{},v=isO(o.vol)?o.vol:{};
  s.keys={on:flag(k.on,true),snd:one(k.snd,SOUNDS,'keys.snd','pad'),rhy:one(k.rhy,RHY,'keys.rhy','whole')};
  s.bass={on:flag(b.on,false),rhy:one(b.rhy,RHY,'bass.rhy','whole')};
  s.mel={on:flag(m.on,true),snd:one(m.snd,MSND,'mel.snd','lead'),notes:[],recOn:flag(m.recOn,true),recBeat:num(m.recBeat,-800,800,'mel.recBeat',0)};
  if(m.notes!=null){if(!Array.isArray(m.notes)||m.notes.length>5000)errs.push('mel.notes は [音の高さ, 始まり, 長さ] の配列にしてください。');
    else m.notes.forEach((n,i)=>{let p;try{p=parsePitch(n[0])}catch(e){p=NaN}if(!Array.isArray(n)||!(p>=24&&p<=108)||!(+n[1]>=-4&&+n[1]<=800)||!(+n[2]>0&&+n[2]<=800)){if(errs.length<30)errs.push('mel.notes の '+(i+1)+' 番目 '+(JSON.stringify(n)||'').slice(0,40)+' が正しくありません(高さは 24〜108、始まりは -4 以上、長さは 0 より大きく)。')}else s.mel.notes.push([p,r4(+n[1]),r4(+n[2])])});s.mel.notes.sort((x,y)=>x[1]-y[1])}
  for(const q in s.vol)s.vol[q]=Math.round(num(v[q],0,100,'vol.'+q,s.vol[q]));
  if(o.sections!=null){if(!Array.isArray(o.sections))errs.push('sections は配列にしてください。');else{const N=s.chords.length;
    const l=o.sections.map((q,i)=>{const r={name:String(q&&q.name||'').trim().slice(0,20),bar:+(q&&q.bar),bars:+(q&&q.bars)};
      if(!r.name||!Number.isInteger(r.bar)||!Number.isInteger(r.bars)||r.bar<1||r.bars<1){errs.push('sections の '+(i+1)+' 番目は name、bar(1 以上)、bars(1 以上)が必要です。');return null}
      if(r.bar+r.bars-1>N){errs.push('区切り「'+r.name+'」('+r.bar+'〜'+(r.bar+r.bars-1)+' 小節目)が、曲の長さ '+N+' 小節を超えています。');return null}return r}).filter(Boolean).sort((x,y)=>x.bar-y.bar);
    l.forEach((r,i)=>{const p=l[i-1];if(p&&p.bar+p.bars>r.bar)errs.push('区切り「'+p.name+'」と「'+r.name+'」が '+r.bar+' 小節目で重なっています。')});s.sections=l}}
  let rec=null;if(j.rec&&typeof j.rec.b64==='string')rec=j.rec;
  return {song:s,errs,rec,mid:checkMid(j.midi)};
}
const FIFTHS={C:0,G:1,D:2,A:3,E:4,B:5,'F#':6,'C#':7,F:-1,Bb:-2,Eb:-3,Ab:-4};
function parseMidi(u){
  const fail=m=>{const e=new Error(m);e.jp=m;throw e};let p=0;const str=(a,n)=>String.fromCharCode(...u.subarray(a,a+n)),u32=a=>u[a]*16777216+(u[a+1]<<16)+(u[a+2]<<8)+u[a+3];
  const dec=d=>{for(const e of['utf-8','shift_jis'])try{return new TextDecoder(e,{fatal:true}).decode(d).replace(/\0/g,'').trim()}catch(x){}return new TextDecoder('latin1').decode(d).trim()};
  if(str(0,4)==='RIFF')for(let q=12;q<u.length-8;q++)if(str(q,4)==='MThd'){u=u.subarray(q);break}
  if(str(0,4)!=='MThd')fail('MIDI ファイルではありません。');const ppq=(u[12]<<8)|u[13],form=u[9];if(ppq&0x8000||!ppq)fail('この種類の MIDI(時間の単位が特殊なもの)には対応していません。');if(form===2)fail('フォーマット 2 の MIDI には対応していません。0 か 1 で書き出してください。');
  const R={form,tempo:[],ts:[],key:null,marks:[],texts:[],title:'',names:{},ev:[]};p=8+u32(4);let ti=0,sq=0;
  while(p+8<=u.length){const id=str(p,4),end=Math.min(u.length,p+8+u32(p+4));p+=8;if(id!=='MTrk'){p=end;continue}
    let t=0,run=0,port=0;const vl=()=>{let v=0,b;do{b=u[p++];v=v*128+(b&127)}while(b&128&&p<end);return v};
    while(p<end){t+=vl();let st=u[p];if(st&128)p++;else st=run;const T=t/ppq;
      if(st===0xFF){const ty=u[p++],l=vl(),d=u.subarray(p,p+l);p+=l;
        if(ty===0x51)R.tempo.push([T,(d[0]<<16)|(d[1]<<8)|d[2]]);else if(ty===0x58)R.ts.push([T,d[0],1<<d[1]]);else if(ty===0x59&&!R.key)R.key=[d[0]>127?d[0]-256:d[0],d[1]];else if(ty===6)R.marks.push([T,dec(d)]);else if(ty===1)R.texts.push([T,dec(d)]);else if(ty===0x21)port=d[0];else if(ty===3){if(!R.names[ti])R.names[ti]=dec(d);if(!ti)R.title=R.names[0]}else if(ty===0x2F)break}
      else if(st===0xF0||st===0xF7){const l=vl();p+=l}
      else{if(!(st&128))fail('MIDI の中身が壊れています。');run=st;const k=st>>4,a=u[p++],v=(k===12||k===13)?0:u[p++];R.ev.push({t:T,s:sq++,tr:ti,c:port*16+(st&15),k,a,v})}
    }p=end;ti++}
  // 時刻順に見て、音色・音量・ペダル・ベンドを反映しながら音符にする
  R.ev.sort((a,b)=>a.t-b.t||((a.k===9&&a.v>0)-(b.k===9&&b.v>0))||a.s-b.s);
  R.tempo.sort((a,b)=>a[0]-b[0]);R.ts.sort((a,b)=>a[0]-b[0]);R.texts.sort((a,b)=>a[0]-b[0]);R.marks.sort((a,b)=>a[0]-b[0]);
  const ch={},C=c=>ch[c]=ch[c]||{prog:0,vol:100,ex:127,ped:false,rng:2,rpn:-1,on:{},held:[],bend:[]},P={},order=[];let last=0;
  const close=(n,t)=>{n.r[2]=r4(Math.max(.01,t-n.r[1]))};
  for(const e of R.ev){const c=C(e.c);last=Math.max(last,e.t);
    if(e.k===9&&e.v>0){const key=e.tr+':'+e.c;if(!P[key]){P[key]={tr:e.tr,c:e.c,notes:[],v0:c.vol};order.push(key)}
      const g=c.vol?Math.min(1.27,(c.vol/P[key].v0||1)*(c.ex/127)):0,r=[e.a,r4(e.t),.25,Math.max(1,Math.min(127,Math.round(e.v*g))),c.prog];(c.on[e.a]=c.on[e.a]||[]).push({r});if(g)P[key].notes.push(r)}
    else if(e.k===8||e.k===9){const q=c.on[e.a]&&c.on[e.a].shift();if(q){close(q,e.t);if(c.ped)c.held.push(q)}}
    else if(e.k===12)c.prog=e.a;
    else if(e.k===14)c.bend.push([r4(e.t),Math.round((((e.v<<7)|e.a)-8192)/8192*c.rng*100)]);
    else if(e.k===11){if(e.a===7)c.vol=e.v;else if(e.a===11)c.ex=e.v;else if(e.a===101)c.rpn=e.v?-1:0;else if(e.a===100&&c.rpn>=0)c.rpn=e.v?-1:0;else if(e.a===6&&c.rpn===0)c.rng=Math.max(1,Math.min(24,e.v));
      else if(e.a===64){const d=e.v>=64;if(c.ped&&!d){c.held.forEach(n=>close(n,e.t));c.held=[]}c.ped=d}}}
  for(const c of Object.values(ch)){for(const l of Object.values(c.on))l.forEach(n=>close(n,last));c.held.forEach(n=>close(n,last))}
  R.parts=order.sort((a,b)=>P[a].tr-P[b].tr||P[a].c-P[b].c).filter(k=>P[k].notes.length).map(k=>{const q=P[k],cnt={};q.notes.forEach(n=>cnt[n[4]]=(cnt[n[4]]||0)+1);const prog=+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0],drum=q.c%16===9,many=order.filter(o=>P[o].tr===q.tr).length>1;
    q.notes.forEach(n=>{if(n[4]===prog)n.pop()});const b=ch[q.c].bend;
    return {name:((!many&&R.names[q.tr])||(drum?'ドラム':GMN[prog])).slice(0,40),ch:q.c%16,drum,prog,on:true,solo:false,vol:Math.round(Math.max(1,q.v0)/1.27),notes:q.notes,bend:b.some(x=>x[1])?b:[]}});
  return R;
}
const CQ=[['',[0,4,7]],['m',[0,3,7]],['7',[0,4,7,10]],['M7',[0,4,7,11]],['m7',[0,3,7,10]],['sus4',[0,5,7]],['sus2',[0,2,7]],['add9',[0,2,4,7]],['6',[0,4,7,9]],['dim',[0,3,6]],['aug',[0,4,8]],['m7b5',[0,3,6,10]]];
function guessChord(ns,a,b){ // 鳴っている音の長さから、いちばん合うコードを選ぶ
  const w=Array(12).fill(0);let low=null;for(const n of ns){const o=Math.min(b,n.t+n.d)-Math.max(a,n.t);if(o<=.05)continue;w[n.m%12]+=o;if(!low||n.m<low.m)low=n}
  const sum=w.reduce((x,y)=>x+y,0);if(!sum)return null;let best=null;const mx=Math.max(...w);
  for(let r=0;r<12;r++)for(const [q,iv] of CQ){let s=0;for(let i=0;i<12;i++){const inn=iv.includes((i-r+12)%12);s+=inn?w[i]/sum:-1.1*w[i]/sum;if(inn&&w[i]<mx*.12)s-=.22}if(low.m%12===r)s+=.18;s-=iv.length*.01+(['','m'].includes(q)?0:.03);if(!best||s>best.s)best={s,r,q}}
  const bp=low.m%12,tones=CQ.find(c=>c[0]===best.q)[1];return {s:best.s,sum,sym:NOTE_NAMES[best.r]+best.q+(bp!==best.r&&tones.includes((bp-best.r+12)%12)?'/'+NOTE_NAMES[bp]:'')};
}
/* MIDI に書かれたコード名を M-Maker の書き方に直す。コードでない文字は null */
function normChord(t){
  let m=/^([A-Ga-g])([#b♯♭]?)([^\/\s]*)(?:\/([A-Ga-g][#b♯♭]?))?$/.exec(t.trim());if(!m||!/[A-G]/.test(m[1]))return null;
  let q=m[3].replace(/[()\s,]/g,'').replace(/♭/g,'b').replace(/♯/g,'#').replace(/^(min|mi|-)(?=$|\d|[(Mm])/,'m').replace(/^(maj|Maj|ma|△|Δ)(?=\d)/,'M').replace(/^(maj|Maj|M|△|Δ)$/,'M7'.slice(0,/△|Δ/.test(m[3])?2:0)).replace(/^(ø|φ)7?$/,'m7b5').replace(/^(o|°)7$/,'dim7').replace(/^(o|°)$/,'dim').replace(/m7-5|m7b5/,'m7b5').replace(/^M9$/,'maj9');
  const r=m[1]+m[2].replace('♯','#').replace('♭','b'),b=m[4]?'/'+m[4][0].toUpperCase()+m[4].slice(1).replace('♯','#').replace('♭','b'):'';
  if(parseChord(r+q+b))return r+q+b;
  if(!/^(m|M|maj|dim|aug|sus|add|\d|-|\+)/.test(q))return null; // 「Drum」「Guitar」などの文字をコードと間違えない
  for(const [re,x] of [[/^m7/,'m7'],[/^m(?!aj)/,'m'],[/^(M7|maj7|M9|maj)/,'M7'],[/^(7|9|11|13)/,'7'],[/^dim/,'dim'],[/^(aug|\+)/,'aug'],[/^sus/,'sus4']])if(re.test(q))return r+x+b;
  return null;
}
function readMidi(u){
  const M=parseMidi(u),notes=[],s=clone(DEF),fail=m=>{const e=new Error(m);e.jp=m;throw e};if(!M.parts.length)fail('音符が入っていない MIDI です。');
  const q4=t=>t[1]*4/t[2],ts=M.ts[0]||[0,4,4],q=q4(ts);s.ts=Math.abs(q%3)<1e-6?3:4;const bp=s.ts;s.drums.style=s.ts===3?'waltz':'8beat';
  if(q!==bp)notes.push('・'+ts[1]+'/'+ts[2]+' 拍子なので、小節の数え方が元と違います(演奏はそのままです)。');if(new Set(M.ts.map(q4)).size>1)notes.push('・途中で拍子が変わるため、小節の線がずれる所があります(演奏はそのままです)。');
  const bpm=M.tempo.length?60e6/M.tempo[0][1]:120;s.bpm=Math.max(40,Math.min(240,Math.round(bpm)));s.title=M.title==='M-Maker'?'':M.title.slice(0,60);
  let end=0;for(const p of M.parts)for(const n of p.notes)end=Math.max(end,n[1]+Math.min(n[2],bp));
  let bars=Math.max(1,Math.ceil(end/bp-.05));if(bars>MAXBARS){bars=MAXBARS;notes.push('・長いので、最初の '+MAXBARS+' 小節だけ読み込みました。')}
  M.parts.forEach(p=>p.notes=p.notes.filter(n=>n[1]<bars*bp));
  // 途中の速さの変化:小節ごとの長さにする
  let tm=null;const base=60/s.bpm;if(M.tempo.length>1||Math.abs(60/bpm-base)>base*.0005){const at=t=>{let v=.5;for(const e of M.tempo){if(e[0]<=t+1e-6||v===.5)v=e[1]/1e6;else break}return v};
    tm=[];for(let i=0;i<bars;i++){const pts=[i*bp,...M.tempo.map(e=>e[0]).filter(t=>t>i*bp&&t<(i+1)*bp),(i+1)*bp];let sec=0;for(let k=1;k<pts.length;k++)sec+=(pts[k]-pts[k-1])*at(pts[k-1]);tm.push(+(sec/bp/base).toFixed(5))}
    if(M.tempo.some(e=>e[1]!==M.tempo[0][1]))notes.push('・途中の速さの変化も、小節ごとに反映しました。')}
  // コード:ファイルに書いてあればそれを使い、なければ音から推定する
  const ct=M.texts.map(([t,x])=>[t,normChord(x)]).filter(x=>x[1]&&x[0]<bars*bp),has=ct.length>=Math.max(2,bars/20),har=M.parts.filter(p=>!p.drum).flatMap(p=>p.notes.map(n=>({t:n[1],d:n[2],m:n[0]})));
  const mel=M.parts.find(p=>/melod|メロ|vocal|歌|lead/i.test(p.name)),h2=mel?M.parts.filter(p=>!p.drum&&p!==mel).flatMap(p=>p.notes.map(n=>({t:n[1],d:n[2],m:n[0]}))):har,H=h2.length?h2:har;
  const by=[];for(const n of H)for(let i=Math.floor(n.t/bp);i<=Math.min(bars-1,Math.floor((n.t+n.d)/bp));i++)(by[i]=by[i]||[]).push(n);
  const guess=i=>{const a=i*bp,b=a+bp,L=by[i]||[],w=guessChord(L,a,b);if(!w)return '';if(bp===4){const x=guessChord(L,a,a+2),y=guessChord(L,a+2,b);if(x&&y&&x.sym!==y.sym&&(x.s+y.s)/2>w.s+.2)return x.sym+' '+y.sym}return w.sym};
  let hold='',lastBar=-9,est=0;s.chords=[];
  for(let i=0;i<bars;i++){
    if(!has){s.chords.push(guess(i));continue}
    const l=ct.filter(c=>c[0]>=i*bp-.06&&c[0]<(i+1)*bp-.06).map(c=>[Math.max(0,c[0]-i*bp),c[1]]);
    if(!l.length){const nx=ct.find(c=>c[0]>=(i+1)*bp-.06),gap=(nx?Math.floor((nx[0]+.06)/bp):bars)-lastBar-1;if(gap>=3){est++;s.chords.push(guess(i))}else s.chords.push(hold);continue}
    lastBar=i;if(l[0][0]>.13&&hold)l.unshift([0,hold]);hold=l[l.length-1][1];
    let n=[1,2,3,4].find(n=>n>=l.length&&l.every(c=>{const x=c[0]*n/bp;return Math.abs(x-Math.round(x))*bp/n<.13}));
    if(!n)n=l.length<=2?l.length:4;
    const sl=[];for(let k=0;k<n;k++){let c=l[0][1];l.forEach((x,j)=>{if(n===l.length?j<=k:x[0]<=k*bp/n+.13)c=x[1]});sl.push(c)}
    s.chords.push(sl.every(c=>c===sl[0])?sl[0]:sl.join(' '));
  }
  const F=Object.entries(FIFTHS);
  if(M.key){const mj=(F.find(f=>f[1]===M.key[0])||F.find(f=>((f[1]-M.key[0])%12+12)%12===0)||['C'])[0];s.key=M.key[1]?NOTE_NAMES[(NOTE_NAMES.indexOf(mj)+9)%12]+'m':mj}
  else if(har.length){const w=Array(12).fill(0);har.forEach(n=>w[n.m%12]+=n.d);const c1=parseChord((s.chords.find(Boolean)||'C').split(' ')[0]),lc=parseChord(([...s.chords].reverse().find(Boolean)||'C').split(' ').pop()),tot=w.reduce((x,y)=>x+y,0);let bst=null;for(let r=0;r<12;r++)for(const mi of[0,1]){let v=(mi?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).reduce((x,d)=>x+w[(r+d)%12],0)/tot;for(const c of[c1,lc])if(c&&c.root===r&&c.iv.includes(mi?3:4))v+=.04;if(!bst||v>bst.v)bst={v,k:NOTE_NAMES[r]+(mi?'m':'')}}s.key=bst.k}
  const mm=M.marks.filter(m=>m[1]&&m[0]<bars*bp).map(m=>({name:m[1].slice(0,20),b:Math.round(m[0]/bp)})).filter((m,i,l)=>m.b<bars&&(!i||l[i-1].b!==m.b));
  s.sections=mm.map((m,i)=>({name:m.name,bar:m.b+1,bars:(mm[i+1]?mm[i+1].b:bars)-m.b})).filter(m=>m.bars>0);
  // 演奏は MIDI のパートが受け持つので、M-Maker の伴奏は止めておく
  s.countIn=false;s.keys.on=s.bass.on=s.drums.on=false;s.drums.fill=0;s.mel.notes=[];
  notes.unshift('・'+M.parts.length+' パート、音符 '+M.parts.reduce((a,p)=>a+p.notes.length,0)+' 個を読み込みました。▶ で元の演奏がそのまま流れます。','・コードは'+(has?'ファイルに書かれていた名前を使いました。'+(est?'書かれていない '+est+' 小節は、音から推定しました。':''):'音から推定しました。違う所は上の段で直してください。'),...(s.sections.length?['・区切りの名前も '+s.sections.length+' か所読み込みました。']:[]));
  if(M.form===0&&M.parts.length>1)notes.push('・フォーマット 0 なので、パートの名前は音色から付けました。フォーマット 1 で書き出すと、元の名前が残ります。');
  return {song:s,notes,mid:{parts:M.parts,tm}};
}

function checkMid(m){ // ファイルから読んだものを確かめる
  if(!m||!Array.isArray(m.parts))return null;const N=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
  const parts=m.parts.slice(0,64).map(p=>({name:String(p.name||'パート').slice(0,40),ch:N(p.ch,0,15,0)|0,drum:!!p.drum,prog:N(p.prog,0,127,0)|0,on:p.on!==false,solo:!!p.solo,vol:N(p.vol,0,100,80),
    notes:(Array.isArray(p.notes)?p.notes:[]).filter(n=>Array.isArray(n)&&isFinite(n[1])&&n[1]>=0&&n[2]>0).map(n=>{const o=[N(n[0],0,127,60)|0,+n[1],+n[2],N(n[3],1,127,90)|0];if(n[4]!=null)o.push(N(n[4],0,127,0)|0);return o}).sort((a,b)=>a[1]-b[1]),
    bend:(Array.isArray(p.bend)?p.bend:[]).filter(q=>Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1])).map(q=>[+q[0],+q[1]])})).filter(p=>p.notes.length);
  return parts.length?{parts,tm:Array.isArray(m.tm)?m.tm.map(v=>N(v,.05,20,1)):null}:null;
}

/* ========= M-Maker の曲 → この DAW の曲 ========= */
/* 1 小節分のコードとベースの音符(0 拍始まり)。prev は前の和音の押さえ方 */
function chordNotes(str,beats,kr,br,prev){
  const parts=String(str||'').split(' ').filter(Boolean),seg=beats/Math.max(1,parts.length),keys=[],bass=[],div=r=>({whole:seg,half:Math.min(2,seg),quarter:Math.min(1,seg),'8th':.5}[r]||seg);
  parts.forEach((sym,i)=>{const ch=parseChord(sym);if(!ch)return;const v=voice(ch,prev);prev=v;let d=div(kr);
    for(let b=0;b<seg-1e-6;b+=d)for(const m of v)keys.push([m,r4(i*seg+b),r4(d*(kr==='whole'?.98:.9)),b===0?92:76]);
    d=div(br);for(let b=0;b<seg-1e-6;b+=d)bass.push([28+((ch.bass-4+12)%12),r4(i*seg+b),r4(d*.92),b===0?108:92])});
  return {keys,bass,prev}}
/* ドラムの型を a〜b 小節目(0 始まり、b は含まない)の音符にする。ハネはトラックの設定で再生時にかける */
function drumNotes(d,ts,a,b,N,o0=0){
  const keep=S;S={...clone(DEF),ts,drums:{swing:0,custom:null,...d}};const out=[],n=stepsPerBar(),bp=n/4;
  try{for(let i=a;i<b;i++){const h=barHits(i-o0,N);for(const k in h)h[k].forEach((c,s)=>{if(c==='x'||c==='o')out.push([DRUMS[k].m,r4(i*bp+s/4),.25,c==='x'?110:70])})}}finally{S=keep}
  return out.sort((x,y)=>x[1]-y[1])}
function convert(r,sbeat){ // r = readSong / readMidi の結果。preRec = 録音の声が 1 小節目より前から入っているか
  const s=r.song,bp=s.ts,N=s.chords.length,pre=s.mel.notes.some(n=>n[1]<-1e-6)||sbeat?1:0,o=pre*bp,sh=l=>l.map(n=>[n[0],r4(n[1]+o),...n.slice(2)]);
  const P={title:s.title,bpm:s.bpm,key:s.key,ts:bp,bars:N+pre,chords:[...Array(pre).fill(''),...s.chords],sections:s.sections.map(q=>({...q,bar:q.bar+pre})),tm:r.mid&&r.mid.tm?[...Array(pre).fill(r.mid.tm[0]||1),...r.mid.tm]:null,tracks:[]};
  const add=t=>P.tracks.push(t);
  if(s.mel.notes.length)add({kind:'midi',name:'メロディ',role:'mel',prog:{lead:81,flute:73,piano:0,epiano:4,organ:16}[s.mel.snd],vol:s.vol.mel,off:!s.mel.on,notes:sh(s.mel.notes.map(n=>[n[0],n[1],n[2],100]))});
  const kn=[],bn=[];let pv=null;s.chords.forEach((c,i)=>{const q=chordNotes(c,bp,s.keys.rhy,s.bass.rhy,pv);pv=q.prev;const t=(i+pre)*bp;for(const n of q.keys)kn.push([n[0],r4(n[1]+t),n[2],n[3]]);for(const n of q.bass)bn.push([n[0],r4(n[1]+t),n[2],n[3]])});
  if(s.keys.on&&kn.length)add({kind:'midi',name:'コード',role:'keys',rhy:s.keys.rhy,prog:GM[s.keys.snd],vol:s.vol.keys,notes:kn});
  if(s.bass.on&&bn.length)add({kind:'midi',name:'ベース',role:'bass',rhy:s.bass.rhy,prog:33,vol:s.vol.bass,notes:bn});
  if(r.mid)for(const p of r.mid.parts)add({kind:p.drum?'drum':'midi',name:p.name,prog:p.prog,vol:p.vol,off:!p.on,solo:p.solo,notes:sh(p.notes),bend:p.bend.map(([q,v])=>[r4(q+o),v])});
  if(s.drums.on)add({kind:'drum',name:'ドラム',prog:0,vol:s.vol.drums,swing:s.drums.swing,style:s.drums.custom?'':s.drums.style,int:s.drums.int,fill:s.drums.fill,notes:drumNotes(s.drums,bp,pre,N+pre,N,pre)});
  P.recBeat=(s.mel.recBeat||0)+o;P.recOn=s.mel.recOn;P.recVol=s.vol.rec;return P}
return {readSong,readMidi,convert,chordNotes,drumNotes,parseChord,keyInfo:k=>{const q=S;S={key:k};try{return keyInfo()}finally{S=q}},trSym,DRUMS,ROWS_ORDER,STYLES,INTS,NOTE_NAMES,FIFTHS,normKey,MAXBARS};

})();