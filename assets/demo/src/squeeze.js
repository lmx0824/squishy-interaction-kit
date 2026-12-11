import { feel } from './settings.js';

const approach = (value, target, rate, seconds) =>
  value + (target - value) * -Math.expm1(-rate * seconds);

export function createSqueeze() {
  let held, time, loadAt, released, strength, depth, compression;

  function reset() {
    held = false;
    time = undefined;
    loadAt = released = -Infinity;
    strength = depth = compression = 0;
  }
  reset();

  function advance(now) {
    const previous = time ?? now;
    time = Math.max(previous, now);
    const dt = (time - previous) / 1000;
    if (held) {
      const loading = Math.max(0, time - Math.max(previous, loadAt)) / 1000;
      depth = approach(depth, feel.lightDepth * strength, feel.localPressRate, dt - loading);
      depth = approach(depth, feel.deepDepth * strength, feel.localPressRate, loading);
      const rate = strength >= compression ? feel.compressionRate : feel.reboundRate;
      compression = approach(compression, strength, rate, loading);
      if (compression > .9998) compression = 1;
    } else {
      depth *= Math.exp(-feel.localReboundRate * dt);
      compression *= Math.exp(-feel.reboundRate * dt);
      if (depth < .0002) depth = 0;
      if (compression < .00045) compression = 0;
    }
  }

  function begin(now, amount) {
    advance(now);
    held = true;
    loadAt = time + (now - released <= feel.repeatWindow * 1000 ? 0 : feel.compressionDelay * 1000);
    strength = amount;
    depth = Math.max(depth, feel.tapDepth * amount);
  }

  function move(now, amount) {
    advance(now);
    strength = amount;
  }

  function release(now) {
    if (!held) return;
    advance(now);
    held = false;
    released = time;
  }

  function update(now) {
    advance(now);
    return { depth, compression, active: held || depth > 0 || compression > 0 };
  }

  return { begin, move, release, update, reset };
}
