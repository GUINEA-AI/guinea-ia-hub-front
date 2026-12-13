import "server-only";
import { authorizedRequest } from "@/core/auth/dal";
import { mediaSchema, type Media } from "./schema";

/** Envoie une image au backend, qui la redimensionne et renvoie son adresse. */
export async function uploadImage(file: File): Promise<Media> {
  const body = new FormData();
  body.set("file", file);
  return authorizedRequest("POST", "/v1/admin/media", { schema: mediaSchema, body });
}
