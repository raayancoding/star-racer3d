// UI Functions
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

function showMainMenu() {
    updateStarDisplay();
    currentState = GameState.MENU;
    showScreen('main-menu');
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
    
    clearGameObjects();
    
    playerCar3D.position.x = 0;
    playerCar3D.position.z = 0;
    aiCar3D.position.x = 0;
    aiCar3D.position.z = -8;
    playerCar3D.visible = true;
    aiCar3D.visible = true;
    playerCar3D.rotation.z = 0;
    aiCar3D.rotation.z = 0;
    
    document.getElementById('player-stars').textContent = '0';
    document.getElementById('ai-stars').textContent = '0';
    document.getElementById('timer').textContent = '0:00';
    document.getElementById('ai-timer-fill').style.width = '100%';
    
    createPlayerCar();
    createAICar();
    showScreen('game-screen');
    
    updateObstacleDashDisplay();
}

function endGame(playerWon) {
    gameRunning = false;
    currentState = GameState.GAME_OVER;
    
    // Add stars to currency
    playerProgress.stars += playerStars;
    saveProgress();
    
    const winnerText = document.getElementById('winner-text');
    const resultStats = document.getElementById('result-stats');
    
    if (playerWon) {
        winnerText.textContent = 'YOU WIN!';
        winnerText.className = 'winner-text win';
    } else {
        winnerText.textContent = 'AI WINS!';
        winnerText.className = 'winner-text lose';
    }
    
    const minutes = Math.floor(gameTime / 60);
    const seconds = Math.floor(gameTime % 60);
    resultStats.textContent = `Stars Collected: ${playerStars} | Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    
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

// Input handling - cheat code tracker
let keyPressCount = 0;
let lastKeyTime = 0;

function applyCheatCode() {
    playerProgress.stars += 1000;
    saveProgress();
    showMessage("CHEAT ACTIVATED! +1000 STARS!", "#ffd166");
    updateStarDisplay();
}

document.addEventListener('keydown', (e) => {
    const now = Date.now();
    
    if (currentState === GameState.PLAYING) {
        // Track key presses for cheat code (within 1 second)
        if (now - lastKeyTime < 1000) {
            keyPressCount++;
        } else {
            keyPressCount = 1;
        }
        lastKeyTime = now;
        
        // Activate cheat when 3+ keys pressed in 1 second while racing
        if (keyPressCount >= 3) {
            applyCheatCode();
            keyPressCount = 0;
        }
        
        if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
            playerLane = Math.max(0, playerLane - 1);
        } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
            playerLane = Math.min(2, playerLane + 1);
        } else if (e.key === 'Escape') {
            pauseGame();
        } else if (e.key === ' ') {
            restartGame();
        }
    } else if (currentState === GameState.PAUSED) {
        keyPressCount = 0;
        if (e.key === 'Escape') {
            resumeGame();
        }
    } else if (currentState === GameState.GAME_OVER) {
        keyPressCount = 0;
        if (e.key === ' ') {
            restartGame();
        }
    } else {
        keyPressCount = 0;
    }
});
