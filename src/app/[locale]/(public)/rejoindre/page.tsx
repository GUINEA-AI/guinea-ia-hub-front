import { ComingSoon, comingSoonMetadata } from "@/components/layout/coming-soon";

// Provisoire : le formulaire d'adhésion arrive en S6.
export const generateMetadata = () => comingSoonMetadata("join");

export default function JoinPage() {
  return <ComingSoon section="join" />;
}
