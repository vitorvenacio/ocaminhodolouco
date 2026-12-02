"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import { flushSync } from "react-dom";
import { revealTheme } from "../lib/theme-transition";
import Link from "next/link";
import {usePathname} from "next/navigation";
import Icon,{type IconName} from "./icon";
import {majorArcana} from "../data/major-arcana";
export default function AppShell({children}:{children:ReactNode}){
 useEffect(()=>{const resize=()=>{if(innerWidth>=1024)drawer.current?.close();};window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize);},[]);
 const [closingDrawer,setClosingDrawer]=useState(false);
 const [closingSidebar,setClosingSidebar]=useState(false);
 const drawerTimer=useRef<ReturnType<typeof setTimeout> | null>(null);
 const sidebarTimer=useRef<ReturnType<typeof setTimeout> | null>(null);
 useEffect(()=>()=>{if(drawerTimer.current)clearTimeout(drawerTimer.current);if(sidebarTimer.current)clearTimeout(sidebarTimer.current);},[]);
 function closeDrawer(){
   if(!drawer.current?.open || drawerTimer.current)return;
   if(matchMedia("(prefers-reduced-motion: reduce)").matches){drawer.current.close();return;}
   setClosingDrawer(true);
   drawerTimer.current=setTimeout(()=>{drawer.current?.close();setClosingDrawer(false);drawerTimer.current=null;},240);
 }
 function toggleSidebar(){
   if(sidebarTimer.current)return;
   if(collapsed || matchMedia("(prefers-reduced-motion: reduce)").matches){setCollapsed(!collapsed);return;}
   setClosingSidebar(true);
   setCollapsed(true);
   sidebarTimer.current=setTimeout(()=>{setClosingSidebar(false);sidebarTimer.current=null;},240);
 }
 const path=usePathname();const [collapsed,setCollapsed]=useState(false);const [dark,setDark]=useState(false);const [query,setQuery]=useState("");
 const drawer=useRef<HTMLDialogElement>(null);const search=useRef<HTMLDialogElement>(null);const menuButton=useRef<HTMLButtonElement>(null);const searchButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const media=matchMedia("(prefers-color-scheme: dark)");const apply=()=>{let saved=null;try{saved=localStorage.getItem("cdl-theme");}catch{}const value=saved==="dark"||(saved!=="light"&&media.matches);setDark(value);document.documentElement.dataset.theme=value?"dark":"light";};apply();media.addEventListener("change",apply);window.addEventListener("storage",apply);return()=>{media.removeEventListener("change",apply);window.removeEventListener("storage",apply);};},[]);
 function toggle(event: React.MouseEvent<HTMLButtonElement>){const value=!dark;revealTheme(event.currentTarget,()=>{flushSync(()=>setDark(value));document.documentElement.dataset.theme=value?"dark":"light";try{localStorage.setItem("cdl-theme",value?"dark":"light");}catch{}});}
 function theme(compact=false){return <button className={compact?"icon-button":"theme-control"} onClick={toggle} aria-label={dark?"Ativar tema Pergaminho":"Ativar tema Obsidiana"}><Icon name={dark?"sun":"moon"}/>{!compact&&<span>{dark?"Obsidiana":"Pergaminho"}</span>}</button>;}
 function item(href:string,label:string,icon:IconName,future=false){const active=path===href||(href==="/arcanos"&&path.startsWith("/arcanos/"));return <Link className="nav-item" href={href} aria-current={active?"page":undefined} onClick={closeDrawer}><Icon name={icon}/><span>{label}</span>{future&&<small>Em breve</small>}</Link>;}
 function navigation(){return <><div className="sidebar-brand">✦ Um passo de cada vez.</div><nav aria-label="Navegação principal">{item("/","Início","home")}<details open><summary>Autoconhecimento<Icon name="chevron"/></summary>{item("/arcano-pessoal","Arcano pessoal","fingerprint")}{item("/arcano-anual","Arcano anual","calendar",true)}{item("/arcano-de-sombra","Arcano de sombra","moon",true)}</details><details open><summary>Biblioteca dos arcanos<Icon name="chevron"/></summary>{item("/arcanos","Os 22 arcanos maiores","cards")}{item("/jornada","A jornada do Louco","compass",true)}</details>{item("/grimorio","Meu grimório","book",true)}</nav><div className="sidebar-bottom"><div className="learning"><strong>Seu aprendizado</strong><p>22 arcanos para explorar.</p><small>O acompanhamento de progresso estará disponível em breve.</small><Link href="/arcanos" onClick={closeDrawer}>Explorar biblioteca →</Link></div>{theme()}</div></>;}
 const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();const results=majorArcana.filter(a=>normalize(a.name+" "+a.description).includes(normalize(query.trim())));
 return <div className={collapsed?"app-shell is-collapsed":"app-shell"}><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><header className="app-header"><button ref={menuButton} className="icon-button" aria-label="Alternar menu lateral" onClick={()=>{if(matchMedia("(max-width: 1023px)").matches)drawer.current?.showModal();else toggleSidebar();}}><Icon name="menu"/></button><Link href="/" className="header-brand"><strong>✦ Caminho do Louco</strong><span>Seu grimório digital.</span></Link><div className="header-actions"><button ref={searchButton} className="icon-button" aria-label="Pesquisar arcanos" onClick={()=>search.current?.showModal()}><Icon name="search"/></button>{theme(true)}</div></header><aside className={closingSidebar?"desktop-sidebar menu-closing":"desktop-sidebar"} hidden={collapsed && !closingSidebar} inert={collapsed}>{navigation()}</aside><dialog ref={drawer} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();closeDrawer();}}} onCancel={e=>{e.preventDefault();closeDrawer();}} className={closingDrawer?"mobile-drawer menu-closing":"mobile-drawer"} aria-label="Menu de navegação" onClose={()=>menuButton.current?.focus()}><button className="icon-button drawer-close" aria-label="Fechar menu" onClick={closeDrawer}><Icon name="close"/></button>{navigation()}</dialog><main id="conteudo" tabIndex={-1} className="main-content">{children}<footer className="page-footer">Caminho do Louco · Seu grimório digital</footer></main><dialog ref={search} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();search.current?.close();}}} className="search-dialog" aria-labelledby="search-title" onClose={()=>searchButton.current?.focus()}><div className="dialog-heading"><h2 id="search-title">Pesquisar arcanos</h2><button className="icon-button" aria-label="Fechar pesquisa" onClick={()=>search.current?.close()}><Icon name="close"/></button></div><label htmlFor="search">Nome ou significado</label><input autoFocus id="search" className="cdl-input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Experimente: liberdade"/><p role="status">{results.length} arcanos encontrados</p><ul className="search-results">{results.map(a=><li key={a.number}><Link href={"/arcanos/"+a.number} onClick={()=>search.current?.close()}><span>{a.numeral}</span>{a.name}<Icon name="arrow"/></Link></li>)}</ul></dialog></div>;
}
