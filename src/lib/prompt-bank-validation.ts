/**
 * Pure client-safe validation and video embed URL parsing for the Collaborative Prompt Bank.
 * Separated from `prompt-bank.ts` so Client Components never pull `drizzle-orm` or DB schema
 * into the client / SSR page bundle.
 */

import type { MediaType } from "@/db/schema";

export const MAX_PROMPT_TITLE_CHARS = 150 as const;

export type PromptVoteValue = 1 | -1;

/**
 * Parses a YouTube or Vimeo URL and returns a safe, normalized iframe embed URL.
 * Returns `null` if the URL is not a valid YouTube or Vimeo video link.
 */
export function parseVideoEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  // YouTube formats: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
  if (host === "youtube.com" || host === "m.youtube.com") {
    const watchId = parsed.searchParams.get("v");
    if (watchId && /^[a-zA-Z0-9_-]{6,20}$/.test(watchId)) {
      return `https://www.youtube.com/embed/${watchId}`;
    }
    const pathMatch = /^\/(?:embed|shorts)\/([a-zA-Z0-9_-]{6,20})/.exec(
      parsed.pathname
    );
    if (pathMatch?.[1]) {
      return `https://www.youtube.com/embed/${pathMatch[1]}`;
    }
    return null;
  }

  if (host === "youtu.be") {
    const shortMatch = /^\/([a-zA-Z0-9_-]{6,20})/.exec(parsed.pathname);
    if (shortMatch?.[1]) {
      return `https://www.youtube.com/embed/${shortMatch[1]}`;
    }
    return null;
  }

  // Vimeo formats: vimeo.com/123456789, player.vimeo.com/video/123456789
  if (host === "vimeo.com") {
    const vimeoMatch = /^\/(\d{5,15})/.exec(parsed.pathname);
    if (vimeoMatch?.[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    return null;
  }

  if (host === "player.vimeo.com") {
    const playerMatch = /^\/video\/(\d{5,15})/.exec(parsed.pathname);
    if (playerMatch?.[1]) {
      return `https://player.vimeo.com/video/${playerMatch[1]}`;
    }
    return null;
  }

  return null;
}

export interface PromptProposalInput {
  title: string;
  body: string;
  mediaType?: MediaType | null;
  mediaUrl?: string | null;
}

export interface PromptValidationResult {
  valid: boolean;
  normalizedMediaUrl: string | null;
  error?: string;
}

/**
 * Validates a prompt proposal's title (1..150 chars), body, and optional image/video media.
 */
export function validatePromptBankInput(
  input: PromptProposalInput
): PromptValidationResult {
  const cleanTitle = input.title.trim();
  const cleanBody = input.body.trim();

  if (!cleanTitle) {
    return {
      valid: false,
      normalizedMediaUrl: null,
      error: "El título de la consigna es obligatorio.",
    };
  }

  if (cleanTitle.length > MAX_PROMPT_TITLE_CHARS) {
    return {
      valid: false,
      normalizedMediaUrl: null,
      error: `El título de la consigna no puede superar los ${MAX_PROMPT_TITLE_CHARS} caracteres.`,
    };
  }

  if (!cleanBody) {
    return {
      valid: false,
      normalizedMediaUrl: null,
      error: "El texto de la consigna es obligatorio.",
    };
  }

  if (input.mediaType === "VIDEO") {
    const embedUrl = parseVideoEmbedUrl(input.mediaUrl ?? "");
    if (!embedUrl) {
      return {
        valid: false,
        normalizedMediaUrl: null,
        error: "Ingresa un enlace válido de YouTube o Vimeo.",
      };
    }
    return { valid: true, normalizedMediaUrl: embedUrl };
  }

  if (input.mediaType === "IMAGE") {
    const cleanUrl = (input.mediaUrl ?? "").trim();
    if (!cleanUrl) {
      return {
        valid: false,
        normalizedMediaUrl: null,
        error: "Debes subir una imagen válida para la consigna.",
      };
    }
    return { valid: true, normalizedMediaUrl: cleanUrl };
  }

  return { valid: true, normalizedMediaUrl: null };
}
