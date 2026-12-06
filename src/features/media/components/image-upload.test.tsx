import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { uploadImageAction } from "../actions";
import { ImageUpload } from "./image-upload";

vi.mock("../actions", () => ({ uploadImageAction: vi.fn() }));

const uploadMock = vi.mocked(uploadImageAction);
const photo = (type = "image/png", size = 2048) =>
  new File([new Uint8Array(size)], "photo.png", { type });

function renderUpload() {
  const onUploaded = vi.fn();
  const { container } = renderWithProviders(<ImageUpload onUploaded={onUploaded} />);
  const input = container.querySelector<HTMLInputElement>("input[type=file]");
  // `applyAccept: false` : on vérifie aussi ce que fait le composant d'un type refusé.
  const user = userEvent.setup({ applyAccept: false });
  return { onUploaded, input: input as HTMLInputElement, user };
}

describe("ImageUpload", () => {
  beforeEach(() => uploadMock.mockReset());

  it("ouvre le sélecteur de fichiers de l'appareil", async () => {
    const { input, user } = renderUpload();
    const click = vi.spyOn(input, "click");

    expect(input).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    expect(input).toHaveAttribute("tabindex", "-1");
    const button = screen.getByRole("button", { name: "Choisir une image" });
    expect(button).toHaveAccessibleDescription("JPEG, PNG ou WebP, 8 Mo au plus.");

    await user.click(button);
    expect(click).toHaveBeenCalled();
  });

  it("envoie l'image et rend son adresse", async () => {
    let finish!: (state: { ok: boolean; message: string; url: string }) => void;
    uploadMock.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { input, onUploaded, user } = renderUpload();

    await user.upload(input, photo());

    expect(await screen.findByRole("button", { name: "Envoi en cours…" })).toBeDisabled();
    const sent = uploadMock.mock.calls[0];
    expect(sent[0]).toBe("fr");
    expect((sent[1].get("file") as File).name).toBe("photo.png");

    finish({ ok: true, message: "Image envoyée.", url: "/media/photo.webp" });
    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith("/media/photo.webp"));
    expect(screen.getByRole("status")).toHaveTextContent("Image envoyée.");
    expect(input).toHaveValue("");
  });

  it("refuse un fichier inadapté sans l'envoyer", async () => {
    const { input, onUploaded, user } = renderUpload();

    await user.upload(input, photo("image/gif"));
    expect(screen.getByRole("status")).toHaveTextContent("Choisissez une image JPEG, PNG ou WebP.");

    await user.upload(input, photo("image/jpeg", 9 * 1024 * 1024));
    expect(screen.getByRole("status")).toHaveTextContent("L'image dépasse 8 Mo");
    expect(screen.getByRole("status").firstChild).toHaveClass("text-destructive");
    expect(uploadMock).not.toHaveBeenCalled();
    expect(onUploaded).not.toHaveBeenCalled();
  });

  it("affiche l'échec de l'envoi", async () => {
    uploadMock.mockResolvedValue({
      ok: false,
      message: "L'envoi d'images n'est pas encore disponible.",
    });
    const { input, onUploaded, user } = renderUpload();

    await user.upload(input, photo());

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "L'envoi d'images n'est pas encore disponible.",
      ),
    );
    expect(onUploaded).not.toHaveBeenCalled();
  });
});
