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
    let currentDepth = 0;

    const lineSegments = [];

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    const colorPalette = [
        "#8B4513",
        "#A0522D",
        "#CD853F",
        "#228B22",
        "#32CD32",
        "#00FF7F"
    ];

    output.split('').forEach((command) => {
        if (/^[A-Z]$/i.test(command)) {
            const newX = x + Math.cos((currentAngle * Math.PI) / 180);
            const newY = y + Math.sin((currentAngle * Math.PI) / 180);

            lineSegments.push({
                start: [x, y],
                end: [newX, newY],
                depth: currentDepth
            });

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
                    stack.push({ x, y, currentAngle, depth: currentDepth });
                    currentDepth++;
                    break;
                }
                case ']': {
                    const state = stack.pop();
                    if (state) {
                        x = state.x;
                        y = state.y;
                        currentAngle = state.currentAngle;
                        currentDepth = state.depth;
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

    lineSegments.forEach((segment) => {
        const color = colorPalette[Math.min(segment.depth, colorPalette.length - 1)];
        svg
            .append('line')
            .attr('x1', segment.start[0] * scale + offsetX)
            .attr('y1', segment.start[1] * scale + offsetY)
            .attr('x2', segment.start[0] * scale + offsetX)
            .attr('y2', segment.start[1] * scale + offsetY)
            .attr('stroke', color)
            .attr('stroke-width', strokeWidth)
            .transition()
            .duration(500)
            .attr('x2', segment.end[0] * scale + offsetX)
            .attr('y2', segment.end[1] * scale + offsetY);
    });
};
