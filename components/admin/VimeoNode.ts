import { Node } from "@tiptap/core";

// Minimal Vimeo embed node — the official Tiptap video extension is YouTube-only,
// so this renders a player.vimeo.com iframe (which our sanitizer already allows).
export const Vimeo = Node.create({
  name: "vimeo",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return { src: { default: null } };
  },

  // Pasted HTML is untrusted: an iframe only becomes a Vimeo block when its address is Vimeo's
  // player. A crafted one (src="javascript:…//player.vimeo.com" also matches the tag rule) would
  // otherwise run its script in the editor, signed in as the admin.
  parseHTML() {
    return [
      {
        tag: "iframe[src*='player.vimeo.com']",
        getAttrs: (el) => (safeVimeoSrc(el.getAttribute("src")) ? null : false),
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "iframe",
      {
        ...HTMLAttributes,
        // Checked again here, since content can also arrive without the paste rules (a pasted
        // ProseMirror slice, a saved post): anything else renders as an empty frame.
        src: safeVimeoSrc(HTMLAttributes.src),
        frameborder: "0",
        allow: "autoplay; fullscreen; picture-in-picture",
        allowfullscreen: "true",
      },
    ];
  },
});

/** Pull the numeric id out of a Vimeo URL (handles /video/ID and bare /ID). */
export function vimeoEmbedSrc(url: string): string | null {
  const id = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1];
  return id ? `https://player.vimeo.com/video/${id}` : null;
}

/** The only address a Vimeo block may load: Vimeo's player for one video, over https. */
export function safeVimeoSrc(src: unknown): string | null {
  if (typeof src !== "string") return null;
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.hostname !== "player.vimeo.com" || !/^\/video\/\d+\/?$/.test(url.pathname)) return null;
  return `https://player.vimeo.com${url.pathname}${url.search}`;
}
