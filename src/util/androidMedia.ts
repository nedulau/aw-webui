// Media playback buckets that exist on the server, by id. Queries on a missing
// bucket fail as a whole, so queries.ts only refers to the ones listed here.
let mediaBuckets = new Set<string>();

export function setMediaBuckets(buckets: { id: string; type?: string }[]): void {
  mediaBuckets = new Set(buckets.filter(b => b.type === 'media.playback').map(b => b.id));
}

// aw-watcher-android[-synced-from-<device>] -> aw-watcher-android-media[-synced-from-<device>]
export function androidMediaBucket(bid_android: string): string | undefined {
  const id = bid_android.replace(/^aw-watcher-android(?=-synced-from-|_|$)/, '$&-media');
  return id !== bid_android && mediaBuckets.has(id) ? id : undefined;
}
