// AI obstacle dashes
let aiObstacleDashes = 0;

function updateAI() {
    if (aiRespawning) return;
    
    const diff = difficultySettings[settings.difficulty];
    
    let targetLane = aiLane;
    
    let nearestStar = null;
    let nearestDist = Infinity;
    
    stars.forEach(star => {
        const dist = star.position.z - aiCar3D.position.z;
        if (Math.abs(dist) < nearestDist && dist < 0) {
            nearestDist = Math.abs(dist);
            nearestStar = star;
        }
    });
    
    if (nearestStar) {
        targetLane = nearestStar.userData.lane;
    }
    
    obstacles.forEach(obs => {
        const dz = obs.position.z - aiCar3D.position.z;
        if (dz < 0 && dz > -15) {
            if (Math.abs(dz) < 5) {
                targetLane = (targetLane + 1) % 3;
            }
        }
    });
    
    if (targetLane !== aiLane && Math.random() < 0.08 * diff.aiSpeed) {
        aiLane = targetLane;
    }
    
    aiCar3D.position.x += (lanePositions[aiLane] - aiCar3D.position.x) * 0.12 * diff.aiSpeed;
    
    const targetTilt = (lanePositions[aiLane] - aiCar3D.position.x) * 0.05;
    aiCar3D.rotation.z = -targetTilt;
    
    for (let i = stars.length - 1; i >= 0; i--) {
        const star = stars[i];
        if (Math.abs(star.position.z - aiCar3D.position.z) < 4 && 
            Math.abs(star.position.x - aiCar3D.position.x) < 4) {
            scene.remove(star);
            stars.splice(i, 1);
            aiStars++;
            aiLastStarTime = gameTime;
            document.getElementById('ai-stars').textContent = aiStars;
            
            if (aiStars >= window.WIN_STARS) {
                endGame(false);
                return;
            }
        }
    }
    
    obstacles.forEach((obs, index) => {
        if (Math.abs(obs.position.z - aiCar3D.position.z) < 5 && 
            Math.abs(obs.position.x - aiCar3D.position.x) < 4) {
            scene.remove(obs);
            obstacles.splice(index, 1);
            
            if (aiObstacleDashes > 0) {
                aiObstacleDashes--;
            } else {
                crashAI();
            }
        }
    });
    
    const timeSinceLastStar = gameTime - aiLastStarTime;
    
    if (timeSinceLastStar >= 10) {
        crashAI();
    }
}

function checkCollisions() {
    if (playerRespawning) return;
    
    for (let i = stars.length - 1; i >= 0; i--) {
        const star = stars[i];
        if (Math.abs(star.position.z - playerCar3D.position.z) < 4 && 
            Math.abs(star.position.x - playerCar3D.position.x) < 4) {
            scene.remove(star);
            stars.splice(i, 1);
            playerStars++;
            document.getElementById('player-stars').textContent = playerStars;
            
            if (playerStars >= window.WIN_STARS) {
                endGame(true);
                return;
            }
        }
    }
    
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obs = obstacles[i];
        if (Math.abs(obs.position.z - playerCar3D.position.z) < 5 && 
            Math.abs(obs.position.x - playerCar3D.position.x) < 4) {
            scene.remove(obs);
            obstacles.splice(i, 1);
            crashPlayer();
        }
    }
}
