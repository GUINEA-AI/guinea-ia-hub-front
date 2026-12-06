"use client";

import { Container } from "@/components/common/container";
import { RouteError, type RouteErrorProps } from "@/components/layout/route-error";

export default function PublicError(props: Readonly<RouteErrorProps>) {
  return (
    <Container className="py-16">
      <RouteError {...props} />
    </Container>
  );
}
