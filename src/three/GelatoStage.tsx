import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { FLAVOR_CONCEPTS } from '../data/presentationData';
import type { FlavorId, TubIdentityId } from '../data/presentationData';
import { buildGelatoTub } from './GelatoTubModel';
import type { GelatoTubParts } from './GelatoTubModel';
import {
  createBodyWrapTexture,
  createContactShadowTexture,
  createGelatoSurfaceTexture,
  createLidTopTexture,
} from './tubTextures';

export interface StageTargetState {
  sceneIndex: number; // 0..7
  tubX: number;
  tubY: number;
  tubZ: number;
  tubRotY: number;
  tubRotX: number;
  tubScale: number;
  lidLift: number;
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  opacity: number;
  identityA: TubIdentityId;
  identityB: TubIdentityId;
  identityMix: number;
  flavorId: FlavorId;
  ensembleProgress: number; // 0..1 for Scene 08 multi-tub showcase
  ensembleOrbit: number;
  spotlightWarmth: number; // 0..1
}

interface GelatoStageProps {
  targetRef: MutableRefObject<StageTargetState>;
  reducedMotion: boolean;
}

const RIM_COLORS: Record<TubIdentityId, number> = {
  ivory: 0xf6f1e8,
  lamiz: 0x26201c,
  sable: 0xede4d5,
  verdant: 0x1a3329,
};

// Pre-allocated scratch helpers for zero-GC render loop
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _lookTarget = new THREE.Vector3();

export function GelatoStage({ targetRef, reducedMotion }: GelatoStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL from GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let canvas: HTMLCanvasElement;
    let envRT: THREE.WebGLRenderTarget;
    let bodyTextures: Record<TubIdentityId, THREE.CanvasTexture>;
    let lidTextures: Record<TubIdentityId, THREE.CanvasTexture>;
    let flavorTextures: Record<FlavorId, THREE.CanvasTexture>;
    let contactShadowTex: THREE.CanvasTexture;
    let heroTub: GelatoTubParts;
    let stageGroup: THREE.Group;
    let shadowGeo: THREE.PlaneGeometry;
    let shadowMat: THREE.MeshBasicMaterial;
    let companionTubs: Array<{ id: Exclude<TubIdentityId, 'ivory'>; tub: GelatoTubParts }>;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });

      canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      container.appendChild(canvas);

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(
        container.clientWidth || window.innerWidth,
        container.clientHeight || window.innerHeight,
      );

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(
        34,
        (container.clientWidth || window.innerWidth) /
          (container.clientHeight || window.innerHeight),
        0.1,
        50,
      );
      camera.position.set(0, 1.3, 6.2);

      // Studio environment reflections
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();

      // 3-Point Studio Lighting Rig
      const hemiLight = new THREE.HemisphereLight(0xfff9f0, 0xb8a898, 1.15);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff2e0, 1.85);
      keyLight.position.set(3.8, 5.6, 4.4);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 20;
        keyLight.shadow.camera.left = -4;
        keyLight.shadow.camera.right = 4;
        keyLight.shadow.camera.top = 4;
        keyLight.shadow.camera.bottom = -4;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xf6efe4, 1.05);
      rimLight.position.set(-4.0, 3.2, -3.5);
      scene.add(rimLight);

      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const softboxLeft = new THREE.RectAreaLight(0xfff6ea, 1.4, 3.2, 4.0);
        softboxLeft.position.set(-4.2, 2.4, 2.5);
        softboxLeft.lookAt(0, 0.8, 0);
        scene.add(softboxLeft);
      }

      // Generate all procedural textures upfront
      const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      bodyTextures = {
        ivory: createBodyWrapTexture('ivory', maxAnisotropy),
        lamiz: createBodyWrapTexture('lamiz', maxAnisotropy),
        sable: createBodyWrapTexture('sable', maxAnisotropy),
        verdant: createBodyWrapTexture('verdant', maxAnisotropy),
      };
      lidTextures = {
        ivory: createLidTopTexture('ivory', maxAnisotropy),
        lamiz: createLidTopTexture('lamiz', maxAnisotropy),
        sable: createLidTopTexture('sable', maxAnisotropy),
        verdant: createLidTopTexture('verdant', maxAnisotropy),
      };

      flavorTextures = {} as Record<FlavorId, THREE.CanvasTexture>;
      FLAVOR_CONCEPTS.forEach((f) => {
        flavorTextures[f.id] = createGelatoSurfaceTexture(
          f.swatchColors.base,
          f.swatchColors.fleck,
          f.swatchColors.ribbon,
          maxAnisotropy,
        );
      });

      contactShadowTex = createContactShadowTexture();

      // Hero Tub
      heroTub = buildGelatoTub(bodyTextures.ivory, lidTextures.ivory, flavorTextures.vanilla);
      stageGroup = new THREE.Group();
      stageGroup.add(heroTub.root);
      scene.add(stageGroup);

      shadowGeo = new THREE.PlaneGeometry(3.2, 3.2);
      shadowGeo.rotateX(-Math.PI / 2);
      shadowMat = new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.45,
      });
      const heroShadow = new THREE.Mesh(shadowGeo, shadowMat);
      heroShadow.position.y = -0.02;
      heroTub.root.add(heroShadow);

      // Companion Tubs for Scene 08 Ensemble (Identity A, B, C)
      const companionIds: Array<Exclude<TubIdentityId, 'ivory'>> = ['lamiz', 'sable', 'verdant'];
      companionTubs = companionIds.map((id) => {
        const tub = buildGelatoTub(bodyTextures[id], lidTextures[id], flavorTextures.pistachio);
        tub.rimMat.color.setHex(RIM_COLORS[id]);
        tub.lidSkirtMat.color.setHex(RIM_COLORS[id]);
        const cShadow = new THREE.Mesh(shadowGeo, shadowMat);
        cShadow.position.y = -0.02;
        tub.root.add(cShadow);
        tub.root.visible = false;
        stageGroup.add(tub.root);
        return { id, tub };
      });

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    } catch (err) {
      console.error('WebGL initialization failed, falling back to 2D stage:', err);
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
      setWebglFailed(true);
      return;
    }

    // Current interpolated state
    const cur = {
      tubX: targetRef.current.tubX,
      tubY: targetRef.current.tubY,
      tubZ: targetRef.current.tubZ,
      tubRotY: targetRef.current.tubRotY,
      tubRotX: targetRef.current.tubRotX,
      tubScale: targetRef.current.tubScale,
      lidLift: targetRef.current.lidLift,
      camX: targetRef.current.camX,
      camY: targetRef.current.camY,
      camZ: targetRef.current.camZ,
      lookX: targetRef.current.lookX,
      lookY: targetRef.current.lookY,
      identityMix: targetRef.current.identityMix,
      ensembleProgress: targetRef.current.ensembleProgress,
      ensembleOrbit: targetRef.current.ensembleOrbit,
      pointerX: 0,
      pointerY: 0,
    };

    let activeIdentityA: TubIdentityId = 'ivory';
    let activeIdentityB: TubIdentityId = 'ivory';
    let activeFlavor: FlavorId = 'vanilla';
    let contextLost = false;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      cur.pointerX = nx * 0.14;
      cur.pointerY = ny * 0.06;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const clockStart = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = (now - clockStart) / 1000;

      const t = targetRef.current;
      const dampLambda = reducedMotion ? 24 : 6.5;

      // Mobile responsive lateral adjustment so tub never overlaps text column awkwardly
      const isNarrow = window.innerWidth < 768;
      const targetTubX = isNarrow ? t.tubX * 0.15 : t.tubX;
      const targetTubScale = isNarrow ? t.tubScale * 0.78 : t.tubScale;

      cur.tubX = THREE.MathUtils.damp(cur.tubX, targetTubX, dampLambda, dt);
      cur.tubY = THREE.MathUtils.damp(cur.tubY, t.tubY, dampLambda, dt);
      cur.tubZ = THREE.MathUtils.damp(cur.tubZ, t.tubZ, dampLambda, dt);
      cur.tubRotY = THREE.MathUtils.damp(cur.tubRotY, t.tubRotY, dampLambda, dt);
      cur.tubRotX = THREE.MathUtils.damp(cur.tubRotX, t.tubRotX, dampLambda, dt);
      cur.tubScale = THREE.MathUtils.damp(cur.tubScale, targetTubScale, dampLambda, dt);
      cur.lidLift = THREE.MathUtils.damp(cur.lidLift, t.lidLift, dampLambda, dt);

      cur.camX = THREE.MathUtils.damp(cur.camX, t.camX, dampLambda, dt);
      cur.camY = THREE.MathUtils.damp(cur.camY, t.camY, dampLambda, dt);
      cur.camZ = THREE.MathUtils.damp(cur.camZ, isNarrow ? t.camZ + 1.15 : t.camZ, dampLambda, dt);
      cur.lookX = THREE.MathUtils.damp(cur.lookX, isNarrow ? t.lookX * 0.2 : t.lookX, dampLambda, dt);
      cur.lookY = THREE.MathUtils.damp(cur.lookY, t.lookY, dampLambda, dt);

      cur.identityMix = THREE.MathUtils.damp(cur.identityMix, t.identityMix, 8, dt);
      cur.ensembleProgress = THREE.MathUtils.damp(cur.ensembleProgress, t.ensembleProgress, 5.5, dt);
      cur.ensembleOrbit = THREE.MathUtils.damp(cur.ensembleOrbit, t.ensembleOrbit, 4.5, dt);

      // Update textures when identity pair changes
      if (t.identityA !== activeIdentityA) {
        activeIdentityA = t.identityA;
        heroTub.bodyWrapMat.map = bodyTextures[activeIdentityA];
        heroTub.lidTopMat.map = lidTextures[activeIdentityA];
      }
      if (t.identityB !== activeIdentityB) {
        activeIdentityB = t.identityB;
        heroTub.bodyMorphUniforms.uMapB.value = bodyTextures[activeIdentityB];
        heroTub.lidMorphUniforms.uMapB.value = lidTextures[activeIdentityB];
      }

      heroTub.bodyMorphUniforms.uMix.value = cur.identityMix;
      heroTub.lidMorphUniforms.uMix.value = cur.identityMix;

      // Smoothly interpolate rim & lid skirt colors between active identities
      _colorA.setHex(RIM_COLORS[activeIdentityA]);
      _colorB.setHex(RIM_COLORS[activeIdentityB]);
      _colorA.lerp(_colorB, cur.identityMix);
      heroTub.rimMat.color.copy(_colorA);
      heroTub.lidSkirtMat.color.copy(_colorA);

      // Update gelato interior flavor texture when changed
      if (t.flavorId !== activeFlavor) {
        activeFlavor = t.flavorId;
        heroTub.gelatoMat.map = flavorTextures[activeFlavor];
        heroTub.gelatoMat.needsUpdate = true;
      }

      // Subtle floating hover breath
      const floatY = reducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.025;
      const pointerRotY = reducedMotion ? 0 : cur.pointerX;
      const pointerRotX = reducedMotion ? 0 : cur.pointerY;

      // Apply Hero Tub Transform
      heroTub.root.position.set(cur.tubX, cur.tubY + floatY, cur.tubZ);
      heroTub.root.rotation.set(cur.tubRotX + pointerRotX, cur.tubRotY + pointerRotY, 0);
      heroTub.root.scale.setScalar(cur.tubScale);

      // Lid separation & gentle hover tilt
      heroTub.lidGroup.position.y = cur.lidLift;
      heroTub.lidGroup.rotation.z = cur.lidLift * 0.09;
      heroTub.lidGroup.rotation.x = cur.lidLift * -0.05;

      // Scene 08 Multi-Tub Ensemble Choreography
      const ep = cur.ensembleProgress;
      const ensembleOffsets = [
        { x: -2.05, z: -0.45, rotY: 0.35 },
        { x: 2.05, z: -0.45, rotY: -0.35 },
        { x: 0.0, z: -1.45, rotY: 0.0 },
      ];
      companionTubs.forEach((item, idx) => {
        if (ep <= 0.02) {
          item.tub.root.visible = false;
          return;
        }
        item.tub.root.visible = true;
        const cfg = ensembleOffsets[idx];
        const spread = isNarrow ? 0.65 : 1.0;
        const enterY = THREE.MathUtils.lerp(-2.2, cur.tubY + floatY * (idx % 2 === 0 ? 1 : -1), ep);
        item.tub.root.position.set(
          cfg.x * spread * ep,
          enterY,
          cfg.z * ep,
        );
        item.tub.root.rotation.set(
          0.08,
          cfg.rotY + cur.ensembleOrbit * 0.45 + elapsed * (reducedMotion ? 0 : 0.12),
          0,
        );
        item.tub.root.scale.setScalar(cur.tubScale * 0.92 * ep);
      });

      // Stage orbit in Scene 08
      stageGroup.rotation.y = ep * (cur.ensembleOrbit * 0.35);

      camera.position.set(cur.camX, cur.camY, cur.camZ);
      _lookTarget.set(cur.lookX, cur.lookY, 0);
      camera.lookAt(_lookTarget);

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      heroTub.dispose();
      companionTubs.forEach((c) => c.tub.dispose());
      shadowGeo.dispose();
      shadowMat.dispose();
      contactShadowTex.dispose();
      Object.values(bodyTextures).forEach((tex) => tex.dispose());
      Object.values(lidTextures).forEach((tex) => tex.dispose());
      Object.values(flavorTextures).forEach((tex) => tex.dispose());
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [targetRef, reducedMotion]);

  if (webglFailed) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="relative flex h-64 w-52 flex-col items-center justify-end rounded-b-[28px] border border-[#30251F]/15 bg-[#F4EFE5] pb-8 shadow-xl">
          <div className="absolute -top-4 h-7 w-56 rounded-full border border-[#30251F]/15 bg-[#F6F1E8]" />
          <span className="font-en-serif text-xl tracking-wide text-[#30251F]">ATELIER</span>
          <span className="font-en-sans mt-1 text-[11px] tracking-[0.2em] text-[#A99B89]">
            100G ARTISAN VESSEL
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
