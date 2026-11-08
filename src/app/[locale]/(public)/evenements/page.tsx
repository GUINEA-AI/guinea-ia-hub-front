import { ComingSoon, comingSoonMetadata } from "@/components/layout/coming-soon";

// Provisoire : l'agenda arrive en S3.
export const generateMetadata = () => comingSoonMetadata("events");

export default function EventsPage() {
  return <ComingSoon section="events" />;
}
