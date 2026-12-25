import { downloadFile } from '../lib/download.ts'

/**
 * Saves something the page already has as a file on the device, such as a list as CSV. Nothing is sent anywhere.
 * @returns the function that saves: the content (text, bytes or a `Blob`), the name of the file, and its type, `text/plain` if you leave it out. A `Blob` keeps its own. It is the same function on every render.
 */
export function useDownload(): (content: BlobPart, fileName: string, type?: string) => void {
  return downloadFile
}
