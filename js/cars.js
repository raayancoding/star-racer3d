let playerCar3D, aiCar3D;
let gameSpeed = 0.5;
let playerWheels = [], aiWheels = [];
let playerTrailParticles = [];
let aiTrailParticles = [];

let garageScene, garageCamera, garageRenderer, previewCar;

function createCarMesh(color, carId, forTrail = false) {
    const carGroup = new THREE.Group();
    
    const carData = carDatabase[carId] || carDatabase.swiftling;
    
    let sizeMultiplier = 0.8 + (carData.size - 1) * 0.3;
    let bodyWidth = 3.2 * sizeMultiplier;
    let bodyHeight = 1.2 * sizeMultiplier;
    let bodyLength = 5.5 * sizeMultiplier;
    let wheelSize = 1 * sizeMultiplier;
    
    const bodyMaterial = new THREE.MeshStandardMaterial({ 
        color: color,
        metalness: 0.6,
        roughness: 0.3
    });
    
    const accentMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x222222,
        metalness: 0.8,
        roughness: 0.2
    });
    
    const glowMaterial = new THREE.MeshBasicMaterial({ color: 0x00d4ff });
    
    // Category-specific design
    const category = carData.category;
    const isCompact = category === 'Compact Racers';
    const isMid = category === 'Mid Cruisers';
    const isHeavy = category === 'Heavy Beasts';
    
    // Base body
    const bodyGeometry = new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyLength);
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = bodyHeight / 2 + wheelSize;
    body.castShadow = true;
    carGroup.add(body);
    
    // Cabin design varies by category
    let cabinHeight = bodyHeight * 0.6;
    if (isCompact) {
        // Sleek, low cabin for sporty look
        cabinHeight = bodyHeight * 0.5;
    } else if (isHeavy) {
        // Taller cabin for bigger cars
        cabinHeight = bodyHeight * 0.7;
    }
    
    const cabinGeometry = new THREE.BoxGeometry(bodyWidth * 0.8, cabinHeight, bodyLength * 0.4);
    const cabinMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x111111, 
        metalness: 0.9, 
        roughness: 0.1 
    });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(0, bodyHeight + wheelSize + cabinHeight * 0.3, -bodyLength * 0.1);
    carGroup.add(cabin);
    
    // Wheels - more detailed for higher tiers
    const wheelGeometry = new THREE.CylinderGeometry(wheelSize, wheelSize, 0.5, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
    
    const wheelPositions = [
        [-bodyWidth/2, wheelSize, bodyLength/3],
        [bodyWidth/2, wheelSize, bodyLength/3],
        [-bodyWidth/2, wheelSize, -bodyLength/3],
        [bodyWidth/2, wheelSize, -bodyLength/3]
    ];
    
    const wheels = [];
    wheelPositions.forEach(pos => {
        const wheelGroup = new THREE.Group();
        
        // Main wheel
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.rotation.z = Math.PI / 2;
        wheelGroup.add(wheel);
        
        // Wheel rim detail for higher tiers
        if (carData.strength >= 3) {
            const rimGeometry = new THREE.TorusGeometry(wheelSize * 0.6, wheelSize * 0.15, 8, 16);
            const rimMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.9 });
            const rim = new THREE.Mesh(rimGeometry, rimMaterial);
            rim.rotation.y = Math.PI / 2;
            wheelGroup.add(rim);
        }
        
        wheelGroup.position.set(...pos);
        carGroup.add(wheelGroup);
        wheels.push(wheel);
    });
    
    if (!forTrail) {
        playerWheels = wheels;
    }
    
    const headlightGeometry = new THREE.BoxGeometry(0.5 * sizeMultiplier, 0.3 * sizeMultiplier, 0.1);
    const headlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffcc });
    
    const hl1 = new THREE.Mesh(headlightGeometry, headlightMaterial);
    hl1.position.set(-bodyWidth/3, bodyHeight/2 + wheelSize, bodyLength/2 + 0.05);
    carGroup.add(hl1);
    
    const hl2 = new THREE.Mesh(headlightGeometry, headlightMaterial);
    hl2.position.set(bodyWidth/3, bodyHeight/2 + wheelSize, bodyLength/2 + 0.05);
    carGroup.add(hl2);
    
    const taillightMaterial = new THREE.MeshBasicMaterial({ color: 0xff0044 });
    
    const tl1 = new THREE.Mesh(headlightGeometry, taillightMaterial);
    tl1.position.set(-bodyWidth/3, bodyHeight/2 + wheelSize, -bodyLength/2 - 0.05);
    carGroup.add(tl1);
    
    const tl2 = new THREE.Mesh(headlightGeometry, taillightMaterial);
    tl2.position.set(bodyWidth/3, bodyHeight/2 + wheelSize, -bodyLength/2 - 0.05);
    carGroup.add(tl2);
    
    // Category-specific enhancements
    if (isCompact) {
        // Sport spoiler
        const spoilerGeometry = new THREE.BoxGeometry(bodyWidth * 0.9, 0.1, 0.4);
        const spoiler = new THREE.Mesh(spoilerGeometry, accentMaterial);
        spoiler.position.set(0, bodyHeight + wheelSize + 0.2, -bodyLength/2 - 0.2);
        carGroup.add(spoiler);
        
        // Side skirts
        const skirtGeometry = new THREE.BoxGeometry(0.1, 0.3, bodyLength * 0.7);
        const skirt1 = new THREE.Mesh(skirtGeometry, accentMaterial);
        skirt1.position.set(-bodyWidth/2 - 0.05, wheelSize, 0);
        carGroup.add(skirt1);
        
        const skirt2 = new THREE.Mesh(skirtGeometry, accentMaterial);
        skirt2.position.set(bodyWidth/2 + 0.05, wheelSize, 0);
        carGroup.add(skirt2);
    } else if (isMid) {
        // Roof rack or cargo box
        const cargoGeometry = new THREE.BoxGeometry(bodyWidth * 0.5, 0.3, bodyLength * 0.3);
        const cargoMaterial = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.5 });
        const cargo = new THREE.Mesh(cargoGeometry, cargoMaterial);
        cargo.position.set(0, bodyHeight + wheelSize + cabinHeight * 0.3 + 0.2, 0);
        carGroup.add(cargo);
        
        // Side mirrors
        const mirrorGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.3);
        const mirror1 = new THREE.Mesh(mirrorGeometry, accentMaterial);
        mirror1.position.set(-bodyWidth/2 - 0.1, bodyHeight + wheelSize, bodyLength * 0.2);
        carGroup.add(mirror1);
        
        const mirror2 = new THREE.Mesh(mirrorGeometry, accentMaterial);
        mirror2.position.set(bodyWidth/2 + 0.1, bodyHeight + wheelSize, bodyLength * 0.2);
        carGroup.add(mirror2);
        
        // Fog lights
        const fogGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.1);
        const fogMaterial = new THREE.MeshBasicMaterial({ color: 0xffffaa });
        const fog1 = new THREE.Mesh(fogGeometry, fogMaterial);
        fog1.position.set(-bodyWidth/4, wheelSize + 0.2, bodyLength/2 + 0.05);
        carGroup.add(fog1);
        
        const fog2 = new THREE.Mesh(fogGeometry, fogMaterial);
        fog2.position.set(bodyWidth/4, wheelSize + 0.2, bodyLength/2 + 0.05);
        carGroup.add(fog2);
    } else if (isHeavy) {
        // Heavy armor plates
        const armorGeometry = new THREE.BoxGeometry(bodyWidth * 0.6, 0.2, bodyLength * 0.3);
        const armorMaterial = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7, roughness: 0.5 });
        
        const armorTop = new THREE.Mesh(armorGeometry, armorMaterial);
        armorTop.position.set(0, bodyHeight + wheelSize + cabinHeight * 0.3 + 0.3, 0);
        carGroup.add(armorTop);
        
        // Bull bar front
        const bullBarGeometry = new THREE.BoxGeometry(bodyWidth * 1.1, 0.6, 0.3);
        const bullBar = new THREE.Mesh(bullBarGeometry, armorMaterial);
        bullBar.position.set(0, wheelSize + 0.3, bodyLength/2 + 0.15);
        carGroup.add(bullBar);
        
        // Extra large wheels with tread
        const largeWheelGeometry = new THREE.CylinderGeometry(wheelSize * 1.2, wheelSize * 1.2, 0.6, 16);
        
        // Roll cage visible
        const cageGeometry = new THREE.TorusGeometry(bodyWidth * 0.3, 0.08, 8, 16, Math.PI);
        const cageMaterial = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.8 });
        const cage = new THREE.Mesh(cageGeometry, cageMaterial);
        cage.position.set(0, bodyHeight + wheelSize + cabinHeight * 0.3, -bodyLength * 0.1);
        cage.rotation.x = Math.PI / 2;
        carGroup.add(cage);
        
        // Roof light bar
        const lightBarGeometry = new THREE.BoxGeometry(bodyWidth * 0.4, 0.15, 0.15);
        const lightBar = new THREE.Mesh(lightBarGeometry, glowMaterial);
        lightBar.position.set(0, bodyHeight + wheelSize + cabinHeight * 0.3 + 0.4, 0);
        carGroup.add(lightBar);
    }
    
    // Add glow underglow for higher tier cars
    if (carData.speed >= 4) {
        const underglowGeometry = new THREE.PlaneGeometry(bodyWidth * 0.8, bodyLength * 0.8);
        const underglowMaterial = new THREE.MeshBasicMaterial({ 
            color: color,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        const underglow = new THREE.Mesh(underglowGeometry, underglowMaterial);
        underglow.rotation.x = Math.PI / 2;
        underglow.position.y = 0.1;
        carGroup.add(underglow);
    }
    
    return carGroup;
}

function createPlayerCar() {
    if (playerCar3D) scene.remove(playerCar3D);
    const colorHex = colorDatabase[playerProgress.selectedColor]?.hex || '#ef476f';
    playerCar3D = createCarMesh(colorHex, playerProgress.selectedCar);
    playerCar3D.position.set(0, 0, 0);
    playerCar3D.visible = true;
    scene.add(playerCar3D);
    
    playerWheels = [];
    playerCar3D.children.forEach(child => {
        if (child.children && child.children[0] && child.children[0].geometry && child.children[0].geometry.type === 'CylinderGeometry') {
            playerWheels.push(child.children[0]);
        }
    });
    
    const carData = carDatabase[playerProgress.selectedCar];
    playerObstacleDashes = carData ? carData.obstacleDash : 0;
}

function createAICar() {
    if (aiCar3D) scene.remove(aiCar3D);
    aiCar3D = createCarMesh(0x8338ec, 'swiftling');
    aiCar3D.position.set(0, 0, -8);
    aiCar3D.visible = true;
    scene.add(aiCar3D);
    
    aiWheels = [];
    aiCar3D.children.forEach(child => {
        if (child.children && child.children[0] && child.children[0].geometry && child.children[0].geometry.type === 'CylinderGeometry') {
            aiWheels.push(child.children[0]);
        }
    });
}

function rotateWheels() {
    const speed = gameSpeed * 0.5;
    
    playerWheels.forEach(wheel => {
        wheel.rotation.x += speed;
    });
    
    aiWheels.forEach(wheel => {
        wheel.rotation.x += speed;
    });
}

function createTrailParticle(car, isPlayer) {
    const geometry = new THREE.SphereGeometry(0.3, 8, 8);
    const material = new THREE.MeshBasicMaterial({
        color: isPlayer ? playerProgress.selectedColor : 0x8338ec,
        transparent: true,
        opacity: 0.6
    });
    const particle = new THREE.Mesh(geometry, material);
    
    const offsetX = (Math.random() - 0.5) * 2;
    particle.position.set(
        car.position.x + offsetX,
        0.5,
        car.position.z - 3
    );
    
    scene.add(particle);
    
    return {
        mesh: particle,
        life: 1.0,
        velocity: new THREE.Vector3(0, 0.02, -0.1)
    };
}

function updateTrailParticles(delta) {
    if (gameRunning && !playerRespawning) {
        if (Math.random() < 0.3) {
            playerTrailParticles.push(createTrailParticle(playerCar3D, true));
        }
    }
    
    if (gameRunning && !aiRespawning) {
        if (Math.random() < 0.3) {
            aiTrailParticles.push(createTrailParticle(aiCar3D, false));
        }
    }
    
    playerTrailParticles = playerTrailParticles.filter(p => {
        p.life -= delta * 2;
        p.mesh.position.add(p.velocity);
        p.mesh.material.opacity = p.life * 0.6;
        p.mesh.scale.setScalar(p.life);
        
        if (p.life <= 0) {
            scene.remove(p.mesh);
            return false;
        }
        return true;
    });
    
    aiTrailParticles = aiTrailParticles.filter(p => {
        p.life -= delta * 2;
        p.mesh.position.add(p.velocity);
        p.mesh.material.opacity = p.life * 0.6;
        p.mesh.scale.setScalar(p.life);
        
        if (p.life <= 0) {
            scene.remove(p.mesh);
            return false;
        }
        return true;
    });
}

function updatePlayerCar() {
    if (!playerCar3D || playerRespawning) return;
    
    playerCar3D.position.x += (lanePositions[playerLane] - playerCar3D.position.x) * 0.15;
    
    const targetTilt = (lanePositions[playerLane] - playerCar3D.position.x) * 0.05;
    playerCar3D.rotation.z = -targetTilt;
}

setInterval(updatePlayerCar, 16);

function respawnPlayer() {
    if (!playerRespawning) return;
    
    playerCar3D.position.x = lanePositions[playerLane];
    playerCar3D.position.z = 0;
    playerCar3D.visible = true;
    playerRespawning = false;
    
    const carData = carDatabase[playerProgress.selectedCar];
    playerObstacleDashes = carData ? carData.obstacleDash : 0;
    
    showMessage("RESPAWNED!", "#06d6a0");
    updateObstacleDashDisplay();
}

function respawnAI() {
    if (!aiRespawning) return;
    
    aiCar3D.position.x = lanePositions[aiLane];
    aiCar3D.position.z = -8;
    aiCar3D.visible = true;
    aiRespawning = false;
    aiLastStarTime = gameTime;
}

function crashPlayer() {
    if (playerRespawning) return;
    
    if (playerObstacleDashes > 0) {
        playerObstacleDashes--;
        showMessage(`HIT! ${playerObstacleDashes} dashes left`, "#ff9f1c");
        updateObstacleDashDisplay();
        return;
    }
    
    playerCar3D.visible = false;
    playerRespawning = true;
    
    showMessage("CRASHED! Respawning...", "#ef476f");
    
    clearTimeout(playerRespawnTimer);
    playerRespawnTimer = setTimeout(respawnPlayer, RESPAWN_TIME);
}

function crashAI() {
    if (aiRespawning) return;
    
    aiCar3D.visible = false;
    aiRespawning = true;
    
    clearTimeout(aiRespawnTimer);
    aiRespawnTimer = setTimeout(respawnAI, RESPAWN_TIME);
}

function showMessage(text, color) {
    const hud = document.getElementById('hud');
    let msgEl = document.getElementById('crash-message');
    
    if (!msgEl) {
        msgEl = document.createElement('div');
        msgEl.id = 'crash-message';
        msgEl.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:2rem;font-weight:900;z-index:200;text-shadow:0 0 20px currentColor;';
        hud.appendChild(msgEl);
    }
    
    msgEl.textContent = text;
    msgEl.style.color = color;
    msgEl.style.display = 'block';
    
    setTimeout(() => {
        msgEl.style.display = 'none';
    }, 800);
}

function updateObstacleDashDisplay() {
    const dashEl = document.getElementById('dash-count');
    if (dashEl) {
        const carData = carDatabase[playerProgress.selectedCar];
        const maxDashes = carData ? carData.obstacleDash : 0;
        dashEl.textContent = `${playerObstacleDashes}/${maxDashes}`;
    }
}

function updateMinimap() {
    const playerDot = document.getElementById('minimap-player');
    const aiDot = document.getElementById('minimap-ai');
    
    if (playerDot && aiDot && playerCar3D && aiCar3D) {
        const playerPercent = Math.max(10, Math.min(90, 90 + (playerCar3D.position.z / 150) * 80));
        const aiPercent = Math.max(10, Math.min(90, 90 + (aiCar3D.position.z / 150) * 80));
        
        const playerLanePercent = [15, 50, 85][playerLane];
        const aiLanePercent = [15, 50, 85][aiLane];
        
        playerDot.style.left = playerLanePercent + '%';
        playerDot.style.top = playerPercent + '%';
        
        aiDot.style.left = aiLanePercent + '%';
        aiDot.style.top = aiPercent + '%';
        
        playerDot.style.opacity = playerRespawning ? '0.3' : '1';
        aiDot.style.opacity = aiRespawning ? '0.3' : '1';
    }
}

function initGaragePreview() {
    const container = document.getElementById('car-preview-container');
    if (!container) return;
    
    garageScene = new THREE.Scene();
    garageScene.background = new THREE.Color(0x1a1a2e);
    
    garageCamera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    garageCamera.position.set(8, 5, 8);
    garageCamera.lookAt(0, 1, 0);
    
    garageRenderer = new THREE.WebGLRenderer({ antialias: true });
    garageRenderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(garageRenderer.domElement);
    
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    garageScene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 10, 5);
    garageScene.add(dirLight);
    
    const pointLight = new THREE.PointLight(0x00d4ff, 0.5, 50);
    pointLight.position.set(0, 5, 0);
    garageScene.add(pointLight);
    
    const groundGeo = new THREE.PlaneGeometry(20, 20);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0f });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    garageScene.add(ground);
    
    updateGaragePreviewCar();
    animateGaragePreview();
}

function updateGaragePreviewCar() {
    if (previewCar) {
        garageScene.remove(previewCar);
    }
    
    const colorHex = colorDatabase[garagePreview.color]?.hex || '#ef476f';
    previewCar = createCarMesh(colorHex, garagePreview.car);
    previewCar.position.set(0, 0, 0);
    previewCar.rotation.y = Math.PI / 4;
    garageScene.add(previewCar);
}

function animateGaragePreview() {
    if (!garageRenderer) return;
    
    requestAnimationFrame(animateGaragePreview);
    
    if (previewCar) {
        previewCar.rotation.y += 0.01;
    }
    
    garageRenderer.render(garageScene, garageCamera);
}

function cleanupGaragePreview() {
    if (garageRenderer) {
        garageRenderer.dispose();
        const container = document.getElementById('car-preview-container');
        if (container && garageRenderer.domElement) {
            container.removeChild(garageRenderer.domElement);
        }
        garageRenderer = null;
    }
}
