"use client";

import { useState, type FormEvent } from "react";
import { calculatePersonalArcana } from "../lib/personal-arcana";
import ArcanaImage from "../components/arcana-image";

export default function ArcanaCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [result, setResult] = useState<ReturnType<typeof calculatePersonalArcana> | null>(null);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    setError("");
    try { setResult(calculatePersonalArcana(birthDate)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Verifique a data informada."); }
  }

  return (
    <section aria-labelledby="calculator-title" className="cdl-card calculator">
      <h2 id="calculator-title">Descubra seu arcano pessoal</h2>
      <p className="calculator-intro">Informe sua data de nascimento para começar essa reflexão.</p>
      <form onSubmit={submit}>
        <label htmlFor="birth-date">Data de nascimento</label>
        <input id="birth-date" type="date" required value={birthDate} aria-invalid={!!error} aria-describedby={error ? "date-error" : undefined}
          onChange={(event) => { setBirthDate(event.target.value); setResult(null); setError(""); }}
          className="cdl-input" />
        {error && <p id="date-error" role="alert" className="calculator-error">{error}</p>}
        <button type="submit" className="cdl-button">Calcular meu arcano</button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {result && <div className="calculator-result">
          <p className="cdl-badge">Seu arcano pessoal</p>
          <ArcanaImage number={result.number} variant="chibi" size="result" />
          <h3>{result.number} · {result.name}</h3>
          <p className="calculation-label">Como chegamos ao resultado:</p>
          {result.steps.map((step, index) => <p key={index} className="calculation-step">{step}</p>)}
        </div>}
      </div>
      <p className="calculator-help">Somamos todos os dígitos da data e repetimos a soma enquanto o resultado for maior que 22. Neste método, 22 representa O Louco (0 no catálogo); 8 representa A Força e 11, A Justiça.</p>
      <p className="calculator-help">Sua data é calculada apenas neste navegador e não é armazenada nem enviada ao servidor.</p>
    </section>
  );
}
