/* 활동지를 A4 PDF로 만들어 내려받아요. 글과 그림을 캔버스에 그려 PDF 한 쪽씩 담아요. */
const Sheet = (() => {
  const W = 1240, H = 1754, M = 96, IN = W - M * 2, INK = '#14234B', MUTE = '#5B6478', LINE = '#DDE2EC', FONT = '"Pretendard Variable",Pretendard,"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  const enc = new TextEncoder(), today = () => { const d = new Date(); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };
  const clean = s => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, '_').replace(/^\.+|\.+$/g, '') || '활동지';
  function save(blob, name) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  const load = src => new Promise((ok, no) => { const i = new Image; i.onload = () => ok(i); i.onerror = no; i.src = src; });

  function Doc() {
    let who = '', sub = '';
    const c = document.createElement('canvas'), x = c.getContext('2d'), pages = []; c.width = W; c.height = H; let y = 0, open = false;
    const font = (s, w) => { x.font = `${w} ${s}px ${FONT}`; };
    async function close() { if (!open) return; font(20, 500); x.fillStyle = MUTE; x.textAlign = 'center'; x.fillText(String(pages.length + 1), W / 2, H - 48); x.textAlign = 'left'; const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); pages.push(new Uint8Array(await b.arrayBuffer())); open = false; }
    async function page() { await close(); open = true; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); ['#EF6B5B', '#1F8A84', '#F2B84B', '#6C7BE8', '#C9A24B', '#22376B'].forEach((k, i) => { x.fillStyle = k; x.fillRect(W / 6 * i, 0, W / 6 + 1, 14); }); x.textBaseline = 'alphabetic'; font(22, 700); x.fillStyle = INK; x.fillText('AI 아트 스튜디오 활동지', M, 74); font(22, 500); x.fillStyle = MUTE; x.textAlign = 'right'; x.fillText(fit(who + ' · ' + sub, IN - 330), W - M, 74); x.textAlign = 'left'; x.fillStyle = LINE; x.fillRect(M, 92, IN, 2); y = 126; }
    const fit = (t, w) => { while (t && x.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; };
    const need = async h => { if (y + h > H - 90) await page(); };
    /* 낱말 단위로 줄을 바꾸고, 너무 긴 낱말만 글자 단위로 나눠요 */
    function wrap(t, w) {
      const out = []; for (const para of String(t).split('\n')) { let l = ''; for (const tok of para.split(/(\s+)/)) { if (x.measureText(l + tok).width <= w) { l += tok; continue; } if (l.trim()) { out.push(l.trimEnd()); l = ''; } if (!tok.trim()) continue; for (const ch of tok) { if (x.measureText(l + ch).width > w) { out.push(l); l = ''; } l += ch; } } out.push(l.trimEnd()); } return out;
    }
    async function text(t, { s = 25, w = 400, c: k = INK, gap = 0, bar = '' } = {}) { font(s, w); const lh = s * 1.55, L = wrap(t, IN - (bar ? 28 : 0)); for (const l of L) { await need(lh); font(s, w); if (bar) { x.fillStyle = bar; x.fillRect(M, y, 5, lh + 1); } x.fillStyle = k; x.fillText(l, M + (bar ? 26 : 0), y + s * 1.12); y += lh; } y += gap; }
    const q = async t => { font(25, 700); await need(wrap(t, IN).length * 39 + 46); await text(t, { w: 700, gap: 6 }); };
    async function head(p, t, room = 200) { await need(room); if (y > 130) y += 18; const k = LESSONS[lessonOf(p)][3]; font(34, 700); const L = wrap(t, IN - 130), h = L.length * 46 + 26; x.fillStyle = k; x.fillRect(M, y, 98, h); x.fillStyle = lessonOf(p) % 2 && lessonOf(p) !== 6 || lessonOf(p) === 4 ? '#0E1730' : '#fff'; font(no(p).length > 3 ? 21 : 26, 700); x.textAlign = 'center'; x.fillText(no(p) + '쪽', M + 49, y + h / 2 + 9); x.textAlign = 'left'; font(34, 700); x.fillStyle = INK; L.forEach((l, i) => x.fillText(l, M + 122, y + 47 + i * 46)); y += h + 24; }
    async function chips(o, v) { font(23, 600); let cx = M; await need(60); for (const t of o) { font(23, 600); const w = Math.min(IN, x.measureText(t).width + 40); if (cx + w > W - M) { cx = M; y += 58; await need(60); font(23, 600); } const on = v === t; x.beginPath(); x.roundRect(cx, y, w, 46, 9); x.fillStyle = on ? INK : '#F1F4FA'; x.fill(); x.fillStyle = on ? '#fff' : MUTE; x.fillText(fit(t, w - 30), cx + 20, y + 31); cx += w + 10; } y += 76; }
    async function checks(o, v) { for (let i = 0; i < o.length; i++) { font(24, 400); const L = wrap(o[i], IN - 46), h = L.length * 36 + 8; await need(h); const on = v.includes(i); x.lineWidth = 2.5; x.strokeStyle = on ? '#1F8A84' : '#A9B3C9'; x.fillStyle = '#1F8A84'; x.beginPath(); x.roundRect(M, y + 4, 27, 27, 5); on ? x.fill() : x.stroke(); if (on) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(M + 6, y + 18); x.lineTo(M + 12, y + 24); x.lineTo(M + 21, y + 11); x.stroke(); } font(24, 400); x.fillStyle = INK; L.forEach((l, j) => x.fillText(l, M + 44, y + 27 + j * 36)); y += h; } y += 20; }
    async function table(rows) {
      const n = rows[0].length, first = 210, rest = (IN - first) / (n - 1), ws = rows[0].map((_, i) => i ? rest : first); let head1 = true;
      const draw = async (r, hd) => { const L = r.map((t, i) => { font(21, hd || !i ? 700 : 400); return wrap(t || (hd ? '' : '—'), ws[i] - 24); }), h = Math.max(...L.map(l => l.length)) * 32 + 20; if (y + h > H - 90) { await page(); if (!hd) await draw(rows[0], true); } let cx = M; r.forEach((_, i) => { x.fillStyle = hd || !i ? '#EEF2F9' : '#fff'; x.fillRect(cx, y, ws[i], h); x.strokeStyle = '#C9D1E0'; x.lineWidth = 1.5; x.strokeRect(cx, y, ws[i], h); font(21, hd || !i ? 700 : 400); x.fillStyle = INK; L[i].forEach((l, j) => x.fillText(l, cx + 12, y + 32 + j * 32)); cx += ws[i]; }); y += h; };
      for (const r of rows) { await draw(r, head1); head1 = false; } y += 26;
    }
    async function pics(list, big) { /* [이름, 그림] 여러 장을 나란히 */
      const per = big ? 1 : Math.min(3, list.length); for (let i = 0; i < list.length; i += per) { const R = list.slice(i, i + per), bw = (IN - (per - 1) * 20) / per, max = big ? 640 : per === 1 ? 460 : 340, dim = R.map(r => { if (!r[1]) return [bw, 110]; const s = Math.min(bw / r[1].width, max / r[1].height); return [r[1].width * s, r[1].height * s]; }), h = Math.max(...dim.map(d => d[1])); await need(h + 52); R.forEach((r, j) => { const cx = M + j * (bw + 20); font(23, 700); x.fillStyle = INK; x.fillText(fit(r[0], bw), cx, y + 26); if (r[1]) x.drawImage(r[1], cx, y + 42, dim[j][0], dim[j][1]); else { x.fillStyle = '#F1F4FA'; x.fillRect(cx, y + 42, bw, 90); font(21, 400); x.fillStyle = MUTE; x.fillText('이미지 없음', cx + 18, y + 94); } x.strokeStyle = LINE; x.lineWidth = 1.5; if (r[1]) x.strokeRect(cx, y + 42, dim[j][0], dim[j][1]); }); y += h + 72; }
    }
    async function colors(list) { await need(100); const bw = Math.min(330, IN / list.length); list.forEach(([l, v], i) => { const cx = M + i * bw; x.fillStyle = /^#[0-9a-f]{6}$/i.test(v) ? v : '#fff'; x.fillRect(cx, y, 62, 62); x.strokeStyle = LINE; x.strokeRect(cx, y, 62, 62); font(22, 700); x.fillStyle = INK; x.fillText(l, cx + 76, y + 26); font(20, 400); x.fillStyle = MUTE; x.fillText(v, cx + 76, y + 54); }); y += 92; }
    async function graph(P) { await need(330); const X = i => M + 130 + i * 230, Y = v => y + 250 - v * 2.2; font(19, 400); [0, 50, 100].forEach(v => { x.strokeStyle = LINE; x.lineWidth = 2; x.beginPath(); x.moveTo(M + 60, Y(v)); x.lineTo(M + 690, Y(v)); x.stroke(); x.fillStyle = MUTE; x.textAlign = 'right'; x.fillText(v + '%', M + 50, Y(v) + 7); }); x.textAlign = 'center'; x.strokeStyle = '#6C7BE8'; x.lineWidth = 5; x.beginPath(); let st = false; P.forEach((v, i) => { if (v == null) return; st ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)); st = true; }); x.stroke(); P.forEach((v, i) => { x.fillStyle = MUTE; font(20, 500); x.fillText(['5장', '20장', '50장'][i], X(i), y + 288); if (v == null) return; x.fillStyle = '#6C7BE8'; x.beginPath(); x.arc(X(i), Y(v), 9, 0, 7); x.fill(); x.fillStyle = INK; font(21, 700); x.fillText(v + '%', X(i), Y(v) - 18); }); x.textAlign = 'left'; y += 320; }
    async function end() {
      await close(); const out = [], pos = []; let n = 0; const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; out.push(b); n += b.length; }, obj = (i, ...d) => { pos[i] = n; put(i + ' 0 obj\n'); d.forEach(put); put('\nendobj\n'); };
      put('%PDF-1.4\n%\u00e2\u00e3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`);
      pages.forEach((j, i) => { const k = 3 + i * 3, s = 'q 595 0 0 842 0 0 cm /I Do Q'; obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`); obj(k + 1, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`, j, '\nendstream'); obj(k + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); });
      const at = n, N = 3 + pages.length * 3; put(`xref\n0 ${N}\n0000000000 65535 f \n` + Array.from({ length: N - 1 }, (_, i) => String(pos[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${at}\n%%EOF`);
      return new Blob(out, { type: 'application/pdf' });
    }
    return { set: (a, b) => { who = a; sub = b; }, page, text, q, head, chips, checks, table, pics, colors, graph, end };
  }

  const has = (p, v) => fields(p).some(f => { const x = v?.[f.id]; return Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.values(x).some(y => String(y).trim()) : x != null && String(x).trim(); });
  /* 쓴 내용이 있는 활동 쪽만 골라요. lesson이 없으면 전체 */
  const filled = (ans, lesson) => { const o = []; for (const p of ORDER) if ((lesson == null || lessonOf(p) === lesson) && has(p, ans[p])) o.push(p); return o; };

  /* 한 학생의 활동지를 문서 d에 이어서 그려요 */
  async function draw(d, { nick, cname, ans, pages, works = [], pic }) {
    const sample = nick + cname + '가나다'; await Promise.all([400, 500, 600, 700].map(w => document.fonts.load(`${w} 24px "Pretendard Variable"`, sample + JSON.stringify(pages.map(p => [title(p), ACT[p], ans[p]])) + JSON.stringify(works)).catch(() => {})));
    d.set(nick, cname + ' · ' + today()); const img = async id => { try { return id ? await load(await pic(id)) : null; } catch (e) { return null; } }; if (pages.length) await d.page();
    for (const p of pages) {
      const v = ans[p] || {}, F = ACT[p]; await d.head(p, title(p), /^(im|sk|fs)$/.test(F.find(f => KEEP.includes(f.t))?.t) ? 640 : 200);
      for (let i = 0; i < F.length; i++) {
        const f = F[i], a = v[f.id];
        if (f.t === 'tx' || f.t === 'pr' || f.t === 'pf' || f.t === 'qr') { if (f.opt && !a) continue; await d.q(f.t === 'qr' && !f.opt ? '작품집 링크' : f.l); await d.text(a && String(a).trim() ? a : '—', { bar: LESSONS[lessonOf(p)][3], gap: 26 }); }
        else if (f.t === 'ch') { await d.q(f.l); await d.chips(f.o, a); }
        else if (f.t === 'ck') { await d.q(f.l); await d.checks(f.o, a || []); }
        else if (f.t === 'tb') { await d.q(f.l === '정확도는 자동으로 계산돼요' ? '데이터 실험 기록' : f.l); await d.table([['', ...f.cols, ...(f.acc ? ['정확도'] : [])], ...f.rows.map((r, y) => [r, ...f.cols.map((_, x) => String(a?.[y + '_' + x] ?? '')), ...(f.acc ? [a?.[y + '_0'] && !isNaN(a[y + '_0']) ? Math.round(a[y + '_0'] * 10) + '%' : ''] : [])])]); }
        else if (f.t === 'im' || f.t === 'sk') { const L = []; while (F[i] && (F[i].t === 'im' || F[i].t === 'sk')) { if (v[F[i].id] || F[i + 1]?.t === f.t || L.length) L.push([F[i].l, await img(v[F[i].id])]); else L.push([F[i].l, null]); i++; } i--; await d.pics(L); }
        else if (f.t === 'st') { await d.q('온라인 전시회에 올린 사이트'); await d.text(a?.t || '—', { gap: 26 }); }
        else if (f.t === 'fs') { const L = []; for (const y of a || []) L.push([y.n, await img(y.i)]); await d.q(f.l); if (L.length) await d.pics(L); else await d.text('—', { gap: 26 }); }
        else if (f.t === 'co') { const L = []; while (F[i]?.t === 'co') { L.push([F[i].l, v[F[i].id] || F[i].d]); i++; } i--; await d.colors(L); }
        else if (f.t === 'mk') { const t = f.ids.map(k => v[k]).filter(Boolean).join(', '); if (t) { await d.q(f.l); await d.text(t, { w: 600, bar: INK, gap: 26 }); } }
        else if (f.t === 'ac') { const R = ans[75]?.ex || {}, P = [0, 1, 2].map(y => R[y + '_0'] && !isNaN(R[y + '_0']) ? Math.min(100, R[y + '_0'] * 10) : null); if (P.some(x => x != null)) await d.graph(P); }
        else if (f.t === 'qz') { await d.q('용어 퀴즈 점수'); await d.text(a || '—', { gap: 26 }); }
      }
    }
    for (const w of works) {
      await d.page(); await d.text('내 작품 · ' + (LESSONS[w.lesson]?.[2] || ''), { s: 22, w: 600, c: MUTE }); await d.text(w.title, { s: 38, w: 700, gap: 14 }); await d.pics([['', await img((isSite(w) ? 't:' : '') + w.img)]], true);
      for (const [l, t] of [['사용 도구', w.tool], ['사용한 프롬프트', w.prompt], ['작품 설명', w.desc]]) if (t) { await d.q(l); await d.text(t, { gap: 18 }); }
      await d.text('이 작품은 AI로 생성한 이미지를 바탕으로 편집해 완성했습니다.', { s: 22, c: MUTE });
    }
  }
  async function pdf(one) { const d = Doc(); await draw(d, one); return d.end(); }

  /* 압축하지 않는 zip (PDF 여러 개 묶기) */
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  async function zip(files) {
    const out = [], dir = []; let at = 0; const now = new Date(), dt = [now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate()];
    const rec = (sig, ls) => { const b = new DataView(new ArrayBuffer(4 + ls.reduce((s, l) => s + l[1], 0))); b.setUint32(0, sig, true); let o = 4; for (const [v, n] of ls) { n === 2 ? b.setUint16(o, v, true) : b.setUint32(o, v, true); o += n; } return new Uint8Array(b.buffer); };
    for (const [name, blob] of files) { const n = enc.encode(name), d = new Uint8Array(await blob.arrayBuffer()); let c = ~0; for (const b of d) c = crcT[(c ^ b) & 255] ^ c >>> 8; c = ~c >>> 0; const base = [[20, 2], [0x800, 2], [0, 2], [dt[0], 2], [dt[1], 2], [c, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]], h = rec(0x04034b50, base); out.push(h, n, d); dir.push(rec(0x02014b50, [[20, 2], ...base, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]), n); at += h.length + n.length + d.length; }
    const size = dir.reduce((s, b) => s + b.length, 0); return new Blob([...out, ...dir, rec(0x06054b50, [[0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2]])], { type: 'application/zip' });
  }
  return { pdf, draw, book: Doc, zip, save, clean, filled, part: l => l == null ? '전체' : l ? l + '차시' : '오리엔테이션' };
})();
