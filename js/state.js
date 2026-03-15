// Game state
let currentState = GameState.MENU;

let settings = {
    music: true,
    sfx: true,
    difficulty: 'medium'
};

// Player progress (saved to localStorage)
let playerProgress = {
    stars: 0, // Currency
    ownedCars: ['swiftling'], // Start with free car
    ownedColors: ['red'], // Start with free color
    selectedCar: 'swiftling',
    selectedColor: 'red'
};

// Garage preview state
let garagePreview = {
    car: 'swiftling',
    color: 'red'
};

// Current game state
let playerLane = 1;
let aiLane = 1;
let playerStars = 0;
let aiStars = 0;
let gameTime = 0;
let aiLastStarTime = 0;
let gameRunning = false;

// Player's current obstacle dashes in game
let playerObstacleDashes = 0;

// Respawn state
let playerRespawning = false;
let aiRespawning = false;
let playerRespawnTimer = null;
let aiRespawnTimer = null;

// Load progress from localStorage
function loadProgress() {
    const saved = localStorage.getItem('starRacerProgress');
    if (saved) {
        playerProgress = JSON.parse(saved);
    }
    // Ensure defaults
    if (!playerProgress.ownedCars) playerProgress.ownedCars = ['swiftling'];
    if (!playerProgress.ownedColors) playerProgress.ownedColors = ['red'];
    if (!playerProgress.selectedCar) playerProgress.selectedCar = 'swiftling';
    if (!playerProgress.selectedColor) playerProgress.selectedColor = 'red';
    
    // Initialize WIN_STARS and carBaseSpeed based on selected car
    window.WIN_STARS = carDatabase[playerProgress.selectedCar].winStars;
    window.carBaseSpeed = carDatabase[playerProgress.selectedCar].speed;
}

// Save progress to localStorage
function saveProgress() {
    localStorage.setItem('starRacerProgress', JSON.stringify(playerProgress));
}

// Check if player owns a car
function ownsCar(carId) {
    return playerProgress.ownedCars.includes(carId);
}

// Check if player owns a color
function ownsColor(colorId) {
    return playerProgress.ownedColors.includes(colorId);
}

// Buy a car
function buyCar(carId) {
    const car = carDatabase[carId];
    if (!car) return false;
    if (ownsCar(carId)) return false;
    if (playerProgress.stars < car.cost) return false;
    
    playerProgress.stars -= car.cost;
    playerProgress.ownedCars.push(carId);
    saveProgress();
    return true;
}

// Buy a color
function buyColor(colorId) {
    const color = colorDatabase[colorId];
    if (!color) return false;
    if (ownsColor(colorId)) return false;
    if (playerProgress.stars < color.cost) return false;
    
    playerProgress.stars -= color.cost;
    playerProgress.ownedColors.push(colorId);
    saveProgress();
    return true;
}

// Select a car
function selectCar(carId) {
    if (!ownsCar(carId)) return false;
    playerProgress.selectedCar = carId;
    window.WIN_STARS = carDatabase[carId].winStars;
    window.carBaseSpeed = carDatabase[carId].speed;
    saveProgress();
    return true;
}

// Select a color
function selectColor(colorId) {
    if (!ownsColor(colorId)) return false;
    playerProgress.selectedColor = colorId;
    saveProgress();
    return true;
}

// Garage preview functions
function setGaragePreviewCar(carId) {
    garagePreview.car = carId;
}

function setGaragePreviewColor(colorId) {
    garagePreview.color = colorId;
}

// Initialize progress
loadProgress();
