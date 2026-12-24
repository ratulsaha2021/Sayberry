/** The loudest moment of a recording, from 0 to 1. */
async function peak(blob: Blob) {
  const sound = await new OfflineAudioContext(1, 1, 16_000).decodeAudioData(await blob.arrayBuffer());
  return sound.getChannelData(0).reduce((max, x) => Math.max(max, Math.abs(x)), 0);
}

/** `quiet` is what the live loudness meter says. A browser can leave that meter asleep, so the recording itself decides. */
export async function readClip(uri: string, quiet: boolean) {
  const blob = await (await fetch(uri)).blob();
  URL.revokeObjectURL(uri);
  const url = await new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
  });
  const type = blob.type.split(';')[0];
  const silent = quiet && (await peak(blob).catch(() => 1)) < 0.004;
  // Safari records MP4 audio, which the AI calls m4a.
  return { mime: type === 'audio/mp4' ? 'audio/m4a' : type || 'audio/webm', data: url.slice(url.indexOf(',') + 1), silent };
}
