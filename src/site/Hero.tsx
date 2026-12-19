import { motion, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowDownRight, Download, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { external } from "../lib/format";
import { SocialIcon } from "../lib/icons";
import { Magnetic } from "./ui";
import { Portrait } from "./Portrait";

export function Hero() {
  const { profile, settings } = useContent();
  const [first, ...rest] = profile.name.trim().split(/\s+/);
  const still = useReducedMotion();
  const x = useSpring(0, { stiffness: 100, damping: 18 });
  const y = useSpring(0, { stiffness: 100, damping: 18 });
  return (
    <section id="home" className="intro wrap" onPointerMove={e=>{
      if (still || e.pointerType !== "mouse") return;
      x.set((e.clientX / innerWidth - .5) * 28);
      y.set((e.clientY / innerHeight - .5) * 24);
    }} onPointerLeave={()=>{ x.set(0); y.set(0); }}>
      <div className="intro-main">
        <div className="intro-copy">
          <p className="role-line">{profile.profession}</p>
          <h1 aria-label={profile.name}>
            {[first, rest.join(" ")].filter(Boolean).map((line,i)=>
              <span key={i}><b>{line}{!rest.length || i===1 ? <em>.</em> : null}</b></span>
            )}
          </h1>
          <p className="intro-text">{profile.intro}</p>
          <div className="intro-actions">
            <Magnetic><Link to="/#projects" className="btn-accent">Lihat proyek <ArrowDownRight size={20}/></Link></Magnetic>
            {profile.cv && <Magnetic><a href={profile.cv} download className="btn-quiet">Unduh CV <Download size={17}/></a></Magnetic>}
          </div>
        </div>
        <motion.div className="intro-art" style={still ? {} : {x,y}}><Portrait /></motion.div>
      </div>
      <div className="intro-foot">
        <div className="flex">{settings.socials.map(s=><a key={s.url} href={s.url} {...external(s.url)} aria-label={s.label}><SocialIcon name={s.icon}/></a>)}</div>
        <Link to="/#about" className="scroll-link"><ArrowDown size={16}/>Tentang saya</Link>
        {profile.location && <span><MapPin size={16}/>{profile.location}</span>}
      </div>
    </section>
  );
}
