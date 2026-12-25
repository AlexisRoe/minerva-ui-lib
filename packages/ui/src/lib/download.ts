/**
 * Saves something as a file on the device. Nothing is sent anywhere.
 * @param content - text, bytes or a `Blob`
 * @param fileName - the name the browser suggests. Choose it yourself, and never take it from an email
 * @param type - what kind of file it is, such as `application/json`. A `Blob` keeps its own
 */
export function downloadFile(content: BlobPart, fileName: string, type = 'text/plain'): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
