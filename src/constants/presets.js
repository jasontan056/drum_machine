/* ==========================================================================
   AETHERBEAT STATIC DATA PRESETS
   ========================================================================== */

export const SOUND_KITS = {
    '808-classic': {
        name: 'Vintage Synth 808',
        description: 'Classic deep-sub kick, crispy high snare wires, classic triple handburst clap, and metallic TR-808 detuned hi-hats.',
        params: {
            kick:      { pitch: 1.0, decay: 0.35, tone: 0.3 },
            snare:     { pitch: 1.0, decay: 0.22, tone: 0.6 },
            clap:      { pitch: 1.0, decay: 0.25, tone: 0.45 },
            hatClosed: { pitch: 1.0, decay: 0.12, tone: 0.5 },
            hatOpen:   { pitch: 1.0, decay: 0.45, tone: 0.5 },
            perc:      { pitch: 1.0, decay: 0.25, tone: 0.8 }
        }
    },
    'acoustic-studio': {
        name: 'Acoustic Studio Session',
        description: 'Deep thud acoustic kick, damp wood-rimmed snare, organic dynamic dry hand clap, warm crisp organic hats, and natural wood rim percussion.',
        params: {
            kick:      { pitch: 0.75, decay: 0.18, tone: 0.2 },
            snare:     { pitch: 0.9, decay: 0.15, tone: 0.35 },
            clap:      { pitch: 0.8, decay: 0.18, tone: 0.25 },
            hatClosed: { pitch: 0.8, decay: 0.08, tone: 0.4 },
            hatOpen:   { pitch: 0.8, decay: 0.3, tone: 0.4 },
            perc:      { pitch: 1.2, decay: 0.08, tone: 0.3 }
        }
    },
    'synthwave-retro': {
        name: 'Neo-Retro Synthwave',
        description: 'Gated retro snare, punchy compress-synth kick, wide stereo chorus clap, digital crisp hats, and classic 80s detuned high FM cowbell.',
        params: {
            kick:      { pitch: 1.15, decay: 0.28, tone: 0.55 },
            snare:     { pitch: 1.1, decay: 0.32, tone: 0.75 },
            clap:      { pitch: 1.25, decay: 0.38, tone: 0.65 },
            hatClosed: { pitch: 1.2, decay: 0.1, tone: 0.6 },
            hatOpen:   { pitch: 1.2, decay: 0.5, tone: 0.6 },
            perc:      { pitch: 1.5, decay: 0.3, tone: 0.8 }
        }
    },
    'latin-afro': {
        name: 'Organic Afro-Latin Percussion',
        description: 'Deep warm sub kick, metallic timbale-rim snare, dry wooden block clap, organic dry shaker hi-hats, and bright wooden percussion cowbell.',
        params: {
            kick:      { pitch: 0.68, decay: 0.15, tone: 0.15 },
            snare:     { pitch: 1.35, decay: 0.08, tone: 0.4 },
            clap:      { pitch: 0.85, decay: 0.12, tone: 0.3 },
            hatClosed: { pitch: 0.75, decay: 0.05, tone: 0.25 },
            hatOpen:   { pitch: 0.75, decay: 0.22, tone: 0.3 },
            perc:      { pitch: 1.45, decay: 0.1, tone: 0.45 }
        }
    },
    'cyberpunk-dist': {
        name: 'Industrial Cyberpunk',
        description: 'Ultra distorted low-end pitch-swept kick, heavy industrial noise-blended snare, digital bitcrushed clap, bright metallic laser-like hats, and sharp resonant laser alarm cowbell.',
        params: {
            kick:      { pitch: 1.3, decay: 0.45, tone: 0.8 },
            snare:     { pitch: 1.4, decay: 0.35, tone: 0.85 },
            clap:      { pitch: 1.3, decay: 0.3, tone: 0.75 },
            hatClosed: { pitch: 1.6, decay: 0.15, tone: 0.8 },
            hatOpen:   { pitch: 1.5, decay: 0.55, tone: 0.9 },
            perc:      { pitch: 0.85, decay: 0.35, tone: 0.9 }
        }
    },
    'lofi-dusty': {
        name: 'Lo-Fi Dusty Pocket',
        description: 'Soft muffled boom kick, dusty low-decay papery snare, muffled analog vinyl clap, short dry sandy hats, and warm hollow woody woodblock percussion.',
        params: {
            kick:      { pitch: 0.8, decay: 0.22, tone: 0.15 },
            snare:     { pitch: 0.75, decay: 0.12, tone: 0.3 },
            clap:      { pitch: 0.7, decay: 0.15, tone: 0.2 },
            hatClosed: { pitch: 0.65, decay: 0.06, tone: 0.2 },
            hatOpen:   { pitch: 0.65, decay: 0.2, tone: 0.2 },
            perc:      { pitch: 0.75, decay: 0.15, tone: 0.25 }
        }
    },
    'glitch-idm': {
        name: 'Experimental Glitch & IDM',
        description: 'Micro laser-click kick, splashy high-pass chirp snare, digital static-burst clap, crisp pixel-chip hi-hats, and resonant modular FM chirping percussion.',
        params: {
            kick:      { pitch: 1.45, decay: 0.1, tone: 0.45 },
            snare:     { pitch: 1.6, decay: 0.08, tone: 0.9 },
            clap:      { pitch: 1.8, decay: 0.08, tone: 0.8 },
            hatClosed: { pitch: 2.0, decay: 0.03, tone: 0.95 },
            hatOpen:   { pitch: 0.45, decay: 0.45, tone: 0.85 },
            perc:      { pitch: 1.85, decay: 0.12, tone: 0.9 }
        }
    },
    'house-techno': {
        name: 'Deep House & Techno',
        description: 'Club-ready warm thumping sub-kick, tight dry snappy snare, classic wide analog clap, and highly focused crisp tech-hats & wood rim percussion.',
        params: {
            kick:      { pitch: 0.95, decay: 0.25, tone: 0.35 },
            snare:     { pitch: 0.85, decay: 0.16, tone: 0.45 },
            clap:      { pitch: 1.05, decay: 0.20, tone: 0.50 },
            hatClosed: { pitch: 1.10, decay: 0.08, tone: 0.60 },
            hatOpen:   { pitch: 1.10, decay: 0.32, tone: 0.60 },
            perc:      { pitch: 0.90, decay: 0.12, tone: 0.40 }
        }
    },
    'ambient-scifi': {
        name: 'Sci-Fi Space Ambient',
        description: 'Low-sub cinematic rumble kick, airy noise-swept soft snare, ethereal slow-swelling clap, whispering hi-hat washes, and high resonant modular chime bells.',
        params: {
            kick:      { pitch: 0.60, decay: 0.55, tone: 0.10 },
            snare:     { pitch: 0.70, decay: 0.42, tone: 0.80 },
            clap:      { pitch: 0.75, decay: 0.50, tone: 0.70 },
            hatClosed: { pitch: 0.80, decay: 0.25, tone: 0.15 },
            hatOpen:   { pitch: 0.75, decay: 0.80, tone: 0.30 },
            perc:      { pitch: 1.60, decay: 0.45, tone: 0.90 }
        }
    },
    'dnb-jungle': {
        name: 'Drum & Bass / Jungle',
        description: 'Fast tight kick, snappy high-pitched jungle snare, tight electronic clap, rapid-fire crispy shakers, and sharp metallic rimshot clicks.',
        params: {
            kick:      { pitch: 1.10, decay: 0.15, tone: 0.40 },
            snare:     { pitch: 1.45, decay: 0.12, tone: 0.55 },
            clap:      { pitch: 1.30, decay: 0.15, tone: 0.60 },
            hatClosed: { pitch: 1.50, decay: 0.05, tone: 0.70 },
            hatOpen:   { pitch: 1.40, decay: 0.22, tone: 0.75 },
            perc:      { pitch: 1.70, decay: 0.06, tone: 0.30 }
        }
    },
    'future-trap': {
        name: 'Future Bass & Trap',
        description: 'Deep booming sub-harmonic kick, bright compressed trap snap-snare, hyper-wide digital clap stack, rolling high-pitched metallic hats, and shiny FM metal chime.',
        params: {
            kick:      { pitch: 0.85, decay: 0.48, tone: 0.25 },
            snare:     { pitch: 1.20, decay: 0.18, tone: 0.65 },
            clap:      { pitch: 1.15, decay: 0.35, tone: 0.55 },
            hatClosed: { pitch: 1.80, decay: 0.04, tone: 0.85 },
            hatOpen:   { pitch: 1.70, decay: 0.35, tone: 0.80 },
            perc:      { pitch: 2.00, decay: 0.25, tone: 0.95 }
        }
    }
};

export const PRESETS = {
    'pop-rock': {
        bpm: 115,
        swing: 0,
        swingGrid: '16th',
        kick:      [3, 0, 0, 0, 2, 0, 0, 1, 3, 0, 1, 0, 2, 0, 0, 0],
        snare:     [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 1, 0],
        clap:      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        hatClosed: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 3],
        hatOpen:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0],
        perc:      [0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0]
    },
    'hip-hop': {
        bpm: 90,
        swing: 45,
        swingGrid: '16th',
        kick:      [3, 0, 0, 0, 0, 0, 1, 0, 0, 2, 3, 0, 0, 0, 0, 0],
        snare:     [0, 0, 0, 0, 3, 0, 0, 1, 0, 0, 0, 2, 3, 0, 1, 0],
        clap:      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        hatClosed: [2, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 1, 2],
        hatOpen:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 2, 0],
        perc:      [0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0]
    },
    'techno': {
        bpm: 128,
        swing: 0,
        swingGrid: '8th',
        kick:      [3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0],
        snare:     [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        clap:      [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
        hatClosed: [2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 0],
        hatOpen:   [0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0],
        perc:      [0, 1, 0, 2, 0, 1, 0, 0, 2, 0, 1, 0, 0, 0, 2, 3]
    },
    'afrobeats': {
        bpm: 105,
        swing: 25,
        swingGrid: '16th',
        kick:      [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0],
        snare:     [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        clap:      [0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 2, 0, 0, 2, 0, 0],
        hatClosed: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
        hatOpen:   [0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0],
        perc:      [0, 2, 0, 1, 0, 2, 0, 0, 1, 2, 0, 1, 0, 2, 0, 0]
    },
    'funk': {
        bpm: 100,
        swing: 35,
        swingGrid: '16th',
        kick:      [3, 0, 0, 0, 2, 0, 0, 0, 0, 1, 3, 0, 2, 0, 0, 1],
        snare:     [0, 0, 1, 0, 3, 0, 1, 1, 0, 1, 0, 0, 3, 1, 2, 0],
        clap:      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        hatClosed: [3, 2, 2, 2, 3, 2, 2, 2, 3, 2, 2, 2, 3, 2, 2, 2],
        hatOpen:   [0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0],
        perc:      [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 0]
    },
    'polyrhythm': {
        bpm: 110,
        swing: 0,
        swingGrid: '16th',
        kick:      [3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0],
        snare:     [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        clap:      [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
        hatClosed: [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1],
        hatOpen:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        perc:      [3, 0, 0, 3, 0, 0, 3, 0, 0, 3, 0, 0, 3, 0, 0, 0]
    },
    'empty': {
        bpm: 120,
        swing: 0,
        swingGrid: '16th',
        kick:      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        snare:     [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        clap:      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        hatClosed: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        hatOpen:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        perc:      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    }
};
