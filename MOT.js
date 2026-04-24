class MOTModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const a1 = ThreeJSUtils.createSphere(0.5, 0xFFFFFF, { x: -1.2, y: 0, z: 0 });
        const a2 = ThreeJSUtils.createSphere(0.5, 0xFFFFFF, { x: 1.2, y: 0, z: 0 });
        this.atoms = [a1, a2];
        this.scene.add(a1, a2);
        document.getElementById('info-content').innerHTML = '<strong>Molecular Orbital Theory</strong><br><br>Atomic orbitals combine<br>Bonding orbitals (σ, π)<br>Antibonding orbitals (σ*, π*)<br><br>Bond Order = (Bonding - Antibonding)/2';
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: MOT</p>';
    }
}