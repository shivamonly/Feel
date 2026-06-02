export interface HomeCardItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  type: 'playlist' | 'artist' | 'album' | 'podcast';
}

export const QUICK_ACCESS: HomeCardItem[] = [
  {
    id: 'liked-songs',
    title: 'Liked Songs',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'daily-mix-1',
    title: 'Daily Mix 1',
    imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'daily-mix-2',
    title: 'Daily Mix 2',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'daily-mix-3',
    title: 'Daily Mix 3',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'discover-weekly',
    title: 'Discover Weekly',
    imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'release-radar',
    title: 'Release Radar',
    imageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'chill-mix',
    title: 'Chill Mix',
    imageUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'focus-mix',
    title: 'Focus Mix',
    imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200&q=80',
    type: 'playlist'
  }
];

export const MADE_FOR_YOU: HomeCardItem[] = [
  {
    id: 'daily-mix-1',
    title: 'Daily Mix 1',
    subtitle: 'Arctic Monkeys, Tame Impala, The Strokes and more',
    imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'daily-mix-2',
    title: 'Daily Mix 2',
    subtitle: 'Daft Punk, Justice, Kavinsky and more',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'daily-mix-3',
    title: 'Daily Mix 3',
    subtitle: 'Radiohead, Portishead, Massive Attack and more',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'discover-weekly',
    title: 'Discover Weekly',
    subtitle: 'Your weekly mixtape of fresh music',
    imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'release-radar',
    title: 'Release Radar',
    subtitle: 'Catch all the latest music from artists you follow',
    imageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'sleep-mix',
    title: 'Sleep Mix',
    subtitle: 'Calm and relaxing music for sleep',
    imageUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200&q=80',
    type: 'playlist'
  }
];

export const RECENTLY_PLAYED: HomeCardItem[] = [
  {
    id: 'rp-1',
    title: 'Today\'s Top Hits',
    subtitle: 'Pop music right now',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'rp-2',
    title: 'RapCaviar',
    subtitle: 'Hip-hop heavy hitters',
    imageUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'rp-3',
    title: 'Rock Classics',
    subtitle: 'Rock legends & epic songs',
    imageUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'rp-4',
    title: 'Jazz Vibes',
    subtitle: 'Chill jazz beats',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'rp-5',
    title: 'Lo-Fi Beats',
    subtitle: 'Beats to relax/study to',
    imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=200&q=80',
    type: 'playlist'
  }
];

export const CHARTS: HomeCardItem[] = [
  {
    id: 'global-top-50',
    title: 'Global Top 50',
    subtitle: 'The biggest songs globally',
    imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'us-top-50',
    title: 'US Top 50',
    subtitle: 'The biggest songs in the US',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'viral-50',
    title: 'Viral 50',
    subtitle: 'The most viral tracks',
    imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&q=80',
    type: 'playlist'
  },
  {
    id: 'top-podcasts',
    title: 'Top Podcasts',
    subtitle: 'Top podcasts to follow',
    imageUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=200&q=80',
    type: 'podcast'
  }
];
