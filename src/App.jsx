import { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, useTexture } from '@react-three/drei'; 
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

// --- (1) Individual Exploding Face Component ---
function ExplodingFace({ position, rotation, direction, isClicked, texture }) {
  const meshRef = useRef();
  const materialRef = useRef();

  useFrame((state, delta) => {
    if (isClicked && meshRef.current && materialRef.current.opacity > 0) {
      // Deewaron ko hawa mein baahar ki taraf phenkna
      const speed = 8; 
      meshRef.current.position.x += direction[0] * delta * speed;
      meshRef.current.position.y += direction[1] * delta * speed;
      meshRef.current.position.z += direction[2] * delta * speed;
      
      // Udte hue tukdon ko rotate karna
      const tumble = 2; 
      meshRef.current.rotation.x += delta * tumble; 
      meshRef.current.rotation.y += delta * tumble;

      // Smooth fade out (1 second ke andar ghayab ho jayega)
      materialRef.current.opacity -= delta * 1.0; 
      if (materialRef.current.opacity < 0) materialRef.current.opacity = 0;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation}>
      <planeGeometry args={[3, 3]} />
      <meshStandardMaterial 
        ref={materialRef}
        map={texture} 
        transparent={true} 
        opacity={1}
        roughness={0.3} 
        metalness={0.1}
        // Glow thora kam kiya hai taake logo PROMINENT aur saaf nazar aaye
        emissive="#ffffff" 
        emissiveIntensity={0.2} 
        side={THREE.DoubleSide} 
      />
    </mesh>
  );
}

// --- (2) 6-Faced Exploding Cube Group ---
function ShatteringMinecraftCube({ setExploded }) {
  const groupRef = useRef();
  const [isClicked, setIsClicked] = useState(false);
  
  // Logo load karna
  const logoTexture = useTexture('/minecraft_logo.png');

  const handleClick = (e) => {
    e.stopPropagation();
    if (!isClicked) {
      setIsClicked(true);
      // Tukde hawa mein uddne ke 1.5 second baad Text show hoga
      setTimeout(() => setExploded(true), 1500); 
    }
  };

  useFrame((state, delta) => {
    // Jab tak click nahi hota, cube ghoomta rahega
    if (!isClicked && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.5;
      groupRef.current.rotation.x += delta * 0.2;
    }
  });

  const dim = 1.5; 

  return (
    <group ref={groupRef} onClick={handleClick} position={[0, 1, 0]} style={{ cursor: isClicked ? 'default' : 'pointer' }}>
      {/* 6 Deewarain (Faces) */}
      <ExplodingFace position={[0, 0, dim]}   rotation={[0, 0, 0]}         direction={[0, 0, 1]} isClicked={isClicked} texture={logoTexture} />
      <ExplodingFace position={[0, 0, -dim]}  rotation={[0, Math.PI, 0]}    direction={[0, 0, -1]} isClicked={isClicked} texture={logoTexture} />
      <ExplodingFace position={[-dim, 0, 0]}  rotation={[0, -Math.PI / 2, 0]} direction={[-1, 0, 0]} isClicked={isClicked} texture={logoTexture} />
      <ExplodingFace position={[dim, 0, 0]}   rotation={[0, Math.PI / 2, 0]}  direction={[1, 0, 0]} isClicked={isClicked} texture={logoTexture} />
      <ExplodingFace position={[0, dim, 0]}   rotation={[-Math.PI / 2, 0, 0]} direction={[0, 1, 0]} isClicked={isClicked} texture={logoTexture} />
      <ExplodingFace position={[0, -dim, 0]}  rotation={[Math.PI / 2, 0, 0]}  direction={[0, -1, 0]} isClicked={isClicked} texture={logoTexture} />
    </group>
  );
}

// --- (3) Text Reveal Component ---
function EidMubarakText() {
  return (
    <Html center position={[0, 1, 0]}>
      <div style={{ color: '#ffe600', fontSize: '5rem', fontWeight: 'bold', whiteSpace: 'nowrap', textShadow: '0 0 30px #ffaa00, 0 0 60px #ffaa00', textAlign: 'center', fontFamily: 'serif', animation: 'popText 1.5s cubic-bezier(0.25, 1, 0.5, 1) forwards' }}>
        EID MUBARAK!!
        <div style={{ fontSize: '1.5rem', marginTop: '10px', color: 'white', textShadow: '0 0 10px white', letterSpacing: '2px', fontFamily: 'sans-serif' }}>
          عید مبارک
        </div>
      </div>
      <style>{`@keyframes popText { 0% { opacity: 0; transform: scale(0.1); } 50% { opacity: 1; transform: scale(1.1); } 100% { opacity: 1; transform: scale(1); } }`}</style>
    </Html>
  );
}

// --- (4) SceneManager ---
function SceneManager({ setExploded, exploded }) {
  const sceneRef = useRef();
  
  // Village Background Texture load karna
  const villageTexture = useTexture('/village_background.png');
  villageTexture.colorSpace = THREE.SRGBColorSpace;

  useFrame((state) => {
    // AB BACKGROUND HAMESHA VILLAGE RAHEGA (shuru se end tak)
    state.scene.background = villageTexture;
  });

  return (
    <group ref={sceneRef}>
      {/* Lights set ki hain taake Logo aur Background dono clear aur bright nazaar aayein */}
      <ambientLight intensity={1.2} color="#ffffff" />
      <directionalLight position={[5, 10, 7]} intensity={1.5} color="#ffd700" />
      <directionalLight position={[-5, 5, -5]} intensity={0.8} color="#ffffff" />

      {!exploded && (
        <group>
          <Suspense fallback={<Html center><div style={{color: 'white', fontSize: '1.2rem', fontFamily: 'sans-serif'}}>Loading Cube...</div></Html>}>
            <ShatteringMinecraftCube setExploded={setExploded} />
          </Suspense>
        </group>
      )}

      {exploded && (
        <group>
          <EidMubarakText />
        </group>
      )}
    </group>
  );
}

// --- Main App Component ---
export default function App() {
  const [exploded, setExploded] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 2, 10], fov: 60 }}>
        
        <Suspense fallback={
          <Html center>
            <div style={{color: 'white', fontSize: '1.5rem', fontFamily: 'sans-serif', background: 'rgba(0,0,0,0.5)', padding: '20px', borderRadius: '10px'}}>
              Loading Assets...
            </div>
          </Html>
        }>
          <SceneManager setExploded={setExploded} exploded={exploded} />
        </Suspense>

        <EffectComposer>
          {/* Threshold badhaya hai taake text glow kare par tasweer kharab na ho */}
          <Bloom luminanceThreshold={1.2} mipmapBlur intensity={1.0} radius={0.8} />
        </EffectComposer>

        <OrbitControls enableZoom={true} enablePan={false} />
      </Canvas>
    </div>
  );
}