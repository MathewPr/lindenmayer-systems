import React, { useState, useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { interpretLSystem3D } from "./interpretLSystem3D";
import "./LSystem3D.css";

const plantPresets = {
    "3D Pine": { axiom: "F", rules: { F: "F[+F]&F[-F]^F" }, iterations: 4, angle: 25 },
    "3D Bush": { axiom: "F", rules: { F: "F[+F][-F][&F][^F]" }, iterations: 4, angle: 25 },
    "3D Fern": { axiom: "F", rules: { F: "F[&F][^F]" }, iterations: 5, angle: 20 },
    "3D Bonsai": { axiom: "F", rules: { F: "F[+F][/F][-F]\\F" }, iterations: 5, angle: 15 }
};

const generateLSystem = (axiom, rules, iterations) => {
    let current = axiom;
    for (let i = 0; i < iterations; i++) {
        let nextArray = [];
        for (const char of current) {
            nextArray.push(rules[char] || char);
        }
        current = nextArray.join("");
    }
    return current;
};

const getColor = (depth) => {
    if (depth === 0) return "#8B4513"; // Тёмно-коричневый (ствол)
    const t = Math.min(depth / 5, 1);
    const r = Math.round(139 + t * (34 - 139));
    const g = Math.round(69 + t * (139 - 69));
    const b = Math.round(19 + t * (34 - 19));
    return `rgb(${r},${g},${b})`;
};

const Tree3D = ({ axiom, rules, iterations, angle, stepLength, offsetX = 0, offsetY = 0 }) => {
    const lsystemString = useMemo(() => generateLSystem(axiom, rules, iterations), [axiom, rules, iterations]);
    const segments = useMemo(() => interpretLSystem3D(lsystemString, angle, stepLength), [lsystemString, angle, stepLength]);

    const groupPosition = useMemo(() => {
        if (segments.length === 0) return new THREE.Vector3(0, 0, 0);
        const bbox = new THREE.Box3();
        segments.forEach((seg) => bbox.expandByPoint(seg.start).expandByPoint(seg.end));
        const center = new THREE.Vector3();
        bbox.getCenter(center);
        return center.multiplyScalar(-1);
    }, [segments]);

    const finalPosition = useMemo(() => groupPosition.clone().add(new THREE.Vector3(offsetX, offsetY, 0)), [groupPosition, offsetX, offsetY]);

    return (
        <group position={finalPosition}>
            {segments.map((seg, index) => {
                const start = seg.start;
                const end = seg.end;
                const direction = new THREE.Vector3().subVectors(end, start);
                const length = direction.length();
                const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
                const bottomRadius = 0.5 * Math.pow(0.7, seg.depth);
                const topRadius = 0.5 * Math.pow(0.7, seg.depth + 1);
                const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, length, 8);
                geometry.translate(0, length / 2, 0);

                return (
                    <mesh
                        key={index}
                        geometry={geometry}
                        material={new THREE.MeshStandardMaterial({ color: getColor(seg.depth) })}
                        position={start}
                        quaternion={quaternion}
                    />
                );
            })}
        </group>
    );
};

const LSystem3D = () => {
    const [selectedPlant, setSelectedPlant] = useState("3D Pine");
    const [axiom, setAxiom] = useState(plantPresets[selectedPlant].axiom);
    const [iterations, setIterations] = useState(plantPresets[selectedPlant].iterations);
    const [angle, setAngle] = useState(plantPresets[selectedPlant].angle);
    const [stepLength, setStepLength] = useState(1);
    const [rules, setRules] = useState(JSON.stringify(plantPresets[selectedPlant].rules, null, 2));

    const [offsetX, setOffsetX] = useState(0);
    const [offsetY, setOffsetY] = useState(0);

    useEffect(() => {
        setAxiom(plantPresets[selectedPlant].axiom);
        setIterations(plantPresets[selectedPlant].iterations);
        setAngle(plantPresets[selectedPlant].angle);
        setRules(JSON.stringify(plantPresets[selectedPlant].rules, null, 2));
    }, [selectedPlant]);

    const parsedRules = useMemo(() => {
        try {
            return JSON.parse(rules);
        } catch (e) {
            return {};
        }
    }, [rules]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            const moveStep = 1;
            if (e.key === "ArrowLeft") setOffsetX((prev) => prev - moveStep);
            if (e.key === "ArrowRight") setOffsetX((prev) => prev + moveStep);
            if (e.key === "ArrowUp") setOffsetY((prev) => prev + moveStep);
            if (e.key === "ArrowDown") setOffsetY((prev) => prev - moveStep);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div className="l-system-3d-container">
            <div className="l-system-3d-controls">
                <label>
                    Пресет:
                    <select onChange={(e) => setSelectedPlant(e.target.value)} value={selectedPlant}>
                        {Object.keys(plantPresets).map((name) => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Axiom:
                    <input value={axiom} onChange={(e) => setAxiom(e.target.value)} />
                </label>
                <label>
                    Iterations:
                    <input value={iterations} onChange={(e) => setIterations(Number(e.target.value))} min="1" max="30" />
                </label>
                <label>
                    Step Length:
                    <input value={stepLength} onChange={(e) => setStepLength(Number(e.target.value))} />
                </label>
                <label>
                    Angle:
                    <input value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
                </label>
            </div>

            <div className="l-system-3d-rules">
                <label>
                    Rules (JSON):
                    <textarea value={rules} onChange={(e) => setRules(e.target.value)} />
                </label>
            </div>

            <p className="l-system-3d-info">Используйте стрелки (←/→, ↑/↓) для смещения дерева.</p>

            <Canvas camera={{ position: [0, 0, 50], fov: 60 }} className="l-system-3d-canvas" style={{ height: 800, width: 800 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} />
                <Tree3D
                    axiom={axiom}
                    rules={parsedRules}
                    iterations={iterations}
                    angle={angle}
                    stepLength={stepLength}
                    offsetX={offsetX}
                    offsetY={offsetY}
                />
                <OrbitControls />
            </Canvas>
        </div>
    );
};

export default LSystem3D;
