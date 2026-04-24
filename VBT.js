class VBTModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const c = ThreeJSUtils.createSphere(0.7, 0x444444, { x: 0, y: 0, z: 0 });
        this.atoms = [c];
        this.scene.add(c);
        document.getElementById('info-content').innerHTML = '<strong>VBT & Hybridization</strong><br><br>sp: Linear (180°)<br>sp²: Trigonal (120°)<br>sp³: Tetrahedral (109.5°)<br><br>Orbital mixing creates hybrid orbitals';
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: VBT</p>';
    }
}