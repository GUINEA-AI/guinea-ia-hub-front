import {
  faFacebookF,
  faLinkedinIn,
  faWhatsapp,
  faYoutube,
  type IconDefinition,
} from "@fortawesome/free-brands-svg-icons";
import { useTranslations } from "next-intl";
import { getEnabledChannels, type ChannelId } from "@/config/channels";
import { cn } from "@/lib/utils";

// Logos officiels (Font Awesome Brands, CC BY 4.0), monochromes comme le reste du footer ;
// au survol, le rond se remplit de la couleur de l'application.
const BRANDS: Record<ChannelId, { icon: IconDefinition; hover: string }> = {
  whatsapp: { icon: faWhatsapp, hover: "hover:border-[#25d366] hover:bg-[#25d366]" },
  linkedin: { icon: faLinkedinIn, hover: "hover:border-[#0a66c2] hover:bg-[#0a66c2]" },
  facebook: { icon: faFacebookF, hover: "hover:border-[#0866ff] hover:bg-[#0866ff]" },
  youtube: { icon: faYoutube, hover: "hover:border-[#ff0000] hover:bg-[#ff0000]" },
};

function BrandIcon({ icon }: Readonly<{ icon: IconDefinition }>) {
  const [width, height, , , path] = icon.icon;
  return (
    <svg aria-hidden viewBox={`0 0 ${width} ${height}`} fill="currentColor" className="size-[18px]">
      <path d={String(path)} />
    </svg>
  );
}

/** Canaux activés dans `config/channels`. Rien n'est affiché si aucun ne l'est. */
export function SocialLinks() {
  const t = useTranslations();
  const enabled = getEnabledChannels();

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
                "text-foreground flex size-10 items-center justify-center rounded-full border transition-colors hover:text-white",
                BRANDS[id].hover,
              )}
            >
              <BrandIcon icon={BRANDS[id].icon} />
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
