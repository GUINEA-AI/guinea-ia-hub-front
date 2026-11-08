import { ComingSoon, comingSoonMetadata } from "@/components/layout/coming-soon";

// Provisoire : le formulaire de contact arrive en S6.
export const generateMetadata = () => comingSoonMetadata("contact");

export default function ContactPage() {
  return <ComingSoon section="contact" />;
}
