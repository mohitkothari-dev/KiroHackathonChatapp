/**
 * Classroom Inspector Component
 * Temporary component to inspect classroom model structure
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const ClassroomInspector = () => {
  const { scene } = useGLTF('/models/environments/classroom.glb');
  const [modelInfo, setModelInfo] = useState(null);

  useEffect(() => {
    if (scene) {
      const info = {
        objects: [],
        boundingBox: new THREE.Box3(),
        center: new THREE.Vector3(),
        size: new THREE.Vector3()
      };

      // Calculate overall bounding box
      info.boundingBox.setFromObject(scene);
      info.boundingBox.getCenter(info.center);
      info.boundingBox.getSize(info.size);

      // Traverse and collect object information
      scene.traverse((child) => {
        if (child.isMesh || child.isGroup) {
          const bbox = new THREE.Box3().setFromObject(child);
          const center = new THREE.Vector3();
          const size = new THREE.Vector3();
          bbox.getCenter(center);
          bbox.getSize(size);

          info.objects.push({
            name: child.name,
            type: child.type,
            position: child.position.toArray(),
            rotation: child.rotation.toArray(),
            scale: child.scale.toArray(),
            boundingBox: {
              min: bbox.min.toArray(),
              max: bbox.max.toArray(),
              center: center.toArray(),
              size: size.toArray()
            },
            material: child.material ? child.material.name : null,
            geometry: child.geometry ? child.geometry.type : null
          });
        }
      });

      setModelInfo(info);

      // Log to console for inspection
      console.log('=== CLASSROOM MODEL STRUCTURE ===');
      console.log('Overall bounds:', info.boundingBox);
      console.log('Center:', info.center.toArray());
      console.log('Size:', info.size.toArray());
      console.log('\n=== OBJECTS ===');
      
      info.objects.forEach((obj, index) => {
        console.log(`${index + 1}. ${obj.name} (${obj.type})`);
        console.log(`   Position: [${obj.position.map(n => n.toFixed(2)).join(', ')}]`);
        console.log(`   Size: [${obj.boundingBox.size.map(n => n.toFixed(2)).join(', ')}]`);
        console.log(`   Center: [${obj.boundingBox.center.map(n => n.toFixed(2)).join(', ')}]`);
        if (obj.material) console.log(`   Material: ${obj.material}`);
        console.log('');
      });

      // Look for whiteboard-related objects
      const whiteboardObjects = info.objects.filter(obj => 
        obj.name.toLowerCase().includes('board') ||
        obj.name.toLowerCase().includes('white') ||
        obj.name.toLowerCase().includes('screen') ||
        obj.name.toLowerCase().includes('wall')
      );

      if (whiteboardObjects.length > 0) {
        console.log('=== POTENTIAL WHITEBOARD OBJECTS ===');
        whiteboardObjects.forEach(obj => {
          console.log(`Found: ${obj.name} at position [${obj.position.map(n => n.toFixed(2)).join(', ')}]`);
          console.log(`Center: [${obj.boundingBox.center.map(n => n.toFixed(2)).join(', ')}]`);
        });
      }
    }
  }, [scene]);

  return (
    <group>
      <primitive object={scene} />
      {/* Add visual helpers to see object positions */}
      {modelInfo && modelInfo.objects.map((obj, index) => (
        <mesh key={index} position={obj.boundingBox.center}>
          <sphereGeometry args={[0.05]} />
          <meshBasicMaterial color="red" />
        </mesh>
      ))}
    </group>
  );
};

export default ClassroomInspector;