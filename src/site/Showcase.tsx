import { useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Laptop2, X } from "lucide-react";
import { Component, lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { Cover } from "./Cover";
import { useMedia } from "./ui";

const Laptop = lazy(() => import("./Laptop"));

class Guard extends Component<{children: ReactNode; fallback: ReactNode}, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function Showcase() {
  const { projects } = useContent();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const progress = useMotionValue(1);
  const narrow = useMedia("(max-width: 800px)");
  const still = useReducedMotion();
  const current = projects[index] ?? projects[0];
  if (!current) return null;
  const step = (n:number) => setIndex(i=>(i+n+projects.length)%projects.length);
  const flat = <div className="mx-auto aspect-video w-[88%] max-w-[min(880px,90svh)] overflow-hidden rounded-xl"><Cover project={current}/></div>;
  return <>
    <button className="btn-quiet" onClick={()=>{setOpen(true); dialog.current?.showModal();}}><Laptop2 size={20}/> Galeri 3D</button>
    <dialog ref={dialog} className="showcase" aria-label="Galeri proyek" onClose={()=>setOpen(false)}
      onKeyDown={e=>{if(e.key==="ArrowLeft") step(-1); if(e.key==="ArrowRight") step(1);}}>
      <button className="btn-quiet absolute right-5 top-5 z-10 px-3" aria-label="Tutup galeri" onClick={()=>dialog.current?.close()}><X/></button>
      {open && <div className="relative grid h-[70svh] place-items-center">
        {still ? flat : <Guard fallback={flat}><Suspense fallback={<Loading value={0}/>}>
          <Laptop progress={progress} intro={0.8} slide={projects.indexOf(current)+1} slides={projects} slot={{center:.5,height:.6}} front={.1} narrow={narrow} still={false}/>
        </Suspense></Guard>}
      </div>}
      <div className="flex items-center justify-center gap-4 px-3 md:gap-12">
        <button className="btn-quiet px-3" aria-label="Sebelumnya" onClick={()=>step(-1)}><ArrowLeft/></button>
        <div className="text-center" aria-live="polite">
          <p className="text-muted">{index+1} / {projects.length}</p>
          <Link className="h3 text-xl hover:text-accent md:text-4xl" to={`/projects/${current.slug}`} onClick={()=>dialog.current?.close()}>{current.title} ↗</Link>
        </div>
        <button className="btn-quiet px-3" aria-label="Berikutnya" onClick={()=>step(1)}><ArrowRight/></button>
      </div>
    </dialog>
  </>;
}

export function Loading({value}:{value:number}) {
  return <div role="status" className="absolute inset-x-0 top-1/2 text-center">Memuat laptop 3D, {Math.round(value)}%</div>;
}
