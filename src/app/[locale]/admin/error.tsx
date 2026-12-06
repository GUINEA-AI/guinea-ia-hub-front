"use client";

import { RouteError, type RouteErrorProps } from "@/components/layout/route-error";

// Erreurs de l'habillage lui-même (API injoignable pendant la lecture de la session) :
// le error.tsx de (espace) ne couvre que les pages, rendues à l'intérieur de l'habillage.
export default function AdminRootError(props: Readonly<RouteErrorProps>) {
  return (
    <div className="mx-auto w-full max-w-[640px] px-5 py-16">
      <RouteError {...props} />
    </div>
  );
}
