class AtomicStructureModule {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.currentAtom = null;
        this.protons = [];
        this.neutrons = [];
        this.electrons = [];
        this.orbits = [];
        this.bohrMode = true;
        this.gui = null;
    }

    initialize() {
        console.log('🔬 Initializing Atomic Structure Module');
        this.clearScene();
        this.createAtom('C');
        this.setupControls();
        this.updateInfo();
        console.log('✅ Atomic Structure ready');
    }

    clearScene() {
        [...this.protons, ...this.neutrons, ...this.electrons, ...this.orbits].forEach(obj => {
            if (obj) this.scene.remove(obj);
        });
        this.protons = [];
        this.neutrons = [];
        this.electrons = [];
        this.orbits = [];
    }

    createAtom(symbol) {
        this.clearScene();
        const data = ELEMENT_DATA[symbol];
        if (!data) {
            console.error('Unknown element:', symbol);
            return;
        }

        this.currentAtom = {
            symbol,
            protons: data.atomic,
            neutrons: data.mass - data.atomic,
            electrons: data.atomic,
            color: data.color
        };

        this.drawNucleus();
        if (this.bohrMode) {
            this.drawBohrElectrons();
        } else {
            this.drawQuantumElectrons();
        }
    }

    drawNucleus() {
        // Central nucleus
        const nucleus = ThreeJSUtils.createSphere(0.4, 0xFFD700);
        nucleus.name = 'nucleus';
        this.scene.add(nucleus);

        // Protons (red) - arranged in circle
        for (let i = 0; i < this.currentAtom.protons; i++) {
            const angle = (i / this.currentAtom.protons) * Math.PI * 2;
            const proton = ThreeJSUtils.createSphere(0.12, 0xFF4444, {
                x: Math.cos(angle) * 0.6,
                y: Math.sin(angle) * 0.15,
                z: Math.sin(angle) * 0.6
            });
            proton.name = 'proton';
            proton.userData.type = 'proton';
            this.protons.push(proton);
            this.scene.add(proton);
        }

        // Neutrons (blue) - arranged in circle
        for (let i = 0; i < this.currentAtom.neutrons; i++) {
            const angle = ((this.currentAtom.protons + i) / (this.currentAtom.protons + this.currentAtom.neutrons)) * Math.PI * 2;
            const neutron = ThreeJSUtils.createSphere(0.12, 0x4444FF, {
                x: Math.cos(angle) * 0.6,
                y: -Math.sin(angle) * 0.15,
                z: Math.sin(angle) * 0.6
            });
            neutron.name = 'neutron';
            neutron.userData.type = 'neutron';
            this.neutrons.push(neutron);
            this.scene.add(neutron);
        }

        // Add glow to nucleus
        const glowGeometry = new THREE.SphereGeometry(0.5, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xFFD700,
            transparent: true,
            opacity: 0.1,
            wireframe: false
        });
        const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        glowMesh.name = 'nucleus-glow';
        this.scene.add(glowMesh);
    }

    drawBohrElectrons() {
        const shellConfig = this.getBohrShellConfig();

        shellConfig.forEach((shellInfo, shellNum) => {
            const shellRadius = 1.0 + shellNum * 1.5;
            const electronsInShell = shellInfo.electrons;

            // Draw orbit line
            const orbit = ThreeJSUtils.createOrbit(shellRadius, 0x667eea);
            orbit.material.linewidth = 2;
            this.orbits.push(orbit);
            this.scene.add(orbit);

            // Add shell label
            const label = this.createLabel(`n=${shellNum + 1}`, shellRadius);
            this.scene.add(label);

            // Place electrons
            for (let i = 0; i < electronsInShell; i++) {
                const electron = ThreeJSUtils.createSphere(0.12, 0x00FF00, {
                    x: Math.cos(0) * shellRadius,
                    y: 0,
                    z: Math.sin(0) * shellRadius
                });

                electron.userData = {
                    shellRadius,
                    shellNum,
                    index: i,
                    totalInShell: electronsInShell,
                    type: 'electron'
                };
                electron.name = `electron-${shellNum}-${i}`;

                // Add glow effect
                electron.emissive = new THREE.Color(0x00FF00);

                this.electrons.push(electron);
                this.scene.add(electron);
            }
        });
    }

    drawQuantumElectrons() {
        const shellConfig = this.getBohrShellConfig();
        let shellIndex = 0;

        shellConfig.forEach((shellInfo) => {
            const shellRadius = 1.0 + shellIndex * 1.5;
            const density = shellInfo.electrons * 50;

            const cloud = ThreeJSUtils.createOrbitalCloud(shellRadius * 0.8, 0x00FF00, density);
            cloud.userData.type = 'orbital-cloud';
            this.electrons.push(cloud);
            this.scene.add(cloud);

            shellIndex++;
        });
    }

    getBohrShellConfig() {
        const electrons = this.currentAtom.electrons;
        const config = [];
        let remaining = electrons;
        let shell = 1;

        while (remaining > 0) {
            const max = 2 * shell * shell;
            const inShell = Math.min(remaining, max);
            config.push({ shell, electrons: inShell });
            remaining -= inShell;
            shell++;
        }
        return config;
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
            element: 'C',
            mode: 'Bohr',
            protons: this.currentAtom.protons,
            neutrons: this.currentAtom.neutrons,
            electrons: this.currentAtom.electrons,
            addProton: () => {
                this.currentAtom.protons++;
                params.protons = this.currentAtom.protons;
                this.drawNucleus();
                this.updateInfo();
                this.gui.__controllers[2].updateDisplay();
            },
            removeProton: () => {
                if (this.currentAtom.protons > 0) {
                    this.currentAtom.protons--;
                    params.protons = this.currentAtom.protons;
                    this.drawNucleus();
                    this.updateInfo();
                    this.gui.__controllers[2].updateDisplay();
                }
            },
            addNeutron: () => {
                this.currentAtom.neutrons++;
                params.neutrons = this.currentAtom.neutrons;
                this.drawNucleus();
                this.updateInfo();
                this.gui.__controllers[3].updateDisplay();
            },
            removeNeutron: () => {
                if (this.currentAtom.neutrons > 0) {
                    this.currentAtom.neutrons--;
                    params.neutrons = this.currentAtom.neutrons;
                    this.drawNucleus();
                    this.updateInfo();
                    this.gui.__controllers[3].updateDisplay();
                }
            },
            addElectron: () => {
                this.currentAtom.electrons++;
                params.electrons = this.currentAtom.electrons;
                if (this.bohrMode) {
                    this.drawBohrElectrons();
                } else {
                    this.drawQuantumElectrons();
                }
                this.updateInfo();
                this.gui.__controllers[4].updateDisplay();
            },
            removeElectron: () => {
                if (this.currentAtom.electrons > 0) {
                    this.currentAtom.electrons--;
                    params.electrons = this.currentAtom.electrons;
                    if (this.bohrMode) {
                        this.drawBohrElectrons();
                    } else {
                        this.drawQuantumElectrons();
                    }
                    this.updateInfo();
                    this.gui.__controllers[4].updateDisplay();
                }
            },
            resetAtom: () => {
                this.createAtom(params.element);
                params.protons = this.currentAtom.protons;
                params.neutrons = this.currentAtom.neutrons;
                params.electrons = this.currentAtom.electrons;
                this.updateInfo();
                this.gui.__controllers[2].updateDisplay();
                this.gui.__controllers[3].updateDisplay();
                this.gui.__controllers[4].updateDisplay();
            }
        };

        this.gui.add(params, 'element', Object.keys(ELEMENT_DATA))
            .name('🧪 Element')
            .onChange((val) => {
                this.createAtom(val);
                params.protons = this.currentAtom.protons;
                params.neutrons = this.currentAtom.neutrons;
                params.electrons = this.currentAtom.electrons;
                this.updateInfo();
                this.gui.__controllers[2].updateDisplay();
                this.gui.__controllers[3].updateDisplay();
                this.gui.__controllers[4].updateDisplay();
            });

        this.gui.add(params, 'mode', ['Bohr', 'Quantum'])
            .name('📊 Model')
            .onChange((val) => {
                this.bohrMode = val === 'Bohr';
                this.clearScene();
                this.drawNucleus();
                if (this.bohrMode) {
                    this.drawBohrElectrons();
                } else {
                    this.drawQuantumElectrons();
                }
                this.updateInfo();
            });

        this.gui.add(params, 'protons', 0, 118, 1)
            .name('🔴 Protons')
            .listen()
            .onChange(() => {
                this.currentAtom.protons = params.protons;
                this.drawNucleus();
                this.updateInfo();
            });

        this.gui.add(params, 'neutrons', 0, 120, 1)
            .name('🔵 Neutrons')
            .listen()
            .onChange(() => {
                this.currentAtom.neutrons = params.neutrons;
                this.drawNucleus();
                this.updateInfo();
            });

        this.gui.add(params, 'electrons', 0, 118, 1)
            .name('🟢 Electrons')
            .listen()
            .onChange(() => {
                this.currentAtom.electrons = params.electrons;
                if (this.bohrMode) {
                    this.drawBohrElectrons();
                } else {
                    this.drawQuantumElectrons();
                }
                this.updateInfo();
            });

        this.gui.add(params, 'addProton').name('➕ Add Proton');
        this.gui.add(params, 'removeProton').name('➖ Remove Proton');
        this.gui.add(params, 'addNeutron').name('➕ Add Neutron');
        this.gui.add(params, 'removeNeutron').name('➖ Remove Neutron');
        this.gui.add(params, 'addElectron').name('➕ Add Electron');
        this.gui.add(params, 'removeElectron').name('➖ Remove Electron');
        this.gui.add(params, 'resetAtom').name('🔄 Reset');
    }

    createLabel(text, distance) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#667eea';
        ctx.font = 'Bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(text, 128, 40);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.position.set(distance + 0.5, 0, 0);
        sprite.scale.set(1, 0.25, 1);
        return sprite;
    }

    animateElectrons() {
        const time = Date.now() * 0.001;

        this.electrons.forEach((electron) => {
            if (electron.userData && electron.userData.shellRadius && electron.userData.type === 'electron') {
                const angle = (electron.userData.index / electron.userData.totalInShell) * Math.PI * 2 + time * 2;
                electron.position.x = Math.cos(angle) * electron.userData.shellRadius;
                electron.position.z = Math.sin(angle) * electron.userData.shellRadius;

                // Pulsing effect
                electron.scale.set(0.9 + Math.sin(time * 3) * 0.1, 0.9 + Math.sin(time * 3) * 0.1, 0.9 + Math.sin(time * 3) * 0.1);
            }
        });

        // Animate nucleus rotation
        this.scene.children.forEach(child => {
            if (child.name === 'nucleus-glow') {
                child.rotation.z += 0.001;
            }
        });
    }

    updateInfo() {
        const atom = this.currentAtom;
        const charge = atom.protons - atom.electrons;
        const massNumber = atom.protons + atom.neutrons;

        const info = `
            <strong style="font-size: 1.2em; color: #667eea;">⚛️ ${atom.symbol}</strong><br><br>
            <span class="formula">Atomic Number (Z): ${atom.protons}</span><br>
            <span class="formula">Mass Number (A): ${massNumber}</span><br>
            <span class="formula">Neutrons: ${atom.neutrons}</span><br><br>
            <strong>Electrons: ${atom.electrons}</strong><br>
            <span class="formula">Charge: ${charge === 0 ? 'Neutral' : (charge > 0 ? '+' + charge : charge)}</span><br><br>
            <strong>Model:</strong> ${this.bohrMode ? 'Bohr (Orbits)' : 'Quantum (Clouds)'}<br>
            <strong>Valence e⁻:</strong> ${this.getValenceElectrons()}<br><br>
            <small style="color: #94a3b8;">Use sliders or buttons to modify the atom!</small>
        `;
        document.getElementById('info-content').innerHTML = info;
    }

    getValenceElectrons() {
        const config = this.getBohrShellConfig();
        return config[config.length - 1]?.electrons || 0;
    }
}