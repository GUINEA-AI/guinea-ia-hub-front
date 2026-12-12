import { describe, expect, it } from "vitest";
import { makeUser } from "@/test/auth";
import { can } from "./user";

describe("can", () => {
  it("suit les permissions renvoyées par /auth/me", () => {
    const manager = makeUser({ permissions: ["dashboard:read", "events:read"] });

    expect(can(manager, "events:read")).toBe(true);
    expect(can(manager, "events:write")).toBe(false);
  });
});
