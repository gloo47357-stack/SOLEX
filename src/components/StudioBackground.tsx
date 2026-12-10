import { useEffect, useRef } from 'react';
import { usePreferences } from '../context/PreferencesContext';

interface StudioBackgroundProps {
  /** 'hero' = full 16:9 flagship studio stage; 'banner' = tighter editorial dark backdrop */
  variant?: 'hero' | 'banner';
  forceDark?: boolean;
  className?: string;
}

const LOOP_SECONDS = 24.0;

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_phase;
uniform float u_isLight;

// Hash & smooth value noise for subtle matte concrete micro-texture & anti-banding dither
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  // Maintain 16:9 architectural studio coordinate proportions
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
  // Normalized 16:9 coords where half-height = 0.5, half-width ~ 0.889 on 16:9
  float refWidth = max(aspect * 0.5, 0.5);

  float c1 = cos(u_phase);
  float s1 = sin(u_phase);
  float c2 = cos(u_phase * 2.0);
  float s2 = sin(u_phase * 2.0);

  // 1. Subtle architectural concrete texture (quiet matte plaster/troweled stone)
  float macroGrain = fbm(p * 4.2 + vec2(c1 * 0.04, s1 * 0.03));
  float fineConcrete = fbm(p * 18.0 + vec2(3.7, 9.2));
  float concreteTex = (macroGrain - 0.5) * 0.65 + (fineConcrete - 0.5) * 0.35;

  // 2. Slow gradient transition across obsidian, deep charcoal, and soft graphite
  float gradShift = 0.5 + 0.5 * sin(u_phase + p.x * 0.65 - p.y * 0.45);
  vec3 obsidian = vec3(0.026, 0.027, 0.033);
  vec3 charcoal = vec3(0.056, 0.059, 0.070);
  vec3 graphite = vec3(0.088, 0.093, 0.108);

  vec3 baseDark = mix(obsidian, charcoal, smoothstep(-0.55, 0.55, p.y + 0.12 * s1));
  baseDark = mix(baseDark, graphite, gradShift * 0.42);
  baseDark += concreteTex * 0.014;

  // 3. Minimalist architectural wall reveals & floor horizon (placed toward outer edges)
  float leftPanelEdge = -refWidth * 0.68;
  float rightPanelEdge = refWidth * 0.66;
  float upperReveal = 0.27;
  float floorHorizon = -0.255;

  // Crisp subtle vertical & horizontal architectural seam grooves
  float seamL = exp(-pow((p.x - leftPanelEdge) / 0.0045, 2.0)) * smoothstep(-0.35, 0.45, p.y);
  float seamR = exp(-pow((p.x - rightPanelEdge) / 0.0045, 2.0)) * smoothstep(-0.35, 0.45, p.y);
  float seamH = exp(-pow((p.y - upperReveal) / 0.0038, 2.0)) * smoothstep(0.15, 0.9, abs(p.x) / refWidth);
  float floorStep = smoothstep(floorHorizon + 0.008, floorHorizon - 0.015, p.y);

  // Darken architectural joints subtly
  baseDark *= 1.0 - (seamL * 0.28 + seamR * 0.28 + seamH * 0.20);

  // 4. Primary large soft studio spotlight moving smoothly along outer perimeter
  vec2 spotPrimaryPos = vec2(
    refWidth * (0.64 * cos(u_phase - 0.45) + 0.16 * sin(u_phase * 2.0)),
    0.34 + 0.15 * sin(u_phase + 0.5)
  );
  // Soft elliptical gallery wash angled downward/inward from top edges
  vec2 dSpot1 = (p - spotPrimaryPos) * vec2(0.62, 1.05);
  float spot1 = exp(-dot(dSpot1, dSpot1) * 2.35);

  // Secondary soft corner fill light sweeping opposite edge
  vec2 spotFillPos = vec2(
    -refWidth * (0.70 * cos(u_phase + 1.45)),
    -0.30 + 0.16 * cos(u_phase)
  );
  vec2 dSpot2 = (p - spotFillPos) * vec2(0.70, 1.15);
  float spot2 = exp(-dot(dSpot2, dSpot2) * 3.10) * 0.58;

  // Keep the center area (hero headline & cards) calmer and lower-glare,
  // concentrating brightest highlights toward the outer corners & frame perimeter
  float centerCalmMask = mix(0.28, 1.0, smoothstep(0.14, 0.88, length(vec2(p.x / refWidth, p.y * 1.35))));

  // 5. Subtle moving architectural shadows (broad studio column/louver penumbras)
  float shadowBand1 = smoothstep(-0.22, 0.28, sin((p.x * 1.45 - p.y * 1.10) + 0.55 * s1 + 1.2));
  float shadowBand2 = smoothstep(-0.25, 0.30, cos((p.x * 1.15 + p.y * 0.85) - 0.42 * c1 + 0.4));
  float shadowMask = mix(0.62, 1.0, shadowBand1 * 0.65 + shadowBand2 * 0.35);

  // 6. Gentle specular light reflections gliding along architectural reveals & floor plane
  float bevelHighlightL = exp(-pow((p.x - (leftPanelEdge + 0.005)) / 0.007, 2.0))
    * exp(-pow((p.y - (0.08 * s1 + 0.05)) / 0.34, 2.0))
    * (0.45 + 0.55 * max(0.0, -c1));
  float bevelHighlightR = exp(-pow((p.x - (rightPanelEdge - 0.005)) / 0.007, 2.0))
    * exp(-pow((p.y - (0.08 * c1 + 0.06)) / 0.34, 2.0))
    * (0.45 + 0.55 * max(0.0, c1));

  // Subtle floor plane satin reflection along lower concrete surface
  float floorSpecular = floorStep * (0.28 * spot1 + 0.42 * spot2 + 0.06 * (0.5 + 0.5 * c2))
    * (0.72 + 0.28 * concreteTex);

  // Warm-neutral luxury studio illumination color (pure monochrome alabaster-silver)
  vec3 studioLightTint = vec3(0.86, 0.85, 0.83);
  vec3 coolFillTint    = vec3(0.74, 0.76, 0.80);

  vec3 color = baseDark;
  color += studioLightTint * (spot1 * 0.155 * shadowMask * centerCalmMask);
  color += coolFillTint    * (spot2 * 0.095 * shadowMask * centerCalmMask);
  color += studioLightTint * (bevelHighlightL * 0.085 + bevelHighlightR * 0.085);
  color += mix(coolFillTint, studioLightTint, 0.5) * (floorSpecular * 0.35);

  // Subtle deep studio vignette so edges feel anchored & framed like cinema 16:9
  float vignette = smoothstep(1.38, 0.38, length(vec2(p.x / refWidth * 0.85, p.y * 1.15)));
  color *= mix(0.68, 1.0, vignette);

  // Subtle studio film grain/dither to guarantee zero gradient banding at 8-bit display output
  float dither = (hash12(gl_FragCoord.xy + u_phase * 13.7) - 0.5) / 255.0;
  color += dither * 1.35;

  // Optional clean daylight limestone studio adaptation if user switches to Light Mode
  if (u_isLight > 0.5) {
    vec3 stoneLight = vec3(0.935, 0.936, 0.946) - concreteTex * 0.018;
    vec3 stoneShade = vec3(0.855, 0.860, 0.878);
    vec3 lightBase = mix(stoneShade, stoneLight, smoothstep(-0.55, 0.55, p.y + 0.1 * s1));
    lightBase -= (seamL * 0.025 + seamR * 0.025 + seamH * 0.018);
    lightBase += vec3(0.055) * (spot1 * shadowMask * centerCalmMask);
    lightBase -= vec3(0.03) * (1.0 - vignette);
    color = lightBase + dither;
  }

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phaseOffset: number;
  baseAlpha: number;
}

function createDustMotes(count: number): DustMote[] {
  const motes: DustMote[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic seeded distribution biased lightly away from the dead-center title area
    const seed1 = Math.sin(i * 12.9898) * 43758.5453;
    const seed2 = Math.sin(i * 78.233 + 1.7) * 29432.1234;
    const seed3 = Math.sin(i * 45.164 + 3.1) * 19384.7123;
    const rx = seed1 - Math.floor(seed1);
    const ry = seed2 - Math.floor(seed2);
    const rz = seed3 - Math.floor(seed3);

    motes.push({
      x: rx,
      y: ry,
      vx: (rz - 0.5) * 0.008,
      vy: -0.007 - rz * 0.009,
      radius: 0.65 + rz * 1.25,
      phaseOffset: (i / count) * Math.PI * 2,
      baseAlpha: 0.08 + rz * 0.14,
    });
  }
  return motes;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function StudioBackground({
  variant = 'hero',
  forceDark = false,
  className = '',
}: StudioBackgroundProps) {
  const { theme } = usePreferences();
  const isLight = !forceDark && theme === 'light';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLightRef = useRef<boolean>(isLight);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const container = containerRef.current;
    const glCanvas = glCanvasRef.current;
    const dustCanvas = dustCanvasRef.current;
    if (!container || !glCanvas || !dustCanvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl =
      glCanvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      }) ||
      (glCanvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    let program: WebGLProgram | null = null;
    let positionBuffer: WebGLBuffer | null = null;
    let uResolutionLoc: WebGLUniformLocation | null = null;
    let uPhaseLoc: WebGLUniformLocation | null = null;
    let uIsLightLoc: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);
            positionBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW
            );
            const posLoc = gl.getAttribLocation(program, 'a_position');
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            uResolutionLoc = gl.getUniformLocation(program, 'u_resolution');
            uPhaseLoc = gl.getUniformLocation(program, 'u_phase');
            uIsLightLoc = gl.getUniformLocation(program, 'u_isLight');
          } else {
            gl.deleteProgram(program);
            program = null;
          }
        }
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    }

    const dustCtx = dustCanvas.getContext('2d');
    const motes = createDustMotes(variant === 'hero' ? 34 : 18);

    let width = 0;
    let height = 0;
    let dustWidth = 0;
    let dustHeight = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      // Cap shader resolution smoothly while keeping 4K-crisp gradients
      const targetW = Math.min(Math.round(rect.width * dpr), 2240);
      const targetH = Math.min(Math.round(rect.height * dpr), 1260);
      width = Math.max(2, targetW);
      height = Math.max(2, targetH);
      glCanvas.width = width;
      glCanvas.height = height;

      dustWidth = Math.round(rect.width * Math.min(dpr, 1.5));
      dustHeight = Math.round(rect.height * Math.min(dpr, 1.5));
      dustCanvas.width = Math.max(2, dustWidth);
      dustCanvas.height = Math.max(2, dustHeight);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const elapsedSec = prefersReducedMotion ? 2.5 : (now - startTime) / 1000;
      const normalized = (elapsedSec % LOOP_SECONDS) / LOOP_SECONDS;
      const phase = normalized * Math.PI * 2;
      const lightFlag = isLightRef.current ? 1.0 : 0.0;

      if (gl && program && width > 0 && height > 0) {
        gl.viewport(0, 0, width, height);
        gl.useProgram(program);
        gl.uniform2f(uResolutionLoc, width, height);
        gl.uniform1f(uPhaseLoc, phase);
        gl.uniform1f(uIsLightLoc, lightFlag);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (dustCtx && dustWidth > 0 && dustHeight > 0) {
        dustCtx.clearRect(0, 0, dustWidth, dustHeight);
        if (!isLightRef.current) {
          // Track approximate spotlight center in normalized [0..1] screen coords
          const spotX = 0.5 + 0.34 * Math.cos(phase - 0.45) + 0.08 * Math.sin(phase * 2);
          const spotY = 0.16 - 0.12 * Math.sin(phase + 0.5);
          const fillX = 0.5 - 0.36 * Math.cos(phase + 1.45);
          const fillY = 0.80 - 0.12 * Math.cos(phase);

          const scale = dustWidth / 1280;
          for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            // Seamless modulo wrapping across LOOP_SECONDS
            const px =
              ((m.x + m.vx * normalized * 6.0 + 0.014 * Math.sin(phase + m.phaseOffset)) % 1 +
                1) %
              1;
            const py = ((m.y + m.vy * normalized * 6.0) % 1 + 1) % 1;

            // Keep dead-center clean so typography remains razor-sharp
            const dxCenter = (px - 0.5) * 1.4;
            const dyCenter = (py - 0.5) * 1.8;
            const edgeBias = Math.min(1, Math.hypot(dxCenter, dyCenter));
            if (edgeBias < 0.28) continue;

            // Only illuminate motes drifting inside the soft corner spotlights
            const d1 = Math.hypot((px - spotX) * 1.2, (py - spotY) * 1.6);
            const d2 = Math.hypot((px - fillX) * 1.3, (py - fillY) * 1.6);
            const illum = Math.max(Math.exp(-d1 * d1 * 5.0), Math.exp(-d2 * d2 * 6.0) * 0.7);
            const twinkle = 0.65 + 0.35 * Math.sin(phase * 2.0 + m.phaseOffset);
            const alpha = m.baseAlpha * illum * twinkle * Math.min(1, edgeBias * 1.15);
            if (alpha < 0.015) continue;

            const cx = px * dustWidth;
            const cy = py * dustHeight;
            const r = Math.max(0.6, m.radius * Math.max(0.75, scale));

            const grad = dustCtx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.6);
            grad.addColorStop(0, `rgba(235, 232, 224, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.5, `rgba(210, 208, 202, ${(alpha * 0.38).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(210, 208, 202, 0)');

            dustCtx.fillStyle = grad;
            dustCtx.beginPath();
            dustCtx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
            dustCtx.fill();
          }
        }
      }

      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const handleVisibility = () => {
      cancelAnimationFrame(rafId);
      if (!document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      ro.disconnect();
      if (gl) {
        if (positionBuffer) gl.deleteBuffer(positionBuffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${
        forceDark ? 'bg-[#08080A]' : 'bg-[#ECECEF] dark:bg-[#08080A]'
      } ${className}`}
    >
      <canvas
        ref={glCanvasRef}
        className="absolute inset-0 w-full h-full block"
      />
      <canvas
        ref={dustCanvasRef}
        className="absolute inset-0 w-full h-full block"
      />

      {/* Soft top/bottom edge feathering into adjacent sections */}
      {!isLight && (
        <>
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#08080A]/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#08080A]/65 to-transparent" />
        </>
      )}
    </div>
  );
}
