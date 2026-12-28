// One small WebGL sheet of paper, a cover, and gold specks. No library.
const VS=`
attribute vec2 a;               // 0..1 across the sheet
uniform vec4 uR;                // sheet x,y (spine-relative), w,h
uniform vec3 uB;                // book: spine x, top y, scale
uniform vec4 uC;                // curl: axis x, cos, sin, radius (radius<0: rigid board, uC.x=angle)
uniform vec4 uV;                // viewport w,h, perspective distance, lift
uniform vec2 uS;                // shadow: offset factor, on
varying vec2 vT;varying vec3 vN;varying float vZ;varying vec2 vP;
void main(){
  vec2 p=uR.xy+a*uR.zw;float z=0.;vec3 n=vec3(0.,0.,1.);
  if(uC.w<0.){float c=cos(uC.x),s=sin(uC.x);z=p.x*s;p.x*=c;n=vec3(-s,0.,c);}
  else{
    vec2 d=uC.yz;float r=uC.w,t=(p.x-uC.x)*d.x+(p.y-uR.w*.5)*d.y;
    if(t>0.){float f=min(t/r,3.14159265);float m=f<3.14159?r*sin(f):-(t-3.14159265*r);p+=d*(m-t);z=r*(1.-cos(f));n=vec3(-sin(f)*d,cos(f));}
  }
  z+=uV.w;vZ=z;
  if(uS.y>.5){p+=z*uS.x*vec2(.55,.4);z=uV.w+.7+uS.x;}
  p=uB.xy+p*uB.z;z*=uB.z;
  float w=(uV.z-z)/uV.z;vec2 q=(p-uV.xy*.5)/(uV.xy*.5);
  gl_Position=vec4(q.x,-q.y,-z/3000.*w,w);vT=a;vN=n;vP=uR.xy+a*uR.zw;
}`;
const FS=`
precision highp float;
uniform sampler2D uF,uK,uG,uM;  // front, back, grain, foil mask
uniform vec4 uO;                // material: 0 paper 1 board 2 film 3 flat colour ; time ; foil ; alpha
uniform vec2 uS;uniform vec4 uD;uniform vec2 uPx;
varying vec2 vT;varying vec3 vN;varying float vZ;varying vec2 vP;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  if(uS.y>.5){if(vZ<1.)discard;gl_FragColor=vec4(.075,.035,.02,1.)*uO.w*smoothstep(1.,26.,vZ);return;}
  if(uO.x>1.5){                 // the coffee comes apart, grain by grain
    vec4 c=texture2D(uF,vT);vec2 g=floor(vT*uPx/uD.w);float r=length((g*uD.w-uD.xy))/uD.z;
    float k=uO.y*1.75-(r*.75+h(g)*.6);if(k>.12)discard;
    vec3 au=vec3(.95,.72,.34);c.rgb=mix(c.rgb,au*c.a,smoothstep(-.12,.02,k)*.85);gl_FragColor=c;return;}
  vec3 n=normalize(vN);bool f=gl_FrontFacing;if(!f)n=-n;
  vec3 L=normalize(vec3(-.55,-.35,.78));vec3 c;
  if(uO.x<.5){c=f?texture2D(uF,vT).rgb:texture2D(uK,vec2(1.-vT.x,vT.y)).rgb;
    float e=dot(n,L)/L.z;c*=mix(vec3(.50,.36,.27),vec3(1.),clamp(.5+e*.5,0.,1.))*(1.+max(e-1.,0.)*.05);
  }else{
    if(!f){c=texture2D(uK,vec2(1.-vT.x,vT.y)).rgb;c*=mix(vec3(.50,.36,.27),vec3(1.),clamp(.5+.5*dot(n,L)/L.z,0.,1.));}
    else{
      vec2 u=vP/150.;float e=1./256.;float a=texture2D(uG,u).r,b=texture2D(uG,u+vec2(e,0.)).r,d=texture2D(uG,u+vec2(0.,e)).r;
      float foil=texture2D(uM,vT).a;
      float hinge=smoothstep(0.,7.,abs(vP.x-20.));float ed=min(min(vP.y+uD.y,uD.x-vP.x),uD.z-uD.y-vP.y);
      vec3 m=normalize(n+vec3(a-b,a-d,0.)*(.9*(1.-foil*.75))+vec3((1.-hinge)*sign(vP.x-20.)*-.35,0.,0.));
      float df=max(dot(m,L),0.)/L.z;vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(m,H),0.),26.);
      c=vec3(.106,.262,.214)*(.30+.72*df)+vec3(.10,.12,.10)*sp*.55;
      c*=mix(.72,1.,hinge)*mix(.8,1.,smoothstep(0.,3.,ed));
      float on=smoothstep(0.,.25,uO.z*1.3-h(floor(vT*uPx/2.))*.6-vT.y*.0-.15);
      float sw=.5+.5*sin(vP.x*.011-vP.y*.006+vN.x*5.+.8);
      vec3 au=mix(vec3(.60,.39,.15),vec3(.99,.83,.52),sw*.75+.25*df*a);
      c=mix(c,au,foil*on);
    }
  }
  float al=uO.w;
  if(al<1.&&h(floor(vT*uPx/2.4))>al)discard;
  gl_FragColor=vec4(c,1.);
}`;
const DV=`
attribute vec4 a;attribute vec4 b;  // from xy, to xy ; seed, delay, size, tone
uniform vec4 uV;uniform vec2 uT;varying vec3 vC;varying float vA;
void main(){
  float t=clamp((uT.x-b.y*.3)/.7,0.,1.);float e=t*t*(3.-2.*t);float s=b.x*6.283;
  float arc=sin(3.14159*t);
  vec2 p=mix(a.xy,a.zw,e);
  p+=arc*vec2(sin(s+t*3.4+p.y*.012),cos(s*1.7+t*2.6+p.x*.012))*(14.+34.*b.x)+vec2(0.,-arc*(18.+50.*fract(b.x*7.)));
  gl_Position=vec4(p.x/uV.x*2.-1.,1.-p.y/uV.y*2.,-.9,1.);
  float tw=.62+.38*sin(s*9.+t*(16.+10.*b.x));
  vC=mix(mix(vec3(.92,.80,.63),vec3(.80,.55,.33),b.w),mix(vec3(.72,.47,.17),vec3(1.,.86,.55),tw),smoothstep(0.,.35,t));
  vA=step(.001,t)*(t<1.?1.:1.-smoothstep(0.,1.,uT.y));
  gl_PointSize=b.z*uT.y*0.+b.z*(1.+.9*arc)*uV.z;
}`;
const DF=`precision mediump float;varying vec3 vC;varying float vA;void main(){vec2 q=gl_PointCoord-.5;if(vA<=0.||dot(q,q)>.25)discard;gl_FragColor=vec4(vC,1.)*vA;}`;

export function makeGL(cv){
  const g=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
  if(!g)return null;
  const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}
    g.linkProgram(p);const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return{p,u,a:n=>g.getAttribLocation(p,n)}};
  const S=prog(VS,FS),P=prog(DV,DF);
  const NX=96,NY=28,V=[],I=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)V.push(i/NX,j/NY);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*(NX+1)+i;I.push(k,k+NX+1,k+1,k+1,k+NX+1,k+NX+2)}
  const vb=g.createBuffer(),ib=g.createBuffer(),db=g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),g.STATIC_DRAW);
  let W=1,H=1,R=1,dn=0;const D=1900,none=g.createTexture();
  g.bindTexture(g.TEXTURE_2D,none);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  return{
    g,
    tex(src,t,rep){t=t||g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
      const w=rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(rep){g.generateMipmap(g.TEXTURE_2D)}g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,rep?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);return t},
    size(w,h,r){W=w;H=h;R=r;const a=Math.round(w*r),b=Math.round(h*r);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}g.viewport(0,0,a,b)},
    clear(){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)},
    // o: rect,book,curl,mat,front,back,grain,foilTex,foil,alpha,lift,shadow,d,px,t
    sheet(o){
      g.useProgram(S.p);const u=S.u;g.bindBuffer(g.ARRAY_BUFFER,vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);
      const a=S.a('a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      g.uniform4fv(u.uR,o.rect);g.uniform3fv(u.uB,o.book);g.uniform4fv(u.uC,o.curl);g.uniform4f(u.uV,W,H,D,o.lift||0);
      g.uniform4fv(u.uD,o.d||[0,0,0,1]);g.uniform2fv(u.uPx,o.px||[o.rect[2],o.rect[3]]);
      [['uF',o.front],['uK',o.back],['uG',o.grain],['uM',o.foilTex]].forEach(([n,t],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t||none);g.uniform1i(u[n],i)});
      if(o.alpha!==0){g.uniform2f(u.uS,0,0);g.uniform4f(u.uO,o.mat||0,o.t||0,o.foil||0,o.alpha??1);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0)}
      if(o.shadow)for(const k of[-.17,-.12,-.08,-.04,0,.06,.13,.21,.31,.43,.57]){g.uniform2f(u.uS,k,1);g.uniform4f(u.uO,0,0,0,o.shadow);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0)}
    },
    setDust(f){dn=f.length/8;g.bindBuffer(g.ARRAY_BUFFER,db);g.bufferData(g.ARRAY_BUFFER,f,g.STATIC_DRAW)},
    dust(t,out){g.useProgram(P.p);g.bindBuffer(g.ARRAY_BUFFER,db);const a=P.a('a'),b=P.a('b');g.enableVertexAttribArray(a);g.enableVertexAttribArray(b);g.vertexAttribPointer(a,4,g.FLOAT,false,32,0);g.vertexAttribPointer(b,4,g.FLOAT,false,32,16);
      g.uniform4f(P.u.uV,W,H,R,0);g.uniform2f(P.u.uT,t,out);g.disable(g.DEPTH_TEST);g.drawArrays(g.POINTS,0,dn);g.enable(g.DEPTH_TEST);g.disableVertexAttribArray(b)}
  };
}
