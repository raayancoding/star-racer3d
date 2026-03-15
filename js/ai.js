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
    
    stars.forEach((star, index) => {
        if (Math.abs(star.position.z - aiCar3D.position.z) < 4 && 
            Math.abs(star.position.x - aiCar3D.position.x) < 4) {
            scene.remove(star);
            stars.splice(index, 1);
            aiStars++;
            aiLastStarTime = gameTime;
            document.getElementById('ai-stars').textContent = aiStars;
            
            if (aiStars >= WIN_STARS) {
                endGame(false);
            }
        }
    });
    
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
    const timerPercent = Math.max(0, (10 - timeSinceLastStar) / 10 * 100);
    document.getElementById('ai-timer-fill').style.width = timerPercent + '%';
    
    if (timeSinceLastStar >= 10) {
        crashAI();
    }
}

function checkCollisions() {
    if (playerRespawning) return;
    
    stars.forEach((star, index) => {
        if (Math.abs(star.position.z - playerCar3D.position.z) < 4 && 
            Math.abs(star.position.x - playerCar3D.position.x) < 4) {
            scene.remove(star);
            stars.splice(index, 1);
            playerStars++;
            document.getElementById('player-stars').textContent = playerStars;
            
            if (playerStars >= WIN_STARS) {
                endGame(true);
            }
        }
    });
    
    obstacles.forEach((obs, index) => {
        if (Math.abs(obs.position.z - playerCar3D.position.z) < 5 && 
            Math.abs(obs.position.x - playerCar3D.position.x) < 4) {
            scene.remove(obs);
            obstacles.splice(index, 1);
            crashPlayer();
        }
    });
}
