// Mencari Chrome, Edge, atau Chromium yang sudah terpasang. BROWSER_PATH didahulukan.
import fs from 'node:fs'; import path from 'node:path';
export function cariPeramban() {
  const env = process.env, calon = [env.BROWSER_PATH, ...[env['PROGRAMFILES'], env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((p) => [`${p}/Google/Chrome/Application/chrome.exe`, `${p}/Microsoft/Edge/Application/msedge.exe`]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', ...(env.PATH ?? '').split(path.delimiter).flatMap((p) => ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => path.join(p, n)))];
  return calon.find((p) => p && fs.existsSync(p));
}
