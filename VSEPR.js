class VSEPRModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.atoms = [];
        this.gui = null;
        this.currentGeometry = 'tetrahedral';
    }

    initialize() {
        this.clearScene();
        this.displayGeometry('tetrahedral');
        this.setupControls();
        this.updateInfo();
    }

    clearScene() {
        this.atoms.forEach(a => this.scene.remove(a));
        this.atoms = [];
    }

    displayGeometry(geometryType) {
        this.clearScene();
        this.currentGeometry = geometryType;

        const centerAtom = ThreeJSUtils.createSphere(0.8, 0xFF6B6B, { x: 0, y: 0, z: 0 });
        this.atoms.push(centerAtom);
        this.scene.add(centerAtom);

        const geometries = {
            'linear': {
                positions: [
                    { x: 2, y: 0, z: 0 },
                    { x: -2, y: 0, z: 0 }
                ],
                lonePairs: [],
                angle: '180°',
                example: 'BeCl₂, CO₂'
            },
            'trigonal': {
                positions: [
                    { x: 2, y: 0, z: 0 },
                    { x: -1, y: 1.732, z: 0 },
                    { x: -1, y: -1.732, z: 0 }
                ],
                lonePairs: [],
                angle: '120°',
                example: 'BF₃, NO₃⁻'
            },
            'tetrahedral': {
                positions: [
                    { x: 1.4, y: 1.4, z: 1.4 },
                    { x: 1.4, y: -1.4, z: -1.4 },
                    { x: -1.4, y: 1.4, z: -1.4 },
                    { x: -1.4, y: -1.4, z: 1.4 }
                ],
                lonePairs: [],
                angle: '109.47°',
                example: 'CH₄, NH₄⁺'
            },
            'trigonal-bipyramidal': {
                positions: [
                    { x: 2, y: 0, z: 0 },
                    { x: -2, y: 0, z: 0 },
                    { x: 0, y: 1.5, z: 0 },
                    { x: 0, y: -1.5, z: 0 },
                    { x: 0, y: 0, z: 2 }
                ],
                lonePairs: [],
                angle: '90° & 120°',
                example: 'PCl₅, SF₄'
            },
            'octahedral': {
                positions: [
                    { x: 2, y: 0, z: 0 },
                    { x: -2, y: 0, z: 0 },
                    { x: 0, y: 2, z: 0 },
                    { x: 0, y: -2, z: 0 },
                    { x: 0, y: 0, z: 2 },
                    { x: 0, y: 0, z: -2 }
                ],
                lonePairs: [],
                angle: '90°',
                example: 'SF₆, [Fe(CN)₆]³⁻'
            },
            'bent': {
                positions: [
                    { x: 1.2, y: 0.9, z: 0 },
                    { x: -1.2, y: 0.9, z: 0 }
                ],
                lonePairs: [{ x: 0, y: -1.2, z: 0 }],
                angle: '104.5°',
                example: 'H₂O, NH₂⁻'
            },
            'trigonal-pyramidal': {
                positions: [
                    { x: 1.2, y: -0.5, z: 1 },
                    { x: 1.2, y: -0.5, z: -1 },
                    { x: -1.2, y: -0.5, z: 0 }
                ],
                lonePairs: [{ x: 0, y: 1, z: 0 }],
                angle: '107°',
                example: 'NH₃, PH₃'
            }
        };

        const geo = geometries[geometryType];
        if (!geo) return;

        // Draw atoms and bonds
        geo.positions.forEach((pos, idx) => {
            const atom = ThreeJSUtils.createSphere(0.4, 0x4ECDC4, pos);
            atom.name = `atom-${idx}`;
            this.atoms.push(atom);
            this.scene.add(atom);

            // Draw bond line
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(
                new Float32Array([0, 0, 0, pos.x, pos.y, pos.z]),
                3
            ));
            const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x667eea, linewidth: 2 }));
            this.scene.add(line);
        });

        // Draw lone pairs
        geo.lonePairs.forEach((pos, idx) => {
            // Draw as two dots
            const dot1 = ThreeJSUtils.createSphere(0.2, 0xFF00FF, { x: pos.x - 0.15, y: pos.y, z: pos.z });
            const dot2 = ThreeJSUtils.createSphere(0.2, 0xFF00FF, { x: pos.x + 0.15, y: pos.y, z: pos.z });
            this.atoms.push(dot1, dot2);
            this.scene.add(dot1, dot2);
        });

        // Store geometry info for display
        this.geometryInfo = geo;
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
            geometry: 'tetrahedral',
            showLonePairs: true,
            animate: true
        };

        const geometries = {
            'Linear (AX₂)': 'linear',
            'Trigonal Planar (AX₃)': 'trigonal',
            'Tetrahedral (AX₄)': 'tetrahedral',
            'Bent (AX₂E)': 'bent',
            'Trigonal Pyramidal (AX₃E)': 'trigonal-pyramidal',
            'Trigonal Bipyramidal': 'trigonal-bipyramidal',
            'Octahedral': 'octahedral'
        };

        this.gui.add(params, 'geometry', geometries)
            .name('🔺 Geometry')
            .onChange((val) => {
                this.displayGeometry(val);
                this.updateInfo();
            });

        this.gui.add(params, 'showLonePairs')
            .name('👤 Lone Pairs')
            .onChange((val) => {
                this.atoms.forEach(atom => {
                    if (atom.name && atom.name.includes('lone')) {
                        atom.visible = val;
                    }
                });
            });

        this.gui.add(params, 'animate')
            .name('⚡ Animate');
    }

    animate() {
        const time = Date.now() * 0.001;
        this.atoms.forEach((atom, idx) => {
            if (atom.name && atom.name.startsWith('atom')) {
                const originalPos = atom.userData?.originalPos || atom.position.clone();
                atom.userData = atom.userData || {};
                atom.userData.originalPos = originalPos;

                // Subtle rotation animation
                const distance = Math.sqrt(originalPos.x ** 2 + originalPos.y ** 2 + originalPos.z ** 2);
                const angle = Math.atan2(originalPos.y, originalPos.x) + time * 0.3;

                atom.position.x = distance * Math.cos(angle);
                atom.position.y = distance * Math.sin(angle);
            }
        });
    }

    updateInfo() {
        const info = {
            'linear': 'Linear geometry with 180° bond angles',
            'trigonal': 'Trigonal planar with 120° bond angles',
            'tetrahedral': 'Tetrahedral with 109.47° bond angles',
            'bent': 'Bent with compressed bond angle ~104.5°',
            'trigonal-pyramidal': 'Trigonal pyramidal with ~107° angles',
            'trigonal-bipyramidal': 'Trigonal bipyramidal: 90° & 120° angles',
            'octahedral': 'Octahedral with 90° bond angles'
        };

        const html = `
            <strong style="font-size: 1.2em; color: #667eea;">🔺 VSEPR Theory</strong><br><br>
            <span class="formula">Geometry: ${this.currentGeometry.toUpperCase()}</span><br>
            <strong>Bond Angle:</strong> ${this.geometryInfo?.angle || 'N/A'}<br>
            <strong>Example:</strong> ${this.geometryInfo?.example || 'N/A'}<br><br>
            ${info[this.currentGeometry]}<br><br>
            <small style="color: #94a3b8;">
                🔴 = Central Atom<br>
                🟢 = Bonding Pair<br>
                🟣 = Lone Pair
            </small>
        `;
        document.getElementById('info-content').innerHTML = html;
    }
}