/* Bộ dựng hình 3D (WebGL2, không dùng thư viện ngoài).
   Ba lớp lồng nhau: khối đá -> phá thô -> tượng. Hai "đường đục" chạy từ trên xuống
   quyết định lớp nào lộ ra ở mỗi độ cao. */
(function () {
  'use strict';
  const COMMON = `
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  uniform float uLo,uHi;
  float edge(vec3 p){return p.y+(ns(p*vec3(5.,3.,5.))-.5)*.13+(ns(p*17.)-.5)*.04;}
  void cut(vec3 p){float e=edge(p);if(e<uLo||e>=uHi)discard;}`;
  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aP; layout(location=1) in vec4 aN;
  uniform mat4 uVP,uM,uL; out vec3 vO,vW,vN; out float vA; out vec4 vS;
  void main(){ vO=vec3(-.75,-.15,-.65)+aP*vec3(1.5,3.1,1.3); vec4 w=uM*vec4(vO,1.); vW=w.xyz; vN=mat3(uM)*aN.xyz; vA=aN.w; vS=uL*w; gl_Position=uVP*w; }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vO,vW,vN; in float vA; in vec4 vS; out vec4 o;
  uniform mat4 uM; uniform vec3 uEye,uSun; uniform float uKind,uPolish; uniform sampler2DShadow uSh; uniform sampler2D uMark;
  ${COMMON}
  float sh(){ vec3 p=vS.xyz/vS.w*.5+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 1.; p.z-=.0022; float s=0.; const float t=1./1536.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*t*1.3,p.z)); return s/9.; }
  void main(){
    cut(vO);
    vec3 n=normalize(vN); float ao=vA, rough=1.; vec3 P=vO;
    vec3 alb=vec3(.9,.915,.925);
    float vein=ns(P*vec3(2.2,1.3,2.2)+ns(P*4.)*1.6); vein=smoothstep(.055,.0,abs(vein-.5)); 
    alb=mix(alb,vec3(.68,.72,.76),vein*.16);
    alb*=.965+.07*ns(P*9.);
    if(uKind>.5&&uKind<1.5){ // phá thô: mặt phẳng lớn, vết đục song song
      n=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(n,uEye-vW)<0.)n=-n;
      float a=P.y*58.+P.x*34.+ns(P*3.)*7.; n=normalize(n+mat3(uM)*vec3(.3,.6,.1)*sin(a)*.17+(ns(P*40.)-.5)*.22);
      alb*=.94; ao=mix(1.,ao,.8);
    }
    if(uKind>1.5){
      vec3 b=vec3(ns(P*34.),ns(P*34.+7.),ns(P*34.+13.))-.5; n=normalize(n+b*.17+(vec3(ns(P*90.),ns(P*90.+3.),ns(P*90.+5.))-.5)*.13);
      float rind=smoothstep(.40,.56,P.x+(ns(P*3.1)-.5)*.34+(ns(P*11.)-.5)*.1);
      alb=mix(alb*.95,mix(vec3(.66,.43,.24),vec3(.80,.62,.42),ns(P*8.)),rind*.85);
      vec2 uv=vec2((P.x+.5)/.8,(P.y-.3)/.62); 
      if(P.z>.25&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){ float m=textureLod(uMark,uv*vec2(1.,-1.)+vec2(0.,1.),0.).a*smoothstep(.12,.42,ns(P*28.)+.12); alb=mix(alb,vec3(.74,.085,.07),m*.92); }
    }
    if(!gl_FrontFacing&&uKind>.5){ // mặt cắt tại đường đục
      vec3 q=vW*9.; n=normalize(vec3(ns(q)-.5,1.15,ns(q+9.)-.5)); alb=vec3(.93,.945,.955); ao=.8; 
    }
    vec3 v=normalize(uEye-vW); float nl=dot(n,uSun), s=sh();
    float wrap=max((nl+.22)/1.22,0.); wrap*=wrap;
    vec3 sun=vec3(1.3,1.24,1.13)*wrap*mix(.0,1.,s*smoothstep(-.1,.15,nl)+.06);
    vec3 sky=mix(vec3(.37,.36,.37),vec3(.46,.54,.64),n.y*.5+.5)*mix(.28,1.,ao);
    vec3 fill=vec3(.13,.15,.2)*max(dot(n,normalize(vec3(-.9,.1,.5))),0.)*ao;
    vec3 c=alb*(sun*mix(.55,1.,ao)+sky*.92+fill);
    vec3 h=normalize(v+uSun); float pol=uKind<.5?uPolish:0.;
    float sp=pow(max(dot(n,h),0.),mix(14.,70.,pol))*mix(.05,.42,pol)*s;
    float fr=pow(1.-max(dot(n,v),0.),4.); c+=sp*vec3(1.,.97,.9)+fr*mix(.05,.2,pol)*vec3(.72,.85,1.)*ao;
    c=c/(1.+max(c-.72,0.)*.62); o=vec4(pow(max(c,0.),vec3(.92)),1.);
  }`;
  const SFS = `#version 300 es
  precision highp float; in vec3 vO; ${COMMON} void main(){cut(vO);}`;
  const GVS = `#version 300 es
  precision highp float; layout(location=0) in vec2 a; uniform mat4 uVP,uL; out vec3 w; out vec4 vS;
  void main(){w=vec3(a.x*3.2,0.,a.y*3.2);vS=uL*vec4(w,1.);gl_Position=uVP*vec4(w,1.);}`;
  const GFS = `#version 300 es
  precision highp float; precision highp sampler2DShadow; in vec3 w; in vec4 vS; out vec4 o; uniform sampler2DShadow uSh;
  void main(){ vec3 p=vS.xyz/vS.w*.5+.5; float s=0.; for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*.0024,p.z-.002)); s=1.-s/25.;
    float r=length(w.xz*vec2(1.,1.15)); float a=max(s*.34*smoothstep(3.1,1.2,r),.42*smoothstep(.95,.35,r)); o=vec4(vec3(.09,.16,.34)*a,a); }`;
  const CVS = `#version 300 es
  precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec4 iP; layout(location=2) in vec4 iR;
  uniform mat4 uVP; out vec3 w; out float k;
  void main(){ vec3 ax=normalize(iR.xyz); float c=cos(iR.w),s=sin(iR.w); vec3 q=aP*iP.w; q=q*c+cross(ax,q)*s+ax*dot(ax,q)*(1.-c); w=iP.xyz+q; k=iR.x; gl_Position=uVP*vec4(w,1.);}`;
  const CFS = `#version 300 es
  precision highp float; in vec3 w; in float k; out vec4 o; uniform vec3 uSun;
  void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))); float l=abs(dot(n,uSun)); vec3 c=mix(vec3(.9,.92,.94),vec3(.78,.6,.42),step(.86,k)); o=vec4(c*(.62+.5*l),1.);}`;
  const DVS = `#version 300 es
  precision highp float; layout(location=0) in vec4 a; layout(location=1) in float b; uniform mat4 uVP; uniform float uPx; out float v;
  void main(){gl_Position=uVP*vec4(a.xyz,1.);gl_PointSize=a.w*uPx/gl_Position.w;v=b;}`;
  const DFS = `#version 300 es
  precision highp float; in float v; out vec4 o; void main(){float r=length(gl_PointCoord-.5)*2.;float a=v*pow(max(1.-r,0.),1.6);o=vec4(vec3(.97,.98,1.)*a,a);}`;

  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const look = (e, t) => { const z = norm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = norm(cross([0, 1, 0], z)), y = cross(z, x), d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]); };
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

  window.taoTuong3D = function (canvas, data) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) return null;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
    };
    const P = { main: prog(VS, FS), sh: prog(VS, SFS), g: prog(GVS, GFS), c: prog(CVS, CFS), d: prog(DVS, DFS) };
    const buf = (d, t, u) => { const b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW); return b; };
    const mesh = m => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      buf(bytes(m.p)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
      buf(bytes(m.q)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 0, 0);
      const s = bytes(m.i), ix = new Uint32Array(m.t); let j = 0, pr = 0;
      for (let i = 0; i < m.t; i++) { let q = 0, f = 1, b; do { b = s[j++]; q += (b & 127) * f; f *= 128; } while (b & 128); pr += q & 1 ? -(q + 1) / 2 : q / 2; ix[i] = pr; }
      buf(ix, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { vao, n: m.t };
    };
    const M = { tuong: mesh(data.tuong), tho: mesh(data.tho), khoi: mesh(data.khoi) };

    const SZ = 1536, dt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dt);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);

    // chữ sơn đỏ trên khối đá, như thợ đánh dấu ở bãi đá
    const mk = document.createElement('canvas'); mk.width = 512; mk.height = 400; const x = mk.getContext('2d');
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#000'; x.lineWidth = 34;
    const L = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
    L(70, 70, 62, 318); L(206, 58, 200, 326); L(64, 200, 204, 184);
    L(306, 72, 300, 318); x.beginPath(); x.moveTo(292, 76); x.bezierCurveTo(500, 50, 500, 330, 288, 316); x.stroke(); x.lineWidth = 26; L(252, 200, 372, 188);
    x.lineWidth = 9; L(120, 330, 119, 372); L(330, 326, 331, 388);
    const mt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mk); gl.generateMipmap(gl.TEXTURE_2D);

    const gv = gl.createVertexArray(); gl.bindVertexArray(gv); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const NC = 170, ND = 60, cA = new Float32Array(NC * 8), dA = new Float32Array(ND * 5), chips = [], dust = [];
    for (let i = 0; i < NC; i++) chips.push({ s: 0 }); for (let i = 0; i < ND; i++) dust.push({ l: 0 });
    const cv = gl.createVertexArray(); gl.bindVertexArray(cv);
    const t = [[1, .6, .2], [-.9, .5, .6], [.1, -.8, .7], [-.1, .2, -1]], tri = [0, 1, 2, 0, 3, 1, 0, 2, 3, 1, 3, 2].flatMap(i => t[i]);
    buf(new Float32Array(tri)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const cb = buf(cA, 0, gl.DYNAMIC_DRAW); for (const k of [1, 2]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, (k - 1) * 16); gl.vertexAttribDivisor(k, 1); }
    const dv = gl.createVertexArray(); gl.bindVertexArray(dv); const db = buf(dA, 0, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
    gl.bindVertexArray(null);

    const sun = norm([-.62, .84, .95]), lv = look(sun.map((v, i) => v * 6 + (i === 1 ? 1.3 : 0)), [0, 1.3, 0]), S = 2.15;
    const LM = mul(new Float32Array([1 / S, 0, 0, 0, 0, 1 / S, 0, 0, 0, 0, -2 / 9, 0, 0, 0, -(10 + 1) / 9, 1]), lv);
    const R = Math.random;
    const st = { f1: 3.1, f2: 3.1, bong: 0, yaw: 0, zoom: 1, ox: 0, oy: 0, cao: 1.3, scale: 1 };
    let pf1 = null, pf2 = null, ci = 0, di = 0;
    const spawn = (y, n, rx, rz) => {
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, c = chips[ci = (ci + 1) % NC], big = R() < .16, px = Math.cos(a) * rx, pz = Math.sin(a) * rz;
        Object.assign(c, { x: px, y: y + (R() - .5) * .12, z: pz, vx: Math.cos(a) * (.4 + R() * 1.1), vy: .3 + R() * 1.5, vz: Math.sin(a) * (.4 + R() * 1.1), s: big ? .026 + R() * .026 : .008 + R() * .018, ax: R(), ay: R() - .5, az: R() - .5, r: R() * 6, w: (R() - .5) * 16, l: 2.6 });
        if (i % 4 === 0) { const d = dust[di = (di + 1) % ND]; Object.assign(d, { x: px * .9, y, z: pz * .9, vx: px * .45, vy: .08, vz: pz * .45, l: 1, r: .18 + R() * .25 }); }
      }
    };
    function step(h) {
      if (pf1 !== null && st.vun !== false) for (const [a, b, rx, rz] of [[pf1, st.f1, .56, .44], [pf2, st.f2, .42, .32]]) { const d = Math.abs(a - b); if (d > .0008 && b > .05 && b < 2.85) spawn(b, Math.min(6, Math.ceil(d * 90)), rx, rz); }
      pf1 = st.f1; pf2 = st.f2; let n = 0, m = 0;
      for (const c of chips) { if (c.s <= 0 || !(c.l > 0)) continue; c.l -= h; c.vy -= 6.2 * h; c.x += c.vx * h; c.y += c.vy * h; c.z += c.vz * h; c.r += c.w * h; if (c.y < .02) { c.y = .02; c.vy *= -.28; c.vx *= .6; c.vz *= .6; c.w *= .5; } cA.set([c.x, c.y, c.z, c.s * Math.min(1, c.l * 2.5), c.ax, c.ay, c.az, c.r], n++ * 8); }
      for (const d of dust) { if (!(d.l > 0)) continue; d.l -= h * .75; d.x += d.vx * h; d.y += d.vy * h; d.z += d.vz * h; d.r += h * .3; dA.set([d.x, d.y, d.z, d.r, Math.max(d.l, 0) * .2], m++ * 5); }
      return [n, m];
    }
    function size() {
      const d = Math.min(window.devicePixelRatio || 1, 1.75) * st.scale, w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    function draw(h) {
      size(); const [nc, nd] = step(h), W = canvas.width, H = canvas.height; if (!W || !H) return;
      const c = Math.cos(st.yaw), s = Math.sin(st.yaw), m = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
      const eye = [0, st.cao + .28, 8.2 / st.zoom], f = 1 / Math.tan(.2), a = W / H, zn = 1, zf = 30;
      const pr = new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, -st.ox, -st.oy, (zf + zn) / (zn - zf), -1, 0, 0, 2 * zf * zn / (zn - zf), 0]), vp = mul(pr, look(eye, [0, st.cao, 0]));
      const big = 99, layers = [[M.tuong, 0, st.f2, big], [M.tho, 1, st.f1, st.f2], [M.khoi, 2, -big, st.f1]].filter(l => l[3] > l[2] && !(l[1] && l[3] < -.2) && l[2] < 3.05);
      const go = (p) => { for (const [me, k, lo, hi] of layers) { gl.uniform1f(p.u.uLo, lo); gl.uniform1f(p.u.uHi, hi); if (p.u.uKind) gl.uniform1f(p.u.uKind, k); gl.bindVertexArray(me.vao); gl.drawElements(gl.TRIANGLES, me.n, gl.UNSIGNED_INT, 0); } };
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(P.sh.p); gl.uniformMatrix4fv(P.sh.u.uVP, false, LM); gl.uniformMatrix4fv(P.sh.u.uM, false, m); go(P.sh);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dt); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mt);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.g.p); gl.uniformMatrix4fv(P.g.u.uVP, false, vp); gl.uniformMatrix4fv(P.g.u.uL, false, LM); gl.uniform1i(P.g.u.uSh, 0); gl.depthMask(false); gl.bindVertexArray(gv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND);
      const q = P.main; gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.uVP, false, vp); gl.uniformMatrix4fv(q.u.uM, false, m); gl.uniformMatrix4fv(q.u.uL, false, LM); gl.uniform3fv(q.u.uEye, eye); gl.uniform3fv(q.u.uSun, sun); gl.uniform1f(q.u.uPolish, st.bong); gl.uniform1i(q.u.uSh, 0); gl.uniform1i(q.u.uMark, 1); go(q);
      if (nc) { gl.useProgram(P.c.p); gl.uniformMatrix4fv(P.c.u.uVP, false, vp); gl.uniform3fv(P.c.u.uSun, sun); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cA, 0, nc * 8); gl.bindVertexArray(cv); gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, nc); }
      if (nd) { gl.enable(gl.BLEND); gl.depthMask(false); gl.useProgram(P.d.p); gl.uniformMatrix4fv(P.d.u.uVP, false, vp); gl.uniform1f(P.d.u.uPx, H * f / 2); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dA, 0, nd * 5); gl.bindVertexArray(dv); gl.drawArrays(gl.POINTS, 0, nd); gl.depthMask(true); }
      gl.bindVertexArray(null);
    }
    return { st, draw, gl };
  };
})();
