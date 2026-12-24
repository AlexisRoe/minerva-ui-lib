import type { ReactElement } from 'react'
import { withClassName } from '../lib/cn.ts'
import { Input, type InputProps } from './input.tsx'

/*
 * The browser's own file input with Minerva's look, as in shadcn's Input. The browser writes the
 * button and "no file chosen" in the person's language, opens the picker and accepts dropped files,
 * so nothing is rebuilt here. The button inside takes the secondary button's colours.
 */
const fileClasses = [
  'cursor-pointer p-1 text-label text-muted-foreground data-disabled:cursor-default',
  'file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary-on-card file:px-3 file:py-0.75',
  'file:font-body file:text-label file:font-light file:text-secondary-foreground pointer-coarse:file:min-h-9',
].join(' ')

export type FileInputProps = Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onValueChange'> & {
  /** Which files the picker offers, such as `.eml,.msg`. A hint only: check the file on the server. */
  accept?: string | undefined
}

/** Picks a file from the person's device. Read the files in `onChange`. */
export function FileInput({ className, ...props }: FileInputProps): ReactElement {
  return <Input {...props} data-slot="file-input" type="file" className={withClassName(fileClasses, className)} />
}
