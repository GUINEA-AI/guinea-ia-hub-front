import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { EventJsonLd, eventJsonLd } from "./event-json-ld";

const URL_FICHE = "http://localhost:3000/fr/evenements/atelier";

describe("eventJsonLd", () => {
  it("décrit un événement en présentiel avec son lieu", () => {
    const event = makeEvent({ title: "Atelier", location: "Conakry, Kaloum", format: "onsite" });

    expect(eventJsonLd(event, URL_FICHE)).toMatchObject({
      "@type": "Event",
      name: "Atelier",
      startDate: event.startsAt,
      endDate: event.endsAt,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: "Conakry, Kaloum" },
      organizer: { "@type": "Organization", name: "Guinea AI" },
      url: URL_FICHE,
    });
  });

  it("omet ce que l'API laisse vide, et ajoute l'image quand elle existe", () => {
    const json = eventJsonLd(
      makeEvent({ summary: null, endsAt: null, coverImageUrl: "https://x.gn/a.webp" }),
      URL_FICHE,
    );

    expect(JSON.parse(JSON.stringify(json))).not.toHaveProperty("description");
    expect(JSON.parse(JSON.stringify(json))).not.toHaveProperty("endDate");
    expect(json.image).toBe("https://x.gn/a.webp");
  });

  it("sans lieu connu, n'indique un lieu que pour l'accès en ligne", () => {
    expect(
      eventJsonLd(makeEvent({ format: "onsite", location: null }), URL_FICHE).location,
    ).toBeUndefined();
    expect(
      eventJsonLd(makeEvent({ format: "hybrid", location: null }), URL_FICHE).location,
    ).toEqual({ "@type": "VirtualLocation", url: URL_FICHE });
  });

  it("décrit un lieu virtuel en ligne, et les deux en hybride", () => {
    const online = eventJsonLd(makeEvent({ format: "online" }), URL_FICHE);
    const hybrid = eventJsonLd(makeEvent({ format: "hybrid" }), URL_FICHE);

    expect(online.location).toEqual({ "@type": "VirtualLocation", url: URL_FICHE });
    expect(online.eventAttendanceMode).toBe("https://schema.org/OnlineEventAttendanceMode");
    expect(hybrid.location).toHaveLength(2);
    expect(hybrid.eventAttendanceMode).toBe("https://schema.org/MixedEventAttendanceMode");
  });
});

describe("EventJsonLd", () => {
  it("insère le JSON avec l'URL absolue de la fiche, sans pouvoir fermer la balise", () => {
    const event = makeEvent({ slug: "atelier", title: "</script><script>alert(1)</script>" });
    const { container } = render(<EventJsonLd event={event} />);

    const script = container.querySelector("script[type='application/ld+json']");
    expect(script?.innerHTML).not.toContain("</script>");
    expect(JSON.parse(script?.textContent ?? "")).toMatchObject({
      name: event.title,
      url: URL_FICHE,
    });
  });
});
