import React from 'react';
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { LindenmayerSystem } from '../LSystem2D/LSystem2D';
import './App.css';
import LSystem3D from "../LSystem3D/LSystem3D";

const App = () => {
    return (
        <BrowserRouter>
            <div className="App">
                <h1>Выберите версию L-системы</h1>
                <nav>
                    <Link to="/2d">🌿 2D L-System</Link>
                    <Link to="/3d">🌲 3D L-System</Link>
                </nav>

                <div className="routes-container">
                    <Routes>
                        <Route path="/2d" element={<LindenmayerSystem />} />
                        <Route path="/3d" element={<LSystem3D />} />
                        <Route path="/" element={<p>Выберите версию L-системы выше.</p>} />
                    </Routes>
                </div>
            </div>
        </BrowserRouter>
    );
};

export default App;

