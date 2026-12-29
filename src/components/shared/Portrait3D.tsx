import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import profilePhoto from "@/assets/thineth-profile.jpeg";
import { siteData } from "@/data/mockData";

type Point3 = [number, number, number];

function createCurvedPhotoGeometry() {
  const width = 2.28;
  const height = 3.42;
  const columns = 28;
  const rows = 42;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const y = (v - 0.5) * height;

    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const x = (u - 0.5) * width;
      const depth = 0.08 + 0.12 * (1 - (2 * u - 1) ** 2);

      positions.push(x, y, depth);
      uvs.push(u, v);
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const lowerLeft = row * (columns + 1) + column;
      const lowerRight = lowerLeft + 1;
      const upperLeft = lowerLeft + columns + 1;
      const upperRight = upperLeft + 1;

      indices.push(
        lowerLeft,
        lowerRight,
        upperLeft,
        lowerRight,
        upperRight,
        upperLeft,
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function createPortraitTexture(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1152;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create the 3D portrait texture.");
  }

  context.drawImage(
    image,
    image.naturalWidth * 0.14,
    image.naturalHeight * 0.12,
    image.naturalWidth * 0.72,
    image.naturalHeight * 0.72,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  return texture;
}

function Portrait3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRotation = useRef({ x: 0, y: 0 });
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const shouldReduceMotion = useReducedMotion() === true;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;

    if (!stage || !canvas) {
      return undefined;
    }

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.error("Could not initialize the 3D portrait renderer.", error);
      setWebglUnavailable(true);
      return undefined;
    }

    setWebglUnavailable(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 1.85, 7.2);
    camera.lookAt(0, 1.85, 0);

    scene.add(new THREE.HemisphereLight(0xfff0d1, 0x15241a, 2.2));

    const keyLight = new THREE.DirectionalLight(0xffe5b0, 3.2);
    keyLight.position.set(-3.5, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 24, 9);
    rimLight.position.set(3, 2.4, -2);
    scene.add(rimLight);

    const portrait = new THREE.Group();
    scene.add(portrait);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const addMesh = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      position: Point3,
      rotation: Point3 = [0, 0, 0],
      parent: THREE.Object3D = portrait,
    ) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      parent.add(mesh);
      geometries.push(geometry);
      return mesh;
    };

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xd9ab4b,
      roughness: 0.3,
      metalness: 0.45,
    });
    const backingMaterial = new THREE.MeshStandardMaterial({
      color: 0x17231c,
      roughness: 0.48,
      metalness: 0.3,
    });
    const photoMaterial = new THREE.MeshBasicMaterial({
      color: 0x344037,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    materials.push(goldMaterial, backingMaterial, photoMaterial);

    addMesh(
      new RoundedBoxGeometry(2.52, 3.72, 0.16, 6, 0.08),
      goldMaterial,
      [0, 1.86, 0],
    );
    addMesh(
      new RoundedBoxGeometry(2.43, 3.63, 0.17, 6, 0.08),
      backingMaterial,
      [0, 1.86, 0.055],
    );
    addMesh(createCurvedPhotoGeometry(), photoMaterial, [0, 1.86, 0.11]);

    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.86, -0.1);
    portrait.add(orbitGroup);
    const orbitGold = addMesh(
      new THREE.TorusGeometry(1.62, 0.012, 8, 120),
      goldMaterial,
      [0, 0, 0],
      [1.12, 0.22, 0.48],
      orbitGroup,
    );
    const orbitGreenMaterial = new THREE.MeshStandardMaterial({
      color: 0x34a879,
      roughness: 0.35,
      metalness: 0.28,
    });
    materials.push(orbitGreenMaterial);
    const orbitGreen = addMesh(
      new THREE.TorusGeometry(1.72, 0.008, 8, 120),
      orbitGreenMaterial,
      [0, 0, 0],
      [0.92, -0.28, -0.36],
      orbitGroup,
    );
    addMesh(
      new THREE.CylinderGeometry(0.74, 0.84, 0.08, 48),
      backingMaterial,
      [0, -0.02, 0],
    );

    let isDisposed = false;
    let animationFrame = 0;
    const image = new Image();
    const render = () => renderer.render(scene, camera);

    image.onload = () => {
      if (isDisposed) {
        return;
      }

      try {
        const portraitTexture = createPortraitTexture(image);
        textures.push(portraitTexture);
        photoMaterial.map = portraitTexture;
        photoMaterial.color.set(0xffffff);
        photoMaterial.needsUpdate = true;
        render();
      } catch (error) {
        console.error("Could not create the 3D portrait texture.", error);
      }
    };
    image.onerror = (error) => {
      console.error("Could not load the local portrait image.", error);
    };
    image.src = profilePhoto;

    const resize = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;

      if (!width || !height) {
        return;
      }

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    if (!shouldReduceMotion) {
      const clock = new THREE.Clock();
      const animate = () => {
        if (isDisposed) {
          return;
        }

        const elapsed = clock.getElapsedTime();
        portrait.rotation.x +=
          (pointerRotation.current.x - portrait.rotation.x) * 0.055;
        portrait.rotation.y =
          pointerRotation.current.y + Math.sin(elapsed * 0.45) * 0.08;
        portrait.position.y = Math.sin(elapsed * 1.25) * 0.045;
        orbitGroup.rotation.y = elapsed * 0.18;
        orbitGold.rotation.z = 0.48 + Math.sin(elapsed * 0.35) * 0.04;
        orbitGreen.rotation.z = -0.36 - Math.sin(elapsed * 0.3) * 0.04;
        render();
        animationFrame = window.requestAnimationFrame(animate);
      };

      animate();
    } else {
      render();
    }

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      image.onload = null;
      image.onerror = null;
      textures.forEach((texture) => texture.dispose());
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
    };
  }, [shouldReduceMotion]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || event.pointerType === "touch") {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRotation.current.x =
      ((event.clientY - bounds.top) / bounds.height - 0.5) * -0.12;
    pointerRotation.current.y =
      ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.5;
  };

  const resetPointerRotation = () => {
    pointerRotation.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={stageRef}
      className="portrait-3d-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerRotation}
    >
      {webglUnavailable ? (
        <img
          className="portrait-3d-fallback"
          src={profilePhoto}
          alt={siteData.personal.fullName}
        />
      ) : (
        <canvas
          ref={canvasRef}
          className="portrait-3d-canvas"
          role="img"
          aria-label={`3D portrait of ${siteData.personal.fullName}`}
        />
      )}
      <div className="portrait-tag portrait-tag-top">
        <span className="portrait-status-dot" />
        Open to work
      </div>
      <div className="portrait-tag portrait-tag-bottom">
        Your photo in 3D
      </div>
    </div>
  );
}

export default Portrait3D;
