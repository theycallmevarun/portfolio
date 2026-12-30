const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

// size: canvas pixels. pointer: 0 to 1. time: seconds. calm: how far the colour
// is pushed back for reading. near: pointer strength. bloom: 0 to 1 on load.
// text: centre and half size of the introduction, kept violet, 0 to 1.
// notes: the same for small text further down, which moves with the page.
const FRAGMENT = `precision highp float;
uniform vec2 size, pointer;
uniform vec4 text, notes[4];
uniform float time, calm, near, bloom;
void main() {
  vec2 u = gl_FragCoord.xy / size;
  float aspect = size.x / size.y;
  vec2 scale = vec2(max(aspect, .75), 1.);
  vec2 p = (u - .5) * scale;
  vec2 m = (pointer - .5) * scale;
  float touch = exp(-dot(p - m, p - m) * 5.);
  p += .10 * vec2(sin(p.y * 3.1 + time * .23), cos(p.x * 2.7 - time * .19));

  // Time only sways the field back and forth, so the colour never drifts off screen.
  float d = p.x * .55 + p.y * .42
    + .26 * sin(p.x * 2.6 - p.y * 1.4 + .6 + .42 * sin(time * .21))
    + .17 * sin(p.y * 4.2 + p.x * 1.1 - .45 * sin(time * .16) + calm * 1.1);
  d += touch * .16 * near;
  d -= calm;

  // Small text sits in the corners, so they stay violet, more so on narrow screens.
  float narrow = smoothstep(1.35, .6, aspect);
  // On short screens the menu covers more of the picture, so its corner grows.
  float low = smoothstep(200., 125., size.y);
  d -= (.25 + .55 * narrow + .35 * low)
    * smoothstep(max(mix(.2, .34, narrow), 40. / size.y), max(mix(.03, .05, narrow), 22. / size.y), 1. - u.y)
    * smoothstep(max(mix(.55, 2.4, narrow), 230. / size.x), max(mix(.25, 1., narrow), 145. / size.x), u.x);
  // On upright screens the menu runs the full width.
  d -= .6 * step(aspect, 1.) * smoothstep(.16, .04, 1. - u.y);
  d -= (.2 + .6 * narrow)
    * smoothstep(mix(.27, .38, narrow), .12, u.y)
    * smoothstep(mix(.55, 1.6, narrow), .2, u.x);

  // Same for the introduction, wherever the layout puts it.
  d -= (.5 + .35 * narrow) * (1. - smoothstep(.85, 1.8, length((u - text.xy) / (text.zw + vec2(.06, .14)))));

  float cover = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 away = max(abs(u - notes[i].xy) - notes[i].zw, 0.) / vec2(.14, .18);
    cover = max(cover, 1. - smoothstep(.15, 1., length(away)));
  }
  d -= 1.6 * cover;

  vec3 violet = vec3(.415, .157, .812);
  vec3 orange = vec3(.930, .315, .110);
  vec3 amber = vec3(.895, .520, .130);
  float band = smoothstep(-.10, .26, d) * (1. - smoothstep(.52, .98, d));
  vec3 colour = mix(violet, orange, band);
  colour = mix(colour, amber, .8 * exp(-pow((d - .07) / .095, 2.)));
  gl_FragColor = vec4(mix(violet, colour, bloom), 1.);
}`;

const UNIFORMS = ["size", "pointer", "time", "calm", "near", "bloom", "text", "notes"] as const;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/**
 * Runs the colour field on a canvas, keeping it violet behind `text` and up to four `notes`. Returns a function that stops it,
 * or null if this browser can't draw it.
 */
export function startGlow(canvas: HTMLCanvasElement, text: Element | null, notes: Element[]) {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<
    (typeof UNIFORMS)[number],
    WebGLUniformLocation | null
  >;

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const target = { x: 0.7, y: 0.5, near: 0 };
  const now = { x: 0.7, y: 0.5, near: 0, calm: 0 };
  let start: number | undefined;
  let frame = 0;
  let places: { x: number; y: number; w: number; h: number }[] = [];
  const spots = new Float32Array(16).fill(-9);

  // The field is soft, so a third of the resolution looks the same and stays fast.
  const resize = () => {
    canvas.width = Math.ceil(innerWidth / 3);
    canvas.height = Math.ceil(innerHeight / 3);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    const box = text?.getBoundingClientRect();
    if (box) {
      const middle = (box.top + box.bottom) / 2 + scrollY;
      gl.uniform4f(
        at.text,
        (box.left + box.right) / 2 / innerWidth,
        1 - middle / innerHeight,
        box.width / 2 / innerWidth,
        box.height / 2 / innerHeight,
      );
    } else gl.uniform4f(at.text, -9, -9, 1, 1);
    places = notes.slice(0, 4).map((note) => {
      const { left, right, top, bottom } = note.getBoundingClientRect();
      return { x: (left + right) / 2, y: (top + bottom) / 2 + scrollY, w: (right - left) / 2, h: (bottom - top) / 2 };
    });
  };
  const move = (event: PointerEvent) => {
    target.x = event.clientX / innerWidth;
    target.y = 1 - event.clientY / innerHeight;
    target.near = 1;
  };
  const leave = () => {
    target.near = 0;
  };

  // Mostly violet while reading; the colour returns at the very end of the page.
  const calmGoal = () => {
    const past = Math.min(1, scrollY / (innerHeight * 0.75));
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    const ending = Math.max(0, 1 - left / (innerHeight * 0.3));
    return past * (1 - ending) * 0.8;
  };

  const draw = (ms: number) => {
    frame = requestAnimationFrame(draw);
    start ??= ms;
    const quiet = still.matches;
    const time = (ms - start) / 1000;
    now.x += (target.x - now.x) * 0.045;
    now.y += (target.y - now.y) * 0.045;
    now.near += (target.near - now.near) * 0.04;
    now.calm += (calmGoal() - now.calm) * (quiet ? 1 : 0.07);
    places.forEach((p, i) =>
      spots.set([p.x / innerWidth, 1 - (p.y - scrollY) / innerHeight, p.w / innerWidth, p.h / innerHeight], i * 4),
    );
    gl.uniform4fv(at.notes, spots);
    gl.uniform2f(at.pointer, now.x, now.y);
    gl.uniform1f(at.time, quiet ? 0 : time);
    gl.uniform1f(at.near, quiet ? 0 : now.near);
    gl.uniform1f(at.calm, now.calm);
    gl.uniform1f(at.bloom, quiet ? 1 : 1 - Math.pow(1 - Math.min(1, time / 2.4), 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  resize();
  addEventListener("resize", resize);
  document.fonts.ready.then(resize);
  addEventListener("pointermove", move);
  document.documentElement.addEventListener("pointerleave", leave);
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("pointerleave", leave);
  };
}
