import React, { useState } from "react";
import { drawLSystem } from "./drawLSystem";
import "./LindenmayerSystem.css";

const lSystemCache = new Map();

const generateLSystem = (axiom, rules, iterations) => {
    const cacheKey = `${axiom}_${rules}_${iterations}`;

    if (lSystemCache.has(cacheKey)) {
        return lSystemCache.get(cacheKey);
    }

    let current = axiom;
    const ruleMap = Object.fromEntries(
        rules.split(";").map((rule) => {
            const [predecessor, successor] = rule.split("->").map((str) => str.trim());
            return [predecessor, successor];
        })
    );

    for (let i = 0; i < iterations; i++) {
        current = current
            .split("")
            .map((char) => ruleMap[char] || char)
            .join("");
    }

    lSystemCache.set(cacheKey, current);
    return current;
};


export const LindenmayerSystem = () => {
    const [tab, setTab] = useState("trees");
    const [tempParams, setTempParams] = useState({
        axiom: "F",
        rules: "F -> F[+F]F[-F]F",
        iterations: 5,
        angle: 25,
        startAngle: -90,
    });
    const [output, setOutput] = useState("");
    const [strokeWidth, setStrokeWidth] = useState(2);
    const [selectedTemplate, setSelectedTemplate] = useState("");

    const templates = {
        trees: {
            "Fractal Tree": { axiom: "F", rules: "F -> F[+F]F[-F]F", iterations: 5, angle: 25, startAngle: -90 },
            "Fractal Plant": { axiom: "X", rules: "X -> F[+X]F[-X]X; F -> FF", iterations: 7, angle: 25, startAngle: -90 },
            "Bushy Tree": { axiom: "F", rules: "F -> FF-[-F+F+F]+[+F-F-F]", iterations: 4, angle: 22.5, startAngle: -90 },
            "Palm Tree": { axiom: "X", rules: "X -> F-[[X]+X]+F[+FX]-X; F -> FF", iterations: 5, angle: 25, startAngle: -90 },
        },
        fractals: {
            "Koch Snowflake": { axiom: "F", rules: "F -> F+F--F+F", iterations: 4, angle: 60, startAngle: 180 },
            "Sierpinski Triangle": { axiom: "A", rules: "A -> +B-A-B+; B -> -A+B+A-", iterations: 5, angle: 60, startAngle: 180 },
            "Dragon Curve": { axiom: "FX", rules: "X -> X+YF+; Y -> -FX-Y", iterations: 12, angle: 90, startAngle: 0 },
            "Hilbert Curve": { axiom: "A", rules: "A -> -BF+AFA+FB-; B -> +AF-BFB-FA+", iterations: 4, angle: 90, startAngle: 0 },
        },
    };

    const handleTemplateChange = (event) => {
        const selected = templates[tab][event.target.value];
        if (selected) {
            setTempParams({
                axiom: selected.axiom,
                rules: selected.rules,
                iterations: selected.iterations,
                angle: selected.angle,
                startAngle: selected.startAngle,
            });
        }
        setSelectedTemplate(event.target.value);
    };

    const generateFractal = () => {
        const { axiom, rules, iterations, angle, startAngle } = tempParams;
        const result = generateLSystem(axiom, rules, iterations);
        setOutput(result);
        drawLSystem(result, angle, startAngle, strokeWidth);
    };

    return (
        <div className="l-system-container">
            <h1>Lindenmayer System</h1>
            <div className="tabs">
                <button onClick={() => setTab("trees")}>Trees</button>
                <button onClick={() => setTab("fractals")}>Fractals</button>
            </div>
            <div className="controls">
                <label>Axiom: <input type="text" value={tempParams.axiom} onChange={(e) => setTempParams({ ...tempParams, axiom: e.target.value })} /></label>
                <label>Rules: <input type="text" value={tempParams.rules} onChange={(e) => setTempParams({ ...tempParams, rules: e.target.value })} /></label>
                <label>Iterations: <input type="number" value={tempParams.iterations} onChange={(e) => setTempParams({ ...tempParams, iterations: Number(e.target.value) })} /></label>
                <label>Angle: <input type="number" value={tempParams.angle} onChange={(e) => setTempParams({ ...tempParams, angle: Number(e.target.value) })} /></label>
                <label>Start Angle: <input type="number" value={tempParams.startAngle} onChange={(e) => setTempParams({ ...tempParams, startAngle: Number(e.target.value) })} /></label>
                <label>Line Width: <input type="number" value={strokeWidth} onChange={(e) => setStrokeWidth(Number(e.target.value))} /></label>
                <button onClick={generateFractal}>Generate</button>
                <label>
                    Select {tab === "trees" ? "Tree" : "Fractal"}:
                    <select value={selectedTemplate} onChange={handleTemplateChange}>
                        <option value="">-- Choose a {tab === "trees" ? "tree" : "fractal"} --</option>
                        {Object.keys(templates[tab]).map((template) => (
                            <option key={template} value={template}>
                                {template}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <svg id="canvas" width="800" height="800" style={{ border: "1px solid black" }}></svg>
        </div>
    );
};

export default LindenmayerSystem;
