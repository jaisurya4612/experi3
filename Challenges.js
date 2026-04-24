class ChallengesModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
    }

    initialize() {
        this.clearScene();
        const a = ThreeJSUtils.createSphere(1, 0xFFA500, { x: 0, y: 0, z: 0 });
        this.atoms = [a];
        this.scene.add(a);
        document.getElementById('info-content').innerHTML = `
            <strong>🎮 Challenges</strong><br><br>
            <strong>Challenge 1:</strong> Identify geometry of CH₄<br>
            Answer: Tetrahedral<br><br>
            <strong>Challenge 2:</strong> Bond angle in H₂O?<br>
            Answer: 104.5°<br><br>
            <strong>Challenge 3:</strong> Hybridization in C₂H₂?<br>
            Answer: sp
        `;
        this.setupControls();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    setupControls() {
        document.getElementById('gui-container').innerHTML = '<p style="font-size:12px;color:#94a3b8;">Module: Challenges</p>';
    }
}