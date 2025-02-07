import React from 'react';
import { LindenmayerSystem } from '../LSystem2D/LSystem2D';
import './App.css';
import LSystem3D from "../LSystem3D/LSystem3D";

const App = () => {
    return (
        <div className="App">
            <LindenmayerSystem/>
            <LSystem3D/>
        </div>
    );
};

export default App;

