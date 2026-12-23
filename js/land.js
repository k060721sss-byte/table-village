/* 탁자위의 마을 — 땅 재질(풀·모래·길·물가) · 나무 탁자 · 풀과 꽃 */
'use strict';

/* ───────── 무늬 ───────── */
let detTex = null, woodT = null; // 한 번 만들어 계속 쓴다
// 네 칸짜리 이어지는 무늬: r 풀결, g 알갱이, b·a 큰 얼룩
function detailTex() {
  if (detTex) return detTex; const N = 256, d = new Uint8Array(N * N * 4), c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, N, N); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 2600; k++) { // 짧은 풀잎을 겹겹이
    const px = r() * N, py = r() * N, l = 7 + r() * 11, a = -Math.PI / 2 + (r() - .5) * 1.5, v = 40 + k / 2600 * 150 + r() * 50 | 0; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 1.1 + r() * 1.3;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (px + ox < -20 || px + ox > N + 20 || py + oy < -20 || py + oy > N + 20) continue; x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + Math.cos(a) * l * .5, py + oy + Math.sin(a) * l * .7, px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke(); }
  }
  const px = x.getImageData(0, 0, N, N).data, lat = sd => { const G = 8, g = Float32Array.from({ length: 1024 }, (_, k) => { const v = Math.sin(k * 127.1 + sd * 311.7) * 43758.5; return v - Math.floor(v); }); return (u, v, f) => { u *= f; v *= f; const a = Math.floor(u), b = Math.floor(v), q = u - a, w = v - b, e = q * q * (3 - 2 * q), h = w * w * (3 - 2 * w), at = (i, j) => g[((i % f + f) % f) + ((j % f + f) % f) * 32]; return (at(a, b) * (1 - e) + at(a + 1, b) * e) * (1 - h) + (at(a, b + 1) * (1 - e) + at(a + 1, b + 1) * e) * h; }; };
  const n1 = lat(1), n2 = lat(2), F = (n, u, v) => n(u, v, 4) * .5 + n(u, v, 8) * .28 + n(u, v, 16) * .15 + n(u, v, 32) * .07;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, u = i / N, v = j / N; d[k] = px[k]; d[k + 1] = 255 * clamp(.5 + (r() - .5) * .5 + (n1(u, v, 32) - .5) * .7, 0, 1); d[k + 2] = 255 * clamp((F(n1, u, v) - .5) * 1.7 + .5, 0, 1); d[k + 3] = 255 * clamp((F(n2, u, v) - .5) * 1.7 + .5, 0, 1); }
  return detTex = Object.assign(dataTex(d, N, N), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 2 });
}
function dataTex(d, w, h, srgb) { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
function woodTex() { // 가로로 이어지는 나뭇결 네 줄 (널판마다 다른 줄을 쓴다)
  if (woodT) return woodT; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  woodT = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#b98352'; x.fillRect(0, 0, w, h);
    for (let b = 0; b < 4; b++) {
      const y0 = b * 128, p = [r() * TAU, r() * TAU, r() * TAU], kx = r() * w, ky = y0 + 34 + r() * 60, f = (X, y) => { const dx = Math.min(Math.abs(X - kx), w - Math.abs(X - kx)), g = Math.exp(-dx * dx / 5200), q = y - ky; return y + Math.sin(X / w * TAU + p[0]) * 5 + Math.sin(X / w * TAU * 3 + p[1]) * 2.2 + Math.sign(q) * g * 15 * Math.exp(-q * q / 1500); };
      x.save(); x.beginPath(); x.rect(0, y0, w, 128); x.clip();
      for (let k = 0; k < 58; k++) { const y = y0 - 10 + k * 2.6 + r() * 2, d = r(); x.strokeStyle = d < .7 ? `rgba(84,46,18,${.07 + r() * .17})` : `rgba(255,222,170,${.05 + r() * .1})`; x.lineWidth = .7 + r() * 2.2; x.beginPath(); for (let X = -12; X <= w + 12; X += 12) X > -12 ? x.lineTo(X, f(X, y)) : x.moveTo(X, f(X, y)); x.stroke(); }
      const g = x.createRadialGradient(kx, ky, 1, kx, ky, 13); g.addColorStop(0, 'rgba(60,30,12,.75)'); g.addColorStop(.55, 'rgba(84,46,18,.4)'); g.addColorStop(1, 'rgba(84,46,18,0)'); x.fillStyle = g; if (b % 2 === 0) { x.save(); x.translate(kx, ky); x.scale(1.5, .7); x.translate(-kx, -ky); x.fillRect(kx - 20, ky - 20, 40, 40); x.restore(); }
      for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(70,38,16,${r() * .16})`; x.fillRect(r() * (w - 26), y0 + r() * 128, 4 + r() * 22, .8); } x.restore();
    }
  });
  woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; return woodT;
}
// 널판을 이어 붙인 나무: w 널판 너비, len 널판 길이(0이면 통판), c 색
function woodMat(w, len, c, gap = .5) {
  const m = new THREE.MeshLambertMaterial({ color: c }); const u = { uW: { value: woodTex() }, uP: { value: new THREE.Vector3(w, len, gap) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vWP;varying vec3 vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=mat3(modelMatrix)*normal;');
    s.fragmentShader = 'uniform sampler2D uW;uniform vec3 uP;varying vec3 vWP;varying vec3 vWN;\nfloat hw(float n){return fract(sin(n*127.1+3.7)*43758.5);}\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec3 an = abs(vWN); vec2 q = an.y > .62 ? vWP.xz : an.x > an.z ? vWP.zy : vWP.xy;
      float pl = floor(q.y / uP.x), h1 = hw(pl), sg = 0.; float dx = 1e3; if (uP.y > 0.) { float sx = q.x + h1 * uP.y; sg = floor(sx / uP.y); dx = min(fract(sx / uP.y), 1. - fract(sx / uP.y)) * uP.y; }
      float h2 = hw(pl * 7.3 + sg * 13.7), fy = fract(q.y / uP.x), dy = min(fy, 1. - fy) * uP.x, fw = length(fwidth(q));
      vec2 uv = vec2(q.x / (uP.x * 8.) + h2 * 5.3, (floor(h2 * 4.) + .03 + fy * .94) * .25);
      vec3 wc = textureGrad(uW, uv, dFdx(q) * vec2(1. / (uP.x * 8.), .235 / uP.x), dFdy(q) * vec2(1. / (uP.x * 8.), .235 / uP.x)).rgb * mix(.8, 1.14, h2);
      wc *= mix(.42, 1., smoothstep(uP.z * .3, uP.z + fw, min(dx, dy))); diffuseColor.rgb *= wc * 2.15;`);
  };
  m.customProgramCacheKey = () => 'wood'; return m;
}

/* ───────── 땅과 물 ───────── */
let terTA, terTB, terU;
function terMat() {
  terTA = dataTex(terA, W.GW, W.GH, true); terTB = dataTex(terB, W.GW, W.GH);
  const m = new THREE.MeshLambertMaterial({ emissiveMap: fireTex, emissive: 0xffffff });
  terU = { uA: { value: terTA }, uB: { value: terTB }, uDet: { value: detailTex() }, uGrid: { value: new THREE.Vector2(W.GW, W.GH) }, uTime: G_TIME, uSnow: G_SNOW };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, terU);
    s.vertexShader = 'varying vec3 vWP;varying vec3 vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;vWN=normal;');
    s.fragmentShader = `uniform sampler2D uA,uB,uDet;uniform vec2 uGrid;uniform float uTime,uSnow;varying vec3 vWP;varying vec3 vWN;float gW=0.;vec3 gR=vec3(0.);
      vec4 cub(sampler2D t,vec2 uv){vec2 s=uv*uGrid-.5,f=fract(s);s-=f;vec2 a=1.-f,f2=f*f,f3=f2*f,w0=a*a*a/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,s0=w0+w1,s1=w2+w3,p0=(s-.5+w1/s0)/uGrid,p1=(s+1.5+w3/s1)/uGrid;
        return (texture2D(t,p0)*s0.x+texture2D(t,vec2(p1.x,p0.y))*s1.x)*s0.y+(texture2D(t,vec2(p0.x,p1.y))*s0.x+texture2D(t,p1)*s1.x)*s1.y;}\n` + s.fragmentShader.replace('#include <map_fragment>', `
      vec2 P = vWP.xz; vec4 N1 = texture2D(uDet, P / 190.), N2 = texture2D(uDet, P / 71. + .37); float t = uTime;
      vec2 uvw = (P + (vec2(N1.b + N2.a * .7, N1.a + N2.b * .7) - .85) * 13.) / (uGrid * ${TS.toFixed(1)}); vec4 a = texture2D(uA, uvw), b = cub(uB, uvw);
      vec4 d1 = texture2D(uDet, P / 58.), d2 = texture2D(uDet, vec2(P.y, -P.x) / 41.); float bl = d1.r * .62 + d2.r * .38, gr = smoothstep(.12, .7, b.b + (d1.g - .5) * .25);
      vec3 c = a.rgb * (1. + (N1.b - .5) * .36 + (N2.a - .5) * .22);
      c = mix(c, c * vec3(1.16, 1.04, .66), smoothstep(.52, .8, N2.b) * gr * .4 * (1. - uSnow)); c = mix(c, c * vec3(.74, .92, .82), smoothstep(.55, .85, N1.a) * gr * .5);
      c *= mix(1. + (d1.g - .5) * .42, mix(.6 + bl * .86, .88 + bl * .26, uSnow), gr); // 풀결 또는 흙 알갱이
      float peb = smoothstep(.66, .74, d2.g) * b.a * (1. - gr); c = mix(c, vec3(.42, .37, .30), peb * .5);
      float sl = smoothstep(.10, .24, 1. - normalize(vWN).y) * step(.5, b.r); c = mix(c, vec3(.26, .225, .18) * (.75 + d1.g * .6), sl * .75 * (1. - uSnow * .5));
      float f = b.r + (d1.g - .5) * .006, sand = smoothstep(.625, .572, b.r + (N2.b - .5) * .05 + (d1.g - .5) * .03) * (1. - b.a * .5); c = mix(c, mix(vec3(.72, .58, .34), vec3(.80, .84, .88), uSnow * .7) * (.86 + d1.g * .3), sand * .92);
      if (uSnow > 0.) c = mix(c, vec3(1.02, 1.12, 1.2) * (.92 + d1.g * .16), uSnow * smoothstep(.2, .62, N1.b * .55 + N2.a * .45 + .12 - b.a * .3) * .8); // 쌓인 눈
      c *= mix(1., .58, smoothstep(.552, .508, f)); // 젖은 모래
      float pud = smoothstep(.34, .5, b.g + (N2.b - .5) * .2), wat = max(smoothstep(.503, .496, f), pud), dep = max(smoothstep(.47, .08, f), pud * .25);
      if (wat > 0.) {
        vec4 w1 = texture2D(uDet, P / 105. + vec2(t * .010, t * .006)), w2 = texture2D(uDet, P / 83. - vec2(t * .007, -t * .009) + .5);
        vec3 wc = mix(vec3(.17, .50, .50), vec3(.022, .155, .29), smoothstep(0., 1., dep + (w1.b - .5) * .18)); wc = mix(wc, c * vec3(.5, .8, .8), (1. - smoothstep(0., .22, dep)) * .55);
        float ca = smoothstep(.055, .0, abs(w1.b - w2.b)) * smoothstep(.055, .0, abs(w1.a - w2.a) - .06); wc += vec3(.10, .17, .17) * ca * (1. - dep * .6);
        float e = .5 - f, br = w1.a; float foam = pud > .5 ? 0. : smoothstep(.02, .006, e + (br - .5) * .022) * .85 + smoothstep(.007, .0, abs(e - .036 - .014 * sin(t * .7 + N1.b * 14.))) * smoothstep(.35, .7, w2.b) * .5;
        wc = mix(wc, vec3(.78, .88, .88), clamp(foam, 0., 1.)); wc = mix(wc, vec3(.50, .66, .74), uSnow * .4 * smoothstep(.75, .1, dep));
        c = mix(c, wc, wat); gW = wat; gR = vec3((w1.b + w2.a - 1.) * .55, 1., (w1.a + w2.b - 1.) * .55);
      }
      diffuseColor.rgb = c * mix(vec3(.70, .755, .77), vec3(1.), wat);`)
      .replace('#include <opaque_fragment>', `
      if (gW > 0.) {
        vec3 vd = normalize(vViewPosition), wn = normalize((viewMatrix * vec4(normalize(gR), 0.)).xyz), rf = reflect(-vd, wn); float fr = pow(1. - max(dot(wn, vd), 0.), 4.);
        #if NUM_DIR_LIGHTS > 0
          float sp = pow(max(dot(rf, directionalLights[0].direction), 0.), 70.); outgoingLight += directionalLights[0].color * sp * .28 * gW;
        #endif
        outgoingLight += vec3(.5, .66, .8) * (fr * .5 + .03) * (dot(ambientLightColor, vec3(.33)) + .15) * gW;
      }
      #include <opaque_fragment>`);
  };
  return m;
}

/* ───────── 풀 · 꽃 · 갈대 · 연잎 ───────── */
// 자리는 타일 번호로 정해져 늘 같다. 건물·길·불탄 자리에서는 사라진다
const DECO_CAP = { tuft: 1500, flower: 110, reed: 90, lily: 26 };
const hsh = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
function initDeco(R) { const w3 = world3; w3.deco = {}; for (const k in DECO_CAP) w3.deco[k] = ginst(R, k, DECO_CAP[k], k === 'lily' ? {} : { sway: k === 'reed' ? .02 : .03 }, k === 'reed'); }
function updDeco() {
  const w3 = world3; if (!w3 || !w3.deco) return; const D = w3.deco, n = { tuft: 0, flower: 0, reed: 0, lily: 0 }, { GW, GH } = W, win = !!seasonTint && seasonTint === TINT.winter, B = allB().map(b => [b.x, b.y, bR(b.kind) * 1.02]), big = W.n > 2600 ? .8 : 1.1;
  const FC = [0xffffff, 0xffd84a, 0xf48ab0, 0xb49af0, 0xff9a5a], g0 = new THREE.Color(), key = (i, d) => hsh(i, 40 + d);
  for (let i = 0; i < W.n; i++) {
    const X = i % GW, Y = (i / GW) | 0, t = W.type[i]; if (W.burnt[i] > .3 || W.fire[i] > 0 || W.cw[i] > .2 || X < 1 || Y < 1 || X >= GW - 1 || Y >= GH - 1) continue;
    const d = (W.hgt[i] - W.wT) * 3.4, put = (k, j, x, y, s, c, gy) => { if (n[k] >= DECO_CAP[k] || B.some(b => hyp(b[0] - x, (b[1] - y) * 1.15) < b[2])) return; setI(D[k], n[k]++, x, gy === undefined ? hAt(x, y) - .15 : gy, y, s, s, s, hsh(i, j + 9) * TAU, c); };
    if (t === 2) { if (d < -.08 && d > -.3 && key(i, 1) < .2 && !win) put('lily', 1, (X + hsh(i, 3)) * TS, (Y + hsh(i, 4)) * TS, .85 + hsh(i, 5) * .5, 0xffffff, WATER_Y + .35); continue; }
    if (d < .11 && t !== 3) { if (key(i, 2) < .3) for (let j = 0; j < 2; j++) put('reed', j, (X + .2 + hsh(i, j) * .6) * TS, (Y + .2 + hsh(i, j + 5) * .6) * TS, .8 + hsh(i, j + 2) * .45, win ? 0xd8c890 : 0xffffff); continue; }
    if ((t !== 0 && t !== 4) || W.wear[i] > .3 || win) continue;
    const lush = clamp((W.moist[i] - .15) / .55, 0, 1), c = tileRGB(i); g0.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace).multiplyScalar(1.15);
    for (let j = 0; j < 3; j++) if (hsh(i, j + 20) < (.18 + lush * .34) * big) put('tuft', j, (X + hsh(i, j)) * TS, (Y + hsh(i, j + 6)) * TS, .85 + hsh(i, j + 12) * .8, g0);
    if (key(i, 3) < .05 + lush * .05) { const c = FC[(key(i, 4) * 5) | 0]; for (let j = 0; j < 2; j++) put('flower', j + 3, (X + hsh(i, j + 30)) * TS, (Y + hsh(i, j + 33)) * TS, .85 + hsh(i, j + 7) * .5, c); }
  }
  for (const k in D) doneI(D[k], n[k]);
}
