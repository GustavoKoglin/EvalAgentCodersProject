"use client";
import {useEffect,useState} from "react";
import {Demo} from "./demo";
import {useLanguage} from "@/components/language";
type Product={id:string;name:string};
export function Catalog(){
  const {locale,t}=useLanguage();
  const en=locale==="en";
  const [products,setProducts]=useState<Product[]>([]);
  const [selected,setSelected]=useState("");
  const [name,setName]=useState("");
  const [error,setError]=useState(false);
  const [busy,setBusy]=useState(false);
  useEffect(()=>{fetch("/api/v1/products").then(async r=>{if(!r.ok)throw Error();const list:Product[]=await r.json();setProducts(list);setSelected(list[0]?.id??"")}).catch(()=>setError(true))},[]);
  async function add(e:React.FormEvent){
    e.preventDefault();setBusy(true);setError(false);
    try{
      const r=await fetch("/api/v1/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name})});
      if(!r.ok)throw Error();
      const product:Product=await r.json();
      setProducts(items=>items.some(p=>p.id===product.id)?items:[...items,product]);
      setSelected(product.id);setName("");
    }catch{setError(true)}finally{setBusy(false)}
  }
  const current=products.find(p=>p.id===selected);
  return <><div className="catalog"><label>{en?"Choose a product":"Escolha um produto"}<select value={selected} onChange={e=>setSelected(e.target.value)}>{products.map(p=><option key={p.id} value={p.id}>{t(p.name)}</option>)}</select></label>
  <form onSubmit={add}><label>{en?"New product name":"Nome do novo produto"}<input required minLength={2} maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label><button disabled={busy}>{en?"Add product":"Adicionar produto"}</button></form>
  {error&&<p role="alert">{en?"Could not load or save the product. Try again.":"Falha ao consultar ou salvar o produto. Tente novamente."}</p>}</div>
  {current && <Demo key={current.id} product={current.id} name={current.name}/>}</>;
}
