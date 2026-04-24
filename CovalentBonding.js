class CovalentBondingModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
        this.bonds = [];
        this.gui = null;
    }

    initialize() {
        this.clearScene();
        this.createMolecule('H2O');
        this.setupControls();
        this.updateInfo();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.bonds.forEach(b => this.scene.remove(b));
        this.atoms = [];
        this.bonds = [];
    }

    createMolecule(formula) {
        this.clearScene();

        if (formula === 'H2') {
            this.createH2();
        } else if (formula === 'O2') {
            this.createO2();
        } else if (formula === 'N2') {
            this.createN2();
        } else if (formula === 'H2O') {
            this.createH2O();
        } else if (formula === 'CH4') {
            this.createCH4();
        }

        this.updateInfo(formula);
    }

    createH2() {
        const h1 = ThreeJSUtils.createSphere(0.3, 0xFFFFFF, { x: -0.8, y: 0, z: 0 });
        const h2 = ThreeJSUtils.createSphere(0.3, 0xFFFFFF, { x: 0.8, y: 0, z: 0 });
        
        h1.userData = { name: 'H', electrons: 1 };
        h2.userData = { name: 'H', electrons: 1 };

        this.atoms = [h1, h2];
        this.scene.add(h1, h2);

        this.drawBondLine(h1.position, h2.position, '1σ', 0xFFFF00);
    }

    createO2() {
        const o1 = ThreeJSUtils.createSphere(0.5, 0xFF6B6B, { x: -1.0, y: 0, z: 0 });
        const o2 = ThreeJSUtils.createSphere(0.5, 0xFF6B6B, { x: 1.0, y: 0, z: 0 });

        this.atoms = [o1, o2];
        this.scene.add(o1, o2);

        this.drawBondLine(o1.position, o2.position, 'σ', 0x00FF00);
        this.drawBondLine({ x: o1.position.x + 0.05, y: o1.position.y - 0.3, z: 0 },
                          { x: o2.position.x - 0.05, y: o2.position.y - 0.3, z: 0 }, 'π', 0xFF00FF, true);
    }

    createN2() {
        const n1 = ThreeJSUtils.createSphere(0.45, 0x3050F8, { x: -1.2, y: 0, z: 0 });
        const n2 = ThreeJSUtils.createSphere(0.45, 0x3050F8, { x: 1.2, y: 0, z: 0 });

        this.atoms = [n1, n2];
        this.scene.add(n1, n2);

        this.drawBondLine(n1.position, n2.position, 'σ', 0x00FF00);
        this.drawBondLine({ x: n1.position.x + 0.05, y: n1.position.y - 0.25, z: 0 },
                          { x: n2.position.x - 0.05, y: n2.position.y - 0.25, z: 0 }, 'π', 0xFF00FF, true);
        this.drawBondLine({ x: n1.position.x + 0.05, y: n1.position.y + 0.25, z: 0 },
                          { x: n2.position.x - 0.05, y: n2.position.y + 0.25, z: 0 }, 'π', 0xFF00FF, true);
    }

    createH2O() {
        const o = ThreeJSUtils.createSphere(0.5, 0xFF0000, { x: 0, y: 0, z: 0 });
        const h1 = ThreeJSUtils.createSphere(0.3, 0xFFFFFF, { x: -0.7, y: 0.6, z: 0 });
        const h2 = ThreeJSUtils.createSphere(0.3, 0xFFFFFF, { x: 0.7, y: 0.6, z: 0 });

        this.atoms = [o, h1, h2];
        this.scene.add(o, h1, h2);

        this.drawBondLine(o.position, h1.position, 'σ', 0x00FF00);
        this.drawBondLine(o.position, h2.position, 'σ', 0x00FF00);

        // Draw lone pairs
        this.drawLonePair({ x: -0.3, y: -0.4, z: 0 });
        this.drawLonePair({ x: 0.3, y: -0.4, z: 0 });
    }

    createCH4() {
        const angle = 109.47 * Math.PI / 180;
        const c = ThreeJSUtils.createSphere(0.5, 0x444444, { x: 0, y: 0, z: 0 });

        const hPositions = [
            { x: 0, y: 1.0, z: 0 },
            { x: 0.8 * Math.sin(angle), y: -0.3, z: 0.8 * Math.cos(angle) },
            { x: 0.8 * Math.sin(angle), y: -0.3, z: -0.8 * Math.cos(angle) },
            { x: -0.8 * Math.sin(angle), y: -0.3, z: 0 },
        ];

        this.atoms.push(c);
        this.scene.add(c);

        hPositions.forEach((pos, idx) => {
            const h = ThreeJSUtils.createSphere(0.3, 0xFFFFFF, pos);
            this.atoms.push(h);
            this.scene.add(h);
            this.drawBondLine(c.position, pos, 'σ', 0x00FF00);
        });
    }

    drawBondLine(pos1, pos2, type, color, dashed = false) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(
            new Float32Array([pos1.x, pos1.y, pos1.z, pos2.x, pos2.y, pos2.z]),
            3
        ));

        const material = new THREE.LineBasicMaterial({
            color,
            linewidth: dashed ? 1 : 3,
            lineDashArray: dashed ? [5, 5] : undefined
        });

        const line = new THREE.Line(geometry, material);
        this.bonds.push(line);
        this.scene.add(line);
    }

    drawLonePair(pos) {
        const pair = ThreeJSUtils.createSphere(0.15, 0xFF00FF, pos);
        this.atoms.push(pair);
        this.scene.add(pair);
    }

    setupControls() {
        const container = document.getElementById('gui-container');
        container.innerHTML = '';

        if (this.gui) {
            this.gui.destroy();
        }

        this.gui = new dat.GUI({ autoPlace: false });
        container.appendChild(this.gui.domElement);

        const params = {
            molecule: 'H2O',
            bondLength: 1.5,
            showElectronDensity: true,
        };

        const moleculeNames = {
            'H2': 'H₂ (Single Bond)',
            'O2': 'O₂ (Double Bond)',
            'N2': 'N₂ (Triple Bond)',
            'H2O': 'H₂O (Bent)',
            'CH4': 'CH₄ (Tetrahedral)'
        };

        this.gui.add(params, 'molecule', moleculeNames)
            .name('🧬 Molecule')
            .onChange((val) => this.createMolecule(val));

        this.gui.add(params, 'bondLength', 0.5, 3, 0.1)
            .name('📏 Bond Length')
            .onChange((val) => {
                this.atoms.forEach(atom => {
                    if (atom.userData && atom.userData.name === 'H') {
                        atom.position.x *= val / 1.5;
                    }
                });
            });

        this.gui.add(params, 'showElectronDensity')
            .name('👁️ Show Electrons')
            .onChange((val) => {
                this.atoms.forEach(atom => {
                    atom.visible = val;
                });
            });
    }

    updateInfo(formula) {
        const info = {
            'H2': {
                name: 'Hydrogen (H₂)',
                description: 'Single σ bond<br>2 electrons shared<br><span class="formula">1σ bond</span>'
            },
            'O2': {
                name: 'Oxygen (O₂)',
                description: 'Double bond<br>1σ + 1π bond<br>Paramagnetic (unpaired e⁻)'
            },
            'N2': {
                name: 'Nitrogen (N₂)',
                description: 'Triple bond<br>1σ + 2π bonds<br>Very strong bond (945 kJ/mol)'
            },
            'H2O': {
                name: 'Water (H₂O)',
                description: 'Two σ bonds<br>Two lone pairs on O<br>Bent geometry (104.5°)'
            },
            'CH4': {
                name: 'Methane (CH₄)',
                description: 'Four σ bonds<br>Tetrahedral (109.47°)<br>sp³ hybridized'
            }
        };

        const mol = info[formula];
        const html = `
            <strong style="font-size: 1.1em; color: #667eea;">${mol.name}</strong><br><br>
            ${mol.description}<br><br>
            <small style="color: #94a3b8;">Drag slider to adjust bond length</small>
        `;
        document.getElementById('info-content').innerHTML = html;
    }
}