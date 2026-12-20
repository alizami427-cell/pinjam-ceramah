// Fast physical Depth-of-Field + Warm Grade post-processor (1080x1920 4x MSAA sharp foreground + half-res spiral bokeh background)
// Modeled directly on Lemo-Opuscar's core/three/post.js physical CoC math, optimized for SwiftShader CI (~14x faster)
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const cocMatDef = {
  uniforms: {
    tColor: { value: null },
    tDepth: { value: null },
    focus: { value: 2.2 },
    aper: { value: 7.0 },
    maxCoc: { value: 12.0 },
    near: { value: 0.1 },
    far: { value: 25.0 },
  },
  vertexShader: VERT,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv;
    uniform sampler2D tColor, tDepth;
    uniform float focus, aper, maxCoc, near, far;
    void main() {
      float d = texture2D(tDepth, vUv).x;
      float z = -perspectiveDepthToViewZ(d, near, far);
      float c = clamp(aper * (1.0 / focus - 1.0 / z), -maxCoc, maxCoc);
      vec3 col = texture2D(tColor, vUv).rgb;
      gl_FragColor = vec4(col, c);
    }
  `,
};

const gatherMatDef = {
  uniforms: {
    tIn: { value: null },
    res: { value: new THREE.Vector2(540, 960) },
    maxCoc: { value: 12.0 },
  },
  vertexShader: VERT,
  fragmentShader: `
    varying vec2 vUv;
    uniform sampler2D tIn;
    uniform vec2 res;
    uniform float maxCoc;
    void main() {
      vec4 c0 = texture2D(tIn, vUv);
      float a0 = abs(c0.a);
      if (maxCoc < 0.5) { gl_FragColor = vec4(c0.rgb, 1.0); return; }
      vec3 acc = c0.rgb / (a0 * a0 + 1.0);
      float wsum = 1.0 / (a0 * a0 + 1.0);
      const int N = 28;
      for (int i = 0; i < N; i++) {
        float r = maxCoc * sqrt((float(i) + 0.5) / float(N));
        float th = float(i) * 2.3999632;
        vec2 off = vec2(cos(th), sin(th)) * r / res;
        vec4 s = texture2D(tIn, vUv + off);
        float sa = abs(s.a);
        if (s.a > c0.a) sa = min(sa, max(a0, 0.0));
        float w = smoothstep(r - 1.5, r + 0.6, sa) / (sa * sa + 1.0);
        acc += s.rgb * w;
        wsum += w;
      }
      gl_FragColor = vec4(acc / wsum, 1.0);
    }
  `,
};

const compMatDef = {
  uniforms: {
    tFull: { value: null },
    tDepth: { value: null },
    tBokeh: { value: null },
    focus: { value: 2.2 },
    aper: { value: 7.0 },
    maxCoc: { value: 12.0 },
    near: { value: 0.1 },
    far: { value: 25.0 },
    vigAmt: { value: 0.22 },
    warm: { value: 0.26 },
    contrast: { value: 0.06 },
    sat: { value: 1.05 },
  },
  vertexShader: VERT,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv;
    uniform sampler2D tFull, tDepth, tBokeh;
    uniform float focus, aper, maxCoc, near, far, vigAmt, warm, contrast, sat;

    vec3 aces(vec3 x) {
      x *= 1.05;
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }
    vec3 toSRGB(vec3 c) {
      return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
    }

    void main() {
      float d = texture2D(tDepth, vUv).x;
      float z = -perspectiveDepthToViewZ(d, near, far);
      float coc = abs(clamp(aper * (1.0 / focus - 1.0 / z), -maxCoc, maxCoc));

      vec3 sharp = texture2D(tFull, vUv).rgb;
      vec3 blur = texture2D(tBokeh, vUv).rgb;
      float blend = smoothstep(0.55, 2.8, coc);
      vec3 col = mix(sharp, blur, blend);

      // Cozy warm warkop grade & soft vignette
      vec2 dv = vUv - 0.5;
      dv.x *= 0.85;
      float v = 1.0 - vigAmt * smoothstep(0.30, 0.85, length(dv));
      col *= v;
      col *= mix(vec3(1.0), vec3(1.06, 1.0, 0.90), warm);
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, sat);
      col = col * (1.0 + contrast) / (1.0 + contrast * col / (col + 0.6));

      col = toSRGB(aces(col));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export function makeFastDof(renderer, scene, camera, w, h) {
  const hw = Math.max(2, Math.floor(w / 2));
  const hh = Math.max(2, Math.floor(h / 2));

  const rtFull = new THREE.WebGLRenderTarget(w, h, {
    samples: 4,
    type: THREE.HalfFloatType,
    depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType),
  });
  const rtCoc = new THREE.WebGLRenderTarget(hw, hh, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const rtBokeh = new THREE.WebGLRenderTarget(hw, hh, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });

  const cocQuad = new FullScreenQuad(new THREE.ShaderMaterial(cocMatDef));
  const gatherQuad = new FullScreenQuad(new THREE.ShaderMaterial(gatherMatDef));
  const compQuad = new FullScreenQuad(new THREE.ShaderMaterial(compMatDef));
  gatherQuad.material.uniforms.res.value.set(hw, hh);

  const dof = { focus: 2.2, aper: 7.0, maxCoc: 11.0 };

  function render() {
    // 1. Render crisp 4x MSAA full-res scene + depth
    renderer.setRenderTarget(rtFull);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Half-res CoC pass
    const cu = cocQuad.material.uniforms;
    cu.tColor.value = rtFull.texture;
    cu.tDepth.value = rtFull.depthTexture;
    cu.focus.value = dof.focus;
    cu.aper.value = dof.aper;
    cu.maxCoc.value = dof.maxCoc;
    cu.near.value = camera.near;
    cu.far.value = camera.far;
    renderer.setRenderTarget(rtCoc);
    cocQuad.render(renderer);

    // 3. Half-res 28-tap golden-spiral bokeh gather (radius halved for half-res grid)
    const gu = gatherQuad.material.uniforms;
    gu.tIn.value = rtCoc.texture;
    gu.maxCoc.value = dof.maxCoc * 0.55;
    renderer.setRenderTarget(rtBokeh);
    gatherQuad.render(renderer);

    // 4. Full-res composite + warm warkop tone-map to screen
    const fu = compQuad.material.uniforms;
    fu.tFull.value = rtFull.texture;
    fu.tDepth.value = rtFull.depthTexture;
    fu.tBokeh.value = rtBokeh.texture;
    fu.focus.value = dof.focus;
    fu.aper.value = dof.aper;
    fu.maxCoc.value = dof.maxCoc;
    fu.near.value = camera.near;
    fu.far.value = camera.far;
    renderer.setRenderTarget(null);
    compQuad.render(renderer);
  }

  return { dof, render };
}
