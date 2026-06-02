import { Song, SeedPlaylist } from '../types';

export const ALL_SONGS: Song[] = [
  {
    id: 'seed-t1', title: 'Neon Skyline', artist: 'Retro Dreamer, Miami Nights',
    artists: ['Retro Dreamer', 'Miami Nights'], album: 'Grid Runner LP',
    duration: 180, url: '', coverUrl: 'https://images.unsplash.com/photo-1515462277126-270d878326e5?q=100&w=400&h=400&fit=crop',
    genre: 'synthwave', plays: 1452901, color: '#ff007f',
    fansCount: '45,290 monthly listeners',
    biography: 'Retro Dreamer is a pioneer in the modern synthwave scene, crafting driving baselines, neon atmospheres, and cinematic arrangements inspired by retro-futuristic arcade culture.',
    lyrics: [
      { time: 0, text: '🎵 [Synth Instrumental Intro - Driving Saw Wave Bass] 🎵' },
      { time: 10, text: 'Gliding through the electric grid under red neon skies' },
      { time: 20, text: 'No directions in our minds, just the digital sunrise' },
      { time: 30, text: 'Feel the 80s steering wheel, leather cold beneath the hands' },
      { time: 40, text: 'We are racing past coordinates to discover glowing lands' },
      { time: 50, text: '🎸 [Epic Chipped Guitar Lead Solos] 🎸' },
      { time: 65, text: 'Cruising higher, burning vectors, running through the midnight race' },
      { time: 75, text: 'There is a gateway to another realm hidden deep in cyber space' },
      { time: 85, text: 'Do you feel the bassline pumping? Let the synthesizer take control' },
      { time: 95, text: 'Nothing is real in this hologram, but we are playing for our soul' },
      { time: 105, text: '🎵 [Driving drums and fast sweeping arpeggios] 🎵' },
      { time: 120, text: 'The skyline is fading out, shifting to a purple screen' },
      { time: 130, text: 'The ultimate virtual journey we have ever seen' },
      { time: 140, text: 'Accelerating into the grid, leaving pixels far behind' },
      { time: 150, text: 'We are forever trapped inside this neon state of mind' },
      { time: 165, text: '🎵 [Synth Fade Out with Analog Distortion] 🎵' }
    ]
  },
  {
    id: 'seed-t2', title: 'Rainy Cafe Cozy Morning', artist: 'Sleepy Head, Lofi Recs',
    artists: ['Sleepy Head', 'Lofi Recs'], album: 'Sipping Tea & Chill',
    duration: 140, url: '', coverUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=100&w=400&h=400&fit=crop',
    genre: 'lofi', plays: 4892102, color: '#3e2723',
    fansCount: '159,820 monthly listeners',
    biography: 'Sleepy Head creates mellow lofi beats featuring warm felt-piano keys, rain generators, and vinyl crackles, bringing calming desktop focus soundtracked worldwide.',
    lyrics: [
      { time: 0, text: '☔ [Atmospheric Sound - Soft Rain against Glass] ☔' },
      { time: 8, text: 'Rain drops falling slow, tapping on the misty window pane' },
      { time: 16, text: 'Mugs of golden tea, washing out the noise of yesterday\'s pain' },
      { time: 24, text: 'Just take a breath... relax...' },
      { time: 32, text: 'No deadlines to chase, no mountain left to climb' },
      { time: 40, text: 'Let the soft piano loop freeze this moment in time' },
      { time: 48, text: '🎵 [Mellow Filtered Low-Pass Chords] 🎵' },
      { time: 60, text: 'In our little cafe corner, sheltered from the stormy street' },
      { time: 70, text: 'Where the ticking clocks match the quiet desktop beat' },
      { time: 80, text: 'Close your heavy eyes, let the dusty vinyl spin' },
      { time: 90, text: 'This is where our peaceful day can finally begin' },
      { time: 100, text: '☕ [Soft Espresso Machine Gurgling In Distance] ☕' },
      { time: 110, text: 'Rain drops keep on falling, putting all the worries to rest' },
      { time: 120, text: 'Sipping cocoa with a blanket, feeling warm and blessed' },
      { time: 130, text: '☔ [Rain fades out, vinyl static crackles] ☔' }
    ]
  },
  {
    id: 'seed-t3', title: 'Chiptune Odyssey', artist: '8-Bit Wizard',
    artists: ['8-Bit Wizard'], album: 'Castle Boss Rush',
    duration: 125, url: '', coverUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=100&w=400&h=400&fit=crop',
    genre: 'retro', plays: 893110, color: '#e0a900',
    fansCount: '28,104 monthly listeners',
    biography: '8-Bit Wizard synthesizes retro game soundscapes using strict hardware limitations of classic 80s arcade consoles. Perfect for platformer speeds.',
    lyrics: [
      { time: 0, text: '🎮 [Chiptune Game Coin Insert Sound] 🎮' },
      { time: 6, text: 'Level One: Press Start to begin the pixel ride' },
      { time: 12, text: 'Jumping over fire pits, moving side to side' },
      { time: 18, text: 'Collect the yellow coins, find the golden sword' },
      { time: 24, text: 'Racing to the castle to defeat the dragon lord' },
      { time: 30, text: '⚡ [Square Wave Chiptune Arpeggios] ⚡' },
      { time: 42, text: 'Power-up collected! Now we shoot double stars' },
      { time: 50, text: 'Speeding up the scrolling, dodging laser bars' },
      { time: 58, text: 'Retro graphics glow, scanlines overlay' },
      { time: 66, text: 'Sitting on the carpet, playing games all day' },
      { time: 74, text: '🕹️ [Bouncing bass and retro explosion sweeps] 🕹️' },
      { time: 90, text: 'Final boss is waiting, HP bar is high' },
      { time: 98, text: 'Use the secret combo, jump up to the sky' },
      { time: 106, text: 'We won! High score achieved! Write your initials proud' },
      { time: 114, text: '🎮 [Game Over Sound / Victory Fanfare] 🎮' }
    ]
  },
  {
    id: 'seed-t4', title: 'Cosmic Nebula Space', artist: 'Solar Voyager, Celestia',
    artists: ['Solar Voyager', 'Celestia'], album: 'Deep Galactic Slumber',
    duration: 240, url: '', coverUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=100&w=400&h=400&fit=crop',
    genre: 'ambient', plays: 1012354, color: '#4b0082',
    fansCount: '53,200 monthly listeners',
    biography: 'Solar Voyager builds lush galactic drones and long-form soundscapes using modular synths, creating sleep, meditation, and star-gazing experiences.',
    lyrics: [
      { time: 0, text: '🌌 [Ethereal Celestial Silence & Infinite Glimmer] 🌌' },
      { time: 15, text: 'Floating in zero gravity, looking back at Mother Earth' },
      { time: 30, text: 'Witnessing the cosmic dust, watching stellar birth' },
      { time: 45, text: 'The ship is quiet, gliding through the violet haze' },
      { time: 60, text: 'Lost inside the black hole, trapped in infinite maze' },
      { time: 75, text: '🪐 [Slow, sweeping sine-wave space pad pads] 🪐' },
      { time: 95, text: 'No ground below us, no coordinates of time' },
      { time: 115, text: 'We drift beyond the physical, a silence so sublime' },
      { time: 135, text: 'Ancient stars are burning out, glowing from afar' },
      { time: 155, text: 'We carry on our voyage, searching for a binary star' },
      { time: 175, text: '🌌 [Beautiful ambient sweep and delay swells] 🌌' },
      { time: 200, text: 'Entering the deep cryo-sleep, drift away...' },
      { time: 220, text: 'Forever part of the stargaze galaxy...' }
    ]
  },
  {
    id: 'seed-t5', title: 'After Dark Warehouse Rave', artist: 'DJ Pulse, Sub-Synth',
    artists: ['DJ Pulse', 'Sub-Synth'], album: 'Industrial Monolith',
    duration: 160, url: '', coverUrl: 'https://images.unsplash.com/photo-1482440308425-276ad0f28b19?q=100&w=400&h=400&fit=crop',
    genre: 'techno', plays: 2314560, color: '#0d1117',
    fansCount: '190,040 monthly listeners',
    biography: 'DJ Pulse is an underground techno producer known for hammering sub-basses, dark industrial warehouse atmosphere, and energetic tribal drum rhythms.',
    lyrics: [
      { time: 0, text: '🔊 [Monolithic Hard Kick & Sub Bass Rumble] 🔊' },
      { time: 10, text: 'Deep in the underground, where the concrete sweat flows' },
      { time: 20, text: 'No colors in sight, only flashing white strobes' },
      { time: 30, text: 'Feel the bass hitting chest, four on the floor floor' },
      { time: 40, text: 'There is no escape, we want more and more' },
      { time: 50, text: '🔉 [Sizzling Open Hat & Resonant Acid Sweep] 🔉' },
      { time: 65, text: 'Close your eyes. Surrender. Let the kick drum guide' },
      { time: 75, text: 'The underground warehouse where all the shadows hide' },
      { time: 85, text: 'Sync your heartbeat to 130 beats per minute' },
      { time: 95, text: 'This is our loop, and we are locked inside it' },
      { time: 105, text: '🔊 [Hypnotic filter sweep & intense techno build] 🔊' },
      { time: 125, text: 'Rave until the break of dawn, lose all boundaries and control' },
      { time: 135, text: 'Let the industrial machinery re-program your soul' },
      { time: 145, text: 'Monolith. Concrete. Techno. Beats.' }
    ]
  },
  {
    id: 'seed-t6', title: 'Midnight Highway Drive', artist: 'Retro Dreamer, Ghostrunner',
    artists: ['Retro Dreamer', 'Ghostrunner'], album: 'Grid Runner LP',
    duration: 170, url: '', coverUrl: 'https://images.unsplash.com/photo-1549646849-0639d48dd4b6?q=100&w=400&h=400&fit=crop',
    genre: 'synthwave', plays: 1104820, color: '#8b5cf6',
    fansCount: '45,290 monthly listeners',
    biography: 'Retro Dreamer returns in a collaborative piece, simulating a top-down speedway race with high octaver synthesizer sound designs.',
    lyrics: [
      { time: 0, text: '🏎️ [Ignition Key Turning - Engine Revving Sound] 🏎️' },
      { time: 10, text: 'The freeway is empty, the asphalt is burning wet' },
      { time: 20, text: 'Chasing the pink lights, a feeling we won\'t forget' },
      { time: 30, text: 'One hand on the gear, the horizon is wide and dark' },
      { time: 40, text: 'We are racing past billboards, waiting for the spark' },
      { time: 50, text: '🎸 [Fast Running Bassline & Arpeggios] 🎸' },
      { time: 65, text: 'We don\'t care where this road goes, as long as it never ends' },
      { time: 80, text: 'Driting and sliding around these mountain bends' },
      { time: 95, text: 'Neon signs pointing to a future that never was' },
      { time: 110, text: 'Lost in the simulation, doing what the system does' },
      { time: 125, text: '🏎️ [Fast engine exhaust sound under heavy synths] 🏎️' },
      { time: 140, text: 'We are reaching terminal velocity, ready to break the code' },
      { time: 155, text: 'Fading away... into the open road...' }
    ]
  },
  {
    id: 'seed-t7', title: 'Cozy Fireside Tea', artist: 'Sleepy Head, Mellow Cocoa',
    artists: ['Sleepy Head', 'Mellow Cocoa'], album: 'Sipping Tea & Chill',
    duration: 150, url: '', coverUrl: 'https://images.unsplash.com/photo-1545048702-79362596cdc9?q=100&w=400&h=400&fit=crop',
    genre: 'lofi', plays: 3201452, color: '#d97706',
    fansCount: '159,820 monthly listeners',
    biography: 'Sleepy Head collaborates with Mellow Cocoa to capture a warm living room draft where cozy fireplaces meet soft crackling vinyl.',
    lyrics: [
      { time: 0, text: '🔥 [Soft Crackling Fireplace & Timber Sparks] 🔥' },
      { time: 10, text: 'Melt into the sofa, let the cold winter draft blow' },
      { time: 20, text: 'We have fireplace flames putting on a golden show' },
      { time: 30, text: 'Holding onto your hands, reading a dusty fantasy guide' },
      { time: 40, text: 'Nothing can touch us, we are safe and cozy inside' },
      { time: 50, text: '🎹 [Warm Rhodes E-Piano Solo] 🎹' },
      { time: 70, text: 'Slow sipping cocoa, vanilla marshmallows in a heap' },
      { time: 85, text: 'Listening to the chimes, slipping gently to a sleep' },
      { time: 100, text: 'Let the clock keep ticking, the rest of the world can wait' },
      { time: 115, text: 'We have cozy embers, deciding our peaceful fate' },
      { time: 130, text: '🔥 [Fire crackles fade into slow sleepy chords] 🔥' }
    ]
  },
  {
    id: 'seed-t8', title: 'Pixel Castle Quest', artist: '8-Bit Wizard, Level Up',
    artists: ['8-Bit Wizard', 'Level Up'], album: 'Castle Boss Rush',
    duration: 130, url: '', coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=100&w=400&h=400&fit=crop',
    genre: 'retro', plays: 712030, color: '#10b981',
    fansCount: '28,104 monthly listeners',
    biography: '8-Bit Wizard and Level Up team up to compose classic platformer castle stages with faster square-leads and simulated high-speed adventure loops.',
    lyrics: [
      { time: 0, text: '⚔️ [Sword Unsheathing & Pixel Sparkle Sound] ⚔️' },
      { time: 8, text: 'Welcome to the Pixel Castle, watch out for the moving floors' },
      { time: 16, text: 'Dodge the spikes, locate the keys to unlock final doors' },
      { time: 24, text: 'Your retro game controller is sweaty in your grip' },
      { time: 32, text: 'This represents our epic legendary digital trip' },
      { time: 40, text: '👾 [Happy High-Speed Chiptune Solo] 👾' },
      { time: 55, text: 'Level complete! Ready for the bonus round climb' },
      { time: 70, text: 'Racing up the clouds, running out of timer time' },
      { time: 85, text: 'Underground tunnels with mushrooms and flowers' },
      { time: 100, text: 'Enjoying these classical nostalgic retro-geek hours' },
      { time: 115, text: '🎮 [Joyful chiptune victory cadence] 🎮' }
    ]
  }
];

export const SEED_PLAYLISTS: SeedPlaylist[] = [
  {
    id: 'seed-p1', name: 'Cozy Morning Lofi Chill',
    description: 'Relax, focus and study with cozy tea, warm acoustic beats, felt pianos, and crackling fireplaces.',
    coverUrl: 'https://images.unsplash.com/photo-1518173946687-a4c8a3833923?q=100&w=600&h=600&fit=crop',
    creator: 'Spotify', type: 'playlist',
    tracks: [ALL_SONGS[1], ALL_SONGS[6]],
    accentColor: '#4e342e', likesCount: '1,452,109 likes', followers: '2,903,821 followers'
  },
  {
    id: 'seed-p2', name: 'Grid Runner LP',
    description: 'Retro-futuristic driving anthems for midnight highway speeds, glowing grids, and neon horizons.',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=100&w=600&h=600&fit=crop',
    creator: 'Retro Dreamer', type: 'album',
    tracks: [ALL_SONGS[0], ALL_SONGS[5]],
    accentColor: '#311b92', releaseYear: '2026', likesCount: '482,901 likes'
  },
  {
    id: 'seed-p3', name: 'Castle Boss Rush',
    description: 'Chiptune arcade platformer tracks featuring square waves, vintage coin inserts, and high-score adventures.',
    coverUrl: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=100&w=600&h=600&fit=crop',
    creator: '8-Bit Wizard', type: 'album',
    tracks: [ALL_SONGS[2], ALL_SONGS[7]],
    accentColor: '#004d40', releaseYear: '2025', likesCount: '98,421 likes'
  },
  {
    id: 'seed-p4', name: 'Deep Galactic Slumber',
    description: 'Deep modular space drones and slow cosmic star-watching ambient washes for sleeping.',
    coverUrl: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=100&w=600&h=600&fit=crop',
    creator: 'Solar Voyager', type: 'album',
    tracks: [ALL_SONGS[3]],
    accentColor: '#1a0033', releaseYear: '2026', likesCount: '349,021 likes'
  },
  {
    id: 'seed-p5', name: 'Warehouse Acid Rave',
    description: 'Rundown concrete tunnels, blazing strobes, heavy rolling sub-bass and hypnotic high-velocity kicks.',
    coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=100&w=600&h=600&fit=crop',
    creator: 'DJ Pulse', type: 'playlist',
    tracks: [ALL_SONGS[4]],
    accentColor: '#212121', releaseYear: '2026', likesCount: '190,820 likes', followers: '542,109 followers'
  }
];

export const GENRES: string[] = ['synthwave', 'ambient', 'lofi', 'retro', 'techno'];