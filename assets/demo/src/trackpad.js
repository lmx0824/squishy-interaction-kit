const releaseDelay = 420;
const fullPinch = 0.30;

export function bindTrackpadPinch(canvas, { canStart, squeeze, release }) {
  let anchor;
  let pointer;
  let source;
  let contraction = 0;
  let pressing = false;
  let timeout;

  function lowerPressure() {
    if (!pressing) return;
    pressing = false;
    release();
  }

  function finish() {
    clearTimeout(timeout);
    source = undefined;
    anchor = undefined;
    contraction = 0;
    lowerPressure();
  }

  function apply() {
    const amount = Math.min(1, Math.max(0, contraction / fullPinch));
    if (amount > (pressing ? 0.035 : 0.065)) {
      pressing = true;
      squeeze(anchor.x, anchor.y, amount);
    } else {
      lowerPressure();
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') pointer = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener('pointerleave', () => { pointer = undefined; });

  canvas.addEventListener('wheel', (event) => {
    if (!event.ctrlKey || !Number.isFinite(event.deltaY)) return;
    if (source === 'webkit') {
      event.preventDefault();
      return;
    }
    if (!source) {
      if (!canStart(event.clientX, event.clientY)) return;
      anchor = { x: event.clientX, y: event.clientY };
      source = 'wheel';
    }

    event.preventDefault();
    if (event.deltaY === 0 && event.deltaX === 0) {
      finish();
      return;
    }

    // Chromium expresses trackpad pinch scale as -deltaY / 100 in log space.
    // Convert coarser wheel units too, so thresholds stay in screen pixels.
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    contraction = Math.min(0.70, Math.max(0, contraction + event.deltaY * unit / 100));
    apply();
    clearTimeout(timeout);
    timeout = setTimeout(finish, releaseDelay);
  }, { passive: false });

  window.addEventListener('gesturestart', (event) => {
    if (source || (event.target instanceof Element && event.target.closest('button'))) return;
    const hasPosition = Number.isFinite(event.clientX) && Number.isFinite(event.clientY)
      && (event.clientX !== 0 || event.clientY !== 0);
    const point = hasPosition ? { x: event.clientX, y: event.clientY } : pointer;
    if (!point || !canStart(point.x, point.y)) return;
    event.preventDefault();
    anchor = point;
    source = 'webkit';
  }, { passive: false });

  window.addEventListener('gesturechange', (event) => {
    if (source !== 'webkit' || !Number.isFinite(event.scale) || event.scale <= 0) return;
    event.preventDefault();
    contraction = -Math.log(event.scale);
    apply();
  }, { passive: false });

  window.addEventListener('gestureend', (event) => {
    if (source !== 'webkit') return;
    event.preventDefault();
    finish();
  }, { passive: false });

  window.addEventListener('blur', finish);
  window.addEventListener('pagehide', finish);
  return { finish };
}
