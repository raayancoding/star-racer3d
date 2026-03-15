let stars = [];
let obstacles = [];
let road;
let sideElements = [];
window.decorations = [];

const buildingColors = [
    0x2d3436, 0x636e72, 0x4a4a4a, 0x5a5a5a,
    0xe17055, 0xd63031, 0x6c5ce7, 0x00b894,
    0xfdcb6e, 0xe84393, 0x0984e3, 0x00cec9
];

function createBuilding(x, z, side) {
    const group = new THREE.Group();
    
    const height = 15 + Math.random() * 35;
    const width = 8 + Math.random() * 12;
    const depth = 8 + Math.random() * 12;
    
    const color = buildingColors[Math.floor(Math.random() * buildingColors.length)];
    const buildingMaterial = new THREE.MeshStandardMaterial({ 
        color: color,
        roughness: 0.7,
        metalness: 0.2
    });
    
    const buildingGeometry = new THREE.BoxGeometry(width, height, depth);
    const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
    building.position.y = height / 2;
    building.castShadow = true;
    group.add(building);
    
    // Windows
    const windowRows = Math.floor(height / 4);
    const windowCols = Math.floor(width / 3);
    const windowMaterial = new THREE.MeshBasicMaterial({ 
        color: Math.random() > 0.3 ? 0xffffcc : (Math.random() > 0.5 ? 0x74b9ff : 0x2d3436)
    });
    
    for (let row = 0; row < windowRows; row++) {
        for (let col = 0; col < windowCols; col++) {
            if (Math.random() > 0.2) {
                const windowGeom = new THREE.PlaneGeometry(1.5, 2);
                const windowMesh = new THREE.Mesh(windowGeom, windowMaterial);
                windowMesh.position.set(
                    -width/2 + 2 + col * 3,
                    3 + row * 4,
                    depth/2 + 0.1
                );
                group.add(windowMesh);
            }
        }
    }
    
    // Floor lines
    const floorMaterial = new THREE.MeshBasicMaterial({ color: 0x2d3436 });
    for (let row = 1; row < windowRows; row++) {
        const floorLine = new THREE.Mesh(
            new THREE.BoxGeometry(width + 0.5, 0.3, 0.3),
            floorMaterial
        );
        floorLine.position.set(0, 3 + row * 4, depth/2 + 0.1);
        group.add(floorLine);
    }
    
    // Roof accent
    const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x636e72, metalness: 0.5 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 1, 1, depth + 1), roofMaterial);
    roof.position.y = height + 0.5;
    group.add(roof);
    
    group.position.set(x, 0, z);
    group.userData = { type: 'building', originalZ: z, side: side };
    scene.add(group);
    return group;
}

function createScenery() {
    // Create buildings on both sides
    for (let i = 0; i < 40; i++) {
        const zPos = -i * 12 - Math.random() * 10;
        sideElements.push(createBuilding(-35 - Math.random() * 15, zPos, 'left'));
        sideElements.push(createBuilding(35 + Math.random() * 15, zPos, 'right'));
    }
    
    // Add some decorations (trees, signs, lights)
    for (let i = 0; i < 30; i++) {
        const zPos = -i * 15;
        
        // Street lights
        const lightGroup = new THREE.Group();
        const poleGeom = new THREE.CylinderGeometry(0.2, 0.3, 8, 8);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x4a4a4a });
        const pole = new THREE.Mesh(poleGeom, poleMat);
        pole.position.y = 4;
        lightGroup.add(pole);
        
        const lampGeom = new THREE.SphereGeometry(0.8, 16, 16);
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xffffaa });
        const lamp = new THREE.Mesh(lampGeom, lampMat);
        lamp.position.y = 8.5;
        lightGroup.add(lamp);
        
        const light1 = lightGroup.clone();
        light1.position.set(-18, 0, zPos);
        light1.userData = { type: 'light', originalZ: zPos };
        scene.add(light1);
        decorations.push(light1);
        
        const light2 = lightGroup.clone();
        light2.position.set(18, 0, zPos);
        light2.userData = { type: 'light', originalZ: zPos };
        scene.add(light2);
        decorations.push(light2);
    }
    
    // Add colorful banners
    for (let i = 0; i < 20; i++) {
        const zPos = -i * 25 - 5;
        const bannerColors = [0xff006e, 0x3a86ff, 0x06d6a0, 0xffd166, 0x8338ec];
        
        const bannerMat = new THREE.MeshStandardMaterial({ 
            color: bannerColors[i % bannerColors.length],
            emissive: bannerColors[i % bannerColors.length],
            emissiveIntensity: 0.3
        });
        
        const banner1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4, 8), bannerMat);
        banner1.position.set(-20, 3, zPos);
        banner1.userData = { type: 'banner', originalZ: zPos };
        scene.add(banner1);
        decorations.push(banner1);
        
        const banner2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4, 8), bannerMat);
        banner2.position.set(20, 3, zPos);
        banner2.userData = { type: 'banner', originalZ: zPos };
        scene.add(banner2);
        decorations.push(banner2);
    }
}

function createRoad() {
    // Main road - more colorful
    const roadGeometry = new THREE.PlaneGeometry(30, 500);
    const roadMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2d3436,
        roughness: 0.8
    });
    road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -200;
    road.receiveShadow = true;
    scene.add(road);
    
    // Road edge glow
    const edgeMaterial = new THREE.MeshBasicMaterial({ color: 0x00d4ff });
    const leftEdge = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 500), edgeMaterial);
    leftEdge.rotation.x = -Math.PI / 2;
    leftEdge.position.set(-15, 0.02, -200);
    scene.add(leftEdge);
    
    const rightEdge = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 500), edgeMaterial);
    rightEdge.rotation.x = -Math.PI / 2;
    rightEdge.position.set(15, 0.02, -200);
    scene.add(rightEdge);
    
    // Lane markings - glowing
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    
    for (let i = 0; i < 50; i++) {
        const line1 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 6), lineMaterial);
        line1.rotation.x = -Math.PI / 2;
        line1.position.set(-4, 0.03, -i * 10);
        line1.userData = { type: 'roadMarking', originalZ: -i * 10 };
        scene.add(line1);
        
        const line2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 6), lineMaterial);
        line2.rotation.x = -Math.PI / 2;
        line2.position.set(4, 0.03, -i * 10);
        line2.userData = { type: 'roadMarking', originalZ: -i * 10 };
        scene.add(line2);
    }
    
    // Side barriers - neon
    const barrierMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x3a86ff, 
        emissive: 0x3a86ff, 
        emissiveIntensity: 0.5 
    });
    
    for (let i = 0; i < 100; i++) {
        const barrier1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 3), barrierMaterial);
        barrier1.position.set(-16, 0.6, -i * 5);
        barrier1.userData = { type: 'barrier', originalZ: -i * 5 };
        scene.add(barrier1);
        
        const barrier2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 3), barrierMaterial);
        barrier2.position.set(16, 0.6, -i * 5);
        barrier2.userData = { type: 'barrier', originalZ: -i * 5 };
        scene.add(barrier2);
    }
    
    // Add moving pedestrians
    const pedestrianColors = [0xe84393, 0x0984e3, 0x00b894, 0xfdcb6e, 0xd63031];
    for (let i = 0; i < 15; i++) {
        const zPos = -i * 30 - 10;
        const side = i % 2 === 0 ? -1 : 1;
        const xPos = side * (20 + Math.random() * 5);
        
        const personGroup = new THREE.Group();
        
        // Body
        const bodyMat = new THREE.MeshStandardMaterial({ 
            color: pedestrianColors[i % pedestrianColors.length] 
        });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.5, 0.5), bodyMat);
        body.position.y = 1.5;
        personGroup.add(body);
        
        // Head
        const headMat = new THREE.MeshStandardMaterial({ color: 0xffdbac });
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), headMat);
        head.position.y = 2.5;
        personGroup.add(head);
        
        personGroup.position.set(xPos, 0, zPos);
        personGroup.userData = { 
            type: 'pedestrian', 
            originalZ: zPos, 
            speed: 0.02 + Math.random() * 0.02,
            direction: side,
            animOffset: Math.random() * Math.PI * 2
        };
        scene.add(personGroup);
        decorations.push(personGroup);
    }
    
    // Add moving animals (dogs, cats)
    const animalColors = [0x8b4513, 0x654321, 0xf5f5dc, 0xffa500];
    for (let i = 0; i < 10; i++) {
        const zPos = -i * 40 - 15;
        const side = i % 2 === 0 ? -1 : 1;
        const xPos = side * (19 + Math.random() * 3);
        
        const animalGroup = new THREE.Group();
        
        // Body
        const bodyMat = new THREE.MeshStandardMaterial({ 
            color: animalColors[i % animalColors.length] 
        });
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 1), bodyMat);
        body.position.y = 0.5;
        animalGroup.add(body);
        
        // Head
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), bodyMat);
        head.position.set(0.5, 0.6, 0);
        animalGroup.add(head);
        
        // Tail
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), bodyMat);
        tail.position.set(-0.5, 0.6, 0);
        animalGroup.add(tail);
        
        animalGroup.position.set(xPos, 0, zPos);
        animalGroup.userData = { 
            type: 'animal', 
            originalZ: zPos, 
            speed: 0.03 + Math.random() * 0.03,
            direction: side,
            animOffset: Math.random() * Math.PI * 2
        };
        scene.add(animalGroup);
        decorations.push(animalGroup);
    }
}

function spawnStar() {
    const starGeometry = new THREE.OctahedronGeometry(1.5);
    const starMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffd166,
        emissive: 0xffd166,
        emissiveIntensity: 0.8,
        metalness: 0.5,
        roughness: 0.2
    });
    
    const star = new THREE.Mesh(starGeometry, starMaterial);
    const lane = Math.floor(Math.random() * 3);
    const spawnZ = playerCar3D ? playerCar3D.position.z - 150 : -150;
    star.position.set(lanePositions[lane], 1.8, spawnZ);
    star.rotation.y = Math.random() * Math.PI;
    star.userData = { lane: lane, type: 'star' };
    
    // Add glow
    const glowGeom = new THREE.SphereGeometry(2.5, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeom, glowMat);
    star.add(glow);
    
    scene.add(star);
    stars.push(star);
}

function spawnObstacle() {
    const types = ['box', 'barrier', 'cone', 'spike'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let obstacle;
    
    switch(type) {
        case 'box':
            const boxColors = [0xef476f, 0xd63031, 0xe17055];
            const boxMaterial = new THREE.MeshStandardMaterial({ 
                color: boxColors[Math.floor(Math.random() * boxColors.length)],
                emissive: boxColors[Math.floor(Math.random() * boxColors.length)],
                emissiveIntensity: 0.2
            });
            obstacle = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), boxMaterial);
            obstacle.position.y = 1.2;
            break;
            
        case 'barrier':
            const barrierColors = [0xff9f1c, 0xfdcb6e, 0xe84393];
            const barrierMaterial = new THREE.MeshStandardMaterial({ 
                color: barrierColors[Math.floor(Math.random() * barrierColors.length)],
                emissive: barrierColors[Math.floor(Math.random() * barrierColors.length)],
                emissiveIntensity: 0.3
            });
            obstacle = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 1), barrierMaterial);
            obstacle.position.y = 0.5;
            break;
            
        case 'cone':
            const coneColors = [0xff5400, 0xd63031, 0x00cec9];
            const coneMaterial = new THREE.MeshStandardMaterial({ 
                color: coneColors[Math.floor(Math.random() * coneColors.length)],
                emissive: coneColors[Math.floor(Math.random() * coneColors.length)],
                emissiveIntensity: 0.3
            });
            obstacle = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.5, 8), coneMaterial);
            obstacle.position.y = 0.9;
            break;
            
        case 'spike':
            const spikeMaterial = new THREE.MeshStandardMaterial({ 
                color: 0x636e72,
                metalness: 0.8,
                roughness: 0.2
            });
            obstacle = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 4), spikeMaterial);
            obstacle.position.y = 0.5;
            break;
    }
    
    const lane = Math.floor(Math.random() * 3);
    const spawnZ = playerCar3D ? playerCar3D.position.z - 150 : -150;
    obstacle.position.x = lanePositions[lane];
    obstacle.position.z = spawnZ;
    obstacle.userData = { lane: lane, type: 'obstacle' };
    
    scene.add(obstacle);
    obstacles.push(obstacle);
}

function clearGameObjects() {
    stars.forEach(s => scene.remove(s));
    obstacles.forEach(o => scene.remove(o));
    stars = [];
    obstacles = [];
    
    if (typeof playerTrailParticles !== 'undefined') {
        playerTrailParticles.forEach(p => scene.remove(p.mesh));
        playerTrailParticles = [];
    }
    if (typeof aiTrailParticles !== 'undefined') {
        aiTrailParticles.forEach(p => scene.remove(p.mesh));
        aiTrailParticles = [];
    }
}
