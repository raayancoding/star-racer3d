// Three.js variables
let scene, camera, renderer;

// Initialize Three.js
function initThreeJS() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a0f, 30, 120);
    
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 12, 25);
    camera.lookAt(0, 2, -15);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0a0a0f);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.8);
    scene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);
    
    const pointLight = new THREE.PointLight(0x00d4ff, 0.5, 100);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);
    
    createRoad();
    createPlayerCar();
    createAICar();
    createScenery();
    
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

let lastTime = Date.now();

function animate() {
    requestAnimationFrame(animate);
    
    const now = Date.now();
    const delta = (now - lastTime) / 1000;
    lastTime = now;
    
    if (currentState === GameState.PLAYING) {
        updateGame(delta);
    }
    
    renderer.render(scene, camera);
}
