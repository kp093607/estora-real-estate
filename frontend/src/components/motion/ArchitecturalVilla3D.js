import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { RotateCcw, Eye } from "lucide-react";
import { ARCH_IMAGES } from "../../utils/media";

const CAMERA_PRESETS = {
  arrival: {
    label: "Arrival",
    position: [11.5, 5.2, 12.2],
    target: [0, 1.3, 0],
  },
  cantilever: {
    label: "Cantilever",
    position: [-9.8, 3.6, 9.6],
    target: [-0.8, 2.1, -0.4],
  },
  courtyard: {
    label: "Pool Court",
    position: [4.2, 3.0, 10.8],
    target: [1.2, 1.0, 1.4],
  },
  aerial: {
    label: "Aerial Study",
    position: [13.5, 10.4, 13.5],
    target: [0, 0.8, 0],
  },
};

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function VillaGeometry({ isDark, scrollProgress }) {
  const groupRef = useRef();

  // Procedural teak louver slats along upper gallery
  const louvers = useMemo(() => {
    const items = [];
    for (let i = 0; i < 14; i += 1) {
      items.push(-2.4 + i * 0.24);
    }
    return items;
  }, []);

  // Gentle scroll-linked subtle axial rotation when not actively dragging
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const targetRotY = (scrollProgress - 0.5) * 0.45 + Math.sin(t * 0.25) * 0.03;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.04);
  });

  const travertineColor = isDark ? "#c8baa4" : "#dfd3c1";
  const stonePlinthColor = isDark ? "#7f7668" : "#c7b9a4";
  const concreteColor = isDark ? "#4e4d48" : "#a8a298";
  const teakColor = "#754c29";
  const bronzeColor = "#6e5a3e";
  const poolColor = isDark ? "#1a282b" : "#2e464b";

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      {/* Main Ground Plinth & Terraces */}
      <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
        <boxGeometry args={[14.5, 0.3, 11.5]} />
        <meshStandardMaterial color={stonePlinthColor} roughness={0.86} metalness={0.04} />
      </mesh>

      {/* Stepped Entryway Plinth */}
      <mesh position={[3.8, 0.35, 3.6]} receiveShadow castShadow>
        <boxGeometry args={[4.2, 0.16, 2.4]} />
        <meshStandardMaterial color={travertineColor} roughness={0.8} />
      </mesh>

      {/* Reflection Infinity Pool */}
      <mesh position={[1.9, 0.31, 3.1]} receiveShadow>
        <boxGeometry args={[7.4, 0.04, 3.8]} />
        <meshPhysicalMaterial
          color={poolColor}
          roughness={0.08}
          metalness={0.18}
          clearcoat={0.9}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Ground Floor Main Living Pavilion Volume */}
      <mesh position={[-1.4, 1.45, -1.6]} castShadow receiveShadow>
        <boxGeometry args={[7.8, 2.3, 4.8]} />
        <meshStandardMaterial color={travertineColor} roughness={0.78} metalness={0.03} />
      </mesh>

      {/* Recessed Glazing Courtyard Facade */}
      <mesh position={[1.4, 1.45, 0.85]}>
        <boxGeometry args={[4.6, 2.15, 0.12]} />
        <meshPhysicalMaterial
          color={isDark ? "#2d261e" : "#889ca1"}
          transparent
          opacity={0.52}
          roughness={0.05}
          metalness={0.15}
          transmission={0.35}
        />
      </mesh>

      {/* Warm Interior Tungsten Glow Light */}
      <pointLight
        position={[0.4, 1.5, -0.5]}
        color="#ffbe73"
        intensity={isDark ? 9.5 : 3.2}
        distance={9}
        decay={1.8}
      />

      {/* Interior Warm Focal Backdrop Plane */}
      <mesh position={[0.4, 1.45, -1.2]}>
        <boxGeometry args={[4.2, 1.9, 0.2]} />
        <meshStandardMaterial
          color="#e8d3b3"
          emissive="#e6a152"
          emissiveIntensity={isDark ? 0.55 : 0.12}
          roughness={0.7}
        />
      </mesh>

      {/* Bronze Mullions */}
      {[-0.6, 1.4, 3.4].map((xPos) => (
        <mesh key={xPos} position={[xPos, 1.45, 0.92]} castShadow>
          <boxGeometry args={[0.07, 2.2, 0.08]} />
          <meshStandardMaterial color={bronzeColor} metalness={0.65} roughness={0.35} />
        </mesh>
      ))}

      {/* East Courtyard Colonnade Wing */}
      <mesh position={[4.5, 1.45, -1.4]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 2.3, 4.4]} />
        <meshStandardMaterial color={concreteColor} roughness={0.84} />
      </mesh>

      {/* Ground Floor Overhang Slab */}
      <mesh position={[0.4, 2.65, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[11.6, 0.24, 6.8]} />
        <meshStandardMaterial color={travertineColor} roughness={0.75} />
      </mesh>

      {/* Cantilevered Upper Gallery Pavilion */}
      <mesh position={[-2.1, 3.7, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 1.9, 5.4]} />
        <meshStandardMaterial color={travertineColor} roughness={0.76} />
      </mesh>

      {/* Teak Wood Soffit Under Cantilever */}
      <mesh position={[-2.1, 2.74, 1.45]}>
        <boxGeometry args={[8.2, 0.06, 2.3]} />
        <meshStandardMaterial color={teakColor} roughness={0.7} />
      </mesh>

      {/* Upper Glass Corner Studio */}
      <mesh position={[0.5, 3.7, 1.4]}>
        <boxGeometry args={[3.4, 1.72, 2.9]} />
        <meshPhysicalMaterial
          color={isDark ? "#33291e" : "#8ea4aa"}
          transparent
          opacity={0.48}
          roughness={0.08}
          metalness={0.2}
        />
      </mesh>

      {/* Procedural Vertical Burma Teak Sun Louvers */}
      {louvers.map((x) => (
        <mesh key={x} position={[x - 1.5, 3.7, 2.54]} castShadow>
          <boxGeometry args={[0.07, 1.76, 0.16]} />
          <meshStandardMaterial color={teakColor} roughness={0.65} />
        </mesh>
      ))}

      {/* Upper Floating Roof Canopy */}
      <mesh position={[-1.8, 4.74, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 0.22, 6.8]} />
        <meshStandardMaterial color={bronzeColor} roughness={0.55} metalness={0.35} />
      </mesh>

      {/* Minimalist Architectural Courtyard Trees */}
      {[
        [-5.4, 0.3, 3.5],
        [5.6, 0.3, 2.2],
      ].map(([tx, ty, tz], idx) => (
        <group key={idx} position={[tx, ty, tz]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 1.8, 10]} />
            <meshStandardMaterial color="#594a3c" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.0, 0]} castShadow>
            <dodecahedronGeometry args={[0.85, 1]} />
            <meshStandardMaterial color={isDark ? "#3f4d3b" : "#5b6d52"} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CameraController({ presetKey }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const animatingRef = useRef(false);
  const desiredPos = useMemo(() => new THREE.Vector3(...CAMERA_PRESETS[presetKey].position), [presetKey]);
  const desiredTarget = useMemo(() => new THREE.Vector3(...CAMERA_PRESETS[presetKey].target), [presetKey]);

  useEffect(() => {
    animatingRef.current = true;
  }, [presetKey]);

  useFrame(() => {
    if (!animatingRef.current) return;
    camera.position.lerp(desiredPos, 0.06);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget, 0.06);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos) < 0.08) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2.08}
      dampingFactor={0.07}
      enableDamping
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}

function checkWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

export default function ArchitecturalVilla3D({ isDark = false, scrollProgress = 0.5 }) {
  const [presetKey, setPresetKey] = useState("arrival");
  const [webglSupported] = useState(checkWebGLSupport);

  const fallbackEl = (
    <div className="estora-surface overflow-hidden position-relative" style={{ height: 480 }}>
      <img
        src={ARCH_IMAGES.heroVilla}
        alt="Cantilevered travertine and teak villa study"
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 20,
          padding: "0.75rem 1rem",
          background: "var(--bg-glass)",
          backdropFilter: "blur(10px)",
          borderRadius: "var(--radius-xs)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div className="font-display" style={{ fontSize: "1.2rem" }}>
          Pavilion IV — Elevation Study
        </div>
      </div>
    </div>
  );

  if (!webglSupported) return fallbackEl;

  return (
    <WebGLErrorBoundary fallback={fallbackEl}>
      <div
        className="estora-surface position-relative overflow-hidden"
        style={{
          height: "clamp(380px, 56vh, 540px)",
          background: isDark
            ? "radial-gradient(circle at 50% 35%, #2c2d28 0%, #161714 100%)"
            : "radial-gradient(circle at 50% 30%, #faf7f0 0%, #e6ded0 100%)",
        }}
        data-cursor="Drag 3D"
      >
        <Suspense
          fallback={
            <div className="d-flex align-items-center justify-content-center h-100 text-muted">
              Loading 3D Architectural Study…
            </div>
          }
        >
          <Canvas
            shadows
            dpr={[1, 1.75]}
            camera={{ position: CAMERA_PRESETS.arrival.position, fov: 38 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <ambientLight intensity={isDark ? 0.45 : 0.72} />
            <directionalLight
              position={[12, 16, 10]}
              intensity={isDark ? 1.1 : 1.75}
              color={isDark ? "#ffd6a3" : "#fff7e8"}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight
              position={[-10, 6, -8]}
              intensity={isDark ? 0.4 : 0.45}
              color="#b8c9d4"
            />
            <VillaGeometry isDark={isDark} scrollProgress={scrollProgress} />
            <ContactShadows
              position={[0, -0.24, 0]}
              opacity={isDark ? 0.45 : 0.28}
              scale={22}
              blur={2.2}
              far={6}
            />
            <CameraController presetKey={presetKey} />
          </Canvas>
        </Suspense>

        {/* Camera Angle Controls */}
        <div
          style={{
            position: "absolute",
            bottom: 16,
            left: 16,
            right: 16,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.4rem",
              pointerEvents: "auto",
              background: "var(--bg-glass)",
              backdropFilter: "blur(12px)",
              padding: "0.35rem",
              borderRadius: "var(--radius-xs)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            {Object.entries(CAMERA_PRESETS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPresetKey(key)}
                className={`estora-btn estora-btn-sm ${
                  presetKey === key ? "estora-btn-primary" : "estora-btn-ghost"
                }`}
              >
                <Eye size={14} aria-hidden="true" />
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPresetKey("arrival")}
            className="estora-btn estora-btn-sm estora-btn-outline"
            style={{
              pointerEvents: "auto",
              backgroundColor: "var(--bg-glass)",
              backdropFilter: "blur(12px)",
            }}
            aria-label="Reset 3D camera viewpoint"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Drag to orbit
          </button>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
