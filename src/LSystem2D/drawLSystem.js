import * as d3 from "d3";

export const drawLSystem = (output, angle, startAngle = -90, baseStrokeWidth = 2) => {
    const svg = d3.select('#canvas');
    svg.selectAll('*').remove();

    const width = 800;
    const height = 800;
    const stack = [];
    let x = 0;
    let y = 0;
    let currentAngle = startAngle;

    const lineSegments = [];

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    output.split('').forEach((command) => {
        if (/^[A-Z]$/i.test(command)) { // Если символ — буква (любая)
            const newX = x + Math.cos((currentAngle * Math.PI) / 180);
            const newY = y + Math.sin((currentAngle * Math.PI) / 180);

            lineSegments.push([[x, y], [newX, newY]]);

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

    const fractalWidth = maxX - minX || 1;
    const fractalHeight = maxY - minY || 1;
    const scale = Math.min(width / fractalWidth, height / fractalHeight) * 0.9;
    const offsetX = (width - fractalWidth * scale) / 2 - minX * scale;
    const offsetY = (height - fractalHeight * scale) / 2 - minY * scale;

    const strokeWidth = Math.max(baseStrokeWidth / scale, 2.5);

    const svgY = (y) => height - (y * scale + offsetY);

    lineSegments.forEach(([start, end]) => {
        svg
            .append('line')
            .attr('x1', start[0] * scale + offsetX)
            .attr('y1', start[1] * scale + offsetY)
            .attr('x2', end[0] * scale + offsetX)
            .attr('y2', end[1] * scale + offsetY)
            .attr('stroke', 'black')
            .attr('stroke-width', strokeWidth);
    });
};