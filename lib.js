/*
 * The electric motor: the torque a coil feels, the back emf that holds the current down,
 * the power it turns into, the speed that follows, and the efficiency.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Motor = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) { throw new Error(message); }

  function positive(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) fail(message);
    return v;
  }

  function nonNegative(value, message) {
    var v = Number(value);
    if (!isFinite(v) || v < 0) fail(message);
    return v;
  }

  /* tau = N B I A sin(theta). The average over a half turn is 2/pi of the peak. */
  function torque(turns, fieldT, currentA, areaCm2, angleDeg) {
    var n = positive(turns, 'عدد اللفات لازم يكون أكبر من صفر');
    var b = positive(fieldT, 'كثافة الفيض لازم تكون أكبر من صفر');
    var i = positive(currentA, 'التيار لازم يكون أكبر من صفر');
    var a = positive(areaCm2, 'مساحة الملف لازم تكون أكبر من صفر') * 1e-4;
    var angle = Number(angleDeg);
    if (!isFinite(angle)) fail('الزاوية لازم تكون رقم');
    var peak = n * b * i * a;
    return {
      peak: peak,
      torque: peak * Math.sin(angle * Math.PI / 180),
      average: peak * 2 / Math.PI,
      areaM2: a
    };
  }

  /* The motor equation: the supply is shared between the back emf and the resistance. */
  function circuit(supplyV, resistanceOhm, currentA) {
    var v = positive(supplyV, 'جهد التغذية لازم يكون أكبر من صفر');
    var r = nonNegative(resistanceOhm, 'المقاومة مش ممكن تكون سالبة');
    var i = positive(currentA, 'التيار لازم يكون أكبر من صفر');
    var drop = i * r;
    if (drop > v) fail('التيار ده أكبر من اللي المقاومة بتسمح بيه، يعني الموتور واقف تماماً');
    return {
      backEmf: v - drop,
      inputPower: v * i,
      copperLoss: i * i * r,
      mechanicalPower: (v - drop) * i,
      efficiency: (v - drop) / v
    };
  }

  /* The speed the back emf implies for a coil of this geometry: emf = N B A omega. */
  function speed(turns, fieldT, areaCm2, backEmfV) {
    var n = positive(turns, 'عدد اللفات لازم يكون أكبر من صفر');
    var b = positive(fieldT, 'كثافة الفيض لازم تكون أكبر من صفر');
    var a = positive(areaCm2, 'مساحة الملف لازم تكون أكبر من صفر') * 1e-4;
    var e = positive(backEmfV, 'الجهد العكسي لازم يكون أكبر من صفر');
    var omega = e / (n * b * a);
    return { omegaRad: omega, rpm: omega * 60 / (2 * Math.PI) };
  }

  return { torque: torque, circuit: circuit, speed: speed };
});
