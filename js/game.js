let worldOffset = 0;
let roadMarkings = [];
let barriers = [];
let buildings = [];

// Speed increase system - global
window.BASE_SPEED = 0.5;
window.currentSpeedLevel = 0;
let speedIncreaseTimer = 0;
let speedWarningActive = false;
const SPEED_INCREASE_INTERVAL = 10; // seconds
const MAX_SPEED_LEVEL = 10;

function updateSpeedSystem(delta) {
    if (!gameRunning) return;
    
    speedIncreaseTimer += delta;
    
    const speedLevelDisplay = document.getElementById('speed-level');
    const speedWarning = document.getElementById('speed-warning');
    
    // Show warning 2 seconds before speed increase
    if (speedIncreaseTimer >= SPEED_INCREASE_INTERVAL - 2 && !speedWarningActive && window.currentSpeedLevel < MAX_SPEED_LEVEL) {
        speedWarningActive = true;
        if (speedWarning) speedWarning.style.display = 'block';
    }
    
    // Increase speed
    if (speedIncreaseTimer >= SPEED_INCREASE_INTERVAL) {
        if (window.currentSpeedLevel < MAX_SPEED_LEVEL) {
            window.currentSpeedLevel++;
            // Speed increases based on car's base speed multiplier
            const carSpeedMultiplier = 0.1 * window.carBaseSpeed;
            gameSpeed = window.BASE_SPEED + (window.currentSpeedLevel * carSpeedMultiplier);
        }
        speedIncreaseTimer = 0;
        speedWarningActive = false;
        if (speedWarning) speedWarning.style.display = 'none';
    }
    
    // Update level display
    if (speedLevelDisplay) {
        speedLevelDisplay.textContent = window.currentSpeedLevel;
    }
}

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
    
    // Update speed system
    updateSpeedSystem(delta);
    
    gameTime += delta;
    
    const minutes = Math.floor(gameTime / 60);
    const seconds = Math.floor(gameTime % 60);
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    const diff = difficultySettings[settings.difficulty];
    
    if (Math.random() < diff.starSpawnRate) {
        spawnStar();
    }
    
    if (Math.random() < diff.obstacleSpawnRate) {
        spawnObstacle();
    }
    
    const speed = gameSpeed * 60 * delta;
    worldOffset += speed;
    
    // Update speed display - base speed + 5 km/h per level
    const baseDisplaySpeed = 40 + (window.carBaseSpeed * 10); // 50, 60, 70, 80, 90
    const displaySpeed = Math.floor(baseDisplaySpeed + (window.currentSpeedLevel * 5));
    const speedDisplay = document.getElementById('current-speed');
    if (speedDisplay) speedDisplay.textContent = displaySpeed;
    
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
    
    // Move road markings - infinite scroll
    const playerZ = playerCar3D.position.z;
    roadMarkings.forEach(marking => {
        if (marking.position.z > playerZ + 30) {
            marking.position.z -= 500;
        }
        if (marking.position.z < playerZ - 200) {
            marking.position.z += 500;
        }
    });
    
    // Move barriers - infinite scroll
    barriers.forEach(barrier => {
        if (barrier.position.z > playerZ + 30) {
            barrier.position.z -= 500;
        }
        if (barrier.position.z < playerZ - 200) {
            barrier.position.z += 500;
        }
    });
    
    // Move road with player (keeps road centered)
    if (road && playerCar3D) {
        window.road.position.z = playerCar3D.position.z - 200;
    }
    
    // Move buildings with player - infinite scroll
    buildings.forEach(building => {
        if (building.position.z > playerZ + 50) {
            building.position.z -= 450;
        }
        if (building.position.z < playerZ - 200) {
            building.position.z += 450;
        }
    });
    
    // Move decorations - infinite scroll
    decorations.forEach(dec => {
        if (dec.position.z > playerZ + 50) {
            dec.position.z -= 375;
        }
        if (dec.position.z < playerZ - 200) {
            dec.position.z += 375;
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
    camera.position.z = playerCar3D.position.z + 25;
    camera.position.y = 12;
    camera.lookAt(playerCar3D.position.x, 2, playerCar3D.position.z - 15);
    
    rotateWheels();
    updateTrailParticles(delta);
    updateMinimap();
    
    updateAI();
    checkCollisions();
}
