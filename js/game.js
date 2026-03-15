let worldOffset = 0;
let roadMarkings = [];
let barriers = [];
let buildings = [];

function initWorldArrays() {
    roadMarkings = [];
    barriers = [];
    buildings = [];
    
    scene.children.forEach(child => {
        if (child.userData) {
            if (child.userData.type === 'roadMarking') {
                roadMarkings.push(child);
            }
            if (child.userData.type === 'barrier') {
                barriers.push(child);
            }
            if (child.userData.type === 'building') {
                buildings.push(child);
            }
        }
        if (child.geometry && child.geometry.type === 'PlaneGeometry' && child.geometry.parameters.width > 1) {
            window.road = child;
        }
    });
}

function updateGame(delta) {
    if (!gameRunning) return;
    
    gameTime += delta;
    
    const minutes = Math.floor(gameTime / 60);
    const seconds = Math.floor(gameTime % 60);
    document.getElementById('timer').textContent = 
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    const diff = difficultySettings[settings.difficulty];
    
    if (Math.random() < diff.starSpawnRate) {
        spawnStar();
    }
    
    if (Math.random() < diff.obstacleSpawnRate) {
        spawnObstacle();
    }
    
    const speed = gameSpeed * 60 * delta;
    worldOffset += speed;
    
    // Update speed display
    const speedPercent = Math.min(100, (speed / 0.5) * 100);
    document.getElementById('speed-fill').style.width = speedPercent + '%';
    
    stars.forEach((star, index) => {
        star.position.z += speed;
        star.rotation.y += delta * 2;
        star.rotation.x += delta;
        
        if (star.position.z > 30) {
            scene.remove(star);
            stars.splice(index, 1);
        }
    });
    
    obstacles.forEach((obs, index) => {
        obs.position.z += speed;
        
        if (obs.position.z > 30) {
            scene.remove(obs);
            obstacles.splice(index, 1);
        }
    });
    
    // Move road markings
    roadMarkings.forEach(marking => {
        marking.position.z += speed;
        if (marking.position.z > 50) {
            marking.position.z -= 500;
        }
    });
    
    // Move barriers
    barriers.forEach(barrier => {
        barrier.position.z += speed;
        if (barrier.position.z > 50) {
            barrier.position.z -= 500;
        }
    });
    
    // Move road with player (keeps road centered)
    if (road && playerCar3D) {
        window.road.position.z = playerCar3D.position.z - 200;
    }
    
    // Move buildings with player
    buildings.forEach(building => {
        const relativeZ = building.userData.originalZ + worldOffset;
        building.position.z = ((relativeZ % 450) + playerCar3D.position.z - 200);
        if (building.position.z > playerCar3D.position.z + 50) {
            building.position.z -= 450;
        }
    });
    
    // Move decorations (lights, banners, pedestrians, animals)
    decorations.forEach(dec => {
        const relativeZ = dec.userData.originalZ + worldOffset;
        dec.position.z = ((relativeZ % 375) + playerCar3D.position.z - 200);
        if (dec.position.z > playerCar3D.position.z + 50) {
            dec.position.z -= 375;
        }
        
        // Animate pedestrians and animals
        if (dec.userData.type === 'pedestrian' || dec.userData.type === 'animal') {
            const animSpeed = gameTime * 10 + dec.userData.animOffset;
            dec.position.y = Math.abs(Math.sin(animSpeed)) * 0.3;
            // Slight side to side movement
            dec.position.x += Math.sin(animSpeed * 0.5) * 0.01 * dec.userData.direction;
        }
    });
    
    // Update car positions
    if (!playerRespawning) {
        playerCar3D.position.z -= speed * 0.5;
    }
    if (!aiRespawning) {
        aiCar3D.position.z -= speed * 0.6;
    }
    
    // Camera follows player
    camera.position.z = playerCar3D.position.z + 35;
    camera.lookAt(playerCar3D.position.x, 0, playerCar3D.position.z - 20);
    
    rotateWheels();
    updateTrailParticles(delta);
    updateMinimap();
    
    updateAI();
    checkCollisions();
}
