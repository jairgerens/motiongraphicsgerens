// Rinde la capa de texto (PNG transparente) de cada ruta. uso: node texto.js <ruta> <salida>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [,,ruta,out,fmt='post']=process.argv, story=fmt==='story', HH=story?1920:1350;
const logo=fs.readFileSync(path.join(__dirname,'../logo/escalera_tinta.svg'),'utf8');
const font=fs.readFileSync(path.join(__dirname,'../fonts/newsreader-latin-standard-normal.woff2')).toString('base64');
const N='#1D2B40',R='#B32A20';
const base=`@font-face{font-family:N;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}
*{margin:0;box-sizing:border-box}body{width:1080px;height:${HH}px;position:relative;font-family:N;color:${N};font-optical-sizing:none;font-kerning:normal;-webkit-font-smoothing:antialiased}
h1{position:absolute;left:84px;top:84px;font-weight:400;font-variation-settings:'opsz' 60;font-size:98px;line-height:.98;letter-spacing:-.022em;white-space:nowrap}
h1 b{font-weight:760;display:block;margin-top:.1em}
.pie{position:absolute;left:88px;bottom:86px;font-variation-settings:'opsz' 24}
.baj{font-size:39px;line-height:1.2;font-weight:460;letter-spacing:-.008em}
.fir{font-size:27px;font-weight:460;margin-top:26px;letter-spacing:0}`;
// firma: la bajada usa la receta del logotipo (350 · 500 · 800, Tinta, mismo cuerpo y mismo ancho) y cierra con punto como él
const OJ=(process.env.OJ||'-5,-2,2,1,-2,0').split(',').map(Number); // ajuste óptico del borde izquierdo, línea por línea
const firma=`<style>h1 span,.baj span{display:block;position:relative}h1 .b{font-weight:760}h1 .c{margin-top:.1em;word-spacing:.05em}h1 i{font-style:normal;color:#A8231B}
.pie{left:84px;color:#141414}.baj{font-size:${process.env.CB||37.8}px;line-height:1.16;letter-spacing:-.008em;white-space:nowrap;width:max-content}
.baj .l{font-weight:350;font-variation-settings:'opsz' 30;letter-spacing:.006em}.baj .m{font-weight:500;font-variation-settings:'opsz' 72}.baj .n{font-weight:800;font-variation-settings:'opsz' 72;letter-spacing:-.014em}
.baj em{font-style:normal}.pie svg{display:block;width:320px;height:auto;margin-top:42px}${story?'h1{top:344px}.pie{bottom:396px}':''}
${OJ.map((o,k)=>(k<4?`h1 span:nth-child(${k+1})`:`.baj span:nth-child(${k-3})`)+`{left:${o}px}`).join('')}</style>
<h1><span>Que la Navidad</span><span>te devuelva las ganas.</span><span class="b c">Y el 2027</span><span class=b>les ponga fecha<i>.</i></span></h1>
<div class=pie><div class=baj><span class=l>Feliz Navidad</span><span><em class=m>y feliz </em><em class=n>Año Nuevo.</em></span></div>${logo}</div>`;
const pie=(b)=>`<div class=pie><div class=baj>${b}</div><div class=fir>Jair Barreto Prialé</div></div>`;
const head=`<h1>Que la Navidad<br>te devuelva las ganas.<b>Y el 2027<br>les ponga fecha.</b></h1>`;
const H={
 lapiz:firma,
 agenda:head+pie('Feliz Navidad<br>y feliz Año Nuevo.'),
 tipo:`<style>h1{font-size:151px;line-height:1.05;top:66px;left:80px;letter-spacing:-.034em}h1 span{display:block}</style><h1>`+
  ['Que la Navidad','te devuelva','las ganas.','Y el 2027','les ponga','fecha<i style="font-style:normal;color:'+R+'">.</i>'].map((t,i)=>`<span style="font-weight:${[230,320,420,540,670,800][i]}">${t}</span>`).join('')+`</h1>`
  +`<style>.pie{right:88px;display:flex;justify-content:space-between;align-items:baseline}.fir{margin:0}</style>`+pie('Feliz Navidad y feliz Año Nuevo.')
};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:HH}});
await p.setContent(`<style>${base}</style>${H[ruta]}`);await p.evaluate(()=>document.fonts.ready);
console.log(ruta,JSON.stringify(await p.evaluate(()=>['h1','h1 i','.baj','.baj .l','.baj .n','.pie svg'].filter(q=>document.querySelector(q)).map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [q,r.left,r.top,r.right,r.bottom].join(' ')}))));
await p.screenshot({path:out,omitBackground:true});await b.close()})();
