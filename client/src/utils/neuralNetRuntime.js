// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Neural network diagrams: the whole engine as one function that uses
// nothing outside itself, so the editor, the canvas and the server call it
// as a module and a deck runs it from its source (as the periodic table's
// runtime is). Inside: NN, the spec language (one layer a line), shapes and
// parameters, the four drawings (blocks, tensors, neurons, table) and
// PyTorch code; TEMPLATES; DRILL, the zoomed-in levels (layer, tensor,
// channel, unit) with illustrative values; and the element itself: its
// settings, steps, paths into the hierarchy, still drawings, cards and the
// live viewer. Written in ES5, like the decks' other runtimes.

/* eslint-disable no-var, prefer-const, no-useless-escape */
export function neuralNetRuntime() {
  'use strict'
  var NN = (function () {
    'use strict';

    // ---------- Shapes (no batch dimension). t: 'vec' [n], 'img' [C, H, W],
    // 'seq' [L, d] (tokens as vectors), 'ids' [L] (token ids)
    function S(t, d) { return { t: t, d: d }; }
    function fmt(s) { if (!s) return '?'; return s.t === 'ids' ? s.d[0] + ' tokens' : s.d.join('×'); }
    function same(a, b) { return !!a && !!b && a.t === b.t && a.d.join() === b.d.join(); }
    function num(n) { return Math.round(n).toLocaleString('en-US'); }
    function compact(n) {
      if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 1 : 2) + 'B';
      if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M';
      if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K';
      return num(n);
    }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function n1(v) { return String(Math.round(v * 10) / 10); }

    // ---------- Layers
    var FAM = {
      io: { name: 'Input and output', hue: 210, sat: 0.15 },
      conv: { name: 'Convolution', hue: 212 },
      pool: { name: 'Pooling and resizing', hue: 350 },
      linear: { name: 'Linear', hue: 268 },
      norm: { name: 'Normalization', hue: 44 },
      act: { name: 'Activation', hue: 220, sat: 0.12 },
      attn: { name: 'Attention', hue: 24 },
      embed: { name: 'Embedding and tokens', hue: 160 },
      rnn: { name: 'Recurrent', hue: 322 },
      merge: { name: 'Merge', hue: 220, sat: 0.12 },
      shape: { name: 'Reshaping', hue: 188 },
    };
    var kk = function (a, i, d) { return a.n[i] != null ? a.n[i] : d; };
    var bias = function (a, n) { return a.flags.nobias ? 0 : n; };
    function needs(t, s, what) { return s.t === t ? null : what + ' needs ' + ({ img: 'an image (channels × height × width)', seq: 'a sequence of vectors (tokens × features)', vec: 'a vector', ids: 'token ids (input … tokens)' })[t] + ', not ' + fmt(s); }
    function feat(s) { return s.t === 'img' ? s.d[0] : s.d[s.d.length - 1]; }
    function convOut(n, k, s, p, d) { return Math.floor((n + 2 * p - d * (k - 1) - 1) / s) + 1; }
    function pad(a, k) { return a.flags.same ? Math.floor((k - 1) * (a.d || 1) / 2) : a.p || 0; }
    var shapeKeep = function (a, ins) { return { out: ins[0] }; };
    function normParams(s) { return 2 * feat(s); }
    function act(label, desc) { return { fam: 'act', minor: true, label: function () { return label; }, desc: desc, infer: shapeKeep }; }

    var L = {
      input: {
        fam: 'io', label: function (a) { return a.label || 'Input'; }, desc: 'The data the network starts from, without the batch dimension.',
        infer: function (a) {
          var d = a.shape || (a.n.length ? [a.n[0]] : null);
          if (!d) return { err: 'Give the input a shape: input 3x224x224, input 784 or input 128 tokens' };
          if (a.flags.tokens) return { out: S('ids', [d[0]]) };
          return { out: S(d.length === 3 ? 'img' : d.length === 2 ? 'seq' : 'vec', d) };
        },
      },
      linear: {
        fam: 'linear', label: function (a) { return 'Linear, ' + kk(a, 0, '?'); }, desc: 'Each output is a weighted sum of all the inputs, plus a bias.',
        infer: function (a, ins) {
          var s = ins[0], N = a.n[0];
          if (!N) return { err: 'Linear needs a size: linear 128' };
          if (s.t === 'vec') return { out: S('vec', [N]), params: s.d[0] * N + bias(a, N), info: 'y = Wx + b, with W ' + N + '×' + s.d[0] };
          if (s.t === 'seq') return { out: S('seq', [s.d[0], N]), params: s.d[1] * N + bias(a, N), info: 'Applied to each of the ' + s.d[0] + ' tokens: W is ' + N + '×' + s.d[1] };
          return { err: 'Linear needs a vector or a sequence, not ' + fmt(s) + ': flatten it first' };
        },
      },
      conv: {
        fam: 'conv', label: function (a) { var k = a.k || 3; return 'Conv ' + k + '×' + k + ', ' + kk(a, 0, '?') + (a.s > 1 ? ', stride ' + a.s : ''); },
        desc: 'Slides learned filters across the image; each filter makes one output channel.',
        infer: function (a, ins) {
          var s = ins[0], e = needs('img', s, 'Conv'); if (e) return { err: e };
          var C = s.d[0], N = a.n[0], k = a.k || 3, st = a.s || 1, d = a.d || 1, g = a.g || 1, p = pad(a, k);
          if (!N) return { err: 'Conv needs a number of filters: conv 64 k3' };
          if (C % g || N % g) return { err: 'Groups (' + g + ') must divide the channels in (' + C + ') and out (' + N + ')' };
          var H = convOut(s.d[1], k, st, p, d), W = convOut(s.d[2], k, st, p, d);
          if (H < 1 || W < 1) return { err: 'A ' + k + '×' + k + ' filter doesn\'t fit in ' + s.d[1] + '×' + s.d[2] };
          return {
            out: S('img', [N, H, W]), params: N * (C / g) * k * k + bias(a, N),
            info: 'Height: (' + s.d[1] + ' + 2·' + p + ' − ' + (d > 1 ? d + '·' : '') + '(' + k + ' − 1) − 1) / ' + st + ' + 1 = ' + H + '. Each of ' + N + ' filters is ' + (C / g) + '×' + k + '×' + k + '.',
          };
        },
      },
      convt: {
        fam: 'conv', label: function (a) { var k = a.k || 2; return 'Up-conv ' + k + '×' + k + ', ' + kk(a, 0, '?'); }, desc: 'A learned upsampling, the reverse of a strided convolution.',
        infer: function (a, ins) {
          var s = ins[0], e = needs('img', s, 'Up-conv'); if (e) return { err: e };
          var C = s.d[0], N = a.n[0], k = a.k || 2, st = a.s || 2, p = a.p || 0;
          if (!N) return { err: 'Up-conv needs a number of filters: convT 64 k2 s2' };
          var H = (s.d[1] - 1) * st - 2 * p + k, W = (s.d[2] - 1) * st - 2 * p + k;
          return { out: S('img', [N, H, W]), params: N * C * k * k + bias(a, N), info: 'Height: (' + s.d[1] + ' − 1)·' + st + ' − 2·' + p + ' + ' + k + ' = ' + H };
        },
      },
      maxpool: { fam: 'pool', label: function (a) { var k = kk(a, 0, 2); return 'Max pool ' + k + '×' + k; }, desc: 'Keeps the largest value in each window, shrinking the map.', infer: pool },
      avgpool: { fam: 'pool', label: function (a) { var k = kk(a, 0, 2); return 'Avg pool ' + k + '×' + k; }, desc: 'Averages each window, shrinking the map.', infer: pool },
      gap: {
        fam: 'pool', label: function () { return 'Global avg pool'; }, desc: 'Averages each channel down to a single number.',
        infer: function (a, ins) { var e = needs('img', ins[0], 'Global pooling'); return e ? { err: e } : { out: S('vec', [ins[0].d[0]]) }; },
      },
      upsample: {
        fam: 'pool', label: function (a) { return 'Upsample ×' + kk(a, 0, 2); }, desc: 'Repeats each pixel to enlarge the map.',
        infer: function (a, ins) { var e = needs('img', ins[0], 'Upsample'); if (e) return { err: e }; var f = kk(a, 0, 2), s = ins[0]; return { out: S('img', [s.d[0], s.d[1] * f, s.d[2] * f]) }; },
      },
      flatten: {
        fam: 'shape', minor: false, label: function () { return 'Flatten'; }, desc: 'Lays every value out in one long vector.',
        infer: function (a, ins) { var s = ins[0]; if (s.t === 'vec') return { out: s }; if (s.t === 'ids') return { err: 'Embed token ids before flattening them' }; var n = s.d.reduce(function (x, y) { return x * y; }, 1); return { out: S('vec', [n]), info: s.d.join(' × ') + ' = ' + num(n) }; },
      },
      bn: { fam: 'norm', minor: true, label: function () { return 'BatchNorm'; }, desc: 'Normalizes each channel over the batch, then scales and shifts it.', infer: function (a, ins) { return ins[0].t === 'ids' ? { err: 'Embed token ids first' } : { out: ins[0], params: normParams(ins[0]), info: 'A scale and a shift for each of ' + feat(ins[0]) + ' channels' }; } },
      ln: { fam: 'norm', minor: true, label: function () { return 'LayerNorm'; }, desc: 'Normalizes each token\'s features, then scales and shifts them.', infer: function (a, ins) { return ins[0].t === 'ids' ? { err: 'Embed token ids first' } : { out: ins[0], params: normParams(ins[0]) }; } },
      gn: {
        fam: 'norm', minor: true, label: function (a) { return 'GroupNorm ' + kk(a, 0, 32); }, desc: 'Normalizes groups of channels within each example.',
        infer: function (a, ins) { var e = needs('img', ins[0], 'GroupNorm'); if (e) return { err: e }; var G = kk(a, 0, 32); return ins[0].d[0] % G ? { err: G + ' groups don\'t divide ' + ins[0].d[0] + ' channels' } : { out: ins[0], params: 2 * ins[0].d[0] }; },
      },
      dropout: { fam: 'act', minor: true, label: function (a) { return 'Dropout ' + kk(a, 0, 0.5); }, desc: 'While training, zeroes a random share of the values.', infer: shapeKeep },
      relu: act('ReLU', 'Keeps positive values and zeroes the rest.'),
      gelu: act('GELU', 'A smooth ReLU, the usual choice in transformers.'),
      silu: act('SiLU', 'x times its sigmoid; smooth, and a little negative below zero.'),
      sigmoid: act('Sigmoid', 'Squashes each value into 0 to 1.'),
      tanh: act('Tanh', 'Squashes each value into −1 to 1.'),
      leakyrelu: act('Leaky ReLU', 'Like ReLU, but lets a little of the negative values through.'),
      softmax: { fam: 'act', minor: true, label: function (a) { return a.label || 'Softmax'; }, desc: 'Turns scores into probabilities that add up to 1.', infer: shapeKeep },
      add: { fam: 'merge', merge: true, refs: 1, label: function () { return 'Add'; }, desc: 'Adds the skipped-over input back: a residual connection.', infer: function (a, ins) { return same(ins[0], ins[1]) ? { out: ins[0] } : { err: 'Can\'t add ' + fmt(ins[0]) + ' and ' + fmt(ins[1]) + (ins[0] && ins[1] && ins[0].t === 'img' && ins[1].t === 'img' ? '. Give the skip a 1×1 conv' + (ins[0].d[1] !== ins[1].d[1] ? ' with stride ' + Math.round(ins[1].d[1] / ins[0].d[1]) : '') + ' to ' + ins[0].d[0] + ' channels' : '') }; } },
      concat: {
        fam: 'merge', merge: true, refs: 1, label: function () { return 'Concat'; }, desc: 'Stacks the two inputs\' channels together.',
        infer: function (a, ins) {
          var x = ins[0], y = ins[1];
          if (x.t !== y.t) return { err: 'Can\'t concatenate ' + fmt(x) + ' and ' + fmt(y) };
          if (x.t === 'img') return x.d[1] === y.d[1] && x.d[2] === y.d[2] ? { out: S('img', [x.d[0] + y.d[0], x.d[1], x.d[2]]), info: x.d[0] + ' + ' + y.d[0] + ' channels' } : { err: 'Can\'t concatenate ' + fmt(x) + ' and ' + fmt(y) + ': their heights and widths differ' };
          if (x.t === 'seq') return x.d[0] === y.d[0] ? { out: S('seq', [x.d[0], x.d[1] + y.d[1]]) } : { err: 'Can\'t concatenate ' + fmt(x) + ' and ' + fmt(y) };
          return { out: S('vec', [x.d[0] + y.d[0]]) };
        },
      },
      addnorm: { fam: 'norm', merge: true, refs: 1, label: function () { return 'Add & Norm'; }, desc: 'Adds the sublayer\'s input back, then normalizes (LayerNorm).', infer: function (a, ins) { return same(ins[0], ins[1]) ? { out: ins[0], params: normParams(ins[0]) } : { err: 'Can\'t add ' + fmt(ins[0]) + ' and ' + fmt(ins[1]) }; } },
      embed: {
        fam: 'embed', label: function (a) { return 'Embedding, ' + kk(a, 1, '?'); }, desc: 'Looks up a learned vector for each token.',
        infer: function (a, ins) { var e = needs('ids', ins[0], 'Embedding'); if (e) return { err: e }; var V = a.n[0], D = a.n[1]; if (!V || !D) return { err: 'Embedding needs a vocabulary and a size: embed 32000 512' }; return { out: S('seq', [ins[0].d[0], D]), params: V * D, info: 'A table of ' + num(V) + ' vectors of ' + D }; },
      },
      pos: {
        fam: 'embed', label: function (a) { return a.flags.learned ? 'Position (learned)' : 'Positional encoding'; }, desc: 'Adds each token\'s position, which attention can\'t see on its own.',
        infer: function (a, ins) { var e = needs('seq', ins[0], 'Positional encoding'); if (e) return { err: e }; return { out: ins[0], params: a.flags.learned ? ins[0].d[0] * ins[0].d[1] : 0, info: a.flags.learned ? 'A learned vector for each of ' + ins[0].d[0] + ' positions' : 'Sines and cosines; nothing learned' }; },
      },
      attn: {
        fam: 'attn', label: function (a) { return (a.flags.masked ? 'Masked attention, ' : 'Multi-head attention, ') + (a.h || kk(a, 0, 8)) + ' heads'; },
        desc: 'Each token looks at every token and takes a weighted mix of their values.',
        infer: function (a, ins) { var e = needs('seq', ins[0], 'Attention'); if (e) return { err: e }; var d = ins[0].d[1], h = a.h || kk(a, 0, 8); if (d % h) return { err: h + ' heads don\'t divide ' + d + ' features' }; return { out: ins[0], params: 4 * d * d + 4 * d, info: h + ' heads of ' + d / h + ' features; Q, K, V and the output are ' + d + '×' + d + (a.flags.masked ? '. Each token sees only those before it.' : '') }; },
      },
      crossattn: {
        fam: 'attn', refs: 1, label: function (a) { return 'Cross-attention, ' + (a.h || kk(a, 0, 8)) + ' heads'; }, desc: 'Each token looks at the encoder\'s output.',
        infer: function (a, ins) { var x = ins[0], m = ins[1]; var e = needs('seq', x, 'Cross-attention') || needs('seq', m, 'Cross-attention\'s memory'); if (e) return { err: e }; if (x.d[1] !== m.d[1]) return { err: 'The memory has ' + m.d[1] + ' features, the tokens ' + x.d[1] }; var d = x.d[1]; return { out: x, params: 4 * d * d + 4 * d, info: 'Queries from these ' + x.d[0] + ' tokens, keys and values from ' + m.d[0] }; },
      },
      ffn: {
        fam: 'linear', label: function (a) { return 'Feed-forward, ' + kk(a, 0, '?'); }, desc: 'The same two-layer network, applied to each token on its own.',
        infer: function (a, ins) { var e = needs('seq', ins[0], 'Feed-forward'); if (e) return { err: e }; var d = ins[0].d[1], D = a.n[0]; if (!D) return { err: 'Feed-forward needs a hidden size: ffn 2048' }; return { out: ins[0], params: 2 * d * D + D + d, info: d + ' → ' + D + ' → ' + d + ', ' + (a.flags.gelu ? 'GELU' : 'ReLU') + ' between' }; },
      },
      patch: {
        fam: 'embed', label: function (a) { var p = kk(a, 0, 16); return 'Patches ' + p + '×' + p + ', ' + kk(a, 1, '?'); }, desc: 'Cuts the image into squares and turns each into a token.',
        infer: function (a, ins) { var e = needs('img', ins[0], 'Patch embedding'); if (e) return { err: e }; var s = ins[0], P = kk(a, 0, 16), D = a.n[1]; if (!D) return { err: 'Patch embedding needs a size: patch 16 768' }; if (s.d[1] % P || s.d[2] % P) return { err: P + '-pixel patches don\'t tile ' + s.d[1] + '×' + s.d[2] }; var n = (s.d[1] / P) * (s.d[2] / P); return { out: S('seq', [n, D]), params: s.d[0] * P * P * D + D, info: (s.d[1] / P) + ' × ' + (s.d[2] / P) + ' = ' + n + ' patches of ' + s.d[0] + '×' + P + '×' + P + ' values' }; },
      },
      cls: { fam: 'embed', label: function () { return 'Class token'; }, desc: 'Adds a learned token whose final value stands for the whole input.', infer: function (a, ins) { var e = needs('seq', ins[0], 'A class token'); return e ? { err: e } : { out: S('seq', [ins[0].d[0] + 1, ins[0].d[1]]), params: ins[0].d[1] }; } },
      takecls: { fam: 'shape', label: function () { return 'Take class token'; }, desc: 'Keeps only the class token.', infer: function (a, ins) { var e = needs('seq', ins[0], 'Taking the class token'); return e ? { err: e } : { out: S('vec', [ins[0].d[1]]) }; } },
      meanpool: { fam: 'pool', label: function () { return 'Mean over tokens'; }, desc: 'Averages the tokens into one vector.', infer: function (a, ins) { var e = needs('seq', ins[0], 'Mean pooling'); return e ? { err: e } : { out: S('vec', [ins[0].d[1]]) }; } },
      lstm: { fam: 'rnn', label: rnnLabel('LSTM'), desc: 'Reads the sequence in order, carrying a memory from step to step.', infer: rnn(4) },
      gru: { fam: 'rnn', label: rnnLabel('GRU'), desc: 'Reads the sequence in order with a gated memory, simpler than an LSTM.', infer: rnn(3) },
    };
    function pool(a, ins) {
      var s = ins[0], e = needs('img', s, 'Pooling'); if (e) return { err: e };
      var k = kk(a, 0, 2), st = a.s || k, p = a.p || 0, H = convOut(s.d[1], k, st, p, 1), W = convOut(s.d[2], k, st, p, 1);
      if (H < 1) return { err: 'A ' + k + '×' + k + ' window doesn\'t fit in ' + s.d[1] + '×' + s.d[2] };
      return { out: S('img', [s.d[0], H, W]), info: 'Height: (' + s.d[1] + (p ? ' + 2·' + p : '') + ' − ' + k + ') / ' + st + ' + 1 = ' + H };
    }
    function rnnLabel(name) { return function (a) { return name + ', ' + kk(a, 0, '?') + (a.flags.bi ? ', both ways' : ''); }; }
    function rnn(gates) {
      return function (a, ins) {
        var e = needs('seq', ins[0], 'A recurrent layer'); if (e) return { err: e };
        var H = a.n[0], dirs = a.flags.bi ? 2 : 1, layers = a.layers || 1, din = ins[0].d[1], p = 0;
        if (!H) return { err: 'Give it a hidden size: lstm 256' };
        for (var i = 0; i < layers; i++) { p += dirs * gates * (H * (i ? H * dirs : din) + H * H + 2 * H); }
        return { out: a.flags.last ? S('vec', [H * dirs]) : S('seq', [ins[0].d[0], H * dirs]), params: p, info: gates + ' gates' + (layers > 1 ? ', ' + layers + ' layers' : '') + (a.flags.last ? '; keeps the last step' + (dirs > 1 ? ' of each direction' : '') : '') };
      };
    }
    var ALIAS = { dense: 'linear', fc: 'linear', conv2d: 'conv', convtranspose: 'convt', upconv: 'convt', deconv: 'convt', batchnorm: 'bn', layernorm: 'ln', groupnorm: 'gn', drop: 'dropout', mha: 'attn', attention: 'attn', cross: 'crossattn', mlp: 'ffn', embedding: 'embed', positional: 'pos', lrelu: 'leakyrelu', swish: 'silu', pool: 'maxpool', globalavgpool: 'gap', clstoken: 'cls', concatenate: 'concat', upsampling: 'upsample', patchify: 'patch' };
    var FOLD_HOSTS = { conv: 1, linear: 1, attn: 1, embed: 1, rnn: 1, shape: 0, pool: 0 };

    // ---------- The spec: one layer a line (or several, between commas), the
    // tensor flowing from each to the next
    function tokenize(s) { var out = [], re = /"([^"]*)"|(\S+)/g, m; while ((m = re.exec(s))) out.push(m[1] != null ? { q: m[1] } : m[2]); return out; }
    function splitOut(s, sep) {
      var parts = [], cur = '', q = false;
      for (var i = 0; i < s.length; i++) {
        if (s[i] === '"') q = !q;
        if (!q && s.substr(i, sep.length) === sep) { parts.push(cur); cur = ''; i += sep.length - 1; continue; }
        cur += s[i];
      }
      parts.push(cur);
      return parts;
    }

    function parse(text) {
      var M = { nodes: [], groups: [], cols: [{ name: '', dir: 1 }], errors: [], aliases: [] };
      var st = { cur: null, names: {}, stack: [], col: 0, branch: false, nameNext: [] };
      var err = function (line, msg) { M.errors.push({ line: line, msg: msg }); };
      String(text || '').split('\n').forEach(function (raw, li) {
        var line = li + 1, s = splitOut(raw, '#')[0].trim(), m;
        if (!s) return;
        if ((m = /^block(?:\s+(?:"([^"]*)"|([^\s"]+)))?(.*)$/i.exec(s))) {
          var g = { id: M.groups.length, name: m[1] != null ? m[1] : m[2] || 'Block', repeat: 1, collapsed: false, line: line, parent: st.stack.length ? st.stack[st.stack.length - 1] : null };
          tokenize(m[3]).forEach(function (t) {
            var r = typeof t === 'string' && /^[x×](\d+)$/i.exec(t);
            if (r) g.repeat = Math.max(1, Math.min(1000, +r[1]));
            else if (t === 'collapsed' || t === 'closed') g.collapsed = true;
            else err(line, 'A block takes a name, x6 to repeat it and "collapsed"; "' + (t.q || t) + '" isn\'t one of those');
          });
          M.groups.push(g); st.stack.push(g.id);
          return;
        }
        if (/^end$/i.test(s)) { if (!st.stack.length) err(line, 'This end has no block to close'); else st.stack.pop(); return; }
        if ((m = /^column(?:\s+"([^"]*)"|\s+(.+))?$/i.exec(s))) { M.cols.push({ name: m[1] || m[2] || '', dir: 1 }); st.col = M.cols.length - 1; st.cur = null; return; }
        if (/^turn$/i.test(s)) { M.cols.push({ name: '', dir: -M.cols[st.col].dir, turned: true }); st.col = M.cols.length - 1; return; }
        if ((m = /^from\s+@(\w+)$/i.exec(s))) {
          if (st.names[m[1]] == null) err(line, '@' + m[1] + ' isn\'t named yet');
          else { st.cur = st.names[m[1]]; st.branch = true; }
          return;
        }
        if ((m = /^@(\w+)$/.exec(s))) { if (st.cur == null) err(line, 'Nothing to name yet'); else { st.names[m[1]] = st.cur; M.aliases.push({ id: st.cur, name: m[1] }); } return; }
        var specs = [];
        if (s.indexOf('->') >= 0) {
          // 784 -> 128 relu -> 10: an input, then linear layers
          splitOut(s, '->').forEach(function (seg, i) {
            var toks = tokenize(seg.trim());
            if (!toks.length) return;
            var head = typeof toks[0] === 'string' && /^\d+([x×]\d+)*$/.test(toks[0]);
            if (head) specs.push([i === 0 && st.cur == null ? 'input' : 'linear', toks[0]]);
            var rest = head ? toks.slice(1) : toks, spec = null;
            rest.forEach(function (t) {
              if (typeof t === 'string' && (L[t.toLowerCase()] || ALIAS[t.toLowerCase()])) { spec = [t]; specs.push(spec); }
              else if (spec) spec.push(t); else specs.push([t]);
            });
          });
        } else {
          splitOut(s, ',').forEach(function (part) { var t = tokenize(part.trim()); if (t.length) specs.push(t); });
        }
        specs.forEach(function (toks) { layer(toks, line); });
      });
      if (st.stack.length) st.stack.forEach(function (id) { err(M.groups[id].line, 'Block "' + M.groups[id].name + '" has no end'); });

      function layer(toks, line) {
        var t0 = toks[0];
        if (typeof t0 !== 'string') { err(line, 'A line starts with a layer, such as conv or linear'); return; }
        var type = ALIAS[t0.toLowerCase()] || t0.toLowerCase(), def = L[type];
        if (!def) { err(line, '"' + t0 + '" isn\'t a layer this knows'); return; }
        var a = { n: [], flags: {}, refs: [], label: null, name: null, shape: null };
        toks.slice(1).forEach(function (t) {
          var m;
          if (typeof t === 'object') { a.label = t.q; return; }
          if ((m = /^@(\w+)$/.exec(t))) { if (def.refs && a.refs.length < def.refs) a.refs.push(m[1]); else a.name = m[1]; return; }
          if ((m = /^\d+(?:[x×]\d+)+$/i.exec(t))) { a.shape = t.split(/[x×]/i).map(Number); return; }
          if ((m = /^([ksdgh])(\d+)$/.exec(t))) { a[m[1]] = +m[2]; return; }
          if ((m = /^p(\d+)$/.exec(t))) { a.p = +m[1]; return; }
          if ((m = /^(?:n|layers=?)(\d+)$/.exec(t))) { a.layers = +m[1]; return; }
          if (t === 'p=same' || t === 'same') { a.flags.same = true; return; }
          if (/^-?\d*\.?\d+(e-?\d+)?$/.test(t)) { a.n.push(+t); return; }
          a.flags[t.toLowerCase()] = true;
        });
        var n = { id: M.nodes.length, type: type, a: a, line: line, col: st.col, groups: st.stack.slice(), branch: st.branch, inputs: [], refs: [], params: 0 };
        st.branch = false;
        if (type !== 'input') {
          if (st.cur == null) n.err = 'This has no input: start with an input line, or "from @name"';
          else n.inputs.push(st.cur);
        }
        if (def.refs && a.refs.length < def.refs) n.err = n.err || (def.label(a) + ' needs a tensor to take in: ' + type + ' @name');
        a.refs.forEach(function (r) {
          if (st.names[r] == null) n.err = n.err || '@' + r + ' isn\'t named yet';
          else { n.inputs.push(st.names[r]); n.refs.push(st.names[r]); }
        });
        if (a.name) st.names[a.name] = n.id;
        M.nodes.push(n);
        st.cur = n.id;
      }

      // Shapes and parameters, in order
      M.nodes.forEach(function (n) {
        var def = L[n.type];
        n.fam = def.fam; n.label = n.a.label || def.label(n.a); n.minor = !!def.minor; n.merge = !!def.merge;
        if (n.err) { err(n.line, n.err); return; }
        var ins = n.inputs.map(function (i) { return M.nodes[i].out; });
        if (ins.some(function (s) { return !s; })) { n.blocked = true; return; }
        var r = def.infer(n.a, ins, n);
        if (r.err) { n.err = r.err; err(n.line, r.err); return; }
        n.out = r.out; n.params = r.params || 0; n.info = r.info || '';
      });
      M.nodes.forEach(function (n) { n.inShape = n.inputs.length ? M.nodes[n.inputs[0]].out : null; });
      // A repeated block must give back what it takes
      M.groups.forEach(function (g) {
        var mem = M.nodes.filter(function (n) { return n.groups.indexOf(g.id) >= 0; });
        g.members = mem;
        g.params = mem.reduce(function (s, n) { return s + n.params * mult(n, g.id); }, 0);
        g.inShape = mem.length ? mem[0].inShape : null;
        g.out = mem.length ? mem[mem.length - 1].out : null;
        if (g.repeat > 1 && g.inShape && g.out && !same(g.inShape, g.out)) err(g.line, 'Block "' + g.name + '" is repeated ' + g.repeat + '×, so it must give back the shape it takes, ' + fmt(g.inShape) + ', not ' + fmt(g.out));
      });
      // Parameters, counting a repeated block's layers once a repeat
      function mult(n, below) {
        var m = 1;
        for (var i = n.groups.length - 1; i >= 0 && n.groups[i] !== below; i--) m *= M.groups[n.groups[i]].repeat;
        return m;
      }
      M.total = M.nodes.reduce(function (s, n) { return s + n.params * mult(n, null); }, 0);
      M.mult = function (n) { return mult(n, null); };
      M.errors.sort(function (a, b) { return a.line - b.line; });
      M.output = M.nodes.length ? M.nodes[M.nodes.length - 1].out : null;
      return M;
    }

    // ---------- What's drawn: collapsed blocks become one box, and with fold
    // on, a norm or activation joins the layer before it as a chip
    function graph(M, opt) {
      var closed = opt.closed || {}, map = {}, nodes = [], byKey = {}, consumers = {};
      M.nodes.forEach(function (n) { n.inputs.forEach(function (i) { consumers[i] = (consumers[i] || 0) + 1; }); });
      M.nodes.forEach(function (n) {
        var g = null;
        for (var i = 0; i < n.groups.length; i++) if (closed[n.groups[i]]) { g = n.groups[i]; break; }
        if (g != null) {
          var key = 'g' + g, dn = byKey[key];
          if (!dn) { dn = byKey[key] = { key: key, kind: 'group', group: M.groups[g], members: [], chips: [], col: n.col, branch: n.branch, fam: 'group', groups: n.groups.slice(0, n.groups.indexOf(g)) }; nodes.push(dn); }
          dn.members.push(n); map[n.id] = dn; return;
        }
        if (opt.fold && n.minor && n.inputs.length === 1 && !n.err) {
          var host = map[n.inputs[0]];
          if (host && host.kind === 'layer' && FOLD_HOSTS[host.fam] && consumers[n.inputs[0]] === 1 && host.node.groups.join() === n.groups.join() && host.node.col === n.col) { host.chips.push(n); map[n.id] = host; return; }
        }
        var d = { key: 'n' + n.id, kind: 'layer', node: n, fam: n.fam, chips: [], col: n.col, branch: n.branch, groups: n.groups };
        byKey[d.key] = d; nodes.push(d); map[n.id] = d;
      });
      nodes.forEach(function (d, i) {
        d.order = i; d.ins = []; d.outs = [];
        if (d.kind === 'group') { d.label = d.group.name; d.out = d.group.out; d.inShape = d.group.inShape; d.params = d.group.params * d.group.repeat; d.line = d.group.line; d.err = d.members.some(function (n) { return n.err; }); }
        else { var last = d.chips.length ? d.chips[d.chips.length - 1] : d.node; d.label = d.node.label; d.out = last.out; d.inShape = d.node.inShape; d.params = d.chips.reduce(function (s, c) { return s + c.params; }, d.node.params) * M.mult(d.node); d.line = d.node.line; d.err = !!d.node.err || d.chips.some(function (c) { return c.err; }); }
      });
      var edges = [], seen = {};
      M.nodes.forEach(function (n) {
        n.inputs.forEach(function (i, idx) {
          var a = map[i], b = map[n.id];
          if (!a || !b || a === b) return;
          var k = a.key + '>' + b.key;
          if (seen[k]) return;
          seen[k] = 1;
          var e = { a: a, b: b, primary: idx === 0, shape: M.nodes[i].out };
          edges.push(e); a.outs.push(e); b.ins.push(e);
        });
      });
      return { nodes: nodes, edges: edges, map: map, byKey: byKey };
    }

    // ---------- Colors
    function famColor(fam, dark) {
      if (fam === 'group') return dark ? { fill: '#232a3a', stroke: '#9aa8c4', ink: '#e8ecf4', sub: '#a9b4c8' } : { fill: '#eef1f7', stroke: '#55627a', ink: '#17202b', sub: '#55627a' };
      var f = FAM[fam] || FAM.io, s = f.sat == null ? 1 : f.sat;
      return dark
        ? { fill: 'hsl(' + f.hue + ' ' + Math.round(38 * s) + '% 22%)', stroke: 'hsl(' + f.hue + ' ' + Math.round(70 * s) + '% 66%)', ink: '#e9edf4', sub: 'hsl(' + f.hue + ' ' + Math.round(40 * s) + '% 78%)' }
        : { fill: 'hsl(' + f.hue + ' ' + Math.round(85 * s) + '% 94%)', stroke: 'hsl(' + f.hue + ' ' + Math.round(55 * s) + '% 42%)', ink: '#17202b', sub: 'hsl(' + f.hue + ' ' + Math.round(45 * s) + '% 32%)' };
    }
    function theme(dark) {
      return dark
        ? { bg: '#1e1e2e', ink: '#e9edf4', muted: '#9aa4b6', faint: '#6c7689', edge: '#aab4c6', accent: '#7cc4ff', grad: '#ff8a65', err: '#ff6b6b', frame: '#56607a' }
        : { bg: '#ffffff', ink: '#17202b', muted: '#5b6576', faint: '#8a93a3', edge: '#4a5466', accent: '#1f6fd1', grad: '#d9480f', err: '#d62828', frame: '#a9b1c0' };
    }

    // ---------- Blocks: the paper-figure view. Each column is a spine of
    // rows; a branch ("from @x") takes the next lane; a skip that jumps rows
    // on one lane runs down the side; a column after "turn" flows back,
    // lining its rows up with what it takes in from the first
    var MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
    var SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

    function layoutBlocks(G, M, o) {
      var vert = o.dir !== 'right';
      var BW = vert ? 178 : 128, ROW = vert ? 60 : 186, LANE = vert ? BW + 70 : 104, COLGAP = vert ? 70 : 60;
      var cols = M.cols.map(function (c) { return { dir: c.dir, nodes: [], lanes: 0 }; });
      G.nodes.forEach(function (d) {
        var col = cols[d.col], sameIn = d.ins.filter(function (e) { return e.a.col === d.col; }), cross = d.ins.filter(function (e) { return e.a.col !== d.col; });
        var prim = sameIn.filter(function (e) { return e.primary; })[0] || sameIn[0];
        var rows = sameIn.map(function (e) { return e.a.row; });
        if (col.dir > 0) d.row = rows.length ? Math.max.apply(null, rows) + 1 : 0;
        else {
          var cp = cross.filter(function (e) { return e.primary; });
          var base = rows.length ? Math.min.apply(null, rows) - 1 : cp.length ? cp[0].a.row : 0;
          var refs = cross.filter(function (e) { return !e.primary; }).map(function (e) { return e.a.row; });
          d.row = refs.length ? Math.min(base, Math.min.apply(null, refs)) : base;
        }
        if (!prim) d.lane = 0;
        else if (d.branch) {
          var lanes = col.nodes.filter(function (x) { return col.dir > 0 ? x.row >= d.row : x.row <= d.row; }).map(function (x) { return x.lane; });
          d.lane = (lanes.length ? Math.max.apply(null, lanes) : 0) + 1;
        } else if (d.kind === 'layer' && d.node.merge) d.lane = Math.min.apply(null, sameIn.map(function (e) { return e.a.lane; }));
        else d.lane = prim.a.lane;
        col.nodes.push(d); col.lanes = Math.max(col.lanes, d.lane + 1);
      });
      var minRow = 0, maxRow = 0;
      G.nodes.forEach(function (d) { minRow = Math.min(minRow, d.row); maxRow = Math.max(maxRow, d.row); });
      var off = 0, colOff = cols.map(function (c) { var o0 = off; off += c.lanes * LANE + COLGAP; return o0; });
      // A long chain flowing right wraps into lines, as text does, to fill its box (16:9 until it has one)
      var per = 0, lineH = 0;
      if (!vert && o.wrap !== false && cols.length === 1) {
        var R = maxRow - minRow + 1, best = Infinity;
        lineH = cols[0].lanes * LANE + 46;
        for (var n = R; n >= 2; n--) {
          var score = Math.abs(Math.log((n * ROW) / (Math.ceil(R / n) * lineH) / (o.aspect || 16 / 9)));
          if (score < best - 0.02) { best = score; per = n; }
        }
        if (per >= R) per = 0;
      }
      // Lines break between blocks and outside skips, never inside one
      var lineOf = {}, lineStart = [];
      if (per) {
        var ok = {};
        for (var r0 = minRow; r0 < maxRow; r0++) ok[r0] = true;
        G.edges.forEach(function (e) { if (!e.primary) for (var r1 = Math.min(e.a.row, e.b.row); r1 < Math.max(e.a.row, e.b.row); r1++) ok[r1] = false; });
        (M.groups || []).forEach(function (g) {
          if ((o.closed || {})[g.id]) return;
          var rs = G.nodes.filter(function (d) { return d.groups.indexOf(g.id) >= 0; }).map(function (d) { return d.row; });
          if (rs.length) for (var r2 = Math.min.apply(null, rs); r2 < Math.max.apply(null, rs); r2++) ok[r2] = false;
        });
        var start = minRow, ln = 0;
        while (start <= maxRow) {
          var end = Math.min(maxRow, start + per - 1);
          if (end < maxRow) {
            var cut = -1;
            // Back to no shorter than half a line, else on, else back to any break
            for (var r3 = end; r3 >= start + Math.ceil(per / 2) - 1; r3--) if (ok[r3]) { cut = r3; break; }
            if (cut < 0) for (var r4 = end + 1; r4 < Math.min(maxRow, start + 2 * per); r4++) if (ok[r4]) { cut = r4; break; }
            if (cut < 0) for (var r6 = end; r6 >= start; r6--) if (ok[r6]) { cut = r6; break; }
            end = cut < 0 ? end : cut;
          }
          for (var r5 = start; r5 <= end; r5++) lineOf[r5] = ln;
          lineStart[ln] = start; ln++; start = end + 1;
        }
      }
      G.nodes.forEach(function (d) {
        var circle = d.kind === 'layer' && d.node.merge && d.node.type !== 'addnorm';
        d.w = circle ? 24 : BW; d.h = circle ? 24 : (vert ? 32 : 46) + (d.chips.length ? 13 : 0) + (d.kind === 'group' ? 6 : 0);
        if (!vert) { d.w = circle ? 24 : BW; }
        var along = (o.dir === 'up' ? maxRow - d.row : d.row - minRow) * ROW, across = colOff[d.col] + d.lane * LANE;
        d.line = 0;
        if (per) { d.line = lineOf[d.row]; along = (d.row - lineStart[d.line]) * ROW; across = d.line * lineH + d.lane * LANE; }
        if (vert) { d.cx = across + BW / 2; d.cy = along + 30; }
        else { d.cx = along + BW / 2; d.cy = across + 40; }
        d.circle = circle;
      });
      return { vert: vert, BW: BW, ROW: ROW, LANE: LANE, cols: cols, colOff: colOff, per: per, lineH: lineH };
    }

    function boxOf(d) { return { x: d.cx - d.w / 2, y: d.cy - d.h / 2, w: d.w, h: d.h }; }

    function drawBlocks(M, G, o) {
      var dark = o.dark, th = theme(dark), Lo = layoutBlocks(G, M, o), vert = Lo.vert, up = o.dir === 'up';
      var parts = [], over = [], b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      var grow = function (x0, y0, x1, y1) { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); };
      var st = o.state || {};
      var vis = function (d) { return st.mode !== 'build' || d.order < st.k; };
      // Group frames, outermost first
      var depthOf = function (g) { var n = 0; while (g.parent != null) { n++; g = M.groups[g.parent]; } return n; };
      M.groups.slice().sort(function (x, y) { return depthOf(x) - depthOf(y); }).forEach(function (g) {
        var inside = G.nodes.filter(function (d) { return d.groups.indexOf(g.id) >= 0 && vis(d); });
        if (!inside.length || (o.closed || {})[g.id]) return;
        var pad = 12 + 7 * (maxDepth(g) - depthOf(g)), x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        inside.forEach(function (d) { var r = boxOf(d); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); });
        x0 -= pad; x1 += pad; y0 -= pad + 15; y1 += pad;
        if (vert) x1 += 28;
        var outside = vert && M.cols.length > 1 && inside[0].col === M.cols.length - 1;
        grow(x0 - (g.repeat > 1 && vert && !outside ? 44 : 0), y0, x1 + (g.repeat > 1 && outside ? 44 : 0), y1);
        parts.push('<g class="nn-frame" data-group="' + g.id + '"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(x1 - x0) + '" height="' + n1(y1 - y0) + '" rx="10" fill="' + th.ink + '" fill-opacity="0.035" stroke="' + th.frame + '" stroke-dasharray="5 4"/>' +
          '<text class="nn-toggle" data-group="' + g.id + '" x="' + n1(x0 + 10) + '" y="' + n1(y0 + 15) + '" font-family="' + SANS + '" font-size="11" font-weight="600" fill="' + th.muted + '">▾ ' + esc(g.name) + '</text>' +
          (g.repeat > 1 ? (vert ? '<text x="' + n1(outside ? x1 + 8 : x0 - 8) + '" y="' + n1((y0 + y1) / 2 + 7) + '" text-anchor="' + (outside ? 'start' : 'end') + '" font-family="' + SANS + '" font-size="20" font-weight="700" fill="' + th.ink + '">' + g.repeat + '×</text>'
            : '<text x="' + n1(x1 - 10) + '" y="' + n1(y0 + 17) + '" text-anchor="end" font-family="' + SANS + '" font-size="16" font-weight="700" fill="' + th.ink + '">' + g.repeat + '×</text>') : '') + '</g>');
      });
      function maxDepth(g) { var m = depthOf(g); M.groups.forEach(function (h) { var p = h; while (p.parent != null) { if (p.parent === g.id) { m = Math.max(m, depthOf(h)); break; } p = M.groups[p.parent]; } }); return m; }

      // Edges
      var sideUse = {};
      G.edges.forEach(function (e) {
        if (!vis(e.a) || !vis(e.b)) return;
        var A = boxOf(e.a), B = boxOf(e.b), pts, label = null, hot = st.mode === 'forward' && e.b.order === st.k - 1 ? th.accent : st.mode === 'backward' && e.a.order === G.nodes.length - st.k ? th.grad : null;
        if (e.a.col !== e.b.col) {
          if (vert) {
            var right = e.b.cx > e.a.cx, xa = right ? A.x + A.w : A.x, xb = right ? B.x : B.x + B.w, xm = right ? Math.max(xa, xb - 34) : Math.min(xa, xb + 34);
            pts = [[xa, e.a.cy], [xm, e.a.cy], [xm, e.b.cy], [xb, e.b.cy]];
            label = Math.abs(e.a.cy - e.b.cy) < 1 ? [(xa + xb) / 2, e.a.cy - 6, 'middle'] : [xm + 6, (e.a.cy + e.b.cy) / 2];
          } else {
            var below = e.b.cy > e.a.cy, ya = below ? A.y + A.h : A.y, yb = below ? B.y : B.y + B.h, ym = below ? Math.max(ya, yb - 30) : Math.min(ya, yb + 30);
            pts = [[e.a.cx, ya], [e.a.cx, ym], [e.b.cx, ym], [e.b.cx, yb]];
            label = [(e.a.cx + e.b.cx) / 2, ym - 5];
          }
        } else if (Lo.per && e.a.line !== e.b.line && e.primary) {
          // On to the next line: out, down into the gap, back, and in
          // Halfway between this line's lowest box and the next line's highest
          var lanesN = Lo.cols[0].lanes, yg = e.a.line * Lo.lineH + ((lanesN - 1) * Lo.LANE + 40 + 30 + lanesN * Lo.LANE + 46 + 40 - 30) / 2;
          pts = [[A.x + A.w, e.a.cy], [A.x + A.w + 14, e.a.cy], [A.x + A.w + 14, yg], [B.x - 14, yg], [B.x - 14, e.b.cy], [B.x, e.b.cy]];
          label = [(A.x + A.w + B.x) / 2, yg - 5, 'middle'];
        } else if (!e.primary && e.b.circle && e.a.lane !== e.b.lane) {
          // A branch joining a merge, from the side
          var fromRight = e.a.cx > e.b.cx || e.a.cy > e.b.cy;
          if (vert) { var sy0 = up ? A.y : A.y + A.h; pts = [[e.a.cx, sy0], [e.a.cx, e.b.cy], [fromRight ? B.x + B.w : B.x, e.b.cy]]; }
          else { pts = [[A.x + A.w, e.a.cy], [e.b.cx, e.a.cy], [e.b.cx, e.a.cy > e.b.cy ? B.y + B.h : B.y]]; }
        } else if (!e.primary && e.a.lane === e.b.lane && Math.abs(e.a.row - e.b.row) > 1) {
          // A skip: out the side, along, and back in
          var key = e.a.col + ':' + e.a.lane, k = sideUse[key] = (sideUse[key] || 0) + 1, gap = 18 + 10 * (k - 1);
          if (vert) { var xs = A.x + A.w + gap; pts = [[A.x + A.w, e.a.cy], [xs, e.a.cy], [xs, e.b.cy], [B.x + B.w, e.b.cy]]; }
          else { var ys = A.y + A.h + gap; pts = [[e.a.cx, A.y + A.h], [e.a.cx, ys], [e.b.cx, ys], [e.b.cx, B.y + B.h]]; }
        } else {
          // Down the spine, or across to another lane
          var fwd = vert ? (up ? -1 : 1) : 1;
          var start = vert ? [e.a.cx, fwd > 0 ? A.y + A.h : A.y] : [A.x + A.w, e.a.cy];
          var end = vert ? [e.b.cx, fwd > 0 ? B.y : B.y + B.h] : [B.x, e.b.cy];
          if (M.cols[e.a.col].dir < 0) { start = vert ? [e.a.cx, fwd > 0 ? A.y : A.y + A.h] : [A.x, e.a.cy]; end = vert ? [e.b.cx, fwd > 0 ? B.y + B.h : B.y] : [B.x + B.w, e.b.cy]; }
          // A branch bends just after it leaves; a path rejoining, just before it arrives
          var bend = function (s0, e0) { var dd = e0 - s0, k2 = Math.min(Math.abs(dd) / 2, 20) * Math.sign(dd); return e.a.lane < e.b.lane ? s0 + k2 : e0 - k2; };
          if (vert ? start[0] === end[0] : start[1] === end[1]) pts = [start, end];
          else if (vert) { var my = bend(start[1], end[1]); pts = [start, [start[0], my], [end[0], my], end]; }
          else { var mx = bend(start[0], end[0]); pts = [start, [mx, start[1]], [mx, end[1]], end]; }
          label = vert ? [Math.max(start[0], end[0]) + 7, (start[1] + end[1]) / 2 + 3.5] : [(start[0] + end[0]) / 2, Math.min(start[1], end[1]) - 6];
        }
        var d = 'M' + pts.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L');
        var col = hot || th.edge;
        parts.push('<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (hot ? 2.4 : 1.3) + '" marker-end="url(#nn-arrow' + (hot ? (st.mode === 'backward' ? '-g' : '-h') : '') + ')"' + (e.primary ? '' : ' stroke-dasharray="' + (e.b.node && e.b.node.type === 'crossattn' ? '0' : '0') + '"') + '/>');
        pts.forEach(function (p) { grow(p[0], p[1], p[0], p[1]); });
        if (o.shapes && label && e.shape && (st.mode !== 'build' || true)) {
          var t = fmt(e.shape);
          over.push('<text x="' + n1(label[0]) + '" y="' + n1(label[1]) + '"' + (label[2] === 'middle' || !vert ? ' text-anchor="middle"' : '') + ' font-family="' + MONO + '" font-size="9.5" fill="' + th.muted + '">' + esc(t) + '</text>');
          grow(label[0] - (vert ? 0 : t.length * 3), label[1] - 10, label[0] + t.length * 6, label[1] + 2);
        }
      });

      // Boxes
      G.nodes.forEach(function (d) {
        if (!vis(d)) return;
        var r = boxOf(d), c = famColor(d.fam, dark), cur = (st.mode === 'forward' && d.order === st.k - 1) || (st.mode === 'backward' && d.order === G.nodes.length - st.k);
        var later = st.mode === 'forward' && d.order > st.k - 1, done = st.mode === 'backward' && d.order > G.nodes.length - st.k;
        var ring = cur ? (st.mode === 'backward' ? th.grad : th.accent) : d.err ? th.err : null;
        var h = '<g class="nn-node" data-key="' + d.key + '"' + (later ? ' opacity="0.38"' : '') + (d.kind === 'group' ? ' data-group="' + d.group.id + '"' : '') + '>';
        if (d.circle) {
          h += '<circle cx="' + n1(d.cx) + '" cy="' + n1(d.cy) + '" r="12" fill="' + c.fill + '" stroke="' + (ring || c.stroke) + '" stroke-width="' + (ring ? 2.4 : 1.4) + '"/>';
          h += '<text x="' + n1(d.cx) + '" y="' + n1(d.cy + 5.5) + '" text-anchor="middle" font-family="' + SANS + '" font-size="16" font-weight="700" fill="' + c.ink + '">' + (d.node.type === 'add' ? '+' : '‖') + '</text>';
        } else {
          if (d.kind === 'group') h += '<rect x="' + n1(r.x + 4) + '" y="' + n1(r.y + 4) + '" width="' + r.w + '" height="' + r.h + '" rx="8" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-opacity="0.6"/>';
          h += '<rect x="' + n1(r.x) + '" y="' + n1(r.y) + '" width="' + r.w + '" height="' + r.h + '" rx="' + (d.kind === 'group' ? 8 : 6) + '" fill="' + c.fill + '" stroke="' + (ring || c.stroke) + '" stroke-width="' + (ring ? 2.4 : 1.3) + '"/>';
          var lbl = d.label, maxW = d.w - 14, fs = vert ? Math.max(9, Math.min(12, maxW / (lbl.length * 0.56))) : 11;
          var lines = wrap(lbl, fs, maxW, vert ? 1 : 2);
          var ty = d.cy - (lines.length - 1) * (fs + 1) / 2 + fs * 0.36 - (d.chips.length ? 6 : 0) - (d.kind === 'group' ? 3 : 0);
          lines.forEach(function (ln, i) { h += '<text x="' + n1(d.cx) + '" y="' + n1(ty + i * (fs + 1)) + '" text-anchor="middle" font-family="' + SANS + '" font-size="' + fs + '" font-weight="600" fill="' + c.ink + '">' + esc(ln) + '</text>'; });
          if (d.chips.length) h += '<text x="' + n1(d.cx) + '" y="' + n1(ty + (lines.length - 1) * (fs + 1) + 13) + '" text-anchor="middle" font-family="' + SANS + '" font-size="9.5" fill="' + c.sub + '">' + esc(d.chips.map(function (x) { return x.label; }).join(' · ')) + '</text>';
          if (d.kind === 'group') h += '<text x="' + n1(d.cx) + '" y="' + n1(r.y + r.h - 6) + '" text-anchor="middle" font-family="' + MONO + '" font-size="8.5" fill="' + c.sub + '">' + esc(d.members.length + ' layers' + (d.group.repeat > 1 ? ' · ' + d.group.repeat + '×' : '') + ' · open ▸') + '</text>';
        }
        if (done) h += '<text x="' + n1(r.x + r.w - 3) + '" y="' + n1(r.y + 10) + '" text-anchor="end" font-family="' + SANS + '" font-size="11" font-weight="700" fill="' + th.grad + '">∇</text>';
        h += '</g>';
        parts.push(h);
        grow(r.x, r.y, r.x + r.w + (d.kind === 'group' ? 4 : 0), r.y + r.h + (d.kind === 'group' ? 4 : 0));
      });
      // Column titles
      M.cols.forEach(function (c, i) {
        if (!c.name) return;
        var mine = G.nodes.filter(function (d) { return d.col === i; });
        if (!mine.length) return;
        var x0 = Math.min.apply(null, mine.map(function (d) { return d.cx - d.w / 2; })), y0 = Math.min.apply(null, mine.map(function (d) { return d.cy - d.h / 2; }));
        over.push('<text x="' + n1(x0) + '" y="' + n1(b.y0 - 8) + '" font-family="' + SANS + '" font-size="12" font-weight="700" fill="' + th.muted + '">' + esc(c.name) + '</text>');
        grow(x0, b.y0 - 22, x0 + 10, y0);
      });
      return finish(parts.concat(over).join(''), b, th);
    }

    function wrap(text, fs, maxW, maxLines) {
      var cw = fs * 0.56, words = String(text).split(' '), lines = [], cur = '';
      words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (t.length * cw > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur);
      if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '…'); }
      return lines;
    }

    function finish(body, b, th, pad) {
      pad = pad == null ? 16 : pad;
      if (!isFinite(b.x0)) { b = { x0: 0, y0: 0, x1: 200, y1: 60 }; }
      var x = b.x0 - pad, y = b.y0 - pad, w = b.x1 - b.x0 + 2 * pad, h = b.y1 - b.y0 + 2 * pad;
      var defs = '<defs>' + ['', '-h', '-g'].map(function (s, i) { return '<marker id="nn-arrow' + s + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + [th.edge, th.accent, th.grad][i] + '"/></marker>'; }).join('') + '</defs>';
      return { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [x, y, w, h].map(n1).join(' ') + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Network diagram">' + defs + body + '</svg>', w: w, h: h };
    }

    // ---------- Tensors: each layer's output as a block, sized by the log of
    // its dimensions, in the oblique look of AlexNet's figure and PlotNeuralNet
    function tdims(s) {
      var lg = function (v) { return Math.log2(Math.max(1, v)); };
      if (!s) return { t: 6, h: 30, w: 6 };
      if (s.t === 'img') return { t: 3 + 2.8 * lg(s.d[0]), h: 12 + 9.5 * lg(s.d[1]), w: 12 + 9.5 * lg(s.d[2]) };
      if (s.t === 'vec') return { t: 8, h: 12 + 8.5 * lg(s.d[0]), w: 8 };
      if (s.t === 'seq') return { t: 3 + 2.8 * lg(s.d[1]), h: 12 + 7 * lg(s.d[0]), w: 12 };
      return { t: 6, h: 12 + 7 * lg(s.d[0]), w: 6 };
    }
    function drawTensors(M, G, o) {
      var dark = o.dark, th = theme(dark), parts = [], over = [], b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      var grow = function (x0, y0, x1, y1) { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); };
      var st = o.state || {}, vis = function (d) { return st.mode !== 'build' || d.order < st.k; };
      var bandY = 0, pos = {};
      M.cols.forEach(function (c, ci) {
        var mine = G.nodes.filter(function (d) { return d.col === ci; });
        if (!mine.length) return;
        var maxH = Math.max.apply(null, mine.map(function (d) { var q = tdims(d.out); return q.h + q.w * 0.42; }));
        var y0 = bandY + 60 + maxH / 2, x = 0;
        if (c.name) over.push('<text x="0" y="' + n1(bandY + 14) + '" font-family="' + SANS + '" font-size="12" font-weight="700" fill="' + th.muted + '">' + esc(c.name) + '</text>');
        mine.forEach(function (d) {
          var q = tdims(d.out), dx = q.w * 0.55, dy = -q.w * 0.42;
          pos[d.key] = { x: x, y: y0, q: q, dx: dx, dy: dy };
          x += q.t + dx + (d.kind === 'layer' && (d.node.type === 'flatten' || d.node.minor) ? 26 : 34);
        });
        mine.forEach(function (d) {
          if (!vis(d)) return;
          var p = pos[d.key], q = p.q, c2 = famColor(d.fam, dark), top = p.y - q.h / 2, cur = (st.mode === 'forward' && d.order === st.k - 1) || (st.mode === 'backward' && d.order === G.nodes.length - st.k);
          var later = st.mode === 'forward' && d.order > st.k - 1;
          var ring = cur ? (st.mode === 'backward' ? th.grad : th.accent) : d.err ? th.err : c2.stroke, sw = cur ? 2.2 : 1;
          var face = function (pts, fill) { return '<path d="M' + pts.map(function (pt) { return n1(pt[0]) + ' ' + n1(pt[1]); }).join('L') + 'Z" fill="' + fill + '" stroke="' + ring + '" stroke-width="' + sw + '" stroke-linejoin="round"/>'; };
          var h = '<g class="nn-node" data-key="' + d.key + '"' + (later ? ' opacity="0.38"' : '') + '>';
          h += face([[p.x, top], [p.x + p.dx, top + p.dy], [p.x + q.t + p.dx, top + p.dy], [p.x + q.t, top]], c2.fill);
          h += face([[p.x + q.t, top], [p.x + q.t + p.dx, top + p.dy], [p.x + q.t + p.dx, top + q.h + p.dy], [p.x + q.t, top + q.h]], c2.fill);
          h += '<path d="M' + n1(p.x + q.t) + ' ' + n1(top) + 'l' + n1(p.dx) + ' ' + n1(p.dy) + 'v' + n1(q.h) + 'l' + n1(-p.dx) + ' ' + n1(-p.dy) + 'Z" fill="#000" fill-opacity="' + (dark ? 0.25 : 0.12) + '"/>';
          h += face([[p.x, top], [p.x + q.t, top], [p.x + q.t, top + q.h], [p.x, top + q.h]], c2.fill);
          h += '<path d="M' + n1(p.x) + ' ' + n1(top) + 'l' + n1(p.dx) + ' ' + n1(p.dy) + 'h' + n1(q.t) + 'l' + n1(-p.dx) + ' ' + n1(-p.dy) + 'Z" fill="#fff" fill-opacity="' + (dark ? 0.08 : 0.35) + '"/>';
          h += '</g>';
          parts.push(h);
          var name = d.kind === 'group' ? d.label + (d.group.repeat > 1 ? ' ×' + d.group.repeat : '') : d.label;
          var lx = p.x + q.t / 2 + p.dx / 2, ly = top + p.dy - 7;
          over.push('<text transform="translate(' + n1(lx) + ' ' + n1(ly) + ') rotate(-38)" font-family="' + SANS + '" font-size="10" font-weight="600" fill="' + th.ink + '"' + (later ? ' opacity="0.38"' : '') + '>' + esc(name.length > 26 ? name.slice(0, 25) + '…' : name) + '</text>');
          var sl = fmt(d.out);
          over.push('<text x="' + n1(p.x + q.t / 2) + '" y="' + n1(top + q.h + 13) + '" text-anchor="middle" font-family="' + MONO + '" font-size="8.5" fill="' + th.muted + '"' + (later ? ' opacity="0.38"' : '') + '>' + esc(sl).replace(/×/g, '×<tspan font-size="0"> </tspan>') + '</text>');
          grow(p.x - 4, top + p.dy - 7 - name.length * 3.6, p.x + q.t + p.dx + name.length * 4.6, top + q.h + 18);
          // A conv's filter, from the tensor it reads to the one it makes
          var src = d.ins.filter(function (e) { return e.primary; })[0];
          if (d.kind === 'layer' && (d.node.type === 'conv' || d.node.type === 'convt' || d.node.type === 'patch') && src && pos[src.a.key] && vis(src.a)) {
            var ps = pos[src.a.key], k = Math.min(ps.q.h * 0.3, 14), sx = ps.x + ps.q.t + ps.dx * 0.5, sy = ps.y + ps.dy * 0.5 - k / 2;
            var tx = p.x + 1, ty = p.y;
            parts.push('<path d="M' + n1(sx) + ' ' + n1(sy) + 'h' + n1(k * 0.7) + 'v' + n1(k) + 'h' + n1(-k * 0.7) + 'Z" fill="' + th.accent + '" fill-opacity="0.25" stroke="' + th.accent + '" stroke-width="0.8"/>' +
              '<path d="M' + n1(sx + k * 0.7) + ' ' + n1(sy) + 'L' + n1(tx) + ' ' + n1(ty) + 'M' + n1(sx + k * 0.7) + ' ' + n1(sy + k) + 'L' + n1(tx) + ' ' + n1(ty) + '" stroke="' + th.accent + '" stroke-width="0.8" stroke-opacity="0.7"/>');
          }
        });
        // Skips and cross links as arcs over the top
        G.edges.forEach(function (e) {
          if (e.primary && e.a.col === e.b.col) return;
          if (!pos[e.a.key] || !pos[e.b.key] || !vis(e.a) || !vis(e.b) || e.b.col !== ci) return;
          var pa = pos[e.a.key], pb = pos[e.b.key], xa = pa.x + pa.q.t / 2, xb = pb.x + pb.q.t / 2;
          var ya = pa.y - pa.q.h / 2 + pa.dy, yb = pb.y - pb.q.h / 2 + pb.dy, lift = Math.min(70, 26 + Math.abs(xb - xa) * 0.08);
          var yTop = Math.min(ya, yb) - lift;
          if (e.a.col !== e.b.col) { ya = pa.y + pa.q.h / 2 + 4; yTop = (ya + yb) / 2; }
          parts.push('<path d="M' + n1(xa) + ' ' + n1(ya) + 'C' + n1(xa) + ' ' + n1(yTop) + ' ' + n1(xb) + ' ' + n1(yTop) + ' ' + n1(xb) + ' ' + n1(yb - 2) + '" fill="none" stroke="' + th.edge + '" stroke-dasharray="4 3" stroke-width="1.1" marker-end="url(#nn-arrow)"/>');
          grow(Math.min(xa, xb), yTop, Math.max(xa, xb), yTop);
        });
        bandY = y0 + maxH / 2 + 40;
      });
      return finish(parts.concat(over).join(''), b, th, 18);
    }

    // ---------- Neurons: for a fully connected network, a circle per unit
    function neuronLayers(M, G) {
      var layers = [];
      for (var i = 0; i < G.nodes.length; i++) {
        var d = G.nodes[i];
        if (d.kind !== 'layer' || d.col !== 0 || !d.out || d.out.t !== 'vec') return null;
        if (i === 0 ? d.node.type !== 'input' : d.node.type !== 'linear') return null;
        layers.push({ d: d, n: d.out.d[0], acts: d.chips.map(function (c) { return c.label; }) });
      }
      return layers.length >= 2 ? layers : null;
    }
    function drawNeurons(M, G, o) {
      var th = theme(o.dark), layers = neuronLayers(M, G), st = o.state || {};
      if (!layers) return null;
      var R = 9, parts = [], over = [], cols = [], b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      // Columns 150 apart, or spread to the box's shape: as wide as its aspect
      // makes the drawing's height (the tallest column, its labels and margins)
      // (in a wide, short box the units close up, to draw larger)
      var tallest = Math.max.apply(null, layers.map(function (L) { return L.n <= 9 ? L.n : 9; }));
      var gap = o.aspect > 3 ? 21 : 28;
      var X = o.aspect && layers.length > 1 ? Math.max(90, Math.min(520, (o.aspect * ((tallest - 1) * gap + 2 * R + 68) - 116) / (layers.length - 1))) : 150;
      var grow = function (x0, y0, x1, y1) { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); };
      layers.forEach(function (L, li) {
        var show = L.n <= 9 ? L.n : 8, ys = [], top = -((show - 1) * gap + (L.n > 9 ? gap : 0)) / 2;
        for (var i = 0; i < show; i++) ys.push(top + (i + (L.n > 9 && i >= 4 ? 1 : 0)) * gap);
        cols.push({ x: li * X, ys: ys, more: L.n > 9 ? top + 4 * gap : null });
      });
      var vis = function (li) { return st.mode !== 'build' || li < st.k; };
      cols.forEach(function (c, li) {
        if (!li || !vis(li)) return;
        var p = cols[li - 1], hot = (st.mode === 'forward' && li === st.k - 1) || (st.mode === 'backward' && li === layers.length - st.k + 1);
        var col = hot ? (st.mode === 'backward' ? th.grad : th.accent) : th.edge;
        p.ys.forEach(function (ya) { c.ys.forEach(function (yb) { parts.push('<line x1="' + (p.x + R) + '" y1="' + n1(ya) + '" x2="' + (c.x - R) + '" y2="' + n1(yb) + '" stroke="' + col + '" stroke-opacity="' + (hot ? 0.55 : 0.22) + '" stroke-width="0.8"/>'); }); });
      });
      cols.forEach(function (c, li) {
        if (!vis(li)) return;
        var L = layers[li], cc = famColor(li === 0 ? 'io' : 'linear', o.dark), cur = (st.mode === 'forward' && li === st.k - 1) || (st.mode === 'backward' && li === layers.length - st.k);
        var h = '<g class="nn-node" data-key="' + L.d.key + '"' + (st.mode === 'forward' && li > st.k - 1 ? ' opacity="0.38"' : '') + '>';
        c.ys.forEach(function (y) { h += '<circle cx="' + c.x + '" cy="' + n1(y) + '" r="' + R + '" fill="' + cc.fill + '" stroke="' + (cur ? (st.mode === 'backward' ? th.grad : th.accent) : cc.stroke) + '" stroke-width="' + (cur ? 2.2 : 1.3) + '"/>'; grow(c.x - R, y - R, c.x + R, y + R); });
        if (c.more != null) h += '<text x="' + c.x + '" y="' + n1(c.more + 5) + '" text-anchor="middle" font-family="' + SANS + '" font-size="14" fill="' + th.muted + '">⋮</text>';
        h += '</g>';
        parts.push(h);
        var yb = Math.max.apply(null, c.ys) + R + 18;
        over.push('<text x="' + c.x + '" y="' + n1(yb) + '" text-anchor="middle" font-family="' + MONO + '" font-size="11" font-weight="600" fill="' + th.ink + '">' + num(L.n) + '</text>');
        over.push('<text x="' + c.x + '" y="' + n1(yb + 14) + '" text-anchor="middle" font-family="' + SANS + '" font-size="10" fill="' + th.muted + '">' + esc(li === 0 ? (L.d.node.a.label || 'Input') : L.acts.length ? L.acts.join(', ') : 'Linear') + '</text>');
        grow(c.x - 40, yb - 12, c.x + 40, yb + 18);
      });
      return finish(parts.concat(over).join(''), b, th, 18);
    }

    // ---------- Table: the summary a framework prints
    function drawTable(M, G, o) {
      var th = theme(o.dark), rows = [], closed = o.closed || {};
      M.nodes.forEach(function (n) {
        var gc = null;
        for (var i = 0; i < n.groups.length; i++) if (closed[n.groups[i]]) { gc = n.groups[i]; break; }
        if (gc != null) { if (!rows.some(function (r) { return r.g === gc; })) { var g = M.groups[gc]; rows.push({ g: gc, key: 'g' + gc, depth: n.groups.indexOf(gc), name: g.name + (g.repeat > 1 ? ' ×' + g.repeat : '') + ' ▸', shape: g.out, params: g.params * g.repeat }); } return; }
        n.groups.forEach(function (gid, di) { if (!rows.some(function (r) { return r.head === gid; })) { var g = M.groups[gid]; rows.push({ head: gid, key: 'g' + gid, depth: di, name: g.name + (g.repeat > 1 ? ' ×' + g.repeat : '') + ' ▾', params: g.params * g.repeat, shape: null }); } });
        var dn = G.map[n.id];
        rows.push({ key: dn ? dn.key : 'n' + n.id, depth: n.groups.length, name: n.label, shape: n.out, params: n.params * M.mult(n), err: !!n.err });
      });
      var longest = Math.max.apply(null, [5].concat(rows.map(function (r) { return r.depth * 14 + r.name.length * 6.6; })));
      var RH = 19, W1 = Math.max(110, Math.min(300, Math.ceil(longest + 24))), W2 = 130, W3 = 110, y = 0, h = '';
      h += '<text x="0" y="14" font-family="' + SANS + '" font-size="11" font-weight="700" fill="' + th.muted + '" letter-spacing="0.5">LAYER</text><text x="' + W1 + '" y="14" font-family="' + SANS + '" font-size="11" font-weight="700" fill="' + th.muted + '">OUTPUT</text><text x="' + (W1 + W2 + W3) + '" y="14" text-anchor="end" font-family="' + SANS + '" font-size="11" font-weight="700" fill="' + th.muted + '">PARAMETERS</text>';
      y = 22;
      h += '<line x1="0" x2="' + (W1 + W2 + W3) + '" y1="' + y + '" y2="' + y + '" stroke="' + th.faint + '"/>';
      rows.forEach(function (r, i) {
        var yy = y + 15 + i * RH, ink = r.err ? th.err : r.head != null ? th.muted : th.ink;
        h += '<g class="nn-node" data-key="' + r.key + '"' + (r.g != null || r.head != null ? ' data-group="' + (r.g != null ? r.g : r.head) + '"' : '') + '><rect x="-4" y="' + (yy - 14) + '" width="' + (W1 + W2 + W3 + 8) + '" height="' + RH + '" fill="' + th.ink + '" fill-opacity="' + (i % 2 ? 0.035 : 0) + '"/>';
        h += '<text x="' + (r.depth * 14) + '" y="' + yy + '" font-family="' + SANS + '" font-size="11.5"' + (r.head != null || r.g != null ? ' font-weight="600"' : '') + ' fill="' + ink + '">' + esc(r.name) + '</text>';
        if (r.shape) h += '<text x="' + W1 + '" y="' + yy + '" font-family="' + MONO + '" font-size="10.5" fill="' + th.muted + '">' + esc(fmt(r.shape)) + '</text>';
        h += '<text x="' + (W1 + W2 + W3) + '" y="' + yy + '" text-anchor="end" font-family="' + MONO + '" font-size="10.5" fill="' + (r.params ? th.ink : th.faint) + '">' + (r.params ? num(r.params) : '—') + '</text></g>';
      });
      var yEnd = y + rows.length * RH + 6;
      h += '<line x1="0" x2="' + (W1 + W2 + W3) + '" y1="' + yEnd + '" y2="' + yEnd + '" stroke="' + th.faint + '"/>';
      h += '<text x="0" y="' + (yEnd + 17) + '" font-family="' + SANS + '" font-size="12" font-weight="700" fill="' + th.ink + '">Total</text><text x="' + (W1 + W2 + W3) + '" y="' + (yEnd + 17) + '" text-anchor="end" font-family="' + MONO + '" font-size="11" font-weight="700" fill="' + th.ink + '">' + num(M.total) + '</text>';
      return finish(h, { x0: -4, y0: 0, x1: W1 + W2 + W3 + 4, y1: yEnd + 24 }, th, 14);
    }

    // ---------- PyTorch: an nn.Module that builds this network
    function pytorch(M, className) {
      var lines = [], init = [], fwd = [], counters = {}, used = {}, classes = [];
      // Tensors used again later, by where they're used: in the network's own
      // forward (refd), or inside a repeated block's class (inner)
      var refd = {}, inner = {}, repeated = {};
      M.groups.forEach(function (g) { if (g.repeat > 1 && g.parent == null && g.members.length) g.members.forEach(function (x) { repeated[x.id] = g; }); });
      M.nodes.forEach(function (n) {
        var used = n.refs.slice(); if (n.branch && n.inputs.length) used.push(n.inputs[0]);
        var g = repeated[n.id];
        used.forEach(function (r) {
          if (!g) refd[r] = true;
          else if (repeated[r] === g || r === g.members[0].inputs[0]) inner[r] = true;
          else refd[r] = true;
        });
      });
      // Names given to tensors used later
      var names = {};
      var vname = function (id) { return names[id] || 'x'; };
      function attr(base) { counters[base] = (counters[base] || 0) + 1; return base + counters[base]; }
      function emitLayer(n, I, F, scope) {
        var a = n.a, s = n.inShape, d = n.out, ind = '        ', x = 'x', m;
        var at = function (base, ctor) { var nm = attr(base); I.push(ind + 'self.' + nm + ' = ' + ctor); return 'self.' + nm; };
        var ref = n.refs.length ? refName(n.refs[0], scope) : null;
        switch (n.type) {
          case 'input': return;
          case 'linear': m = at('fc', 'nn.Linear(' + feat(s) + ', ' + a.n[0] + (a.flags.nobias ? ', bias=False' : '') + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'conv': { var k = a.k || 3, p = pad(a, k), opts = ['kernel_size=' + k]; if ((a.s || 1) > 1) opts.push('stride=' + a.s); if (p) opts.push('padding=' + p); if ((a.d || 1) > 1) opts.push('dilation=' + a.d); if ((a.g || 1) > 1) opts.push('groups=' + a.g); if (a.flags.nobias) opts.push('bias=False'); m = at('conv', 'nn.Conv2d(' + s.d[0] + ', ' + a.n[0] + ', ' + opts.join(', ') + ')'); F.push(ind + 'x = ' + m + '(x)'); break; }
          case 'convt': m = at('up', 'nn.ConvTranspose2d(' + s.d[0] + ', ' + a.n[0] + ', kernel_size=' + (a.k || 2) + ', stride=' + (a.s || 2) + (a.p ? ', padding=' + a.p : '') + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'maxpool': case 'avgpool': { var kp = kk(a, 0, 2), o2 = [String(kp)]; if (a.s && a.s !== kp) o2.push('stride=' + a.s); if (a.p) o2.push('padding=' + a.p); m = at('pool', 'nn.' + (n.type === 'maxpool' ? 'MaxPool2d' : 'AvgPool2d') + '(' + o2.join(', ') + ')'); F.push(ind + 'x = ' + m + '(x)'); break; }
          case 'gap': F.push(ind + 'x = x.mean((2, 3))'); break;
          case 'upsample': F.push(ind + 'x = F.interpolate(x, scale_factor=' + kk(a, 0, 2) + ')'); break;
          case 'flatten': F.push(ind + 'x = x.flatten(1)'); break;
          case 'bn': m = at('bn', 'nn.BatchNorm' + (s.t === 'img' ? '2d' : '1d') + '(' + feat(s) + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'ln': m = at('norm', 'nn.LayerNorm(' + feat(s) + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'gn': m = at('norm', 'nn.GroupNorm(' + kk(a, 0, 32) + ', ' + s.d[0] + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'dropout': m = at('drop', 'nn.Dropout(' + kk(a, 0, 0.5) + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'relu': F.push(ind + 'x = F.relu(x)'); break;
          case 'gelu': F.push(ind + 'x = F.gelu(x)'); break;
          case 'silu': F.push(ind + 'x = F.silu(x)'); break;
          case 'sigmoid': F.push(ind + 'x = torch.sigmoid(x)'); break;
          case 'tanh': F.push(ind + 'x = torch.tanh(x)'); break;
          case 'leakyrelu': F.push(ind + 'x = F.leaky_relu(x, 0.01)'); break;
          case 'softmax': F.push(ind + 'x = x.softmax(-1)'); break;
          case 'add': F.push(ind + 'x = x + ' + ref); break;
          case 'concat': F.push(ind + 'x = torch.cat([x, ' + ref + '], ' + (s.t === 'img' ? 1 : -1) + ')'); break;
          case 'addnorm': m = at('norm', 'nn.LayerNorm(' + feat(s) + ')'); F.push(ind + 'x = ' + m + '(x + ' + ref + ')'); break;
          case 'embed': m = at('embed', 'nn.Embedding(' + a.n[0] + ', ' + a.n[1] + ')'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'pos':
            if (a.flags.learned) { m = attr('pos'); I.push(ind + 'self.' + m + ' = nn.Parameter(torch.zeros(1, ' + s.d[0] + ', ' + s.d[1] + '))'); F.push(ind + 'x = x + self.' + m); }
            else { m = attr('pe'); I.push(ind + "self.register_buffer('" + m + "', sinusoidal(" + s.d[0] + ', ' + s.d[1] + '))'); F.push(ind + 'x = x + self.' + m + '[:x.size(1)]'); used.sin = true; }
            break;
          case 'attn': m = at('attn', 'nn.MultiheadAttention(' + s.d[1] + ', ' + (a.h || kk(a, 0, 8)) + ', batch_first=True)'); F.push(ind + 'x, _ = ' + m + '(x, x, x' + (a.flags.masked ? ', attn_mask=causal(x.size(1)), is_causal=True' : '') + ')'); if (a.flags.masked) used.causal = true; break;
          case 'crossattn': m = at('attn', 'nn.MultiheadAttention(' + s.d[1] + ', ' + (a.h || kk(a, 0, 8)) + ', batch_first=True)'); F.push(ind + 'x, _ = ' + m + '(x, ' + ref + ', ' + ref + ')'); break;
          case 'ffn': m = at('ffn', 'nn.Sequential(nn.Linear(' + s.d[1] + ', ' + a.n[0] + '), nn.' + (a.flags.gelu ? 'GELU' : 'ReLU') + '(), nn.Linear(' + a.n[0] + ', ' + s.d[1] + '))'); F.push(ind + 'x = ' + m + '(x)'); break;
          case 'patch': { var P = kk(a, 0, 16); m = at('patch', 'nn.Conv2d(' + s.d[0] + ', ' + a.n[1] + ', kernel_size=' + P + ', stride=' + P + ')'); F.push(ind + 'x = ' + m + '(x).flatten(2).transpose(1, 2)'); break; }
          case 'cls': m = attr('cls'); I.push(ind + 'self.' + m + ' = nn.Parameter(torch.zeros(1, 1, ' + s.d[1] + '))'); F.push(ind + 'x = torch.cat([self.' + m + '.expand(len(x), -1, -1), x], 1)'); break;
          case 'takecls': F.push(ind + 'x = x[:, 0]'); break;
          case 'meanpool': F.push(ind + 'x = x.mean(1)'); break;
          case 'lstm': case 'gru': {
            var o3 = [s.d[1], a.n[0]], bi = a.flags.bi; if ((a.layers || 1) > 1) o3.push('num_layers=' + a.layers); if (bi) o3.push('bidirectional=True'); o3.push('batch_first=True');
            m = at(n.type, 'nn.' + n.type.toUpperCase() + '(' + o3.join(', ') + ')');
            if (a.flags.last) { F.push(ind + 'x, ' + (n.type === 'lstm' ? '(h, _)' : 'h') + ' = ' + m + '(x)'); F.push(ind + 'x = ' + (bi ? 'torch.cat([h[-2], h[-1]], 1)' : 'h[-1]')); }
            else F.push(ind + 'x, _ = ' + m + '(x)');
            break;
          }
        }
      }
      function pyVar(name) { return name === 'x' ? 'skip' : /^(in|is|if|or|and|not|for|def|class|return|lambda|self|F|nn|torch|layer|math)$/.test(name) ? name + '_' : name; }
      function refName(id, scope) { return scope && scope.args[id] ? scope.args[id] : names[id] || 'x'; }
      // Which names point at which nodes, for readable variables
      var nameOf = {};
      M.nodes.forEach(function (n) { if (n.a.name) nameOf[n.id] = n.a.name; });
      (M.aliases || []).forEach(function (al) { if (!nameOf[al.id]) nameOf[al.id] = al.name; });
      M.nodes.forEach(function (n) { if (refd[n.id] || inner[n.id]) n.pyName = pyVar(nameOf[n.id] || 't' + n.id); });

      var inputs = M.nodes.filter(function (n) { return n.type === 'input'; });
      var argNames = inputs.map(function (n, i) { var w = i && n.a.label ? (n.a.label.toLowerCase().match(/[a-z][a-z0-9]*/) || [])[0] : null; return i === 0 ? 'x' : pyVar(w || 'x' + (i + 1)); });
      var I = [], F = [], done = {};
      var groupStart = {};
      M.groups.forEach(function (g) { if (g.members.length) groupStart[g.members[0].id] = g; });
      var i = 0;
      while (i < M.nodes.length) {
        var n = M.nodes[i];
        if (n.type === 'input') {
          var ai = inputs.indexOf(n);
          if (ai > 0) F.push('        x = ' + argNames[ai]);
          if (refd[n.id]) { names[n.id] = n.pyName; F.push('        ' + n.pyName + ' = x'); }
          i++; continue;
        }
        // A repeated top-level block: its own class, stacked in a ModuleList
        var g = n.groups.length ? M.groups[n.groups[0]] : null;
        if (g && g.repeat > 1 && g.members[0] === n) {
          var cls = g.name.replace(/[^A-Za-z0-9]+/g, ' ').trim().split(' ').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join('').replace(/^(\d)/, 'B$1') || 'Block';
          var outer = {}, memIds = {}, firstIn = n.inputs[0];
          g.members.forEach(function (x) { memIds[x.id] = 1; });
          // What the block takes from outside, besides its input
          g.members.forEach(function (x) { x.inputs.forEach(function (r) { if (!memIds[r] && r !== firstIn) outer[r] = names[r] || 'x'; }); });
          var outerIds = Object.keys(outer).map(Number), args = {};
          outerIds.forEach(function (r) { args[r] = pyVar(nameOf[r] || 't' + r); });
          var CI = [], CF = [], saved = counters;
          counters = {};
          var savedNames = names; names = Object.create(savedNames);
          // The block's input is x; names inside are its own
          if (inner[firstIn]) { names[firstIn] = pyVar(nameOf[firstIn] || 't' + firstIn); CF.push('        ' + names[firstIn] + ' = x'); }
          g.members.forEach(function (x, xi) {
            if (x.branch && x.inputs.length) CF.push('        x = ' + refName(x.inputs[0], { args: args }));
            emitLayer(x, CI, CF, { args: args });
            if (inner[x.id] && xi < g.members.length - 1) { names[x.id] = x.pyName; CF.push('        ' + x.pyName + ' = x'); }
          });
          counters = saved; names = savedNames;
          classes.push('class ' + cls + '(nn.Module):\n    def __init__(self):\n        super().__init__()\n' + CI.join('\n') + '\n\n    def forward(self, x' + outerIds.map(function (r) { return ', ' + args[r]; }).join('') + '):\n' + CF.join('\n') + '\n        return x\n');
          var snake = cls.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().replace(/^_/, ''), lname = counters[snake] ? attr(snake) : (counters[snake] = 1, snake);
          I.push('        self.' + lname + ' = nn.ModuleList([' + cls + '() for _ in range(' + g.repeat + ')])');
          F.push('        for layer in self.' + lname + ':');
          F.push('            x = layer(x' + outerIds.map(function (r) { return ', ' + (names[r] || 'x'); }).join('') + ')');
          var last = g.members[g.members.length - 1];
          if (refd[last.id]) { names[last.id] = last.pyName; F.push('        ' + last.pyName + ' = x'); }
          i += g.members.length;
          continue;
        }
        if (g && g.members[0] === n) F.push('        # ' + g.name);
        if (n.branch && n.inputs.length) F.push('        x = ' + (names[n.inputs[0]] || 'x'));
        emitLayer(n, I, F, null);
        if (refd[n.id]) { names[n.id] = n.pyName; F.push('        ' + n.pyName + ' = x'); }
        i++;
      }
      var helpers = [];
      if (used.sin) helpers.push('def sinusoidal(length, dim):\n    pos = torch.arange(length).unsqueeze(1)\n    freq = torch.exp(torch.arange(0, dim, 2) * (-math.log(10000.0) / dim))\n    pe = torch.zeros(length, dim)\n    pe[:, 0::2], pe[:, 1::2] = torch.sin(pos * freq), torch.cos(pos * freq)\n    return pe\n');
      if (used.causal) helpers.push('def causal(n):\n    return torch.triu(torch.ones(n, n, dtype=torch.bool), 1)\n');
      var head = 'import ' + (used.sin ? 'math\n\nimport ' : '') + 'torch\nfrom torch import nn\nimport torch.nn.functional as F\n\n';
      var main = 'class ' + (className || 'Net') + '(nn.Module):\n    def __init__(self):\n        super().__init__()\n' + (I.length ? I.join('\n') : '        pass') + '\n\n    def forward(self, ' + argNames.join(', ') + '):\n' + F.join('\n') + '\n        return x\n';
      return head + helpers.concat(classes).map(function (s) { return s + '\n'; }).join('') + main;
    }

    return { parse: parse, graph: graph, drawBlocks: drawBlocks, drawTensors: drawTensors, drawNeurons: drawNeurons, drawTable: drawTable, neuronLayers: neuronLayers, pytorch: pytorch, fmt: fmt, num: num, compact: compact, FAM: FAM, LAYERS: L, famColor: famColor };
  })();

  var TEMPLATES = [
    { key: 'mlp', name: 'MLP for MNIST', view: 'neurons', dir: 'right', cls: 'MLP', text:
  `# A fully connected network for handwritten digits
  784 -> 128 relu -> 64 relu -> 10 softmax` },
    { key: 'lenet', name: 'LeNet-5', view: 'tensors', dir: 'right', cls: 'LeNet5', text:
  `# LeNet-5 (LeCun et al., 1998), with ReLU and max pooling
  input 1x32x32 "Digit"
  conv 6 k5
  relu
  maxpool 2
  conv 16 k5
  relu
  maxpool 2
  flatten
  linear 120
  relu
  linear 84
  relu
  linear 10 "Classes"` },
    { key: 'resnet', name: 'ResNet-18', view: 'blocks', dir: 'right', cls: 'ResNet18', text:
  `# ResNet-18 (He et al., 2016). Open a block to see inside it.
  input 3x224x224 "Image"
  block "Stem"
    conv 64 k7 s2 p3 nobias
    bn
    relu
    maxpool 3 s2 p1
  end
  block "Residual block, 64" x2 collapsed
    @x
    conv 64 k3 p1 nobias, bn, relu
    conv 64 k3 p1 nobias, bn
    add @x
    relu
  end
  block "Downsample to 128" collapsed
    @x
    conv 128 k3 s2 p1 nobias, bn, relu
    conv 128 k3 p1 nobias, bn @main
    from @x
    conv 128 k1 s2 nobias "Projection 1×1, 128", bn
    add @main
    relu
  end
  block "Residual block, 128" collapsed
    @x
    conv 128 k3 p1 nobias, bn, relu
    conv 128 k3 p1 nobias, bn
    add @x
    relu
  end
  block "Downsample to 256" collapsed
    @x
    conv 256 k3 s2 p1 nobias, bn, relu
    conv 256 k3 p1 nobias, bn @main
    from @x
    conv 256 k1 s2 nobias "Projection 1×1, 256", bn
    add @main
    relu
  end
  block "Residual block, 256" collapsed
    @x
    conv 256 k3 p1 nobias, bn, relu
    conv 256 k3 p1 nobias, bn
    add @x
    relu
  end
  block "Downsample to 512" collapsed
    @x
    conv 512 k3 s2 p1 nobias, bn, relu
    conv 512 k3 p1 nobias, bn @main
    from @x
    conv 512 k1 s2 nobias "Projection 1×1, 512", bn
    add @main
    relu
  end
  block "Residual block, 512" collapsed
    @x
    conv 512 k3 p1 nobias, bn, relu
    conv 512 k3 p1 nobias, bn
    add @x
    relu
  end
  gap
  linear 1000 "Classes"` },
    { key: 'unet', name: 'U-Net', view: 'blocks', dir: 'down', cls: 'UNet', text:
  `# U-Net (Ronneberger et al., 2015), three levels
  input 1x128x128 "Image"
  block "Down 1" collapsed
    conv 32 k3 p1, relu
    conv 32 k3 p1, relu @e1
  end
  maxpool 2
  block "Down 2" collapsed
    conv 64 k3 p1, relu
    conv 64 k3 p1, relu @e2
  end
  maxpool 2
  block "Bottleneck" collapsed
    conv 128 k3 p1, relu
    conv 128 k3 p1, relu
  end
  turn
  block "Up 2" collapsed
    convT 64 k2 s2
    concat @e2
    conv 64 k3 p1, relu
    conv 64 k3 p1, relu
  end
  block "Up 1" collapsed
    convT 32 k2 s2
    concat @e1
    conv 32 k3 p1, relu
    conv 32 k3 p1, relu
  end
  conv 2 k1 "Mask, 2 classes"` },
    { key: 'transformer', name: 'Transformer', view: 'blocks', dir: 'up', cls: 'Transformer', text:
  `# The Transformer (Vaswani et al., 2017)
  column "Encoder"
  input 64 tokens "Inputs"
  embed 32000 512
  pos
  block "Encoder layer" x6
    @r
    attn 8
    addnorm @r
    @r
    ffn 2048
    addnorm @r
  end
  @enc
  column "Decoder"
  input 64 tokens "Outputs, shifted right"
  embed 32000 512
  pos
  block "Decoder layer" x6
    @r
    attn 8 masked
    addnorm @r
    @r
    crossattn 8 @enc
    addnorm @r
    @r
    ffn 2048
    addnorm @r
  end
  linear 32000
  softmax "Output probabilities"` },
    { key: 'vit', name: 'ViT-B/16', view: 'blocks', dir: 'up', cls: 'ViT', text:
  `# Vision Transformer, ViT-B/16 (Dosovitskiy et al., 2021)
  input 3x224x224 "Image"
  patch 16 768
  cls
  pos learned
  block "Transformer encoder" x12 collapsed
    @r
    ln
    attn 12
    add @r
    @r
    ln
    ffn 3072 gelu
    add @r
  end
  ln
  takecls
  linear 1000 "Classes"` },
    { key: 'lstm', name: 'LSTM classifier', view: 'blocks', dir: 'right', cls: 'SentimentLSTM', text:
  `# A sentiment classifier for movie reviews
  input 200 tokens "Review"
  embed 20000 128
  lstm 256 bi last
  dropout 0.5
  linear 2
  softmax "Positive or negative"` },
  ];

  // Zooming in: network › block › layer › tensor › channel › unit. Each level
  // is drawn from the same model; values are illustrative (seeded weights),
  // computed exactly where a unit's fan-in is small, so they agree across levels.
  var DRILL = (function () {
    'use strict';
    var MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";
    var SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
    var SERIF = "'Latin Modern Roman', 'Times New Roman', Georgia, serif";
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function n1(v) { return String(Math.round(v * 10) / 10); }
    function f2(v) { if (!isFinite(v)) return '—'; var a = Math.abs(v); return (v < 0 ? '−' : '') + (a >= 100 ? a.toFixed(0) : a >= 10 ? a.toFixed(1) : a.toFixed(2)); }
    function theme(dark) {
      return dark
        ? { ink: '#e9edf4', muted: '#9aa4b6', faint: '#6c7689', edge: '#aab4c6', accent: '#7cc4ff', grad: '#ff8a65', base: [44, 49, 64], neg: [92, 160, 255], pos: [255, 146, 84], lo: [44, 49, 64], mid: [44, 150, 190], hi: [246, 226, 120], panel: '#262b3a', line: '#3d4558' }
        : { ink: '#17202b', muted: '#5b6576', faint: '#8a93a3', edge: '#4a5466', accent: '#1f6fd1', grad: '#d9480f', base: [244, 246, 250], neg: [33, 102, 204], pos: [214, 84, 20], lo: [244, 246, 250], mid: [80, 160, 200], hi: [36, 52, 120], panel: '#f3f5f9', line: '#d5dae3' };
    }
    function mix(a, b, t) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }).join(',') + ')'; }
    function heat(v, sc, signed, th) {
      var t = sc > 0 ? v / sc : 0;
      if (signed) { t = Math.max(-1, Math.min(1, t)); return t < 0 ? mix(th.base, th.neg, -t) : mix(th.base, th.pos, t); }
      t = Math.max(0, Math.min(1, t));
      return t < 0.5 ? mix(th.lo, th.mid, t * 2) : mix(th.mid, th.hi, (t - 0.5) * 2);
    }

    // ---------- Seeded numbers
    function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function unif(key) { return rng(hash(key))(); }
    function gauss(key) { var r = rng(hash(key)); var u = Math.max(1e-9, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    var fieldCache = {};
    function field(seed, c, i, j, H, W) {
      var k = seed + ':' + c, F = fieldCache[k];
      if (!F) {
        var r = rng(hash(k)); F = { b: [] };
        for (var q = 0; q < 3; q++) F.b.push({ x: r(), y: r(), s: 0.1 + 0.22 * r(), a: (r() * 2 - 1) * 1.5 });
        F.f = 1 + 3 * r(); F.ang = r() * Math.PI; F.ph = r() * 6.28; F.sa = (r() * 2 - 1) * 0.8;
        fieldCache[k] = F;
      }
      var x = (j + 0.5) / W, y = (i + 0.5) / H, v = 0;
      F.b.forEach(function (b) { var dx = x - b.x, dy = y - b.y; v += b.a * Math.exp(-(dx * dx + dy * dy) / (2 * b.s * b.s)); });
      v += F.sa * Math.sin(2 * Math.PI * F.f * (x * Math.cos(F.ang) + y * Math.sin(F.ang)) + F.ph);
      return v;
    }

    // ---------- Activation functions
    var ACT = {
      relu: { f: function (x) { return Math.max(0, x); }, tex: 'max(0, z)' },
      leakyrelu: { f: function (x) { return x > 0 ? x : 0.01 * x; }, tex: 'z if z > 0, else 0.01·z' },
      sigmoid: { f: function (x) { return 1 / (1 + Math.exp(-x)); }, tex: '1 / (1 + e^−z)' },
      tanh: { f: Math.tanh, tex: 'tanh z' },
      gelu: { f: function (x) { return 0.5 * x * (1 + Math.tanh(0.7978845608 * (x + 0.044715 * x * x * x))); }, tex: 'z · Φ(z)' },
      silu: { f: function (x) { return x / (1 + Math.exp(-x)); }, tex: 'z · σ(z)' },
    };

    // ---------- Values of every tensor, worked out on demand
    function Values(M) {
      var memo = new Map(), smSum = new Map();
      var src = function (n, k) { return M.nodes[n.inputs[k || 0]]; };
      function fanIn(n) {
        var s = n.inShape; if (!s) return 0;
        if (n.type === 'linear') return s.t === 'vec' ? s.d[0] : s.d[1];
        if (n.type === 'conv') return (s.d[0] / (n.a.g || 1)) * (n.a.k || 3) * (n.a.k || 3);
        return 0;
      }
      var fmean = {};
      function param(n, name, idx) {
        var g = gauss('p' + n.id + name + idx.join(','));
        if (name === 'W' && n.type === 'conv' && idx.length === 4) {
          var mk = n.id + ':' + idx[0], mu = fmean[mk];
          if (mu === undefined) {
            var k = n.a.k || 3, Cg = n.inShape.d[0] / (n.a.g || 1), sum = 0;
            for (var c = 0; c < Cg; c++) for (var u = 0; u < k; u++) for (var v = 0; v < k; v++) sum += gauss('p' + n.id + name + [idx[0], c, u, v].join(','));
            mu = fmean[mk] = sum / (Cg * k * k);
          }
          g -= mu;
        }
        if (name === 'b' || name === 'beta') return 0.1 * g;
        if (name === 'gamma') return 1 + 0.15 * g;
        var fi = fanIn(n) || (n.inShape ? (n.inShape.t === 'img' ? n.inShape.d[0] : n.inShape.d[n.inShape.d.length - 1]) : 16);
        return g * 1.7 / Math.sqrt(Math.max(1, fi));
      }
      // A layer is worked out exactly from the one below when its units take
      // few inputs and the whole tensor, with what it's worked out from, is
      // cheap: else its values are seeded, which keeps a deep network quick
      var exactMemo = {}, costMemo = {}, BUDGET = 4e6;
      function own(n) {
        var fi = fanIn(n), s = n.out;
        if (!s || !fi) return 0;
        if (n.type === 'linear' && fi <= (s.t === 'seq' ? 64 : 512)) return s.d.reduce(function (p, q) { return p * q; }, 1) * fi;
        if (n.type === 'conv' && fi <= 512 && (n.a.g || 1) === 1) return s.d.reduce(function (p, q) { return p * q; }, 1) * fi;
        return 0;
      }
      function cost(n) {
        if (costMemo[n.id] != null) return costMemo[n.id];
        var c = own(n);
        n.inputs.forEach(function (i) { c += cost(M.nodes[i]); });
        return (costMemo[n.id] = c);
      }
      function exact(n) {
        if (exactMemo[n.id] == null) exactMemo[n.id] = own(n) > 0 && cost(n) <= BUDGET;
        return exactMemo[n.id];
      }
      function V(n, idx) {
        var key = n.id + ':' + idx.join(','), v = memo.get(key);
        if (v === undefined) { v = compute(n, idx); memo.set(key, v); }
        return v;
      }
      function compute(n, idx) {
        var s = n.out, a = n.a, t = n.type, I = n.inputs.length ? src(n) : null;
        if (!s) return 0;
        if (t === 'input') {
          if (s.t === 'img') return 1 / (1 + Math.exp(-2.2 * field('in' + n.id, idx[0], idx[1], idx[2], s.d[1], s.d[2])));
          if (s.t === 'vec') return unif('in' + n.id + ':' + idx[0]);
          if (s.t === 'ids') return Math.floor(unif('in' + n.id + ':' + idx[0]) * 30000);
          return gauss('in' + n.id + ':' + idx.join(','));
        }
        if (ACT[t]) return ACT[t].f(V(I, idx));
        if (t === 'dropout') return V(I, idx);
        if (t === 'softmax') {
          var last = s.d.length - 1, row = idx.slice(0, last), rk = n.id + ':' + row.join(','), mx = smSum.get(rk);
          if (!mx) {
            // Over a very large vocabulary, the sum is estimated from an even sample
            var N = s.d[last], vals = [], step = N > 4096 ? N / 4096 : 1;
            for (var q = 0; q < N; q += step) vals.push(V(I, row.concat([Math.floor(q)])));
            var m = Math.max.apply(null, vals), sum = 0;
            vals.forEach(function (x) { sum += Math.exp(x - m); });
            sum *= N / vals.length;
            mx = { m: m, sum: sum }; smSum.set(rk, mx);
          }
          return Math.exp(V(I, idx) - mx.m) / mx.sum;
        }
        if (t === 'maxpool' || t === 'avgpool') {
          var w = window(n, idx), best = -Infinity, tot = 0;
          w.forEach(function (p) { var x = p.pad ? 0 : V(I, p.idx); best = Math.max(best, x); tot += x; });
          return t === 'maxpool' ? best : tot / w.length;
        }
        if (t === 'upsample') { var fct = a.n[0] || 2; return V(I, [idx[0], Math.floor(idx[1] / fct), Math.floor(idx[2] / fct)]); }
        if (t === 'flatten') {
          var is = I.out;
          if (is.t === 'img') { var hw = is.d[1] * is.d[2], c = Math.floor(idx[0] / hw), r = idx[0] % hw; return V(I, [c, Math.floor(r / is.d[2]), r % is.d[2]]); }
          if (is.t === 'seq') return V(I, [Math.floor(idx[0] / is.d[1]), idx[0] % is.d[1]]);
          return V(I, idx);
        }
        if (t === 'gap') { var is2 = I.out, tt = 0; for (var y = 0; y < is2.d[1]; y++) for (var x2 = 0; x2 < is2.d[2]; x2++) tt += V(I, [idx[0], y, x2]); return tt / (is2.d[1] * is2.d[2]); }
        if (t === 'add') return V(I, idx) + V(src(n, 1), idx);
        if (t === 'concat') {
          var A = I.out, B = src(n, 1);
          if (s.t === 'img') return idx[0] < A.d[0] ? V(I, idx) : V(B, [idx[0] - A.d[0], idx[1], idx[2]]);
          if (s.t === 'seq') return idx[1] < A.d[1] ? V(I, idx) : V(B, [idx[0], idx[1] - A.d[1]]);
          return idx[0] < A.d[0] ? V(I, idx) : V(B, [idx[0] - A.d[0]]);
        }
        var fi = fanIn(n), ok = exact(n);
        if (t === 'linear' && ok) {
          var z = param(n, 'b', [idx[idx.length - 1]]);
          for (var j = 0; j < fi; j++) z += param(n, 'W', [idx[idx.length - 1], j]) * V(I, s.t === 'seq' ? [idx[0], j] : [j]);
          return z;
        }
        if (t === 'conv' && ok) {
          var zz = a.flags.nobias ? 0 : param(n, 'b', [idx[0]]);
          convTaps(n, idx).forEach(function (p) { if (!p.pad) zz += param(n, 'W', p.w) * V(I, p.idx); });
          return zz;
        }
        if (s.t === 'img') return 1.3 * field('n' + n.id, idx[0], idx[1], idx[2], s.d[1], s.d[2]) + 0.15 * gauss(n.id + ':' + idx.join(','));
        return gauss('n' + n.id + ':' + idx.join(','));
      }
      function window(n, idx) {
        var a = n.a, k = a.n[0] || 2, st = a.s || k, p = a.p || 0, I = src(n).out, out = [];
        for (var u = 0; u < k; u++) for (var v = 0; v < k; v++) {
          var y = idx[1] * st + u - p, x = idx[2] * st + v - p;
          out.push({ idx: [idx[0], y, x], pad: y < 0 || x < 0 || y >= I.d[1] || x >= I.d[2] });
        }
        return out;
      }
      function convTaps(n, idx) {
        var a = n.a, I = src(n).out, k = a.k || 3, st = a.s || 1, d = a.d || 1, g = a.g || 1;
        var p = a.flags.same ? Math.floor((k - 1) * d / 2) : a.p || 0, Cg = I.d[0] / g, c0 = Math.floor(idx[0] / (n.a.n[0] / g)) * Cg, out = [];
        for (var c = 0; c < Cg; c++) for (var u = 0; u < k; u++) for (var v = 0; v < k; v++) {
          var y = idx[1] * st + u * d - p, x = idx[2] * st + v * d - p;
          out.push({ idx: [c0 + c, y, x], w: [idx[0], c, u, v], pad: y < 0 || x < 0 || y >= I.d[1] || x >= I.d[2] });
        }
        return out;
      }
      function nonneg(n) {
        if (!n || !n.out) return false;
        if (['relu', 'sigmoid', 'softmax'].indexOf(n.type) >= 0) return true;
        if (n.type === 'input') return n.out.t !== 'seq';
        if (['maxpool', 'avgpool', 'flatten', 'dropout', 'upsample', 'gap'].indexOf(n.type) >= 0) return nonneg(src(n));
        if (n.type === 'concat') return nonneg(src(n)) && nonneg(src(n, 1));
        return false;
      }
      return { V: V, param: param, fanIn: fanIn, window: window, convTaps: convTaps, nonneg: nonneg, src: src };
    }

    // ---------- A layer's tensors: what goes in, what it learns, what comes out
    var OPS = {
      linear: ['W·x + b', 'y_i = Σ_j W_ij x_j + b_i'],
      conv: ['∗ (convolve)', 'y[n,i,j] = b_n + Σ_c Σ_u,v W[n,c,u,v] · x[c, s·i+u−p, s·j+v−p]'],
      convt: ['transposed conv', 'Each input pixel stamps a weighted copy of each filter into the output'],
      maxpool: ['max over windows', 'y[c,i,j] = max over the k×k window of x[c]'],
      avgpool: ['mean over windows', 'y[c,i,j] = mean of the k×k window of x[c]'],
      gap: ['mean over H×W', 'y_c = mean over i,j of x[c,i,j]'],
      upsample: ['repeat pixels', 'y[c,i,j] = x[c, ⌊i/f⌋, ⌊j/f⌋]'],
      flatten: ['lay out', 'y = x read row by row, channel by channel'],
      bn: ['normalize', 'y = γ · (x − μ) / √(σ² + ε) + β, per channel, with running μ and σ²'],
      ln: ['normalize', 'y = γ · (x − mean) / std + β, over each token’s features'],
      gn: ['normalize', 'y = γ · (x − mean) / std + β, over groups of channels'],
      dropout: ['identity (at test)', 'While training, zero each value with probability p and scale the rest by 1/(1−p)'],
      softmax: ['softmax', 'y_i = e^{x_i} / Σ_j e^{x_j}'],
      add: ['+', 'y = x + skip'],
      concat: ['stack', 'y = [x ; skip] along the channels'],
      addnorm: ['add, then normalize', 'y = LayerNorm(x + skip)'],
      embed: ['look up', 'y_t = E[token_t]'],
      pos: ['+ position', 'y_t = x_t + P_t'],
      attn: ['attention', 'A = softmax(Q Kᵀ / √d_k), y = A V W_O, with Q, K, V = x W_Q, x W_K, x W_V'],
      crossattn: ['cross-attention', 'Q from these tokens; K and V from the memory'],
      ffn: ['two linears', 'y = W₂ · act(W₁ x + b₁) + b₂, token by token'],
      patch: ['cut into patches', 'Each P×P patch, flattened, times a learned matrix'],
      cls: ['prepend', 'y = [cls ; x]'],
      takecls: ['take row 0', 'y = x_0'],
      meanpool: ['mean over tokens', 'y = mean over t of x_t'],
      lstm: ['recur', 'Gates i, f, g, o from x_t and h_{t−1}; c_t = f·c_{t−1} + i·g, h_t = o·tanh(c_t)'],
      gru: ['recur', 'Gates r, z from x_t and h_{t−1}; h_t = (1−z)·h_{t−1} + z·h̃_t'],
    };
    Object.keys(ACT).forEach(function (k) { OPS[k] = ['f(z) = ' + ACT[k].tex, 'y = ' + ACT[k].tex + ', value by value']; });

    function chainOf(G, d) { return d.kind === 'layer' ? [d.node].concat(d.chips) : []; }

    function layerTensors(M, G, Vs, d) {
      var chain = chainOf(G, d), host = chain[0], out = [], ops = [];
      var tOut = function (n, name, role) { return { tid: 'n' + n.id, name: name, role: role, s: n.out, node: n, signed: !Vs.nonneg(n), val: function (idx) { return Vs.V(n, idx); }, unit: n.type === 'input' ? null : n.id }; };
      var tPar = function (n, name, label, s, role, unitOf) { return { tid: 'p' + n.id + name, name: label, role: role || 'Learned weights', s: s, signed: name !== 'gamma', param: true, val: function (idx) { return Vs.param(n, name, idx); }, unitOf: unitOf }; };
      // Inputs
      host.inputs.forEach(function (i, k) {
        var p = M.nodes[i];
        out.push(Object.assign(tOut(p, k === 0 ? 'Input' : host.type === 'crossattn' ? 'Memory' : 'Skip', k === 0 ? 'What comes in, from ' + p.label : 'Joins here, from ' + p.label), { stage: 0, row: k }));
      });
      if (host.type === 'input') { out.push(Object.assign(tOut(host, 'The input', 'The data the network starts from'), { stage: 0 })); return { tensors: out, ops: [] }; }
      chain.forEach(function (n, ci) {
        var s = n.inShape, a = n.a, pars = [], extra = [], N, last = ci === chain.length - 1;
        var unitRow = function (r) { return function (idx) { return { nid: chain[chain.length - 1].id, idx: n.out.t === 'seq' ? [0, idx[r]] : n.out.t === 'img' ? [idx[r], Math.floor(n.out.d[1] / 2), Math.floor(n.out.d[2] / 2)] : [idx[r]] }; }; };
        switch (n.type) {
          case 'linear': N = a.n[0]; pars.push(tPar(n, 'W', 'Weights W', { t: 'mat', d: [N, s.t === 'vec' ? s.d[0] : s.d[1]] }, 'Learned weights: row i feeds output unit i', unitRow(0))); if (!a.flags.nobias) pars.push(tPar(n, 'b', 'Bias b', { t: 'vec', d: [N] }, 'Learned biases, one per output unit', unitRow(0))); break;
          case 'conv': case 'convt': case 'patch': {
            var k = n.type === 'patch' ? (a.n[0] || 16) : a.k || (n.type === 'conv' ? 3 : 2), F = n.type === 'patch' ? a.n[1] : a.n[0];
            pars.push(tPar(n, 'W', 'Filters', { t: 'filt', d: [F, n.type === 'conv' ? s.d[0] / (a.g || 1) : s.d[0], k, k] }, 'Learned filters: filter n makes output channel n', n.type === 'conv' ? unitRow(0) : null));
            if (!a.flags.nobias) pars.push(tPar(n, 'b', 'Bias', { t: 'vec', d: [F] }, 'One bias per filter', n.type === 'conv' ? unitRow(0) : null));
            break;
          }
          case 'bn': case 'ln': case 'gn': case 'addnorm': { var C = s.t === 'img' ? s.d[0] : s.d[s.d.length - 1]; pars.push(tPar(n, 'gamma', 'Scale γ', { t: 'vec', d: [C] }, 'Learned scale, per channel')); pars.push(tPar(n, 'beta', 'Shift β', { t: 'vec', d: [C] }, 'Learned shift, per channel')); break; }
          case 'attn': case 'crossattn': {
            var D = s.d[1], Lq = s.d[0], Lk = n.type === 'crossattn' && n.refs.length ? M.nodes[n.refs[0]].out.d[0] : Lq;
            ['Q', 'K', 'V', 'O'].forEach(function (q) { pars.push(tPar(n, 'W' + q, 'W_' + q, { t: 'mat', d: [D, D] })); });
            extra.push({ tid: 'a' + n.id, name: 'Attention weights', role: 'Row t: how much token t takes from each token; each row adds up to 1', s: { t: 'mat', d: [Lq, Lk] }, signed: false, val: attnVal(n, Lq, Lk, a.flags.masked) });
            break;
          }
          case 'ffn': {
            var d0 = s.d[1], Dh = a.n[0];
            pars.push(tPar(n, 'W1', 'W₁', { t: 'mat', d: [Dh, d0] })); pars.push(tPar(n, 'W2', 'W₂', { t: 'mat', d: [d0, Dh] }));
            extra.push({ tid: 'h' + n.id, name: 'Hidden', role: 'The ' + Dh + ' hidden units of each token, after ' + (a.flags.gelu ? 'GELU' : 'ReLU'), s: { t: 'seq', d: [s.d[0], Dh] }, signed: !!a.flags.gelu, val: function (idx) { var z = gauss('h' + n.id + ':' + idx.join(',')); return (a.flags.gelu ? ACT.gelu : ACT.relu).f(z); } });
            break;
          }
          case 'embed': pars.push(tPar(n, 'E', 'Embedding table E', { t: 'mat', d: [a.n[0], a.n[1]] }, 'Row v is the vector for token v')); break;
          case 'pos': if (a.flags.learned) pars.push(tPar(n, 'P', 'Positions P', { t: 'mat', d: [s.d[0], s.d[1]] })); break;
          case 'cls': pars.push(tPar(n, 'c', 'Class token', { t: 'vec', d: [s.d[1]] })); break;
          case 'lstm': case 'gru': { var g = n.type === 'lstm' ? 4 : 3, H = a.n[0]; pars.push(tPar(n, 'Wih', 'W_ih', { t: 'mat', d: [g * H, s.d[1]] })); pars.push(tPar(n, 'Whh', 'W_hh', { t: 'mat', d: [g * H, H] })); break; }
        }
        var nm = last ? 'Output' : ACT[chain[ci + 1].type] ? 'Pre-activation z' : 'After ' + n.label.split(',')[0];
        out.push(Object.assign(tOut(n, nm, last ? 'What this layer passes on' : 'Between steps of this layer'), { stage: ci + 1 }));
        pars.concat(extra).forEach(function (p, pi) { p.stage = ci + 0.5; p.row = pi; out.push(p); });
        ops.push({ stage: ci + 0.5, n: n, label: (OPS[n.type] || [n.label])[0], formula: (OPS[n.type] || ['', ''])[1] });
      });
      return { tensors: out, ops: ops };
    }
    function attnVal(n, Lq, Lk, masked) {
      var rows = {};
      return function (idx) {
        var t = idx[0], r = rows[t];
        if (!r) {
          r = []; var m = -Infinity;
          for (var q = 0; q < Lk; q++) { var z = masked && q > t ? -Infinity : 2.2 * gauss('att' + n.id + ':' + t + ',' + q) - 0.04 * Math.abs(q - t); r.push(z); if (z > m) m = z; }
          var sum = 0; r = r.map(function (z) { var e = Math.exp(z - m); sum += e; return e; }); r = r.map(function (e) { return e / sum; });
          rows[t] = r;
        }
        return r[idx[1]];
      };
    }

    // ---------- Drawing helpers
    function Canvas() {
      var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }, parts = [];
      return {
        add: function (s) { parts.push(s); },
        grow: function (x0, y0, x1, y1) { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); },
        svg: function (th, pad) {
          pad = pad == null ? 18 : pad;
          if (!isFinite(b.x0)) b = { x0: 0, y0: 0, x1: 200, y1: 80 };
          var x = b.x0 - pad, y = b.y0 - pad, w = b.x1 - b.x0 + 2 * pad, h = b.y1 - b.y0 + 2 * pad;
          // Never zoom a small level up past 1.6× the slide's natural scale
          var minW = 560, minH = 315;
          if (w < minW) { x -= (minW - w) / 2; w = minW; }
          if (h < minH) { y -= (minH - h) / 2; h = minH; }
          var defs = '<defs><marker id="dz-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + th.edge + '"/></marker></defs>';
          return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [x, y, w, h].map(n1).join(' ') + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Zoomed-in view">' + defs + parts.join('') + '</svg>';
        },
      };
    }
    function txt(x, y, s, o) {
      o = o || {};
      return '<text x="' + n1(x) + '" y="' + n1(y) + '"' + (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + ' font-family="' + (o.font || SANS) + '" font-size="' + (o.size || 11) + '"' + (o.weight ? ' font-weight="' + o.weight + '"' : '') + (o.style ? ' font-style="' + o.style + '"' : '') + ' fill="' + o.fill + '">' + esc(s) + '</text>';
    }
    function sample(n, max) {
      if (n <= max) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
      var out = []; for (var k = 0; k < max; k++) out.push(Math.round(k * (n - 1) / (max - 1)));
      return out;
    }
    function scaleOf(vals, signed) {
      var a = vals.map(function (v) { return signed ? Math.abs(v) : v; }).filter(isFinite).sort(function (x, y) { return x - y; });
      if (!a.length) return 1;
      return a[Math.min(a.length - 1, Math.floor(a.length * 0.96))] || a[a.length - 1] || 1;
    }

    // A small picture of a tensor, for the layer view
    function icon(T, cx, cy, th, big) {
      var s = T.s, h = '', sz = big ? 1 : 0.72, w, ht;
      var cells = function (rows, cols, cell, x0, y0, val) {
        var vals = [], o = '';
        rows.forEach(function (r) { cols.forEach(function (c) { vals.push(val(r, c)); }); });
        var sc = scaleOf(vals, T.signed), q = 0;
        rows.forEach(function (r, ri) { cols.forEach(function (c, cj) { o += '<rect x="' + n1(x0 + cj * cell) + '" y="' + n1(y0 + ri * cell) + '" width="' + n1(cell) + '" height="' + n1(cell) + '" fill="' + heat(vals[q++], sc, T.signed, th) + '"/>'; }); });
        return o + '<rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(cols.length * cell) + '" height="' + n1(rows.length * cell) + '" fill="none" stroke="' + th.edge + '" stroke-width="0.8"/>';
      };
      if (s.t === 'vec') {
        var idx = s.d[0] <= 12 ? sample(s.d[0], 12) : sample(s.d[0], 10), cell = 12 * sz;
        w = cell; ht = idx.length * cell + (s.d[0] > 12 ? cell : 0);
        var y0 = cy - ht / 2, vals = idx.map(function (i) { return T.val([i]); }), sc = scaleOf(vals, T.signed);
        idx.forEach(function (i, k) { var y = y0 + k * cell + (s.d[0] > 12 && k >= 6 ? cell : 0); h += '<rect x="' + n1(cx - cell / 2) + '" y="' + n1(y) + '" width="' + n1(cell) + '" height="' + n1(cell - 1.5) + '" rx="2" fill="' + heat(vals[k], sc, T.signed, th) + '" stroke="' + th.edge + '" stroke-width="0.6"/>'; });
        if (s.d[0] > 12) h += txt(cx, y0 + 6 * cell + cell * 0.8, '⋮', { anchor: 'middle', size: 11, fill: th.muted });
      } else if (s.t === 'img') {
        var C = Math.min(s.d[0], 5), side = 62 * sz, off = 9 * sz, rs = sample(s.d[1], 10), cs = sample(s.d[2], 10), c2 = side / 10;
        w = side + off * (C - 1); ht = side + off * (C - 1);
        for (var c = C - 1; c >= 0; c--) {
          var x0 = cx - w / 2 + c * off, yy0 = cy - ht / 2 + (C - 1 - c) * off;
          h += cells(rs, cs, side / Math.max(rs.length, cs.length), x0, yy0, function (r, q) { return T.val([c, r, q]); });
        }
        h += '';
      } else if (s.t === 'seq' || s.t === 'mat') {
        var rr = sample(s.d[0], s.t === 'seq' ? 10 : 12), cc = sample(s.d[1], 14), cl = Math.min(7 * sz, 70 * sz / Math.max(rr.length, cc.length));
        w = cc.length * cl; ht = rr.length * cl;
        h += cells(rr, cc, cl, cx - w / 2, cy - ht / 2, function (r, q) { return T.val([r, q]); });
      } else if (s.t === 'filt') {
        var F = Math.min(s.d[0], 6), k = s.d[2], fs = Math.min(26, 6 * k) * sz, kk = sample(k, 7), gap = 6;
        var per = Math.min(F, 3), rowsN = Math.ceil(F / per);
        w = per * fs + (per - 1) * gap; ht = rowsN * fs + (rowsN - 1) * gap;
        for (var f = 0; f < F; f++) {
          var fx = cx - w / 2 + (f % per) * (fs + gap), fy = cy - ht / 2 + Math.floor(f / per) * (fs + gap);
          h += cells(kk, kk, fs / kk.length, fx, fy, (function (ff) { return function (r, q) { return T.val([ff, 0, r, q]); }; })(f));
        }
      } else {
        var ids = sample(s.d[0], 6), bh = 14 * sz; w = 46 * sz; ht = ids.length * bh;
        ids.forEach(function (i, k) { var y = cy - ht / 2 + k * bh; h += '<rect x="' + n1(cx - w / 2) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(bh - 2) + '" rx="2" fill="' + th.panel + '" stroke="' + th.edge + '" stroke-width="0.6"/>' + txt(cx, y + bh * 0.66, String(T.val([i])), { anchor: 'middle', size: 8.5, font: MONO, fill: th.ink }); });
      }
      return { svg: h, w: w, h: ht };
    }

    function shapeText(s) { return s.t === 'ids' ? s.d[0] + ' tokens' : s.d.join('×'); }
    function idxText(idx) { return idx.length === 1 ? String(idx[0]) : '(' + idx.join(', ') + ')'; }

    // ---------- Level 1: a layer as its tensors and operations
    function drawLayer(M, G, Vs, d, o) {
      var th = theme(o.dark), C = Canvas(), LT = layerTensors(M, G, Vs, d);
      var STAGE = LT.tensors.filter(function (T) { return T.stage !== Math.floor(T.stage); }).length > 2 ? 350 : 190;
      var byStage = {};
      LT.tensors.forEach(function (T) { (byStage[T.stage] = byStage[T.stage] || []).push(T); });
      var mains = Object.keys(byStage).map(Number).filter(function (k) { return k === Math.floor(k); }).sort(function (a, b) { return a - b; });
      var pos = {};
      mains.forEach(function (st) {
        var ts = byStage[st], x = st * STAGE, tot = 0, icons = ts.map(function (T) { var I = icon(T, 0, 0, th, true); tot += I.h + 46; return I; }), y = -tot / 2;
        ts.forEach(function (T, k) {
          var I = icons[k], cy = y + I.h / 2;
          pos[st + ':' + k] = { x: x, y: cy, w: I.w, h: I.h };
          C.add('<g class="nn-node dz" data-tid="' + T.tid + '"><title>' + esc(T.name + ' · ' + shapeText(T.s) + ' · click to look inside') + '</title>' + icon(T, x, cy, th, true).svg +
            '<rect x="' + n1(x - I.w / 2 - 6) + '" y="' + n1(cy - I.h / 2 - 6) + '" width="' + n1(I.w + 12) + '" height="' + n1(I.h + 12) + '" rx="6" fill="transparent" stroke="transparent" class="dz-hit"/></g>');
          C.add(txt(x, cy + I.h / 2 + 16, T.name, { anchor: 'middle', size: 11.5, weight: 600, fill: th.ink }) + txt(x, cy + I.h / 2 + 30, shapeText(T.s), { anchor: 'middle', size: 9.5, font: MONO, fill: th.muted }));
          C.grow(x - Math.max(I.w / 2, 50), cy - I.h / 2 - 8, x + Math.max(I.w / 2, 50), cy + I.h / 2 + 34);
          y += I.h + 46;
        });
      });
      LT.ops.forEach(function (op) {
        var a = pos[Math.floor(op.stage) + ':0'], b = pos[Math.ceil(op.stage) + ':0'];
        if (!a || !b) return;
        var x0 = a.x + a.w / 2 + 12, x1 = b.x - b.w / 2 - 12, ym = 0;
        C.add('<path d="M' + n1(x0) + ' ' + n1(a.y) + 'C' + n1((x0 + x1) / 2) + ' ' + n1(a.y) + ' ' + n1((x0 + x1) / 2) + ' ' + n1(b.y) + ' ' + n1(x1) + ' ' + n1(b.y) + '" fill="none" stroke="' + th.edge + '" stroke-width="1.3" marker-end="url(#dz-arrow)"/>');
        // A skip's arrow in too
        for (var k = 1; pos[Math.floor(op.stage) + ':' + k]; k++) {
          var s2 = pos[Math.floor(op.stage) + ':' + k];
          C.add('<path d="M' + n1(s2.x + s2.w / 2 + 12) + ' ' + n1(s2.y) + 'C' + n1((x0 + x1) / 2) + ' ' + n1(s2.y) + ' ' + n1((x0 + x1) / 2) + ' ' + n1(b.y) + ' ' + n1(x1) + ' ' + n1(b.y) + '" fill="none" stroke="' + th.edge + '" stroke-width="1.3" stroke-dasharray="4 3"/>');
        }
        ym = (a.y + b.y) / 2;
        var fam = NN.famColor(op.n.fam, o.dark), lw = Math.max(64, op.label.length * 7.2 + 20);
        C.add('<rect x="' + n1((x0 + x1) / 2 - lw / 2) + '" y="' + n1(ym - 30) + '" width="' + n1(lw) + '" height="20" rx="10" fill="' + fam.fill + '" stroke="' + fam.stroke + '"/>' + txt((x0 + x1) / 2, ym - 16.5, op.label, { anchor: 'middle', size: 10.5, weight: 600, fill: fam.ink }));
        // What it learns, below the arrow
        var pars = byStage[op.stage] || [], py = ym + 26, per = pars.length > 2 ? 2 : 1, colW = 118;
        for (var r0 = 0; r0 < pars.length; r0 += per) {
          var row = pars.slice(r0, r0 + per), rh = 0;
          row.forEach(function (T) { rh = Math.max(rh, icon(T, 0, 0, th, false).h); });
          row.forEach(function (T, ci) {
            var I = icon(T, 0, 0, th, false), cx = (x0 + x1) / 2 + (ci - (row.length - 1) / 2) * colW, cy = py + rh / 2;
            C.add('<g class="nn-node dz" data-tid="' + T.tid + '"><title>' + esc(T.name + ' · ' + shapeText(T.s) + ' · click to look inside') + '</title>' + icon(T, cx, cy, th, false).svg +
              '<rect x="' + n1(cx - I.w / 2 - 5) + '" y="' + n1(cy - I.h / 2 - 5) + '" width="' + n1(I.w + 10) + '" height="' + n1(I.h + 10) + '" rx="5" fill="transparent" class="dz-hit"/></g>');
            C.add(txt(cx, py + rh + 13, T.name, { anchor: 'middle', size: 10, weight: 600, fill: th.ink }) + txt(cx, py + rh + 26, shapeText(T.s), { anchor: 'middle', size: 9, font: MONO, fill: th.muted }));
            C.grow(cx - 58, cy - I.h / 2, cx + 58, py + rh + 30);
          });
          py += rh + 42;
        }
        C.grow(x0, ym - 34, x1, ym);
      });
      return { svg: C.svg(th), LT: LT };
    }

    // ---------- Level 2: one tensor, its units
    function drawTensor(M, T, o) {
      var th = theme(o.dark), C = Canvas(), s = T.s;
      var unitAttr = function (idx) {
        if (T.unit != null) return ' data-nid="' + T.unit + '" data-idx="' + idx.join(',') + '"';
        if (T.unitOf) { var u = T.unitOf(idx); return ' data-nid="' + u.nid + '" data-idx="' + u.idx.join(',') + '"'; }
        return '';
      };
      var tip = function (idx, v) { return '<title>' + esc(T.name + ' ' + idxText(idx) + ' = ' + f2(v) + (T.unit != null || T.unitOf ? ' · click for how it’s computed' : '')) + '</title>'; };
      if (s.t === 'vec') {
        var n = s.d[0], idx = n <= 48 ? sample(n, 48) : sample(40, 40).concat(sample(8, 8).map(function (i) { return n - 8 + i; }));
        var vals = idx.map(function (i) { return T.val([i]); }), sc = scaleOf(vals, T.signed), R = 11, per = 16, GAP = 30;
        idx.forEach(function (i, k) {
          var col = Math.floor(k / per), row = k % per, x = col * 64 + (n > 48 && k >= 40 ? 64 : 0), y = row * GAP;
          C.add('<g class="nn-node dz"' + unitAttr([i]) + '>' + tip([i], vals[k]) + '<circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + heat(vals[k], sc, T.signed, th) + '" stroke="' + th.edge + '" stroke-width="1"/></g>');
          C.add(txt(x - R - 4, y + 3.5, String(i), { anchor: 'end', size: 8.5, font: MONO, fill: th.faint }));
          C.grow(x - R - 26, y - R, x + R, y + R);
        });
        if (n > 48) C.add(txt(Math.floor(40 / per) * 64 + 32, 7 * GAP, '⋯ ' + (n - 48).toLocaleString('en-US') + ' more', { anchor: 'middle', size: 11, fill: th.muted }));
        legend(C, th, sc, T.signed, -20, per * GAP + 10);
      } else if (s.t === 'img') {
        var Cn = s.d[0], chans = sample(Cn, Math.min(Cn, 32)), per2 = Math.min(8, Math.ceil(Math.sqrt(chans.length * 1.8))), side = 72, rs = sample(s.d[1], 14), cs = sample(s.d[2], 14);
        var all = [];
        chans.forEach(function (c) { rs.forEach(function (r) { cs.forEach(function (q) { all.push(T.val([c, r, q])); }); }); });
        var sc2 = scaleOf(all, T.signed), qq = 0;
        chans.forEach(function (c, k) {
          var x = (k % per2) * (side + 16), y = Math.floor(k / per2) * (side + 26), cell = side / Math.max(rs.length, cs.length), g = '';
          rs.forEach(function (r, ri) { cs.forEach(function (q, cj) { g += '<rect x="' + n1(x + cj * cell) + '" y="' + n1(y + ri * cell) + '" width="' + n1(cell + 0.2) + '" height="' + n1(cell + 0.2) + '" fill="' + heat(all[qq++], sc2, T.signed, th) + '"/>'; }); });
          C.add('<g class="nn-node dz" data-c="' + c + '"><title>' + esc('Channel ' + c + ' · ' + s.d[1] + '×' + s.d[2] + ' · click to open it') + '</title>' + g + '<rect x="' + x + '" y="' + y + '" width="' + n1(cs.length * cell) + '" height="' + n1(rs.length * cell) + '" fill="none" stroke="' + th.edge + '" stroke-width="0.8" class="dz-hit"/></g>');
          C.add(txt(x, y + side + 12, 'channel ' + c, { size: 9, font: MONO, fill: th.muted }));
          C.grow(x, y, x + side, y + side + 14);
        });
        if (chans.length < Cn) C.add(txt(0, Math.ceil(chans.length / per2) * (side + 26) + 6, 'Every ' + (Cn / chans.length).toFixed(0) + 'th of ' + Cn + ' channels shown', { size: 10, fill: th.faint }));
        legend(C, th, sc2, T.signed, 0, Math.ceil(chans.length / per2) * (side + 26) + 18);
      } else if (s.t === 'seq' || s.t === 'mat' || s.t === 'filt') {
        var R2, C2, val, rowName, colName;
        if (s.t === 'filt') { R2 = s.d[0]; C2 = s.d[1] * s.d[2] * s.d[3]; rowName = 'filter'; colName = 'c·u·v'; var kk2 = s.d[2] * s.d[3]; val = function (r, c) { return T.val([r, Math.floor(c / kk2), Math.floor((c % kk2) / s.d[3]), c % s.d[3]]); }; }
        else { R2 = s.d[0]; C2 = s.d[1]; rowName = s.t === 'seq' ? 'token' : 'row'; colName = s.t === 'seq' ? 'feature' : 'column'; val = function (r, c) { return T.val([r, c]); }; }
        var rows = sample(R2, 24), cols = sample(C2, 40), cell2 = Math.min(18, 560 / cols.length, 380 / rows.length), vv = [];
        rows.forEach(function (r) { cols.forEach(function (c) { vv.push(val(r, c)); }); });
        var sc3 = scaleOf(vv, T.signed), q3 = 0;
        rows.forEach(function (r, ri) {
          cols.forEach(function (c, cj) {
            var v = vv[q3++], idx3 = s.t === 'filt' ? [r, Math.floor(c / kk2), Math.floor((c % kk2) / s.d[3]), c % s.d[3]] : [r, c];
            C.add('<g class="nn-node dz"' + unitAttr(idx3) + '>' + tip(idx3, v) + '<rect x="' + n1(cj * cell2) + '" y="' + n1(ri * cell2) + '" width="' + n1(cell2 - 0.6) + '" height="' + n1(cell2 - 0.6) + '" fill="' + heat(v, sc3, T.signed, th) + '"/></g>');
          });
          if (ri % Math.ceil(rows.length / 12) === 0) C.add(txt(-6, ri * cell2 + cell2 * 0.7, String(r), { anchor: 'end', size: 8.5, font: MONO, fill: th.faint }));
        });
        C.add(txt(0, -8, (R2 > rows.length || C2 > cols.length ? 'A sample of ' + rows.length + ' of ' + R2.toLocaleString('en-US') + ' ' + rowName + 's and ' + cols.length + ' of ' + C2.toLocaleString('en-US') + ' ' + colName + 's' : R2 + ' ' + rowName + 's × ' + C2 + ' ' + colName + 's'), { size: 10, fill: th.muted }));
        C.grow(-30, -20, cols.length * cell2, rows.length * cell2);
        legend(C, th, sc3, T.signed, 0, rows.length * cell2 + 14);
      } else {
        var ids = sample(s.d[0], 24);
        ids.forEach(function (i, k) { var x = (k % 12) * 52, y = Math.floor(k / 12) * 40; C.add('<rect x="' + x + '" y="' + y + '" width="46" height="26" rx="4" fill="' + th.panel + '" stroke="' + th.edge + '"/>' + txt(x + 23, y + 17, String(T.val([i])), { anchor: 'middle', size: 10, font: MONO, fill: th.ink }) + txt(x + 23, y + 38, 't' + i, { anchor: 'middle', size: 8.5, font: MONO, fill: th.faint })); C.grow(x, y, x + 46, y + 40); });
      }
      return C.svg(th);
    }
    function legend(C, th, sc, signed, x, y) {
      var w = 140, g = '', n = 28;
      for (var i = 0; i < n; i++) { var v = signed ? (-1 + 2 * i / (n - 1)) * sc : (i / (n - 1)) * sc; g += '<rect x="' + n1(x + i * w / n) + '" y="' + n1(y) + '" width="' + n1(w / n + 0.3) + '" height="8" fill="' + heat(v, sc, signed, th) + '"/>'; }
      C.add(g + txt(x, y + 20, signed ? f2(-sc) : '0', { size: 9, font: MONO, fill: th.muted }) + txt(x + w, y + 20, f2(sc), { anchor: 'end', size: 9, font: MONO, fill: th.muted }));
      C.grow(x, y, x + w, y + 22);
    }

    // ---------- Level 3: one channel of an image tensor, as its units
    function drawSlice(M, T, c, o) {
      var th = theme(o.dark), C = Canvas(), s = T.s, rs = sample(s.d[1], 32), cs = sample(s.d[2], 32), cell = Math.min(24, 420 / Math.max(rs.length, cs.length)), vals = [];
      rs.forEach(function (r) { cs.forEach(function (q) { vals.push(T.val([c, r, q])); }); });
      var sc = scaleOf(vals, T.signed), k = 0, show = cell >= 20;
      rs.forEach(function (r, ri) {
        cs.forEach(function (q, cj) {
          var v = vals[k++], idx = [c, r, q], x = cj * cell, y = ri * cell;
          C.add('<g class="nn-node dz"' + (T.unit != null ? ' data-nid="' + T.unit + '" data-idx="' + idx.join(',') + '"' : '') + '><title>' + esc('Unit ' + idxText(idx) + ' = ' + f2(v)) + '</title><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(cell - 0.8) + '" height="' + n1(cell - 0.8) + '" rx="' + (show ? 2 : 0) + '" fill="' + heat(v, sc, T.signed, th) + '"/>' +
            (show ? txt(x + cell / 2, y + cell * 0.62, f2(v).replace(/^(−?)0\./, '$1.'), { anchor: 'middle', size: 7, font: MONO, fill: Math.abs(v) > sc * 0.55 ? (o.dark ? '#111' : '#fff') : th.muted }) : '') + '</g>');
        });
      });
      C.grow(-24, -20, cs.length * cell, rs.length * cell);
      C.add(txt(0, -8, 'Channel ' + c + ' of ' + T.name.toLowerCase() + ', ' + s.d[1] + '×' + s.d[2] + (rs.length < s.d[1] ? ', every ' + Math.round(s.d[1] / rs.length) + ' rows and columns' : '') + (T.unit != null ? ' · click a unit' : ''), { size: 10, fill: th.muted }));
      for (var ri = 0; ri < rs.length; ri += Math.ceil(rs.length / 8)) C.add(txt(-5, ri * cell + cell * 0.7, String(rs[ri]), { anchor: 'end', size: 8.5, font: MONO, fill: th.faint }));
      legend(C, th, sc, T.signed, 0, rs.length * cell + 12);
      return C.svg(th);
    }

    // ---------- Level 4: one unit, how it is computed
    function neuronChain(G, M, nid) {
      var n = M.nodes[nid], dn = G.map[nid];
      if (dn && dn.kind === 'layer') { var ch = chainOf(G, dn), at = ch.indexOf(n); if (at >= 0) return ch.slice(0, at + 1); }
      return [n];
    }
    function fanInTerms(M, Vs, host, idx) {
      var a = host.a, I = host.inputs.length ? Vs.src(host) : null, s = host.out, terms = [], total = 0, b = 0, kind = 'sum', note = '', thumb = null;
      var out = { terms: terms, b: 0, kind: kind };
      if (host.type === 'linear') {
        var i = idx[idx.length - 1], fi = Vs.fanIn(host), js = fi <= 7 ? sample(fi, fi) : [0, 1, 2, 3, fi - 2, fi - 1];
        js.forEach(function (j) { var xi = s.t === 'seq' ? [idx[0], j] : [j]; terms.push({ name: 'x' + (s.t === 'seq' ? '[' + idx[0] + ',' + j + ']' : '[' + j + ']'), x: Vs.V(I, xi), w: Vs.param(host, 'W', [i, j]), src: I, idx: xi }); });
        out.b = a.flags.nobias ? 0 : Vs.param(host, 'b', [i]); out.fanin = fi;
        note = fi + ' inputs';
      } else if (host.type === 'conv') {
        var taps = Vs.convTaps(host, idx), pick = taps.length <= 7 ? taps : sample(taps.length, 6).map(function (q) { return taps[q]; });
        pick.forEach(function (p) { terms.push({ name: 'x[' + p.idx.join(',') + ']', x: p.pad ? 0 : Vs.V(I, p.idx), w: Vs.param(host, 'W', p.w), pad: p.pad, src: I, idx: p.idx }); });
        out.b = a.flags.nobias ? 0 : Vs.param(host, 'b', [idx[0]]); out.fanin = taps.length;
        var k = a.k || 3; note = 'A ' + k + '×' + k + ' window × ' + (taps.length / (k * k)) + ' channels = ' + taps.length + ' inputs';
        thumb = { I: I, c: taps[0].idx[0], y0: taps[0].idx[1], x0: taps[0].idx[2], k: (k - 1) * (a.d || 1) + 1 };
      } else if (host.type === 'maxpool' || host.type === 'avgpool') {
        var w = Vs.window(host, idx);
        w.slice(0, 9).forEach(function (p) { terms.push({ name: 'x[' + p.idx.join(',') + ']', x: p.pad ? 0 : Vs.V(I, p.idx), pad: p.pad, src: I, idx: p.idx }); });
        out.kind = host.type === 'maxpool' ? 'max' : 'mean'; out.fanin = w.length; note = (out.kind === 'max' ? 'The largest of ' : 'The mean of ') + w.length + ' values';
        thumb = { I: I, c: idx[0], y0: w[0].idx[1], x0: w[0].idx[2], k: a.n[0] || 2 };
      } else if (host.type === 'add') {
        terms.push({ name: 'x', x: Vs.V(I, idx), w: 1, src: I, idx: idx }); terms.push({ name: 'skip', x: Vs.V(Vs.src(host, 1), idx), w: 1, src: Vs.src(host, 1), idx: idx }); out.fanin = 2; note = 'The two paths, added';
      } else if (ACT[host.type] || host.type === 'dropout' || host.type === 'upsample' || host.type === 'flatten' || host.type === 'concat') {
        out.kind = 'pass'; out.fanin = 1; out.passX = I ? passFrom(M, Vs, host, idx) : null;
      } else {
        out.kind = 'formula'; out.formula = (OPS[host.type] || ['', ''])[1];
      }
      out.note = note; out.thumb = thumb;
      return out;
    }
    function passFrom(M, Vs, n, idx) {
      var I = Vs.src(n), s = n.out;
      if (n.type === 'upsample') { var f = n.a.n[0] || 2; idx = [idx[0], Math.floor(idx[1] / f), Math.floor(idx[2] / f)]; }
      else if (n.type === 'flatten' && I.out.t === 'img') { var hw = I.out.d[1] * I.out.d[2], r = idx[0] % hw; idx = [Math.floor(idx[0] / hw), Math.floor(r / I.out.d[2]), r % I.out.d[2]]; }
      else if (n.type === 'concat') { var A = I.out; if (idx[0] >= A.d[0]) { I = Vs.src(n, 1); idx = [idx[0] - A.d[0]].concat(idx.slice(1)); } }
      return { src: I, idx: idx, x: Vs.V(I, idx) };
    }

    function drawNeuron(M, G, Vs, nid, idx, o) {
      var th = theme(o.dark), C = Canvas(), chain = neuronChain(G, M, nid), host = chain[0], F = fanInTerms(M, Vs, host, idx);
      var x = 0, SX = 330, ROW = 44;
      // Inputs on the left, lines into a Σ
      var cy = 0, z;
      if (F.kind === 'sum' || F.kind === 'max' || F.kind === 'mean') {
        var rows = F.terms.length + (F.fanin > F.terms.length ? 1 : 0), y0 = -((rows - 1) * ROW) / 2, xs = [];
        F.terms.forEach(function (t) { xs.push(t.x); });
        var scx = scaleOf(xs.map(Math.abs), false) || 1, shown = 0, best = -Infinity;
        F.terms.forEach(function (t) { if (t.x > best) best = t.x; });
        F.terms.forEach(function (t, k) {
          var y = y0 + k * ROW, wcol = t.w == null ? th.edge : t.w < 0 ? mix(th.base, th.neg, 1) : mix(th.base, th.pos, 1), ww = t.w == null ? 1.2 : 0.6 + Math.min(4, Math.abs(t.w) * 5);
          if (F.kind === 'max' && t.x === best) { wcol = th.accent; ww = 2.6; }
          C.add('<path d="M' + (x + 14) + ' ' + n1(y) + 'L' + (SX - 24) + ' ' + n1(cy) + '" stroke="' + wcol + '" stroke-width="' + n1(ww) + '" stroke-opacity="' + (F.kind === 'max' && t.x !== best ? 0.35 : 0.85) + '"/>');
          var click = t.src && t.src.type !== 'input' && !t.pad ? ' data-nid="' + t.src.id + '" data-idx="' + t.idx.join(',') + '"' : '';
          C.add('<g class="nn-node dz"' + click + '><title>' + esc(t.pad ? 'Padding: 0' : t.name + ' = ' + f2(t.x) + (click ? ' · click to follow it back to ' + t.src.label : '')) + '</title><circle cx="' + x + '" cy="' + n1(y) + '" r="12" fill="' + heat(t.x, scx, true, th) + '" stroke="' + th.edge + '"/></g>');
          C.add(txt(x - 18, y - 3, t.pad ? 'padding' : t.name, { anchor: 'end', size: 14.5, font: MONO, fill: th.muted }) + txt(x - 18, y + 12, f2(t.x), { anchor: 'end', size: 12.5, font: MONO, weight: 600, fill: th.ink }));
          if (t.w != null && F.kind === 'sum') { var mx = x + 14 + (SX - 38 - x) * 0.42, my = y + (cy - y) * 0.42; C.add(txt(mx, my - 5, 'w ' + f2(t.w), { anchor: 'middle', size: 11.5, font: MONO, fill: wcol })); }
          shown += t.w != null ? t.w * t.x : 0;
          C.grow(x - 150, y - 16, x + 14, y + 16);
        });
        if (F.fanin > F.terms.length) {
          var yr = y0 + F.terms.length * ROW;
          C.add(txt(x - 18, yr + 4, '+ ' + (F.fanin - F.terms.length).toLocaleString('en-US') + ' more', { anchor: 'end', size: 12.5, fill: th.faint }) + '<path d="M' + (x + 14) + ' ' + n1(yr) + 'L' + (SX - 24) + ' ' + n1(cy) + '" stroke="' + th.faint + '" stroke-dasharray="3 3"/>');
        }
        z = Vs.V(host, idx);
        // Σ (or max)
        C.add('<circle cx="' + SX + '" cy="' + cy + '" r="22" fill="' + th.panel + '" stroke="' + th.edge + '" stroke-width="1.4"/>' + txt(SX, cy + (F.kind === 'sum' ? 7 : 4), F.kind === 'sum' ? 'Σ' : F.kind, { anchor: 'middle', size: F.kind === 'sum' ? 20 : 12, weight: 700, fill: th.ink }));
        var under = F.kind === 'sum' ? (F.fanin > F.terms.length ? 'shown ' + f2(shown) + ' + the rest ' + f2(z - F.b - shown) : '') : '';
        C.add(txt(SX, cy + 42, F.kind === 'sum' ? (F.b ? '+ b ' + f2(F.b) : 'no bias') : F.note, { anchor: 'middle', size: 14.5, font: MONO, fill: th.muted }));
        if (under) C.add(txt(SX, cy + 56, under, { anchor: 'middle', size: 11.5, font: MONO, fill: th.faint }));
        if (F.note && F.kind === 'sum') C.add(txt(x - 60, y0 - 30, F.note, { size: 13, fill: th.muted }));
        C.grow(SX - 30, cy - 30, SX + 60, cy + 60);
        if (F.thumb) thumbnail(C, Vs, F.thumb, th, x - 140, y0 - 30 - 12 - 90);
        x = SX + 22;
      } else if (F.kind === 'pass') {
        var p = F.passX;
        var click2 = p && p.src.type !== 'input' ? ' data-nid="' + p.src.id + '" data-idx="' + p.idx.join(',') + '"' : '';
        C.add('<g class="nn-node dz"' + click2 + '><title>' + esc((p ? p.src.label + ' ' + idxText(p.idx) : 'x') + (click2 ? ' · click to follow it back' : '')) + '</title><circle cx="0" cy="0" r="14" fill="' + heat(p ? p.x : 0, Math.max(1, Math.abs(p ? p.x : 1)), true, th) + '" stroke="' + th.edge + '"/></g>');
        C.add(txt(0, -22, p ? 'from ' + p.src.label.split(',')[0] + ' ' + idxText(p.idx) : 'x', { anchor: 'middle', size: 14.5, font: MONO, fill: th.muted }) + txt(0, 30, f2(p ? p.x : 0), { anchor: 'middle', size: 13, weight: 600, font: MONO, fill: th.ink }));
        C.grow(-80, -30, 80, 36);
        z = p ? p.x : 0; x = 14;
        // An activation layer on its own: plot it directly
        if (ACT[host.type]) chain = [{ type: host.type, _self: true, label: host.label, id: host.id }].concat(chain.slice(1));
        else chain = chain.slice(1);
      } else {
        var fw = Math.max(260, F.formula.length * 5.6);
        C.add('<rect x="0" y="-34" width="' + n1(fw) + '" height="68" rx="8" fill="' + th.panel + '" stroke="' + th.line + '"/>' + txt(14, -12, host.label, { size: 13.5, weight: 700, fill: th.ink }) + txt(14, 8, F.formula, { size: 12.5, font: MONO, fill: th.muted }) + txt(14, 24, 'Too many inputs to draw one by one', { size: 14.5, fill: th.faint }));
        C.grow(0, -34, fw, 34);
        z = Vs.V(host, idx); x = fw;
      }
      // Then each step folded onto the layer: norms and activations
      var cur = z, steps = F.kind === 'pass' ? chain : chain.slice(1);
      steps.forEach(function (n) {
        var nx = x + 96;
        if (ACT[n.type]) {
          var W = 190, H = 140, out = ACT[n.type].f(cur), rx = Math.max(4, Math.ceil(Math.abs(cur) * 1.25));
          var ylo = Math.min(-0.5, ACT[n.type].f(-rx)), yhi = Math.max(1, ACT[n.type].f(rx));
          var px = function (v) { return nx + (v + rx) / (2 * rx) * W; }, py = function (v) { return cy + H / 2 - (v - ylo) / (yhi - ylo) * H; };
          var path = '';
          for (var i = 0; i <= 80; i++) { var v = -rx + 2 * rx * i / 80; path += (i ? 'L' : 'M') + n1(px(v)) + ' ' + n1(py(ACT[n.type].f(v))); }
          C.add('<line x1="' + x + '" y1="' + cy + '" x2="' + (nx - 6) + '" y2="' + cy + '" stroke="' + th.edge + '" stroke-width="1.3" marker-end="url(#dz-arrow)"/>' + txt((x + nx) / 2, cy - 8, 'z = ' + f2(cur), { anchor: 'middle', size: 14.5, font: MONO, fill: th.muted }));
          C.add('<rect x="' + nx + '" y="' + (cy - H / 2 - 26) + '" width="' + W + '" height="' + (H + 50) + '" rx="8" fill="' + th.panel + '" stroke="' + th.line + '"/>');
          C.add('<line x1="' + nx + '" x2="' + (nx + W) + '" y1="' + n1(py(0)) + '" y2="' + n1(py(0)) + '" stroke="' + th.faint + '" stroke-width="0.7"/><line x1="' + n1(px(0)) + '" x2="' + n1(px(0)) + '" y1="' + (cy - H / 2) + '" y2="' + (cy + H / 2) + '" stroke="' + th.faint + '" stroke-width="0.7"/>');
          C.add('<path d="' + path + '" fill="none" stroke="' + th.accent + '" stroke-width="2"/>');
          C.add('<line x1="' + n1(px(cur)) + '" x2="' + n1(px(cur)) + '" y1="' + n1(py(0)) + '" y2="' + n1(py(out)) + '" stroke="' + th.grad + '" stroke-dasharray="3 2"/><line x1="' + n1(px(cur)) + '" x2="' + n1(px(0)) + '" y1="' + n1(py(out)) + '" y2="' + n1(py(out)) + '" stroke="' + th.grad + '" stroke-dasharray="3 2"/><circle cx="' + n1(px(cur)) + '" cy="' + n1(py(out)) + '" r="4.5" fill="' + th.grad + '"/>');
          C.add(txt(nx + 10, cy - H / 2 - 10, (NN.LAYERS[n.type] ? NN.LAYERS[n.type].label({ n: [], flags: {} }) : n.type) + '(z) = ' + ACT[n.type].tex, { size: 12.5, weight: 600, fill: th.ink }));
          C.add(txt(nx + W - 10, cy + H / 2 + 16, 'f(' + f2(cur) + ') = ' + f2(out), { anchor: 'end', size: 14.5, font: MONO, weight: 600, fill: th.grad }));
          C.grow(nx, cy - H / 2 - 26, nx + W, cy + H / 2 + 24);
          cur = out; x = nx + W;
        } else if (n.type === 'softmax') {
          cur = softmaxBars(C, M, Vs, n, idx, nx, cy, th, x, cur); x = nx + 220;
        } else {
          var bw = 170, nv = Vs.V(n, idx), lbl = n.label;
          var extra = n.type === 'bn' || n.type === 'ln' || n.type === 'gn' ? 'γ ' + f2(Vs.param(n, 'gamma', [idx[0]])) + ' · β ' + f2(Vs.param(n, 'beta', [idx[0]])) : n.type === 'dropout' ? 'identity when presenting' : '';
          C.add('<line x1="' + x + '" y1="' + cy + '" x2="' + (nx - 6) + '" y2="' + cy + '" stroke="' + th.edge + '" stroke-width="1.3" marker-end="url(#dz-arrow)"/>' + txt((x + nx) / 2, cy - 8, f2(cur), { anchor: 'middle', size: 14.5, font: MONO, fill: th.muted }));
          C.add('<rect x="' + nx + '" y="' + (cy - 26) + '" width="' + bw + '" height="52" rx="8" fill="' + th.panel + '" stroke="' + th.line + '"/>' + txt(nx + bw / 2, cy - 6, lbl, { anchor: 'middle', size: 13.5, weight: 600, fill: th.ink }) + txt(nx + bw / 2, cy + 12, extra, { anchor: 'middle', size: 11.5, font: MONO, fill: th.muted }));
          C.grow(nx, cy - 26, nx + bw, cy + 26);
          cur = nv; x = nx + bw;
        }
      });
      // The unit's output
      var last = chain.length ? chain[chain.length - 1] : host, outV = Vs.V(M.nodes[last.id], idx), ox = x + 70;
      C.add('<line x1="' + x + '" y1="' + cy + '" x2="' + (ox - 22) + '" y2="' + cy + '" stroke="' + th.edge + '" stroke-width="1.3" marker-end="url(#dz-arrow)"/>');
      C.add('<circle cx="' + ox + '" cy="' + cy + '" r="18" fill="' + heat(outV, Math.max(1e-6, Math.abs(outV)), !Vs.nonneg(M.nodes[last.id]), th) + '" stroke="' + th.accent + '" stroke-width="2.2"/>' + txt(ox, cy + 36, f2(outV), { anchor: 'middle', size: 14.5, weight: 700, font: MONO, fill: th.ink }) + txt(ox, cy - 28, 'unit ' + idxText(idx), { anchor: 'middle', size: 14.5, font: MONO, fill: th.muted }));
      C.grow(ox - 40, cy - 40, ox + 40, cy + 44);
      return { svg: C.svg(th, 24), F: F, chain: neuronChain(G, M, nid), out: outV, z: z };
    }
    function softmaxBars(C, M, Vs, n, idx, nx, cy, th, x, cur) {
      var s = n.out, N = s.d[s.d.length - 1], row = idx.slice(0, -1), me = idx[idx.length - 1], pick = [];
      var all = []; for (var q = 0; q < Math.min(N, 2000); q++) all.push({ q: q, p: Vs.V(n, row.concat([q])) });
      all.sort(function (a, b) { return b.p - a.p; });
      var cap = N <= 12 ? N : 8; pick = all.slice(0, cap); if (!pick.some(function (e) { return e.q === me; })) pick[cap - 1] = { q: me, p: Vs.V(n, idx) };
      pick.sort(function (a, b) { return a.q - b.q; });
      var W = 200, H = 140, bw = W / pick.length, mx = Math.max.apply(null, pick.map(function (e) { return e.p; }));
      C.add('<line x1="' + x + '" y1="' + cy + '" x2="' + (nx - 6) + '" y2="' + cy + '" stroke="' + th.edge + '" stroke-width="1.3" marker-end="url(#dz-arrow)"/>' + txt((x + nx) / 2, cy - 8, 'z = ' + f2(cur), { anchor: 'middle', size: 14.5, font: MONO, fill: th.muted }));
      C.add('<rect x="' + nx + '" y="' + (cy - H / 2 - 26) + '" width="' + (W + 20) + '" height="' + (H + 54) + '" rx="8" fill="' + th.panel + '" stroke="' + th.line + '"/>' + txt(nx + 10, cy - H / 2 - 10, 'softmax: e^z / Σ e^z over ' + N.toLocaleString('en-US'), { size: 12.5, weight: 600, fill: th.ink }));
      pick.forEach(function (e, k) {
        var h = (e.p / mx) * (H - 20), bx = nx + 10 + k * bw;
        C.add('<rect x="' + n1(bx + 2) + '" y="' + n1(cy + H / 2 - h) + '" width="' + n1(bw - 4) + '" height="' + n1(h) + '" fill="' + (e.q === me ? th.grad : th.accent) + '" fill-opacity="' + (e.q === me ? 1 : 0.5) + '"/>' + txt(bx + bw / 2, cy + H / 2 + 12, String(e.q), { anchor: 'middle', size: 13.5, font: MONO, fill: e.q === me ? th.grad : th.faint }));
      });
      C.grow(nx, cy - H / 2 - 26, nx + W + 20, cy + H / 2 + 28);
      return Vs.V(n, idx);
    }
    function thumbnail(C, Vs, t, th, x, y) {
      var s = t.I.out, side = 90, rs = sample(s.d[1], 18), cs = sample(s.d[2], 18), cell = side / Math.max(rs.length, cs.length), vals = [];
      rs.forEach(function (r) { cs.forEach(function (q) { vals.push(Vs.V(t.I, [t.c, r, q])); }); });
      var sc = scaleOf(vals, !Vs.nonneg(t.I)), k = 0, g = '';
      rs.forEach(function (r, ri) { cs.forEach(function (q, cj) { g += '<rect x="' + n1(x + cj * cell) + '" y="' + n1(y + ri * cell) + '" width="' + n1(cell + 0.2) + '" height="' + n1(cell + 0.2) + '" fill="' + heat(vals[k++], sc, !Vs.nonneg(t.I), th) + '"/>'; }); });
      var fx = side / s.d[2], fy = side / s.d[1];
      g += '<rect x="' + n1(x + Math.max(0, t.x0) * fx) + '" y="' + n1(y + Math.max(0, t.y0) * fy) + '" width="' + n1(Math.max(3, t.k * fx)) + '" height="' + n1(Math.max(3, t.k * fy)) + '" fill="none" stroke="' + th.grad + '" stroke-width="2"/>';
      C.add(g + txt(x, y - 6, 'Where it looks: channel ' + t.c + ' of ' + t.I.label.split(',')[0], { size: 14.5, fill: th.muted }));
      C.grow(x, y - 16, x + side, y + side);
    }

    return { Values: Values, layerTensors: layerTensors, drawLayer: drawLayer, drawTensor: drawTensor, drawSlice: drawSlice, drawNeuron: drawNeuron, neuronChain: neuronChain, fanInTerms: fanInTerms, ACT: ACT, OPS: OPS, f2: f2, idxText: idxText, shapeText: shapeText };
  })();

  // ===================== The element: its settings, its steps, places in
  // the hierarchy as paths of names, drawing, cards, and the live viewer the
  // editor and decks share
  var VIEWS = ['blocks', 'tensors', 'neurons', 'table'];
  var FLOWS = ['down', 'up', 'right'];
  var LIMIT = { spec: 20000, title: 80, path: 400, steps: 60, open: 100, states: 600 };
  var FIELDS = ['spec', 'title', 'view', 'flow', 'fold', 'shapes', 'open', 'zoom', 'explore', 'theme', 'steps', 'stepStart'];

  function str(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
  function cleanStep(s) {
    if (!s || typeof s !== 'object') return null;
    if (s.build) return { build: true };
    if (s.pass === 'forward' || s.pass === 'backward') return { pass: s.pass };
    if (typeof s.open === 'string' && s.open.trim()) return { open: s.open.slice(0, LIMIT.title) };
    if (typeof s.close === 'string' && s.close.trim()) return { close: s.close.slice(0, LIMIT.title) };
    if (typeof s.zoom === 'string') return { zoom: s.zoom.slice(0, LIMIT.path) };
    return null;
  }
  // The element's settings, checked, as the editor and the server keep them
  function clean(el) {
    el = el || {};
    var m = {}, n = 0;
    m.spec = str(el.spec, LIMIT.spec);
    m.title = str(el.title, LIMIT.title);
    m.view = VIEWS.indexOf(el.view) >= 0 ? el.view : 'blocks';
    m.flow = FLOWS.indexOf(el.flow) >= 0 ? el.flow : 'down';
    m.fold = el.fold !== false;
    m.shapes = el.shapes !== false;
    m.open = {};
    if (el.open && typeof el.open === 'object' && !Array.isArray(el.open)) {
      Object.keys(el.open).forEach(function (k) { if (n < LIMIT.open && typeof el.open[k] === 'boolean' && k.length <= LIMIT.title) { m.open[k] = el.open[k]; n++; } });
    }
    m.zoom = str(el.zoom, LIMIT.path);
    m.explore = el.explore === 'none' ? 'none' : 'all';
    m.theme = el.theme === 'light' ? 'light' : 'dark';
    m.steps = (Array.isArray(el.steps) ? el.steps : []).slice(0, LIMIT.steps).map(cleanStep).filter(Boolean);
    var s = Math.round(Number(el.stepStart));
    m.stepStart = s >= 1 && s <= 1000 ? s : 1;
    return m;
  }
  function fromTemplate(key, dark) {
    var t = TEMPLATES.filter(function (x) { return x.key === key; })[0] || TEMPLATES[0];
    return clean({ spec: t.text, title: t.name, view: t.view, flow: t.dir, theme: dark === false ? 'light' : 'dark' });
  }

  // ---------- The model and what's drawn, worked out once per spec and state
  var cache = {}, cacheOrder = [];
  function context(m, open) {
    var key = [m.spec, m.view, m.fold ? 1 : 0, JSON.stringify(open || {})].join('|');
    var hit = cache[key];
    if (hit) return hit;
    var M = NN.parse(m.spec), closed = {};
    M.groups.forEach(function (g) { var o = open && open[g.name]; closed[g.id] = o == null ? !!g.collapsed : !o; });
    var G = NN.graph(M, { fold: m.view === 'tensors' ? true : m.fold, closed: closed });
    hit = { M: M, G: G, closed: closed, Vs: null };
    hit.values = function () { return hit.Vs || (hit.Vs = DRILL.Values(M)); };
    cache[key] = hit; cacheOrder.push(key);
    if (cacheOrder.length > 30) delete cache[cacheOrder.shift()];
    return hit;
  }
  // Zoomed in, every block is open, so any layer can be reached
  function contextAll(m) {
    var M = context(m, m.open).M, open = {};
    M.groups.forEach(function (g) { open[g.name] = true; });
    return context(m, open);
  }
  function stepCount(m, ctx) {
    if (m.view === 'table' || ctx.M.errors.length) return 0;
    if (m.view === 'neurons') { var L = NN.neuronLayers(ctx.M, ctx.G); return L ? L.length : 0; }
    return ctx.G.nodes.length;
  }

  // ---------- Steps. Each of the element's steps becomes slide steps: a build
  // or a pass one per layer, opening or closing a block or zooming one.
  // A state: { mode: 'none' | 'build' | 'forward' | 'backward', k, open, zoom }
  var expandCache = {};
  function expand(m) {
    var key = JSON.stringify([m.spec, m.view, m.fold, m.open, m.zoom, m.steps]);
    if (expandCache[key]) return expandCache[key];
    var open = m.open, states = [], first = m.steps[0];
    states.push(first && first.build ? { mode: 'build', k: 0, open: open, zoom: '' } : { mode: 'none', k: 0, open: open, zoom: m.zoom });
    m.steps.forEach(function (s, i) {
      if (states.length > LIMIT.states) return;
      if (s.build || s.pass) {
        var n = stepCount(m, context(m, open));
        for (var k = 1; k <= n && states.length <= LIMIT.states; k++) states.push({ mode: s.build ? 'build' : s.pass, k: k, open: open, zoom: '', entry: i });
      } else if (s.open != null || s.close != null) {
        open = JSON.parse(JSON.stringify(open)); open[s.open != null ? s.open : s.close] = s.open != null;
        states.push({ mode: 'none', k: 0, open: open, zoom: '', entry: i });
      } else states.push({ mode: 'none', k: 0, open: open, zoom: s.zoom, entry: i });
    });
    if (Object.keys(expandCache).length > 30) expandCache = {};
    expandCache[key] = states;
    return states;
  }
  function stateAt(m, step) {
    var st = expand(m);
    return st[Math.max(0, Math.min(st.length - 1, step | 0))];
  }

  // ---------- Places as paths of names: 'Conv 5×5, 6 › Output › channel 3 › (3, 14, 9)'
  var SEP = ' › ';
  function nodeNames(M) {
    var seen = {}, out = [];
    M.nodes.forEach(function (n) { var L = n.label || n.type; seen[L] = (seen[L] || 0) + 1; out[n.id] = seen[L] > 1 ? L + ' #' + seen[L] : L; });
    return out;
  }
  function findNode(M, name) {
    var names = nodeNames(M), i;
    for (i = 0; i < M.nodes.length; i++) if (names[i] === name) return M.nodes[i];
    if (name.charAt(0) === '@') for (i = 0; i < M.nodes.length; i++) if (M.nodes[i].a.name === name.slice(1)) return M.nodes[i];
    for (i = 0; i < M.nodes.length; i++) if (M.nodes[i].label === name) return M.nodes[i];
    return null;
  }
  function tensorsOf(ctx, key) {
    var d = ctx.G.byKey[key];
    if (!d || d.kind !== 'layer') return [];
    ctx.lt = ctx.lt || {};
    return ctx.lt[key] || (ctx.lt[key] = DRILL.layerTensors(ctx.M, ctx.G, ctx.values(), d).tensors);
  }
  function tensorNames(list) {
    var seen = {}, out = {};
    list.forEach(function (T) { seen[T.name] = (seen[T.name] || 0) + 1; out[T.tid] = seen[T.name] > 1 ? T.name + ' #' + seen[T.name] : T.name; });
    return out;
  }
  function lastOf(d) { return d.chips.length ? d.chips[d.chips.length - 1] : d.node; }
  // The unit a level's unit is of when the path doesn't say
  function defaultUnit(ctx, frames, i) {
    var p = frames[i - 1];
    if (!p) return null;
    if (p.lv === 'layer') return lastOf(ctx.G.byKey[p.key]).id;
    if (p.lv === 'tensor' || p.lv === 'slice') {
      var T = tensorsOf(ctx, p.key).filter(function (t) { return t.tid === p.tid; })[0];
      return T && T.unit != null ? T.unit : null;
    }
    return null;
  }
  function pathOf(ctx, frames) {
    var names = nodeNames(ctx.M), parts = [];
    frames.forEach(function (f, i) {
      if (f.lv === 'layer') parts.push(names[ctx.G.byKey[f.key].node.id]);
      else if (f.lv === 'tensor') parts.push(tensorNames(tensorsOf(ctx, f.key))[f.tid] || f.tid);
      else if (f.lv === 'slice') parts.push('channel ' + f.c);
      else parts.push(DRILL.idxText(f.idx) + (f.nid === defaultUnit(ctx, frames, i) ? '' : ' of ' + names[f.nid]));
    });
    return parts.join(SEP);
  }
  // A path's frames, as far as it resolves: { frames, ok }
  function resolve(ctx, path) {
    var segs = String(path || '').split('›').map(function (s) { return s.trim(); }).filter(Boolean), frames = [];
    if (!segs.length || ctx.M.errors.length) return { frames: [], ok: !segs.length };
    var n = findNode(ctx.M, segs[0]), d = n && ctx.G.map[n.id];
    if (!d || d.kind !== 'layer') return { frames: [], ok: false };
    frames.push({ lv: 'layer', key: d.key });
    for (var i = 1; i < segs.length; i++) {
      var s = segs[i], m, prev = frames[frames.length - 1];
      if ((m = /^channel\s+(\d+)$/i.exec(s))) {
        if (prev.lv !== 'tensor') break;
        var T0 = tensorsOf(ctx, prev.key).filter(function (t) { return t.tid === prev.tid; })[0];
        if (!T0 || T0.s.t !== 'img' || +m[1] >= T0.s.d[0]) break;
        frames.push({ lv: 'slice', key: prev.key, tid: prev.tid, c: +m[1] });
      } else if ((m = /^\(?\s*(-?\d+(?:\s*,\s*-?\d+)*)\s*\)?(?:\s+of\s+(.+))?$/.exec(s))) {
        var idx = m[1].split(',').map(function (v) { return +v; }), nid;
        if (m[2]) { var un = findNode(ctx.M, m[2]); nid = un ? un.id : null; }
        else nid = defaultUnit(ctx, frames.concat([{ lv: 'neuron' }]), frames.length);
        var node = nid != null && ctx.M.nodes[nid];
        if (!node || !node.out || !inShape(node.out, idx)) break;
        frames.push({ lv: 'neuron', key: frames[0].key, nid: nid, idx: idx });
      } else {
        if (prev.lv !== 'layer') break;
        var list = tensorsOf(ctx, prev.key), tn = tensorNames(list), hit = null;
        list.forEach(function (T) { if (!hit && (tn[T.tid] === s || T.name === s)) hit = T; });
        if (!hit) break;
        frames.push({ lv: 'tensor', key: prev.key, tid: hit.tid });
      }
    }
    return { frames: frames, ok: frames.length === segs.length };
  }
  function inShape(s, idx) {
    if (idx.length !== s.d.length) return false;
    for (var i = 0; i < idx.length; i++) if (idx[i] < 0 || idx[i] >= s.d[i] || idx[i] !== Math.floor(idx[i])) return false;
    return true;
  }
  function findT(ctx, f) { return tensorsOf(ctx, f.key).filter(function (t) { return t.tid === f.tid; })[0] || null; }
  function frameLabel(ctx, f) {
    if (f.lv === 'layer') return ctx.G.byKey[f.key].label;
    if (f.lv === 'tensor') { var T = findT(ctx, f); return T ? T.name + ' ' + DRILL.shapeText(T.s) : '?'; }
    if (f.lv === 'slice') return 'Channel ' + f.c;
    var n = ctx.M.nodes[f.nid], d = ctx.G.byKey[f.key], mine = d && d.kind === 'layer' && DRILL.neuronChain(ctx.G, ctx.M, f.nid)[0] === d.node, dn = ctx.G.map[f.nid];
    return 'Unit ' + DRILL.idxText(f.idx) + (mine ? '' : ' of ' + (dn && dn.kind === 'layer' ? dn.label : n.label));
  }
  function trailOf(m, ctx, frames) {
    var g = ctx.G.byKey[frames[0].key].groups, out = [{ label: m.title || 'Network', depth: 0 }];
    if (g && g.length) out.push({ label: g.map(function (id) { return ctx.M.groups[id].name; }).join(SEP), group: true });
    frames.forEach(function (f, i) { out.push({ label: frameLabel(ctx, f), depth: i + 1 }); });
    return out;
  }

  // ---------- Drawing
  // Marker ids made the drawing's own, so drawings on one page don't share
  // arrowheads of the wrong color (the same drawing twice may)
  function own(svg) {
    var h = 2166136261;
    for (var i = 0; i < svg.length; i += 7) { h ^= svg.charCodeAt(i); h = Math.imul(h, 16777619); }
    return svg.replace(/(nn|dz)-arrow/g, '$1-arrow-' + (h >>> 0).toString(36));
  }
  function msgSvg(text, dark) {
    var ink = dark ? '#aab3c4' : '#4c5566';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 120" preserveAspectRatio="xMidYMid meet"><text x="240" y="64" text-anchor="middle" font-family="' + SANS_UI + '" font-size="14" fill="' + ink + '">' + escX(text) + '</text></svg>';
  }
  var SANS_UI = "'Helvetica Neue', Arial, sans-serif";
  function escX(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // The network at a state: { svg, w, h }, or a message
  // The element box's width over its height, which the drawing is laid out to fill
  function aspectOf(model, opts) {
    var a = (opts && opts.aspect) || (model && model.aspect) || (model && model.width > 0 && model.height > 0 ? model.width / model.height : 0);
    return a > 0.2 && a < 12 ? Math.round(a * 100) / 100 : 0;
  }
  function netDrawing(m, ctx, state, aspect) {
    var dark = m.theme !== 'light', M = ctx.M, G = ctx.G;
    if (!M.nodes.length) return { svg: msgSvg('Write a layer a line, starting with an input: input 1x28x28', dark), w: 480, h: 120, empty: true };
    var o = { dir: m.flow, shapes: m.shapes, dark: dark, closed: ctx.closed, aspect: aspect || 0, state: state && state.mode !== 'none' ? { mode: state.mode, k: state.k } : {} }, out;
    if (m.view === 'blocks') out = NN.drawBlocks(M, G, o);
    else if (m.view === 'tensors') out = NN.drawTensors(M, G, o);
    else if (m.view === 'neurons') out = NN.drawNeurons(M, G, o);
    else out = NN.drawTable(M, G, o);
    if (!out) return { svg: msgSvg('The neuron view draws fully connected networks: try Blocks or Tensors', dark), w: 480, h: 120, empty: true };
    return out;
  }
  function levelSvg(m, ctx, frames) {
    var f = frames[frames.length - 1], o = { dark: m.theme !== 'light' }, Vs = ctx.values();
    if (f.lv === 'layer') return DRILL.drawLayer(ctx.M, ctx.G, Vs, ctx.G.byKey[f.key], o).svg;
    if (f.lv === 'tensor') return DRILL.drawTensor(ctx.M, findT(ctx, f), o);
    if (f.lv === 'slice') return DRILL.drawSlice(ctx.M, findT(ctx, f), f.c, o);
    return DRILL.drawNeuron(ctx.M, ctx.G, Vs, f.nid, f.idx, o).svg;
  }
  function viewBoxOf(svg) { var v = /viewBox="([^"]+)"/.exec(svg); return v ? v[1].split(/\s+/).map(Number) : [0, 0, 400, 300]; }
  // A still drawing: the network at a step, or the level it's zoomed to with
  // its trail written above it (for the canvas, thumbnails, PDF pages and PowerPoint)
  function still(model, opts) {
    opts = opts || {};
    var m = clean(model), aspect = aspectOf(model, opts), state = opts.step == null ? { mode: 'none', k: 0, open: m.open, zoom: m.zoom } : stateAt(m, opts.step);
    var ctx = context(m, state.open), dark = m.theme !== 'light';
    var frames = state.zoom ? resolve(contextAll(m), state.zoom).frames : [];
    var svg;
    if (frames.length) {
      var all = contextAll(m), inner = levelSvg(m, all, frames), vb = viewBoxOf(inner), W = vb[2], H = vb[3];
      var fs = Math.max(11, W / 60), band = fs * 2.2;
      var trail = trailOf(m, all, frames).map(function (t) { return t.label; }).join(SEP) + '  ·  illustrative values';
      svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W.toFixed(1) + ' ' + (H + band).toFixed(1) + '" preserveAspectRatio="xMidYMid meet">' +
        '<text x="0" y="' + (fs * 1.2).toFixed(1) + '" font-family="' + SANS_UI + '" font-size="' + fs.toFixed(1) + '" fill="' + (dark ? '#9aa4b6' : '#5b6576') + '">' + escX(trail) + '</text>' +
        inner.replace('<svg ', '<svg x="0" y="' + band.toFixed(1) + '" width="' + W.toFixed(1) + '" height="' + H.toFixed(1) + '" ') + '</svg>';
    } else svg = netDrawing(m, ctx, state, aspect).svg;
    svg = own(svg).replace('<svg ', '<svg style="width:100%;height:100%;display:block;overflow:visible" ');
    if (opts.standalone) { var v = viewBoxOf(svg); svg = svg.replace('<svg ', '<svg width="' + Math.round(v[2] * 2) + '" height="' + Math.round(v[3] * 2) + '" '); }
    return svg;
  }
  // The element's natural box, from the drawing at rest (its aspect is what matters)
  function box(model) {
    var v = viewBoxOf(still(model)), w = v[2], h = v[3], k = Math.min(1, 880 / w, 480 / h);
    return { w: Math.max(120, Math.round(w * k)), h: Math.max(60, Math.round(h * k)) };
  }

  // ---------- Cards
  function pct(M, p) { var v = M.total ? 100 * p / M.total : 0; return (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2)) + '%'; }
  function bar(M, p) { var v = M.total ? Math.max(1, 100 * p / M.total) : 0; return '<div class="bar"><i style="width:' + v.toFixed(1) + '%"></i></div><p class="hint">' + pct(M, p) + ' of the parameters</p>'; }
  function swatch(fam, dark) { var c = NN.famColor(fam, dark); return '<i style="background:' + c.fill + ';border-color:' + c.stroke + '"></i>'; }
  // The network's own card, or a layer's or block's
  function cardHtml(m, ctx, d, interactive) {
    var M = ctx.M, dark = m.theme !== 'light', html = '';
    if (!d) {
      var biggest = null;
      M.nodes.forEach(function (n) { var p = n.params * M.mult(n); if (!biggest || p > biggest.p) biggest = { n: n, p: p }; });
      var input = M.nodes.filter(function (n) { return n.type === 'input'; });
      return '<div class="fam">The network</div><h3>' + escX(m.title || 'Network') + '</h3>' +
        '<dl><dt>Parameters</dt><dd>' + NN.num(M.total) + '</dd><dt>In</dt><dd>' + escX(input.map(function (n) { return NN.fmt(n.out); }).join(', ') || '—') + '</dd><dt>Out</dt><dd>' + escX(NN.fmt(M.output)) + '</dd>' +
        '<dt>Layers</dt><dd>' + M.nodes.length + '</dd>' + (M.groups.length ? '<dt>Blocks</dt><dd>' + M.groups.length + '</dd>' : '') + '</dl>' +
        (biggest && biggest.p ? '<p>The most parameters: ' + escX(biggest.n.label) + ', ' + pct(M, biggest.p) + ' of them.</p>' : '') +
        (interactive ? '<p class="hint">Point at a layer for its card; click it to zoom in. Click a block to open or close it.</p>' : '');
    }
    if (d.kind === 'group') {
      var g = d.group;
      html += '<div class="fam">' + swatch(d.fam, dark) + 'Block' + (g.repeat > 1 ? ' · repeated ' + g.repeat + '×' : '') + '</div><h3>' + escX(g.name) + '</h3>';
      html += '<dl><dt>In</dt><dd>' + escX(NN.fmt(g.inShape)) + '</dd><dt>Out</dt><dd>' + escX(NN.fmt(g.out)) + '</dd><dt>Layers</dt><dd>' + d.members.length + '</dd>';
      html += '<dt>Parameters</dt><dd>' + (g.repeat > 1 ? NN.num(g.params) + ' × ' + g.repeat + ' = ' : '') + NN.num(g.params * g.repeat) + '</dd></dl>';
      html += bar(M, g.params * g.repeat);
      html += '<p>' + escX(d.members.map(function (n) { return n.label; }).join(', ')) + '.</p>' + (interactive ? '<p class="hint">Click it to open it.</p>' : '');
      return html;
    }
    var n = d.node, def = NN.LAYERS[n.type], mult = M.mult(n), own = n.params * mult;
    html += '<div class="fam">' + swatch(n.fam, dark) + NN.FAM[n.fam].name + '</div><h3>' + escX(n.label) + '</h3><p>' + escX(def.desc) + '</p>';
    if (n.err) html += '<p class="warn">' + escX(n.err) + '</p>';
    html += '<dl>' + (n.inShape ? '<dt>In</dt><dd>' + escX(n.inputs.map(function (i) { return NN.fmt(M.nodes[i].out); }).join(' and ')) + '</dd>' : '') + '<dt>Out</dt><dd>' + escX(NN.fmt(n.out)) + '</dd>';
    html += '<dt>Parameters</dt><dd>' + (mult > 1 ? NN.num(n.params) + ' × ' + mult + ' = ' : '') + NN.num(own) + '</dd></dl>';
    if (own) html += bar(M, own);
    if (n.info) html += '<div class="math">' + escX(n.info) + '</div>';
    if (d.chips.length) html += '<p>Then ' + escX(d.chips.map(function (x) { return x.label + (x.params ? ' (' + NN.num(x.params * mult) + ' parameters)' : ''); }).join(', ')) + '.</p>';
    if (interactive && !M.errors.length) html += '<p class="hint">Click to zoom in.</p>';
    return html;
  }
  var NOTE = '<p class="hint">Values are illustrative: seeded random weights, worked out exactly from the layer below wherever that’s quick, so the levels agree.</p>';
  // The card of the level zoomed to
  function levelCardHtml(m, ctx, frames) {
    var f = frames[frames.length - 1], d = ctx.G.byKey[frames[0].key], dark = m.theme !== 'light', html = '';
    if (f.lv === 'layer') {
      var LT = DRILL.layerTensors(ctx.M, ctx.G, ctx.values(), d);
      return cardHtml(m, ctx, d, false) + LT.ops.map(function (op) { return '<div class="math"><b>' + escX(op.n.label) + '</b><br>' + escX(op.formula) + '</div>'; }).join('') + '<p class="hint">Click a tensor, in, out or learned, to look inside it.</p>';
    }
    if (f.lv === 'tensor' || f.lv === 'slice') {
      var T = findT(ctx, f), count = T.s.d.reduce(function (a, b) { return a * b; }, 1);
      html += '<div class="fam">' + (f.lv === 'slice' ? 'One channel' : T.param ? 'Learned tensor' : 'Tensor') + '</div><h3>' + escX(f.lv === 'slice' ? 'Channel ' + f.c + ' of ' + T.name.toLowerCase() : T.name) + '</h3><p>' + escX(T.role) + '.</p>';
      html += '<dl><dt>Shape</dt><dd>' + escX(f.lv === 'slice' ? T.s.d[1] + '×' + T.s.d[2] : DRILL.shapeText(T.s)) + '</dd><dt>Values</dt><dd>' + NN.num(f.lv === 'slice' ? T.s.d[1] * T.s.d[2] : count) + '</dd><dt>Layer</dt><dd>' + escX(d.label) + '</dd></dl>';
      html += '<p class="hint">' + (T.s.t === 'img' && f.lv === 'tensor' ? 'Click a channel to open it.' : T.unit != null || T.unitOf ? 'Click a unit to see how it’s computed.' : 'Point at a value to read it.') + '</p>' + NOTE;
      return html;
    }
    var Vs = ctx.values(), R = DRILL.drawNeuron(ctx.M, ctx.G, Vs, f.nid, f.idx, { dark: dark }), host = R.chain[0], F = R.F, f2 = DRILL.f2;
    html += '<div class="fam">One unit</div><h3>Unit ' + escX(DRILL.idxText(f.idx)) + '</h3><p>' + escX(R.chain.map(function (n) { return n.label; }).join(', then ')) + '.</p>';
    html += '<dl>' + (F.fanin ? '<dt>Inputs</dt><dd>' + NN.num(F.fanin) + '</dd>' : '') + (F.kind === 'sum' ? '<dt>z</dt><dd>' + f2(R.z) + '</dd>' : '') + '<dt>Output</dt><dd>' + f2(R.out) + '</dd></dl>';
    var lines = [], cur = R.z;
    if (F.kind === 'sum') lines.push('z = Σ w·x' + (F.b ? ' + b' : '') + ' = ' + f2(R.z));
    if (F.kind === 'max' || F.kind === 'mean') lines.push(F.note + ' = ' + f2(R.z));
    R.chain.slice(F.kind === 'pass' && DRILL.ACT[host.type] ? 0 : 1).forEach(function (n) {
      var v = Vs.V(n, f.idx);
      lines.push((DRILL.ACT[n.type] ? n.label + '(' + f2(cur) + ')' : n.label) + ' = ' + f2(v));
      cur = v;
    });
    if (lines.length) html += '<div class="math">' + lines.map(escX).join('<br>') + '</div>';
    html += ((F.terms && F.terms.length) || F.kind === 'pass' ? '<p class="hint">Click an input to follow it back a layer.</p>' : '') + NOTE;
    return html;
  }

  // ---------- The live viewer, in the editor and in decks. opts: { step,
  // card (an element to write the card into; else it floats beside the
  // layer pointed at), keys (Esc zooms out), onChange(info) }
  var CSS = [
    '.pxnn{position:absolute;inset:0;font-family:' + SANS_UI + '}',
    '.pxnn-canvas{position:absolute;inset:0}',
    '.pxnn-zoomed .pxnn-canvas{top:26px}',
    '.pxnn-canvas>svg{width:100%;height:100%;display:block;overflow:visible}',
    '.pxnn-trail{position:absolute;left:0;right:0;top:0;height:22px;display:none;align-items:center;gap:5px;font-size:12px;line-height:1;white-space:nowrap;overflow:hidden}',
    '.pxnn-zoomed .pxnn-trail{display:flex}',
    '.pxnn-trail button{font:inherit;height:22px;padding:0 8px;border-radius:11px;border:1px solid transparent;cursor:pointer;background:rgba(127,140,170,.16);color:inherit}',
    '.pxnn-trail button:hover{border-color:currentColor}',
    '.pxnn-trail .now{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:11px;font-weight:600;background:rgba(127,140,170,.32)}',
    '.pxnn-trail .sep,.pxnn-trail .grp,.pxnn-trail .note{opacity:.6}',
    '.pxnn-trail .note{margin-left:auto;font-size:10.5px}',
    '.pxnn .nn-node[data-key]{cursor:zoom-in}',
    '.pxnn .nn-node[data-group],.pxnn .nn-toggle{cursor:pointer}',
    '.pxnn .nn-node.hot rect,.pxnn .nn-node.hot circle,.pxnn .nn-node.hot path{stroke-width:2.4}',
    '.pxnn .nn-node.dz{cursor:zoom-in}',
    '.pxnn .nn-node.dz:not([data-tid]):not([data-c]):not([data-nid]){cursor:default}',
    '.pxnn .nn-node.dz:hover rect.dz-hit{stroke:currentColor;stroke-width:1.5}',
    '.pxnn .nn-node.dz:hover circle{stroke-width:2.4}',
    '.pxnn-still .nn-node,.pxnn-still .nn-toggle{cursor:default!important}',
    '.pxnn-float{position:absolute;z-index:5;width:250px;padding:10px 12px;border-radius:8px;pointer-events:none;box-shadow:0 6px 24px rgba(0,0,0,.28);font-size:12px;line-height:1.4}',
    '.pxnn-card .fam{display:flex;align-items:center;gap:6px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;opacity:.7}',
    '.pxnn-card .fam i{display:inline-block;width:10px;height:10px;border-radius:3px;border:1px solid}',
    '.pxnn-card h3{margin:4px 0 6px;font-size:14px;font-weight:600}',
    '.pxnn-card p{margin:6px 0}',
    '.pxnn-card dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:6px 0}',
    '.pxnn-card dt{opacity:.65}',
    '.pxnn-card dd{margin:0;font-variant-numeric:tabular-nums}',
    '.pxnn-card .math{margin:6px 0;padding:6px 8px;border-radius:5px;background:rgba(127,140,170,.14);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;white-space:pre-wrap;overflow-wrap:anywhere}',
    '.pxnn-card .hint{opacity:.65;font-size:11px}',
    '.pxnn-card .warn{color:#f5a524}',
    '.pxnn-card .bar{height:5px;border-radius:3px;background:rgba(127,140,170,.25);overflow:hidden;margin-top:6px}',
    '.pxnn-card .bar i{display:block;height:100%;background:currentColor;opacity:.7}',
  ].join('\n');
  function ensureCss(doc) {
    if (doc.getElementById('pxnn-css')) return;
    var s = doc.createElement('style'); s.id = 'pxnn-css'; s.textContent = CSS; doc.head.appendChild(s);
  }

  function attach(root, model, opts) {
    opts = opts || {};
    var doc = root.ownerDocument, m = clean(model), aspect = aspectOf(model, opts), step = opts.step || 0;
    ensureCss(doc);
    var V = { open: null, frames: [], mode: 'none', k: 0, hover: null, touched: false };
    root.innerHTML = '<div class="pxnn"><div class="pxnn-trail"></div><div class="pxnn-canvas"></div></div>';
    var wrap = root.firstChild, trail = wrap.firstChild, canvas = wrap.lastChild, float = null;
    if (!opts.card) { float = doc.createElement('div'); float.className = 'pxnn-card pxnn-float'; float.style.display = 'none'; wrap.appendChild(float); }
    if (m.explore === 'none' && !opts.editor) wrap.classList.add('pxnn-still');

    function ctxNow() { return context(m, V.open); }
    function setState(st) {
      V.open = st.open; V.mode = st.mode; V.k = st.k; V.hover = null; V.touched = false;
      V.frames = st.zoom ? resolve(contextAll(m), st.zoom).frames : [];
    }
    function colors() { var dark = m.theme !== 'light'; return { ink: dark ? '#e9edf4' : '#17202b', bg: dark ? '#262b3a' : '#ffffff', line: dark ? '#3d4558' : '#d5dae3' }; }
    function draw() {
      var c = colors(), z = V.frames.length > 0;
      wrap.classList.toggle('pxnn-zoomed', z);
      wrap.style.color = c.ink;
      if (z) {
        var all = contextAll(m);
        canvas.innerHTML = own(levelSvg(m, all, V.frames));
        var html = '';
        trailOf(m, all, V.frames).forEach(function (t, i, arr) {
          if (i) html += '<span class="sep">›</span>';
          if (t.group) html += '<span class="grp">' + escX(t.label) + '</span>';
          else if (i === arr.length - 1) html += '<span class="now">' + escX(t.label) + '</span>';
          else html += '<button type="button" data-depth="' + t.depth + '">' + escX(t.label) + '</button>';
        });
        trail.innerHTML = html + '<span class="note">Illustrative values</span>';
      } else {
        canvas.innerHTML = own(netDrawing(m, ctxNow(), { mode: V.mode, k: V.k }, aspect).svg);
        trail.innerHTML = '';
      }
      if (float) { float.style.background = c.bg; float.style.border = '1px solid ' + c.line; float.style.color = c.ink; }
      card();
      changed();
    }
    function card() {
      var ctx = ctxNow();
      if (opts.card) {
        opts.card.innerHTML = '<div class="pxnn-card">' + (V.frames.length ? levelCardHtml(m, contextAll(m), V.frames) : cardHtml(m, ctx, V.hover && ctx.G.byKey[V.hover], true)) + '</div>';
        return;
      }
      var d = !V.frames.length && V.hover && ctx.G.byKey[V.hover];
      if (!d) { float.style.display = 'none'; return; }
      float.innerHTML = cardHtml(m, ctx, d, m.explore !== 'none');
      float.style.display = 'block';
      // Beside the layer, on the side with room
      var node = canvas.querySelector('[data-key="' + V.hover + '"]');
      if (!node) return;
      var R = root.getBoundingClientRect(), r = node.getBoundingClientRect(), sx = R.width / (root.offsetWidth || R.width) || 1;
      var left = (r.right - R.left) / sx + 10, top = (r.top - R.top) / sx;
      if (left + 260 > root.offsetWidth && (r.left - R.left) / sx > 260) left = (r.left - R.left) / sx - 260;
      float.style.left = Math.max(0, left) + 'px';
      float.style.top = Math.max(0, Math.min(top, root.offsetHeight - float.offsetHeight)) + 'px';
    }
    function markHot() {
      canvas.querySelectorAll('.nn-node').forEach(function (g) { g.classList.toggle('hot', g.getAttribute('data-key') === V.hover); });
    }
    function changed() {
      if (opts.onChange) opts.onChange({ path: V.frames.length ? pathOf(contextAll(m), V.frames) : '', depth: V.frames.length, open: V.open });
    }
    // The new level grows out of what was clicked; zooming out, it settles back
    function animate(fromRect) {
      var view = doc.defaultView;
      if (!view || (view.matchMedia && view.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      var C = canvas.getBoundingClientRect();
      if (!C.width) return;
      canvas.style.transition = 'none';
      if (fromRect && fromRect.width) {
        canvas.style.transformOrigin = '0 0';
        canvas.style.transform = 'translate(' + (fromRect.left - C.left) + 'px,' + (fromRect.top - C.top) + 'px) scale(' + Math.max(0.02, fromRect.width / C.width) + ',' + Math.max(0.02, fromRect.height / C.height) + ')';
        canvas.style.opacity = '0.15';
      } else {
        canvas.style.transformOrigin = '50% 50%';
        canvas.style.transform = 'scale(1.7)';
        canvas.style.opacity = '0';
      }
      void canvas.offsetWidth;
      canvas.style.transition = 'transform 420ms cubic-bezier(.2,.75,.2,1), opacity 300ms ease-out';
      canvas.style.transform = 'none';
      canvas.style.opacity = '1';
      // Then the transform goes, so the level is drawn at full resolution
      clearTimeout(animate.t);
      animate.t = setTimeout(function () { canvas.style.transition = ''; canvas.style.transform = ''; canvas.style.transformOrigin = ''; canvas.style.opacity = ''; }, 460);
    }
    function zoomTo(frames, fromEl) {
      var r = fromEl ? fromEl.getBoundingClientRect() : null, deeper = frames.length > V.frames.length;
      V.frames = frames; V.hover = null; V.touched = true;
      draw();
      animate(deeper ? r : null);
    }
    function zoomOut(depth) {
      var ctx = contextAll(m), f0 = V.frames[0];
      // Out of a layer reached straight from its input, past its one-tensor level
      if (depth == null) depth = V.frames.length === 2 && V.frames[1].lv === 'tensor' && ctx.G.byKey[f0.key].node.type === 'input' ? 0 : V.frames.length - 1;
      zoomTo(V.frames.slice(0, Math.max(0, depth)), null);
    }
    function live() { return opts.editor || m.explore !== 'none'; }

    function onOver(e) {
      if (V.frames.length) return;
      var g = e.target.closest && e.target.closest('[data-key]'), k = g ? g.getAttribute('data-key') : null;
      if (k !== V.hover) { V.hover = k; markHot(); card(); }
    }
    function onLeave() { if (V.frames.length || !V.hover) return; V.hover = null; markHot(); card(); }
    function onClick(e) {
      if (!e.target.closest || !live()) return;
      var b = e.target.closest('button[data-depth]');
      if (b && trail.contains(b)) { zoomOut(+b.getAttribute('data-depth')); return; }
      if (!canvas.contains(e.target)) return;
      var all = contextAll(m);
      if (V.frames.length) {
        var z = e.target.closest('[data-tid],[data-c],[data-nid]'), f = V.frames[V.frames.length - 1];
        if (!z) return;
        var fr = z.hasAttribute('data-tid') ? { lv: 'tensor', key: f.key, tid: z.getAttribute('data-tid') }
          : z.hasAttribute('data-c') ? { lv: 'slice', key: f.key, tid: f.tid, c: +z.getAttribute('data-c') }
          : { lv: 'neuron', key: f.key, nid: +z.getAttribute('data-nid'), idx: z.getAttribute('data-idx').split(',').map(Number) };
        zoomTo(V.frames.concat([fr]), z);
        return;
      }
      var ctx = ctxNow();
      if (ctx.M.errors.length) return;
      var u = e.target.closest('[data-unit]');
      if (u) {
        var dn = all.G.byKey[u.closest('[data-key]').getAttribute('data-key')];
        if (!dn) return;
        if (dn.node.type === 'input') zoomTo([{ lv: 'layer', key: dn.key }, { lv: 'tensor', key: dn.key, tid: 'n' + dn.node.id }], u);
        else zoomTo([{ lv: 'layer', key: dn.key }, { lv: 'neuron', key: dn.key, nid: lastOf(dn).id, idx: [+u.getAttribute('data-unit')] }], u);
        return;
      }
      var t = e.target.closest('[data-group]');
      if (t) {
        var g = ctx.M.groups[+t.getAttribute('data-group')];
        V.open = JSON.parse(JSON.stringify(V.open || {})); V.open[g.name] = !!ctx.closed[g.id];
        V.hover = null; V.touched = true;
        if (V.mode !== 'none') { V.mode = 'none'; V.k = 0; }
        draw();
        return;
      }
      var n = e.target.closest('[data-key]'), d = n && all.G.byKey[n.getAttribute('data-key')];
      if (!d || d.kind !== 'layer') return;
      zoomTo(d.node.type === 'input' ? [{ lv: 'layer', key: d.key }, { lv: 'tensor', key: d.key, tid: 'n' + d.node.id }] : [{ lv: 'layer', key: d.key }], n);
    }
    function onKey(e) {
      if (e.key !== 'Escape' || !V.frames.length) return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select')) return;
      e.preventDefault(); e.stopPropagation();
      zoomOut(null);
    }
    wrap.addEventListener('mouseover', onOver);
    wrap.addEventListener('mouseleave', onLeave);
    wrap.addEventListener('click', onClick);
    if (opts.keys) doc.addEventListener('keydown', onKey, true);

    setState(stateAt(m, step));
    draw();
    return {
      setStep: function (n, animateIt) {
        var prev = V.frames.length;
        step = n; setState(stateAt(m, n)); draw();
        if (animateIt && V.frames.length !== prev) animate(null);
      },
      setModel: function (next, keepPlace) {
        var path = keepPlace && V.frames.length ? pathOf(contextAll(m), V.frames) : null;
        m = clean(next);
        aspect = aspectOf(next, opts) || aspect;
        setState(stateAt(m, step));
        if (keepPlace) V.frames = path ? resolve(contextAll(m), path).frames : [];
        draw();
      },
      zoom: function (path) { zoomTo(path ? resolve(contextAll(m), path).frames : [], null); },
      zoomOut: function () { if (V.frames.length) zoomOut(null); },
      path: function () { return V.frames.length ? pathOf(contextAll(m), V.frames) : ''; },
      touched: function () { return V.touched; },
      destroy: function () {
        wrap.removeEventListener('mouseover', onOver); wrap.removeEventListener('mouseleave', onLeave); wrap.removeEventListener('click', onClick);
        if (opts.keys) doc.removeEventListener('keydown', onKey, true);
        root.innerHTML = '';
      },
    };
  }

  // A step's words, for the editor's list and the deck's caption-free steps
  function stepText(m, s) {
    if (s.build) return 'Build it, layer by layer';
    if (s.pass) return s.pass === 'forward' ? 'A forward pass' : 'A backward pass';
    if (s.open != null) return 'Open ' + s.open;
    if (s.close != null) return 'Close ' + s.close;
    return s.zoom ? 'Zoom to ' + s.zoom : 'Zoom out to the network';
  }

  return {
    NN: NN, DRILL: DRILL, TEMPLATES: TEMPLATES, FIELDS: FIELDS, VIEWS: VIEWS, FLOWS: FLOWS,
    clean: clean, fromTemplate: fromTemplate, context: context, contextAll: contextAll, expand: expand, stateAt: stateAt, stepCount: stepCount,
    resolve: resolve, pathOf: pathOf, still: still, box: box, cardHtml: cardHtml, levelCardHtml: levelCardHtml, attach: attach, CSS: CSS, stepText: stepText,
  };
}
