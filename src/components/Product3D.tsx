import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * ÉTAT D'ANIMATION MUTUEL — écrit par le code piloté au scroll (GSAP ScrollTrigger),
 * lu par la boucle de rendu 3D. Aucune re-rendu React : les valeurs sont lues
 * image par image et lissées (lerp), ce qui rend l'animation fluide et réversible.
 */
export interface ProductAnimState {
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  x: number;
  y: number;
}

interface Product3DProps {
  /** Réf mutable pilotée par le scroll. Le composant ne réagit pas aux re-rendus. */
  anim: { current: ProductAnimState };
  className?: string;
}

/**
 * ============================================================
 *  MODÈLE 3D PROVISOIRE (PLACEHOLDER) — STRICTEMENT TEMPORAIRE
 * ------------------------------------------------------------
 *  Écouteurs Bluetooth génériques + boîtier, construits à 100%
 *  avec des primitives Three.js (sphères, capsules, rounded
 *  boxes). Aucun asset externe téléchargé : aucun risque de
 *  droits de réutilisation, aucune dépense.
 *
 *  POUR REMPLACER PAR LE PRODUIT RÉEL :
 *  → remplacer buildEarbudsModel() par un chargement GLTF
 *    (GLTFLoader) du visuel protège-matelas. L'interface
 *    `anim` et le pilotage au scroll restent identiques :
 *    les transformations (rotY/scale/x/y) s'appliquent à
 *    n'importe quel THREE.Group.
 * ============================================================
 */
function buildEarbudsModel(): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();

  const whitePlastic = new THREE.MeshPhysicalMaterial({
    color: 0xf3f6fc,
    roughness: 0.32,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x16243f, roughness: 0.6, metalness: 0.15 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x5b8cff,
    emissive: 0x2f6bff,
    emissiveIntensity: 0.9,
    roughness: 0.4,
  });

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [whitePlastic, darkMat, accentMat];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Boîtier de recharge
  const caseBody = new THREE.Mesh(track(new RoundedBoxGeometry(1.7, 0.85, 0.62, 4, 0.2)), whitePlastic);
  caseBody.position.y = -0.18;
  caseBody.castShadow = true;
  group.add(caseBody);

  // Joint de fermeture
  const seam = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 0.035, 0.64)), darkMat);
  seam.position.y = 0.12;
  group.add(seam);

  // LED d'état
  const led = new THREE.Mesh(track(new THREE.CircleGeometry(0.05, 24)), accentMat);
  led.position.set(0, -0.1, 0.315);
  group.add(led);

  // Écouteurs (paire)
  const headGeo = track(new THREE.SphereGeometry(0.3, 32, 24));
  const tipGeo = track(new THREE.SphereGeometry(0.17, 24, 18));
  const stemGeo = track(new THREE.CapsuleGeometry(0.085, 0.5, 8, 16));
  const grillGeo = track(new THREE.CircleGeometry(0.13, 24));

  for (const side of [-1, 1]) {
    const bud = new THREE.Group();

    const head = new THREE.Mesh(headGeo, whitePlastic);
    head.scale.set(1, 0.92, 0.82);
    head.castShadow = true;
    bud.add(head);

    const tip = new THREE.Mesh(tipGeo, darkMat);
    tip.position.set(0, 0.05, -0.16);
    tip.scale.set(0.95, 0.95, 1.15);
    bud.add(tip);

    const grill = new THREE.Mesh(grillGeo, darkMat);
    grill.position.set(0, 0.04, -0.28);
    grill.rotation.y = Math.PI;
    bud.add(grill);

    const stem = new THREE.Mesh(stemGeo, whitePlastic);
    stem.position.set(0.06 * side, -0.42, 0.16);
    stem.rotation.x = 0.35;
    stem.rotation.z = -0.18 * side;
    stem.castShadow = true;
    bud.add(stem);

    bud.position.set(0.52 * side, 0.72, 0.05);
    bud.rotation.z = -0.14 * side;
    bud.rotation.y = 0.35 * side;
    group.add(bud);
  }

  return {
    group,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export default function Product3D({ anim, className }: Product3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Fallback bas appareil : pixel ratio 1 + ombres désactivées
    const lowPower =
      (navigator.hardwareConcurrency || 8) < 4 || ((navigator as any).deviceMemory || 8) < 4;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !lowPower,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // WebGL indisponible : le contenu texte reste lisible, le canvas reste vide
      return;
    }
    renderer.setPixelRatio(lowPower ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !lowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.4, 4.1);
    camera.lookAt(0, 0.05, 0);

    // Lumières : clé + contre-jour bleu + remplissage
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2.2, 3, 2.4);
    if (!lowPower) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 10;
    }
    scene.add(key);
    const rim = new THREE.PointLight(0x5b8cff, 2.2, 12);
    rim.position.set(-3, 1.6, -2.5);
    scene.add(rim);
    const fill = new THREE.PointLight(0xbfd4ff, 0.9, 10);
    fill.position.set(2.5, 0.4, 2.5);
    scene.add(fill);

    const { group, dispose: disposeModel } = buildEarbudsModel();
    scene.add(group);

    // Sol ombre portée
    const groundGeo = new THREE.PlaneGeometry(12, 12);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.22 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.85;
    ground.receiveShadow = true;
    scene.add(ground);

    // Redimensionnement (le recul de caméra s'adapte au format mobile)
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 5.4 : 4.1;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Boucle de rendu : lissage (lerp) de l'état piloté par le scroll
    const cur: ProductAnimState = { rotX: 0, rotY: 0, rotZ: 0, scale: 1, x: 0, y: 0 };
    let idle = 0;
    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    }, { threshold: 0 });
    io.observe(host);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.1);
      if (!reduced) idle += dt * 0.15; // légère rotation d'attente (désactivée si reduced-motion)

      const t = anim.current;
      const f = 0.12; // facteur de lissage vers l'état cible piloté par le scroll
      cur.rotX += (t.rotX - cur.rotX) * f;
      cur.rotY += (t.rotY - cur.rotY) * f;
      cur.rotZ += (t.rotZ - cur.rotZ) * f;
      cur.scale += (t.scale - cur.scale) * f;
      cur.x += (t.x - cur.x) * f;
      cur.y += (t.y - cur.y) * f;

      group.rotation.set(cur.rotX, cur.rotY + idle, cur.rotZ);
      group.position.set(cur.x, cur.y, 0);
      group.scale.setScalar(cur.scale);

      if (visible) renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      disposeModel();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
    };
  }, [anim]);

  return <div ref={hostRef} className={className ?? 'relative w-full h-full'} />;
}
