// The shader and staged fire fronts come from the standalone dossier prototype.
(() => {
  const stage = document.querySelector('.finale-stage');
  const canvas = document.querySelector('.finale-cover');
  const evidence = document.querySelector('.finale-evidence');
  const ignition = document.querySelector('.finale-ignition');
  const status = document.querySelector('.finale-prompt');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const localRadii = [0.17, 0.24, 0.20, 0.29, 0.22];
  const maxOrigins = localRadii.length + 1;
  let ignite;

  function setState(state) {
    stage.dataset.state = state;
    canvas.hidden = stage.hasAttribute('data-fallback') || state === 'revealed' || state === 'fading';
    evidence.inert = state !== 'revealed';
    ignition.hidden = status.hidden = state === 'fading';
    ignition.disabled = false;
    const prompts = {
      idle: '点击封纸，点燃卷宗',
      burning: '封纸燃烧中',
      partial: '再点一处，继续点燃',
      revealed: '点击卷宗继续'
    };
    if (state !== 'fading') {
      status.textContent = prompts[state];
      ignition.setAttribute('aria-label', prompts[state]);
    }
  }

  function useFallback(strikes = 0) {
    stage.dataset.fallback = '';
    const reveal = () => {
      stage.style.setProperty('--cover-opacity', 1 - strikes / maxOrigins);
      setState(strikes === maxOrigins ? 'revealed' : strikes ? 'partial' : 'idle');
    };
    ignite = () => {
      strikes += 1;
      reveal();
    };
    reveal();
  }

  ignition.addEventListener('click', async event => {
    if (stage.dataset.state !== 'revealed') {
      ignite(event);
      return;
    }
    setState('fading');
    await evidence.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reducedMotion.matches ? 1200 : 2800,
      easing: 'ease-in-out',
      fill: 'forwards'
    }).finished;
    parent.postMessage({ type: 'dossier-faded' }, '*');
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && !event.altKey && !event.repeat) {
      event.preventDefault();
      parent.postMessage({ type: 'dossier-rewind' }, '*');
    }
  });

  async function start() {
    try {
      const THREE = await import('three');
      startBurn(THREE);
    } catch {
      useFallback();
    }
    ignition.focus({ preventScroll: true });
  }

  function startBurn(THREE) {
    const localDuration = 0.76;
    const localCooldown = 0.38;
    const finalDuration = 1.95;
    const burnSpeed = 0.57;
    const clearMargin = 0.22;
    const origins = [];
    const sizes = new THREE.Vector2(1, 1);

    const uniforms = {
      uSize: { value: sizes },
      uTime: { value: 0 },
      uMotion: { value: 1 },
      uCount: { value: 0 },
      uOrigins: { value: Array.from({ length: maxOrigins }, () => new THREE.Vector4()) },
    };

    // All effects share one signed field. Negative values are already burned away.
    const field = /* glsl */ `
      #define MAX_ORIGINS ${maxOrigins}
      uniform vec2 uSize;
      uniform float uTime;
      uniform float uMotion;
      uniform int uCount;
      uniform vec4 uOrigins[MAX_ORIGINS];

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
                   mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
      }

      vec2 scorch(vec2 p) {
        if (uCount == 0) return vec2(2.0, 0.0);
        float roughness = (noise(p * 12.0) - 0.5) * 0.185
                        + (noise(p * 38.0 + 7.0) - 0.5) * 0.052
                        + (noise(p * 112.0) - 0.5) * 0.017;
        vec2 nearest = vec2(4.0, 0.0);
        for (int i = 0; i < MAX_ORIGINS; i++) {
          if (i >= uCount) break;
          vec4 origin = uOrigins[i];
          float d = length((p - origin.xy) * vec2(1.0, 0.93));
          float spread = smoothstep(0.016, 0.27, origin.z);
          float edge = d - origin.z + spread * roughness;
          if (edge < nearest.x) nearest = vec2(edge, origin.w);
        }
        return nearest;
      }
    `;

    const paperMaterial = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        ${field}
        varying vec2 vPaper;
        void main() {
          vec3 p = vec3((uv - 0.5) * (uSize + 0.16), 0.0);
          vPaper = p.xy;
          float d = scorch(p.xy).x;
          float lip = (d - 0.016) * 32.0;
          float curl = exp(-lip * lip);
          p.z += uMotion * curl * (0.024 + 0.016 * noise(p.xy * 35.0));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        ${field}
        varying vec2 vPaper;
        void main() {
          vec2 p = vPaper;
          float grain = noise(p * 405.0);
          float fibre = noise(p * vec2(77.0, 430.0));
          vec3 paper = vec3(0.992, 0.983, 0.972)
                     - (0.016 * grain + 0.011 * fibre + 0.017 * noise(p * 8.0));
          if (uCount == 0) {
            gl_FragColor = vec4(paper, 1.0);
            return;
          }

          vec2 front = scorch(p);
          float d = front.x;
          if (d > 0.18) {
            gl_FragColor = vec4(paper, 1.0);
            return;
          }
          if (d < -0.18) discard;
          float ashWidth = 0.007 + grain * 0.009;
          float aa = max(fwidth(d) * 0.68, 0.0006);
          float paperAlpha = smoothstep(-aa, aa, d);
          vec3 charColor = mix(vec3(0.115, 0.078, 0.081), vec3(0.36, 0.235, 0.19), grain);
          float stain = 1.0 - smoothstep(ashWidth, ashWidth + 0.025, d);
          paper = mix(paper, vec3(0.64, 0.48, 0.35), stain * 0.63);
          paper = mix(paper, charColor, 1.0 - smoothstep(0.003, ashWidth, d));

          // Follow the front upwards to create tapered, wind-swept tongues.
          float flickerTime = uTime * uMotion;
          float gust = noise(vec2(p.x * 40.0, p.y * 9.0 - flickerTime * 4.1));
          float veil = 0.0;
          for (int i = 1; i <= 4; i++) {
            float stepUp = float(i) * 0.022;
            vec2 base = p - vec2(stepUp * (0.18 + gust * 0.46), stepUp);
            vec2 sourceEdge = scorch(base);
            float tongue = sourceEdge.y * (1.0 - smoothstep(0.005, 0.014 + 0.007 * gust, abs(sourceEdge.x)));
            float height = pow(max(0.0, gust - 0.16) * 1.19, 1.45) * 0.14;
            veil = max(veil, tongue * (1.0 - smoothstep(height * 0.43, height + 0.007, stepUp)));
          }
          veil *= mix(0.56, 1.0, uMotion)
                * smoothstep(0.19, 0.74, noise(p * vec2(57.0, 26.0) - vec2(0, flickerTime * 7.0)));
          float hot = (1.0 - smoothstep(0.001, 0.006, abs(d)))
                    * (0.43 + noise(p * 98.0 + flickerTime * 9.0) * 0.42) * front.y;
          float halo = exp(-abs(d) * 72.0) * 0.15 * front.y;
          vec3 violet = mix(vec3(0.28, 0.31, 0.69), vec3(0.62, 0.49, 0.73), gust);
          vec3 flame = mix(violet, vec3(1.0, 0.53, 0.26), clamp(hot * 1.22, 0.0, 1.0));
          float fireAlpha = clamp(hot + halo + veil * 0.64, 0.0, 0.95);
          float alpha = paperAlpha + fireAlpha * (1.0 - paperAlpha);
          vec3 color = mix(paper * paperAlpha, flame, fireAlpha) / max(alpha, 0.001);
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    const moteGeometry = new THREE.BufferGeometry();
    const moteCount = 125;
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(moteCount * 3), 3));
    moteGeometry.setAttribute('phase', new THREE.BufferAttribute(new Float32Array(moteCount), 1));
    const moteMaterial = new THREE.ShaderMaterial({
      uniforms: { uPixelRatio: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute float phase;
        uniform float uPixelRatio;
        varying float vPhase;
        void main() {
          vPhase = phase;
          gl_PointSize = uPixelRatio * mix(4.2, 1.0, phase);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vPhase;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          p.x += p.y * 0.53;
          float speck = 1.0 - smoothstep(0.19, 0.47, length(p * vec2(1.4, 0.85)));
          vec3 color = mix(vec3(0.79, 0.37, 0.22), vec3(0.26, 0.23, 0.27), smoothstep(0.04, 0.26, vPhase));
          gl_FragColor = vec4(color, speck * (1.0 - vPhase) * 0.82);
        }
      `,
    });

    function setup() {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
      const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
      camera.position.z = 3;
      const scene = new THREE.Scene();
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 125, 85), paperMaterial);
      plane.frustumCulled = false;
      const motes = new THREE.Points(moteGeometry, moteMaterial);
      motes.frustumCulled = false;
      motes.renderOrder = 1;
      scene.add(plane, motes);

      let clock = 0;
      let previous = 0;
      let frame = 0;
      const seeds = Array.from({ length: moteCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        offset: Math.random(),
        drift: Math.random() - 0.45,
        speed: 0.08 + Math.random() * 0.22,
      }));

      function resize() {
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        if (!width || !height) return;
        const ratio = Math.min(devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
        moteMaterial.uniforms.uPixelRatio.value = ratio;
        sizes.set(width, height).divideScalar(Math.min(width, height));
        camera.aspect = width / height;
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(sizes.y / (2 * camera.position.z)));
        camera.updateProjectionMatrix();
        if (stage.dataset.state === 'idle' || stage.dataset.state === 'partial') {
          updateFronts();
          renderer.render(scene, camera);
        }
      }

      function updateMotes() {
        const hotOrigins = uniforms.uOrigins.value.slice(0, origins.length).filter(origin => origin.w > 0.08);
        motes.visible = !reducedMotion.matches && hotOrigins.length > 0;
        if (!motes.visible) return;
        const coordinates = moteGeometry.attributes.position;
        const phases = moteGeometry.attributes.phase;
        for (let i = 0; i < seeds.length; i++) {
          const seed = seeds[i];
          const origin = hotOrigins[i % hotOrigins.length];
          const phase = (clock * 1.35 + seed.offset) % 1;
          const radius = origin.z - phase * burnSpeed / 1.35;
          const x = origin.x + Math.cos(seed.angle) * radius + phase * seed.drift * 0.10;
          const y = origin.y + Math.sin(seed.angle) * radius / 0.93 + phase * seed.speed;
          coordinates.setXYZ(i, x, y, phase * 0.16);
          phases.setX(i, radius > 0.024 ? phase : 1);
        }
        coordinates.needsUpdate = true;
        phases.needsUpdate = true;
      }

      function updateFronts() {
        uniforms.uTime.value = clock;
        uniforms.uMotion.value = reducedMotion.matches ? 0 : 1;
        uniforms.uCount.value = origins.length;
        let cleared = false;
        let active = false;
        for (const [index, origin] of origins.entries()) {
          const x = origin.x * sizes.x;
          const y = origin.y * sizes.y;
          const age = clock - origin.time;
          const farthest = Math.hypot(sizes.x * 0.5 + Math.abs(x), (sizes.y * 0.5 + Math.abs(y)) * 0.93);
          let radius;
          let heat = 1;
          if (origin.final) {
            const progress = Math.min(age / finalDuration, 1);
            const spread = progress * (0.22 + 0.78 * progress);
            radius = THREE.MathUtils.lerp(origin.start, farthest + clearMargin, spread);
            cleared = progress === 1;
          } else {
            const progress = Math.min(age / localDuration, 1);
            radius = THREE.MathUtils.lerp(origin.start, origin.limit, 1 - (1 - progress) ** 2);
            heat = 1 - THREE.MathUtils.smoothstep(age, localDuration * 0.7, localDuration + localCooldown);
          }
          active ||= heat > 0;
          uniforms.uOrigins.value[index].set(x, y, radius, heat);
        }
        return { cleared, active };
      }

      function animate(now) {
        clock += previous ? Math.min((now - previous) / 1000, 0.1) : 0;
        previous = now;
        const { cleared, active } = updateFronts();
        if (cleared) {
          setState('revealed');
          return;
        }
        updateMotes();
        renderer.render(scene, camera);
        if (!active) {
          previous = 0;
          setState('partial');
          return;
        }
        frame = requestAnimationFrame(animate);
      }

      ignite = event => {
        if (origins.length === maxOrigins) return;
        const bounds = ignition.getBoundingClientRect();
        const x = event.detail ? (event.clientX - bounds.left) / bounds.width - 0.5 : 0;
        const y = event.detail ? 0.5 - (event.clientY - bounds.top) / bounds.height : 0;
        const index = origins.length;
        // A repeated strike inside a hole resumes at its existing edge.
        let consumed = 0;
        for (const [previousIndex, previous] of origins.entries()) {
          const distance = Math.hypot((x - previous.x) * sizes.x, (y - previous.y) * sizes.y * 0.93);
          consumed = Math.max(consumed, uniforms.uOrigins.value[previousIndex].z - distance);
        }
        const start = Math.max(0.008, Math.min(0.45, consumed));
        origins.push({
          x, y, time: clock, start,
          final: index === maxOrigins - 1,
          limit: Math.max(localRadii[index] ?? 0, start + 0.065)
        });
        if (stage.dataset.state === 'idle' || stage.dataset.state === 'partial') {
          previous = 0;
          setState('burning');
          frame = requestAnimationFrame(animate);
        }
      };

      const observer = new ResizeObserver(resize);
      canvas.addEventListener('webglcontextlost', () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        if (['idle', 'burning', 'partial'].includes(stage.dataset.state)) useFallback(origins.length);
      }, { once: true });

      motes.visible = false;
      setState('idle');
      resize();
      observer.observe(stage);
    }

    setup();
  }

  start();
})();
