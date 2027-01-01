/** The doorway on the first page. Z = (shape of the phone picture, shape of the desk picture, how pointed the arch is, how far the picture is lifted). On a phone the doorway is short, so the arch is rounder and the picture sits higher: the names of a world stay inside it.
     Worlds are seen through a cusped arch; scrolling walks through it, and one world melts into the next. Plain WebGL2, no library. Scrolling stays the browser's own: this only reads it. */
export interface Door {
  stop: () => void
  nudge: (by: number) => void
}
const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`
const FRAG = `#version 300 es
precision highp float;
uniform vec2 R,C,H,P;uniform float T,M,W,G,L;uniform sampler2D A0,A1,B0,B1;uniform vec4 Z;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float arch(vec2 p,vec2 b,float k){float sp=b.y-sqrt(1.+2.*k)*b.x;p.x=abs(p.x);vec2 c=vec2(-k*b.x,sp);float r=(1.+k)*b.x,d;
 if(p.y>sp){vec2 q=p-c;float a=atan(q.y,q.x);d=length(q)-r+abs(sin(a*6.6))*b.x*.085;}else d=p.x-b.x;
 return max(d,-(p.y+b.y));}
vec3 rim(float t){vec3 a=vec3(1.,.85,.24),b=vec3(1.,.5,.25),c=vec3(1.,.3,.5),d=vec3(.7,.4,1.);t=fract(t)*4.;return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):t<3.?mix(c,d,t-2.):mix(d,a,t-3.);}
vec2 cover(vec2 u,float box,float img){vec2 s=box>img?vec2(1.,img/box):vec2(box/img,1.);return (u-.5)*s+.5;}
void main(){vec2 f=vec2(gl_FragCoord.x,gl_FragCoord.y),p=f-C;float px=min(H.x,R.x*.5);
 float d=arch(p,H,Z.z);float wob=(fb(p/px*2.4+T*.18)-.5);
 vec2 lo=max(C-H,vec2(0.)),hi=min(C+H,R);vec2 box=hi-lo;vec2 u=(f-lo)/box;float ar=box.x/box.y;
 float e=fb(u*vec2(ar,1.)*3.2+T*.05)*.62+length((u-.5)*vec2(ar,1.))*.5;float m=M*1.5-.22,edge=smoothstep(m-.10,m+.04,e);float hot=exp(-abs(e-m)*17.)*step(.004,M)*step(M,.996);
 vec2 push=(vec2(fb(u*5.+T*.2),fb(u*5.-T*.2+9.))-.5)*hot*.16+P*.012*(1.-G*.4);vec2 ua=cover((u-.5)*(.97-.05*M)+.5+push,ar,Z.x),va=cover((u-.5)*(.97-.05*M)+.5+push,ar,Z.y),ub=cover((u-.5)*(1.03-.06*M)*.97+.5-push,ar,Z.x),vb=cover((u-.5)*(1.03-.06*M)*.97+.5-push,ar,Z.y);
 vec2 sh=vec2(0.,Z.w*(1.-G));vec3 a=mix(texture(A0,ua-sh).rgb,texture(A1,va).rgb,W),b=mix(texture(B0,ub-sh).rgb,texture(B1,vb).rgb,W);vec3 c=mix(b,a,edge);vec3 g=rim(e*1.3+T*.06);c+=g*hot*.95;
 float in_=smoothstep(.8,-.8,d);float inner=exp(d/px*13.)*(1.-G);c=mix(c,c*.55+rim(atan(p.y,p.x)/6.283+T*.05)*.4,clamp(inner,0.,1.)*.75);
 vec3 rc=rim(atan(p.y,p.x)/6.283+T*.05+wob*.25);float D=max(d,0.)/px;float line=exp(-abs(d)/(px*.012));float glow=exp(-D*(3.3+wob*3.2))*.62+exp(-D*13.)*.5;glow*=mix(1.,.62,L);
 float ray=pow(max(0.,n(vec2(atan(p.y,p.x)*9.,T*.22))),2.2)*exp(-D*2.1)*.32*mix(1.,.5,L);float al=clamp(glow+ray,0.,1.)*(1.-in_)*(1.-G);vec3 oc=rc*al;float la=line*(1.-G);
 vec3 col=c*in_+oc;float alpha=in_+al;col=mix(col,mix(rc,vec3(1.,.97,.9),.45),la*.92);alpha=max(alpha,la*.92);
 col+=(h(f+T)-.5)*.012*alpha;o=vec4(col,clamp(alpha,0.,1.));}`
export interface Src {
  top: string
  wide?: string
}
export function door(
  canvas: HTMLCanvasElement,
  section: HTMLElement,
  slot: HTMLElement,
  src: Src[],
  on: (i: number, grow: number) => void,
): Door | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!gl) return null
  const sh = (t: number, s: string) => {
      const x = gl.createShader(t)!
      gl.shaderSource(x, s)
      gl.compileShader(x)
      return x
    },
    pr = gl.createProgram()!
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(pr))
    return null
  }
  gl.useProgram(pr)
  gl.bindVertexArray(gl.createVertexArray())
  const U = Object.fromEntries(
    ['R', 'C', 'H', 'P', 'T', 'M', 'W', 'G', 'L', 'A0', 'A1', 'B0', 'B1', 'Z'].map((k) => [
      k,
      gl.getUniformLocation(pr, k),
    ]),
  )
  ;['A0', 'A1', 'B0', 'B1'].forEach((k, i) => gl.uniform1i(U[k], i))
  const N = src.length,
    wide = innerWidth > 760,
    tex: Record<string, WebGLTexture | null> = {}
  let ready = 0
  const load = async (url: string) => {
    if (url in tex) return
    tex[url] = null
    try {
      const i = new Image()
      i.src = url
      await i.decode()
      if (dead) return
      const t = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i)
      for (const [a, b] of [
        [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT],
        [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b)
      tex[url] = t
      ready++
    } catch {
      delete tex[url]
    }
  }
  let dead = false,
    raf = 0,
    seen = true,
    W = 0,
    H = 0,
    dpr = 1,
    rest = { x: 0, y: 0, w: 1, h: 1 },
    off = 0,
    offT = 0,
    pos = 0,
    last = 0,
    lastMove = 0,
    lastAuto = performance.now(),
    px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    told = '',
    lastS = -1,
    down: { x: number; o: number } | null = null
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, wide ? 1.5 : 1.75)
    W = canvas.clientWidth
    H = canvas.clientHeight
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    const s = slot.getBoundingClientRect(),
      c = canvas.getBoundingClientRect()
    rest = { x: s.left - c.left + s.width / 2, y: s.top - c.top + s.height / 2, w: s.width / 2, h: s.height / 2 }
  }
  const smooth = (a: number, b: number, x: number) => {
      const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
      return k * k * (3 - 2 * k)
    },
    mod = (i: number) => ((i % N) + N) % N
  const frame = (now: number) => {
    raf = 0
    if (dead || !seen) return
    const dt = Math.min(50, now - last) / 1000
    last = now
    const r = section.getBoundingClientRect(),
      long = r.height - H,
      s = Math.min(1, Math.max(0, -r.top / long)),
      g = smooth(0, 0.24, s),
      raw = Math.max(0, (s - 0.26) / 0.74) * Math.max(0, N - 1)
    if (Math.abs(s - lastS) > 0.0004) {
      lastMove = now
      lastS = s
    }
    if (s > 0.02 || down) lastAuto = now
    if (now - lastAuto > 3600 && ready > 1) {
      offT = Math.round(offT) + 1
      lastAuto = now
    }
    const goal = down || now - lastMove < 260 ? raw + offT : Math.round(raw + offT)
    off = goal
    pos += (off - pos) * (1 - Math.exp(-dt * (down ? 14 : 5.2)))
    const i = Math.floor(pos + 1e-4),
      fr = Math.max(0, pos - i),
      m = smooth(0.12, 0.88, fr),
      a = src[mod(i)],
      b = src[mod(i + 1)]
    for (const k of [0, 1, 2, -1]) {
      const x = src[mod(i + k)]
      if (k < 1 || ready > 0) {
        load(x.top)
        if (x.wide && wide && (g > 0.02 || ready > 2)) load(x.wide)
      }
    }
    const ta = tex[a.top],
      tb = tex[b.top] ?? ta,
      wa = (wide && a.wide && tex[a.wide]) || ta,
      wb = (wide && b.wide && tex[b.wide]) || tb
    px += (tx - px) * 0.06
    py += (ty - py) * 0.06
    const near = Math.round(pos),
      say = mod(near) + ':' + g.toFixed(2)
    if (say !== told) {
      told = say
      on(mod(near), g)
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (ta && tb) {
      // from its place on the page to larger than the screen
      const e = g * g * (3 - 2 * g),
        big = Math.max(W * 0.5, 1) * 1.14,
        w = rest.w + (big - rest.w) * e + e * e * W * 0.05,
        top = rest.h + (H * 0.5 + big * 1.95 + 60 - rest.h) * e,
        cx = rest.x + (W / 2 - rest.x) * e,
        bottomNow = rest.y + rest.h + (H + 40 - rest.y - rest.h) * e,
        topNow = rest.y - rest.h - (top - rest.h) * e * 1.02
      gl.uniform2f(U.R, canvas.width, canvas.height)
      gl.uniform2f(U.C, cx * dpr, (H - (topNow + bottomNow) / 2) * dpr)
      gl.uniform2f(U.H, w * dpr, ((bottomNow - topNow) / 2) * dpr)
      gl.uniform2f(U.P, px, py)
      gl.uniform1f(U.T, now / 1000)
      gl.uniform1f(U.M, m)
      gl.uniform1f(U.W, wide && wa !== ta ? smooth(0.25, 0.75, g) : 0)
      gl.uniform1f(U.G, smooth(0.55, 1, g))
      gl.uniform1f(U.L, document.documentElement.dataset.theme === 'light' ? 1 : 0)
      gl.uniform4f(U.Z, 0.5, 1.6, wide ? 0.42 : 0.1, wide ? 0 : 0.045)
      ;[ta, wa, tb, wb].forEach((t, k) => {
        gl.activeTexture(gl.TEXTURE0 + k)
        gl.bindTexture(gl.TEXTURE_2D, t!)
      })
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.dataset.on = '1'
    }
    raf = requestAnimationFrame(frame)
  }
  const wake = () => {
    if (!raf && !dead && seen && !document.hidden) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  const move = (e: PointerEvent) => {
    tx = e.clientX / innerWidth - 0.5
    ty = 0.5 - e.clientY / innerHeight
    if (down) {
      offT = down.o - (e.clientX - down.x) / Math.max(180, rest.w * 1.6)
      canvas.dataset.drag = Math.abs(e.clientX - down.x) > 6 ? '1' : ''
    }
  }
  const press = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest('a,button')) return
      down = { x: e.clientX, o: offT }
    },
    lift = () => {
      if (down) {
        const by = offT - down.o
        offT = down.o + (Math.abs(by) < 0.12 ? 0 : Math.sign(by) * Math.max(1, Math.round(Math.abs(by))))
        down = null
        lastMove = 0
      }
    }
  const o = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      wake()
    }),
    ro = new ResizeObserver(() => {
      size()
      wake()
    })
  o.observe(section)
  ro.observe(canvas)
  ro.observe(slot)
  size()
  document.fonts?.ready.then(() => {
    if (!dead) size()
  })
  const lost = (e: Event) => e.preventDefault(),
    stage = canvas.parentElement!
  canvas.addEventListener('webglcontextlost', lost)
  addEventListener('pointermove', move, { passive: true })
  stage.addEventListener('pointerdown', press)
  addEventListener('pointerup', lift)
  addEventListener('pointercancel', lift)
  document.addEventListener('visibilitychange', wake)
  wake()
  return {
    nudge: (by) => {
      offT = Math.round(offT) + by
      lastAuto = performance.now() + 4000
    },
    stop: () => {
      dead = true
      cancelAnimationFrame(raf)
      o.disconnect()
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      removeEventListener('pointermove', move)
      stage.removeEventListener('pointerdown', press)
      removeEventListener('pointerup', lift)
      removeEventListener('pointercancel', lift)
      document.removeEventListener('visibilitychange', wake)
      Object.values(tex).forEach((t) => t && gl.deleteTexture(t))
      gl.deleteProgram(pr)
    },
  }
}
