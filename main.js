const messages = [
    { title: "Mes 1", text: "Felices 7 meses, mi amor. Cada día a tu lado es un sueño hecho realidad." },
    { title: "Mes 2", text: "Eres la casualidad más bonita que llegó a mi vida." },
    { title: "Mes 3", text: "Ni todas las estrellas del universo brillan tanto como tu sonrisa." },
    { title: "Mes 4", text: "Contigo, cada momento se vuelve mágico e inolvidable." },
    { title: "Mes 5", text: "Gracias por ser mi paz, mi refugio y mi mayor alegría." },
    { title: "Mes 6", text: "Siete meses de amor, risas y aventuras. Y esto es solo el principio." },
    { title: "Mes 7", text: "Te amo más de lo que las palabras pueden expresar." }
];

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a10, 0.015); // Niebla galáctica coincidiendo con el fondo negro suave

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.y = 5; // Un poco más arriba para ver la galaxia en perspectiva
// Alejar la cámara en pantallas pequeñas (móviles) para que quepan todas las estrellas
camera.position.z = window.innerWidth < 600 ? 25 : 15; 
camera.lookAt(0,0,0);

const renderer = new THREE.WebGLRenderer({ antialias: true }); // Desactivar alpha para forzar el fondo propio
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
// Forzar el color de fondo en la escena 3D directamente
scene.background = new THREE.Color(0x0a0a10);
// Mapeo de tonos para que brillen más los colores vibrantes
renderer.toneMapping = THREE.AdditiveToneMapping;
container.appendChild(renderer.domElement);

// ==========================================
// 1. GENERADOR DE GALAXIA ESPIRAL
// ==========================================
const parameters = {
    count: 20000,
    size: 0.05,
    radius: 30,
    branches: 4,
    spin: 1.5,
    randomness: 2.0,
    randomnessPower: 3,
    insideColor: '#18ffff', // Cyan brillante
    outsideColor: '#010022' // Azul muy oscuro/negro
};

let geometry = null;
let material = null;
let galaxyPoints = null;

const generateGalaxy = () => {
    geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);

    const colorInside = new THREE.Color(parameters.insideColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);

    for(let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;

        // Position
        const radius = Math.random() * parameters.radius;
        const spinAngle = radius * parameters.spin;
        const branchAngle = (i % parameters.branches) / parameters.branches * Math.PI * 2;

        const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : - 1) * parameters.randomness * radius;
        const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : - 1) * parameters.randomness * radius;
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : - 1) * parameters.randomness * radius;

        positions[i3    ] = Math.cos(branchAngle + spinAngle) * radius + randomX;
        positions[i3 + 1] = randomY * 0.3; // Aplastar la galaxia en el eje Y
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

        // Color
        const mixedColor = colorInside.clone();
        mixedColor.lerp(colorOutside, radius / parameters.radius);
        
        colors[i3    ] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    material = new THREE.PointsMaterial({
        size: parameters.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    galaxyPoints = new THREE.Points(geometry, material);
    scene.add(galaxyPoints);
};
generateGalaxy();

// ==========================================
// 2. LAS 7 ESTRELLAS PRINCIPALES (Interactivas)
// ==========================================
const mainStars = [];

const createStarTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.1, 'rgba(0, 229, 255, 0.9)'); // Cyan brillante
    gradient.addColorStop(0.4, 'rgba(0, 100, 255, 0.4)'); // Azul
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
};

const mainStarTexture = createStarTexture();
const orbitRadius = 10; // Distancia desde el centro

messages.forEach((msg, index) => {
    const angle = (index / messages.length) * Math.PI * 2;
    // Repartir estrellas en un anillo ligeramente inclinado
    const x = Math.cos(angle) * orbitRadius;
    const z = Math.sin(angle) * orbitRadius;
    const y = Math.sin(angle * 2) * 1.5; // Ligera onda en Y

    const material = new THREE.SpriteMaterial({ 
        map: mainStarTexture, 
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    
    const baseScale = 3 + Math.random() * 1.5;
    sprite.scale.set(baseScale, baseScale, baseScale);
    
    sprite.userData = {
        title: msg.title,
        text: msg.text,
        baseScale: baseScale,
        angleOffset: Math.random() * Math.PI * 2,
        index: index
    };

    // Añadir una pequeña luz a cada estrella principal para que ilumine el área
    const light = new THREE.PointLight(0x00e5ff, 1, 10);
    sprite.add(light);

    scene.add(sprite);
    mainStars.push(sprite);
});

// ==========================================
// 3. COMETA ESPACIAL (Shooting Star)
// ==========================================
// Creamos una estrella fugaz estirada (cometa)
const cometMaterial = new THREE.SpriteMaterial({
    map: mainStarTexture,
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const comet = new THREE.Sprite(cometMaterial);
comet.scale.set(10, 0.5, 1); // Estirarlo para que parezca un haz de luz
comet.visible = false;
scene.add(comet);

function spawnComet() {
    comet.visible = true;
    
    // Inicia desde muy arriba y a la izquierda
    const startX = -30 - Math.random() * 10;
    const startY = 15 + Math.random() * 10;
    const startZ = -15 + Math.random() * 10;
    
    // Termina abajo a la derecha
    const endX = 30 + Math.random() * 10;
    const endY = -15 - Math.random() * 10;
    const endZ = -15 + Math.random() * 10;

    comet.position.set(startX, startY, startZ);

    // Calcular la rotación del Sprite para que mire en la dirección del movimiento
    const angle = Math.atan2(endY - startY, endX - startX);
    cometMaterial.rotation = angle; // Rotar la textura en el canvas 2D del sprite

    gsap.to(comet.position, {
        x: endX,
        y: endY,
        z: endZ,
        duration: 1.5 + Math.random(), // Súper rápido como estrella fugaz
        ease: "none",
        onComplete: () => {
            comet.visible = false;
            // Esperar un tiempo aleatorio entre 4 a 10 segundos para el siguiente cometa
            setTimeout(spawnComet, 4000 + Math.random() * 6000);
        }
    });
}
// Primer cometa aparece en 3 segundos
setTimeout(spawnComet, 3000);


// ==========================================
// 4. PALABRAS FLOTANTES ROMÁNTICAS
// ==========================================
const romanticWords = ["Te amo", "Eres la mejor", "Mi universo", "Por siempre", "Mi estrellita", "La niña de mis ojos", "7 meses mágicos"];
romanticWords.forEach((word) => {
    const el = document.createElement('div');
    el.className = 'floating-word';
    el.innerText = word;
    
    // Ubicación aleatoria pero un poco hacia los bordes
    el.style.left = (5 + Math.random() * 80) + '%';
    el.style.top = (10 + Math.random() * 80) + '%';
    
    // Diferentes tamaños (más pequeños si es un celular)
    const isMobile = window.innerWidth < 600;
    const baseSize = isMobile ? 0.9 : 1.2;
    const size = baseSize + Math.random() * (isMobile ? 0.8 : 1.5);
    el.style.fontSize = size + 'rem';
    
    // Animación desfasada
    el.style.animationDuration = (6 + Math.random() * 6) + 's';
    el.style.animationDelay = (Math.random() * 5) + 's';
    
    document.body.appendChild(el);
});


// ==========================================
// 5. INTERACCIONES (Mouse / Touch)
// ==========================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', onDocumentMouseMove);
document.addEventListener('click', onDocumentClick);
document.addEventListener('touchstart', onDocumentTouchStart, {passive: false});

function onDocumentMouseMove(event) {
    targetX = (event.clientX - windowHalfX) * 0.005;
    targetY = (event.clientY - windowHalfY) * 0.005;
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onDocumentTouchStart(event) {
    if (event.touches.length > 0) {
        mouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
        handleClickOrTouch();
    }
}

function onDocumentClick(event) {
    handleClickOrTouch();
}

const modal = document.getElementById('message-modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const closeModalBtn = document.getElementById('close-modal');
let isZoomedIn = false;
let initialCameraPos = new THREE.Vector3().copy(camera.position);

function handleClickOrTouch() {
    if (isZoomedIn) return;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(mainStars);

    if (intersects.length > 0) {
        const star = intersects[0].object;
        isZoomedIn = true;
        
        modalTitle.innerText = star.userData.title;
        modalText.innerText = star.userData.text;

        const offsetZ = 3.5;
        const offsetY = 0.5;
        
        // Animación suave hacia la estrella
        gsap.to(camera.position, {
            x: star.position.x,
            y: star.position.y + offsetY,
            z: star.position.z + offsetZ,
            duration: 1.5,
            ease: "power3.inOut",
            onComplete: () => {
                modal.classList.add('active');
            }
        });
        
        // Enderezar la cámara si estaba rotada mirando al centro
        gsap.to(camera.rotation, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1.5,
            ease: "power3.inOut"
        });
    }
}

closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    
    // Regresar cámara a su posición original
    gsap.to(camera.position, {
        x: initialCameraPos.x,
        y: initialCameraPos.y,
        z: initialCameraPos.z,
        duration: 1.5,
        ease: "power3.inOut",
        onComplete: () => {
            isZoomedIn = false;
        }
    });
    
    // Regresar la cámara a mirar al centro
    const dummyCamera = camera.clone();
    dummyCamera.position.copy(initialCameraPos);
    dummyCamera.lookAt(0,0,0);
    
    gsap.to(camera.rotation, {
        x: dummyCamera.rotation.x,
        y: dummyCamera.rotation.y,
        z: dummyCamera.rotation.z,
        duration: 1.5,
        ease: "power3.inOut"
    });
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Ajustar distancia de la cámara si giran el celular
    if (!isZoomedIn) {
        camera.position.z = window.innerWidth < 600 ? 25 : 15;
        initialCameraPos.copy(camera.position);
    }
});

// ==========================================
// 6. BUCLE DE ANIMACIÓN
// ==========================================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Rotar la galaxia completa muy lentamente
    if(galaxyPoints) {
        galaxyPoints.rotation.y = elapsedTime * 0.05;
    }

    if (!isZoomedIn) {
        // Mover la cámara con parallax
        camera.position.x += (targetX * 10 - camera.position.x) * 0.05;
        camera.position.y += (-targetY * 10 + 5 - camera.position.y) * 0.05;
        camera.lookAt(0,0,0);
        
        initialCameraPos.copy(camera.position);
    }

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(mainStars);

    // Animación de las estrellas principales orbitando y flotando
    mainStars.forEach(star => {
        // Rotación alrededor de la galaxia
        if(!isZoomedIn) {
            const angle = (star.userData.index / messages.length) * Math.PI * 2 + elapsedTime * 0.2;
            star.position.x = Math.cos(angle) * orbitRadius;
            star.position.z = Math.sin(angle) * orbitRadius;
        }

        // Flotación arriba/abajo
        star.position.y += Math.sin(elapsedTime * 2 + star.userData.angleOffset) * 0.005;

        // Restaurar escala si no tiene hover
        if (star.scale.x > star.userData.baseScale) {
            star.scale.setScalar(star.scale.x - 0.05);
        }
    });

    if (intersects.length > 0 && !isZoomedIn) {
        document.body.style.cursor = 'pointer';
        const hoveredStar = intersects[0].object;
        if (hoveredStar.scale.x < hoveredStar.userData.baseScale * 1.5) {
            hoveredStar.scale.setScalar(hoveredStar.scale.x + 0.1);
        }
    } else {
        document.body.style.cursor = 'default';
    }

    renderer.render(scene, camera);
}

animate();
