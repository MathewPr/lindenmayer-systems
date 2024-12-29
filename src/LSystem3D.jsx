import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const LSystem3D = ({ axiom, rules, iterations }) => {
    const mountRef = useRef(null);

    useEffect(() => {
        // Создание сцены
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf0f0f0); // Светлый фон

        // Камера
        const camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.set(0, 0, 50); // Уменьшенная дистанция до камеры
        camera.lookAt(0, 0, 0); // Смотрите в центр сцены

        // Рендерер
        const renderer = new THREE.WebGLRenderer();
        renderer.setSize(window.innerWidth, window.innerHeight);
        if (mountRef.current) {
            mountRef.current.appendChild(renderer.domElement);
        }

        // Освещение
        const light = new THREE.DirectionalLight(0xffffff, 1);
        light.position.set(10, 10, 10);
        scene.add(light);

        // Генерация L-системы
        const generateLSystem = () => {
            let current = axiom;
            const rulesMap = rules.split(";").reduce((acc, rule) => {
                const [key, value] = rule.split("->");
                acc[key.trim()] = value.trim();
                return acc;
            }, {});

            for (let i = 0; i < iterations; i++) {
                let next = "";
                for (const char of current) {
                    next += rulesMap[char] || char;
                }
                current = next;
            }
            return current;
        };

        const instructions = generateLSystem();
        console.log("Generated Instructions:", instructions);

        // Построение 3D-объекта
        const stack = [];
        let position = new THREE.Vector3(0, 0, 0);
        let direction = new THREE.Vector3(0, 1, 0);
        const points = [];
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });

        for (const char of instructions) {
            if (char === "F") {
                const newPosition = position.clone().add(direction.clone().multiplyScalar(5));
                points.push(position.clone());
                points.push(newPosition);
                position = newPosition;
            } else if (char === "+") {
                direction.applyAxisAngle(new THREE.Vector3(1, 0, 0), (25 * Math.PI) / 180);
            } else if (char === "-") {
                direction.applyAxisAngle(new THREE.Vector3(1, 0, 0), (-25 * Math.PI) / 180);
            } else if (char === "&") {
                direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), (25 * Math.PI) / 180);
            } else if (char === "^") {
                direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), (-25 * Math.PI) / 180);
            } else if (char === "[") {
                stack.push({ position: position.clone(), direction: direction.clone() });
            } else if (char === "]") {
                const savedState = stack.pop();
                if (savedState) {
                    position = savedState.position;
                    direction = savedState.direction;
                }
            }
        }

        console.log("Number of Points:", points.length);

        if (points.length > 0) {
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.LineSegments(geometry, lineMaterial);
            scene.add(line);
        } else {
            console.warn("No points generated for the L-System. Check your rules or axiom.");
        }

        // Анимация
        const animate = () => {
            requestAnimationFrame(animate);
            renderer.render(scene, camera);
        };
        animate();

        // Обработка изменения размера
        const handleResize = () => {
            renderer.setSize(window.innerWidth, window.innerHeight);
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
        };

        window.addEventListener("resize", handleResize);

        // Очистка
        return () => {
            renderer.dispose();
            scene.clear();
            window.removeEventListener("resize", handleResize);
        };
    }, [axiom, rules, iterations]);

    return <div ref={mountRef} />;
};

export default LSystem3D;
