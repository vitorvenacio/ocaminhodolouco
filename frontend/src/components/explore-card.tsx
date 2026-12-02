import Link from "next/link";
import Icon,{type IconName} from "./icon";
export default function ExploreCard({href,title,subtitle,tone,icon,future=false}:{href:string;title:string;subtitle:string;tone:string;icon:IconName;future?:boolean}){return <Link href={href} className={"explore-card tone-"+tone}><div className="card-top"><Icon name={icon}/>{future&&<span className="future-label">Em breve</span>}</div><h3>{title}</h3><p>{subtitle}</p><span className="card-arrow"><Icon name="arrow"/></span></Link>;}
