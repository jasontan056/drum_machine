/* ==========================================================================
   AETHERBEAT UI & DOM VIEW CONTROLLER
   Coordinates all DOM events, interactive dials, and grid renderings.
   ========================================================================== */

import { AetherBeatEngine } from './src/audio/engine.js';
import { playKick, playSnare, playClap, playHat, playPercussion } from './src/audio/synth.js';

// Helper to set class on pad element based on step state
function setPadStateClass(padElement, state) {
    padElement.classList.remove('pad-state-ghost', 'pad-state-normal', 'pad-state-accent');
    if (state === 1) padElement.classList.add('pad-state-ghost');
    else if (state === 2) padElement.classList.add('pad-state-normal');
    else if (state === 3) padElement.classList.add('pad-state-accent');
}

// Build sequencer tracks and dial knobs dynamically
function renderSequencerGrid(engine) {
    const container = document.getElementById('tracks-wrapper');
    if (!container) return;
    
    container.innerHTML = '';

    Object.entries(engine.tracks).forEach(([id, track]) => {
        const row = document.createElement('div');
        row.className = 'track-row';
        row.setAttribute('data-track', id);

        // Left Meta Block (Identity & Knobs)
        const meta = document.createElement('div');
        meta.className = 'track-meta';

        const identity = document.createElement('div');
        identity.className = 'track-identity';

        const badge = document.createElement('span');
        badge.className = `track-name-badge ${track.badgeClass}`;
        badge.textContent = track.name;

        const switches = document.createElement('div');
        switches.className = 'track-switches';

        const muteBtn = document.createElement('button');
        muteBtn.className = `sw-btn sw-mute ${track.mute ? 'active' : ''}`;
        muteBtn.textContent = 'M';
        muteBtn.title = 'Mute';
        muteBtn.addEventListener('click', () => {
            track.mute = !track.mute;
            muteBtn.classList.toggle('active', track.mute);
        });

        const soloBtn = document.createElement('button');
        soloBtn.className = `sw-btn sw-solo ${track.solo ? 'active' : ''}`;
        soloBtn.textContent = 'S';
        soloBtn.title = 'Solo';
        soloBtn.addEventListener('click', () => {
            track.solo = !track.solo;
            soloBtn.classList.toggle('active', track.solo);
        });

        switches.appendChild(muteBtn);
        switches.appendChild(soloBtn);
        identity.appendChild(badge);
        identity.appendChild(switches);
        meta.appendChild(identity);

        // Audio parameters custom rotary dials block
        const knobs = document.createElement('div');
        knobs.className = 'track-knobs';

        // Dials definition: Pitch, Decay, Tone
        const parameterDials = [
            { key: 'pitch', label: 'Pitch', min: 0.2, max: 2.0, format: v => `${Math.round(v * 100)}%` },
            { key: 'decay', label: 'Decay', min: 0.02, max: 1.0, format: v => `${Math.round(v * 1000)}ms` },
            { key: 'tone', label: 'Tone', min: 0.0, max: 1.0, format: v => Math.round(v * 10) }
        ];

        parameterDials.forEach(dial => {
            const knobBox = document.createElement('div');
            knobBox.className = 'knob-container';
            knobBox.title = `Drag vertical to adjust ${dial.label}`;
            
            const dialValue = track.params[dial.key];

            const dialDiv = document.createElement('div');
            dialDiv.className = 'knob-dial';
            
            // Map parameters rotation degrees
            const percent = (dialValue - dial.min) / (dial.max - dial.min);
            const degrees = Math.round((percent * 270) - 135);
            dialDiv.style.transform = `rotate(${degrees}deg)`;

            const pointer = document.createElement('div');
            pointer.className = 'knob-pointer';
            dialDiv.appendChild(pointer);

            const tooltip = document.createElement('div');
            tooltip.className = 'knob-tooltip';
            tooltip.textContent = dial.format(dialValue);
            
            const label = document.createElement('span');
            label.className = 'knob-label';
            label.textContent = dial.label;

            knobBox.appendChild(dialDiv);
            knobBox.appendChild(tooltip);
            knobBox.appendChild(label);
            
            // Rotary Dial Drag Control Mechanics
            let startY = 0;
            let startVal = 0;

            const onMouseMove = (e) => {
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                const deltaY = startY - clientY;
                const sensitivity = 0.005 * (dial.max - dial.min);
                const newVal = Math.max(dial.min, Math.min(dial.max, startVal + (deltaY * sensitivity)));
                
                track.params[dial.key] = parseFloat(newVal.toFixed(3));
                tooltip.textContent = dial.format(track.params[dial.key]);
                
                const newPercent = (track.params[dial.key] - dial.min) / (dial.max - dial.min);
                const newDegrees = Math.round((newPercent * 270) - 135);
                dialDiv.style.transform = `rotate(${newDegrees}deg)`;
            };

            const onMouseUp = () => {
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
                window.removeEventListener('touchmove', onMouseMove);
                window.removeEventListener('touchend', onMouseUp);
            };

            const onMouseDown = (e) => {
                e.preventDefault();
                engine.initAudio();
                startY = e.touches ? e.touches[0].clientY : e.clientY;
                startVal = track.params[dial.key];
                
                window.addEventListener('mousemove', onMouseMove);
                window.addEventListener('mouseup', onMouseUp);
                window.addEventListener('touchmove', onMouseMove, { passive: true });
                window.addEventListener('touchend', onMouseUp);
            };

            dialDiv.addEventListener('mousedown', onMouseDown);
            dialDiv.addEventListener('touchstart', onMouseDown, { passive: true });

            knobs.appendChild(knobBox);
        });

        meta.appendChild(knobs);
        row.appendChild(meta);

        // 16 Step pad buttons grid
        const padsContainer = document.createElement('div');
        padsContainer.className = 'track-pads';

        for (let i = 0; i < 16; i++) {
            const pad = document.createElement('button');
            pad.className = 'step-pad';
            pad.setAttribute('role', 'switch');
            pad.setAttribute('aria-checked', track.steps[i] > 0 ? 'true' : 'false');
            pad.setAttribute('aria-label', `${track.name} Step ${i + 1}`);

            setPadStateClass(pad, track.steps[i]);

            // Interactive cell cycling onClick
            pad.addEventListener('click', () => {
                engine.initAudio();
                
                // Cycle states: 0 (Off) -> 1 (Ghost) -> 2 (Normal) -> 3 (Accent) -> 0
                let nextState = (track.steps[i] + 1) % 4;
                track.steps[i] = nextState;
                
                setPadStateClass(pad, nextState);
                pad.setAttribute('aria-checked', nextState > 0 ? 'true' : 'false');
                
                // Preview sound on click (when not playing)
                if (!engine.isPlaying && nextState > 0) {
                    const velocity = nextState === 1 ? 0.4 : (nextState === 3 ? 1.6 : 1.0);
                    const time = engine.ctx.currentTime;
                    
                    if (id === 'kick') playKick(engine.ctx, engine.masterGain, time, velocity, track.params);
                    else if (id === 'snare') playSnare(engine.ctx, engine.masterGain, time, velocity, track.params);
                    else if (id === 'clap') playClap(engine.ctx, engine.masterGain, time, velocity, track.params);
                    else if (id === 'hatClosed') playHat(engine.ctx, engine.masterGain, engine.activeOpenHats, time, velocity, track.params, false);
                    else if (id === 'hatOpen') playHat(engine.ctx, engine.masterGain, engine.activeOpenHats, time, velocity, track.params, true);
                    else if (id === 'perc') playPercussion(engine.ctx, engine.masterGain, time, velocity, track.params);
                }
            });

            padsContainer.appendChild(pad);
        }

        row.appendChild(padsContainer);
        container.appendChild(row);
    });
}

// Playhead step sweep UI highlight
function onTickUI(stepIndex, barCount) {
    const beatNum = Math.floor(stepIndex / 4) + 1;
    const currentBarHUD = String(barCount + 1).padStart(2, '0');
    const currentBeatHUD = String(beatNum).padStart(2, '0');
    
    const barValElement = document.getElementById('hud-bar-val');
    if (barValElement) {
        barValElement.textContent = `${currentBarHUD}:${currentBeatHUD}`;
    }

    // Playhead active cells highlight
    const allTracks = document.querySelectorAll('.track-row');
    allTracks.forEach(row => {
        const pads = row.querySelectorAll('.step-pad');
        pads.forEach((pad, idx) => {
            if (idx === stepIndex) {
                pad.classList.add('active-step');
            } else {
                pad.classList.remove('active-step');
            }
        });
    });

    // Step numbers active highlights
    const markers = document.querySelectorAll('.marker');
    markers.forEach((mark, idx) => {
        if (idx === stepIndex) {
            mark.classList.add('active-marker');
        } else {
            mark.classList.remove('active-marker');
        }
    });
}

// Playback state button styling sync
function syncPlaybackStateUI(state) {
    const playBtn = document.getElementById('play-btn');
    const stopBtn = document.getElementById('stop-btn');
    const statusVal = document.getElementById('hud-status-val');

    if (state === 'PLAYING') {
        playBtn.classList.add('btn-primary');
        playBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
            </svg>
            <span>PAUSE</span>
        `;
        stopBtn.disabled = false;
        
        statusVal.textContent = 'PLAYING';
        statusVal.className = 'hud-value status-playing';
    } else if (state === 'PAUSED') {
        playBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span>PLAY</span>
        `;
        
        statusVal.textContent = 'PAUSED';
        statusVal.className = 'hud-value';
    } else if (state === 'READY') {
        playBtn.innerHTML = `
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span>PLAY</span>
        `;
        stopBtn.disabled = true;
        
        statusVal.textContent = 'READY';
        statusVal.className = 'hud-value status-ready';

        const barVal = document.getElementById('hud-bar-val');
        if (barVal) barVal.textContent = '01:01';

        // Reset scanning classes
        const activePads = document.querySelectorAll('.active-step');
        activePads.forEach(pad => pad.classList.remove('active-step'));
        const activeMarkers = document.querySelectorAll('.active-marker');
        activeMarkers.forEach(mark => mark.classList.remove('active-marker'));
    }
}

// DOM Setup & Interaction Bindings
document.addEventListener('DOMContentLoaded', () => {
    const engine = new AetherBeatEngine();
    
    // Core Engine Callback Hooks (MVC Decoupling)
    engine.onTickUI = onTickUI;
    engine.onStateChange = syncPlaybackStateUI;
    engine.onGridRender = () => renderSequencerGrid(engine);
    
    engine.onAmbientPulse = (velocity) => {
        const glow = document.getElementById('ambient-glow');
        if (!glow) return;
        glow.style.setProperty('--ambient-pulse', String(1 + velocity * 1.5));
        setTimeout(() => {
            glow.style.setProperty('--ambient-pulse', '1');
        }, 120);
    };
    
    engine.onBpmChange = (bpm) => {
        const bpmSlider = document.getElementById('bpm-slider');
        const bpmInput = document.getElementById('bpm-input');
        const hudBpmVal = document.getElementById('hud-bpm-val');
        
        if (bpmSlider) bpmSlider.value = bpm;
        if (bpmInput) bpmInput.value = bpm;
        if (hudBpmVal) hudBpmVal.textContent = bpm;
    };

    engine.onSwingChange = (swing) => {
        const swingSlider = document.getElementById('swing-slider');
        const swingVal = document.getElementById('swing-slider-val');
        
        if (swingSlider) swingSlider.value = swing;
        if (swingVal) swingVal.textContent = `${swing}%`;
    };

    engine.onSwingGridChange = (swingGrid) => {
        const selectEl = document.getElementById('swing-grid');
        if (selectEl) selectEl.value = swingGrid;
    };

    engine.onSoundKitLoad = (kitKey, kit) => {
        const descName = document.getElementById('sound-kit-desc-name');
        const descText = document.getElementById('sound-kit-desc-text');
        
        if (descName) descName.textContent = kit.name;
        if (descText) descText.textContent = kit.description;
    };

    // Build the grid
    engine.onGridRender();
    
    // Load pop-rock preset as default initialization
    engine.loadPreset('pop-rock');

    // --- PLAYBACK TRIGGERS ---
    const playBtn = document.getElementById('play-btn');
    const stopBtn = document.getElementById('stop-btn');
    const clearBtn = document.getElementById('clear-btn');
    const randomBtn = document.getElementById('random-btn');
    const tapBtn = document.getElementById('tap-btn');

    playBtn.addEventListener('click', () => {
        if (engine.isPlaying) {
            engine.pause();
        } else {
            engine.start();
        }
    });

    stopBtn.addEventListener('click', () => {
        engine.stop();
    });

    clearBtn.addEventListener('click', () => {
        engine.clearGrid();
    });

    randomBtn.addEventListener('click', () => {
        engine.randomizeGrid();
    });

    tapBtn.addEventListener('click', () => {
        engine.initAudio();
        engine.tapTempo();
    });

    // --- SLIDERS & BPM SYNC ---
    const bpmSlider = document.getElementById('bpm-slider');
    const bpmInput = document.getElementById('bpm-input');
    const swingSlider = document.getElementById('swing-slider');

    bpmSlider.addEventListener('input', (e) => {
        engine.updateBpm(parseInt(e.target.value));
    });

    bpmInput.addEventListener('change', (e) => {
        engine.updateBpm(parseInt(e.target.value));
    });

    swingSlider.addEventListener('input', (e) => {
        engine.updateSwing(parseInt(e.target.value));
    });

    const swingGridSelect = document.getElementById('swing-grid');
    if (swingGridSelect) {
        swingGridSelect.addEventListener('change', (e) => {
            engine.updateSwingGrid(e.target.value);
        });
    }

    // --- GENRE PRESETS LOADING ---
    const presetSelect = document.getElementById('preset-select');
    presetSelect.addEventListener('change', (e) => {
        engine.loadPreset(e.target.value);
    });

    // --- HEURISTIC GENERATOR ---
    const generateBtn = document.getElementById('generate-btn');
    const genMood = document.getElementById('gen-mood');
    const genDensity = document.getElementById('gen-density');

    generateBtn.addEventListener('click', () => {
        engine.initAudio();
        engine.generateHeuristicBeat(genMood.value, genDensity.value);
        presetSelect.value = 'empty';
    });

    // --- BEAT MUTATOR ---
    const mutateBtn = document.getElementById('mutate-btn');
    const mutateFactor = document.getElementById('mutate-factor');
    const mutateFactorVal = document.getElementById('mutate-factor-val');

    mutateFactor.addEventListener('input', (e) => {
        mutateFactorVal.textContent = `${e.target.value}%`;
    });

    mutateBtn.addEventListener('click', () => {
        engine.initAudio();
        engine.mutateActiveBeat(parseInt(mutateFactor.value));
        presetSelect.value = 'empty';
    });

    // --- EUCLIDEAN GENERATOR ---
    const euclideanBtn = document.getElementById('euclidean-btn');
    const euclidTrack = document.getElementById('euclid-track');
    const euclidPulses = document.getElementById('euclid-pulses');
    const euclidPulsesVal = document.getElementById('euclid-pulses-val');
    const euclidSteps = document.getElementById('euclid-steps');
    const euclidStepsVal = document.getElementById('euclid-steps-val');

    euclidPulses.addEventListener('input', (e) => {
        euclidPulsesVal.textContent = e.target.value;
    });

    euclidSteps.addEventListener('input', (e) => {
        euclidStepsVal.textContent = e.target.value;
        if (parseInt(euclidPulses.value) > parseInt(e.target.value)) {
            euclidPulses.value = e.target.value;
            euclidPulsesVal.textContent = e.target.value;
        }
        euclidPulses.max = e.target.value;
    });

    euclideanBtn.addEventListener('click', () => {
        engine.initAudio();
        engine.generateEuclidean(
            euclidTrack.value,
            parseInt(euclidPulses.value),
            parseInt(euclidSteps.value)
        );
        presetSelect.value = 'empty';
    });

    // --- DRUM PRESETS SOUND KITS ---
    const soundKitSelect = document.getElementById('sound-kit-select');
    if (soundKitSelect) {
        soundKitSelect.addEventListener('change', (e) => {
            engine.loadSoundKit(e.target.value);
        });
        
        // Initialize with default sound kit parameters
        engine.loadSoundKit(soundKitSelect.value);
    }
});
