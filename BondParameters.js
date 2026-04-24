class BondParametersModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const a1 = ThreeJSUtils.createSphere(0.5, 0xFFFFFF, { x: -1, y: 0, z: 0 });
        const a2 = ThreeJSUtils.createSphere(0.5, 0x3050F8, { x: 1, y: 0, z: 0 });
        this.atoms = [a1, a2];
        this.scene.add(a1, a2);
        document.getElementById('info-content').innerHTML = '<strong>Bond Parameters</strong><br><br>Bond Length: Distance between nuclei<br>Bond Angle: Angle between bonds<br>Bond Energy: Energy required to break bond';
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: Bond Parameters</p>';
    }
}