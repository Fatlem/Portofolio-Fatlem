import { useId } from "react";
import { useContent } from "../lib/content";

// Koordinat mengikuti kontur foto asli 962 × 1280. Foto CMS lain memakai bingkai oval.
const outline = "M0 984 Q19 954 53 954 L78 951 Q102 933 143 944 L162 943 Q196 928 207 942 Q232 870 270 881 Q312 887 345 916 L343 850 L322 777 Q282 778 280 721 Q280 695 295 690 L288 659 Q268 590 312 531 L326 517 Q342 489 386 474 Q419 448 466 453 L495 442 L493 450 Q556 433 599 504 Q647 558 646 624 Q650 649 613 707 L611 739 Q632 793 601 805 L560 870 L559 895 L601 911 Q664 884 698 975 Q728 942 770 962 L785 978 Q816 965 841 985 Q862 992 887 1019 L962 1057 L962 1280 H0Z";

export function Portrait({ small = false }: { small?: boolean }) {
  const { profile } = useContent();
  const id = useId().replace(/:/g, "");
  const original = ["/images/profile.webp", "/images/faathir.jpg"].includes(profile.photo);
  if (!original) return profile.photo ? <img className="custom-photo" src={profile.photo} alt={profile.name} /> : null;
  return (
    <svg viewBox="-70 265 1100 1080" className="portrait-art" role="img" aria-label={profile.name}>
      <defs>
        <clipPath id={id}><path d={outline} /></clipPath>
        <clipPath id={id+"base"}><circle cx="481" cy="823" r="456" /></clipPath>
      </defs>
      <circle cx="481" cy="823" r="456" fill="#ff692e" />
      <g clipPath={`url(#${id}base)`}>
        <path d={outline} fill="white" stroke="white" strokeWidth="25" strokeLinejoin="round"/>
        <image href="/images/faathir.jpg" width="962" height="1280" clipPath={`url(#${id})`} />
      </g>
      <path d="M52 978 A456 456 0 0 0 871 1058" fill="none" stroke="white" strokeWidth="10" strokeLinecap="round"/>
      <g className="ink-lines" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path pathLength="1" d="M243 670 C-372 1077 239 1085 789 743 C1024 598 1025 494 841 529"/>
        <path pathLength="1" d="M299 478 l-69 -44 M343 437 l-36 -79 M396 410 l-5 -70" strokeWidth="12"/>
        <path pathLength="1" d="M833 889 Q833 982 752 994 Q832 995 841 1083 Q842 1002 924 986 Q842 980 833 889Z" fill={small ? "#141312" : "#ff692e"}/>
        <path pathLength="1" d="M132 607 Q131 658 87 666 Q130 668 135 715 Q138 673 181 663 Q138 658 132 607Z" fill="white"/>
      </g>
    </svg>
  );
}
