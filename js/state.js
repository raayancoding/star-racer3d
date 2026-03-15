// Game state
let currentState = GameState.MENU;

let settings = {
    music: true,
    sfx: true,
    difficulty: 'medium'
};

// Leaderboard - Raayan is top with impossible record (needs Juggernaut + perfect game)
const defaultLeaderboard = [
    { name: "Raayan", stars: 150, time: 25, car: "Juggernaut" }, // Almost impossible - needs perfect game
    { name: "SpeedKing", stars: 145, time: 32, car: "Juggernaut" },
    { name: "StarHunter", stars: 140, time: 35, car: "Titanwheel" },
    { name: "TurboRacer", stars: 130, time: 38, car: "Titanwheel" },
    { name: "Lightning", stars: 120, time: 42, car: "Thunderclaw" },
    { name: "Blaze", stars: 110, time: 45, car: "Thunderclaw" },
    { name: "Storm", stars: 100, time: 50, car: "Ironstride" },
    { name: "Flash", stars: 90, time: 55, car: "Ironstride" },
    { name: "Bolt", stars: 80, time: 60, car: "Roadrunner" },
    { name: "Swift", stars: 70, time: 65, car: "Stormblade" }
];

let leaderboard = [];

// Load leaderboard from localStorage
function loadLeaderboard() {
    const saved = localStorage.getItem('starRacerLeaderboard');
    if (saved) {
        leaderboard = JSON.parse(saved);
    } else {
        leaderboard = [...defaultLeaderboard];
        saveLeaderboard();
    }
}

// Save leaderboard to localStorage
function saveLeaderboard() {
    localStorage.setItem('starRacerLeaderboard', JSON.stringify(leaderboard));
}

// Check if player made leaderboard and update
function checkLeaderboard(stars, time, carId) {
    const carName = carDatabase[carId] ? carDatabase[carId].name : carId;
    
    for (let i = 0; i < leaderboard.length; i++) {
        if (stars > leaderboard[i].stars || (stars === leaderboard[i].stars && time < leaderboard[i].time)) {
            leaderboard.splice(i, 0, { name: "Raayan", stars: stars, time: time, car: carName });
            leaderboard = leaderboard.slice(0, 10);
            saveLeaderboard();
            return i + 1; // Return position (1-indexed)
        }
    }
    return -1; // Not on leaderboard
}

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
loadLeaderboard();
