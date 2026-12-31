// Adapted from Paper Tear by Componentry (https://componentry.fun): the tear field, fibre
// noise and paper rim are theirs. Here the paper is a cut-out sculpture with a transparent
// surround, and what lies behind it is drawn live, so it never stops moving.

const CELL = 6; // px per grid cell
const NOISE = 512; // px, the noise tile repeats after this
const THRESHOLD = 0.5; // how torn a spot must be to open
const PEAK = 0.95; // how torn the middle of a fresh tear is
const WHOLE = 0.95; // seconds the paper stays whole while it slides in
const RIP = 1.3; // seconds the brow takes to tear open

const VERTEX = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D statue, cut, field, noise;
uniform vec2 size, fieldSize;
uniform float dpr, time, open, foot, depth; // foot: where the paper is torn off, 0 to 1 down the sculpture
uniform vec4 box;   // sculpture: x, y, width, height in px
uniform vec3 hole;  // centre and radius in px
out vec4 result;

float hash(float n) { return fract(sin(n * 91.345 + 4.7) * 47453.5453); }

// The permanent hole: an uneven polygon.
float gap(vec2 p) {
  vec2 q = (p - hole.xy) / (hole.z * vec2(1.12, .95));
  float a = (atan(q.y, q.x) / 6.2831853 + .5) * 13.;
  float i = floor(a);
  float edge = mix(hash(mod(i, 13.)), hash(mod(i + 1., 13.)), a - i);
  return 1.25 * smoothstep(1.25, .75, length(q) / (.8 + .36 * edge));
}

vec2 shape(vec2 p) {
  vec2 s = (p - box.xy) / box.zw;
  return texture(cut, s).rg * vec2(1., 1. - smoothstep(foot - .02, foot + .02, s.y));
}

float torn(vec2 p, float near) {
  float f = max(texture(field, p / fieldSize).r * smoothstep(.12, .4, near), gap(p) * open);
  return f + (texture(noise, p / ${NOISE}.).r - .5) * 1.05 * min(1., f * 14.);
}

// Thoughts: contour lines that keep flowing and never settle.
vec3 mind(vec2 p) {
  vec2 q = (p - hole.xy) / box.w * 7.;
  q += .55 * vec2(sin(q.y * 1.7 + time * .55), cos(q.x * 1.5 - time * .47));
  q += .28 * vec2(sin(q.y * 3.3 - time * .8), cos(q.x * 3.1 + time * .7));
  float v = sin(q.x * 1.3 + time * .4) + sin(q.y * 1.7 - time * .33) + .7 * sin(length(q) * 2.2 - time * 1.1);
  float n = v * 3.2;
  float line = 1. - smoothstep(.8, 2.1, abs(fract(n) - .5) / max(fwidth(n), .001));
  float pulse = .5 + .5 * sin(floor(n) * 2.4 + atan(q.y, q.x) * 2. - time * 2.6);
  vec3 ground = mix(vec3(.115, .03, .33), vec3(.97, .36, .1), smoothstep(-1.5, .9, v));
  vec3 ink = mix(vec3(1., .68, .24), vec3(1., .97, .9), pulse);
  return mix(ground, ink, line * (.5 + .5 * pulse));
}

vec3 marble(vec3 c) {
  float l = pow(smoothstep(.08, .98, dot(c, vec3(.299, .587, .114))), depth);
  vec3 dark = vec3(.13, .04, .37), middle = vec3(.62, .5, .84), light = vec3(1., .97, .93);
  return l < .5 ? mix(dark, middle, l * 2.) : mix(middle, light, l * 2. - 1.);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec3 n = texture(noise, p / ${NOISE}.).rgb;
  vec2 s = shape(p);
  vec3 white = vec3(.99, .98, .97) * (.95 + .05 * n.b);

  // The sculpture, cut out roughly so a strip of paper shows around it.
  float q = s.g + (n.r - .5) * .34 * smoothstep(0., .1, s.g);
  float w = clamp(fwidth(q), .002, .08);
  float paper = smoothstep(.2 - w, .2 + w, q);
  vec3 colour = mix(white, marble(texture(statue, (p - box.xy) / box.zw).rgb), s.r);

  // The tear.
  float f = torn(p, s.g);
  w = clamp(fwidth(f), .002, .08);
  float edge = ${THRESHOLD} - (.035 + .085 * max(0., n.g - .05));
  float gone = smoothstep(${THRESHOLD} - w * .5, ${THRESHOLD} + w * .5, f);
  float rim = smoothstep(edge - w * .5, edge + w * .5, f);
  rim = max(rim, step(edge - .05, f) * smoothstep(.66, .72, n.b));
  colour *= 1. - .22 * smoothstep(edge - .06, edge + .02, torn(p - vec2(1., 4.), s.g));
  colour = mix(colour, white, rim);
  float alpha = max(paper, rim);

  if (gone > 0.) {
    float under = 1. - smoothstep(${THRESHOLD} - .06, ${THRESHOLD} + .12, torn(p - vec2(2., 7.), s.g));
    colour = mix(colour, mind(p) * (1. - .22 * under), gone);
  }

  float shade = .34 * smoothstep(.1, .75, shape(p - vec2(8., 16.)).g);
  result = vec4(colour * alpha, alpha + shade * (1. - alpha));
}`;

export type TearLayout = {
  image: string;
  mask: string;
  /** Centre and radius of the hole, as fractions of the sculpture's width, height and height. */
  hole: readonly [x: number, y: number, r: number];
  /** Width of the pointer's tear, as a fraction of the height. */
  brush: number;
  /** How far down the paper is torn off. 1 or more keeps all of it. */
  foot: number;
  /** Above 1 deepens the shading, for a brightly lit photo. */
  depth: number;
  /** Where the sculpture sits inside the canvas, in px. */
  place: (width: number, height: number, ratio: number) => { x: number; y: number; h: number };
};

/** Repeating value noise. */
function makeNoise(cell: number, octaves: number, seed: number) {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sum = new Float32Array(NOISE * NOISE);
  const ease = (t: number) => t * t * (3 - 2 * t);
  let strength = 1;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const cells = Math.round(NOISE / cell) << o;
    const grid = Float32Array.from({ length: cells * cells }, random);
    for (let y = 0; y < NOISE; y++) {
      const gy = (y / NOISE) * cells;
      const y0 = Math.floor(gy);
      const y1 = (y0 + 1) % cells;
      const ty = ease(gy - y0);
      for (let x = 0; x < NOISE; x++) {
        const gx = (x / NOISE) * cells;
        const x0 = Math.floor(gx);
        const x1 = (x0 + 1) % cells;
        const tx = ease(gx - x0);
        const top = grid[y0 * cells + x0] * (1 - tx) + grid[y0 * cells + x1] * tx;
        const bottom = grid[y1 * cells + x0] * (1 - tx) + grid[y1 * cells + x1] * tx;
        sum[y * NOISE + x] += strength * (top * (1 - ty) + bottom * ty);
      }
    }
    total += strength;
    strength *= 0.5;
  }
  return sum.map((v) => (v / total) * 255);
}

/** The cut-out in red, and a blurred copy in green for the torn paper strip around it. */
function readCut(image: HTMLImageElement) {
  const h = 700;
  const w = Math.round((image.naturalWidth / image.naturalHeight) * h);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, w, h);
  const pixels = context.getImageData(0, 0, w, h).data;
  let soft = Float32Array.from({ length: w * h }, (_, i) => pixels[i * 4]);
  const blur = (step: number, count: number, lines: number, jump: number) => {
    const next = new Float32Array(w * h);
    const r = 8;
    for (let l = 0; l < lines; l++) {
      let sum = 0;
      for (let i = -r; i < count + r; i++) {
        if (i + r < count && i + r >= 0) sum += soft[l * jump + (i + r) * step];
        if (i - r - 1 >= 0) sum -= soft[l * jump + (i - r - 1) * step];
        if (i >= 0 && i < count) next[l * jump + i * step] = sum / (2 * r + 1);
      }
    }
    soft = next;
  };
  for (let i = 0; i < 2; i++) {
    blur(1, w, h, w);
    blur(w, h, w, 1);
  }
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = pixels[i * 4];
    data[i * 4 + 1] = soft[i];
  }
  return { w, h, data };
}

const load = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const image = new Image();
    image.onload = () => done(image);
    image.onerror = fail;
    image.src = src;
  });

/** Draws the sculpture on a canvas and lets the pointer tear it. Calls `onReady` once it is drawn. Returns a function that stops it. */
export function startTear(canvas: HTMLCanvasElement, layout: TearLayout, onReady: () => void) {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = Object.fromEntries(
    ["size", "fieldSize", "dpr", "time", "open", "box", "hole", "foot", "depth"].map((name) => [name, at(name)]),
  );
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  const texture = (unit: number, name: string, wrap: number = gl.CLAMP_TO_EDGE) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.uniform1i(at(name), unit);
  };

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let stopped = false;
  let ready = false;
  let visible = false;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let ratio = 1;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let cols = 1;
  let rows = 1;
  let field = new Float32Array(1);
  let bytes = new Uint8Array(1);
  let box = { x: 0, y: 0, w: 1, h: 1 };
  let previous: { x: number; y: number } | null = null;

  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    cols = Math.ceil(width / CELL);
    rows = Math.ceil(height / CELL);
    field = new Float32Array(cols * rows);
    bytes = new Uint8Array(cols * rows);
    const { x, y, h } = layout.place(width, height, ratio);
    box = { x, y, h, w: h * ratio };
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (ready) draw(performance.now());
  };

  const stamp = (x: number, y: number, radius: number) => {
    const r = radius / CELL;
    const cx = x / CELL - 0.5;
    const cy = y / CELL - 0.5;
    for (let j = Math.max(0, Math.ceil(cy - r)); j <= Math.min(rows - 1, cy + r); j++) {
      for (let i = Math.max(0, Math.ceil(cx - r)); i <= Math.min(cols - 1, cx + r); i++) {
        const q = (1 - ((i - cx) ** 2 + (j - cy) ** 2) / (r * r)) * PEAK;
        if (q > field[j * cols + i]) field[j * cols + i] = q;
      }
    }
  };

  // Listening on the window lets text sit on top without blocking the tear.
  const move = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const spot = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    const inside = spot.x > -80 && spot.y > -80 && spot.x < width + 80 && spot.y < height + 80;
    if (inside) {
      const from = previous ?? spot;
      const distance = Math.hypot(spot.x - from.x, spot.y - from.y);
      if (distance < 260) {
        const steps = Math.max(1, Math.ceil(distance / CELL));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          stamp(from.x + (spot.x - from.x) * t, from.y + (spot.y - from.y) * t, box.h * layout.brush);
        }
      }
    }
    previous = inside ? spot : null;
    wake();
  };

  const wake = () => {
    if (stopped || frame || !ready || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  };

  function draw(now: number) {
    frame = 0;
    if (stopped || !gl) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const quiet = still.matches;
    if (!quiet) clock += dt;
    const opened = quiet ? 1 : 1 - (1 - Math.min(1, Math.max(0, (clock - WHOLE) / RIP))) ** 3;

    const hole = { x: box.x + box.w * layout.hole[0], y: box.y + box.h * layout.hole[1], r: box.h * layout.hole[2] };
    if (!quiet && opened > 0) {
      // The mind keeps working at the paper by itself.
      const turn = clock * 0.55;
      stamp(
        hole.x + Math.cos(turn) * hole.r * 1.25 + Math.sin(clock * 1.3) * hole.r * 0.25,
        hole.y + Math.sin(turn * 1.6) * hole.r * 0.75,
        hole.r * (0.85 + 0.2 * Math.sin(clock * 0.9)) * opened,
      );
    }

    const heal = (dt * (PEAK - THRESHOLD)) / 2.2;
    let healing = false;
    for (let i = 0; i < field.length; i++) {
      if (field[i] > 0) {
        field[i] = Math.max(0, field[i] - heal);
        healing = true;
      }
      bytes[i] = field[i] * 255;
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, cols, rows, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);

    gl.uniform2f(u.size, canvas.width / dpr, canvas.height / dpr);
    gl.uniform2f(u.fieldSize, cols * CELL, rows * CELL);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.time, clock);
    gl.uniform1f(u.open, opened * (1 + 0.06 * Math.sin(clock * 1.1)));
    gl.uniform4f(u.box, box.x, box.y, box.w, box.h);
    gl.uniform1f(u.foot, layout.foot);
    gl.uniform1f(u.depth, layout.depth);
    gl.uniform3f(u.hole, hole.x, hole.y, hole.r);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visible && !document.hidden && (!quiet || healing)) frame = requestAnimationFrame(draw);
  }

  Promise.all([load(layout.image), load(layout.mask)]).then(([photo, mask]) => {
    if (stopped) return;
    ratio = photo.naturalWidth / photo.naturalHeight;
    texture(0, "statue");
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const cut = readCut(mask);
    texture(1, "cut");
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cut.w, cut.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, cut.data);
    texture(2, "field");
    const channels = [makeNoise(43, 5, 7), makeNoise(26, 3, 29), makeNoise(4, 2, 3)];
    const noise = new Uint8Array(NOISE * NOISE * 4);
    channels.forEach((values, c) => values.forEach((v, i) => (noise[i * 4 + c] = v)));
    texture(3, "noise", gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NOISE, NOISE, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise);
    ready = true;
    last = performance.now();
    resize();
    // Two frames on, the slow first draw is over and movement will be smooth.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (stopped) return;
        clock = 0;
        canvas.classList.add("ready");
        onReady();
        wake();
      }),
    );
  }, onReady);

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const seen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    wake();
  });
  seen.observe(canvas);
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
  document.addEventListener("visibilitychange", wake);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    sizes.disconnect();
    seen.disconnect();
    removeEventListener("pointermove", move);
    removeEventListener("pointerdown", move);
    document.removeEventListener("visibilitychange", wake);
  };
}
