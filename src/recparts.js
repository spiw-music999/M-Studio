/* 録音の部品(伴奏の回り込み消し、マイクの受け取り、WAV)。M-Maker の rec.js と同じもの */
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  if(!fft.c||fft.n!==n){fft.n=n;fft.c=new Float64Array(n/2);fft.s=new Float64Array(n/2);for(let i=0;i<n/2;i++){fft.c[i]=Math.cos(2*Math.PI*i/n);fft.s[i]=Math.sin(2*Math.PI*i/n)}}
  const C=fft.c,Q=fft.s,sg=inv?1:-1;for(let L=2;L<=n;L<<=1){const h=L>>1,st=n/L;for(let i=0;i<n;i+=L)for(let k=0;k<h;k++){const c=C[k*st],s=sg*Q[k*st],a=i+k,b=a+h,xr=re[b]*c-im[b]*s,xi=re[b]*s+im[b]*c;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi}}
  if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
async function cancelBacking(y,x,sr){
  const N=32768,H=N/2,hop=N/4,K=Math.floor((y.length-N)/hop)+1,none={y,leak:false};let ex=0;for(let i=0;i<x.length;i+=7)ex+=x[i]*x[i];if(K<6||ex/x.length*7<1e-7)return none;
  const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
  const X=[],Y=[],stp=Math.max(1,Math.ceil(K/160)); // 長い録音は間引いて調べる(メモリを抑える)
  let D=0;const spec=(s,o)=>{const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++){const v=s[o+i];if(v)re[i]=v*win[i]}fft(re,im);return [Float32Array.from(re.subarray(0,H+1)),Float32Array.from(im.subarray(0,H+1))]};
  const load=async()=>{X.length=0;Y.length=0;for(let k=0;k<K;k+=stp){Y.push(spec(y,k*hop));const o=k*hop-D;X.push(o>=0?spec(x,o):[new Float32Array(H+1),new Float32Array(H+1)]);if(k%(stp*12)===0)await new Promise(r=>setTimeout(r))}};
  const solve=(hr,hi,taps)=>{ // hr/hi があれば、その残りの大きさで重みを付け直す。taps = 残す長さ(サンプル)
    const re=new Float64Array(N),im=new Float64Array(N);
    for(let b=0;b<=H;b++){let a=0,c=0,p=0,avg=0;for(let k=0;k<X.length;k++)avg+=X[k][0][b]**2+X[k][1][b]**2;avg/=X.length;let ey=0;for(let k=0;k<Y.length;k++)ey+=Y[k][0][b]**2+Y[k][1][b]**2;ey/=Y.length;
      for(let k=0;k<X.length;k++){const xr=X[k][0][b],xi=X[k][1][b],yr=Y[k][0][b],yi=Y[k][1][b];let er=yr,ei=yi;if(hr){er-=hr[b]*xr-hi[b]*xi;ei-=hr[b]*xi+hi[b]*xr}const w=1/(er*er+ei*ei+ey*.003+1e-9);a+=w*(yr*xr+yi*xi);c+=w*(yi*xr-yr*xi);p+=w*(xr*xr+xi*xi)}
      const q=p+1e-3*avg/(ey*.05+1e-9)*X.length*.05+1e-9;re[b]=a/q;im[b]=c/q;if(b&&b<H){re[N-b]=re[b];im[N-b]=-im[b]}}
    fft(re,im,true);if(taps)for(let i=0;i<N;i++){const t=i<H?i:i-N;if(t<-256||t>taps)re[i]=0;im[i]=0}return [re,im]};
  await load();let [h]=solve(null,null,0),pk=0;for(let i=0;i<sr*.35;i++)if(Math.abs(h[i])>Math.abs(h[pk]))pk=i;D=Math.max(0,pk-200);
  if(D)await load();let hr=null,hi=null,h2;
  for(let it=0;it<4;it++){let q;[h2,q]=solve(hr,hi,6000);hr=Float64Array.from(h2);hi=new Float64Array(N);fft(hr,hi);await new Promise(r=>setTimeout(r))}
  // 引く(ブロックごとの畳み込み)
  const est=new Float32Array(y.length),re=new Float64Array(N),im=new Float64Array(N),B=N-6300;
  for(let o=0;o<y.length;o+=B){for(let i=0;i<N;i++){const p=o+i-6000-D;re[i]=p>=0&&p<x.length?x[p]:0;im[i]=0}fft(re,im);for(let b=0;b<N;b++){const a=re[b]*hr[b]-im[b]*hi[b];im[b]=re[b]*hi[b]+im[b]*hr[b];re[b]=a}fft(re,im,true);for(let i=0;i<B&&o+i<y.length;i++)est[o+i]=re[i+6000];if((o/B)%16===0)await new Promise(r=>setTimeout(r))}
  // 声のない静かな所で、本当に減ったかを確かめる。減らないなら何もしない
  const W=Math.round(sr*.05),n=Math.floor(y.length/W),f=[];for(let i=0;i<n;i++){let a=0,b=0,c=0;for(let k=i*W;k<(i+1)*W;k++){a+=y[k]*y[k];const d=y[k]-est[k];b+=d*d;c+=est[k]*est[k]}f.push([a,b,c])}
  const act=f.filter(q=>q[2]>0).sort((a,b)=>a[1]-b[1]),lo=act.slice(0,Math.max(4,act.length>>2)),sum=i=>lo.reduce((s,q)=>s+q[i],0),top=[...f].sort((a,b)=>b[0]-a[0])[Math.floor(n*.05)][0],lk=f.reduce((s,q)=>s+q[2],0)/n;
  if(!(sum(1)<sum(0)*.6))return none;
  const o=new Float32Array(y.length);for(let i=0;i<y.length;i++)o[i]=y[i]-est[i];return {y:o,leak:lk>top*.0008,db:10*Math.log10(sum(0)/Math.max(1e-12,sum(1)))};
}
const WK="registerProcessor('cap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;this.t=0}process(i){const c=i[0],q=i[1];if(!c||!c[0])return true;if(!this.n){this.t=currentTime;this.r=new Float32Array(2048)}const L=c[0].length;for(let k=0;k<L;k++){let v=0,w=0;for(let j=0;j<c.length;j++)v+=c[j][k];if(q)for(let j=0;j<q.length;j++)w+=q[j][k];this.b[this.n+k]=v/c.length;this.r[this.n+k]=q&&q.length?w/q.length:0}this.n+=L;if(this.n>=2048){this.port.postMessage({t:this.t,b:this.b,r:this.r});this.b=new Float32Array(2048);this.n=0}return true}})";
function toWav1(p,sr){const b=new ArrayBuffer(44+p.length*2),d=new DataView(b),w=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');d.setUint32(4,36+p.length*2,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,p.length*2,true);new Int16Array(b,44).set(p);return b}