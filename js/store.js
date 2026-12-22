/* 파이어베이스 연결: 화면(app.js)이 부르는 요청을 실시간 데이터베이스로 바꿔요. */
const connect = window.FB_CONNECT || (name => { const app = firebase.initializeApp(firebaseConfig, name); return { auth: app.auth(), db: app.database() }; });
const NOW = firebase.database.ServerValue.TIMESTAMP;
const fail = m => { throw new Error(m); };
const nickOf = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 12);
const sidOf = n => n.toLowerCase();
const denied = e => /permission.denied/i.test((e.code || '') + ' ' + e.message);
function explain(e) {
  const c = e.code || '';
  if (/operation-not-allowed|configuration-not-found|admin-restricted/.test(c)) return new Error('Firebase에서 로그인 방법(익명, Google)을 켜 주세요.');
  if (/operation-not-supported/.test(c)) return new Error(location.protocol === 'file:' ? '내 컴퓨터의 파일로 열려 있어요. https://amplove75-hash.github.io/vibe_image/ 주소로 들어와 주세요.' : '이 창에서는 로그인할 수 없어요. 크롬에서 새 탭으로 열어 주세요.');
  if (/unauthorized-domain/.test(c)) return new Error('Firebase 인증의 승인된 도메인에 이 사이트 주소를 추가해 주세요.');
  if (/popup-(closed|cancelled)|cancelled-popup/.test(c)) return new Error('로그인 창이 닫혔어요. 다시 눌러 주세요.');
  if (/popup-blocked/.test(c)) return new Error('팝업이 막혔어요. 주소창에서 팝업을 허용해 주세요.');
  if (/network-request-failed/.test(c) || /offline/i.test(e.message)) { const x = new Error('인터넷 연결을 확인해 주세요.'); x.net = 1; return x; }
  if (denied(e)) return new Error('권한이 없어요. 선생님께 알려 주세요. (Firebase 보안 규칙)');
  return e;
}
const router = F => async (fn, a = {}) => { try { return await F[fn](a); } catch (e) { throw explain(e); } };
function thumb(data) {
  return new Promise((ok, no) => { const i = new Image; i.onload = () => { const s = Math.min(1, 280 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, i.width * s); c.height = Math.max(1, i.height * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .7)); }; i.onerror = () => no(new Error('이미지를 읽을 수 없어요.')); i.src = data; });
}
function common(name) {
  const { auth, db } = connect(name), o = { auth, db, off: 0, ref: p => p ? db.ref(p) : db.ref() };
  o.val = async p => (await o.ref(p).get()).val();
  o.now = () => Date.now() + o.off;
  o.ref('.info/serverTimeOffset').on('value', s => { o.off = s.val() || 0; });
  o.first = new Promise(r => { const u = auth.onAuthStateChanged(x => { u(); r(x); }); });
  o.img = async (code, id) => { const t = id.startsWith('t:'); return await o.val(`${t ? 'thumbs' : 'images'}/${code}/${t ? id.slice(2) : id}/d`) || fail('이미지를 찾을 수 없어요.'); };
  /* 실시간 듣기: 첫 값이 올 때까지 기다릴 수 있어요 */
  o.live = (p, f, bad) => { const r = o.ref(p); let cb; const ready = new Promise((ok, no) => { cb = r.on('value', s => { f(s.val()); ok(); }, e => { bad && bad(e); no(e); }); }); ready.catch(() => {}); return { ready, stop: () => r.off('value', cb) }; };
  return o;
}

/* ---------- 학생 ---------- */
function StudentStore() {
  const o = common('student'), { ref, val } = o;
  let me = null, st = null, gone = false, cur = '', sent = '', subs = [];
  const stop = () => { subs.forEach(s => s.stop()); subs = []; me = st = null; gone = false; cur = sent = ''; };
  const user = async () => { await o.first; return o.auth.currentUser || (await o.auth.signInAnonymously()).user; };
  const cls = async code => { await user(); return /^\d{6}$/.test(code || '') && await val('classes/' + code) || fail('반을 찾을 수 없어요. 반 코드를 확인해 주세요.'); };
  const at = t => `${t}/${me.cls}/${me.num}`;
  async function join(a) {
    const code = String(a.cls), nick = nickOf(a.nick), sid = sidOf(nick), c = await cls(code), u = await user();
    if (!nick) fail('닉네임을 적어 주세요.');
    if (/[.#$\[\]\/\u0000-\u001f\u007f]/.test(nick)) fail('닉네임에 . # $ / [ ] 기호는 쓸 수 없어요.');
    let r; try { r = await val(`students/${code}/${sid}`); } catch (e) { fail(denied(e) ? 'TAKEN' : explain(e).message); }
    if (!r) {
      if (!c.open) fail('지금은 새로 들어올 수 없어요. 전에 쓰던 닉네임인지 확인해 주세요.');
      r = { nick, uid: u.uid, at: NOW };
      try { await ref(`students/${code}/${sid}`).set(r); } catch (e) { fail(denied(e) ? 'TAKEN' : explain(e).message); }
    }
    await ref(`members/${code}/${u.uid}`).set(sid);
    stop(); me = { cls: code, num: sid, nick: r.nick, token: u.uid, cname: c.name };
    const p = ref(at('presence')), S = o.live('state/' + code, v => { st = v ? JSON.parse(v.j) : null; if (!v) gone = true; }, () => { gone = true; });
    subs.push(S, o.live(at('students'), v => { if (!v) gone = true; }, () => { gone = true; }), o.live(at('presence'), v => { cur = v && v.hand || ''; }),
      o.live('.info/connected', v => { if (v) { p.onDisconnect().update({ on: false }).catch(() => {}); sent = ''; } }));
    await S.ready;
    return me;
  }
  return router({
    cls: a => cls(a.cls), join,
    claim: async a => {
      const code = String(a.cls), nick = nickOf(a.nick), sid = sidOf(nick), u = await user(), r = ref(`claims/${code}/${sid}`);
      try { await r.set({ uid: u.uid, nick, at: NOW }); } catch (e) { fail(denied(e) ? '다른 기기에서 이미 확인을 기다리고 있어요. 선생님께 말씀드려 주세요.' : explain(e).message); }
      await new Promise((ok, no) => { const cb = r.on('value', s => { if (!s.exists()) { r.off('value', cb); ok(); } }, no); });
      return join(a);
    },
    unclaim: a => ref(`claims/${a.cls}/${sidOf(nickOf(a.nick))}`).remove(),
    leave: async () => { if (me) await ref(at('presence')).update({ on: false, hand: '' }).catch(() => {}); stop(); await o.auth.signOut(); },
    sync: async a => {
      if (!me || gone || !st) fail('LOGIN');
      const k = JSON.stringify([a.page, a.hand, a.mood]);
      if (k !== sent) { sent = k; ref(at('presence')).update({ page: a.page, hand: String(a.hand || '').slice(0, 80), mood: a.mood || '', on: true, ts: NOW }).catch(() => { sent = ''; }); return { st, now: o.now(), hand: a.hand }; }
      return { st, now: o.now(), hand: cur };
    },
    mine: async () => {
      const P = Object.keys(await val(at('progress')) || {}), out = {};
      await Promise.all(P.map(async p => { const r = await val(`answers/${me.cls}/${p}/${me.num}`); if (r) out[p.slice(1)] = JSON.parse(r.v); }));
      return out;
    },
    save: async a => {
      const v = JSON.stringify(a.v); if (v.length > 20000) fail('내용이 너무 길어요. 조금 줄여 주세요.');
      await ref().update({ [`answers/${me.cls}/p${a.page}/${me.num}`]: { v, pct: a.pct, ts: NOW }, [`${at('progress')}/p${a.page}`]: a.pct });
    },
    upload: async a => {
      if (a.data.length > 690000) fail('이미지가 너무 커요.');
      const id = crypto.randomUUID(), t = await thumb(a.data);
      await ref().update({ [`images/${me.cls}/${id}`]: { sid: me.num, d: a.data }, [`thumbs/${me.cls}/${id}`]: { sid: me.num, d: t } });
      return id;
    },
    /* 웹사이트 저장: 내용은 images, 카드 그림은 thumbs */
    putSite: async a => {
      if (a.data.length > 690000) fail('사이트 코드가 너무 커요. 이미지를 코드 밖으로 빼 주세요.');
      const id = crypto.randomUUID(), w = a.w.id && await val(`${at('works')}/${a.w.id}`), wid = a.w.id || crypto.randomUUID(), s = (v, n) => String(v || '').trim().slice(0, n), old = w && w.img;
      await ref().update({ [`images/${me.cls}/${id}`]: { sid: me.num, d: a.data }, [`thumbs/${me.cls}/${id}`]: { sid: me.num, d: a.th } });
      await ref().update({ [`${at('works')}/${wid}`]: { nick: me.nick, lesson: 6, title: s(a.w.title, 40), tool: a.w.tool, prompt: '', desc: s(a.w.desc, 200), img: id, at: NOW }, [`gallery/${me.cls}/${wid}`]: null });
      if (old) await ref().update({ [`images/${me.cls}/${old}`]: null, [`thumbs/${me.cls}/${old}`]: null }).catch(() => {});
      return { id: wid, img: id };
    },
    /* 퀴즈 답은 answers의 p201~p215에 저장해요 */
    qans: a => ref(`answers/${me.cls}/p${201 + a.q}/${me.num}`).set({ v: JSON.stringify({ a: a.a, r: a.run }), pct: 100, ts: NOW }),
    qmine: async a => { const r = await val(`answers/${me.cls}/p${201 + a.q}/${me.num}`), v = r && JSON.parse(r.v); return v && v.r === a.run ? v.a : null; },
    img: a => o.img(me.cls, a.id),
    putWork: async a => {
      const w = a.w, id = w.id || crypto.randomUUID(), s = (v, n) => String(v || '').slice(0, n);
      if (!s(w.title, 40).trim() || !w.img) fail('작품 이미지와 제목을 넣어 주세요.');
      await ref().update({ [`${at('works')}/${id}`]: { nick: me.nick, lesson: Number(w.lesson) || 1, title: s(w.title, 40), tool: s(w.tool, 60), prompt: s(w.prompt, 600), desc: s(w.desc, 200), img: w.img, at: NOW }, [`gallery/${me.cls}/${id}`]: null });
    },
    delWork: async a => {
      const w = await val(`${at('works')}/${a.id}`); if (!w) return;
      await ref().update({ [`${at('works')}/${a.id}`]: null, [`gallery/${me.cls}/${a.id}`]: null, [`images/${me.cls}/${w.img}`]: null, [`thumbs/${me.cls}/${w.img}`]: null });
    },
    gallery: async () => {
      const [G, W, S] = await Promise.all([val('gallery/' + me.cls), val(at('works')), val(at('sent'))]), g = G || {}, w = W || {}, got = [], n = {};
      await Promise.all(Object.keys(w).filter(id => g[id]).map(async id => { const f = Object.values(await val(`feedback/${me.cls}/${id}`) || {}); n[id] = f.length; f.forEach(x => got.push({ title: w[id].title, ...x })); }));
      const works = [...Object.entries(w).map(([id, x]) => ({ id, ...x, mine: true, shown: !!g[id], fb: n[id] || 0 })), ...Object.entries(g).filter(([id]) => !w[id]).map(([id, x]) => ({ id, ...x, shown: true, mine: false }))].sort((a, b) => b.at - a.at);
      return { works, got, sent: Object.entries(S || {}).map(([work, x]) => ({ work, ...x })) };
    },
    feedback: async a => {
      const g = await val(`gallery/${me.cls}/${a.work}`) || fail('작품을 찾을 수 없어요.'), f = { a: a.a.trim().slice(0, 300), b: a.b.trim().slice(0, 300), c: a.c.trim().slice(0, 300) };
      if (!f.a && !f.b && !f.c) fail('한 칸 이상 적어 주세요.');
      await ref().update({ [`feedback/${me.cls}/${a.work}/${me.num}`]: { ...f, nick: me.nick, to: g.nick, title: g.title }, [`${at('sent')}/${a.work}`]: f });
    }
  });
}

/* ---------- 선생님 ---------- */
function TeacherStore() {
  const o = common('teacher'), { ref, val } = o, TABLES = ['classes', 'state', 'students', 'members', 'claims', 'presence', 'answers', 'progress', 'works', 'gallery', 'feedback', 'sent', 'images', 'thumbs'];
  let code = '', page = 0, D = {}, subs = [], pageSub = null;
  const stop = () => { subs.forEach(s => s.stop()); pageSub && pageSub.stop(); subs = []; pageSub = null; code = ''; page = 0; D = {}; };
  const list = async () => { const c = await val('classes') || {}; return { classes: Object.entries(c).sort((a, b) => a[1].at - b[1].at).map(([k, v]) => [k, v.name]) }; };
  const admit = async u => {
    let own = await val('config/owner');
    if (!own) { await ref('config/owner').set(u.uid); own = u.uid; }
    if (own !== u.uid) { await o.auth.signOut(); fail('이 플랫폼에 등록된 선생님 계정이 아니에요.'); }
    return list();
  };
  const watch = async c => {
    if (code === c) return D.ready;
    stop(); code = c; const d = D; ['students', 'presence', 'claims', 'progress'].forEach(t => subs.push(o.live(`${t}/${c}`, v => { d[t] = v || {}; })));
    subs.push(o.live('state/' + c, v => { d.st = v && JSON.parse(v.j); }), o.live(`classes/${c}/open`, v => { d.open = !!v; }));
    d.ready = Promise.all(subs.map(s => s.ready)); return d.ready;
  };
  const setState = s => ref('state/' + code).set({ j: JSON.stringify(s) });
  return router({
    tlogin: async () => { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return admit((await o.auth.signInWithPopup(p)).user); },
    tclasses: async () => { await o.first; return o.auth.currentUser ? admit(o.auth.currentUser) : fail('LOGIN'); },
    tout: async () => { stop(); await o.auth.signOut(); }, tstop: async () => stop(),
    tnew: async a => {
      const name = a.name.trim().slice(0, 42); let c; do { c = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); } while (await val('classes/' + c));
      await ref().update({ ['classes/' + c]: { name, open: true, at: NOW }, ['state/' + c]: { j: JSON.stringify({ v: 1, name, page: 1, follow: true, lock: false, notice: '', timer: null, reveal: {}, spot: null }) } });
      return (await list()).classes;
    },
    tset: async a => {
      await watch(a.cls); const s = { ...D.st, ...a.patch, v: D.st.v + 1 };
      if (s.timerMin) { s.timer = { end: o.now() + s.timerMin * 60000, len: s.timerMin * 60000 }; delete s.timerMin; }
      D.st = s; await setState(s); return s;
    },
    tpoll: async a => {
      await watch(a.cls); const d = D; d.st || fail('반을 찾을 수 없어요.');
      if (page !== a.page) { page = a.page; pageSub && pageSub.stop(); d.ans = {}; const n = page; pageSub = o.live(`answers/${code}/p${n}`, v => { if (page === n) d.ans = v || {}; }); await pageSub.ready; }
      const P = d.presence;
      return { st: d.st, now: o.now(), open: d.open, prog: Object.fromEntries(Object.entries(d.progress).map(([n, v]) => [n, Object.fromEntries(Object.entries(v).map(([p, x]) => [p.slice(1), x]))])), claims: Object.entries(d.claims).map(([num, c]) => ({ num, nick: d.students[num]?.nick || c.nick })),
        ans: Object.entries(d.ans).filter(([n]) => d.students[n]).map(([num, r]) => ({ num, pct: r.pct, v: JSON.parse(r.v) })),
        students: Object.entries(d.students).map(([num, s]) => { const p = P[num] || {}; return { num, nick: s.nick, page: p.page || 0, hand: p.hand || '', mood: p.mood || '', on: !!p.on }; }).sort((x, y) => x.nick.localeCompare(y.nick, 'ko')) };
    },
    tquiz: async a => {
      if (D.qn !== a.q || !D.qsub) { D.qsub && D.qsub.stop(); const d = D; d.qn = a.q; d.qa = {}; d.qsub = o.live(`answers/${a.cls}/p${201 + a.q}`, v => { if (d.qn === a.q) d.qa = v || {}; }); subs.push(d.qsub); }
      await D.qsub.ready; return D.qa;
    },
    tquizclear: a => { const u = {}; for (let i = 201; i <= 215; i++) u[`answers/${a.cls}/p${i}`] = null; return ref().update(u); },
    tgate: a => ref(`classes/${a.cls}/open`).set(!!a.open),
    tclaim: async a => {
      const c = D.claims[a.num]; if (!c) return; const u = { [`claims/${a.cls}/${a.num}`]: null }, s = D.students[a.num];
      if (a.ok && s) { u[`students/${a.cls}/${a.num}/uid`] = c.uid; u[`members/${a.cls}/${s.uid}`] = null; }
      await ref().update(u);
    },
    tmatrix: async a => { const r = await val('progress/' + a.cls) || {}, out = {}; for (const n in r) { out[n] = {}; for (const p in r[n]) out[n][p.slice(1)] = r[n][p]; } return out; },
    tstudent: async a => { const P = Object.keys(await val(`progress/${a.cls}/${a.num}`) || {}), out = {}; await Promise.all(P.map(async p => { const r = await val(`answers/${a.cls}/${p}/${a.num}`); if (r) out[p.slice(1)] = JSON.parse(r.v); })); return out; },
    tworks: async a => {
      const [W, G, F] = await Promise.all(['works', 'gallery', 'feedback'].map(t => val(`${t}/${a.cls}`))), g = G || {}, fb = Object.entries(F || {}).flatMap(([w, x]) => Object.entries(x).map(([s, d]) => ({ id: w + '/' + s, d })));
      return { fb, works: Object.entries(W || {}).flatMap(([sid, x]) => Object.entries(x).map(([id, w]) => ({ id, num: sid, ...w, shown: !!g[id] }))).sort((x, y) => y.at - x.at) };
    },
    tshow: async a => { const W = await val('works/' + a.cls) || {}, u = {}; for (const sid in W) for (const id in W[sid]) if (a.ids.includes(id)) u[`gallery/${a.cls}/${id}`] = a.on ? { ...W[sid][id], sid } : null; await ref().update(u); },
    tdel: async a => {
      const c = code, u = {};
      if (a.table === '피드백') { const [w, s] = a.id.split('/'); u[`feedback/${c}/${w}/${s}`] = null; u[`sent/${c}/${s}/${w}`] = null; }
      else { const W = await val('works/' + c) || {}; for (const sid in W) if (W[sid][a.id]) { const i = W[sid][a.id].img; Object.assign(u, { [`works/${c}/${sid}/${a.id}`]: null, [`gallery/${c}/${a.id}`]: null, [`feedback/${c}/${a.id}`]: null, [`images/${c}/${i}`]: null, [`thumbs/${c}/${i}`]: null }); } }
      await ref().update(u);
    },
    tdown: a => ref(`presence/${a.cls}/${a.num}/hand`).set(''),
    img: a => o.img(code, a.id),
    tdrop: async a => {
      const c = a.cls, u = {};
      if (!a.num) { if (code === c) stop(); TABLES.forEach(t => { u[`${t}/${c}`] = null; }); await ref().update(u); return (await list()).classes; }
      const s = a.num, [S, P, W, T, F] = await Promise.all([val(`students/${c}/${s}`), val(`progress/${c}/${s}`), val(`works/${c}/${s}`), val(`thumbs/${c}`), val(`feedback/${c}`)]);
      ['students', 'claims', 'presence', 'progress', 'works', 'sent'].forEach(t => { u[`${t}/${c}/${s}`] = null; }); if (S) u[`members/${c}/${S.uid}`] = null;
      for (const p in P || {}) u[`answers/${c}/${p}/${s}`] = null;
      for (let i = 201; i <= 215; i++) u[`answers/${c}/p${i}/${s}`] = null;
      for (const w in W || {}) { u[`gallery/${c}/${w}`] = null; u[`feedback/${c}/${w}`] = null; }
      for (const w in F || {}) if (!(W || {})[w] && F[w][s]) u[`feedback/${c}/${w}/${s}`] = null;
      for (const i in T || {}) if (T[i].sid === s) { u[`images/${c}/${i}`] = null; u[`thumbs/${c}/${i}`] = null; }
      await ref().update(u);
    }
  });
}
