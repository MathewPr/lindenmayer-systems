import React, { useEffect, useState } from "react";
import * as d3 from "d3";

// Функция для генерации L-системы
const generateLSystem = (axiom, rules, iterations) => {
    let current = axiom;
    const ruleMap = Object.fromEntries(
        rules.split(';').map((rule) => {
            const [predecessor, successor] = rule.split('->').map((str) => str.trim());
            return [predecessor, successor];
        })
    );

    for (let i = 0; i < iterations; i++) {
        current = applyRules(current, ruleMap);
    }

    return current;
};

const applyRules = (input, ruleMap) => {
    return input
        .split('')
        .map((char) => ruleMap[char] || char)
        .join('');
};

// Функция для рисования фрактала
const drawLSystem = (output, stepLength, angle, startAngle = -90) => {
    const svg = d3.select('#canvas');
    svg.selectAll('*').remove(); // Очищаем холст

    const width = 800; // Ширина холста
    const height = 800; // Высота холста
    const stack = [];
    let x = 0;
    let y = 0;
    let currentAngle = startAngle; // Используем startAngle как начальный угол

    const lineSegments = []; // Храним все сегменты линий

    // Определяем минимальные и максимальные координаты
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    output.split('').forEach((command) => {
        if (/^[A-Z]$/i.test(command)) { // Если символ — буква (любая)
            const newX = x + Math.cos((currentAngle * Math.PI) / 180) * stepLength;
            const newY = y + Math.sin((currentAngle * Math.PI) / 180) * stepLength;

            lineSegments.push([[x, y], [newX, newY]]);

            // Обновляем минимальные и максимальные координаты
            minX = Math.min(minX, x, newX);
            maxX = Math.max(maxX, x, newX);
            minY = Math.min(minY, y, newY);
            maxY = Math.max(maxY, y, newY);

            x = newX;
            y = newY;
        } else {
            switch (command) {
                case '+': {
                    currentAngle += angle;
                    break;
                }
                case '-': {
                    currentAngle -= angle;
                    break;
                }
                case '[': {
                    stack.push({ x, y, currentAngle });
                    break;
                }
                case ']': {
                    const state = stack.pop();
                    if (state) {
                        x = state.x;
                        y = state.y;
                        currentAngle = state.currentAngle;
                    }
                    break;
                }
                default:
                    break;
            }
        }
    });

    // Рассчитываем масштаб и центрирование
    const fractalWidth = maxX - minX;
    const fractalHeight = maxY - minY;
    const scale = Math.min(width / fractalWidth, height / fractalHeight);
    const offsetX = (width - fractalWidth * scale) / 2 - minX * scale;
    const offsetY = (height - fractalHeight * scale) / 2 - minY * scale;

    // Рисуем все линии
    lineSegments.forEach(([start, end]) => {
        svg
            .append('line')
            .attr('x1', start[0] * scale + offsetX)
            .attr('y1', start[1] * scale + offsetY)
            .attr('x2', end[0] * scale + offsetX)
            .attr('y2', end[1] * scale + offsetY)
            .attr('stroke', 'green')
            .attr('stroke-width', 2);
    });
};

// Основной компонент
export const LindenmayerSystem = () => {
    const [axiom, setAxiom] = useState('F');
    const [rules, setRules] = useState('F -> FF+[+F-F-F]-[-F+F+F]');
    const [iterations, setIterations] = useState(4);
    const [stepLength, setStepLength] = useState(10);  // Длина шага
    const [angle, setAngle] = useState(25);  // Угол
    const [output, setOutput] = useState('');
    const [startAngle, setStartAngle] = useState(-90);

    const generateFractal = () => {
        const result = generateLSystem(axiom, rules, iterations);
        setOutput(result);
    };

    // Рендеринг фрактала при изменении вывода
    useEffect(() => {
        if (output) {
            drawLSystem(output, stepLength, angle, startAngle);
        }
    }, [output, stepLength, angle, startAngle]);

    return (
        <div className="l-system-container">
            <h1>Lindenmayer System Fractals</h1>

            {/* Контролы для аксиомы и правил */}
            <div className="controls">
                <label>
                    Axiom:
                    <input
                        type="text"
                        value={axiom}
                        onChange={(e) => setAxiom(e.target.value)}
                    />
                </label>
                <label>
                    Rules (e.g., F -> FF+[+F-F-F]-[-F+F+F]):
                    <input
                        type="text"
                        value={rules}
                        onChange={(e) => setRules(e.target.value)}
                    />
                </label>
                <label>
                    Iterations:
                    <input
                        type="number"
                        value={iterations}
                        onChange={(e) => setIterations(Number(e.target.value))}
                    />
                </label>
                <label>
                    Step Length:
                    <input
                        type="number"
                        value={stepLength}
                        onChange={(e) => setStepLength(Number(e.target.value))}
                    />
                </label>
                <label>
                    Angle:
                    <input
                        type="number"
                        value={angle}
                        onChange={(e) => setAngle(Number(e.target.value))}
                    />
                </label>
                <label>
                    Start Angle:
                    <input
                        type="number"
                        value={startAngle}
                        onChange={(e) => setStartAngle(Number(e.target.value))}
                    />
                </label>
                <button onClick={generateFractal}>Generate</button>
            </div>

            <svg id="canvas" width="800" height="800" style={{ border: '1px solid black' }}></svg>

            <div>
                <h3>Example Fractals</h3>
                {/* Пример фракталов */}
                <button onClick={() => {
                    setAxiom("F");
                    setRules("F -> F+F--F+F");
                    setIterations(4);
                    setStepLength(10);
                    setAngle(60);
                    setStartAngle(180);
                    generateFractal();
                }}>Koch Snowflake</button>

                <button onClick={() => {
                    setAxiom("A");
                    setRules("A -> +B-A-B+; B -> -A+B+A-");
                    setIterations(5);
                    setStepLength(10);
                    setAngle(60);
                    setStartAngle(180);
                    generateFractal();
                }}>Sierpinski Triangle</button>

                <button onClick={() => {
                    setAxiom("FX");
                    setRules("X -> X+YF+; Y -> -FX-Y");
                    setIterations(12);
                    setStepLength(5);
                    setAngle(90);
                    setStartAngle(0);
                    generateFractal();
                }}>Dragon Curve</button>

                <button onClick={() => {
                    setAxiom("A");
                    setRules("A -> AFBFA-F-BFAFB+F+AFBFA; B -> BFAFB+F+AFBFA-F-BFAFB");
                    setIterations(4);
                    setStepLength(10);
                    setAngle(90);
                    setStartAngle(0);
                    generateFractal();
                }}>Peano Curve</button>

                <button onClick={() => {
                    setAxiom("A");
                    setRules("A -> -BF+AFA+FB-; B -> +AF-BFB-FA+");
                    setIterations(4);
                    setStepLength(10);
                    setAngle(90);
                    setStartAngle(0);
                    generateFractal();
                }}>Hilbert Curve</button>

                <button onClick={() => {
                    setAxiom("A");
                    setRules("A -> ABA;B -> BBB");
                    setIterations(4);
                    setStepLength(10);
                    setAngle(90);
                    setStartAngle(0);
                    generateFractal();
                }}>Cantor Set</button>
            </div>
        </div>
    );
};

export default LindenmayerSystem;
