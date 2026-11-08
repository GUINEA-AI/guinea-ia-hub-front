import { ComingSoon, comingSoonMetadata } from "@/components/layout/coming-soon";

// Provisoire : la liste des actualités arrive en S5.
export const generateMetadata = () => comingSoonMetadata("news");

export default function NewsPage() {
  return <ComingSoon section="news" />;
}
