import { Award, BriefcaseBusiness, GraduationCap, Users } from "lucide-react";

const marks = {
  "p2mw": "P2MW",
  "diskominfo": "Diskominfo Kota Semarang",
  "coding-camp": "Coding Camp powered by DBS Foundation",
  "bnsp": "BNSP",
  "kemenko-pangan": "Kementerian Koordinator Bidang Pangan",
};

function identify(text: string): keyof typeof marks | undefined {
  if (/\bBNSP\b/i.test(text)) return "bnsp";
  if (/kemen(?:terian|trian)?\s*ko(?:ordinator)?\s+(?:bidang\s+)?pangan/i.test(text)) return "kemenko-pangan";
  if (/\bp2mw\b|pembinaan mahasiswa wirausaha/i.test(text)) return "p2mw";
  if (/kominfo|komunikasi dan informatika/i.test(text) && /semarang/i.test(text)) return "diskominfo";
  if (/coding camp|DBS Foundation/i.test(text)) return "coding-camp";
}

type Kind = "work" | "education" | "organization" | "certificate";

export function PartnerMark({ text, kind }: { text: string; kind: Kind }) {
  const name = identify(text);
  if (!name) {
    const Icon = { work: BriefcaseBusiness, education: GraduationCap, organization: Users, certificate: Award }[kind];
    return <span className="record-symbol" aria-hidden><Icon size={27} strokeWidth={1.5}/></span>;
  }
  return (
    <span className="partner-mark" data-brand={name}>
      <img src={`/images/partners/${name}.png`} alt={marks[name]} loading="lazy" decoding="async" />
    </span>
  );
}
