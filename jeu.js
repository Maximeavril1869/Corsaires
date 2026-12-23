/* Corsaires — moteur pur. Jeu de plis en 10 manches : annoncer exactement son nombre de plis. */
(function (root, f) { var x = f(); if (typeof module !== "undefined" && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function marque(G, g, bas, but) { G.R.phase = 'over'; G.R.gain = g; G.rounds.push(g.slice()); G.totals = G.totals.map(function (t, p) { return t + g[p]; }); }
  /* cartes numérotées : 'v7' = verte 7 (v, j, o, n ; n = noire, atout). Spéciales : pi pirate, ti tigresse, ro capitaine, si sirène, fu fuite, bu butin, kr kraken, ba baleine ; suffixe numérique pour l'unicité. */
  var NOMS = { v: 'verte', j: 'jaune', o: 'violette', n: 'noire', pi: 'Pirate', ti: 'Tigresse', ro: 'Capitaine', si: 'Sirène', fu: 'Fuite', bu: 'Butin', kr: 'Kraken', ba: 'Baleine' };
  function genre(c) { return /^[vjon]\d/.test(c) ? c[0] : c.slice(0, 2); } function val(c) { return /^[vjon]\d/.test(c) ? +c.slice(1) : 0; } function num(c) { return val(c) > 0; }
  function paquet(ext) { var d = []; 'vjon'.split('').forEach(function (k) { for (var i = 1; i <= 14; i++) d.push(k + i); }); for (var i = 0; i < 5; i++) d.push('pi' + i, 'fu' + i); d.push('ti0', 'ro0', 'si0', 'si1'); if (ext) d.push('bu0', 'bu1', 'kr0', 'ba0'); return d; }
  function ordre(c) { var g = genre(c); return ['fu', 'bu', 'v', 'j', 'o', 'n', 'si', 'pi', 'ti', 'ro', 'kr', 'ba'].indexOf(g) * 20 + val(c); }
  function tri(h) { return h.sort(function (a, b) { return ordre(a) - ordre(b); }); }
  function newRound(G) {
    var d = melange(paquet(G.opt.ext === 'oui')), c = Math.min(G.roundNo, Math.floor(d.length / G.n)), don = G.mem.don == null ? rnd(G.n) : (G.mem.don + 1) % G.n; G.mem.don = don;
    G.R = { phase: 'mise', turn: don, c: c, main: G.seats.map(function () { return tri(d.splice(0, c)); }), mise: G.seats.map(function () { return null; }), pris: G.seats.map(function () { return 0; }), bonus: G.seats.map(function () { return 0; }), pli: [], der: null, no: 0, vues: [], all: [] };
  }
  function attend(G) { var R = G.R; return R.phase === 'over' ? [] : R.phase === 'mise' ? serie(G.n).filter(function (p) { return R.mise[p] == null; }) : [R.turn]; }
  function couleur(pli) {      // couleur demandée, ou null si aucune
    for (var i = 0; i < pli.length; i++) { var g = genre(pli[i].c); if (num(pli[i].c)) return g; if (g !== 'fu' && g !== 'bu' && !(g === 'ti' && pli[i].f)) return null; } return null;
  }
  function jouables(G, p) { var k = couleur(G.R.pli), h = G.R.main[p]; return k && h.some(function (c) { return genre(c) === k; }) ? h.filter(function (c) { return genre(c) === k || !num(c); }) : h.slice(); }
  function role(x) { var g = genre(x.c); return g === 'ti' ? (x.f ? 'fu' : 'pi') : g === 'bu' ? 'fu' : g; }
  function normal(pli) {      // indice de la carte gagnante, hors monstres
    var s = serie(pli.length), r = pli.map(role), t; function prem(k) { return r.indexOf(k); }
    if (prem('ro') >= 0) return prem('si') >= 0 ? prem('si') : prem('ro');
    if (prem('pi') >= 0) return prem('pi'); if (prem('si') >= 0) return prem('si');
    var k = couleur(pli); if (!k) { t = s.filter(function (i) { return num(pli[i].c); }); k = t.length ? genre(pli[t[0]].c) : null; }
    var l = s.filter(function (i) { return genre(pli[i].c) === 'n'; }); if (!l.length) l = s.filter(function (i) { return genre(pli[i].c) === k; });
    if (!l.length) return r.findIndex(function (x) { return x === 'fu'; }) >= 0 ? prem('fu') : 0;
    return l.reduce(function (a, b) { return val(pli[b].c) > val(pli[a].c) ? b : a; });
  }
  function gagnant(pli) {      // { i: gagnant ou -1, m: qui entame ensuite }
    var kr = pli.findIndex(function (x) { return genre(x.c) === 'kr'; }), ba = pli.findIndex(function (x) { return genre(x.c) === 'ba'; }), reste = pli.filter(function (x) { return genre(x.c) !== 'kr' && genre(x.c) !== 'ba'; });
    if (kr < 0 && ba < 0) { var i = normal(pli); return { i: i, m: i }; }
    if (kr > ba) return { i: -1, m: reste.length ? pli.indexOf(reste[normal(reste)]) : kr };
    var n = serie(pli.length).filter(function (i) { return num(pli[i].c); }); if (!n.length) return { i: -1, m: ba };
    n = n.reduce(function (a, b) { return val(pli[b].c) > val(pli[a].c) ? b : a; }); return { i: n, m: n };
  }
  function finPli(G) {
    var R = G.R, g = gagnant(R.pli), P = R.pli, w = g.i < 0 ? -1 : P[g.i].p, b = 0, r = P.map(role), baleine = P.some(function (x) { return genre(x.c) === 'ba'; });
    if (w >= 0) {
      R.pris[w]++; P.forEach(function (x) { if (val(x.c) === 14) b += genre(x.c) === 'n' ? 20 : 10; });
      if (!baleine) { var rg = r[g.i]; if (rg === 'pi') b += 20 * r.filter(function (x) { return x === 'si'; }).length; if (rg === 'ro') b += 30 * r.filter(function (x) { return x === 'pi'; }).length; if (rg === 'si' && r.indexOf('ro') >= 0) b += 40; P.forEach(function (x) { if (genre(x.c) === 'bu' && x.p !== w) R.all.push([x.p, w]); }); }
      R.bonus[w] += b;
    }
    G.note = w < 0 ? 'Le pli disparaît !' : nom(G, w) + ' remporte le pli' + (b ? ' (bonus ' + b + ')' : '') + '.'; R.der = { w: w, pli: P }; R.pli = []; R.turn = P[g.m].p;
    if (++R.no === R.c) {
      var ok = R.mise.map(function (m, p) { return m === R.pris[p]; });
      marque(G, R.mise.map(function (m, p) { var s = m === 0 ? (ok[p] ? 10 : -10) * R.c : ok[p] ? 20 * m + R.bonus[p] : -10 * Math.abs(m - R.pris[p]); R.all.forEach(function (a) { if (a.indexOf(p) >= 0 && ok[a[0]] && ok[a[1]]) s += 20; }); return s; })); G.over = G.roundNo >= G.opt.manches;
    }
  }
  function act(G, p, a) {
    var R = G.R; if (!a) return false;
    if (R.phase === 'mise' && a.t === 'mise') { if (!(a.v >= 0 && a.v <= R.c) || a.v % 1) return false; R.mise[p] = a.v; if (R.mise.indexOf(null) < 0) { R.phase = 'plis'; G.note = 'Mises : ' + R.mise.map(function (m, q) { return nom(G, q) + ' : ' + m; }).join(', ') + '.'; } return true; }
    if (R.phase !== 'plis' || a.t !== 'carte' || jouables(G, p).indexOf(a.c) < 0) return false;
    R.main[p].splice(R.main[p].indexOf(a.c), 1); R.vues.push(a.c); R.pli.push({ p: p, c: a.c, f: genre(a.c) === 'ti' && a.f ? 1 : 0 }); if (R.pli.length === 1 && R.no) G.note = '';
    if (R.pli.length === G.n) finPli(G); else R.turn = (R.turn + 1) % G.n; return true;
  }
  /* ---------- Ordinateur ---------- */
  function proba(G, c) { var g = genre(c), n = G.n - 1, x = val(c); if (g === 'fu' || g === 'bu' || g === 'kr') return 0; if (g === 'ro') return .93; if (g === 'pi' || g === 'ti') return Math.pow(.92, n); if (g === 'si') return Math.pow(.84, n); if (g === 'ba') return .15; if (g === 'n') return Math.pow(.42 + x * .036, n * .75); return Math.pow(x / 15, n * 1.15) * .72; }
  function simple(G, p) {
    var R = G.R, niv = G.seats[p].bot, h = R.main[p];
    if (R.phase === 'mise') { var e = h.reduce(function (s, c) { return s + proba(G, c); }, 0) + (niv === 1 ? Math.random() * 2.4 - 1.2 : niv === 2 ? Math.random() * .6 - .3 : 0); return { t: 'mise', v: Math.max(0, Math.min(R.c, Math.round(e))) }; }
    var j = jouables(G, p).sort(function (a, b) { return proba(G, a) - proba(G, b) || ordre(a) - ordre(b); }), veut = R.mise[p] - R.pris[p], c;
    if (niv === 1 && Math.random() < .35) { c = j[rnd(j.length)]; return { t: 'carte', c: c, f: veut <= 0 ? 1 : 0 }; }
    var ga = [], pe = [], der = R.pli.length === G.n - 1; j.forEach(function (x) { var t = R.pli.concat({ p: p, c: x, f: veut <= 0 ? 1 : 0 }), g = gagnant(t).i; (g === t.length - 1 ? ga : pe).push(x); });
    if (veut > 0) c = ga.length ? (der ? ga[0] : ga[ga.length - 1]) : pe[0]; else c = pe.length ? pe[pe.length - 1] : ga[0];
    return { t: 'carte', c: c, f: veut <= 0 ? 1 : 0 };
  }
  function bot(G, p) {
    var R = G.R, l = []; if (G.seats[p].bot < 3) return simple(G, p);
    if (R.phase === 'mise') { var m = simple(G, p).v; [m - 1, m, m + 1, m + 2].forEach(function (v) { if (v >= 0 && v <= R.c) l.push({ t: 'mise', v: v }); }); }
    else jouables(G, p).forEach(function (c) { l.push({ t: 'carte', c: c, f: 0 }); if (genre(c) === 'ti') l.push({ t: 'carte', c: c, f: 1 }); });
    if (l.length < 2) return l[0];
    var inc = paquet(G.opt.ext === 'oui').filter(function (c) { return R.main[p].indexOf(c) < 0 && R.vues.indexOf(c) < 0; }), pts = l.map(function () { return 0; }), base = JSON.stringify(G), i;
    for (i = 0; i < (R.phase === 'mise' ? 24 : 14); i++) { var d = melange(inc.slice()), ms = R.main.map(function (h, q) { return q === p ? h : tri(d.splice(0, h.length)); });
      l.forEach(function (x, j) { var g = JSON.parse(base), n = 0; g.R.main = ms.map(function (h) { return h.slice(); }); g.R.mise = g.R.mise.map(function (y, q) { return R.phase === 'mise' ? null : y; }); g.seats.forEach(function (z) { z.bot = 2; }); act(g, p, x); while (g.R.phase !== 'over' && n++ < 120) { var q = attend(g)[0]; act(g, q, simple(g, q)); } if (g.R.gain) g.R.gain.forEach(function (y, q) { pts[j] += q === p ? y : -y / (g.n - 1) * .3; }); }); }
    return l[pts.indexOf(Math.max.apply(null, pts))];
  }
  return { id: 'corsaires', nom: 'Corsaires', format: 1, NOMS: NOMS, genre: genre, val: val, num: num, jouables: jouables, gagnant: gagnant, couleur: couleur, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6]; }, botsDefaut: function (m) { return m === 'solo' ? 3 : 2; },
    texteSolo: '2 à 8 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [{ k: 'manches', titre: 'Manches', choix: [[5, '5'], [7, '7'], [10, '10']], def: 10 }, { k: 'ext', titre: 'Kraken, Baleine et Butin', choix: [['non', 'Sans'], ['oui', 'Avec']], def: 'non', aide: 'À ajouter quand les bases sont acquises.' }],
    delai: function (G) { return G.R.phase === 'mise' ? 300 : G.R.pli.length ? 950 : 1500; }, newRound: newRound, attend: attend, act: act, bot: bot, winners: function (G) { var m = Math.max.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
