import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  uniform float uTime;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPosition;
  varying vec3 vViewDir;
  varying float vFresnel;
  varying float vDisplacement;
  varying vec2 vUv;

  // Simplex noise
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, vec4(289.0));}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;
    vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
    i=mod(i,289.0);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=1.0/7.0;vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;
    vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
    m=m*m;return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main(){
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    
    // Multiple wave layers like real water surface
    float wave1 = snoise(position * 1.2 + uTime * 0.25) * 0.25;
    float wave2 = snoise(position * 2.5 + uTime * 0.4 + 50.0) * 0.12;
    float wave3 = snoise(position * 5.0 + uTime * 0.6 + 100.0) * 0.06;
    float wave4 = snoise(position * 8.0 + uTime * 0.8 + 150.0) * 0.03;
    
    float displacement = (wave1 + wave2 + wave3 + wave4) * uIntensity;
    vDisplacement = displacement;
    
    // Recalculate normal for proper lighting
    float eps = 0.01;
    float dx = snoise((position + vec3(eps,0,0)) * 1.2 + uTime * 0.25) - snoise((position - vec3(eps,0,0)) * 1.2 + uTime * 0.25);
    float dy = snoise((position + vec3(0,eps,0)) * 1.2 + uTime * 0.25) - snoise((position - vec3(0,eps,0)) * 1.2 + uTime * 0.25);
    float dz = snoise((position + vec3(0,0,eps)) * 1.2 + uTime * 0.25) - snoise((position - vec3(0,0,eps)) * 1.2 + uTime * 0.25);
    vec3 distortedNormal = normalize(normal + vec3(dx, dy, dz) * 2.0);
    vNormal = normalize(normalMatrix * distortedNormal);
    
    vec3 newPosition = position + normal * displacement;
    vPosition = newPosition;
    vWorldPosition = (modelMatrix * vec4(newPosition,1.0)).xyz;
    vViewDir = normalize(cameraPosition - vWorldPosition);
    
    float fresnel = 1.0 - abs(dot(vViewDir, vNormal));
    vFresnel = pow(fresnel, 3.0);
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition,1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPosition;
  varying vec3 vViewDir;
  varying float vFresnel;
  varying float vDisplacement;
  varying vec2 vUv;

  vec4 permute2(vec4 x){return mod(((x*34.0)+1.0)*x, vec4(289.0));}

  float snoise2(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;
    vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
    i=mod(i,289.0);
    vec4 p=permute2(permute2(permute2(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=1.0/7.0;vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;
    vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=inversesqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
    m=m*m;return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  void main(){
    vec3 viewDir = normalize(vViewDir);
    
    // Deep water colors
    vec3 deepColor = vec3(0.0, 0.02, 0.08);      // near-black deep blue
    vec3 midColor = vec3(0.0, 0.06, 0.18);        // dark ocean blue
    vec3 surfaceColor = vec3(0.02, 0.12, 0.28);   // surface blue
    vec3 highlightColor = vec3(0.15, 0.45, 0.85); // bright water highlight
    vec3 causticColor = vec3(0.1, 0.6, 1.0);      // caustic cyan
    
    // Depth-based color (fresnel drives surface vs deep)
    vec3 waterColor = mix(deepColor, surfaceColor, vFresnel * 0.8);
    
    // Internal caustics pattern
    float caustic1 = snoise2(vPosition * 3.0 + uTime * 0.2);
    float caustic2 = snoise2(vPosition * 5.0 - uTime * 0.3 + 50.0);
    float caustics = pow(abs(caustic1 * caustic2), 0.8) * 1.5;
    
    // Specular highlights (multiple light sources)
    vec3 lightDir1 = normalize(vec3(3.0, 5.0, 4.0));
    vec3 lightDir2 = normalize(vec3(-4.0, 3.0, -2.0));
    vec3 lightDir3 = normalize(vec3(0.0, -3.0, 5.0));
    
    vec3 halfDir1 = normalize(lightDir1 + viewDir);
    vec3 halfDir2 = normalize(lightDir2 + viewDir);
    vec3 halfDir3 = normalize(lightDir3 + viewDir);
    
    float spec1 = pow(max(dot(vNormal, halfDir1), 0.0), 120.0) * 2.0;
    float spec2 = pow(max(dot(vNormal, halfDir2), 0.0), 80.0) * 1.2;
    float spec3 = pow(max(dot(vNormal, halfDir3), 0.0), 60.0) * 0.8;
    
    // Broad specular for wet sheen
    float sheen1 = pow(max(dot(vNormal, halfDir1), 0.0), 8.0) * 0.15;
    float sheen2 = pow(max(dot(vNormal, halfDir2), 0.0), 6.0) * 0.1;
    
    // Rim light
    float rim = pow(vFresnel, 1.5) * 0.6;
    
    // Subsurface scattering approximation
    float sss = pow(max(dot(viewDir, -lightDir1), 0.0), 3.0) * 0.15;
    vec3 sssColor = vec3(0.0, 0.3, 0.6) * sss;
    
    // Compose final color
    vec3 finalColor = waterColor;
    finalColor += causticColor * caustics * 0.08;                    // internal caustics
    finalColor += highlightColor * (spec1 + spec2 + spec3);         // sharp specular
    finalColor += midColor * (sheen1 + sheen2);                     // wet sheen
    finalColor += vec3(0.05, 0.15, 0.35) * rim;                    // rim light
    finalColor += sssColor;                                          // subsurface
    finalColor += vec3(1.0) * pow(vFresnel, 8.0) * 0.3;            // edge white highlight
    
    // Pulse glow
    finalColor += highlightColor * uPulse * 0.3;
    
    // Transparency: more transparent at center, opaque at edges
    float alpha = 0.7 + vFresnel * 0.3;
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export default function Orb({ isThinking }) {
  const meshRef = useRef();
  const pulseRef = useRef(0);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uIntensity: { value: 1.0 },
    uPulse: { value: 0 },
  }), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    // Thinking mode: more intense waves
    const targetIntensity = isThinking ? 1.8 : 1.0;
    uniforms.uIntensity.value += (targetIntensity - uniforms.uIntensity.value) * 0.05;

    // Pulse effect
    if (isThinking) {
      pulseRef.current = Math.sin(t * 3) * 0.5 + 0.5;
    } else {
      pulseRef.current *= 0.95;
    }
    uniforms.uPulse.value = pulseRef.current;

    // Gentle floating rotation
    meshRef.current.rotation.y = t * 0.08;
    meshRef.current.rotation.x = Math.sin(t * 0.05) * 0.15;

    // Breathing scale
    const breathe = 1 + Math.sin(t * 0.5) * 0.015;
    const thinkScale = isThinking ? 1 + Math.sin(t * 3) * 0.03 : 1;
    const s = breathe * thinkScale;
    meshRef.current.scale.set(s, s, s);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2.5, 256, 256]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
