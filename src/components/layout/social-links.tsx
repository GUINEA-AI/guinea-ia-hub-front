import {
  faFacebookF,
  faHuggingFace,
  faLinkedinIn,
  faWhatsapp,
  faXTwitter,
  faYoutube,
  type IconDefinition,
} from "@fortawesome/free-brands-svg-icons";
import { useTranslations } from "next-intl";
import { getEnabledChannels, type ChannelId, type ChannelLinks } from "@/config/channels";
import { cn } from "@/lib/utils";

type Glyph = { width: number; height: number; path: string };

const fromFontAwesome = ({ icon: [width, height, , , path] }: IconDefinition): Glyph => ({
  width,
  height,
  path: String(path),
});

// Zindi n'est pas dans Font Awesome : « Zi » de son logo officiel (zindi.world), en une couleur.
const ZINDI: Glyph = {
  width: 79,
  height: 64,
  path: "M49.29 54.64V64H5.17a5.4 5.4 0 0 1-3.8-1.36A5 5 0 0 1 0 59a7 7 0 0 1 1.45-4.18l32.5-45.47H.09V0h42.93q2.37 0 3.73 1.45Q48.2 2.81 48.2 4.9a7 7 0 0 1-1.54 4.18l-32.5 45.56zM67.19 64V43.9q0-2.56 1.5-4.06a5.6 5.6 0 0 1 4.15-1.59 5.43 5.43 0 0 1 5.74 5.65V64zm5.65-30.23q-2.56 0-4.14-1.59a5.8 5.8 0 0 1-1.5-4.14V21.7q0-2.56 1.5-4.06a5.6 5.6 0 0 1 4.14-1.6 5.43 5.43 0 0 1 5.74 5.66v6.34q0 2.56-1.59 4.14a5.4 5.4 0 0 1-4.15 1.6m0-22.38a5.6 5.6 0 0 1-4.14-1.6 5.8 5.8 0 0 1-1.5-4.15q0-2.56 1.5-4.06A5.6 5.6 0 0 1 72.84.01a5.43 5.43 0 0 1 5.74 5.64q0 2.56-1.59 4.15a5.4 5.4 0 0 1-4.15 1.59",
};

// Logos officiels (Font Awesome Brands, CC BY 4.0), monochromes comme le reste du footer ;
// au survol, le rond se remplit de la couleur de l'application.
const BRANDS: Record<ChannelId, { glyph: Glyph; hover: string }> = {
  linkedin: {
    glyph: fromFontAwesome(faLinkedinIn),
    hover: "hover:border-[#0a66c2] hover:bg-[#0a66c2] hover:text-white",
  },
  // Jaune clair : l'icône passe en sombre pour rester lisible.
  huggingface: {
    glyph: fromFontAwesome(faHuggingFace),
    hover: "hover:border-[#ffd21e] hover:bg-[#ffd21e] hover:text-[#1f2937]",
  },
  zindi: { glyph: ZINDI, hover: "hover:border-[#1f0f4f] hover:bg-[#1f0f4f] hover:text-white" },
  facebook: {
    glyph: fromFontAwesome(faFacebookF),
    hover: "hover:border-[#0866ff] hover:bg-[#0866ff] hover:text-white",
  },
  whatsapp: {
    glyph: fromFontAwesome(faWhatsapp),
    hover: "hover:border-[#25d366] hover:bg-[#25d366] hover:text-white",
  },
  youtube: {
    glyph: fromFontAwesome(faYoutube),
    hover: "hover:border-[#ff0000] hover:bg-[#ff0000] hover:text-white",
  },
  x: {
    glyph: fromFontAwesome(faXTwitter),
    hover: "hover:border-black hover:bg-black hover:text-white",
  },
};

function BrandIcon({ glyph }: Readonly<{ glyph: Glyph }>) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${glyph.width} ${glyph.height}`}
      fill="currentColor"
      className="size-[18px]"
    >
      <path d={glyph.path} />
    </svg>
  );
}

/**
 * Canaux de la communauté : liens du back-office (`links`), complétés par `config/channels`.
 * Rien n'est affiché si aucun canal n'a de lien.
 */
export function SocialLinks({ links }: Readonly<{ links?: ChannelLinks }>) {
  const t = useTranslations();
  const enabled = getEnabledChannels(links);

  if (enabled.length === 0) return null;
  return (
    <div className="mt-6">
      <h2 className="mb-3 text-sm font-semibold">{t("Footer.follow")}</h2>
      <ul className="flex flex-wrap gap-2.5">
        {enabled.map(({ id, href }) => (
          <li key={id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "text-foreground flex size-10 items-center justify-center rounded-full border transition-colors",
                BRANDS[id].hover,
              )}
            >
              <BrandIcon glyph={BRANDS[id].glyph} />
              <span className="sr-only">
                {t(`Channels.${id}`)} {t("Common.newTab")}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
