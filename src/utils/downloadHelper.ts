/**
 * Reliably triggers a file download in desktop and mobile browsers (Android Chrome,
 * iOS Safari, Firefox). Attaches the anchor to the DOM and delays revoking the
 * object URL so mobile browsers never cancel the download before it starts.
 */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();

  window.setTimeout(() => {
    try {
      document.body.removeChild(link);
    } catch {
      // Ignore if already removed
    }
    URL.revokeObjectURL(url);
  }, 15000);
}

/**
 * Checks whether the current browser supports sharing a file via Web Share API
 * (useful on Android Chrome when an iframe or WebView restricts blob downloads).
 */
export function canShareFile(filename: string, mimeType: string): boolean {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
    return false;
  }
  try {
    const probe = new File([''], filename, { type: mimeType });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export async function shareBlobFile(
  blob: Blob,
  filename: string,
  title: string
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  try {
    const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
    if (navigator.canShare && !navigator.canShare({ files: [file] })) return false;
    await navigator.share({ title, files: [file] });
    return true;
  } catch {
    return false;
  }
}
