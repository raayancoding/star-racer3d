let stars = [];
let obstacles = [];
let road;

function createRoad() {
    const roadGeometry = new THREE.PlaneGeometry(30, 500);
    const roadMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1a1a2e,
        roughness: 0.8
    });
    road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -200;
    road.receiveShadow = true;
    scene.add(road);
    
    // Lane markings
    const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    
    for (let i = 0; i < 50; i++) {
        const line1 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 8), lineMaterial);
        line1.rotation.x = -Math.PI / 2;
        line1.position.set(-4, 0.01, -i * 10);
        line1.userData = { type: 'roadMarking', originalZ: -i * 10 };
        scene.add(line1);
        
        const line2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 8), lineMaterial);
        line2.rotation.x = -Math.PI / 2;
        line2.position.set(4, 0.01, -i * 10);
        line2.userData = { type: 'roadMarking', originalZ: -i * 10 };
        scene.add(line2);
    }
    
    // Side barriers
    const barrierMaterial = new THREE.MeshStandardMaterial({ color: 0x3a86ff, emissive: 0x3a86ff, emissiveIntensity: 0.3 });
    
    for (let i = 0; i < 100; i++) {
        const barrier1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 3), barrierMaterial);
        barrier1.position.set(-16, 0.5, -i * 5);
        barrier1.userData = { type: 'barrier', originalZ: -i * 5 };
        scene.add(barrier1);
        
        const barrier2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1, 3), barrierMaterial);
        barrier2.position.set(16, 0.5, -i * 5);
        barrier2.userData = { type: 'barrier', originalZ: -i * 5 };
        scene.add(barrier2);
    }
}

function createScenery() {
    const buildingColors = [0x2d3436, 0x636e72, 0x4a4a4a, 0x5a5a5a];
    
    for (let i = 0; i < 30; i++) {
        const height = 10 + Math.random() * 30;
        const width = 5 + Math.random() * 10;
        
        const buildingGeometry = new THREE.BoxGeometry(width, height, width);
        const buildingMaterial = new THREE.MeshStandardMaterial({ 
            color: buildingColors[Math.floor(Math.random() * buildingColors.length)]
        });
        
        const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
        const zPos = -i * 15 - Math.random() * 10;
        building.position.set(-30 - Math.random() * 20, height/2, zPos);
        building.userData = { type: 'building', originalZ: zPos };
        scene.add(building);
        
        const building2 = new THREE.Mesh(buildingGeometry, buildingMaterial);
        const zPos2 = -i * 15 - Math.random() * 10;
        building2.position.set(30 + Math.random() * 20, height/2, zPos2);
        building2.userData = { type: 'building', originalZ: zPos2 };
        scene.add(building2);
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
    star.position.set(lanePositions[lane], 3, spawnZ);
    star.rotation.y = Math.random() * Math.PI;
    star.userData = { lane: lane, type: 'star' };
    
    scene.add(star);
    stars.push(star);
}

function spawnObstacle() {
    const types = ['box', 'barrier', 'cone'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let obstacle;
    
    switch(type) {
        case 'box':
            const boxGeometry = new THREE.BoxGeometry(4, 4, 4);
            const boxMaterial = new THREE.MeshStandardMaterial({ color: 0xef476f });
            obstacle = new THREE.Mesh(boxGeometry, boxMaterial);
            obstacle.position.y = 2;
            break;
        case 'barrier':
            const barrierGeometry = new THREE.BoxGeometry(6, 2, 1);
            const barrierMaterial = new THREE.MeshStandardMaterial({ color: 0xff9f1c });
            obstacle = new THREE.Mesh(barrierGeometry, barrierMaterial);
            obstacle.position.y = 1;
            break;
        case 'cone':
            const coneGeometry = new THREE.ConeGeometry(1, 3, 8);
            const coneMaterial = new THREE.MeshStandardMaterial({ color: 0xff5400 });
            obstacle = new THREE.Mesh(coneGeometry, coneMaterial);
            obstacle.position.y = 1.5;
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
