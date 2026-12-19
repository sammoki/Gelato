import * as THREE from 'three';

export interface MorphMaterialUniforms {
  uMapB: { value: THREE.Texture };
  uMix: { value: number };
}

export interface GelatoTubParts {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  lidGroup: THREE.Group;
  gelatoMesh: THREE.Mesh;
  bodyWrapMat: THREE.MeshStandardMaterial;
  bodyMorphUniforms: MorphMaterialUniforms;
  lidTopMat: THREE.MeshStandardMaterial;
  lidMorphUniforms: MorphMaterialUniforms;
  rimMat: THREE.MeshStandardMaterial;
  lidSkirtMat: THREE.MeshStandardMaterial;
  gelatoMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

function attachMorphShader(
  material: THREE.MeshStandardMaterial,
  uniforms: MorphMaterialUniforms,
  verticalWipe = true,
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMapB = uniforms.uMapB;
    shader.uniforms.uMix = uniforms.uMix;

    shader.fragmentShader =
      `
      uniform sampler2D uMapB;
      uniform float uMix;
      ` + shader.fragmentShader;

    const wipeExpr = verticalWipe
      ? `smoothstep(clamp(uMix * 1.3 - 0.15, 0.0, 1.0) - 0.12, clamp(uMix * 1.3 - 0.15, 0.0, 1.0) + 0.12, 1.0 - vMapUv.y)`
      : `smoothstep(clamp(uMix * 1.3 - 0.15, 0.0, 1.0) - 0.15, clamp(uMix * 1.3 - 0.15, 0.0, 1.0) + 0.15, vMapUv.x)`;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #ifdef USE_MAP
        vec4 sampledA = texture2D( map, vMapUv );
        vec4 sampledB = texture2D( uMapB, vMapUv );
        float mixAlpha = uMix <= 0.001 ? 0.0 : (uMix >= 0.999 ? 1.0 : ${wipeExpr});
        vec4 sampledDiffuseColor = mix(sampledA, sampledB, mixAlpha);
        diffuseColor *= sampledDiffuseColor;
      #endif
      `,
    );
  };
  material.customProgramCacheKey = () => (verticalWipe ? 'tub-morph-v' : 'tub-morph-lid');
}

/**
 * Builds an authentic 100g Italian artisan paper ice cream tub (Lathe + Torus + Gelato fill)
 * Preserves cylindrical paper body, thick rolled upper rim, matching separate lid, matte ivory paper surface.
 */
export function buildGelatoTub(
  initialBodyTex: THREE.Texture,
  initialLidTex: THREE.Texture,
  initialGelatoTex: THREE.Texture,
): GelatoTubParts {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const lidGroup = new THREE.Group();
  root.add(bodyGroup);
  root.add(lidGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Physical 100g tub proportions (bottom-center pivot at y = 0)
  const bottomR = 0.86;
  const topR = 1.04;
  const height = 1.42;

  // 1. Outer cylindrical tapered paper wall (Open-ended so UV wraps cleanly 360°)
  const outerGeo = new THREE.CylinderGeometry(topR, bottomR, height, 72, 1, true);
  outerGeo.translate(0, height / 2, 0);
  // Rotate so u = 0.5 faces +Z camera
  outerGeo.rotateY(Math.PI);
  geometries.push(outerGeo);

  const bodyMorphUniforms: MorphMaterialUniforms = {
    uMapB: { value: initialBodyTex },
    uMix: { value: 0 },
  };

  const bodyWrapMat = new THREE.MeshStandardMaterial({
    map: initialBodyTex,
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.55,
  });
  attachMorphShader(bodyWrapMat, bodyMorphUniforms, true);
  materials.push(bodyWrapMat);

  const outerMesh = new THREE.Mesh(outerGeo, bodyWrapMat);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  bodyGroup.add(outerMesh);

  // 2. Inner matte ivory paper liner wall + recessed interior floor
  const innerPoints = [
    new THREE.Vector2(0, 0.08),
    new THREE.Vector2(bottomR - 0.03, 0.08),
    new THREE.Vector2(topR - 0.03, height - 0.01),
  ];
  const innerGeo = new THREE.LatheGeometry(innerPoints, 64);
  geometries.push(innerGeo);

  const paperInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe5,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  materials.push(paperInteriorMat);

  const innerMesh = new THREE.Mesh(innerGeo, paperInteriorMat);
  innerMesh.receiveShadow = true;
  bodyGroup.add(innerMesh);

  // 3. Thick rolled upper paper rim
  const rimGeo = new THREE.TorusGeometry(topR - 0.005, 0.046, 28, 72);
  rimGeo.rotateX(Math.PI / 2);
  rimGeo.translate(0, height - 0.01, 0);
  geometries.push(rimGeo);

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf6f1e8,
    roughness: 0.78,
    metalness: 0.0,
    envMapIntensity: 0.65,
  });
  materials.push(rimMat);

  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  bodyGroup.add(rimMesh);

  // 4. Recessed bottom foot ring & base disc
  const footRingGeo = new THREE.TorusGeometry(bottomR - 0.015, 0.025, 18, 64);
  footRingGeo.rotateX(Math.PI / 2);
  footRingGeo.translate(0, 0.025, 0);
  geometries.push(footRingGeo);

  const footMesh = new THREE.Mesh(footRingGeo, rimMat);
  footMesh.castShadow = true;
  bodyGroup.add(footMesh);

  const baseDiscGeo = new THREE.CircleGeometry(bottomR - 0.02, 48);
  baseDiscGeo.rotateX(Math.PI / 2);
  baseDiscGeo.translate(0, 0.04, 0);
  geometries.push(baseDiscGeo);
  const baseDisc = new THREE.Mesh(baseDiscGeo, paperInteriorMat);
  bodyGroup.add(baseDisc);

  // 5. Artisanal gelato filling inside the tub (organic sculpted wavy dome)
  const gelatoGeo = new THREE.CylinderGeometry(topR - 0.045, bottomR - 0.05, 1.12, 64, 8, false);
  const posAttr = gelatoGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    // Only sculpt top cap vertices
    if (y > 0.5) {
      const r = Math.sqrt(x * x + z * z);
      const angle = Math.atan2(z, x);
      const swirl =
        Math.sin(angle * 3 + r * 4.5) * 0.032 * (1 - r * 0.35) +
        Math.cos(r * 6.0) * 0.024;
      posAttr.setY(i, y + swirl + (1 - r) * 0.04);
    }
  }
  gelatoGeo.computeVertexNormals();
  gelatoGeo.translate(0, 0.66, 0);
  geometries.push(gelatoGeo);

  const gelatoMat = new THREE.MeshPhysicalMaterial({
    map: initialGelatoTex,
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.22,
    clearcoatRoughness: 0.45,
    envMapIntensity: 0.7,
  });
  materials.push(gelatoMat);

  const gelatoMesh = new THREE.Mesh(gelatoGeo, gelatoMat);
  gelatoMesh.receiveShadow = true;
  bodyGroup.add(gelatoMesh);

  // 6. Matching Separate Paper Lid (seated cleanly on top rim at y = height)
  const lidRadius = topR + 0.052;
  const lidSkirtHeight = 0.23;

  const lidSkirtMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe5,
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.55,
    side: THREE.DoubleSide,
  });
  materials.push(lidSkirtMat);

  const lidSkirtGeo = new THREE.CylinderGeometry(lidRadius, lidRadius + 0.008, lidSkirtHeight, 72, 1, true);
  lidSkirtGeo.translate(0, height - 0.03, 0);
  geometries.push(lidSkirtGeo);

  const lidSkirtMesh = new THREE.Mesh(lidSkirtGeo, lidSkirtMat);
  lidSkirtMesh.castShadow = true;
  lidSkirtMesh.receiveShadow = true;
  lidGroup.add(lidSkirtMesh);

  // Lower rolled skirt bead of the lid
  const lidBottomBeadGeo = new THREE.TorusGeometry(lidRadius + 0.006, 0.022, 18, 72);
  lidBottomBeadGeo.rotateX(Math.PI / 2);
  lidBottomBeadGeo.translate(0, height - 0.03 - lidSkirtHeight / 2, 0);
  geometries.push(lidBottomBeadGeo);
  const lidBottomBead = new THREE.Mesh(lidBottomBeadGeo, lidSkirtMat);
  lidGroup.add(lidBottomBead);

  // Upper rolled lid perimeter rim
  const lidTopBeadGeo = new THREE.TorusGeometry(lidRadius - 0.005, 0.034, 22, 72);
  lidTopBeadGeo.rotateX(Math.PI / 2);
  lidTopBeadGeo.translate(0, height - 0.03 + lidSkirtHeight / 2, 0);
  geometries.push(lidTopBeadGeo);
  const lidTopBead = new THREE.Mesh(lidTopBeadGeo, lidSkirtMat);
  lidTopBead.castShadow = true;
  lidGroup.add(lidTopBead);

  // Recessed circular branded top lid disc
  const lidMorphUniforms: MorphMaterialUniforms = {
    uMapB: { value: initialLidTex },
    uMix: { value: 0 },
  };
  const lidTopMat = new THREE.MeshStandardMaterial({
    map: initialLidTex,
    roughness: 0.85,
    metalness: 0.02,
    envMapIntensity: 0.55,
  });
  attachMorphShader(lidTopMat, lidMorphUniforms, false);
  materials.push(lidTopMat);

  const lidDiscGeo = new THREE.CircleGeometry(lidRadius - 0.015, 72);
  lidDiscGeo.rotateX(-Math.PI / 2);
  lidDiscGeo.translate(0, height - 0.03 + lidSkirtHeight / 2 - 0.015, 0);
  geometries.push(lidDiscGeo);

  const lidDiscMesh = new THREE.Mesh(lidDiscGeo, lidTopMat);
  lidDiscMesh.receiveShadow = true;
  lidGroup.add(lidDiscMesh);

  return {
    root,
    bodyGroup,
    lidGroup,
    gelatoMesh,
    bodyWrapMat,
    bodyMorphUniforms,
    lidTopMat,
    lidMorphUniforms,
    rimMat,
    lidSkirtMat,
    gelatoMat,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
