import { useState } from "react";
import Plot from "react-plotly.js";
import { evaluate } from "mathjs";
import "./App.css";


import ApostilaFuncoes from "./components/ApostilaFuncoes";

type Axis = "x" | "y";
type FullscreenMode = "area" | "solid" | null;

const App: React.FC = () => {
  const [expr, setExpr] = useState<string>("sqrt(x)");
  const [a, setA] = useState<number>(0);
  const [b, setB] = useState<number>(4);
  const [axis, setAxis] = useState<Axis>("x");
  const [fullscreen, setFullscreen] = useState<FullscreenMode>(null);

  /* =======================
     DADOS 2D
  ======================= */
  const xVals: number[] = Array.from(
    { length: 120 },
    (_, i) => a + (i * (b - a)) / 119
  );

  const yVals: (number | null)[] = xVals.map((x) => {
    try {
      const y = evaluate(expr, { x }) as number;
      return Number.isFinite(y) ? y : null;
    } catch {
      return null;
    }
  });

  /* =======================
     VOLUME (método dos discos)
  ======================= */
  const dx = (b - a) / 120;

  const volume: number =
    axis === "x"
      ? Math.PI *
      xVals.reduce((acc, x) => {
        try {
          const y = evaluate(expr, { x }) as number;
          return acc + (Number.isFinite(y) ? y * y * dx : 0);
        } catch {
          return acc;
        }
      }, 0)
      : Math.PI *
      yVals.reduce((acc, y) => {
        if (y === null) return acc;
        try {
          const x = evaluate(expr, { x: y }) as number;
          return acc + (Number.isFinite(x) ? x * x * dx : 0);
        } catch {
          return acc;
        }
      }, 0);

  /* =======================
     DADOS 3D
  ======================= */
  const theta: number[] = Array.from(
    { length: 60 },
    (_, i) => (i * 2 * Math.PI) / 59
  );

  const surface: Partial<Plotly.PlotData> = {
    type: "surface",
    x: [],
    y: [],
    z: [],
    colorscale: "Turbo",
    opacity: 0.95,
    lighting: {
      ambient: 0.4,
      diffuse: 0.85,
      specular: 0.6,
      roughness: 0.35,
      fresnel: 0.25,
    },
    lightposition: { x: 100, y: 200, z: 300 },
  };

  for (let i = 0; i < theta.length; i++) {
    const angle = theta[i];
    const rowX: number[] = [];
    const rowY: number[] = [];
    const rowZ: number[] = [];

    for (let j = 0; j < xVals.length; j++) {
      const x = xVals[j];
      const y = yVals[j] ?? 0;

      if (axis === "x") {
        rowX.push(x);
        rowY.push(y * Math.cos(angle));
        rowZ.push(y * Math.sin(angle));
      } else {
        rowX.push(y * Math.cos(angle));
        rowY.push(y * Math.sin(angle));
        rowZ.push(x);
      }
    }

    (surface.x as number[][]).push(rowX);
    (surface.y as number[][]).push(rowY);
    (surface.z as number[][]).push(rowZ);
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">Visualizador de Sólidos de Revolução</h1>

        <ApostilaFuncoes></ApostilaFuncoes>

        {/* CONTROLES */}
        <div className="card">
          <div className="controls">
            <div>
              <label>f(x):</label>
              <input
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
              />
            </div>

            <div>
              <label>a:</label>
              <input
                type="number"
                value={a}
                onChange={(e) => setA(Number(e.target.value))}
              />
            </div>

            <div>
              <label>b:</label>
              <input
                type="number"
                value={b}
                onChange={(e) => setB(Number(e.target.value))}
              />
            </div>

            <div>
              <label>Eixo:</label>
              <select
                value={axis}
                onChange={(e) => setAxis(e.target.value as Axis)}
              >
                <option value="x">x</option>
                <option value="y">y</option>
              </select>
            </div>

            <div className="volume">
              Volume: {volume.toFixed(4)}
            </div>
          </div>
        </div>

        {/* GRÁFICOS */}
        <div className="plots">
          {/* ÁREA */}
          <div
            className={`card plot-container ${fullscreen === "area" ? "fullscreen" : ""
              }`}
          >
            <Plot
              data={[
                {
                  x: xVals,
                  y: yVals,
                  type: "scatter",
                  mode: "lines",
                  fill: "tozeroy",
                  line: { color: "#1f77b4" },
                },
              ]}
              layout={{
                title: "Área sob a curva",
                autosize: true,
                margin: { t: 40 },
              }}
              useResizeHandler
              style={{ width: "100%", height: "100%" }}
            />

            {(fullscreen === null || fullscreen === "area") && (
              <button
                className="fullscreen-btn"
                onClick={() =>
                  setFullscreen(fullscreen === "area" ? null : "area")
                }
              >
                {fullscreen === "area" ? "Fechar" : "Tela cheia"}
              </button>
            )}

          </div>

          {/* SÓLIDO */}
          <div
            className={`card plot-container ${fullscreen === "solid" ? "fullscreen" : ""
              }`}
          >
            <Plot
              data={[surface]}
              layout={{
                title: "Sólido de revolução",
                autosize: true,
                margin: { t: 40 },
                scene: {
                  aspectmode: "manual",
                  aspectratio: { x: 2, y: 1, z: 1 },
                  camera: {
                    eye: { x: 2.2, y: 1.6, z: 1.2 },
                  },
                  xaxis: { showbackground: false },
                  yaxis: { showbackground: false },
                  zaxis: { showbackground: false },
                },
              }}
              useResizeHandler
              style={{ width: "100%", height: "100%" }}
            />

            {(fullscreen === null || fullscreen === "solid") && (
              <button
                className="fullscreen-btn"
                onClick={() =>
                  setFullscreen(fullscreen === "solid" ? null : "solid")
                }
              >
                {fullscreen === "solid" ? "Fechar" : "Tela cheia"}
              </button>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
