class IonicBondingModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const c1 = ThreeJSUtils.createSphere(0.8, 0xAB5CF2, { x: -2, y: 0, z: 0 });
        const c2 = ThreeJSUtils.createSphere(0.8, 0x1FF01F, { x: 2, y: 0, z: 0 });
        this.atoms = [c1, c2];
        this.scene.add(c1, c2);
        document.getElementById('info-content').innerHTML = '<strong>Ionic Bonding</strong><br>Na⁺ + Cl⁻ → NaCl<br><br>Electron transfer from metal to nonmetal';
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: Ionic Bonding</p>';
    }
}