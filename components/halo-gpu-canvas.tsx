'use client'

/**
 * Pure WebGL1/2 GLSL fragment shader renderer for the Milky Way galaxy arm
 * and concave curved Halo ringworld. Zero external dependencies.
 * Returns null if WebGL is unavailable so the caller seamlessly falls back to Canvas2D.
 */

export interface GpuHaloFrame {
  time: number
  scrollPx: number
  speed: number
  mouseX: number
  tiltX: number
  width: number
  height: number
}

export interface GpuHaloRenderer {
  resize: (width: number, height: number, dpr: number) => void
  render: (frame: GpuHaloFrame) => void
  dispose: () => void
}

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision highp float;

uniform vec2 u_res;
uniform vec2 u_cssRes;
uniform float u_time;
uniform float u_scroll;
uniform float u_speed;
uniform float u_mouseX;
uniform float u_tiltX;

// Fast deterministic 2D hash
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth value noise
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// 4-octave fractional Brownian motion (fBM) for primary nebula/clouds
float fbm4(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Lighter 3-octave fBM for secondary domain warps & detail — big mobile GPU win
float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = rot * p * 2.05 + vec2(3.1, 7.4);
    a *= 0.5;
  }
  return v;
}

// Sweeping concave Halo curve matching reference silhouette — curved narrow top with generous readable mid zone
float haloHalfWidthAt(float yf, float vw) {
  yf = clamp(yf, 0.0001, 1.08);
  if (vw < 640.0) {
    float topHalf = vw * 0.28;
    float botHalf = vw * 0.54;
    return topHalf + (botHalf - topHalf) * pow(yf, 1.55);
  }
  float topHalf = min(vw * 0.145, 185.0);
  float botHalf = min(vw * 0.47, 600.0);
  return topHalf + (botHalf - topHalf) * pow(yf, 1.8);
}

// Crisp twinkling star grid layer with smooth velocity warp streaks (zero grid jumping)
float starLayer(vec2 uv, float scale, float speedFactor, float warpStretch, float density) {
  vec2 st = uv;
  st.y += u_scroll * speedFactor * 0.00055;
  st.x += (u_mouseX * 0.025 - u_tiltX * 0.0004) * speedFactor;
  st *= scale;

  vec2 gv = fract(st) - 0.5;
  vec2 id = floor(st);
  float h = hash21(id);
  if (h < density) return 0.0;

  vec2 off = vec2(hash21(id + 13.7), hash21(id + 71.3)) - 0.5;
  vec2 d = gv - off * 0.56;
  // Soft cell-edge taper prevents streaks from clipping harshly at cell boundaries
  float edgeFade = (1.0 - smoothstep(0.32, 0.49, abs(gv.y))) * (1.0 - smoothstep(0.32, 0.49, abs(gv.x)));
  d.y /= (1.0 + warpStretch * 3.0);
  float dist = length(d);

  float twinkle = 0.74 + 0.26 * sin(u_time * (1.2 + h * 2.5) + h * 62.8);
  float bright = (1.0 - smoothstep(0.0, 0.08, dist)) * twinkle * edgeFade;
  float bloom = exp(-dist * 18.0) * 0.28 * twinkle * edgeFade * step(0.985, h);
  return bright + bloom;
}

void main() {
  // Convert drawing-buffer gl_FragCoord into top-down UV and exact CSS pixels
  vec2 bufPx = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 uv = bufPx / max(u_res, vec2(1.0));
  vec2 px = uv * u_cssRes;
  float aspect = u_cssRes.x / max(u_cssRes.y, 1.0);
  float warp = clamp(u_speed * 0.28, 0.0, 0.9);

  // 1. Deep cosmos space gradient
  vec3 col = mix(vec3(0.008, 0.020, 0.062), vec3(0.020, 0.055, 0.145), smoothstep(0.0, 0.65, uv.y));
  col = mix(col, vec3(0.010, 0.030, 0.088), smoothstep(0.65, 1.0, uv.y));

  // 2. Real-time domain-warped Milky Way spiral galaxy arm (farthest layer - subtle parallax)
  vec2 gUv = (uv - vec2(0.5 + u_mouseX * 0.004 + u_tiltX * 0.00012, 0.44 - clamp(u_scroll * 0.000025, 0.0, 0.05)));
  gUv.x *= aspect;
  float ang = -0.42;
  mat2 gRot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 gr = gRot * gUv;
  float spine = sin(gr.x * 2.8) * 0.042;
  float distSpine = gr.y - spine;

  vec2 wPos = vec2(gr.x * 2.4, distSpine * 3.6) + vec2(u_time * 0.004, 0.0);
  float wx = fbm3(wPos + vec2(1.7, 4.3)) - 0.5;
  float wy = fbm3(wPos + vec2(9.2, 2.8)) - 0.5;
  float cloud = fbm4(vec2(gr.x * 3.6 + wx * 1.4, distSpine * 4.8 + wy * 1.4));
  float fine = fbm3(vec2(gr.x * 8.5 + wx * 2.0, distSpine * 9.5 + wy * 1.8));

  float broadEnv = exp(-(distSpine * distSpine) / 0.058);
  float tightEnv = exp(-(distSpine * distSpine) / 0.013);
  float coreEnv = exp(-(gr.x * gr.x) / 0.22) * exp(-(distSpine * distSpine) / 0.018);

  // Dark carved molecular dust rift down the Milky Way spine
  float dustN = fbm3(vec2(gr.x * 4.6 + wy * 1.6 + 11.4, distSpine * 7.2 + wx * 1.1 + 3.2));
  float dustEnv = exp(-(distSpine * distSpine) / 0.008);
  float dustMask = clamp(1.0 - max(0.0, dustN - 0.36) * 2.35 * dustEnv, 0.12, 1.0);

  float gas = (broadEnv * 0.62 + tightEnv * 0.72) * pow(clamp(cloud * 1.18, 0.0001, 1.0), 1.45);
  float wisps = tightEnv * pow(clamp(fine * 1.24, 0.0001, 1.0), 2.1) * 0.75;
  float coreGlow = coreEnv * pow(clamp(cloud * 1.12, 0.0001, 1.0), 1.3) * dustMask;

  vec3 galaxyCol = (vec3(0.32, 0.62, 0.92) * gas + vec3(0.45, 0.78, 0.96) * wisps) * dustMask;
  galaxyCol += vec3(0.88, 0.84, 0.76) * coreGlow * 0.42;
  col += galaxyCol * 0.85;

  // 3. Multi-layer parallax starfield + dynamic velocity warp streaks
  vec2 sUv = vec2(uv.x * aspect, uv.y);
  float s1 = starLayer(sUv, 34.0, 0.22, warp * 0.45, 0.92);
  float s2 = starLayer(sUv + 11.3, 22.0, 0.45, warp * 0.75, 0.94);
  float s3 = starLayer(sUv + 27.9, 14.0, 0.85, warp * 1.15, 0.965);
  col += vec3(0.76, 0.88, 1.0) * s1 * 0.65;
  col += vec3(0.88, 0.94, 1.0) * s2 * 0.85;
  col += vec3(0.95, 0.98, 1.0) * s3 * 1.05;

  // Soft cosmic emergence glow beneath the centered Halo
  float centerX = u_cssRes.x * 0.5 - u_mouseX * 10.0 + u_tiltX * 0.55;
  vec2 emD = (px - vec2(centerX, u_cssRes.y * 0.96)) / max(vec2(u_cssRes.x * 0.46, u_cssRes.y * 0.48), vec2(1.0));
  col += vec3(0.24, 0.48, 0.82) * exp(-dot(emD, emD) * 1.9) * (0.28 + warp * 0.18);

  // 4. Concave curved Halo ringworld (native per-pixel crispness!)
  float hw = haloHalfWidthAt(uv.y, u_cssRes.x);
  float distFromCenter = abs(px.x - centerX);
  float edgeDist = distFromCenter - hw;
  float haloMask = 1.0 - smoothstep(-2.0, 2.0, edgeDist);

  if (haloMask > 0.001) {
    float hx = (px.x - centerX) / max(hw, 1.0); // -1..1 across ring width
    // Cylindrical cross-axis arc: textures & clouds dip strongly inward like a real curved bowl!
    float bowlDip = (hx * hx) * 0.24 * mix(0.65, 1.35, uv.y);
    float hy = pow(max(uv.y, 0.01), 0.72) * 3.1 + bowlDip + u_scroll * 0.00145;

    // Flowing real-time atmospheric cloud decks & ocean marbling hugging the curved ring surface
    vec2 hPos = vec2(hx * 2.15, hy * 1.62);
    float hw1 = fbm3(hPos + vec2(u_time * 0.006, 0.0)) - 0.5;
    float hCloud = fbm4(hPos * 1.7 + vec2(hw1 * 1.35, hy * 0.35));
    float hOcean = fbm3(hPos * 1.15 - vec2(hw1 * 0.9, 2.4));

    vec3 haloBase = mix(vec3(0.24, 0.47, 0.72), vec3(0.028, 0.078, 0.19), smoothstep(0.04, 0.92, 1.0 - uv.y));
    // Ocean depth & swirling white-cyan atmospheric cloud bands
    haloBase = mix(haloBase, haloBase * 0.52, smoothstep(0.42, 0.76, hOcean));
    haloBase += vec3(0.72, 0.88, 1.0) * pow(clamp(hCloud * 1.18, 0.0001, 1.0), 2.0) * (0.24 + uv.y * 0.28);

    // Stronger cylindrical curvature lighting (luminous curved rims, recessed deep center)
    float rim = pow(max(abs(hx), 0.0001), 2.2);
    haloBase += vec3(0.44, 0.76, 1.0) * rim * (0.34 + warp * 0.16);

    // Strongly arched latitude segment ribs hugging the concave cylinder bowl
    float ribPhase = fract(hy * 2.55);
    float rib = (1.0 - smoothstep(0.0, 0.026, abs(ribPhase - 0.5))) * (0.09 + uv.y * 0.16);
    haloBase += vec3(0.76, 0.9, 1.0) * rib;

    // Deeper darkening down the recessed center spine so the ring reads unmistakably curved
    haloBase *= mix(0.68, 1.08, smoothstep(0.0, 0.96, abs(hx)));

    // Gentle atmospheric cosmic fade toward the far top so deep space & Milky Way shine through
    float topCosmicFade = smoothstep(0.0, 0.20, uv.y);
    col = mix(col, haloBase, haloMask * mix(0.44, 0.94, topCosmicFade));
  }

  // Luminous atmospheric scattering glow hugging both concave Halo rims (softly fading into top space)
  float rimFade = mix(0.38, 1.0, smoothstep(0.0, 0.22, uv.y));
  float rimGlow = exp(-abs(edgeDist) * 0.08) * (0.58 + warp * 0.24) * rimFade;
  float rimCore = exp(-abs(edgeDist) * 0.65) * 0.72 * rimFade;
  col += vec3(0.60, 0.84, 1.0) * rimGlow * 0.42;
  col += vec3(0.84, 0.94, 1.0) * rimCore * 0.62;

  gl_FragColor = vec4(col, 1.0);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

export function createGpuHaloRenderer(
  canvas: HTMLCanvasElement,
  onContextLost?: () => void
): GpuHaloRenderer | null {
  let gl: WebGLRenderingContext | null = null
  try {
    gl =
      canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }) ||
      (canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }) as WebGLRenderingContext | null)
  } catch {
    return null
  }
  if (!gl) return null

  const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert)
    if (frag) gl.deleteShader(frag)
    return null
  }

  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vert)
  gl.attachShader(prog, frag)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    gl.deleteShader(vert)
    gl.deleteShader(frag)
    return null
  }

  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  )

  const posLoc = gl.getAttribLocation(prog, 'a_pos')
  gl.enableVertexAttribArray(posLoc)
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

  const uRes = gl.getUniformLocation(prog, 'u_res')
  const uCssRes = gl.getUniformLocation(prog, 'u_cssRes')
  const uTime = gl.getUniformLocation(prog, 'u_time')
  const uScroll = gl.getUniformLocation(prog, 'u_scroll')
  const uSpeed = gl.getUniformLocation(prog, 'u_speed')
  const uMouseX = gl.getUniformLocation(prog, 'u_mouseX')
  const uTiltX = gl.getUniformLocation(prog, 'u_tiltX')

  const handleLost = (e: Event) => {
    e.preventDefault()
    onContextLost?.()
  }
  canvas.addEventListener('webglcontextlost', handleLost, false)

  let cssW = window.innerWidth
  let cssH = window.innerHeight

  return {
    resize(width: number, height: number, dpr: number) {
      if (!gl) return
      cssW = width
      cssH = height
      const scale = width < 640 ? Math.min(dpr, 1.0) : Math.min(dpr, 1.35)
      canvas.width = Math.max(1, Math.floor(width * scale))
      canvas.height = Math.max(1, Math.floor(height * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    render(frame: GpuHaloFrame) {
      if (!gl) return
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform2f(uCssRes, cssW, cssH)
      gl.uniform1f(uTime, frame.time)
      gl.uniform1f(uScroll, frame.scrollPx)
      gl.uniform1f(uSpeed, frame.speed)
      gl.uniform1f(uMouseX, frame.mouseX)
      gl.uniform1f(uTiltX, frame.tiltX)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', handleLost)
      if (!gl) return
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vert)
      gl.deleteShader(frag)
    },
  }
}
