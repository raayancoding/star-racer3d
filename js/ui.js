// UI Functions
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

function showMainMenu() {
    loadProgress(); // Reload progress from localStorage
    loadLeaderboard(); // Reload leaderboard
    updateStarDisplay();
    updateLeaderboardDisplay();
    currentState = GameState.MENU;
    showScreen('main-menu');
}

function updateLeaderboardDisplay() {
    const leaderboardList = document.getElementById('leaderboard-list');
    if (!leaderboardList) return;
    
    let html = '';
    leaderboard.forEach((entry, index) => {
        const isRaayan = entry.name === "Raayan";
        html += `<div class="leaderboard-entry ${isRaayan ? 'top-player' : ''}">
            <span class="rank">#${index + 1}</span>
            <span class="name">${entry.name}</span>
            <span class="score">⭐${entry.stars}</span>
            <span class="time">${entry.time}s</span>
            <span class="car">${entry.car}</span>
        </div>`;
    });
    leaderboardList.innerHTML = html;
}

function showGarage() {
    // Initialize garage preview
    setTimeout(() => {
        initGaragePreview();
    }, 100);
    
    renderGarage();
    currentState = GameState.GARAGE;
    showScreen('garage-screen');
}

function showSettings() {
    currentState = GameState.SETTINGS;
    showScreen('settings-screen');
}

function hideGarage() {
    cleanupGaragePreview();
}

function updateStarDisplay() {
    const starDisplays = document.querySelectorAll('.star-currency');
    starDisplays.forEach(el => {
        el.textContent = playerProgress.stars;
    });
}

// Garage rendering
function renderGarage() {
    updateStarDisplay();
    
    const carGrid = document.getElementById('car-grid');
    const colorGrid = document.getElementById('color-grid');
    
    // Render cars by category
    const categories = ['Compact Racers', 'Mid Cruisers', 'Heavy Beasts'];
    let carHtml = '';
    
    categories.forEach(cat => {
        const carsInCat = Object.entries(carDatabase).filter(([id, car]) => car.category === cat);
        
        carsInCat.forEach(([id, car]) => {
            const owned = ownsCar(id);
            const selected = playerProgress.selectedCar === id;
            const canAfford = playerProgress.stars >= car.cost;
            
            // Create stat bars
            const maxStat = 5;
            const speedPercent = (car.speed / maxStat) * 100;
            const sizePercent = (car.size / maxStat) * 100;
            const strengthPercent = (car.strength / maxStat) * 100;
            
            carHtml += `
                <div class="garage-item ${owned ? 'owned' : ''} ${selected ? 'selected' : ''}" 
                     data-car="${id}" onclick="event.stopPropagation(); previewCarItem('${id}')">
                    <div class="item-name">${car.name}</div>
                    <div class="item-stats">
                        <div class="stat-bar">
                            <span class="stat-label">Speed</span>
                            <div class="stat-track"><div class="stat-fill speed" style="width: ${speedPercent}%"></div></div>
                        </div>
                        <div class="stat-bar">
                            <span class="stat-label">Size</span>
                            <div class="stat-track"><div class="stat-fill size" style="width: ${sizePercent}%"></div></div>
                        </div>
                        <div class="stat-bar">
                            <span class="stat-label">Strength</span>
                            <div class="stat-track"><div class="stat-fill strength" style="width: ${strengthPercent}%"></div></div>
                        </div>
                    </div>
                    <div class="item-cost">${owned ? 'OWNED' : car.cost + ' ⭐'}</div>
                    <div class="item-dashes">Dashes: ${car.obstacleDash}</div>
                    ${!owned ? `<button class="buy-btn" onclick="event.stopPropagation(); buyCarItem('${id}')" ${!canAfford ? 'disabled' : ''}>BUY</button>` : ''}
                    ${owned && !selected ? `<button class="select-btn" onclick="event.stopPropagation(); selectCarItem('${id}')">SELECT</button>` : ''}
                    ${selected ? '<div class="selected-badge">SELECTED</div>' : ''}
                </div>
            `;
        });
    });
    
    carGrid.innerHTML = carHtml;
    
    // Render colors
    let colorHtml = '';
    Object.entries(colorDatabase).forEach(([id, color]) => {
        const owned = ownsColor(id);
        const selected = playerProgress.selectedColor === id;
        const canAfford = playerProgress.stars >= color.cost;
        
        colorHtml += `
            <div class="color-item ${owned ? 'owned' : ''} ${selected ? 'selected' : ''}" 
                 data-color="${id}" onclick="event.stopPropagation(); previewColorItem('${id}')">
                <div class="color-preview" style="background: ${color.hex};"></div>
                <div class="color-name">${color.name}</div>
                <div class="color-cost">${owned ? 'OWNED' : color.cost + ' ⭐'}</div>
                ${owned ? (selected ? '<div class="selected-badge">SELECTED</div>' : `<button class="select-btn" onclick="event.stopPropagation(); selectColorItem('${id}')">SELECT</button>`) : 
                    `<button class="buy-btn" onclick="event.stopPropagation(); buyColorItem('${id}')" ${!canAfford ? 'disabled' : ''}>BUY</button>`}
            </div>
        `;
    });
    
    colorGrid.innerHTML = colorHtml;
}

// Garage preview handlers
function previewCarItem(carId) {
    setGaragePreviewCar(carId);
    updateGaragePreviewCar();
    
    // Highlight selected in UI
    document.querySelectorAll('.garage-item').forEach(el => el.classList.remove('selected'));
    const item = document.querySelector(`.garage-item[data-car="${carId}"]`);
    if (item) item.classList.add('selected');
}

function previewColorItem(colorId) {
    setGaragePreviewColor(colorId);
    updateGaragePreviewCar();
    
    // Highlight selected in UI
    document.querySelectorAll('.color-item').forEach(el => el.classList.remove('selected'));
    const item = document.querySelector(`.color-item[data-color="${colorId}"]`);
    if (item) item.classList.add('selected');
}

// Garage actions
function buyCarItem(carId) {
    if (buyCar(carId)) {
        renderGarage();
    }
}

function selectCarItem(carId) {
    if (selectCar(carId)) {
        // Update preview to match selected
        setGaragePreviewCar(carId);
        setGaragePreviewColor(playerProgress.selectedColor);
        updateGaragePreviewCar();
        renderGarage();
    }
}

function buyColorItem(colorId) {
    if (buyColor(colorId)) {
        renderGarage();
    }
}

function selectColorItem(colorId) {
    if (selectColor(colorId)) {
        // Update preview
        setGaragePreviewColor(colorId);
        updateGaragePreviewCar();
        renderGarage();
    }
}

function toggleSetting(type) {
    const btn = document.getElementById(type + '-toggle');
    btn.classList.toggle('active');
    settings[type] = btn.classList.contains('active');
}

function setDifficulty(diff, btn) {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    settings.difficulty = diff;
}

function startGame() {
    currentState = GameState.PLAYING;
    gameRunning = true;
    
    playerStars = 0;
    aiStars = 0;
    gameTime = 0;
    worldOffset = 0;
    playerLane = 1;
    aiLane = 1;
    aiLastStarTime = 0;
    playerRespawning = false;
    aiRespawning = false;
    aiObstacleDashes = 0;
    
    // Reset speed system
    window.currentSpeedLevel = 0;
    speedIncreaseTimer = 0;
    speedWarningActive = false;
    const carSpeedMultiplier = 0.1 * window.carBaseSpeed;
    gameSpeed = window.BASE_SPEED + carSpeedMultiplier;
    
    clearGameObjects();
    
    playerCar3D.position.x = 0;
    playerCar3D.position.z = 0;
    aiCar3D.position.x = 0;
    aiCar3D.position.z = -8;
    playerCar3D.visible = true;
    aiCar3D.visible = true;
    playerCar3D.rotation.z = 0;
    aiCar3D.rotation.z = 0;
    
    const playerStarsEl = document.getElementById('player-stars');
    const aiStarsEl = document.getElementById('ai-stars');
    const timerEl = document.getElementById('timer');
    if (playerStarsEl) playerStarsEl.textContent = '0';
    if (aiStarsEl) aiStarsEl.textContent = '0';
    if (timerEl) timerEl.textContent = '0:00';
    
    createPlayerCar();
    createAICar();
    showScreen('game-screen');
    
    updateObstacleDashDisplay();
}

function endGame(playerWon) {
    gameRunning = false;
    currentState = GameState.GAME_OVER;
    
    // Add stars to currency
    const starsEarned = playerStars;
    playerProgress.stars += starsEarned;
    saveProgress();
    
    const winnerText = document.getElementById('winner-text');
    const resultStats = document.getElementById('result-stats');
    const leaderboardResult = document.getElementById('leaderboard-result');
    
    if (playerWon) {
        winnerText.textContent = 'YOU WIN!';
        winnerText.className = 'winner-text win';
        
        // Check leaderboard
        const position = checkLeaderboard(starsEarned, Math.floor(gameTime), playerProgress.selectedCar);
        if (position > 0 && leaderboardResult) {
            leaderboardResult.textContent = `NEW LEADERBOARD RECORD! Ranked #${position}`;
            leaderboardResult.className = 'leaderboard-result new-record';
        } else if (leaderboardResult) {
            leaderboardResult.textContent = '';
        }
    } else {
        winnerText.textContent = 'AI WINS!';
        winnerText.className = 'winner-text lose';
        if (leaderboardResult) leaderboardResult.textContent = '';
    }
    
    const minutes = Math.floor(gameTime / 60);
    const seconds = Math.floor(gameTime % 60);
    resultStats.textContent = `Stars Collected: ${starsEarned} | Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    // Update star displays
    updateStarDisplay();
    
    showScreen('game-over-screen');
}

function restartGame() {
    startGame();
}

function quitToMenu() {
    gameRunning = false;
    currentState = GameState.MENU;
    hideGarage();
    showMainMenu();
}

function quitGame() {
    document.body.innerHTML = '<div style="display:flex;justify-content:center;align-items:center;height:100vh;background:#0a0a0f;color:#fff;font-family:Orbitron;font-size:2rem;text-align:center;"><div>THANKS FOR PLAYING!<br><span style="font-size:1rem;color:#7ec8e3;">Close this tab to exit</span></div></div>';
}

function pauseGame() {
    if (currentState === GameState.PLAYING) {
        currentState = GameState.PAUSED;
        document.getElementById('pause-overlay').classList.remove('hidden');
    }
}

function resumeGame() {
    if (currentState === GameState.PAUSED) {
        currentState = GameState.PLAYING;
        document.getElementById('pause-overlay').classList.add('hidden');
    }
}

// Input handling - cheat code tracker (D+F+G)
let cheatKeys = new Set();

function applyCheatCode() {
    playerProgress.stars += 1000;
    saveProgress();
    showMessage("CHEAT ACTIVATED! +1000 STARS!", "#ffd166");
    updateStarDisplay();
}

document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    cheatKeys.add(key);
    
    // Check if D, F, G are all pressed
    if (cheatKeys.has('d') && cheatKeys.has('f') && cheatKeys.has('g')) {
        if (currentState === GameState.PLAYING) {
            applyCheatCode();
        }
        cheatKeys.clear();
    }
    
    if (currentState === GameState.PLAYING) {
        if (key === 'a' || key === 'arrowleft') {
            playerLane = Math.max(0, playerLane - 1);
        } else if (key === 'd' || key === 'arrowright') {
            playerLane = Math.min(2, playerLane + 1);
        } else if (key === 'escape') {
            pauseGame();
        } else if (key === ' ') {
            restartGame();
        }
    } else if (currentState === GameState.PAUSED) {
        cheatKeys.clear();
        if (key === 'escape') {
            resumeGame();
        }
    } else if (currentState === GameState.GAME_OVER) {
        cheatKeys.clear();
        if (key === ' ') {
            restartGame();
        }
    } else {
        cheatKeys.clear();
    }
});

document.addEventListener('keyup', (e) => {
    cheatKeys.delete(e.key.toLowerCase());
});

// Mobile touch controls
function setupMobileControls() {
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    
    if (btnLeft && btnRight) {
        // Left button
        btnLeft.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (currentState === GameState.PLAYING) {
                playerLane = Math.max(0, playerLane - 1);
            }
        });
        
        btnLeft.addEventListener('mousedown', (e) => {
            e.preventDefault();
            if (currentState === GameState.PLAYING) {
                playerLane = Math.max(0, playerLane - 1);
            }
        });
        
        // Right button
        btnRight.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (currentState === GameState.PLAYING) {
                playerLane = Math.min(2, playerLane + 1);
            }
        });
        
        btnRight.addEventListener('mousedown', (e) => {
            e.preventDefault();
            if (currentState === GameState.PLAYING) {
                playerLane = Math.min(2, playerLane + 1);
            }
        });
    }
}

// Initialize mobile controls
setupMobileControls();
