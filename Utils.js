// Element data
const ELEMENT_DATA = {
    H: { atomic: 1, mass: 1, radius: 0.53, color: 0xFFFFFF, electronConfig: ['1s¹'] },
    C: { atomic: 6, mass: 12, radius: 0.77, color: 0x444444, electronConfig: ['1s²', '2s²', '2p²'] },
    N: { atomic: 7, mass: 14, radius: 0.71, color: 0x3050F8, electronConfig: ['1s²', '2s²', '2p³'] },
    O: { atomic: 8, mass: 16, radius: 0.66, color: 0xFF0000, electronConfig: ['1s²', '2s²', '2p⁴'] },
    F: { atomic: 9, mass: 19, radius: 0.64, color: 0x90E050, electronConfig: ['1s²', '2s²', '2p⁵'] },
    Na: { atomic: 11, mass: 23, radius: 1.86, color: 0xAB5CF2, electronConfig: ['1s²', '2s²', '2p⁶', '3s¹'] },
    Cl: { atomic: 17, mass: 35, radius: 1.02, color: 0x1FF01F, electronConfig: ['1s²', '2s²', '2p⁶', '3s²', '3p⁵'] },
    Br: { atomic: 35, mass: 80, radius: 1.20, color: 0xA62929, electronConfig: ['1s²', '2s²', '2p⁶', '3s²', '3p⁶', '3d¹⁰', '4s²', '4p⁵'] },
    I: { atomic: 53, mass: 127, radius: 1.39, color: 0x940094, electronConfig: ['[Kr]', '4d¹⁰', '5s²', '5p⁵'] },
};

// Three.js Utilities
class ThreeJSUtils {
    static createSphere(radius, color, position = { x: 0, y: 0, z: 0 }) {
        const geometry = new THREE.SphereGeometry(radius, 32, 32);
        const material = new THREE.MeshPhongMaterial({ color });
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(position.x, position.y, position.z);
        return sphere;
    }

    static createOrbit(radius, color = 0xcccccc) {
        const points = [];
        for (let i = 0; i <= 64; i++) {
            const angle = (i / 64) * Math.PI * 2;
            points.push(
                new THREE.Vector3(
                    Math.cos(angle) * radius,
                    0,
                    Math.sin(angle) * radius
                )
            );
        }
        const curve = new THREE.BufferGeometry();
        curve.setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ color });
        return new THREE.Line(curve, material);
    }

    static createOrbitalCloud(size, color, density = 500) {
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        
        for (let i = 0; i < density; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = size * Math.pow(Math.random(), 0.33);
            
            positions.push(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
        const material = new THREE.PointsMaterial({ 
            color, 
            size: 0.05, 
            transparent: true, 
            opacity: 0.3 
        });
        return new THREE.Points(geometry, material);
    }

    static calculateDistance(p1, p2) {
        return Math.sqrt(
            Math.pow(p2.x - p1.x, 2) +
            Math.pow(p2.y - p1.y, 2) +
            Math.pow(p2.z - p1.z, 2)
        );
    }
}