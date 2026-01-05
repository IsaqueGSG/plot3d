import { useState } from "react";
import "./index.css";

type Funcao = {
  nome: string;
  sintaxe: string;
  descricao: string;
  exemplo: string;
};

const funcoes: Funcao[] = [
  { nome: "Raiz quadrada", sintaxe: "sqrt(x)", descricao: "Raiz de x", exemplo: "sqrt(x + 1)" },
  { nome: "Potência", sintaxe: "x^n", descricao: "x elevado a n", exemplo: "x^2" },
  { nome: "Valor absoluto", sintaxe: "abs(x)", descricao: "Módulo de x", exemplo: "abs(x - 2)" },
  { nome: "Exponencial", sintaxe: "exp(x)", descricao: "e elevado a x", exemplo: "exp(x)" },
  { nome: "Logaritmo natural", sintaxe: "log(x)", descricao: "Log natural", exemplo: "log(x)" },
  { nome: "Seno", sintaxe: "sin(x)", descricao: "Seno (rad)", exemplo: "sin(x)" },
  { nome: "Cosseno", sintaxe: "cos(x)", descricao: "Cosseno (rad)", exemplo: "cos(x)" },
  { nome: "Tangente", sintaxe: "tan(x)", descricao: "Tangente", exemplo: "tan(x)" },
];

const FuncoesDeCalculo: React.FC = () => {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <div className="funcoes-card">
      {/* HEADER */}
      <div className="funcoes-header" onClick={() => setOpen(!open)}>
        <h2>📘 Lista de Funções Matemáticas</h2>
        <button className="btn-collapse"> Clieque para {open ? "fechar" : "abrir"}</button>
      </div>

      {/* COLLAPSE */}
      <div className={`funcoes-collapse ${open ? "open" : ""}`}>
        <div className="funcoes-lista">
          {funcoes.map((f) => (
            <div key={f.nome} className="funcao-item">
              <div className="funcao-header">
                <strong>{f.nome}</strong>
                <span className="sintaxe">{f.sintaxe}</span>
              </div>
              <p>{f.descricao}</p>
              <code>Exemplo: {f.exemplo}</code>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FuncoesDeCalculo;
  
