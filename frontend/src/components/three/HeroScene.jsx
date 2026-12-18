import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

/* ---------- Bhagwa Dhwaj: double saffron pennant, waving in a shader ---------- */

const flagVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec2 vUv;
  varying float vShade;
  void main() {
    vUv = uv;
    vec3 p = position;
    float k = uv.x;                       // pinned at the pole, free at the tip
    float wave = sin(uv.x * 6.5 - uTime * 3.2) * 0.16 * k
               + sin(uv.y * 4.0 + uTime * 2.1) * 0.05 * k;
    p.z += wave * uAmp;
    p.y += sin(uv.x * 3.0 - uTime * 1.6) * 0.04 * k * uAmp;
    vShade = cos(uv.x * 6.5 - uTime * 3.2) * k * uAmp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const flagFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uDeep;
  varying vec2 vUv;
  varying float vShade;
  void main() {
    float x = vUv.x;
    float y = vUv.y;
    // upper pennant: (0,1)-(0,0.42)-(1,0.71)
    bool upper = y <= 1.0 - 0.29 * x && y >= 0.42 + 0.29 * x;
    // lower pennant: (0,0.5)-(0,0)-(0.82,0.25)
    float lx = x / 0.82;
    bool lower = lx <= 1.0 && y <= 0.5 - 0.25 * lx && y >= 0.25 * lx;
    if (!upper && !lower) discard;
    vec3 base = upper ? uColor : mix(uColor, uDeep, 0.45);
    float light = 0.82 + vShade * 0.35;
    float sheen = smoothstep(0.6, 1.0, vShade) * 0.25;
    gl_FragColor = vec4(base * light + sheen, 1.0);
  }
`

function Flag(props) {
  const material = useRef()
  const [hovered, setHovered] = useState(false)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 1 },
      uColor: { value: new THREE.Color('#F2711C') },
      uDeep: { value: new THREE.Color('#A33A06') },
    }),
    [],
  )

  useFrame((_, delta) => {
    const u = material.current.uniforms
    u.uTime.value += delta * (hovered ? 1.6 : 1)
    u.uAmp.value = THREE.MathUtils.lerp(u.uAmp.value, hovered ? 1.9 : 1, 0.06)
  })

  return (
    <group {...props}>
      {/* pole and finial */}
      <mesh position={[-1.32, -0.55, 0]}>
        <cylinderGeometry args={[0.035, 0.045, 3.4, 16]} />
        <meshStandardMaterial color="#E9B23F" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[-1.32, 1.2, 0]}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshStandardMaterial color="#E9B23F" metalness={0.95} roughness={0.15} />
      </mesh>
      <mesh
        position={[0, 0.3, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <planeGeometry args={[2.6, 1.7, 96, 48]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={flagVertex}
          fragmentShader={flagFragment}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

/* ---------- Liquid gold kettlebell: melts further on hover ---------- */

function Kettlebell(props) {
  const group = useRef()
  const body = useRef()
  const handle = useRef()
  const [hovered, setHovered] = useState(false)

  useFrame((state, delta) => {
    const target = hovered ? 0.55 : 0.18
    for (const m of [body.current, handle.current]) {
      m.distort = THREE.MathUtils.lerp(m.distort, target, 0.07)
      m.speed = hovered ? 4 : 1.6
    }
    group.current.rotation.y += delta * (hovered ? 0.9 : 0.3)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.35, 0.05)
  })

  const gold = { color: '#E9B23F', metalness: 0.85, roughness: 0.2, envMapIntensity: 1.6 }

  return (
    <group
      ref={group}
      {...props}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = ''
      }}
    >
      <mesh>
        <sphereGeometry args={[0.78, 128, 128]} />
        <MeshDistortMaterial ref={body} {...gold} distort={0.18} speed={1.6} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <torusGeometry args={[0.42, 0.11, 32, 96, Math.PI]} />
        <MeshDistortMaterial ref={handle} {...gold} distort={0.18} speed={1.6} />
      </mesh>
      <mesh position={[0, -0.74, 0]}>
        <cylinderGeometry args={[0.42, 0.46, 0.1, 48]} />
        <meshStandardMaterial color="#B8862A" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  )
}

/* ---------- camera drifts with the pointer ---------- */

function Rig() {
  useFrame((state) => {
    const { camera, pointer } = state
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.7, 0.04)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.4, 0.04)
    camera.lookAt(0, 0, 0)
  })
  return null
}

/* Keeps the objects to the right of the headline on wide screens, and
   shrinks them into the background on narrow ones. */
function Stage({ children }) {
  const { viewport } = useThree()
  const narrow = viewport.aspect < 1
  return (
    <group position={narrow ? [-0.45, 0.9, 0] : [0, 0, 0]} scale={narrow ? 0.5 : 1}>
      {children}
    </group>
  )
}

export default function HeroScene({ reduced = false }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={reduced ? 'demand' : 'always'}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#ffe0b0" />
      <pointLight position={[-3, -2, 3]} intensity={25} color="#F2711C" />

      {/* Studio lighting built in code, so nothing is downloaded at runtime */}
      <Environment resolution={256}>
        <color attach="background" args={['#6b3416']} />
        <Lightformer form="rect" intensity={4} color="#ffe6c0" position={[0, 4, 3]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#F2711C" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffffff" position={[4, 1, 4]} scale={2} />
      </Environment>

      <Stage>
        <Float speed={reduced ? 0 : 1.2} rotationIntensity={0.15} floatIntensity={0.4}>
          <Flag position={[2.05, 0.75, -0.6]} rotation={[0, -0.3, 0]} scale={0.85} />
        </Float>
        <Float speed={reduced ? 0 : 1.6} rotationIntensity={0.3} floatIntensity={0.8}>
          <Kettlebell position={[2.3, -0.8, 0.6]} scale={0.6} />
        </Float>
      </Stage>

      {!reduced && <Sparkles count={70} scale={[9, 6, 4]} size={2.4} speed={0.35} color="#E9B23F" opacity={0.7} />}
      {!reduced && <Rig />}
    </Canvas>
  )
}
