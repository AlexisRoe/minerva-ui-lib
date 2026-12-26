/*
 * minerva-ui-lib/security (spec 8.2): show hostile input as data, never as markup, and keep
 * Minerva's own links and redirects on safe ground. Threat model TM1 and TM3.
 */
export { CodeEditorView, type CodeEditorViewProps } from './code-editor-view.tsx'
export {
  CompareCard,
  type CompareCardPart,
  type CompareCardParts,
  type CompareCardProps,
  CompareCards,
  type CompareCardsProps,
} from './compare-card.tsx'
export { HexView, type HexViewProps, type HexViewRange } from './hex-view.tsx'
export { safeRedirectPath } from './paths.ts'
export { SafeLink, type SafeLinkProps } from './safe-link.tsx'
export { UNTRUSTED_EMAIL_ADDRESS_MAX_LENGTH, UntrustedEmailAddress, type UntrustedEmailAddressProps } from './untrusted-email-address.tsx'
export { UNTRUSTED_TEXT_MAX_LENGTH, UntrustedText, type UntrustedTextProps } from './untrusted-text.tsx'
export { UNTRUSTED_URL_MAX_LENGTH, UntrustedUrl, type UntrustedUrlProps } from './untrusted-url.tsx'
