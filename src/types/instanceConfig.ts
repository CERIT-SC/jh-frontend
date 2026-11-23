/**
 * @fileoverview Page-wide instance configuration (`template_vars["instance"]`)
 * injected by the JupyterHub backend into `#instance-config` on every page.
 *
 * Omitted widgets are off; a missing `brand` falls back to `"origin"`; a
 * missing whole block means the legacy behavior (everything on).
 */

import type { DeepPartial } from "./spawnOptions";

/** Schema version of the `instance` wire format. */
export const INSTANCE_CONFIG_VERSION = 1;

export interface ServerPolicy {
  default_server: boolean;
  /** 0 disables named creation; null means unlimited. */
  named_servers: number | null;
}

/** Page-wide configuration for one instance. */
export interface InstanceConfig {
  version: number;
  /** Brand registry key; also the `<html data-theme>` value. */
  brand: string;
  servers?: ServerPolicy;
  pages: {
    home: {
      /** Reserved legacy wire key; home does not render/fetch GPU availability. */
      gpu_indicators: boolean;
      /** Resource-usage badge on the home page. */
      resource_usage: boolean;
    };
    /**
     * Optional per-instance login-page content. Absent → the brand's own
     * login slot; present (even `{}`) → the shared generic login card.
     */
    login?: LoginContent;
    /**
     * Optional image replacing the sign-in button's visible content.
     * Same rules as the logos; the button keeps its configured destination
     * and `button_text` remains its accessible label fallback.
     */
    button_image?: ConfigLogo;
    /**
     * Optional per-instance header branding. Absent → the brand's own
     * header assets (bundled logos and copy).
     */
    header?: HeaderContent;
    /**
     * Optional per-instance footer branding. Absent → the brand's own
     * footer assets (bundled logos and copy).
     */
    footer?: FooterContent;
  };
}

/** Same-origin-or-https image URL pair (page CSP is `img-src 'self' data: blob: https:`). */
export interface ConfigLogo {
  src: string;
  dark_src?: string;
  alt: string;
}

/** Configured header branding (all fields validated). */
export interface HeaderContent {
  /** Same-origin image URLs only (page CSP is `img-src 'self' data: blob:`). */
  logo?: ConfigLogo;
}

/** Configured footer branding (all fields validated). */
export interface FooterContent {
  /** Same-origin image URLs only (page CSP is `img-src 'self' data: blob:`). */
  logo?: ConfigLogo;
}

/** Configured content of the shared login card (all fields validated). */
export interface LoginContent {
  heading: string;
  /** Empty string hides the subtitle. */
  subtitle: string;
  /** Same-origin-or-https image URL pair (page CSP is `img-src 'self' data: blob: https:`). */
  logo?: ConfigLogo;
  /**
   * Image replacing the sign-in button's visible content. `button_text`
   * stays the button's accessible label; the destination never changes.
   */
  button_image?: ConfigLogo;
  /** Plain text paragraphs, rendered escaped — no HTML. */
  paragraphs: string[];
  /** HTTP(S) links (any origin); relative hrefs are resolved against the page. */
  links: { label: string; href: string }[];
  button_text: string;
}

/** What a backend sends inside the `instance` key. */
export type InstanceConfigWire = DeepPartial<InstanceConfig>;

/** Pre-`instance` behavior (today's hub): brand origin, every widget on. */
export const LEGACY_INSTANCE_CONFIG: InstanceConfig = {
  version: INSTANCE_CONFIG_VERSION,
  brand: "origin",
  pages: {
    home: { gpu_indicators: true, resource_usage: true },
  },
};
