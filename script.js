document.addEventListener('DOMContentLoaded', () => {
    const functionInput = document.getElementById('functionInput');
    const xMin = document.getElementById('xMin');
    const xMax = document.getElementById('xMax');
    const yMin = document.getElementById('yMin');
    const yMax = document.getElementById('yMax');
    const resolution = document.getElementById('resolution');
    const stepSize = document.getElementById('stepSize');
    const resVal = document.getElementById('resVal');
    const plotBtn = document.getElementById('plotBtn');
    const resetZoomBtn = document.getElementById('resetZoomBtn');
    const plotArea = document.getElementById('plotArea');
    const dataTable = document.getElementById('dataTable').querySelector('tbody');

    // Update resolution display
    resolution.addEventListener('input', () => {
        resVal.textContent = resolution.value;
    });

    function calculateGraph() {
        const expr = functionInput.value;
        const xMin = parseFloat(xMin.value);
        const xMax = parseFloat(xMax.value);
        const yMin = parseFloat(yMin.value);
        const yMax = parseFloat(yMax.value);
        const maxPoints = parseInt(resolution.value);
        let step = parseFloat(stepSize.value);

        if (isNaN(step) || step <= 0) {
            step = 0.1;
        }

        const xValues = [];
        const yValues = [];

        try {
            // Create a math expression
            const node = math.parse(expr);
            const code = node.compile();

            // Calculate number of steps based on step size, capped by max points
            let numSteps = Math.floor((xMax - xMin) / step);
            if (numSteps > maxPoints) numSteps = maxPoints;
            if (numSteps < 1) numSteps = 1;

            for (let i = 0; i <= numSteps; i++) {
                const x = xMin + (xMax - xMin) * (i / numSteps);
                xValues.push(x);

                // Evaluate the expression
                const scope = { x: x };
                const y = code.evaluate(scope);

                yValues.push(y);
            }

            updatePlot(xValues, yValues, xMin, xMax, yMin, yMax);
            updateTable(xValues, yValues);

        } catch (error) {
            console.error(error);
            alert("Error parsing function: " + error.message);
        }
    }

    function updatePlot(xValues, yValues, xMin, xMax, yMin, yMax) {
        const trace = {
            x: xValues,
            y: yValues,
            type: 'scatter',
            mode: 'lines+markers',
            line: {
                color: '#4f46e5',
                width: 3
            },
            name: 'f(x)'
        };

        const layout = {
            title: 'Function Plot',
            margin: { t: 40, b: 40, l: 60, r: 20 },
            xaxis: {
                range: [xMin, xMax],
                title: 'x'
            },
            yaxis: {
                range: [yMin, yMax],
                title: 'y'
            },
            hovermode: 'closest'
        };

        const config = {
            responsive: true
        };

        Plotly.newPlot('plotArea', [trace], layout, config);
    }

    function updateTable(xValues, yValues) {
        dataTable.innerHTML = '';
        // Show up to 100 rows
        const step = Math.ceil(xValues.length / 100);

        for (let i = 0; i < xValues.length; i += step) {
            if (i > xValues.length - step && i !== xValues.length - 1) {
                // ensure we show the last point if it's not perfectly divisible
            }

            const row = document.createElement('tr');
            row.innerHTML = `<td>${xValues[i].toFixed(3)}</td><td>${yValues[i].toFixed(3)}</td>`;
            dataTable.appendChild(row);
        }
    }

    plotBtn.addEventListener('click', calculateGraph);

    resetZoomBtn.addEventListener('click', () => {
        const xMin = parseFloat(xMin.value);
        const xMax = parseFloat(xMax.value);
        const yMin = parseFloat(yMin.value);
        const yMax = parseFloat(yMax.value);

        Plotly.relayout('plotArea', {
            'xaxis.range': [xMin, xMax],
            'yaxis.range': [yMin, yMax]
        });
    });

    // Initial plot
    calculateGraph();
});
