import { notFound } from "next/navigation";

// Cette page ne rend jamais rien : elle déclenche la 404 de toute URL inconnue. Next ne peut pas
// valider qu'elle s'affiche instantanément, on la sort donc de la validation « instant ».
export const instant = false;

export default function CatchAllPage() {
  notFound();
}
