import { useEffect, useRef } from 'react';
import type { PaymentMethod } from '../../types/store';

interface HeroThreeSceneProps {
  mode: PaymentMethod;
  onReady: () => void;
  onUnavailable: () => void;
}

/**
 * Lightweight, async-loaded Three.js scene visualizing Arsh Tech's core idea:
 * Cash mode = one unified indigo-gold payment monolith.
 * Credit mode = smooth 3D separation into 1 Gold deposit block (25%) + 4 Indigo installment blocks.
 */
export default function HeroThreeScene({ mode, onReady, onUnavailable }: HeroThreeSceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<PaymentMethod>(mode);
  modeRef.current = mode;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let cleanupFn: (() => void) | undefined;

    import('three')
      .then((THREE) => {
        if (disposed || !container) return;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          });
        } catch {
          onUnavailable();
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
        camera.position.set(0, 0.65, 8.8);
        camera.lookAt(0, 0, 0);

        // Studio lighting calibrated for Royal Indigo & Warm Gold materials
        const hemi = new THREE.HemisphereLight(0xf6f7ff, 0x26244f, 2.2);
        scene.add(hemi);

        const keyLight = new THREE.DirectionalLight(0xfffaf0, 3.1);
        keyLight.position.set(3.8, 5.2, 5.5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x7c7aff, 1.8);
        rimLight.position.set(-4.5, 2.0, -3.5);
        scene.add(rimLight);

        const goldFill = new THREE.PointLight(0xffcf48, 4.2, 12, 2);
        goldFill.position.set(2.4, -1.2, 3.6);
        scene.add(goldFill);

        // Build beveled slab geometry helper
        function makeBeveledBlock(w: number, h: number, d: number, r = 0.08) {
          const shape = new THREE.Shape();
          const hw = w / 2 - r;
          const hh = h / 2 - r;
          shape.moveTo(-hw, -h / 2);
          shape.lineTo(hw, -h / 2);
          shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
          shape.lineTo(w / 2, hh);
          shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
          shape.lineTo(-hw, h / 2);
          shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
          shape.lineTo(-w / 2, -hh);
          shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: d,
            bevelEnabled: true,
            bevelSize: 0.035,
            bevelThickness: 0.035,
            bevelSegments: 3,
            curveSegments: 12,
          });
          geo.center();
          return geo;
        }

        const rig = new THREE.Group();
        scene.add(rig);

        // Subtle architectural plinth ring underneath
        const ringGeo = new THREE.RingGeometry(1.7, 1.76, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x2c2b7c,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = -1.42;
        rig.add(ring);

        const outerRingGeo = new THREE.RingGeometry(2.15, 2.18, 64);
        const outerRingMat = new THREE.MeshBasicMaterial({
          color: 0xffc20e,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        });
        const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.y = -1.43;
        rig.add(outerRing);

        // Materials
        const goldMat = new THREE.MeshPhysicalMaterial({
          color: 0xffc20e,
          metalness: 0.42,
          roughness: 0.24,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
        });

        const indigoShades = [0x2c2b7c, 0x353492, 0x403fa8, 0x4f4ebe];
        const indigoMats = indigoShades.map(
          (hex) =>
            new THREE.MeshPhysicalMaterial({
              color: hex,
              metalness: 0.28,
              roughness: 0.28,
              clearcoat: 0.72,
              clearcoatRoughness: 0.18,
            })
        );

        const trimMat = new THREE.MeshStandardMaterial({
          color: 0xffd552,
          metalness: 0.6,
          roughness: 0.28,
        });

        // 5 slabs: 1 Gold deposit (right/start in RTL viewer perspective) + 4 Indigo installments
        const depositGeo = makeBeveledBlock(0.56, 1.95, 1.16, 0.08);
        const instGeo = makeBeveledBlock(0.42, 1.78, 1.06, 0.07);
        const stripeGeo = new THREE.BoxGeometry(0.46, 0.06, 1.14);

        const blocks: InstanceType<typeof THREE.Group>[] = [];

        // Index 0: Gold Deposit Block
        const depositGroup = new THREE.Group();
        const depositMesh = new THREE.Mesh(depositGeo, goldMat);
        depositGroup.add(depositMesh);
        rig.add(depositGroup);
        blocks.push(depositGroup);

        // Indices 1..4: Indigo Installment Blocks
        for (let i = 0; i < 4; i++) {
          const g = new THREE.Group();
          const mesh = new THREE.Mesh(instGeo, indigoMats[i]);
          const stripe = new THREE.Mesh(stripeGeo, trimMat);
          stripe.position.y = 0.74;
          g.add(mesh);
          g.add(stripe);
          rig.add(g);
          blocks.push(g);
        }

        // Target positions for Cash (locked monolith) vs Credit (split deposit + 4 installments)
        const cashX = [0.98, 0.45, -0.03, -0.51, -0.99];
        const creditX = [1.85, 0.88, 0.02, -0.84, -1.7];

        let splitProgress = modeRef.current === 'credit' ? 1 : 0;
        let pointerX = 0;
        let pointerY = 0;
        let isVisible = true;

        container.appendChild(renderer.domElement);

        const resize = () => {
          const rect = container.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          renderer.setSize(rect.width, rect.height, false);
          camera.aspect = rect.width / rect.height;
          camera.position.z = camera.aspect < 1.2 ? 10.6 : 8.8;
          camera.updateProjectionMatrix();
        };

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);
        resize();

        const visibilityObserver = new IntersectionObserver(([entry]) => {
          isVisible = Boolean(entry?.isIntersecting);
        });
        visibilityObserver.observe(container);

        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerType === 'touch') return;
          const rect = container.getBoundingClientRect();
          pointerX = (event.clientX - rect.left) / rect.width - 0.5;
          pointerY = (event.clientY - rect.top) / rect.height - 0.5;
        };
        const onPointerLeave = () => {
          pointerX = 0;
          pointerY = 0;
        };

        container.addEventListener('pointermove', onPointerMove);
        container.addEventListener('pointerleave', onPointerLeave);

        const onContextLost = (event: Event) => {
          event.preventDefault();
          cancelAnimationFrame(frameId);
          onUnavailable();
        };
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);

        const animate = (timeMs: number) => {
          frameId = requestAnimationFrame(animate);
          if (!isVisible || document.hidden) return;

          const targetSplit = modeRef.current === 'credit' ? 1 : 0;
          splitProgress += (targetSplit - splitProgress) * 0.085;

          const t = timeMs * 0.001;
          rig.rotation.y = -0.22 + pointerX * 0.34 + Math.sin(t * 0.55) * 0.05;
          rig.rotation.x = 0.14 + pointerY * 0.16;

          blocks.forEach((block, index) => {
            const x = cashX[index] + (creditX[index] - cashX[index]) * splitProgress;
            const arcLift = splitProgress * (index === 0 ? 0.14 : Math.sin(t * 1.4 + index * 0.7) * 0.08);
            const cashFloat = Math.sin(t * 1.1) * 0.06;
            const zOffset = splitProgress * (index === 0 ? 0.22 : -0.05 * index);
            const yawTilt = splitProgress * (index === 0 ? -0.1 : 0.04 * (index - 2));

            block.position.set(x, arcLift + cashFloat, zOffset);
            block.rotation.y = yawTilt;
          });

          ring.scale.setScalar(1 + splitProgress * 0.28);
          outerRing.scale.setScalar(1 + splitProgress * 0.32);

          renderer.render(scene, camera);
        };

        animate(0);
        onReady();

        cleanupFn = () => {
          cancelAnimationFrame(frameId);
          resizeObserver.disconnect();
          visibilityObserver.disconnect();
          container.removeEventListener('pointermove', onPointerMove);
          container.removeEventListener('pointerleave', onPointerLeave);
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

          depositGeo.dispose();
          instGeo.dispose();
          stripeGeo.dispose();
          ringGeo.dispose();
          outerRingGeo.dispose();
          goldMat.dispose();
          indigoMats.forEach((m) => m.dispose());
          trimMat.dispose();
          ringMat.dispose();
          outerRingMat.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {
        if (!disposed) onUnavailable();
      });

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, [onReady, onUnavailable]);

  return <div ref={hostRef} className="hero-three-canvas" />;
}
