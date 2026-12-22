/* 18쪽 카메라 키워드: 3D 장면에서 카메라를 옮겨 구도를 보여 줘요. 위치 · 바라보는 곳 · 화각 · 설명 */
const SHOTS = {
  'close-up': [[0.12, 1.56, 1.25], [0, 1.53, 0], 32, '얼굴·표정을 크게'],
  'upper body': [[0.15, 1.42, 2.5], [0, 1.31, 0], 30, '허리 위 상반신'],
  'full body': [[0.2, 1.15, 5.2], [0, 0.9, 0], 28, '머리부터 발끝까지'],
  'wide shot': [[3.2, 2.7, 15], [0.6, 1.9, -4], 42, '인물보다 넓은 풍경'],
  'top view': [[0, 7.2, 0.35], [0, 0, 0], 36, '위에서 내려다본 시점'],
  'low angle': [[0.75, 0.12, 2], [0, 1.28, 0], 52, '아래에서 올려다봐 웅장하게'],
  'side view': [[5.2, 1.15, 0.05], [0, 0.9, 0], 28, '옆모습']
};
let threeReady;
const loadThree = () => threeReady || (threeReady = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = ok; s.onerror = () => { threeReady = null; no(); }; document.head.append(s); }));

function cameraScene() {
  const T = THREE, S = new T.Scene(), mats = {}, m = c => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: c, roughness: .85, flatShading: false }));
  const add = (g, c, x, y, z, p = S) => { const o = new T.Mesh(g, m(c)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const ball = (r, c, x, y, z, p) => add(new T.SphereGeometry(r, 32, 24), c, x, y, z, p), box = (w, h, d, c, x, y, z, p) => add(new T.BoxGeometry(w, h, d), c, x, y, z, p), pill = (r, h, c, x, y, z, p) => add(new T.CapsuleGeometry(r, h, 8, 20), c, x, y, z, p);
  S.background = new T.Color('#BFE3F2'); S.fog = new T.Fog('#BFE3F2', 22, 60);
  S.add(new T.HemisphereLight('#EAF6FF', '#8FA36A', 1.7));
  const sun = new T.DirectionalLight('#FFF1D6', 2.6); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); S.add(sun);
  /* 땅, 길, 밭, 언덕 */
  const flat = (g, c, y) => { const o = add(g, c, 0, y, 0); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
  flat(new T.CircleGeometry(70, 48), '#8DBB62', 0);
  const path = flat(new T.PlaneGeometry(2.2, 60), '#E8D3A6', .01); path.position.z = -8;
  for (let i = 0; i < 6; i++) { box(5, .16, .5, '#8A6038', -5.6, .08, -2 - i * 1.1); for (let j = 0; j < 8; j++) ball(.16, '#4E9A4A', -7.8 + j * .63, .28, -2 - i * 1.1); }
  [[-16, -34, 13, '#6FA565'], [4, -40, 17, '#7FB372'], [24, -36, 14, '#6FA565']].forEach(h => { const o = ball(h[2], h[3], h[0], -h[2] * .45, h[1]); o.scale.y = .8; });
  /* 온실 */
  const g = new T.Group(); g.position.set(6.6, 0, -8); S.add(g);
  const glass = new T.Mesh(new T.CylinderGeometry(2, 2, 6, 28, 1, false, 0, Math.PI), new T.MeshStandardMaterial({ color: '#E2F5F3', transparent: true, opacity: .75, roughness: .25 })); glass.rotation.set(0, 0, Math.PI / 2); glass.rotation.order = 'YXZ'; glass.rotation.y = Math.PI / 2; g.add(glass);
  for (let i = -3; i <= 3; i += 1) { const r = new T.Mesh(new T.TorusGeometry(2.02, .05, 8, 28, Math.PI), m('#FFFFFF')); r.position.z = i; g.add(r); }
  box(1.1, 1.5, .1, '#1F8A84', 0, .75, 3.03, g);
  /* 나무 */
  [[-3.4, -5, 1], [3.1, -4.2, .8], [-9, -10, 1.4], [11.5, -5, 1.2], [-4.5, -14, 1.3], [2.6, -16, 1.1], [-12, -3, 1.2]].forEach(t => { const k = new T.Group(); k.position.set(t[0], 0, t[1]); k.scale.setScalar(t[2]); S.add(k); add(new T.CylinderGeometry(.13, .19, 1.5, 12), '#7A5230', 0, .75, 0, k); ball(.85, '#3F8F56', 0, 2, 0, k); ball(.6, '#58A868', .5, 1.75, .25, k); ball(.55, '#58A868', -.45, 2.35, .15, k); });
  [[-7, 9, -26], [6, 11, -30], [16, 8.5, -24]].forEach(c => [[0, 0, 1.3], [1.4, -.2, 1], [-1.4, -.25, .95]].forEach(q => { const o = ball(q[2], '#FFFFFF', c[0] + q[0], c[1] + q[1], c[2]); o.scale.y = .65; o.castShadow = false; }));
  /* 주인공 */
  const P = new T.Group(); S.add(P);
  for (const s of [-1, 1]) {
    pill(.095, .5, '#22376B', s * .13, .47, 0, P);
    const f = pill(.09, .12, '#FFFFFF', s * .13, .09, .06, P); f.rotation.x = Math.PI / 2;
    const a = pill(.075, .42, '#EF6B5B', s * .33, 1.02, 0, P); a.rotation.z = s * .2;
    ball(.075, '#F6C9A5', s * .4, .73, .01, P);
    ball(.028, '#14234B', s * .083, 1.56, .205, P); ball(.03, '#F49C90', s * .135, 1.485, .172, P).scale.z = .4;
    const e = box(.075, .014, .02, '#5B3A29', s * .085, 1.625, .2, P); e.rotation.z = -s * .12;
    ball(.045, '#F6C9A5', s * .228, 1.54, 0, P);
    box(.05, .42, .03, '#F2B84B', s * .13, 1.1, .185, P);
  }
  const body = pill(.2, .34, '#EF6B5B', 0, 1.03, 0, P); body.scale.set(1.15, 1, .88);
  add(new T.CylinderGeometry(.075, .085, .12, 16), '#F6C9A5', 0, 1.35, 0, P);
  const head = ball(.23, '#F6C9A5', 0, 1.54, 0, P); head.scale.set(1, 1.04, .97);
  const hair = add(new T.SphereGeometry(.252, 32, 20, 0, Math.PI * 2, 0, Math.PI * .52), '#5B3A29', 0, 1.565, -.022, P); hair.rotation.x = -.34;
  ball(.03, '#EDB58D', 0, 1.525, .226, P);
  const smile = new T.Mesh(new T.TorusGeometry(.055, .009, 8, 20, Math.PI), m('#A8433A')); smile.position.set(0, 1.468, .207); smile.rotation.set(.25, 0, Math.PI); P.add(smile);
  /* 모자와 가방 */
  add(new T.SphereGeometry(.262, 32, 16, 0, Math.PI * 2, 0, Math.PI * .4), '#1F8A84', 0, 1.595, -.03, P).rotation.x = -.16;
  const brim = add(new T.CylinderGeometry(.17, .17, .018, 28), '#14706B', 0, 1.692, .2, P); brim.scale.z = .85; brim.rotation.x = .1;
  ball(.025, '#F2B84B', 0, 1.86, -.075, P);
  const bag = pill(.17, .2, '#F2B84B', 0, 1.08, -.25, P); bag.scale.z = .65; box(.2, .14, .05, '#C9922F', 0, 1, -.36, P);
  return S;
}

/* 상자 안에 화면을 만들고, set(키워드)로 카메라를 옮겨요 */
function CameraView(el, first) {
  el.innerHTML = '<div class="vf"><p class="m">장면을 준비하는 중…</p><i></i><i></i><i></i><i></i></div><p class="vc" role="status"></p>';
  const vf = el.querySelector('.vf'), cap = el.querySelector('.vc'); let want = first, R, S, C, ro, raf = 0, from, t0, dead = false, now = null;
  const V = a => new THREE.Vector3(...a), render = () => { if (!dead) R.render(S, C); };
  const place = s => { C.position.copy(s.p); C.fov = s.f; C.updateProjectionMatrix(); C.lookAt(s.t); now = s; render(); };
  const label = k => { cap.innerHTML = SHOTS[k] && want ? `<b>${k}</b> ${SHOTS[k][3]}` : '키워드를 누르면 카메라가 움직여요.'; };
  const move = k => {
    const d = SHOTS[k], to = { p: V(d[0]), t: V(d[1]), f: d[2] }; cancelAnimationFrame(raf);
    if (!now || matchMedia('(prefers-reduced-motion:reduce)').matches) return place(to);
    from = { p: now.p.clone(), t: now.t.clone(), f: now.f }; t0 = performance.now();
    const step = n => { if (dead || !el.isConnected) return stop(); let u = Math.min(1, Math.max(0, (n - t0) / 900)); const e = u * u * (3 - 2 * u); place({ p: from.p.clone().lerp(to.p, e), t: from.t.clone().lerp(to.t, e), f: from.f + (to.f - from.f) * e }); if (u < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  function stop() { if (dead) return; dead = true; cancelAnimationFrame(raf); ro && ro.disconnect(); if (R) { S.traverse(o => o.geometry && o.geometry.dispose()); R.dispose(); R.forceContextLoss(); } }
  label(want);
  loadThree().then(() => {
    if (dead) return; R = new THREE.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.toneMapping = THREE.NoToneMapping; S = cameraScene(); C = new THREE.PerspectiveCamera(30, 16 / 10, .05, 120); vf.querySelector('p').remove(); vf.prepend(R.domElement); R.domElement.setAttribute('role', 'img'); R.domElement.setAttribute('aria-label', '카메라 키워드에 따라 달라지는 장면');
    const size = () => { const w = vf.clientWidth, h = vf.clientHeight; if (!w || dead) return; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); render(); };
    move(want || 'full body'); ro = new ResizeObserver(size); ro.observe(vf); size();
  }).catch(() => { const p = vf.querySelector('p'); if (p) p.textContent = '이 기기에서는 3D 장면을 볼 수 없어요. 왼쪽 그림을 참고해 주세요.'; stop(); });
  return { set: k => { if (!SHOTS[k]) return; want = k; label(k); if (R && !dead) move(k); }, stop };
}
