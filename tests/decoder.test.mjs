// Automatic check: the in-browser JavaScript decoder gives the same answers as the PyTorch model.
// The demo data contains `probs_ref`, the probabilities that PyTorch computed for every demo trial.
// Run with:  npm run test:unit
import test from 'node:test';
import assert from 'node:assert/strict';
import { forward, decodeInt16 } from '../src/eegnet.js';
import d1 from '../src/data_s1.js';
import d2 from '../src/data_s2.js';

for (const [name, d] of [['subject 1', d1], ['subject 2', d2]]) {
  test(`JavaScript decoder matches PyTorch for ${name}`, () => {
    const { cfg, ...P } = d.model;
    const t = d.trials;
    const [n, C, T] = t.x_model_shape;
    const X = decodeInt16(t.x_model_b64, t.x_model_scale);
    let worst = 0, sameClass = 0;
    for (let i = 0; i < n; i++) {
      const probs = forward(X.subarray(i * C * T, (i + 1) * C * T), cfg, P);
      const ref = t.probs_ref[i];
      for (let k = 0; k < probs.length; k++) worst = Math.max(worst, Math.abs(probs[k] - ref[k]));
      if (probs.indexOf(Math.max(...probs)) === ref.indexOf(Math.max(...ref))) sameClass++;
    }
    assert.equal(sameClass, n, 'every trial must get the same predicted class as PyTorch');
    assert.ok(worst < 1e-3, `largest probability difference was ${worst}`);
  });

  test(`probabilities sum to 1 for ${name}`, () => {
    const { cfg, ...P } = d.model;
    const t = d.trials;
    const [, C, T] = t.x_model_shape;
    const X = decodeInt16(t.x_model_b64, t.x_model_scale);
    const probs = forward(X.subarray(0, C * T), cfg, P);
    assert.ok(Math.abs(probs.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  });
}
