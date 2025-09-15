/**
 * Model Inspector Utility
 * Helps inspect 3D model structure and find specific objects
 */

import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export const inspectModel = (modelPath) => {
  const { scene, nodes } = useGLTF(modelPath);
  
  const modelInfo = {
    objects: [],
    boundingBox: new THREE.Box3(),
    center: new THREE.Vector3(),
    size: new THREE.Vector3()
  };

  // Calculate overall bounding box
  modelInfo.boundingBox.setFromObject(scene);
  modelInfo.boundingBox.getCenter(modelInfo.center);
  modelInfo.boundingBox.getSize(modelInfo.size);

  // Traverse and collect object information
  scene.traverse((child) => {
    if (child.isMesh || child.isGroup) {
      const bbox = new THREE.Box3().setFromObject(child);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      bbox.getCenter(center);
      bbox.getSize(size);

      modelInfo.objects.push({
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

  return modelInfo;
};

export const findObjectByName = (modelInfo, searchTerm) => {
  return modelInfo.objects.filter(obj => 
    obj.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
};

export const logModelStructure = (modelPath) => {
  const info = inspectModel(modelPath);
  
  console.log('=== MODEL STRUCTURE ===');
  console.log('Overall bounds:', info.boundingBox);
  console.log('Center:', info.center);
  console.log('Size:', info.size);
  console.log('\n=== OBJECTS ===');
  
  info.objects.forEach((obj, index) => {
    console.log(`${index + 1}. ${obj.name} (${obj.type})`);
    console.log(`   Position: [${obj.position.map(n => n.toFixed(2)).join(', ')}]`);
    console.log(`   Size: [${obj.boundingBox.size.map(n => n.toFixed(2)).join(', ')}]`);
    console.log(`   Center: [${obj.boundingBox.center.map(n => n.toFixed(2)).join(', ')}]`);
    if (obj.material) console.log(`   Material: ${obj.material}`);
    console.log('');
  });

  return info;
};