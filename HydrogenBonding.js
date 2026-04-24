class HydrogenBondingModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const o1 = ThreeJSUtils.createSphere(0.6, 0xFF0000, { x: -1, y: 0, z: 0 });
        const o2 = ThreeJSUtils.createSphere(0.6, 0xFF0000, { x: 1, y: 0, z: 0 });
        const h = ThreeJSUtils.createSphere(0.3, 0xFFFFFF, { x: 0, y: 0, z: 0 });
        this.atoms = [o1, o2, h];
        this.scene.add(o1, o2, h);
        document.getElementById('info-content').innerHTML = '<strong>Hydrogen Bonding</strong><br><br>Intermolecular force<br>H bonded to N, O, or F<br>Weaker than ionic/covalent<br><br>Important in: H₂O, DNA, proteins';
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: H-Bonding</p>';
    }
}