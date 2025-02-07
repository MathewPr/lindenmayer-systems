import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";

const presets = {
    "Simple Tree": { axiom: "F", rules: "F -> F[+F]F[-F]F", angle: 25 },
    "Bushy Tree": { axiom: "X", rules: "X -> F[+X][-X]FX; F -> FF", angle: 22.5 },
    "Sparse Tree": { axiom: "X", rules: "X -> F-[[X]+X]+F[+FX]-X; F -> FF", angle: 20 },
    "Fractal Plant": { axiom: "X", rules: "X -> F-[[X]+X]+F[+FX]-X; F -> FF", angle: 25 }
};

const generateLSystem = (axiom, rules, iterations) => {
    let current = axiom;
    const ruleMap = Object.fromEntries(
        rules.split(";").map((rule) => {
            const [predecessor, successor] = rule.split("->").map((str) => str.trim());
            return [predecessor, successor];
        })
    );

    for (let i = 0; i < iterations; i++) {
        let next = "";
        for (let char of current) {
            next += ruleMap[char] || char;
        }
        current = next;
    }
    return current;
};

const drawLSystem3D = (lsystem, angle, distance, scene) => {
    while (scene.children.length > 0) {
        scene.remove(scene.children[0]);
    }

    const stack = [];
    let pos = new THREE.Vector3(0, 0, 0);
    let quat = new THREE.Quaternion();
    const degToRad = THREE.MathUtils.degToRad;
    const material = new THREE.LineBasicMaterial({ color: 0x00aa00 });

    for (let char of lsystem) {
        switch (char) {
            case "F": {
                const oldPos = pos.clone();
                const forward = new THREE.Vector3(0, 1, 0).applyQuaternion(quat);
                pos.add(forward.multiplyScalar(distance));
                const geometry = new THREE.BufferGeometry().setFromPoints([oldPos, pos.clone()]);
                scene.add(new THREE.Line(geometry, material));
                break;
            }
            case "+": {
                const axis = new THREE.Vector3(0, 0, 1).applyQuaternion(quat);
                quat.multiply(new THREE.Quaternion().setFromAxisAngle(axis, degToRad(angle)));
                break;
            }
            case "-": {
                const axis = new THREE.Vector3(0, 0, 1).applyQuaternion(quat);
                quat.multiply(new THREE.Quaternion().setFromAxisAngle(axis, degToRad(-angle)));
                break;
            }
            case "[": {
                stack.push({ pos: pos.clone(), quat: quat.clone() });
                break;
            }
            case "]": {
                if (stack.length > 0) {
                    const state = stack.pop();
                    pos = state.pos;
                    quat = state.quat;
                }
                break;
            }
        }
    }
};

const LSystem3D = () => {
    const mountRef = useRef(null);
    const rendererRef = useRef(null);
    const [axiom, setAxiom] = useState("F");
    const [rules, setRules] = useState("F -> F[+F]F[-F]F");
    const [iterations, setIterations] = useState(4);
    const [angle, setAngle] = useState(25);
    const [distance, setDistance] = useState(2);

    useEffect(() => {
        if (!mountRef.current) return;
        if (rendererRef.current) {
            rendererRef.current.dispose();
            mountRef.current.innerHTML = "";
        }

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        const camera = new THREE.PerspectiveCamera(60, 800 / 600, 0.1, 1000);
        camera.position.set(0, -50, 50);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(800, 600);
        mountRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const light = new THREE.AmbientLight(0x404040);
        scene.add(light);
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(50, 50, 50);
        scene.add(dirLight);

        const lsystemString = generateLSystem(axiom, rules, iterations);
        drawLSystem3D(lsystemString, angle, distance, scene);

        const animate = () => {
            requestAnimationFrame(animate);
            renderer.render(scene, camera);
        };
        animate();
    }, [axiom, rules, iterations, angle, distance]);

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <h1>Lindenmayer System 3D</h1>
            <select onChange={(e) => {
                const preset = presets[e.target.value];
                if (preset) {
                    setAxiom(preset.axiom);
                    setRules(preset.rules);
                    setAngle(preset.angle);
                }
            }}>
                <option value="">Select a tree type</option>
                {Object.keys(presets).map((key) => (
                    <option key={key} value={key}>{key}</option>
                ))}
            </select>
            <div>
                <label>Axiom:<input type="text" value={axiom} onChange={(e) => setAxiom(e.target.value)} /></label>
                <label>Rules:<input type="text" value={rules} onChange={(e) => setRules(e.target.value)} /></label>
                <label>Iterations:<input type="number" value={iterations} onChange={(e) => setIterations(Number(e.target.value))} /></label>
                <label>Angle:<input type="number" value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></label>
                <label>Step Length:<input type="number" value={distance} onChange={(e) => setDistance(Number(e.target.value))} /></label>
            </div>
            <div ref={mountRef} style={{ width: "800px", height: "600px" }}></div>
        </div>
    );
};

export default LSystem3D;
