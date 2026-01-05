import { useState } from "react";
import Plot from "react-plotly.js";
import type { Layout } from "plotly.js";
import type Plotly from "plotly.js";

import { evaluate } from "mathjs";
import "./App.css";

import ApostilaFuncoes from "./components/ApostilaFuncoes";

type Axis = "x" | "y";
type FullscreenMode = "area" | "solid" | null;


const App: React.FC = () => {
  const [expr, setExpr] = useState("sqrt(x)");
  const [a, setA] = useState(0);
  const [b, setB] = useState(4);
  const [axis, setAxis] = useState<Axis>("x");
  const [fullscreen, setFullscreen] = useState<FullscreenMode>(null);


  /* =======================
     DADOS 2D
  ======================= */
  const xVals = Array.from({ length: 120 }, (_, i) =>
    a + (i * (b - a)) / 119
  );

  const yVals: number[] = xVals.map((x) => {
    try {
      const y = evaluate(expr, { x }) as number;
      return Number.isFinite(y) ? y : 0;
    } catch {
      return 0;
    }
  });

  /* =======================
     VOLUME (discos)
  ======================= */
  const dx = (b - a) / 120;

  const volume =
    axis === "x"
      ? Math.PI *
      xVals.reduce<number>((acc, _, i) => {
        const y = yVals[i];
        return acc + y * y * dx;
      }, 0)
      : Math.PI *
      yVals.reduce<number>((acc, y) => {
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
  const theta = Array.from({ length: 60 }, (_, i) =>
    (i * 2 * Math.PI) / 59
  );

  const surface: Partial<Plotly.PlotData> & any = {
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

  for (const angle of theta) {
    const rowX: number[] = [];
    const rowY: number[] = [];
    const rowZ: number[] = [];

    for (let i = 0; i < xVals.length; i++) {
      const x = xVals[i];
      const y = yVals[i];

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

    surface.x!.push(rowX);
    surface.y!.push(rowY);
    surface.z!.push(rowZ);
  }

  const areaLayout: Partial<Layout> = {
    title: { text: "Área sob a curva" },
    autosize: true,
    margin: { t: 40 },
  };

  const solidLayout: Partial<Layout> = {
    title: { text: "Sólido de revolução" },
    autosize: true,
    margin: { t: 40 },
    scene: {
      aspectmode: "manual",
      aspectratio: { x: 2, y: 1, z: 1 },
      camera: { eye: { x: 2.2, y: 1.6, z: 1.2 } },
    },
  };

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">Visualizador de Sólidos de Revolução</h1>

        <ApostilaFuncoes />

        <div className="card">
          <div className="controls">
            <div>
              <label>f(x):</label>
              <input value={expr} onChange={(e) => setExpr(e.target.value)} />
            </div>

            <div>
              <label>a:</label>
              <input type="number" value={a} onChange={(e) => setA(+e.target.value)} />
            </div>

            <div>
              <label>b:</label>
              <input type="number" value={b} onChange={(e) => setB(+e.target.value)} />
            </div>

            <div>
              <label>Eixo:</label>
              <select value={axis} onChange={(e) => setAxis(e.target.value as Axis)}>
                <option value="x">x</option>
                <option value="y">y</option>
              </select>
            </div>

            <div className="volume">Volume: {volume.toFixed(4)}</div>
          </div>
        </div>

        <div className="plots">
          <div className={`card plot-container ${fullscreen === "area" ? "fullscreen" : ""}`}>
            <Plot
              data={[
                {
                  x: xVals,
                  y: yVals,
                  type: "scatter",
                  mode: "lines",
                  fill: "tozeroy",
                },
              ]}
              layout={areaLayout}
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

          <div className={`card plot-container ${fullscreen === "solid" ? "fullscreen" : ""}`}>
            <Plot
              data={[surface]}
              layout={solidLayout}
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
