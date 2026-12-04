import{E as e,L as t,M as n,N as r,P as i,_ as a,h as o,k as s,n as c,o as l,v as u}from"./three.module.YmngxLfQ.js";var d=12,f=420,p=4/3,m=1,h=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,g=`
uniform sampler2D photo;
uniform sampler2D thumb;
uniform sampler2D mask; // r: vidro (borda suave), g: vidro desfocado, b: área acesa
uniform sampler2D glow; // r: luz perto do vidro, g: luz larga (moldura e gabinete)

uniform mat3 toScreen;
uniform vec2 uvScale;
uniform vec2 uvOffset;
uniform float time;
uniform float noiseAmt;
uniform float roll;
uniform float hasThumb;
varying vec2 vUv;

float rand(vec2 c) {
  return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453);
}

// Amostra da thumb em coordenadas da tela (0..1, y para baixo), recortada em 4:3.
vec3 thumbAt(vec2 uv) {
  vec2 t = uv * uvScale + uvOffset;
  return texture2D(thumb, vec2(t.x, 1.0 - t.y)).rgb;
}

void main() {
  vec3 photoCol = texture2D(photo, vUv).rgb;

  // Pixel da foto -> coordenada dentro do vidro (homografia).
  vec2 p = vec2(vUv.x, 1.0 - vUv.y);
  vec3 s = toScreen * vec3(p, 1.0);
  vec2 suv = s.xy / s.z;
  vec3 m = texture2D(mask, vUv).rgb;
  float inside = m.r;
  // Perto da borda do vidro o desfocado fica em ~0.5; no meio, 1.
  float depth = smoothstep(0.42, 0.9, m.g);
  // Área acesa: o próprio contorno do vidro, recuado (segue o formato do tubo da foto).
  float raster = m.b;

  // Cor média da tela (para a luz que vaza na moldura).
  vec3 avg = (thumbAt(vec2(0.25, 0.25)) + thumbAt(vec2(0.75, 0.25)) + thumbAt(vec2(0.5, 0.5)) +
              thumbAt(vec2(0.25, 0.75)) + thumbAt(vec2(0.75, 0.75))) / 5.0;
  avg = mix(avg * hasThumb, vec3(0.45), noiseAmt);
  // Tubo não é luz contínua: oscila um pouco a cada quadro.
  float flicker = 0.9 + 0.1 * rand(vec2(time, 3.7));
  vec3 light = avg * flicker;

  vec3 col = photoCol;

  if (inside > 0.0) {
    // Curvatura do tubo (barril).
    vec2 cc = suv - 0.5;
    float d = dot(cc, cc);
    vec2 uv = 0.5 + cc * (1.0 + 0.1 * d);

    // Na troca de canal a imagem rola e as linhas tremem.
    vec2 ruv = uv;
    ruv.y = fract(ruv.y + roll);
    ruv.x += (rand(vec2(floor(uv.y * 90.0), time)) - 0.5) * 0.04 * noiseAmt;

    vec3 c;
    c.r = thumbAt(ruv + vec2(0.0018, 0.0)).r;
    c.g = thumbAt(ruv).g;
    c.b = thumbAt(ruv - vec2(0.0018, 0.0)).b;
    c *= hasThumb;

    // Chiado.
    float n = rand(floor(suv * vec2(240.0, 180.0)) + fract(time) * 17.0);
    c = mix(c, vec3(n * 0.85), noiseAmt);

    // Linhas de varredura, máscara de sombra, vinheta do tubo e granulado.
    c *= 0.78 + 0.22 * sin(uv.y * 220.0 * 3.14159);
    c *= 0.93 + 0.07 * sin(suv.x * 560.0 * 3.14159);
    c *= 1.0 - d * 1.2;
    c += (rand(suv * 731.0 + fract(time)) - 0.5) * 0.045;
    // A imagem só existe na área acesa; perto da borda dela o fósforo perde força.
    c = max(c, 0.0) * raster * mix(0.55, 1.0, smoothstep(0.55, 0.95, m.g));
    // Tubo escurece nas bordas do vidro.
    c *= mix(0.6, 1.0, depth);
    // Na margem entre a imagem e a borracha, só um brilho fraco do tubo ligado.
    c += avg * 0.035 * (1.0 - raster) * depth;

    // Os reflexos e a poeira do vidro da foto continuam por cima da imagem.
    // Reflexos fortes são comprimidos, para não lavarem a imagem.
    vec3 glass = photoCol / (1.0 + photoCol * 2.5);
    vec3 screenCol = c * 0.95 + glass * 0.6;
    col = mix(photoCol, screenCol, inside);
  }

  // Luz da tela na moldura e no gabinete: ilumina o plástico (cor da foto x luz)
  // e soma um brilho fraco, mais forte colado no vidro e caindo para fora.
  vec2 gl = texture2D(glow, vUv).rg;
  float near = (1.0 - inside) * gl.r;
  float far = (1.0 - inside) * gl.g;
  col += photoCol * light * (near * 3.2 + far * 1.2);
  col += light * (near * 0.2 + far * 0.045);

  // Por cima de tudo, como na abertura: grão de filme (troca a cada quadro, 12 fps)
  // e linhas de varredura bem leves, para a foto não ficar lisa.
  vec2 px = gl_FragCoord.xy;
  float grain = rand(floor(px / 1.5) + fract(time) * 31.0) - 0.5;
  col *= 1.0 + grain * 0.24;
  col += grain * 0.004;
  col *= 0.95 + 0.05 * sin(px.y * 3.14159 * 0.5);

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;function _(e){let t=e.reduce((e,[t])=>e+t,0)/4,n=e.reduce((e,[,t])=>e+t,0)/4,[[r,i],[o,s],[c,l],[u,d]]=e.map(([e,r])=>[t+(e-t)*m,n+(r-n)*m]),f=o-c,p=u-c,h=r-o+c-u,g=s-l,_=d-l,v=i-s+l-d,y=f*_-p*g,b=(h*_-p*v)/y,x=(f*v-h*g)/y;return new a().set(o-r+b*o,u-r+x*u,r,s-i+b*s,d-i+x*d,i,b,x,1).invert()}var v=.011;function y(e,t){let n=1024,r=Math.round(n/t),i=document.createElement(`canvas`);i.width=n,i.height=r;let a=i.getContext(`2d`);a.fillStyle=`#000`,a.fillRect(0,0,n,r);let o=new Path2D;return e.forEach(([e,t],i)=>i?o.lineTo(e*n,t*r):o.moveTo(e*n,t*r)),o.closePath(),a.globalCompositeOperation=`lighter`,{c:i,ctx:a,path:o,W:n}}function b(e){let t=new l(e);return t.minFilter=o,t.generateMipmaps=!1,t}function x(e,t){let{c:n,ctx:r,path:i,W:a}=y(e,t);r.filter=`blur(1.4px)`,r.fillStyle=`#f00`,r.fill(i),r.filter=`blur(${Math.round(a*.022)}px)`,r.fillStyle=`#0f0`,r.fill(i);let o=document.createElement(`canvas`);o.width=n.width,o.height=n.height;let s=o.getContext(`2d`);return s.fillStyle=`#00f`,s.fill(i),s.globalCompositeOperation=`destination-out`,s.lineWidth=a*v*2,s.lineJoin=`round`,s.stroke(i),r.filter=`blur(1px)`,r.drawImage(o,0,0),r.filter=`none`,b(n)}function S(e,t){let{c:n,ctx:r,path:i,W:a}=y(e,t);return r.filter=`blur(${Math.round(a*.03)}px)`,r.fillStyle=`#f00`,r.fill(i),r.filter=`blur(${Math.round(a*.085)}px)`,r.fillStyle=`#0f0`,r.fill(i),r.filter=`none`,b(n)}async function C(a){let l=window.matchMedia(`(pointer: coarse)`).matches,m=Math.min(window.devicePixelRatio||1,l?1.5:2),v=new c({canvas:a.canvas,antialias:!1,alpha:!1});v.setPixelRatio(m);let y=new t,b=e=>(e.colorSpace=n,e.minFilter=o,e.generateMipmaps=!1,e),C=new i({vertexShader:h,fragmentShader:g,uniforms:{photo:{value:null},thumb:{value:null},mask:{value:null},glow:{value:null},toScreen:{value:_(a.corners)},uvScale:{value:[1,1]},uvOffset:{value:[0,0]},time:{value:0},noiseAmt:{value:+!!a.animate},roll:{value:0},hasThumb:{value:0}}}),w=new s(2,2),T=new r,E=new u(w,C);E.frustumCulled=!1,T.add(E);let D=new e(-1,1,1,-1,0,1),O=()=>v.render(T,D),k=new Map,A=e=>(k.has(e)||k.set(e,y.loadAsync(a.images[e]).then(b)),k.get(e)),j=e=>{let t=e.image,n=t.width/t.height,r=C.uniforms;if(n>p){let e=p/n;r.uvScale.value=[e,1],r.uvOffset.value=[(1-e)/2,0]}else{let e=n/p;r.uvScale.value=[1,e],r.uvOffset.value=[0,(1-e)/2]}r.thumb.value=e,r.hasThumb.value=1},M=()=>{let e=a.host.clientWidth,t=a.host.clientHeight;e&&t&&v.setSize(e,t,!1)};M();let N=new ResizeObserver(()=>{M(),O()});N.observe(a.host);let P=-1,F=null,I=!1,L=e=>{A((e+1)%a.images.length),A(e).then(e=>{a.animate?(F=e,I=!1,P=performance.now()):(j(e),O())})},R=performance.now(),z=e=>{let t=C.uniforms;if(t.time.value=(e-R)/1e3,P>=0){let n=Math.min(1,(e-P)/f);t.noiseAmt.value=Math.sin(n*Math.PI)*.95,t.roll.value=(1-n)*.35,n>=.5&&!I&&F&&(j(F),I=!0),n>=1&&(P=-1,t.noiseAmt.value=0,t.roll.value=0)}O()},B=1e3/d,V=0,H=0,U=!1,W=e=>{H=requestAnimationFrame(W),e-V<82.33333333333333||(V=e-(e-V)%B,z(e))},[G,K]=await Promise.all([y.loadAsync(a.photo).then(b),A(0)]);C.uniforms.photo.value=G;let q=G.image,J=x(a.outline,q.width/q.height);C.uniforms.mask.value=J;let Y=S(a.outline,q.width/q.height);return C.uniforms.glow.value=Y,a.animate?(z(performance.now()),F=K,I=!1,P=performance.now()):(j(K),O()),{show:L,setActive(e){a.animate&&e!==U&&(U=e,V=0,U?H=requestAnimationFrame(W):cancelAnimationFrame(H))},dispose(){cancelAnimationFrame(H),N.disconnect(),G.dispose(),J.dispose(),Y.dispose(),k.forEach(e=>e.then(e=>e.dispose())),C.dispose(),w.dispose(),v.dispose()}}}export{C as createTvPhoto};