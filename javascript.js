// ===== UTILITY FUNCTIONS =====
        function evaluateFunction(expr, x) {
            try {
                return math.compile(expr).evaluate({ x });
            } catch (e) {
                console.error('[v0] Error evaluating function:', e);
                return NaN;
            }
        }

        function numericalDerivative(expr, x, h = 1e-5) {
            const f_plus = evaluateFunction(expr, x + h);
            const f_minus = evaluateFunction(expr, x - h);
            return (f_plus - f_minus) / (2 * h);
        }

        // ===== BISECTION METHOD =====
        function bisectionMethod(expr, a, b, tolerance, maxIter) {
            const steps = [];
            let iter = 0;
            let root = (a + b) / 2;

            while (iter < maxIter && (b - a) / 2 > tolerance) {
                const fa = evaluateFunction(expr, a);
                const fb = evaluateFunction(expr, b);
                root = (a + b) / 2;
                const froot = evaluateFunction(expr, root);

                steps.push({
                    iter: iter + 1,
                    a: a.toFixed(6),
                    b: b.toFixed(6),
                    root: root.toFixed(6),
                    froot: froot.toFixed(6),
                    error: ((b - a) / 2).toFixed(6)
                });

                if (fa * froot < 0) {
                    b = root;
                } else {
                    a = root;
                }

                iter++;
            }

            return {
                root: root,
                fx: evaluateFunction(expr, root),
                iterations: iter,
                steps: steps,
                error: Math.abs(evaluateFunction(expr, root))
            };
        }

        // ===== NEWTON-RAPHSON METHOD =====
        function newtonRaphsonMethod(expr, x0, tolerance, maxIter) {
            const steps = [];
            let x = x0;
            let iter = 0;

            while (iter < maxIter) {
                const fx = evaluateFunction(expr, x);
                const fpx = numericalDerivative(expr, x);

                if (Math.abs(fpx) < 1e-10) break;

                const x_new = x - fx / fpx;
                const error = Math.abs(x_new - x);

                steps.push({
                    iter: iter + 1,
                    x: x.toFixed(6),
                    fx: fx.toFixed(6),
                    fpx: fpx.toFixed(6),
                    x_new: x_new.toFixed(6),
                    error: error.toFixed(6)
                });

                if (error < tolerance) break;

                x = x_new;
                iter++;
            }

            return {
                root: x,
                fx: evaluateFunction(expr, x),
                iterations: iter,
                steps: steps,
                error: Math.abs(evaluateFunction(expr, x))
            };
        }

        // ===== SECANT METHOD =====
        function secantMethod(expr, x0, x1, tolerance, maxIter) {
            const steps = [];
            let x_prev = x0;
            let x_curr = x1;
            let iter = 0;

            while (iter < maxIter) {
                const f_prev = evaluateFunction(expr, x_prev);
                const f_curr = evaluateFunction(expr, x_curr);

                if (Math.abs(f_curr - f_prev) < 1e-10) break;

                const x_next = x_curr - f_curr * (x_curr - x_prev) / (f_curr - f_prev);
                const error = Math.abs(x_next - x_curr);

                steps.push({
                    iter: iter + 1,
                    x_prev: x_prev.toFixed(6),
                    x_curr: x_curr.toFixed(6),
                    x_next: x_next.toFixed(6),
                    f_curr: f_curr.toFixed(6),
                    error: error.toFixed(6)
                });

                if (error < tolerance) break;

                x_prev = x_curr;
                x_curr = x_next;
                iter++;
            }

            return {
                root: x_curr,
                fx: evaluateFunction(expr, x_curr),
                iterations: iter,
                steps: steps,
                error: Math.abs(evaluateFunction(expr, x_curr))
            };
        }

        // ===== DISPLAY STEPS =====
        function displaySteps(containerId, steps, methodType) {
            const container = document.getElementById(containerId);
            container.innerHTML = '';

            if (!steps || steps.length === 0) {
                container.innerHTML = '<div class="step"><div class="step-number">Sin iteraciones</div><p style="color: var(--gray-dark);">No hay pasos para mostrar.</p></div>';
                return;
            }

            steps.forEach((step) => {
                let stepHTML = `
                    <div class="step">
                        <div class="step-number">Iteración ${step.iter}</div>
                        <table class="step-table">
                            <thead>
                                <tr>
                                    <th>Variable</th>
                                    <th>Valor</th>
                                    <th>Descripción</th>
                                </tr>
                            </thead>
                            <tbody>
                `;

                if (methodType === 'bisection') {
                    stepHTML += `
                        <tr>
                            <td class="var-name">a</td>
                            <td class="var-value">${step.a}</td>
                            <td class="var-description">Extremo izquierdo</td>
                        </tr>
                        <tr>
                            <td class="var-name">b</td>
                            <td class="var-value">${step.b}</td>
                            <td class="var-description">Extremo derecho</td>
                        </tr>
                        <tr>
                            <td class="var-name">c (Raíz)</td>
                            <td class="var-value">${step.root}</td>
                            <td class="var-description">Punto medio: (a+b)/2</td>
                        </tr>
                        <tr>
                            <td class="var-name">f(c)</td>
                            <td class="var-value">${step.froot}</td>
                            <td class="var-description">Evaluación en la raíz</td>
                        </tr>
                    `;
                } else if (methodType === 'newton') {
                    stepHTML += `
                        <tr>
                            <td class="var-name">x_n</td>
                            <td class="var-value">${step.x}</td>
                            <td class="var-description">Aproximación actual</td>
                        </tr>
                        <tr>
                            <td class="var-name">f(x_n)</td>
                            <td class="var-value">${step.fx}</td>
                            <td class="var-description">Función en x_n</td>
                        </tr>
                        <tr>
                            <td class="var-name">f'(x_n)</td>
                            <td class="var-value">${step.fpx}</td>
                            <td class="var-description">Derivada en x_n</td>
                        </tr>
                        <tr>
                            <td class="var-name">x_{n+1}</td>
                            <td class="var-value">${step.x_new}</td>
                            <td class="var-description">x_n - f(x_n)/f'(x_n)</td>
                        </tr>
                    `;
                } else if (methodType === 'secant') {
                    stepHTML += `
                        <tr>
                            <td class="var-name">x_{n-1}</td>
                            <td class="var-value">${step.x_prev}</td>
                            <td class="var-description">Aproximación anterior</td>
                        </tr>
                        <tr>
                            <td class="var-name">x_n</td>
                            <td class="var-value">${step.x_curr}</td>
                            <td class="var-description">Aproximación actual</td>
                        </tr>
                        <tr>
                            <td class="var-name">x_{n+1}</td>
                            <td class="var-value">${step.x_next}</td>
                            <td class="var-description">Nueva aproximación</td>
                        </tr>
                        <tr>
                            <td class="var-name">f(x_n)</td>
                            <td class="var-value">${step.f_curr}</td>
                            <td class="var-description">Función en x_n</td>
                        </tr>
                    `;
                }

                stepHTML += `
                            </tbody>
                        </table>
                        <div class="step-error">
                            <span class="step-error-label">Error Absoluto: </span>
                            <span class="step-error-value">${step.error}</span>
                        </div>
                    </div>
                `;
                container.innerHTML += stepHTML;
            });
        }

        // ===== PLOT GRAPH =====
        function plotGraph(expr, chartId, root, method) {
            try {
                const x_values = [];
                const y_values = [];
                let x_min = -2, x_max = 10;

                for (let x = x_min; x <= x_max; x += 0.1) {
                    const y = evaluateFunction(expr, x);
                    if (!isNaN(y) && isFinite(y)) {
                        x_values.push(x);
                        y_values.push(y);
                    }
                }

                const trace1 = {
                    x: x_values,
                    y: y_values,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'f(x)',
                    line: { color: '#0d6efd', width: 3 }
                };

                const trace2 = {
                    x: [-2, 10],
                    y: [0, 0],
                    type: 'scatter',
                    mode: 'lines',
                    name: 'y = 0',
                    line: { color: '#6C757D', width: 1.5, dash: 'dash' }
                };

                const trace3 = {
                    x: [root],
                    y: [evaluateFunction(expr, root)],
                    type: 'scatter',
                    mode: 'markers',
                    name: `Raíz (${method})`,
                    marker: {
                        size: 14,
                        color: '#d4a574',
                        symbol: 'star',
                        line: { color: '#0056b3', width: 2 }
                    }
                };

                const layout = {
                    title: { text: `Gráfico: ${method}`, font: { color: '#0056b3', size: 18 } },
                    xaxis: {
                        title: 'x',
                        gridcolor: '#DEE2E6',
                        zeroline: true,
                        showgrid: true,
                        color: '#1A1A1A'
                    },
                    yaxis: {
                        title: 'f(x)',
                        gridcolor: '#DEE2E6',
                        zeroline: true,
                        showgrid: true,
                        color: '#1A1A1A'
                    },
                    plot_bgcolor: '#F7F9FA',
                    paper_bgcolor: '#FFFFFF',
                    font: { color: '#1A1A1A' },
                    hovermode: 'closest',
                    legend: { x: 0.02, y: 0.98, bgcolor: 'rgba(255, 255, 255, 0.8)', bordercolor: '#DEE2E6', borderwidth: 1 },
                    margin: { l: 60, r: 40, t: 50, b: 60 }
                };

                Plotly.newPlot(chartId, [trace1, trace2, trace3], layout, { responsive: true });
            } catch (e) {
                console.error('[v0] Error plotting graph:', e);
                document.getElementById(chartId).innerHTML = '<p style="color: #ef4444; padding: 1rem;">Error al graficar</p>';
            }
        }

        // ===== SOLVE ALL METHODS =====
        function solveAll() {
            const expr = document.getElementById('functionInput').value;
            const intervalStr = document.getElementById('intervalInput').value;
            const x0 = parseFloat(document.getElementById('x0Input').value);
            const x1 = parseFloat(document.getElementById('x1Input').value);
            const tolerance = parseFloat(document.getElementById('toleranceInput').value);
            const maxIter = parseInt(document.getElementById('maxIterInput').value);

            const [a, b] = intervalStr.split(',').map(s => parseFloat(s.trim()));

            if (isNaN(a) || isNaN(b) || isNaN(x0) || isNaN(x1) || isNaN(tolerance) || isNaN(maxIter)) {
                alert('Por favor, ingresa valores válidos en todos los campos.');
                return;
            }

            // Solve all methods
            const bisectionResult = bisectionMethod(expr, a, b, tolerance, maxIter);
            const newtonResult = newtonRaphsonMethod(expr, x0, tolerance, maxIter);
            const secantResult = secantMethod(expr, x0, x1, tolerance, maxIter);

            // Display steps
            displaySteps('bisectionSteps', bisectionResult.steps, 'bisection');
            displaySteps('newtonSteps', newtonResult.steps, 'newton');
            displaySteps('secantSteps', secantResult.steps, 'secant');

            // Plot graphs
            plotGraph(expr, 'bisectionChart', bisectionResult.root, 'Bisección');
            plotGraph(expr, 'newtonChart', newtonResult.root, 'Newton-Raphson');
            plotGraph(expr, 'secantChart', secantResult.root, 'Secante');

            // Update comparison results
            document.getElementById('bisectionRoot').textContent = bisectionResult.root.toFixed(8);
            document.getElementById('bisectionIter').textContent = bisectionResult.iterations;
            document.getElementById('bisectionFx').textContent = bisectionResult.fx.toFixed(10);
            document.getElementById('bisectionErr').textContent = bisectionResult.error.toFixed(10);

            document.getElementById('newtonRoot').textContent = newtonResult.root.toFixed(8);
            document.getElementById('newtonIter').textContent = newtonResult.iterations;
            document.getElementById('newtonFx').textContent = newtonResult.fx.toFixed(10);
            document.getElementById('newtonErr').textContent = newtonResult.error.toFixed(10);

            document.getElementById('secantRoot').textContent = secantResult.root.toFixed(8);
            document.getElementById('secantIter').textContent = secantResult.iterations;
            document.getElementById('secantFx').textContent = secantResult.fx.toFixed(10);
            document.getElementById('secantErr').textContent = secantResult.error.toFixed(10);

            // Generate analysis
            generateAnalysis(bisectionResult, newtonResult, secantResult);

            // Switch to bisection tab
            document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active'));
            document.getElementById('bisection').classList.add('active');
        }

        // ===== GENERATE ANALYSIS =====
        function generateAnalysis(bisection, newton, secant) {
            let analysis = '<div>';

            const fastest = Math.min(bisection.iterations, newton.iterations, secant.iterations);
            let methods = [];
            if (fastest === bisection.iterations) methods.push('Bisección');
            if (fastest === newton.iterations) methods.push('Newton-Raphson');
            if (fastest === secant.iterations) methods.push('Secante');

            analysis += `<p><strong>🚀 Método más rápido:</strong> ${methods.join(', ')} con <strong>${fastest} iteraciones</strong>.</p>`;

            const bestPrecision = Math.min(Math.abs(bisection.fx), Math.abs(newton.fx), Math.abs(secant.fx));
            analysis += `<p><strong>🎯 Precisión alcanzada:</strong> Error mínimo de <strong>|f(x)| = ${bestPrecision.toFixed(10)}</strong>.</p>`;

            analysis += `<p><strong>📊 Características de cada método:</strong></p><ul>
                <li><strong>Bisección:</strong> Garantiza convergencia, requiere intervalo [a,b]. Iteraciones: ${bisection.iterations}</li>
                <li><strong>Newton-Raphson:</strong> Convergencia cuadrática, muy rápido. Iteraciones: ${newton.iterations}</li>
                <li><strong>Secante:</strong> Balance entre rapidez y facilidad, sin derivada explícita. Iteraciones: ${secant.iterations}</li>
            </ul>`;

            let recommendation = 'Newton-Raphson';
            let badge = 'efficiency-fast';
            if (fastest === secant.iterations && secant.iterations < newton.iterations) {
                recommendation = 'Secante';
                badge = 'efficiency-medium';
            } else if (fastest === bisection.iterations && bisection.iterations <= newton.iterations) {
                recommendation = 'Bisección';
                badge = 'efficiency-slow';
            }

            analysis += `<p><strong>💡 Recomendación:</strong> Para este problema, <span class="efficiency-badge ${badge}">${recommendation}</span> es la opción más eficiente.</p></div>`;

            document.getElementById('analysisText').innerHTML = analysis;
        }

        // ===== TAB SWITCHING =====
        function switchTab(event, tabName) {
            event.preventDefault();
            const tabs = document.querySelectorAll('.tab-pane');
            const buttons = document.querySelectorAll('.tab-button');

            tabs.forEach(tab => tab.classList.remove('active'));
            buttons.forEach(btn => btn.classList.remove('active'));

            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
        }

        // ===== RESET FORM =====
        function resetForm() {
            document.getElementById('functionInput').value = 'x^3 - exp(0.8*x) - 20';
            document.getElementById('intervalInput').value = '3, 4';
            document.getElementById('x0Input').value = '5';
            document.getElementById('x1Input').value = '6';
            document.getElementById('toleranceInput').value = '0.0001';
            document.getElementById('maxIterInput').value = '100';

            document.getElementById('bisectionSteps').innerHTML = '';
            document.getElementById('newtonSteps').innerHTML = '';
            document.getElementById('secantSteps').innerHTML = '';

            document.querySelectorAll('[id$="Root"]').forEach(el => el.textContent = '-');
            document.querySelectorAll('[id$="Iter"]').forEach(el => el.textContent = '-');
            document.querySelectorAll('[id$="Fx"]').forEach(el => el.textContent = '-');
            document.querySelectorAll('[id$="Err"]').forEach(el => el.textContent = '-');

            document.getElementById('analysisText').innerHTML = 'Haz clic en "Calcular los 3 Métodos" para ver el análisis comparativo detallado.';
        }