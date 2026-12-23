/* 탁자위의 마을 — 블렌더 모형: assets/models.bin 읽기 · 재질
   모형은 tools/blender/ 에서 만든다. 그늘(AO)과 색이 꼭짓점에 구워져 있어 텍스처가 없고, 건물 하나를 한 번에 그린다. */
'use strict';

const MD = {}; // 모형 이름 → [{ name, pivot, geo, cuts, h, bands }]
const G_TIME = { value: 0 }, G_SNOW = { value: 0 }; // 모든 모형이 같이 쓰는 값: 시간(깃발·나무 흔들림), 쌓인 눈

/* ───────── 읽기 ───────── */
// 압축 풀기: 브라우저 기능이 없으면(2023년 전 사파리) 직접 푼다
async function gunzip(buf) {
  if (window.DecompressionStream) try { return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (_) {}
  return inflate(new Uint8Array(buf), 10);
}
function inflate(s, p) {
  const out = new Uint8Array(new DataView(s.buffer).getUint32(s.length - 4, true)); let o = 0, b = 0, n = 0;
  const bits = k => { while (n < k) { b |= s[p++] << n; n += 8; } const v = b & (1 << k) - 1; b >>>= k; n -= k; return v; };
  const tree = L => { const c = new Uint16Array(16), f = new Uint16Array(16), y = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let k = 1; k < 16; k++) f[k] = f[k - 1] + c[k - 1]; for (let k = 0; k < L.length; k++) if (L[k]) y[f[L[k]]++] = k; return { c, y }; };
  const sym = t => { let code = 0, first = 0, i = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.c[l]; if (code - c < first) return t.y[i + code - first]; i += c; first = first + c << 1; code <<= 1; } throw new Error('압축'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  for (let last = 0; !last;) {
    last = bits(1); const type = bits(2); let lt, dt;
    if (type === 0) { b = n = 0; const l = s[p] | s[p + 1] << 8; p += 4; out.set(s.subarray(p, p + l), o); o += l; p += l; continue; }
    if (type === 1) { const L = new Uint8Array(288).fill(8); L.fill(9, 144, 256); L.fill(7, 256, 280); lt = tree(L); dt = tree(new Uint8Array(30).fill(5)); }
    else { const a = bits(5) + 257, d = bits(5) + 1, c = bits(4) + 4, q = new Uint8Array(19), L = []; for (let k = 0; k < c; k++) q[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][k]] = bits(3); const t = tree(q); while (L.length < a + d) { const y = sym(t); if (y < 16) L.push(y); else { const v = y === 16 ? L[L.length - 1] : 0; for (let r = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7); r--;) L.push(v); } } lt = tree(L.slice(0, a)); dt = tree(L.slice(a)); }
    for (;;) { const y = sym(lt); if (y < 256) out[o++] = y; else if (y === 256) break; else { let l = LB[y - 257] + bits(LX[y - 257]); const d = sym(dt), D = DB[d] + bits(d < 2 ? 0 : (d >> 1) - 1); while (l--) { out[o] = out[o - D]; o++; } } }
  }
  return out;
}
async function loadModels(req) {
  const r = await req; if (!r.ok) throw new Error('모형 ' + r.status);
  const u = await gunzip(await r.arrayBuffer()), hl = new DataView(u.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl)));
  let NV = 0, NI = 0; for (const k in H) for (const p of H[k]) { NV += p[2]; NI += p[3]; }
  const S = []; let at = 4 + hl; for (let k = 0; k < 13; k++) { S.push(u.subarray(at, at + NV)); at += NV; } for (let k = 0; k < 2; k++) { S.push(u.subarray(at, at + NI)); at += NI; }
  let v = 0, i = 0;
  const two = !!MD.house6; // 둘째 묶음(도시)이면 표시해 둔다
  for (const name in H) MD[name] = H[name].map(([pn, pivot, nv, ni, cuts]) => {
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), K = new Uint8Array(nv * 4), I = new Uint16Array(ni), l = [0, 0, 0], c = [0, 0, 0, 0]; let h = 0;
    for (let k = 0; k < nv; k++, v++) {
      for (let a = 0; a < 3; a++) { const z = S[a][v] | S[3 + a][v] << 8; l[a] += z & 1 ? -(z + 1 >> 1) : z >> 1; P[k * 3 + a] = l[a] / 256; N[k * 4 + a] = S[6 + a][v] << 24 >> 24; }
      for (let a = 0; a < 4; a++) K[k * 4 + a] = c[a] = c[a] + S[9 + a][v] & 255; h = Math.max(h, l[1] / 256);
    }
    let hi = 0; for (let k = 0; k < ni; k++, i++) { const z = S[13][i] | S[14][i] << 8, q = hi - (z & 1 ? -(z + 1 >> 1) : z >> 1); I[k] = q; if (q >= hi) hi = q + 1; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); geo.setAttribute('acol', new THREE.BufferAttribute(K, 4, true)); geo.setIndex(new THREE.BufferAttribute(I, 1));
    geo.computeBoundingSphere(); geo.userData.keep = true; return { name: pn, pivot, geo, cuts, h };
  });
  for (const name in H) MD[name].two = two;
}

/* ───────── 재질 ───────── */
// 꼭짓점 표시(색의 네 번째 값): 0 보통 1 색 입히기 2 창문 3 빛남 4 금속 5 윤기 6 천 7 눈이 안 쌓임
const G_VERT = `attribute vec4 acol;uniform vec3 uTint;uniform float uTime;varying vec3 vCol;varying vec4 vMk;varying vec3 vWN;varying vec3 vWP;\n`;
const G_FRAG = `uniform float uGlow;uniform float uBurn;uniform float uSnow;uniform float uCut;uniform float uTime;varying vec3 vCol;varying vec4 vMk;varying vec3 vWN;varying vec3 vWP;
float gN(vec3 p){vec3 q=sin(p*.9+sin(p.zxy*.7)*1.3);return q.x*q.y*.5+q.z*.25+.5;}\n`;
function gmat(o = {}) {
  const m = new THREE.MeshLambertMaterial({ transparent: !!o.ghost, opacity: o.ghost ? .82 : 1, side: o.cut ? THREE.DoubleSide : THREE.FrontSide });
  m.shadowSide = THREE.FrontSide; // 안 보이는 뒷면은 모형에서 뺐으므로 앞면으로 그림자를 만든다
  const u = m.U = { uTint: { value: new THREE.Color(o.tint === undefined ? 0xffffff : o.tint) }, uGlow: { value: 0 }, uBurn: { value: 0 }, uCut: { value: 1e9 }, uSnow: G_SNOW, uTime: G_TIME };
  m.defines = { G_SNP: o.thin ? '1.1' : '.5' }; if (o.cut) m.defines.G_CUT = 1; if (o.sway) m.defines.G_SWAY = o.sway.toFixed(3); if (o.bare) m.defines.G_BARE = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = G_VERT + s.vertexShader.replace('#include <color_vertex>', '').replace('#include <begin_vertex>', `
      vec3 transformed = position; float mk = floor(acol.a * 255. + .5); vec3 tnt = uTint;
      #ifdef USE_INSTANCING_COLOR
        tnt *= instanceColor;
      #endif
      vCol = pow(acol.rgb, vec3(2.2)) * (mk == 1. ? tnt : vec3(1.));
      vMk = vec4(mk == 2. ? 1. : 0., mk == 3. ? 1. : 0., mk == 4. ? 1. : mk == 5. ? .55 : mk == 2. ? .6 : 0., mk == 2. || mk == 3. || mk >= 6. ? 0. : 1.);
      if (mk == 6.) transformed.z += sin(uTime * 5. - position.x * .8) * position.x * .13;
      mat4 mM = modelMatrix;
      #ifdef USE_INSTANCING
        mM = modelMatrix * instanceMatrix;
      #endif
      #ifdef G_SWAY
        { vec3 o0 = mM[3].xyz; float w = position.y * position.y * G_SWAY; transformed.x += sin(uTime * 1.4 + o0.x * .05 + o0.z * .03) * w; transformed.z += sin(uTime * 1.1 + o0.x * .04) * w * .6; }
      #endif
      vWN = mat3(mM) * objectNormal; vWP = (mM * vec4(transformed, 1.)).xyz;`);
    s.fragmentShader = G_FRAG + s.fragmentShader.replace('#include <color_fragment>', `
      #ifdef G_CUT
        if (vWP.y > uCut) discard;
      #endif
      vec3 wn = normalize(vWN); diffuseColor.rgb = vCol;
      float bn = 0.; if (uBurn > 0.) { bn = smoothstep(0., .45, uBurn * 1.5 - gN(vWP * .16) * .55 - gN(vWP * .5) * .18); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .012, .01), bn * .93); }
      #ifndef G_BARE
      if (uSnow > 0.) { float sn = smoothstep(.38, .72, wn.y + (gN(vWP * .55) - .5) * G_SNP + .25 - G_SNP * .5) * vMk.w * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .91, .97), sn); }
      #endif
      #ifdef G_CUT
        if (!gl_FrontFacing) diffuseColor.rgb = vec3(.16, .09, .045);
      #endif
      diffuseColor.rgb *= 1. - vMk.y;`)
      .replace('#include <emissivemap_fragment>', `
      vec3 wc = floor(vWP * vec3(.21, .19, .21)); float wl = fract(sin(dot(wc, vec3(12.99, 78.23, 37.72))) * 43758.5); // 창문마다 켜진 밝기가 다르다
      totalEmissiveRadiance += vMk.x * uGlow * mix(vec3(1., .62, .2), vec3(1., .78, .5), wl) * (wl < .3 ? .16 : .75 + wl * .5) + vMk.y * vCol * 1.25;
      if (uBurn > 0.) totalEmissiveRadiance += vec3(1., .22, .03) * (1. - uBurn * .5) * (smoothstep(.05, .35, bn) * smoothstep(.9, .45, bn) * (.7 + .5 * gN(vWP * .8 + uTime)) + bn * .45 * smoothstep(.72, .95, gN(vWP * vec3(1.7, .8, 1.7) - vec3(0., uTime * .7, 0.))));`)
      .replace('#include <opaque_fragment>', `
      if (vMk.z > 0.) {
        vec3 vd = normalize(vViewPosition), rf = reflect(-vd, normal), up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); float ry = dot(rf, up), fr = pow(1. - max(dot(normal, vd), 0.), 3.);
        float sky = smoothstep(-.1, .9, ry), lum = dot(ambientLightColor, vec3(.33)) + .2;
        #if NUM_DIR_LIGHTS > 0
          float sp = pow(max(dot(rf, directionalLights[0].direction), 0.), vMk.z > .9 ? 26. : 60.); outgoingLight += directionalLights[0].color * sp * (vMk.z > .9 ? vCol * 1.6 + .12 : vec3(.32));
        #endif
        outgoingLight += (vMk.z > .9 ? vCol * sky * .55 : vec3(.55, .66, .8) * (sky * .1 + fr * .35)) * lum * (1. - vMk.x * min(uGlow, 1.));
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gm'; return m;
}
const G_ALL = {}; // 인스턴스와 소품이 같이 쓰는 재질 (지우지 않는다)
function gshare(key, o) { return G_ALL[key] || (G_ALL[key] = Object.assign(gmat(o), { keep: true })); }

/* ───────── 꺼내 쓰기 ───────── */
// 모형 하나를 묶음으로: 첫 조각은 몸통, 나머지는 g.P[이름] 으로 움직인다. lv: 어디까지 그릴지(낮은 단계 모습)
// 안 움직이는 같은 재질의 모형들을 한 덩어리로 굳힌다 (그리기 한 번)
function gmerge(list, mat) { // [[이름, x, y, z, 돌림, 크기]…]
  let nv = 0, ni = 0; for (const [n] of list) for (const p of MD[n]) { nv += p.geo.attributes.position.count; ni += p.geo.index.count; }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0, col = null;
  for (const [n, x, y, z, a, s] of list) for (const p of MD[n]) {
    const g = p.geo, sp = g.attributes.position.array, sn = g.attributes.normal.array, sc = g.attributes.acol, c = Math.cos(a), t = Math.sin(a), m = sp.length / 3; col = sc; C.set(sc.array, v * 4);
    for (let k = 0; k < m; k++) { const X = (sp[k * 3] + p.pivot[0]) * s, Z = (sp[k * 3 + 2] + p.pivot[2]) * s, u = sn[k * 4], w = sn[k * 4 + 2]; P[(v + k) * 3] = x + X * c + Z * t; P[(v + k) * 3 + 1] = y + (sp[k * 3 + 1] + p.pivot[1]) * s; P[(v + k) * 3 + 2] = z - X * t + Z * c; N[(v + k) * 4] = u * c + w * t; N[(v + k) * 4 + 1] = sn[k * 4 + 1]; N[(v + k) * 4 + 2] = -u * t + w * c; }
    const si = g.index.array; for (let k = 0; k < si.length; k++) I[i + k] = si[k] + v; v += m; i += si.length;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('acol', new THREE.BufferAttribute(C, 4, col ? col.normalized : true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function gmodel(name, mat, lv, shadow = true) {
  const g = new THREE.Group(), l = MD[name]; g.P = {}; g.h = 0; if (!l) { console.warn('모형 없음', name); return g; }
  for (const p of l) {
    let geo = p.geo; const n = lv !== undefined && p.cuts.length ? p.cuts[Math.min(lv, p.cuts.length - 1)] : 0;
    if (n) { geo = gcut(p, n); }
    const m = new THREE.Mesh(geo, mat); m.position.fromArray(p.pivot); m.castShadow = shadow; m.receiveShadow = true; g.add(m); g.P[p.name] = m; g.h = Math.max(g.h, p.pivot[1] + p.h);
  }
  return g;
}
function gcut(p, n) { const c = p.cg || (p.cg = {}); if (!c[n]) { const s = p.geo, q = new THREE.BufferGeometry(); for (const k in s.attributes) q.setAttribute(k, s.attributes[k]); q.setIndex(s.index); q.setDrawRange(0, n); q.boundingSphere = s.boundingSphere; q.userData.keep = true; c[n] = q; } return c[n]; }
// 높이 h 에서 자른 단면의 크기 [x0, x1, z0, z1] (짓는 중의 널판 바닥)
function gband(name, h) {
  const p = MD[name][0], N = 24; if (!p.bands) {
    const B = p.bands = Array.from({ length: N }, () => [1e9, -1e9, 1e9, -1e9]), P = p.geo.attributes.position.array, I = p.geo.index.array;
    for (let i = 0; i < I.length; i += 3) { const y = [0, 1, 2].map(k => P[I[i + k] * 3 + 1] / p.h * N), a = Math.max(0, Math.floor(Math.min(...y))), b = Math.min(N - 1, Math.floor(Math.max(...y))); for (let q = a; q <= b; q++) for (let k = 0; k < 3; k++) { const x = P[I[i + k] * 3], z = P[I[i + k] * 3 + 2], c = B[q]; c[0] = Math.min(c[0], x); c[1] = Math.max(c[1], x); c[2] = Math.min(c[2], z); c[3] = Math.max(c[3], z); } }
  }
  return p.bands[clamp(Math.floor(h / p.h * N), 0, N - 1)];
}
function ginst(R, name, cap, o, shadow = true) { const m = new THREE.InstancedMesh(MD[name][0].geo, o.isMaterial ? o : gshare(name, o), cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.count = 0; R.add(m); return m; }
