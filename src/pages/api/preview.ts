import { createPreviewHandler } from "@uniformdev/canvas-next";

/**
 * Uniform Preview API Route - /api/preview
 *
 * Canvas loads pages through this route. It checks the secret, turns on
 * Next.js preview mode (draft content) and redirects to the page.
 *
 * The secret must match UNIFORM_PREVIEW_SECRET and the `secret` query
 * parameter of the preview URL configured in Uniform
 * (project Settings → Preview).
 */
export default createPreviewHandler({
  // Which page Canvas opens: the project map path, else the slug, else the id
  resolveFullPath: (options) => {
    let result: string | undefined;

    if (options.path) {
      result = options.path;
    } else if (options.slug) {
      result = options.slug;
    } else if (options.id) {
      result = options.id;
    }

    return result || "/";
  },

  secret: () => {
    const secret = process.env.UNIFORM_PREVIEW_SECRET;
    if (!secret) {
      throw new Error(
        "UNIFORM_PREVIEW_SECRET is not set. Copy .env.example to .env and fill it in."
      );
    }
    return secret;
  },

  // Canvas opens component patterns in the playground
  playgroundPath: "/uniform-playground/pattern-playground",
});
