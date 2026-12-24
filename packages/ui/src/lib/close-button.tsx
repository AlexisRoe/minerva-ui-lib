import { X } from 'lucide-react'
import { type Context, createContext, type ReactElement, use } from 'react'
import { IconButton, type IconButtonProps } from '../components/icon-button.tsx'

/*
 * With `useTranslation` in Dialog itself, its bundle grew from 37 KB to 59 KB for one word.
 */
/** The name of the X in Dialog and Drawer. `MinervaProviders` fills it from the `ui` strings. */
export const CloseLabelContext: Context<string | null> = createContext<string | null>(null)

/** Every prop of `IconButton`, except its name and its icon. */
export type CloseButtonProps = Omit<IconButtonProps, 'aria-label' | 'aria-labelledby' | 'children'>

/** The X. Pass it to `render` of a Close part. */
export function CloseButton(props: CloseButtonProps): ReactElement {
  const label = use(CloseLabelContext)
  if (process.env.NODE_ENV !== 'production' && label === null) {
    console.error(
      'The close button of a Dialog or Drawer has no translated name. Put <MinervaProviders i18n={…}> around the app. See docs/components/dialog.md.',
    )
  }
  return (
    // Without the providers it shows the key, as every other missing translation does.
    <IconButton aria-label={label ?? 'overlay.close'} {...props}>
      <X aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth />
    </IconButton>
  )
}
