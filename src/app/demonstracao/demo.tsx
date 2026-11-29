"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Snapshot = {
  stats: {total:number;average:number|null;positive:number;negative:number};
  topics: {topic:string;mentions:number}[];
  digest: {text:string;count:number}|null;
};
export function Demo() {
  const [view,setView] = useState<Snapshot|null>(null);
  const [report,setReport] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const id = useRef<string|null>(null);
  const load = useCallback(async () => {
    const r = await fetch("/api/v1/automations/digest", {cache:"no-store"});
    if (!r.ok) throw new Error("Falha ao consultar o resumo.");
    setView(await r.json());
  }, []);
  useEffect(() => {load().catch(e => setNotice(e.message));}, [load]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    id.current ??= crypto.randomUUID();
    try {
      const r = await fetch("/api/v1/feedback", {method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({id:id.current,product:"fones-sem-fio",rating:Number(values.get("rating")),comment:values.get("comment")})});
      if (!r.ok) throw new Error("Confira sua avaliação e tente novamente.");
      id.current=null;
      form.reset();
      await load();
      setNotice("Avaliação registrada.");
    } catch (e) {setNotice(e instanceof Error ? e.message : "Falha de conexão.");} finally {setBusy(false);}
  }
  async function updateReport() {
    try {
      const r = await fetch("/api/v1/automations/daily",{method:"POST"});
      if (!r.ok) throw new Error();
      const data=await r.json();
      setReport(data.day + " (UTC) · Cadastros: " + data.registrations);
    } catch {setReport("Falha ao gerar o relatório. Tente novamente.");}
  }
  return <div className="demo-grid"><section><h2>Fones de ouvido sem fio</h2>
    <form onSubmit={submit} onChange={()=>{id.current=null;}}>
      <label htmlFor="rating">Sua nota</label><select name="rating" id="rating" defaultValue="" required><option value="" disabled>Escolha uma nota</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n} de 5</option>)}</select>
      <label htmlFor="comment">Sua experiência</label><textarea id="comment" name="comment" minLength={3} maxLength={500} required placeholder="Como foram o som, o conforto ou a bateria?" />
      <button disabled={busy}>{busy?"Enviando…":"Enviar avaliação"}</button><p role="status">{notice}</p>
    </form></section><section aria-live="polite"><h2>Resumo do produto</h2>
      {view ? <><p>{view.stats.total} avaliações · Média {view.stats.average?.toLocaleString("pt-BR") ?? "—"} de 5</p>
      <p>{view.topics.length ? "Temas mencionados: " + view.topics.map(t=>t.topic+" ("+t.mentions+")").join(", ")+"." : "Os temas aparecem conforme chegam as avaliações."}</p>
      {view.digest && <><h3>Síntese do agente</h3><p>{view.digest.text}</p><small>Gerada com {view.digest.count} avaliações.</small></>}</> : <p>Consultando avaliações…</p>}
      <h2>Cadastros do dia</h2><p>Consulte o total de hoje. O agendamento fecha o dia anterior em UTC.</p><button onClick={updateReport}>Gerar relatório</button><p role="status">{report}</p>
    </section></div>;
}
