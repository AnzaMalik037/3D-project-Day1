//C:\Users\Anza\Desktop\3D\main.js
// Setup: Scene, Camera, Renderer
const canvas = document.getElementById('canvas3d');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });

renderer.setSize(canvas.clientWidth, canvas.clientHeight);
renderer.setClearColor(0x1a1a2e);

// Create a cube
const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
const cubeMaterial = new THREE.MeshPhongMaterial({ color: 0x00ff88 });
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
cube.position.x = -2;
scene.add(cube);

// Create a torus
const torusGeometry = new THREE.TorusGeometry(1, 0.4, 16, 100);
const torusMaterial = new THREE.MeshPhongMaterial({ color: 0xff6b6b });
const torus = new THREE.Mesh(torusGeometry, torusMaterial);
torus.position.x = 2;
scene.add(torus);

//create a plane
const planeGeometry = new THREE.PlaneGeometry(20, 20);
const planeMaterial = new THREE.MeshPhongMaterial({ color: 0x222299, side: THREE.DoubleSide });
const plane = new THREE.Mesh(planeGeometry, planeMaterial);
plane.rotation.x = Math.PI / 2;
plane.position.y = -2;
scene.add(plane);

// Add lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// Position camera
camera.position.z = 8;

// Animation variables
let rotating = true;
let mouseDown = false;
let mouseX = 0, mouseY = 0;
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredObject = null;

// Mouse controls
canvas.addEventListener('mousedown', (e) => {
    mouseDown = true;
    mouseX = e.clientX;
    mouseY = e.clientY;
});

canvas.addEventListener('mouseup', () => {
    mouseDown = false;
});

canvas.addEventListener('mousemove', (e) => {
    if (mouseDown) {
        const deltaX = e.clientX - mouseX;
        const deltaY = e.clientY - mouseY;
        
        scene.rotation.y += deltaX * 0.01;
        scene.rotation.x += deltaY * 0.01;
        
        mouseX = e.clientX;
        mouseY = e.clientY;
    } else {
        // Check for hover on 3D objects
        checkHover(e);
    }
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    if (rotating) {
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        
        torus.rotation.x += 0.02;
        torus.rotation.y += 0.01;

        plane.rotation.z += 0.005;
    }
    
    renderer.render(scene, camera);
}

animate();

// Hover detection function
function checkHover(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);
    
    // Reset previous hovered object
    if (hoveredObject && hoveredObject !== cube && hoveredObject !== torus && hoveredObject.geometry.type !== plane) {
        hoveredObject = null;
    }
    
    if (intersects.length > 0) {
        const object = intersects[0].object;
        if (object === cube || object === torus || object === plane || object.geometry.type === 'SphereGeometry') {
            hoveredObject = object;
            scaleUpObject(object);
            canvas.style.cursor = 'pointer';
        }
    } else {
        scaleDownAll();
        canvas.style.cursor = 'default';
    }
}

// Smooth scale up on hover
function scaleUpObject(object) {
    // Scale up the hovered object
    if (object.scale.x < 1.3) {
        object.scale.x += 0.02;
        object.scale.y += 0.02;
        object.scale.z += 0.02;
    }
    
    // Scale down other objects
    scene.children.forEach(child => {
        if (child.isMesh && child !== object) {
            if (child.scale.x > 1.0) {
                child.scale.x -= 0.02;
                child.scale.y -= 0.02;
                child.scale.z -= 0.02;
            }
        }
    });
}

// Scale down all objects
function scaleDownAll() {
    scene.children.forEach(child => {
        if (child.isMesh) {
            if (child.scale.x > 1.0) {
                child.scale.x -= 0.02;
                child.scale.y -= 0.02;
                child.scale.z -= 0.02;
            }
        }
    });
}

// Control functions
function changeColor() {
    const randomColor = Math.random() * 0xffffff;
    cube.material.color.setHex(randomColor);
    torus.material.color.setHex(Math.random() * 0xffffff);
    plane.material.color.setHex(Math.random() * 0xffffff);
}

function toggleRotation() {
    rotating = !rotating;
}

function addShape() {
    const geometry = new THREE.SphereGeometry(0.5, 32, 32);
    const material = new THREE.MeshPhongMaterial({ color: Math.random() * 0xffffff });
    const sphere = new THREE.Mesh(geometry, material);
    
    sphere.position.set(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6
    );
    
    scene.add(sphere);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
});