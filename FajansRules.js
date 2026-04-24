class FajansRulesModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const a = ThreeJSUtils.createSphere(0.7, 0xFF6B6B, { x: 0, y: 0, z: 0 });
        this.atoms = [a];
        this.scene.add(a);
        document.getElementById('info-content').innerHTML = '<strong>Fajans Rules</strong><br>Polarization effects<br><br>1. Small cation = more polarization<br>2. Large anion = more polarization<br>3. High charge = more polarization';
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: Fajans Rules</p>';
    }
}