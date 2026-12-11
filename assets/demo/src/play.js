import {
  Mesh, PerspectiveCamera, PlaneGeometry, Raycaster,
  Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from './vendor/three.module.js';
import { createPickMesh } from './pick.js';
import { createSqueeze } from './squeeze.js';
import { bindTrackpadPinch } from './trackpad.js';
import { fragment, vertex } from './skin.js';
import { feel } from './settings.js';

export function mountDemo(canvas, resetButton) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.05, 40);
  const center = new Vector3(0, 1.26, 0);
  const contact = new Vector3(0, 2.54, 0);
  const normal = new Vector3(0, 1, 0);
  const normalTarget = normal.clone();
  const pressure = createSqueeze();
  const bodyScale = new Vector3(1, 1, 1);

  const uniforms = {
    contact: { value: contact }, pressNormal: { value: normal },
    bodyScale: { value: bodyScale }, depth: { value: 0 }, sidePinch: { value: 0 },
  };
  const geometry = new SphereGeometry(1, 64, 40);
  geometry.scale(1.28, 1.25, 1.28);
  geometry.translate(0, 1.258, 0);
  const body = new Mesh(geometry, new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment }));
  body.frustumCulled = false;
  scene.add(body);
  const pickBody = createPickMesh(body, uniforms);

  const shadow = new Mesh(new PlaneGeometry(6, 6), new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 point;
      void main() {
        point = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 point;
      void main() {
        float opacity = .27 * exp(-1.2 * dot(point, point));
        gl_FragColor = vec4(.055, .13, .12, opacity);
        #include <colorspace_fragment>
      }
    `,
  }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  const pointer = new Vector2(), ray = new Raycaster();
  let yaw = 0.39, pitch = 0.43, width = 0, height = 0;
  let pressed = false, mode, primary, orbitX, orbitY, gap, pinchStrength = 0;
  const fingers = new Map();
  let frame = 0, previous = performance.now();

  function cameraPose() {
    const distance = Math.max(5.4, 5.0 / camera.aspect);
    camera.position.set(
      distance * Math.sin(yaw) * Math.cos(pitch),
      center.y + distance * Math.sin(pitch),
      distance * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(center);
    camera.updateMatrixWorld();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    cameraPose();
    draw();
  }
  function pick(x, y, followPress = false) {
    const box = canvas.getBoundingClientRect();
    pointer.set((x-box.left)/width*2-1, 1-(y-box.top)/height*2);
    ray.setFromCamera(pointer, camera);
    return pickBody(ray) || (followPress ? pickBody(ray, true) : undefined);
  }
  function squeeze(hit, amount = 1, pinch = 0) {
    if (!hit) return;
    contact.copy(hit.point);
    normalTarget.copy(hit.normal || hit.face.normal).normalize();
    if (!pressed) {
      normal.copy(normalTarget);
      pressure.begin(performance.now(), amount);
      pressed = true;
    } else {
      pressure.move(performance.now(), amount);
    }
    pinchStrength = pinch;
    draw();
  }
  function release() {
    if (!pressed) return;
    pressure.release(performance.now());
    pressed = false;
    draw();
  }
  function resetShape() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pressed = false;
    trackpad.finish();
    pressure.reset();
    uniforms.sidePinch.value = 0;
    primary = mode = undefined;
    fingers.clear();
    pinchStrength = 0;
    canvas.style.cursor = 'default';
    render(performance.now());
  }
  function draw() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    const dt = Math.min(0.055, Math.max(0.001, (now - previous) / 1000));
    previous = now;
    const shape = pressure.update(now);
    normal.lerp(normalTarget, 1-Math.exp(-36*dt)).normalize();
    const compressed = shape.compression;
    bodyScale.set(1 + feel.spreadX*compressed, 1 - (1-feel.retainedHeight)*compressed,
      1 + feel.spreadZ*compressed);
    uniforms.depth.value = shape.depth * (1 - .45*compressed);
    const pinchTarget = pressed ? pinchStrength : 0;
    uniforms.sidePinch.value += (pinchTarget - uniforms.sidePinch.value) * (1 - Math.exp(-16 * dt));
    if (!shape.active) uniforms.sidePinch.value = 0;
    renderer.render(scene, camera);
    if (shape.active) draw();
  }

  function touchPair() {
    const [a, b] = fingers.values();
    return { x: (a.x+b.x)/2, y: (a.y+b.y)/2, distance: Math.hypot(a.x-b.x,a.y-b.y) };
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' && event.button !== 0 && event.button !== 2) return;
    canvas.setPointerCapture(event.pointerId);
    if (event.pointerType === 'touch') {
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (fingers.size === 2) {
        gap = touchPair().distance;
        mode = 'pinch';
        release();
        return;
      }
    }
    if (primary !== undefined) return;
    primary = event.pointerId;
    orbitX = event.clientX;
    orbitY = event.clientY;
    const hit = event.button === 2 ? undefined : pick(orbitX, orbitY);
    mode = hit ? 'press' : 'orbit';
    canvas.style.cursor = 'grabbing';
    if (hit) squeeze(hit);
  });
  canvas.addEventListener('pointermove', event => {
    if (fingers.has(event.pointerId)) fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (mode === 'pinch' && fingers.size >= 2) {
      const p = touchPair();
      const amount = Math.min(1, Math.max(0, (gap-p.distance)/Math.max(32,gap*0.36)));
      if (amount > 0.015) squeeze(pick(p.x,p.y,pressed), amount, 1);
      else release();
      return;
    }
    if (event.pointerId === primary) {
      if (mode === 'press') squeeze(pick(event.clientX,event.clientY,true));
      if (mode === 'orbit') {
        yaw -= (event.clientX-orbitX)*0.008;
        pitch = Math.min(1.32,Math.max(0.065,pitch+(event.clientY-orbitY)*0.006));
        orbitX = event.clientX;
        orbitY = event.clientY;
        cameraPose();
        draw();
      }
    } else if (primary === undefined && event.pointerType === 'mouse') {
      canvas.style.cursor = pick(event.clientX,event.clientY) ? 'grab' : 'default';
    }
  });
  function end(event) {
    fingers.delete(event.pointerId);
    if (mode !== 'pinch' && primary !== event.pointerId) return;
    if (mode === 'pinch' && fingers.size >= 2) return;
    primary = undefined;
    mode = undefined;
    canvas.style.cursor = 'default';
    release();
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,end);
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('keydown', event => {
    if (event.code !== 'Space') return;
    event.preventDefault();
    if (event.repeat) return;
    const box = canvas.getBoundingClientRect();
    squeeze(pick(box.left+width/2,box.top+height/2,true));
  });
  canvas.addEventListener('keyup', event => { if (event.code === 'Space') release(); });
  canvas.addEventListener('blur', release);
  window.addEventListener('blur', release);
  const trackpad = bindTrackpadPinch(canvas, {
    canStart: (x,y) => primary === undefined && Boolean(pick(x,y)),
    squeeze: (x,y,amount) => squeeze(pick(x,y,pressed),amount,1),
    release,
  });
  resetButton.addEventListener('click', resetShape);
  new ResizeObserver(resize).observe(canvas);
  resize();
}
