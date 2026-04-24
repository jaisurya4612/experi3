/**
 * Chemistry 3D Simulator - Main Application Controller
 */

class ChemistrySimulator {
    constructor() {
        console.log('🚀 Initializing Chemistry 3D Simulator...');

        try {
            // ===== SETUP =====
            this.setupScene();
            this.setupCamera();
            this.setupRenderer();
            this.setupLights();
            
            // ===== STATE =====
            this.currentModule = null;
            this.currentModuleKey = 'atomic-structure';
            this.targetRotation = { x: 0, y: 0 };
            this.isMouseDown = false;

            // ===== MODULES =====
            this.modules = {
                'atomic-structure': new AtomicStructureModule(this.scene, this.camera),
                'ionic-bonding': new IonicBondingModule(this.scene, this.camera),
                'covalent-bonding': new CovalentBondingModule(this.scene, this.camera),
                'fajans-rules': new FajansRulesModule(this.scene, this.camera),
                'bond-parameters': new BondParametersModule(this.scene, this.camera),
                'vbt': new VBTModule(this.scene, this.camera),
                'vsepr': new VSEPRModule(this.scene, this.camera),
                'mot': new MOTModule(this.scene, this.camera),
                'hydrogen-bonding': new HydrogenBondingModule(this.scene, this.camera),
                'challenges': new ChallengesModule(this.scene, this.camera),
            };

            console.log('✅ Modules created');

            // ===== EVENTS =====
            this.setupEventListeners();
            this.setupHelp();

            // ===== LOAD =====
            this.switchModule('atomic-structure');

            // ===== ANIMATE =====
            this.animate();

            console.log('✅ Simulator ready!');

        } catch (error) {
            console.error('❌ Fatal Error:', error);
            console.error(error.stack);
            throw error;
        }
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0f172a);
        this.scene.fog = new THREE.Fog(0x0f172a, 100, 200);
        console.log('✅ Scene created');
    }

    setupCamera() {
        // Get viewport dimensions
        const viewportEl = document.getElementById('viewport-wrapper');
        if (!viewportEl) {
            throw new Error('Cannot find viewport-wrapper element');
        }

        const width = viewportEl.clientWidth || 800;
        const height = viewportEl.clientHeight || 600;

        console.log(`📐 Viewport: ${width}x${height}`);

        this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        this.camera.position.set(0, 0, 5);
        this.camera.lookAt(0, 0, 0);

        console.log('✅ Camera created');
    }

    setupRenderer() {
        const canvas = document.getElementById('three-canvas');
        if (!canvas) {
            throw new Error('Cannot find three-canvas element');
        }

        const viewportEl = document.getElementById('viewport-wrapper');
        const width = viewportEl.clientWidth || 800;
        const height = viewportEl.clientHeight || 600;

        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });

        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;

        window.addEventListener('resize', () => this.onWindowResize());

        console.log('✅ Renderer created');
    }

    setupLights() {
        // Clear old lights
        this.scene.children.forEach(child => {
            if (child instanceof THREE.Light) {
                this.scene.remove(child);
            }
        });

        // Ambient
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        // Main
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(10, 20, 15);
        this.scene.add(mainLight);

        // Accents
        const purpleLight = new THREE.PointLight(0x667eea, 0.5);
        purpleLight.position.set(-15, 5, 10);
        this.scene.add(purpleLight);

        const pinkLight = new THREE.PointLight(0xf093fb, 0.4);
        pinkLight.position.set(15, 5, 10);
        this.scene.add(pinkLight);

        console.log('✅ Lights created');
    }

    setupEventListeners() {
        console.log('📌 Setting up events...');

        // Module buttons
        document.querySelectorAll('.module-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const key = e.currentTarget.dataset.module;
                console.log('📍 Module clicked:', key);
                this.switchModule(key);
            });
        });

        // Canvas
        const canvas = document.getElementById('three-canvas');

        canvas.addEventListener('mousedown', (e) => {
            this.isMouseDown = true;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
        });

        canvas.addEventListener('mousemove', (e) => {
            if (this.isMouseDown && e.buttons === 1) {
                const deltaX = e.clientX - this.lastMouseX;
                const deltaY = e.clientY - this.lastMouseY;

                this.targetRotation.y += deltaX * 0.005;
                this.targetRotation.x += deltaY * 0.005;

                this.lastMouseX = e.clientX;
                this.lastMouseY = e.clientY;
            }
        });

        canvas.addEventListener('mouseup', () => {
            this.isMouseDown = false;
        });

        // Zoom
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.camera.position.z += e.deltaY * 0.01;
            this.camera.position.z = Math.max(2, Math.min(20, this.camera.position.z));
        }, { passive: false });

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.resetView();
            }
        });

        console.log('✅ Events ready');
    }

    setupHelp() {
        const helpBtn = document.getElementById('help-btn');
        const overlay = document.getElementById('help-overlay');
        const closeBtn = document.querySelector('.close-help');

        if (helpBtn && overlay) {
            helpBtn.addEventListener('click', () => {
                overlay.classList.add('active');
            });
        }

        if (closeBtn && overlay) {
            closeBtn.addEventListener('click', () => {
                overlay.classList.remove('active');
            });
        }
    }

    switchModule(moduleKey) {
        console.log(`📚 Loading: ${moduleKey}`);

        // Update UI
        document.querySelectorAll('.module-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-module="${moduleKey}"]`).classList.add('active');

        // Update counter
        const modules = Object.keys(this.modules);
        const idx = modules.indexOf(moduleKey) + 1;
        document.querySelector('.module-counter').textContent = `${idx}/${modules.length}`;

        // Clear scene
        this.clearScene();
        this.setupLights();

        // Load module
        if (this.modules[moduleKey]) {
            try {
                this.currentModule = this.modules[moduleKey];
                this.currentModuleKey = moduleKey;
                
                console.log('⚙️ Initializing...');
                this.currentModule.initialize();
                console.log('✅ Loaded!');

            } catch (error) {
                console.error(`❌ Error: ${error.message}`);
                document.getElementById('info-content').innerHTML = `
                    <p style="color: #f87171; padding: 1rem;">
                        <strong>Error:</strong><br>
                        ${error.message}
                    </p>
                `;
            }
        }

        this.resetView();
    }

    clearScene() {
        const toRemove = [];
        this.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh ||
                obj instanceof THREE.Line ||
                obj instanceof THREE.Points ||
                obj instanceof THREE.Sprite) {
                toRemove.push(obj);
            }
        });

        toRemove.forEach(obj => {
            this.scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
    }

    resetView() {
        this.camera.position.set(0, 0, 5);
        this.targetRotation = { x: 0, y: 0 };
        this.scene.rotation.set(0, 0, 0);
    }

    animate = () => {
        requestAnimationFrame(() => this.animate());

        // Smooth rotation
        const easing = 0.08;
        this.scene.rotation.x += (this.targetRotation.x - this.scene.rotation.x) * easing;
        this.scene.rotation.y += (this.targetRotation.y - this.scene.rotation.y) * easing;

        // Module animation
        if (this.currentModule?.animateElectrons) {
            this.currentModule.animateElectrons();
        }

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const viewport = document.getElementById('viewport-wrapper');
        const width = viewport.clientWidth;
        const height = viewport.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌐 DOM Ready');
    try {
        window.simulator = new ChemistrySimulator();
        console.log('%c✅ READY!', 'color: #4ade80; font-weight: bold; font-size: 16px;');
    } catch (error) {
        console.error('Fatal:', error);
        alert('Error: ' + error.message);
    }
});