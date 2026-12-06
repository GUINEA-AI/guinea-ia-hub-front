"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  Redo2Icon,
  Undo2Icon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useImperativeHandle, useState, type Ref } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Éditeur de la présentation : titres h2 et h3, gras, italique, listes et liens, rien d'autre.
// Il produit du HTML que le backend nettoie (nh3) ; la fiche publique l'affiche tel quel.

type RichTextEditorProps = {
  id: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  /** `false` en lecture seule : ni barre d'outils active, ni saisie. */
  editable?: boolean;
  invalid?: boolean;
  labelledBy: string;
  describedBy?: string;
  /** Reçoit `focus()`, pour que react-hook-form place le focus sur le champ en erreur. */
  ref?: Ref<{ focus: () => void }>;
};

type Tool = {
  key: "heading2" | "heading3" | "bold" | "italic" | "bulletList" | "orderedList";
  icon: LucideIcon;
  isActive: (editor: Editor) => boolean;
  run: (editor: Editor) => void;
};

const TOOLS: readonly Tool[] = [
  {
    key: "heading2",
    icon: Heading2Icon,
    isActive: (editor) => editor.isActive("heading", { level: 2 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    key: "heading3",
    icon: Heading3Icon,
    isActive: (editor) => editor.isActive("heading", { level: 3 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    key: "bold",
    icon: BoldIcon,
    isActive: (editor) => editor.isActive("bold"),
    run: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    key: "italic",
    icon: ItalicIcon,
    isActive: (editor) => editor.isActive("italic"),
    run: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    key: "bulletList",
    icon: ListIcon,
    isActive: (editor) => editor.isActive("bulletList"),
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    key: "orderedList",
    icon: ListOrderedIcon,
    isActive: (editor) => editor.isActive("orderedList"),
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
];

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    // Sinon un paragraphe vide suit chaque titre ou liste final, et part dans le HTML enregistré.
    trailingNode: false,
    // nh3 retire `target` et réécrit `rel` : on ne les produit pas, le HTML reste stable.
    link: {
      openOnClick: false,
      defaultProtocol: "https",
      protocols: ["http", "https", "mailto"],
      HTMLAttributes: { target: null, rel: null },
    },
  }),
];

const TOOL_BUTTON =
  "text-muted-foreground hover:text-foreground hover:bg-secondary aria-pressed:bg-accent aria-pressed:text-accent-foreground focus-visible:ring-ring/50 inline-flex size-9 items-center justify-center rounded-md outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-40";
const LINK_BUTTON =
  "text-primary h-9 shrink-0 rounded-md px-2 text-sm font-semibold underline-offset-4 hover:underline";

/** Le HTML du champ : vide quand l'éditeur ne contient qu'un paragraphe vide. */
const htmlOf = (editor: Editor) => (editor.isEmpty ? "" : editor.getHTML());

/** Champ « Adresse du lien », ouvert par le bouton Lien sous la barre d'outils. */
function LinkField({ editor, onClose }: Readonly<{ editor: Editor; onClose: () => void }>) {
  const t = useTranslations("Admin.richText");
  const inputId = useId();
  const [href, setHref] = useState<string>(editor.getAttributes("link").href ?? "");

  const apply = () => {
    const chain = editor.chain().focus().extendMarkRange("link");
    if (href.trim()) chain.setLink({ href: href.trim() }).run();
    else chain.unsetLink().run();
    onClose();
  };

  return (
    // Pas de <form> : l'éditeur est déjà dans le formulaire de l'événement.
    <div className="flex flex-wrap items-center gap-2 border-t px-2 py-2">
      <label htmlFor={inputId} className="text-sm font-medium">
        {t("linkUrl")}
      </label>
      <Input
        id={inputId}
        type="url"
        value={href}
        autoFocus
        placeholder="https://"
        onChange={(event) => setHref(event.target.value)}
        onKeyDown={(event) => {
          // Entrée applique le lien au lieu d'envoyer le formulaire ; Échap referme le champ.
          if (event.key === "Enter") {
            event.preventDefault();
            apply();
          } else if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            editor.commands.focus();
          }
        }}
        className="bg-card h-9 min-w-0 flex-1 basis-48"
      />
      <button type="button" onClick={apply} className={LINK_BUTTON}>
        {t("applyLink")}
      </button>
      {editor.isActive("link") && (
        <button
          type="button"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
          className={LINK_BUTTON}
        >
          {t("removeLink")}
        </button>
      )}
    </div>
  );
}

/**
 * Barre d'outils : un seul arrêt de tabulation, puis les flèches, Début et Fin d'un bouton à l'autre
 * (motif « toolbar » de l'APG). Chaque bouton bascule et l'annonce par `aria-pressed`.
 */
function Toolbar({ editor, editorId }: Readonly<{ editor: Editor; editorId: string }>) {
  const t = useTranslations("Admin.richText");
  const [linkOpen, setLinkOpen] = useState(false);
  const [focused, setFocused] = useState(0);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      active: TOOLS.map((tool) => tool.isActive(current)),
      link: current.isActive("link"),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const buttons = [
    ...TOOLS.map((tool, index) => ({
      key: tool.key,
      icon: tool.icon,
      pressed: state.active[index],
      disabled: false,
      onClick: () => tool.run(editor),
    })),
    {
      key: "link" as const,
      icon: LinkIcon,
      pressed: state.link,
      disabled: false,
      onClick: () => setLinkOpen(!linkOpen),
    },
    {
      key: "undo" as const,
      icon: Undo2Icon,
      pressed: undefined,
      disabled: !state.canUndo,
      onClick: () => editor.chain().focus().undo().run(),
    },
    {
      key: "redo" as const,
      icon: Redo2Icon,
      pressed: undefined,
      disabled: !state.canRedo,
      onClick: () => editor.chain().focus().redo().run(),
    },
  ];

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const targets: Record<string, number> = {
      ArrowRight: focused + 1,
      ArrowLeft: focused - 1,
      Home: 0,
      End: buttons.length - 1,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const next = (targets[event.key] + buttons.length) % buttons.length;
    setFocused(next);
    event.currentTarget.querySelectorAll("button")[next]?.focus();
  };

  return (
    <>
      <div
        role="toolbar"
        aria-label={t("toolbar")}
        aria-controls={editorId}
        onKeyDown={onKeyDown}
        className="flex flex-wrap gap-0.5 border-b p-1"
      >
        {buttons.map(({ key, icon: Icon, pressed, disabled, onClick }, index) => (
          <button
            key={key}
            type="button"
            title={t(key)}
            aria-label={t(key)}
            aria-pressed={pressed}
            aria-expanded={key === "link" ? linkOpen : undefined}
            // Un bouton désactivé reste atteignable aux flèches : on ne s'en sert pas comme arrêt.
            aria-disabled={disabled || undefined}
            tabIndex={index === focused ? 0 : -1}
            onFocus={() => setFocused(index)}
            onClick={disabled ? undefined : onClick}
            className={cn(TOOL_BUTTON, disabled && "opacity-40")}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        ))}
      </div>
      {linkOpen && <LinkField editor={editor} onClose={() => setLinkOpen(false)} />}
    </>
  );
}

export function RichTextEditor({
  id,
  value,
  onChange,
  onBlur,
  editable = true,
  invalid = false,
  labelledBy,
  describedBy,
  ref,
}: Readonly<RichTextEditorProps>) {
  // `useEditor` reprend les options, donc ces fonctions, à chaque rendu.
  const editor = useEditor({
    extensions,
    content: value,
    editable,
    // Rendu côté client seulement : évite un écart d'hydratation (Next).
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange(htmlOf(current)),
    onBlur: () => onBlur?.(),
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelledBy,
        ...(describedBy && { "aria-describedby": describedBy }),
        ...(invalid && { "aria-invalid": "true" }),
        ...(!editable && { "aria-readonly": "true" }),
        class:
          "min-h-48 px-3 py-2.5 text-base outline-none md:text-sm [&_a]:text-primary [&_a]:underline [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6",
      },
    },
  });

  useImperativeHandle(ref, () => ({ focus: () => editor?.commands.focus() }), [editor]);

  return (
    <div
      className={cn(
        "bg-card focus-within:border-ring focus-within:ring-ring/50 rounded-lg border focus-within:ring-3",
        invalid && "border-destructive ring-destructive/20 ring-3",
        !editable && "opacity-70",
      )}
    >
      {editor && editable && <Toolbar editor={editor} editorId={id} />}
      {/* Avant le montage de l'éditeur (rendu serveur), une zone vide de même hauteur. */}
      {editor ? <EditorContent editor={editor} /> : <div aria-hidden className="min-h-48" />}
    </div>
  );
}
