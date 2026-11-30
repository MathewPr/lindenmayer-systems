# Lindenmayer Systems Visualizer

Interactive **2D and 3D Lindenmayer Systems (L-Systems)** generator and fractal visualizer built with React, Three.js, and D3.

![React](https://img.shields.io/badge/React-18-0f172a?style=flat-square&logo=react&logoColor=61dafb)
![Three.js](https://img.shields.io/badge/Three.js-R3F-0f172a?style=flat-square&logo=threedotjs&logoColor=ffffff)
![D3.js](https://img.shields.io/badge/D3.js-7-0f172a?style=flat-square&logo=d3dotjs&logoColor=f9a03c)
![Zustand](https://img.shields.io/badge/Zustand-5-0f172a?style=flat-square)

---

## Overview

This web application explores formal rewriting grammars (**L-systems**) through real-time graphical interpretation in both 2D and 3D space. Users can switch between two dedicated views via client-side routing:

- **2D L-System (`/2d`)** — planar turtle-graphics renderer powered by **D3.js**, suitable for classical fractals, Koch curves, and botanical branching structures.
- **3D L-System (`/3d`)** — spatial WebGL turtle interpreter built with **Three.js**, `@react-three/fiber`, and `@react-three/drei` for interactive 3D procedural geometry.

---

## Project Structure

```text
lindenmayer-systems/
├── public/
└── src/
    ├── App/
    │   ├── App.js                 # Router and navigation between 2D and 3D modes
    │   └── App.css
    ├── LSystem2D/
    │   ├── LSystem2D.jsx          # 2D L-system controls and viewport
    │   ├── drawLSystem.js         # D3-based 2D turtle renderer
    │   └── LindenmayerSystem.css
    └── LSystem3D/
        ├── LSystem3D.jsx          # 3D React Three Fiber canvas and controls
        ├── interpretLSystem3D.jsx # 3D turtle state interpreter and geometry builder
        └── LSystem3D.css
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| UI & Routing | React 18, React Router 7 |
| 3D Rendering | Three.js, `@react-three/fiber`, `@react-three/drei` |
| 2D Rendering | D3.js |
| State Management | Zustand |

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or Yarn)

### Run Locally

```bash
git clone https://github.com/MathewPr/lindenmayer-systems.git
cd lindenmayer-systems
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser and choose **2D L-System** or **3D L-System**.

### Production Build

```bash
npm run build
```
