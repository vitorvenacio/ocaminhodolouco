import ArcanaImage from "../../components/arcana-image";
import Link from "next/link";
import {majorArcana} from "../../data/major-arcana";
export default function Library(){return <><p className="eyebrow">BIBLIOTECA DOS ARCANOS</p><h1>Os 22 arcanos maiores</h1><p className="page-intro">Explore os símbolos, um passo de cada vez.</p><div className="library-grid">{majorArcana.map(a=><Link className="cdl-card library-card" href={"/arcanos/"+a.number} key={a.number}><ArcanaImage number={a.number} variant="chibi"/><span className="arcana-number">{a.numeral}</span><h2>{a.name}</h2><p>{a.description}</p><span className="read-more">Conhecer arcano →</span></Link>)}</div></>;}
