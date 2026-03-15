// Game constants
const GameState = { MENU: 0, GARAGE: 1, SETTINGS: 2, PLAYING: 3, PAUSED: 4, GAME_OVER: 5 };

const lanePositions = [-8, 0, 8];
const RESPAWN_TIME = 1000; // 1 second

// Progressive win stars - updated based on selected car
window.WIN_STARS = 50;
window.carBaseSpeed = 1;

const difficultySettings = {
    easy: { starSpawnRate: 0.03, obstacleSpawnRate: 0.008, aiSpeed: 0.8 },
    medium: { starSpawnRate: 0.02, obstacleSpawnRate: 0.012, aiSpeed: 1.0 },
    hard: { starSpawnRate: 0.015, obstacleSpawnRate: 0.018, aiSpeed: 1.3 }
};

// Car Database - progressive win stars based on car tier
const carDatabase = {
    // Category 1: Compact Racers (50, 60, 70 stars to win)
    swiftling: { name: "Swiftling", category: "Compact Racers", speed: 1, size: 1, strength: 1, cost: 100, obstacleDash: 0, winStars: 50 },
    dashfire: { name: "Dashfire", category: "Compact Racers", speed: 2, size: 1, strength: 2, cost: 200, obstacleDash: 1, winStars: 60 },
    stormblade: { name: "Stormblade", category: "Compact Racers", speed: 3, size: 1, strength: 3, cost: 300, obstacleDash: 2, winStars: 70 },
    
    // Category 2: Mid Cruisers (80, 90, 100 stars to win)
    roadrunner: { name: "Roadrunner", category: "Mid Cruisers", speed: 2, size: 2, strength: 2, cost: 400, obstacleDash: 2, winStars: 80 },
    ironstride: { name: "Ironstride", category: "Mid Cruisers", speed: 3, size: 2, strength: 3, cost: 500, obstacleDash: 3, winStars: 90 },
    thunderclaw: { name: "Thunderclaw", category: "Mid Cruisers", speed: 4, size: 2, strength: 4, cost: 600, obstacleDash: 4, winStars: 100 },
    
    // Category 3: Heavy Beasts (110, 120, 150 stars to win)
    bouldercrush: { name: "Bouldercrush", category: "Heavy Beasts", speed: 3, size: 3, strength: 3, cost: 700, obstacleDash: 4, winStars: 110 },
    titanwheel: { name: "Titanwheel", category: "Heavy Beasts", speed: 4, size: 3, strength: 4, cost: 800, obstacleDash: 5, winStars: 120 },
    juggernaut: { name: "Juggernaut", category: "Heavy Beasts", speed: 5, size: 3, strength: 5, cost: 1000, obstacleDash: 6, winStars: 150 }
};

// Color Database
const colorDatabase = {
    red: { name: "Red", hex: "#ef476f", cost: 0 },
    blue: { name: "Blue", hex: "#3a86ff", cost: 50 },
    green: { name: "Green", hex: "#06d6a0", cost: 50 },
    yellow: { name: "Yellow", hex: "#ffd166", cost: 100 },
    purple: { name: "Purple", hex: "#8338ec", cost: 150 },
    orange: { name: "Orange", hex: "#ff9f1c", cost: 200 }
};

// Labels
const speedLabels = ["", "Low", "Medium", "High", "Very High", "Extreme"];
const sizeLabels = ["", "Small", "Medium", "Large"];
const strengthLabels = ["", "Light", "Moderate", "Strong", "Very Strong", "Maximum"];
