import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const E=s=>({e:s}),V=E('#VALUE!'),D=E('#DIV/0!'),J=E('#REF!'),A=E('#N/A'),U=E('#NUM!'),M=E('#NAME?'),G=E('#CIRC!'),e=v=>v&&v.e,EP=Date.UTC(1899,11,30);
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const parse=src=>{
 const ts=[];let m,i=0,rs=[];TOK.lastIndex=0;
 while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 const op=v=>ts[i]?.[5]===v;
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replace(/""/g,'"')];
  if(t[3]){const[p,q=p]=t[3].replace(/\$/g,'').split(':').map(s=>[s.charCodeAt(0)&31,+s.slice(1)]),[a,b]=p,[c,d]=q,g={c1:a<c?a:c,r1:b<d?b:d,c2:a>c?a:c,r2:b>d?b:d};rs.push(g);return['g',g,p===q]}
  if(t[4]){const w=t[4];if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];const a=[];for(i++;!op(')');op(',')&&i++)a.push(ex(0));i++;return['f',w,a]}
  const x=ex(0);i++;return x;
 };
 const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
 const ex=p=>{let a=un();for(;op('%');i++)a=['p',a];for(;;){const o=ts[i]?.[5]||'',q='111233445'['=<>&+-*/^'.indexOf(o[0])]|0;if(q<=p)break;i++;a=['b',o,a,ex(q)]}return a};
 return[ex(0),rs];
};
const wb=text=>{
 const cells=new Map();
 for(const line of text.split('\n'))if(line){
  const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)&31,r=+ref.slice(1),x={c,r,f:ref};
  if(s[0]==='=')[x.a,x.rs]=parse(s.slice(1));else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells.set(r*32+c,x);
 }
 const D2=new Map();
 for(const x of cells.values())if(x.a){const s=[];for(const q of x.rs)for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++){const y=cells.get(r*32+c);y?.a&&s.push(y)}D2.set(x,s)}
 const circ=new Set();
 for(const x of D2.keys()){const v=new Set(),s=[x];while(s.length){const y=s.pop();for(const z of D2.get(y))if(z===x)circ.add(x);else if(!v.has(z)){v.add(z);s.push(z)}}}
 const get=(c,r)=>{const x=cells.get(r*32+c);return!x?null:!x.a?x.v:circ.has(x)?G:x.v??(x.v=ev(x.a)??0)};
 let q;
 const N1=v=>typeof v==='number',S1=v=>typeof v==='string',B1=v=>typeof v==='boolean';
 const N=v=>N1(v)?v:v==null?0:e(v)?v:B1(v)?v?1:0:(q=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v))?q[2]?+q[1]/100:+q[1]:V;
 const T=v=>S1(v)?v:v===null?'':e(v)?v:B1(v)?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
 const B=v=>B1(v)?v:e(v)?v:v==null?false:N1(v)?v!==0:(q=v.toUpperCase())==='TRUE'?true:q==='FALSE'?false:V;
 const rk=v=>N1(v)?0:S1(v)?1:2;
 const ord=(a,b)=>{a=a??(N1(b)?0:S1(b)?'':false);b=b??(N1(a)?0:S1(a)?'':false);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const l=a.toLowerCase(),u=b.toLowerCase();return l<u?-1:l>u?1:0}return a<b?-1:a>b?1:0};
 const fin=x=>isFinite(x)?x:U;
 const W=(a,l,h)=>a.length<l||a.length>h;
 const R=n=>n[0]==='g'?n[1]:null;
 const all=x=>{const o=[];for(let r=x.r1;r<=x.r2;r++)for(let c=x.c1;c<=x.c2;c++)o.push(get(c,r));return o};
 const nums=a=>{const o=[];for(const n of a){const x=R(n);for(const v of x?all(x):[N(ev(n))]){if(e(v))return v;if(!x||N1(v))o.push(v)}}return o};
 const look=(v,l,t)=>{let f=-1;for(const[k,x]of l.entries()){if(x==null||e(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
 const Z=v=>e(v)?v:Math.trunc(v);
 const H=x=>Z(N(ev(x)));
 const ag=(a,d)=>{const x=nums(a);if(e(x))return x;const s=x.reduce((s,y)=>s+y,0);return d?x.length?fin(s/x.length):D:fin(s)};
 const ex2=(a,h)=>{const x=nums(a);return e(x)?x:x.length?Math[h?'max':'min'](...x):0};
 const side=(a,l)=>{if(W(a,1,2))return V;const t=T(ev(a[0]));if(e(t))return t;const n=a[1]?H(a[1]):1;if(e(n))return n;if(n<0)return V;return l?t.slice(0,n):n?t.slice(-n):''};
 const part=(a,k)=>{if(W(a,1,1))return V;let n=N(ev(a[0]));if(e(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const F={
  SUM:a=>ag(a),AVERAGE:a=>ag(a,1),MIN:a=>ex2(a,0),MAX:a=>ex2(a,1),
  COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q){for(const v of all(q))n+=N1(v)}else{const v=ev(x);n+=N1(v)||B1(v)||S1(v)&&!e(N(v))}}return n},
  IF:a=>{if(W(a,2,3))return V;const c=B(ev(a[0]));return e(c)?c:c?ev(a[1]):a.length>2?ev(a[2]):false},
  VLOOKUP:a=>{if(W(a,3,4))return V;const v=ev(a[0]);if(e(v))return v;if(v===null)return A;const q=R(a[1]);if(!q)return V;const c=H(a[2]);if(e(c))return c;const p=a.length>3?B(ev(a[3])):true;if(e(p))return p;if(c<1)return V;if(c>q.c2-q.c1+1)return J;const k=look(v,all({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),p?1:0);return k<0?A:get(q.c1+c-1,q.r1+k)},
  INDEX:a=>{if(W(a,2,3))return V;const q=R(a[0]);if(!q)return V;let r=H(a[1]);if(e(r))return r;let c=1;if(a.length>2){c=H(a[2]);if(e(c))return c}else if(q.r1===q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return J;return get(q.c1+c-1,q.r1+r-1)},
  MATCH:a=>{if(W(a,2,3))return V;const v=ev(a[0]);if(e(v))return v;if(v===null)return A;const q=R(a[1]);if(!q)return V;let t=1;if(a.length>2){t=H(a[2]);if(e(t))return t;t=Math.sign(t)}if(q.r1!==q.r2&&q.c1!==q.c2)return A;const k=look(v,all(q),t);return k<0?A:k+1},
  CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q?all(q):[ev(x)]){const t=T(v);if(e(t))return t;s+=t}}return s},
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>{if(W(a,1,1))return V;const t=T(ev(a[0]));return e(t)?t:t.length},
  DATE:a=>{if(W(a,3,3))return V;const y=H(a[0]),m=H(a[1]),d=H(a[2]);if(e(y))return y;if(e(m))return m;if(e(d))return d;if(y<1900||y>9999)return U;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s<61||s>2958465?U:s},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
 };
 function bin(o,a,b){
  if(o==='&'){const s=T(a);if(e(s))return s;const t=T(b);return e(t)?t:s+t}
  if('=<>'.includes(o[0])){if(e(a))return a;if(e(b))return b;const r=ord(a,b);return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0}
  const x=N(a);if(e(x))return x;const y=N(b);if(e(y))return y;
  if(o==='/')return y===0?D:fin(x/y);
  if(o==='^'){if(!x){if(!y)return U;if(y<0)return D}return fin(x**y)}
  return fin(o==='+'?x+y:o==='-'?x-y:x*y);
 }
 const ev=n=>{
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='g')return n[2]?get(n[1].c1,n[1].r1):V;
  if(k==='m')return M;
  if(k==='n'){if(n[1]==='+')return ev(n[2]);const x=N(ev(n[2]));return e(x)?x:-x||0}
  if(k==='p'){const x=N(ev(n[1]));return e(x)?x:x/100||0}
  if(k==='f'){const f=F[n[1]];return f?f(n[2]):M}
  return bin(n[1],ev(n[2]),ev(n[3]));
 };
 const fmt=v=>e(v)?v.e:S1(v)?JSON.stringify(v):B1(v)?v?'TRUE':'FALSE':''+(v||0);
 return[...cells.values()].filter(x=>x.a).map(x=>`${x.f}\t${fmt(get(x.c,x.r))}\n`).join('');
};
for(const id of fs.readdirSync(I)){const o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
