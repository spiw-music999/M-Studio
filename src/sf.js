/* 音源(サウンドフォント SF2)。M-Maker の sf.js を元に、フィルターの動き(gen 11、25〜29)を足したもの */
const b64buf=s=>{const t=atob(s),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer};
function parseSf(u){
  const d=new DataView(u.buffer),id=p=>String.fromCharCode(u[p],u[p+1],u[p+2],u[p+3]),C={};
  for(let p=12;p<u.length-8;){const n=d.getUint32(p+4,true);if(id(p)==='LIST')for(let q=p+12;q<p+8+n;){const m=d.getUint32(q+4,true);C[id(q)]=[q+8,m];q+=8+m+(m&1)}p+=8+n+(n&1)}
  const tab=(k,sz,f)=>{const [o,n]=C[k],a=[];for(let i=0;i<n/sz;i++)a.push(f(o+i*sz));return a},u16=p=>d.getUint16(p,true),i16=p=>d.getInt16(p,true),u32=p=>d.getUint32(p,true);
  const phdr=tab('phdr',38,p=>({prog:u16(p+20),bank:u16(p+22),bag:u16(p+24)})),pbag=tab('pbag',4,u16),pgen=tab('pgen',4,p=>[u16(p),i16(p+2),u[p+2],u[p+3]]);
  const inst=tab('inst',22,p=>u16(p+20)),ibag=tab('ibag',4,u16),igen=tab('igen',4,p=>[u16(p),i16(p+2),u[p+2],u[p+3]]);
  const shdr=tab('shdr',46,p=>({s:u32(p+20),e:u32(p+24),ls:u32(p+28),le:u32(p+32),sr:u32(p+36),root:u[p+40],cor:d.getInt8(p+41),type:u16(p+44)}));
  const zones=(bag,gen,a,b,end)=>{const out=[];let g0={};for(let i=a;i<b;i++){const g={};for(let j=bag[i];j<bag[i+1];j++){const [o,v,lo,hi]=gen[j];g[o]=o===43||o===44?[lo,hi]:v}if(g[end]==null){if(i===a)g0=g;continue}out.push({...g0,...g})}return out};
  const pre={};for(let i=0;i<phdr.length-1;i++)pre[phdr[i].bank+':'+phdr[i].prog]=[phdr[i].bag,phdr[i+1].bag];
  return {pre,memo:{},bufs:{},smp:C.smpl[0],u,shdr,
    get(bank,prog){const k=bank+':'+prog;if(this.memo[k])return this.memo[k];const r=this.pre[k]||this.pre[bank===128?'128:0':'0:'+prog]||this.pre['0:0'];
      return this.memo[k]=zones(pbag,pgen,r[0],r[1],41).map(p=>({p,z:zones(ibag,igen,inst[p[41]],inst[p[41]+1],53)}))},
    buf(i){if(this.bufs[i])return this.bufs[i];const h=shdr[i],n=Math.max(1,h.e-h.s),b=ctx.createBuffer(1,n,Math.max(8000,h.sr)),c=b.getChannelData(0);for(let j=0;j<n;j++)c[j]=d.getInt16(this.smp+(h.s+j)*2,true)/32768;return this.bufs[i]=b}};
}
const inR=(r,v)=>!r||(v>=r[0]&&v<=r[1]);
let exclu={};
/* 1 音鳴らす。cents = ピッチベンド [[時刻, セント], …] */
function sfNote(drumKit,prog,key,vel,t,dur,out,cents){
  for(const {p,z} of SF.get(drumKit?128:0,prog)){
    if(!inR(p[43],key)||!inR(p[44],vel))continue;
    for(const g of z){
      if(!inR(g[43],key)||!inR(g[44],vel))continue;const h=SF.shdr[g[53]];if(!h||h.type&0x8000)continue;
      const add=(o,df)=>(g[o]??df)+(p[o]??0),tc=(o)=>Math.pow(2,Math.max(-12000,Math.min(8000,add(o,-12000)))/1200);
      const k=g[46]>=0?g[46]:key,v=g[47]>=0?g[47]:vel,root=g[58]>=0?g[58]:h.root;
      const s=ctx.createBufferSource(),e=ctx.createGain();s.buffer=SF.buf(g[53]);
      const cent=(k-root)*add(56,100)+add(51,0)*100+add(52,0)+h.cor;s.playbackRate.value=Math.pow(2,cent/1200);
      const off=Math.max(0,((g[0]||0)+(g[4]||0)*32768)/h.sr);
      if((g[54]&3)===1||(g[54]&3)===3){const a=(h.ls-h.s+(g[2]||0)+(g[45]||0)*32768)/h.sr,b=(h.le-h.s+(g[3]||0)+(g[50]||0)*32768)/h.sr;if(b>a){s.loop=true;s.loopStart=a;s.loopEnd=b}}
      if(cents)for(const [ct,c] of cents)s.detune.setValueAtTime(c,Math.max(t,ct));
      // 音量の動き(立ち上がり → 減衰 → 保持 → 余韻)
      const pk=Math.pow(v/127,2)*Math.pow(10,-Math.max(0,add(48,0))*.4/200),dl=tc(33),at=tc(34),hd=tc(35)*Math.pow(2,(60-k)*(g[39]||0)/1200),dc=tc(36)*Math.pow(2,(60-k)*(g[40]||0)/1200),sB=Math.max(0,Math.min(1000,add(37,0))),rl=Math.max(.02,tc(38));
      const dEnd=dc*sB/1000,fl=x=>Math.max(1e-5,x),lv=x=>{x-=dl;if(x<=0)return 0;if(x<at)return pk*x/at;x-=at+hd;if(x<=0)return pk;return pk*Math.pow(10,-(x>=dEnd?sB:sB*x/dEnd)/200)};
      const G=e.gain,end=Math.max(dur,.01),T1=dl+at,T2=T1+hd,T3=T2+dEnd;
      G.setValueAtTime(0,t);G.setValueAtTime(0,t+dl);
      G.linearRampToValueAtTime(fl(lv(Math.min(T1,end))),t+Math.min(T1,end));
      if(end>T1)G.setValueAtTime(fl(pk),t+Math.min(T2,end));
      if(end>T2)G.exponentialRampToValueAtTime(fl(lv(Math.min(T3,end))),t+Math.min(T3,end));
      if(end>T3)G.setValueAtTime(fl(lv(end)),t+end);
      G.setTargetAtTime(0,t+end,rl/9);
      let node=s;const fc=add(8,13500),me=add(11,0);
      // こもり具合(フィルター)。me = 鳴った瞬間に開く量(セント)。開く → 保つ → 閉じる の時間も音源の指定どおりにする
      if(Math.min(fc,fc+me)<13000){const f=ctx.createBiquadFilter(),F=f.frequency,hz=c=>Math.max(20,Math.min(20000,ctx.sampleRate*.49,8.176*Math.pow(2,c/1200)));f.type='lowpass';f.Q.value=Math.max(0,add(9,0)/10-3);F.value=hz(fc);
        if(me){const D=tc(25),A=tc(26),H=tc(27)*Math.pow(2,(60-k)*(g[31]||0)/1200),C=tc(28)*Math.pow(2,(60-k)*(g[32]||0)/1200),sm=Math.max(0,Math.min(1000,add(29,0)))/1000,t1=t+D+A,t2=t1+H;
          F.setValueAtTime(hz(A>.002?fc:fc+me),t);if(A>.002){F.setValueAtTime(hz(fc),t+D);F.exponentialRampToValueAtTime(hz(fc+me),t1)}
          if(sm>0){F.setValueAtTime(hz(fc+me),t2);F.exponentialRampToValueAtTime(hz(fc+me*(1-sm)),t2+Math.max(.002,C*sm))}}
        node.connect(f);node=f}
      node.connect(e).connect(out);s.start(t,off);s.stop(t+end+rl);
      const x=g[57];if(x){const q=prog+':'+x;if(exclu[q]&&exclu[q].t<t-.001)exclu[q].l.forEach(o=>{o.gain.cancelScheduledValues(t);o.gain.setTargetAtTime(0,t,.01)});if(!exclu[q]||exclu[q].t<t-.001)exclu[q]={t,l:[]};exclu[q].l.push(e)}
      s.onended=()=>{try{e.disconnect()}catch(er){}};
    }}
}