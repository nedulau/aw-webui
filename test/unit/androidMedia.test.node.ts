import { createPinia, setActivePinia } from 'pinia';

import { canonicalEvents } from '~/queries';
import { useBucketsStore } from '~/stores/buckets';
import { androidMediaBucket, setMediaBuckets } from '~/util/androidMedia';
import { setSupportsMergeSubwatcherFields } from '~/util/serverCapabilities';

const synced = { id: 'aw-watcher-android-media-synced-from-phone', type: 'media.playback' };

describe('Android media playback fallback', () => {
  beforeEach(() => setSupportsMergeSubwatcherFields(true));
  afterEach(() => {
    setSupportsMergeSubwatcherFields(false);
    setMediaBuckets([]);
  });

  test('finds the media bucket of the same device only when it exists', () => {
    expect(androidMediaBucket('aw-watcher-android-synced-from-phone')).toBeUndefined();
    setMediaBuckets([synced, { id: 'aw-watcher-android-media', type: 'media.playback' }]);
    expect(androidMediaBucket('aw-watcher-android-synced-from-phone')).toBe(synced.id);
    expect(androidMediaBucket('aw-watcher-android')).toBe('aw-watcher-android-media');
    expect(androidMediaBucket('aw-watcher-android-synced-from-tablet')).toBeUndefined();
    expect(androidMediaBucket('aw-import-screentime_phone')).toBeUndefined();
  });

  test('loading the buckets registers the media bucket', () => {
    setActivePinia(createPinia());
    // The server returns an object keyed by bucket id, not an array
    useBucketsStore().update_buckets({ [synced.id]: synced } as any);
    expect(androidMediaBucket('aw-watcher-android-synced-from-phone')).toBe(synced.id);
  });

  test('the query refers to the media bucket only when it exists', () => {
    const build = () =>
      canonicalEvents({
        bid_android: 'aw-watcher-android-synced-from-phone',
        bid_browsers: ['aw-watcher-android-web-synced-from-phone'],
        categories: [],
        filter_categories: [],
      });
    expect(build()).not.toContain('media_events');
    setMediaBuckets([synced]);
    expect(build()).toContain(`query_bucket("${synced.id}")`);
  });
});
