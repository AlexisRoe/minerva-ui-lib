import { type ReactElement, use } from 'react'
import { withClassName } from '../lib/cn.ts'
import { DropZoneOffContext } from '../lib/drop-zone.ts'
import { Input, type InputProps } from './input.tsx'

/*
 * The browser's own file input with Minerva's look, as in shadcn's Input. The browser writes the
 * button and "no file chosen" in the person's language, opens the picker and accepts dropped files,
 * so nothing is rebuilt here. The button inside takes the secondary button's colours.
 */
const fileClasses = [
  'cursor-pointer p-1 text-label text-muted-foreground data-disabled:cursor-default',
  'file:me-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary-on-card file:px-3 file:py-0.75',
  'file:font-body file:text-caption file:leading-5 file:font-bold file:tracking-wide file:uppercase file:text-secondary-foreground pointer-coarse:file:min-h-9',
].join(' ')

/** Every prop of `<input type="file">`, except `value`: browsers do not let a page set one. */
export type FileInputProps = Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onValueChange'> & {
  /** Which files the picker offers, such as `.eml,.msg`. A hint only: check the file on the server. */
  accept?: string | undefined
  /**
   * Lets people pick several files.
   * @default false
   */
  multiple?: boolean | undefined
  /** Opens the camera on a phone: `user` for the front one, `environment` for the back one. */
  capture?: boolean | 'user' | 'environment' | undefined
  /** Names the file when the form is sent. Inside a `Field`, set it there. */
  name?: string | undefined
  /**
   * The form cannot be sent without a file.
   * @default false
   */
  required?: boolean | undefined
  /**
   * Switches the input off. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * Picks a file from the person's device, such as a saved email. Read the files in `onChange`, from
 * `event.target.files`.
 * @renders `<input type="file">`
 */
export function FileInput({ className, ...props }: FileInputProps): ReactElement {
  // Inside a DropZone that is busy or switched off, nobody can choose another file.
  const off = use(DropZoneOffContext)
  return <Input {...props} {...(off && { disabled: true })} data-slot="file-input" type="file" className={withClassName(fileClasses, className)} />
}
