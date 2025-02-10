import * as THREE from "three";

export const interpretLSystem3D = (instructions, angle, stepLength) => {
    const segments = [];
    const stack = [];
    const degToRad = Math.PI / 180;

    const state = {
        pos: new THREE.Vector3(0, 0, 0),
        quaternion: new THREE.Quaternion(),
        depth: 0,
    };

    const getAxes = (quat) => {
        const forward = new THREE.Vector3(0, 1, 0).applyQuaternion(quat);
        const up = new THREE.Vector3(0, 0, 1).applyQuaternion(quat);
        const right = new THREE.Vector3().crossVectors(forward, up);
        return { forward, up, right };
    };

    const applyRotation = (axis, angleDeg) => {
        const rotQuat = new THREE.Quaternion();
        rotQuat.setFromAxisAngle(axis, angleDeg * degToRad);
        state.quaternion.multiply(rotQuat);
    };

    for (let i = 0; i < instructions.length; i++) {
        const char = instructions[i];
        switch (char) {
            case "F":
            {
                const { forward } = getAxes(state.quaternion);
                const newPos = state.pos.clone().add(forward.clone().multiplyScalar(stepLength));
                segments.push({ start: state.pos.clone(), end: newPos.clone(), depth: state.depth });
                state.pos.copy(newPos);
            }
                break;
            case "+":
                applyRotation(getAxes(state.quaternion).up, angle);
                break;
            case "-":
                applyRotation(getAxes(state.quaternion).up, -angle);
                break;
            case "&":
                applyRotation(getAxes(state.quaternion).right, angle);
                break;
            case "^":
                applyRotation(getAxes(state.quaternion).right, -angle);
                break;
            case "\\":
                applyRotation(getAxes(state.quaternion).forward, angle);
                break;
            case "/":
                applyRotation(getAxes(state.quaternion).forward, -angle);
                break;
            case "|":
                applyRotation(getAxes(state.quaternion).up, 180);
                break;
            case "[":
                stack.push({
                    pos: state.pos.clone(),
                    quaternion: state.quaternion.clone(),
                    depth: state.depth,
                });
                state.depth++;
                break;
            case "]":
            {
                const popped = stack.pop();
                if (popped) {
                    state.pos.copy(popped.pos);
                    state.quaternion.copy(popped.quaternion);
                    state.depth = popped.depth;
                }
            }
                break;
            default:
                break;
        }
    }
    return segments;
};