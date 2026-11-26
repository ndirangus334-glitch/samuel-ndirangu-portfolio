/**
 * Saves a generated file. Inside a Claude artifact the page uses the host's
 * `downloads` capability; everywhere else it uses a normal browser download.
 */
interface DownloadsApi {
  save(request: { filename: string; data: Blob | ArrayBuffer | ArrayBufferView | string }): Promise<{ status: string }>;
}
interface ClaudeHost {
  use(name: string): Promise<unknown>;
}
declare global {
  interface Window {
    claude?: ClaudeHost;
  }
}

export type SaveOutcome = 'saved' | 'started' | 'declined' | 'unavailable';

let hostDownloads: Promise<DownloadsApi | null> | null = null;

export function inClaudeHost(): boolean {
  return typeof window !== 'undefined' && !!window.claude && typeof window.claude.use === 'function';
}

/** Call early (after first render) so the capability is resolved before the click. */
export function prepareDownloads(): Promise<DownloadsApi | null> {
  if (!hostDownloads) {
    hostDownloads = inClaudeHost()
      ? Promise.race([
          (window.claude as ClaudeHost).use('downloads') as Promise<DownloadsApi | null>,
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 10000)),
        ]).catch(() => null)
      : Promise.resolve(null);
  }
  return hostDownloads;
}

export async function saveFile(filename: string, bytes: Uint8Array, mime: string): Promise<SaveOutcome> {
  const blob = new Blob([bytes as BlobPart], { type: mime });
  if (inClaudeHost()) {
    const api = await prepareDownloads();
    if (!api) return 'unavailable';
    try {
      await api.save({ filename, data: blob });
      return 'saved';
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      return code === 'declined' ? 'declined' : 'unavailable';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'started';
}

/**
 * Fallback when a file can't be read by script (for example a page opened
 * straight from disk, where browsers block fetch): open it with a plain link.
 */
export function openFileLink(href: string, filename: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
