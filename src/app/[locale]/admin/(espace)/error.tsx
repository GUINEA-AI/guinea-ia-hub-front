"use client";

import { RouteError, type RouteErrorProps } from "@/components/layout/route-error";

export default function AdminError(props: Readonly<RouteErrorProps>) {
  return <RouteError {...props} />;
}
