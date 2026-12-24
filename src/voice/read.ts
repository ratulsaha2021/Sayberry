import { File } from 'expo-file-system';

/** The recording as base64. The file is deleted, so voices are not left on the phone. */
export async function readClip(uri: string, silent: boolean) {
  const file = new File(uri);
  const data = await file.base64();
  try { file.delete(); } catch { /* the system clears its cache folder anyway */ }
  return { mime: 'audio/m4a', data, silent };
}
