"use client";
import { useLanguage } from "@/components/language";
import { useCallback, useEffect, useRef, useState } from "react";

type Snapshot = {
  stats: {total:number;average:number|null;positive:number;negative:number};
  topics: {topic:string;mentions:number}[];
  digest: {text:string;count:number}|null;
};
export function Demo({product,name}:{product:string;name:string}) {
  const { t, locale } = useLanguage();
  const [view,setView] = useState<Snapshot|null>(null);
  const [report,setReport] = useState<{day:string;registrations:number}|null>(null);
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const id = useRef<string|null>(null);
  const load = useCallback(async () => {
    const r = await fetch("/api/v1/automations/digest?product="+encodeURIComponent(product), {cache:"no-store"});
    if (!r.ok) throw new Error("Falha ao consultar o resumo.");
    setView(await r.json());
  }, [product]);
  useEffect(() => {load().catch(e => setNotice(e.message));}, [load]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    id.current ??= crypto.randomUUID();
    try {
      const r = await fetch("/api/v1/feedback", {method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({id:id.current,product,rating:Number(values.get("rating")),comment:values.get("comment")})});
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
      setReport(data);
    } catch {setNotice("Falha ao gerar o relatório. Tente novamente.");}
  }
  return <div className="demo-grid"><section><h2>{t(name)}</h2>
    <form onSubmit={submit} onChange={()=>{id.current=null;}}>
      <label htmlFor="rating">{t("Sua nota")}</label><select name="rating" id="rating" defaultValue="" required><option value="" disabled>{t("Escolha uma nota")}</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n} {locale==="en"?"of 5":"de 5"}</option>)}</select>
      <label htmlFor="comment">{t("Sua experiência")}</label><textarea id="comment" name="comment" minLength={3} maxLength={500} required placeholder={locale==="en"?"What worked well? What could be better?":"O que funcionou bem? O que poderia melhorar?"} />
      <button disabled={busy}>{t(busy?"Enviando…":"Enviar avaliação")}</button><p role="status">{t(notice)}</p>
    </form></section><section aria-live="polite"><h2>{t("Resumo do produto")}</h2>
      {view ? <><p>{view.stats.total} {locale==="en"?"reviews · Average":"avaliações · Média"} {view.stats.average?.toLocaleString(locale) ?? "—"} {locale==="en"?"of 5":"de 5"}</p>
      <p>{view.topics.length ? t("Temas mencionados: ") + view.topics.map(item=>t(item.topic)+" ("+item.mentions+")").join(", ")+"." : t("Os temas aparecem conforme chegam as avaliações.")}</p>
      {view.digest && <><h3>{t("Síntese do agente")}</h3><p lang="pt-BR">{view.digest.text}</p><small>{locale==="en"?"Portuguese summary based on":"Gerada com"} {view.digest.count} {locale==="en"?"reviews.":"avaliações."}</small></>}</> : <p>{t("Consultando avaliações…")}</p>}
      <h2>{t("Cadastros do dia")}</h2><p>{t("Consulte o total de hoje. O agendamento fecha o dia anterior em UTC.")}</p><button onClick={updateReport}>{t("Gerar relatório")}</button><p role="status">{report && report.day + " (UTC) · " + (locale === "en" ? "Registrations: " : "Cadastros: ") + report.registrations}</p>
    </section></div>;
}
