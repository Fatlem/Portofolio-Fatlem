import { Link } from "react-router-dom";
import { useContent } from "../lib/content";
import { external } from "../lib/format";
import { FitText, useMedia } from "./ui";

export function Footer() {
  const { profile, settings } = useContent();
  const [first, ...rest] = profile.name.split(" ");
  const narrow = useMedia("(max-width: 767px)");
  return (
    <footer className="bg-beige pb-8 pt-6 text-ground">
      <div className="wrap">
        <div aria-hidden className="display select-none uppercase"><FitText lines={narrow && rest.length ? [first, rest.join(" ")] : [profile.name]} /></div>
        <div className="mt-8 flex flex-col justify-between gap-5 font-medium sm:flex-row sm:items-center">
          <p>{settings.footer_text}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {settings.socials.map((s) => <li key={s.url}><a href={s.url} {...external(s.url)} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{s.label}</a></li>)}
            <li><Link to="/#home" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Kembali ke atas</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
