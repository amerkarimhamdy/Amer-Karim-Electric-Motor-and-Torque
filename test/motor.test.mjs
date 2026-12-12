import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import M from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('fifty turns of 100 cm squared in 0.4 T at 2 A peak at 0.4 N m', () => {
  const t = M.torque(50, 0.4, 2, 100, 90);
  assert.ok(near(t.peak, 0.4, 1e-12));
  assert.ok(near(t.torque, 0.4, 1e-12));
});

test('the torque follows the sine of the angle and vanishes when the coil lies along the field', () => {
  const t = M.torque(50, 0.4, 2, 100, 30);
  assert.ok(near(t.torque, 0.2, 1e-12));
  assert.ok(near(M.torque(50, 0.4, 2, 100, 0).torque, 0, 1e-12));
});

test('the average torque over a half turn is two over pi of the peak', () => {
  const t = M.torque(50, 0.4, 2, 100, 90);
  assert.ok(near(t.average / t.peak, 2 / Math.PI, 1e-12));
});

test('doubling the turns or the current doubles the torque', () => {
  const base = M.torque(50, 0.4, 2, 100, 90).peak;
  assert.ok(near(M.torque(100, 0.4, 2, 100, 90).peak / base, 2, 1e-12));
  assert.ok(near(M.torque(50, 0.4, 4, 100, 90).peak / base, 2, 1e-12));
});

test('12 V and 2 A through 2 ohms leaves 8 V of back emf and 16 W of turning', () => {
  const c = M.circuit(12, 2, 2);
  assert.ok(near(c.backEmf, 8, 1e-12));
  assert.ok(near(c.inputPower, 24, 1e-12));
  assert.ok(near(c.copperLoss, 8, 1e-12));
  assert.ok(near(c.mechanicalPower, 16, 1e-12));
  assert.ok(near(c.efficiency, 8 / 12, 1e-12));
});

test('the copper loss and the mechanical power add up to the input', () => {
  const c = M.circuit(24, 1.5, 3);
  assert.ok(near(c.copperLoss + c.mechanicalPower, c.inputPower, 1e-9));
});

test('a stalled motor has no back emf and the current is set by resistance alone', () => {
  const c = M.circuit(12, 2, 6);
  assert.ok(near(c.backEmf, 0, 1e-12));
  assert.ok(near(c.mechanicalPower, 0, 1e-12));
  assert.ok(near(c.efficiency, 0, 1e-12));
});

test('8 V of back emf turns a coil of that geometry at 40 rad/s', () => {
  const s = M.speed(50, 0.4, 100, 8);
  assert.ok(near(s.omegaRad, 40, 1e-12));
  assert.ok(near(s.rpm, 381.97, 0.02));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => M.torque(0, 0.4, 2, 100, 90), /عدد اللفات لازم يكون أكبر من صفر/);
  assert.throws(() => M.torque(50, 0, 2, 100, 90), /كثافة الفيض لازم تكون أكبر من صفر/);
  assert.throws(() => M.torque(50, 0.4, 0, 100, 90), /التيار لازم يكون أكبر من صفر/);
  assert.throws(() => M.torque(50, 0.4, 2, 0, 90), /مساحة الملف لازم تكون أكبر من صفر/);
  assert.throws(() => M.circuit(12, 2, 7), /التيار ده أكبر من اللي المقاومة بتسمح بيه/);
  assert.throws(() => M.circuit(12, -1, 2), /المقاومة مش ممكن تكون سالبة/);
  assert.throws(() => M.speed(50, 0.4, 100, 0), /الجهد العكسي لازم يكون أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Motor);
  assert.ok(near(sandbox.Motor.torque(50, 0.4, 2, 100, 90).peak, 0.4, 1e-12));
});

test('the page loads the same library and does no arithmetic of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Motor.torque', 'Motor.circuit', 'Motor.speed'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/1e-4/.test(pageSource), 'the page must not convert units itself');
});
