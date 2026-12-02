import RotatingTitle from "../components/rotating-title";
import ArcanaImage from "../components/arcana-image";
import Mascot from "../components/mascot";
import Link from "next/link";
import Icon from "../components/icon";
import ExploreCard from "../components/explore-card";
export default function Home(){return <>
<section className="welcome" aria-labelledby="welcome-title"><p className="eyebrow">✦ A JORNADA COMEÇA AQUI.</p><div className="welcome-body"><div><RotatingTitle/><p>Explore os arcanos e descubra os símbolos que acompanham sua jornada.</p></div><Mascot/></div><Link className="cdl-button welcome-action" href="/arcano-pessoal">Descobrir meu arcano<Icon name="arrow"/></Link></section>
<section className="explore" aria-labelledby="explore-title"><h2 id="explore-title">Explore seu caminho</h2><div className="explore-grid"><ExploreCard href="/arcano-pessoal" title="Arcano pessoal" subtitle="Sua essência." tone="gold" icon="fingerprint"/><ExploreCard href="/arcano-anual" title="Arcano anual" subtitle="Seu ciclo atual." tone="amethyst" icon="calendar" future/><ExploreCard href="/arcanos" title="Os 22 arcanos" subtitle="Símbolos e mistérios." tone="terracotta" icon="cards"/><ExploreCard href="/jornada" title="A jornada" subtitle="Do Louco ao Mundo." tone="sage" icon="compass" future/></div></section>
<Link className="featured cdl-card" href="/arcanos/0"><p className="eyebrow">ARCANO EM DESTAQUE</p><div className="featured-body"><ArcanaImage number={0} variant="chibi" size="small"/><span className="arcana-number">0</span><div><h2>O Louco</h2><p>Liberdade · Início · Potencial</p></div><Icon name="arrow"/></div></Link>
</>;}
