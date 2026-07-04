/* ==========================================================================
   🎵 NandiFy Music Streaming Platform - Logic Engine (Premium Advanced Edition)
   ========================================================================== */

// --- 1. PWA SERVICE WORKER REGISTRATION ---
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('[PWA] Service Worker registered with scope:', reg.scope))
            .catch(err => console.warn('[PWA] Service Worker registration failed:', err));
    });
}

// --- 2. DYNAMIC 100-SONG LIBRARY DEFINITION ---
const tracks = [];
const teluguTitles = [
    "Pranaama", "Samajavaragamana", "Butta Bomma", "Ramuloo Ramulaa", "Oo Antava", 
    "Srivalli", "Naatu Naatu", "Kalaavathi", "Inkem Inkem Kaavaale", "Adiga Adiga", 
    "Priya Mithrama", "Neeli Neeli Aakasam", "Undiporaadhey", "Okey Oka Lokam", "Chitti Nee Navvante", 
    "Telusa Telusa", "Oosupodu", "Manasa", "Hrudayama", "Nee Kannu Neeli Samudram", 
    "Sid Sriram Chill", "Nuvve Nuvve", "Nandamuri Beat", "AR Rahman Telugu Classic", "Geetha Govindam Vibe", 
    "Ala Vaikunthapurramuloo", "Baahubali Theme", "Pushpa Beats", "Ranga Ranga", "Aagadu Energy", 
    "Dookudu Title Track", "Orange Love Song", "Magadheera Melody", "Eega Flight Theme", "Attarintiki Daredi"
];

const hindiTitles = [
    "Kesariya", "Apna Bana Le", "Chaleya", "Tum Kya Mile", "Kabira", 
    "Zaalima", "Channa Mereya", "Tum Hi Ho", "Ae Dil Hai Mushkil", "Raataan Lambiyan", 
    "Ghar More Pardesiya", "Kalank Title Track", "Gerua", "Janam Janam", "Zindagi Do Pal Ki", 
    "Dil Diyan Gallan", "Swag Se Swagat", "Bekhayali", "Tujhe Kitna Chahne Lage", "Pehla Pyaar", 
    "Filhall", "Ranjha", "Mann Mera", "Kun Faya Kun", "Nadaan Parindey", 
    "Sadda Haq", "Bulleya", "Phurrr", "Hawayein", "Safar", 
    "Radha", "Nashe Si Chadh Gayi", "Ghungroo", "Jai Jai Shivshankar", "Malhari"
];

const englishTitles = [
    "Dream Waves", "Neon Highway", "Forest Mist", "Laser Storm", "Believer", 
    "Shape of You", "Blinding Lights", "Perfect", "Bad Habits", "Stay", 
    "As It Was", "Flowers", "Levitating", "Starboy", "Save Your Tears", 
    "Sweater Weather", "Another Love", "Golden Hour", "Until I Found You", "Let Me Down Slowly", 
    "Mockingbird", "Without Me", "Love Yourself", "Sorry", "What Do You Mean", 
    "Dynamite", "Butter", "Night Changes", "Steal My Girl", "Story of My Life"
];

const artists = [
    "Alex Carter", "SynthPulse", "Serene", "Volt", "Chandra Sekhar", 
    "Sid Sriram", "Arijit Singh", "Shreya Ghoshal", "Anirudh", "Justin Bieber", 
    "Dua Lipa", "The Weeknd", "Taylor Swift", "Ed Sheeran", "Armaan Malik"
];

// Telugu tracks (1 to 35)
for (let i = 1; i <= 35; i++) {
    tracks.push({
        id: i,
        title: teluguTitles[i - 1],
        artist: artists[i % artists.length],
        album: `Tollywood Album Vol. ${i}`,
        language: "Telugu",
        category: "Telugu",
        duration: getMockDuration(i),
        cover: `images/cover${i}.jpg`,
        audio: `music/song${i}.mp3`,
        lyrics: `lyrics/song${i}.txt`,
        plays: 0,
        added: Date.now() - (i * 3600000)
    });
}

// Hindi tracks (36 to 70)
for (let i = 36; i <= 70; i++) {
    tracks.push({
        id: i,
        title: hindiTitles[i - 36],
        artist: artists[i % artists.length],
        album: `Bollywood Romance Vol. ${i}`,
        language: "Hindi",
        category: "Hindi",
        duration: getMockDuration(i),
        cover: `images/cover${i}.jpg`,
        audio: `music/song${i}.mp3`,
        lyrics: `lyrics/song${i}.txt`,
        plays: 0,
        added: Date.now() - (i * 3600000)
    });
}

// English tracks (71 to 100)
for (let i = 71; i <= 100; i++) {
    tracks.push({
        id: i,
        title: englishTitles[i - 71],
        artist: artists[i % artists.length],
        album: `Billboard Chartbusters`,
        language: "English",
        category: "English",
        duration: getMockDuration(i),
        cover: `images/cover${i}.jpg`,
        audio: `music/song${i}.mp3`,
        lyrics: `lyrics/song${i}.txt`,
        plays: 0,
        added: Date.now() - (i * 3600000)
    });
}

function getMockDuration(id) {
    const min = 3 + (id % 3);
    const sec = (id * 13) % 60;
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

// Pre-populated feature playlists
const featuredPlaylists = {
    "Chill": [1, 5, 12, 19, 36, 42, 55, 71, 73, 86, 98],
    "Workout": [7, 15, 23, 27, 48, 62, 70, 74, 75, 92, 96],
    "Focus": [3, 10, 18, 30, 44, 52, 60, 72, 78, 88, 90],
    "Party": [4, 9, 21, 29, 41, 51, 69, 76, 77, 83, 97]
};

// --- 3. DUAL-ELEMENT AUDIO GRAPH (CROSSFADE & EQUALIZERS) ---
let audioA = document.getElementById("player-audio");
let audioB = document.createElement("audio");
audioB.crossOrigin = "anonymous";
document.body.appendChild(audioB);

let activeAudio = audioA;
let inactiveAudio = audioB;

let audioCtx = null;
let sourceA = null;
let sourceB = null;
let gainA = null;
let gainB = null;
let masterGain = null;
let compressor = null;
let panner = null;
let bassBoostFilter = null;
let analyser = null;
let eqFilters = []; // 10 bands filters array

const eqBands = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const eqPresets = {
    flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    pop: [1.5, 3.0, 3.5, 2.0, -1.0, -2.0, -2.0, -1.0, 1.0, 2.0],
    rock: [4.0, 3.0, -1.5, -4.0, -1.0, 1.0, 3.0, 4.5, 5.0, 5.0],
    jazz: [3.0, 2.0, 1.5, 2.5, -1.5, -1.5, 0, 1.5, 3.0, 3.5],
    classical: [3.5, 3.0, 2.0, 2.5, -1.5, -1.5, 0, 2.0, 3.0, 3.5],
    bassboost: [6.0, 5.5, 4.0, 2.0, 0, 0, 0, 0, 0, 0],
    vocal: [-2.0, -2.0, -1.5, 0, 3.0, 4.0, 4.5, 3.5, 1.5, -1.5]
};

// Application State Variables
let currentTrackIndex = 0;
let isPlaying = false;
let isMuted = false;
let lastVolume = 0.8;
let playbackSpeed = 1.0;
let crossfadeDuration = 3; // default crossfade seconds
let isGapless = false; // gapless playback flag
let isShuffle = false;
let repeatMode = "all";
let favorites = [];
let recentlyPlayed = [];
let queue = [];
let queueHistory = []; // Queue tracks play history
let customPlaylists = {};
let selectedSongIds = []; // Multi-select batch array
let currentView = "home";
let currentFilter = "all";
let searchQuery = "";
let searchHistory = [];
let isGridView = true;
let activePreset = "flat";
let isBassBoostActive = false;
let isNormalizationActive = true;
let visualizerType = "bars";
let visualizerAnimationSpeed = 1; // scale speed
let particlesEnabled = true;
let crossfadeIntervalId = null;

// Sleep Timer countdown
let sleepTimerId = null;
let sleepTimerTimeRemaining = 0; // seconds

// Statistics Variables
let statsTotalPlays = 0;
let statsListeningSeconds = 0;
let statsStreak = 1;
let statsLastPlayDate = "";
let statsWeeklyMinutes = [0, 0, 0, 0, 0, 0, 0]; // Sun to Sat plays history

// Timed LRC Lyrics
let trackLyrics = [];
let lyricsFontSize = 13;
let isLyricsFullscreen = false;

// Audio Visualizer canvas looping state
let animationFrameId = null;
let useCssVisualizer = false;
let visualizerParticles = [];

// Drag and drop pointers
let dragSourceIndex = null;
let dragSourcePlaylistName = null;

// --- 4. DOM ELEMENTS CACHE ---
const loadingScreen = document.getElementById("app-loading-screen");
const loadingProgressBar = document.getElementById("loading-progress-bar");
const loadingStatusText = document.getElementById("loading-status-text");
const audioBufferSpinner = document.getElementById("audio-buffer-spinner");
const sidebar = document.getElementById("app-sidebar");
const navHome = document.getElementById("nav-home");
const navBrowse = document.getElementById("nav-browse");
const navAll = document.getElementById("nav-all");
const navTelugu = document.getElementById("nav-telugu");
const navHindi = document.getElementById("nav-hindi");
const navEnglish = document.getElementById("nav-english");
const navFavorites = document.getElementById("nav-favorites");
const navRecent = document.getElementById("nav-recent");
const navStats = document.getElementById("nav-stats");
const navSettings = document.getElementById("nav-settings");
const playlistsContainer = document.getElementById("playlists-container");
const createPlaylistBtn = document.getElementById("create-playlist-btn");
const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");

const searchInput = document.getElementById("search-input");
const searchClearBtn = document.getElementById("search-clear-btn");
const searchSuggestions = document.getElementById("search-suggestions");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const mobileThemeToggleBtn = document.getElementById("mobile-theme-toggle-btn");
const settingsThemeToggle = themeToggleBtn; // Global fallback alias
const notifBtn = document.getElementById("notif-btn");
const notifDropdown = document.getElementById("notif-dropdown");
const profileTrigger = document.getElementById("profile-trigger");
const profileDropdown = document.getElementById("profile-dropdown");
const usernameDisplay = document.getElementById("username-display");

const panelHome = document.getElementById("panel-home");
const panelBrowse = document.getElementById("panel-browse");
const panelStats = document.getElementById("panel-stats");
const panelSettings = document.getElementById("panel-settings");
const browseTitleText = document.getElementById("browse-title-text");
const browseCountText = document.getElementById("browse-count-text");
const browseEmptyView = document.getElementById("browse-empty-view");

const viewModeGrid = document.getElementById("view-mode-grid");
const viewModeList = document.getElementById("view-mode-list");
const playlistGridContainer = document.getElementById("playlist-grid-container");
const playlistTableContainer = document.getElementById("playlist-table-container");
const playlistTbody = document.getElementById("playlist-tbody");
const playlistSelectAll = document.getElementById("playlist-select-all");

const batchActionBar = document.getElementById("batch-action-bar");
const batchCountText = document.getElementById("batch-count-text");
const batchPlayAction = document.getElementById("batch-play-action");
const batchQueueAction = document.getElementById("batch-queue-action");
const batchFavAction = document.getElementById("batch-fav-action");
const batchPlaylistAction = document.getElementById("batch-playlist-action");
const batchClearBtn = document.getElementById("batch-clear-btn");

const settingsUsername = document.getElementById("settings-username");
const settingsProfileSave = document.getElementById("settings-profile-save");
const settingsDefaultVol = document.getElementById("settings-default-vol");
const settingsCrossfadeSlider = document.getElementById("settings-crossfade-slider");
const crossfadeDurationLbl = document.getElementById("crossfade-duration-lbl");
const settingsGaplessToggle = document.getElementById("settings-gapless-toggle");
const settingsAutoThemeToggle = document.getElementById("settings-auto-theme-toggle");
const settingsParticlesToggle = document.getElementById("settings-particles-toggle");
const settingsShortcutsToggle = document.getElementById("settings-shortcuts-toggle");
const settingsStorageClear = document.getElementById("settings-storage-clear");
const settingsVisualizerSelect = document.getElementById("settings-visualizer-select");
const visualizerModeDesc = document.getElementById("visualizer-mode-desc");
const eqPresetSelect = document.getElementById("eq-preset-select");
const eqSlidersContainer = document.getElementById("eq-sliders-container");
const eqBassBoostToggle = document.getElementById("eq-bass-boost-toggle");
const eqNormalizationToggle = document.getElementById("eq-normalization-toggle");
const eqStereoBalance = document.getElementById("eq-stereo-balance");

const lyricsDrawer = document.getElementById("lyrics-drawer");
const closeLyricsDrawer = document.getElementById("close-lyrics-drawer");
const lyricsScrollContainer = document.getElementById("lyrics-scroll-container");
const lyricsCopyBtn = document.getElementById("lyrics-copy-btn");
const lyricsFontDec = document.getElementById("lyrics-font-dec");
const lyricsFontInc = document.getElementById("lyrics-font-inc");
const lyricsExpandBtn = document.getElementById("lyrics-expand-btn");

const queueDrawer = document.getElementById("queue-drawer");
const closeQueueDrawer = document.getElementById("close-queue-drawer");
const queueCountBadge = document.getElementById("queue-count-badge");
const queueClearAction = document.getElementById("queue-clear-action");
const queueActiveTrackItem = document.getElementById("queue-active-track-item");
const queueDraggableList = document.getElementById("queue-draggable-list");
const contextOptionsMenu = document.getElementById("context-options-menu");

const seekBarTrack = document.getElementById("seek-bar-track");
const seekBarFill = document.getElementById("seek-bar-fill");
const seekBarKnob = document.getElementById("seek-bar-knob");
const playerProgressBarContainer = document.getElementById("player-progress-bar-container");

const playerAlbumCover = document.getElementById("player-album-cover");
const playerTrackTitle = document.getElementById("player-track-title");
const playerTrackArtist = document.getElementById("player-track-artist");
const playerFavoriteBtn = document.getElementById("player-favorite-btn");
const playerShuffleBtn = document.getElementById("player-shuffle-btn");
const playerPrevBtn = document.getElementById("player-prev-btn");
const playerPlayBtn = document.getElementById("player-play-btn");
const playerNextBtn = document.getElementById("player-next-btn");
const playerRepeatBtn = document.getElementById("player-repeat-btn");
const playerRepeatBadge = document.getElementById("player-repeat-badge");
const playerCurrentTime = document.getElementById("player-current-time");
const playerTotalDuration = document.getElementById("player-total-duration");
const playerLyricsBtn = document.getElementById("player-lyrics-btn");
const playerQueueBtn = document.getElementById("player-queue-btn");
const playerSpeedBtn = document.getElementById("player-speed-btn");
const speedDropdown = document.getElementById("speed-dropdown");
const playerMuteBtn = document.getElementById("player-mute-btn");
const playerVolIcon = document.getElementById("player-vol-icon");
const playerVolumeTrack = document.getElementById("player-volume-track");
const playerVolumeFill = document.getElementById("player-volume-fill");
const playerVolumeKnob = document.getElementById("player-volume-knob");
const playerVolumeSliderContainer = document.getElementById("player-volume-slider-container");
const playerSleepBtn = document.getElementById("player-sleep-btn");
const sleepDropdown = document.getElementById("sleep-dropdown");
const sleepTimerCountdown = document.getElementById("sleep-timer-countdown");
const playerVisualBtn = document.getElementById("player-visual-btn");

const helpModal = document.getElementById("help-modal");
const helpModalCloseBtn = document.getElementById("help-modal-close-btn");
const toastNotificationsWrapper = document.getElementById("toast-notifications-wrapper");
const canvas = document.getElementById("visualizer-canvas");
const canvasCtx = canvas.getContext("2d");
const cssEqFallback = document.getElementById("css-eq-fallback");

// --- 5. AUDIO ROUTING GRAPH CONSTRUCTOR ---
function initAudioGraph() {
    if (audioCtx) return;

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();

        // 1. Media Element source nodes
        sourceA = audioCtx.createMediaElementSource(audioA);
        sourceB = audioCtx.createMediaElementSource(audioB);

        // 2. Individual Gain nodes (Crossfade)
        gainA = audioCtx.createGain();
        gainB = audioCtx.createGain();
        
        // Default starts
        gainA.gain.value = 1.0;
        gainB.gain.value = 0.0;

        sourceA.connect(gainA);
        sourceB.connect(gainB);

        // Connect both source gain outputs to central EQ chain
        let lastNode = audioCtx.createGain(); // Intermediate node
        gainA.connect(lastNode);
        gainB.connect(lastNode);

        // 3. 10-Band EQ filters connected in series
        eqFilters = [];
        eqBands.forEach(freq => {
            const filter = audioCtx.createBiquadFilter();
            filter.type = "peaking";
            filter.frequency.value = freq;
            filter.Q.value = 1.414;
            filter.gain.value = 0; // Flat startup
            eqFilters.push(filter);
            
            lastNode.connect(filter);
            lastNode = filter;
        });

        // 4. Bass Boost Filter (Low shelf)
        bassBoostFilter = audioCtx.createBiquadFilter();
        bassBoostFilter.type = "lowshelf";
        bassBoostFilter.frequency.value = 80;
        bassBoostFilter.gain.value = isBassBoostActive ? 6.0 : 0.0;
        lastNode.connect(bassBoostFilter);
        lastNode = bassBoostFilter;

        // 5. Stereo Panner Node
        panner = audioCtx.createStereoPanner();
        panner.pan.value = 0.0;
        lastNode.connect(panner);
        lastNode = panner;

        // 6. Dynamics Normalizer Compressor
        compressor = audioCtx.createDynamicsCompressor();
        // Soft limiting compressor settings
        compressor.threshold.value = -12;
        compressor.knee.value = 30;
        compressor.ratio.value = isNormalizationActive ? 4 : 1; // Bypass compression if normalization disabled
        compressor.attack.value = 0.03;
        compressor.release.value = 0.08;
        
        lastNode.connect(compressor);
        lastNode = compressor;

        // 7. Master volume gain node
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 1.0;
        lastNode.connect(masterGain);
        lastNode = masterGain;

        // 8. Analyzer node for visualizers
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        
        lastNode.connect(analyser);
        analyser.connect(audioCtx.destination);

        // Render sliders in HTML settings
        renderEQBandsSliders();
        resizeVisualizerCanvas();
        window.addEventListener("resize", resizeVisualizerCanvas);

    } catch (e) {
        console.warn("AudioContext init failed. Visualizers switched to CSS fallback.", e);
        useCssVisualizer = true;
    }
}

// Render EQ Band Sliders
function renderEQBandsSliders() {
    eqSlidersContainer.innerHTML = "";
    eqBands.forEach((freq, idx) => {
        const sliderBand = document.createElement("div");
        sliderBand.className = "eq-slider-band";
        
        const freqText = freq >= 1000 ? `${freq / 1000}k` : `${freq}`;
        const savedGain = eqFilters[idx] ? eqFilters[idx].gain.value : 0;

        sliderBand.innerHTML = `
            <span class="eq-db-lbl" id="eq-db-lbl-${idx}">${savedGain > 0 ? '+' : ''}${savedGain}</span>
            <input type="range" class="eq-band-slider" min="-12" max="12" step="1" value="${savedGain}" data-index="${idx}" aria-label="${freq}Hz EQ Band">
            <span class="eq-freq-lbl">${freqText}</span>
        `;
        
        sliderBand.querySelector("input").addEventListener("input", (e) => {
            const gainVal = parseFloat(e.target.value);
            setEQFilterGain(idx, gainVal);
        });

        eqSlidersContainer.appendChild(sliderBand);
    });
}

function setEQFilterGain(index, gain) {
    if (eqFilters[index]) {
        eqFilters[index].gain.value = gain;
        const dbLbl = document.getElementById(`eq-db-lbl-${index}`);
        if (dbLbl) dbLbl.textContent = `${gain > 0 ? '+' : ''}${gain}`;
        activePreset = "custom";
        eqPresetSelect.value = "custom";
        saveStateToLocalStorage();
    }
}

function setEQPreset(presetName) {
    activePreset = presetName;
    const gains = eqPresets[presetName] || eqPresets.flat;
    
    gains.forEach((gain, idx) => {
        if (eqFilters[idx]) {
            eqFilters[idx].gain.value = gain;
            const dbSlider = document.querySelector(`.eq-band-slider[data-index="${idx}"]`);
            if (dbSlider) dbSlider.value = gain;
            const dbLbl = document.getElementById(`eq-db-lbl-${idx}`);
            if (dbLbl) dbLbl.textContent = `${gain > 0 ? '+' : ''}${gain}`;
        }
    });
    saveStateToLocalStorage();
}

// Load configurations from Local Storage
function initLocalStorage() {
    // Theme
    const savedTheme = localStorage.getItem("nandify_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    settingsThemeToggle.classList.toggle("active", savedTheme === "dark");

    // Profile Username
    const savedUsername = localStorage.getItem("nandify_username") || "Guest User";
    usernameDisplay.textContent = savedUsername;
    settingsUsername.value = savedUsername;

    // Volume
    const savedVol = localStorage.getItem("nandify_volume");
    lastVolume = savedVol ? parseFloat(savedVol) : 0.8;
    settingsDefaultVol.value = lastVolume;
    const savedMute = localStorage.getItem("nandify_muted") === "true";
    isMuted = savedMute;
    activeAudio.muted = isMuted;

    // Speed
    const savedSpeed = localStorage.getItem("nandify_speed");
    playbackSpeed = savedSpeed ? parseFloat(savedSpeed) : 1.0;

    // Crossfade Duration
    const savedCrossfade = localStorage.getItem("nandify_crossfade");
    crossfadeDuration = savedCrossfade ? parseInt(savedCrossfade) : 3;
    settingsCrossfadeSlider.value = crossfadeDuration;
    crossfadeDurationLbl.textContent = `${crossfadeDuration}s`;

    // Gapless Mode
    const savedGapless = localStorage.getItem("nandify_gapless") === "true";
    isGapless = savedGapless;
    settingsGaplessToggle.classList.toggle("active", isGapless);

    // Auto theme
    const savedAutoTheme = localStorage.getItem("nandify_auto_theme") === "true";
    settingsAutoThemeToggle.classList.toggle("active", savedAutoTheme);
    if (savedAutoTheme) applySystemAutoTheme();

    // Visualizer selection
    visualizerType = localStorage.getItem("nandify_visualizer_type") || "bars";
    settingsVisualizerSelect.value = visualizerType;
    visualizerModeDesc.textContent = `${visualizerType.toUpperCase()} Mode`;

    // Normalize
    const savedNormalize = localStorage.getItem("nandify_normalization") !== "false";
    isNormalizationActive = savedNormalize;
    eqNormalizationToggle.classList.toggle("active", isNormalizationActive);

    // Bass Boost
    const savedBassBoost = localStorage.getItem("nandify_bass_boost") === "true";
    isBassBoostActive = savedBassBoost;
    eqBassBoostToggle.classList.toggle("active", isBassBoostActive);

    // Favorites
    const savedFavs = localStorage.getItem("nandify_favorites");
    favorites = savedFavs ? JSON.parse(savedFavs) : [];

    // History
    const savedRecent = localStorage.getItem("nandify_recently_played");
    recentlyPlayed = savedRecent ? JSON.parse(savedRecent) : [];

    // Repeat/Shuffle
    repeatMode = localStorage.getItem("nandify_repeat_mode") || "all";
    updateRepeatModeUI();
    isShuffle = localStorage.getItem("nandify_shuffle_mode") === "true";
    updateShuffleUI();

    // Queue
    const savedQueue = localStorage.getItem("nandify_queue");
    if (savedQueue) {
        const queueIds = JSON.parse(savedQueue);
        queue = queueIds.map(id => tracks.find(t => t.id === id)).filter(Boolean);
    }

    // Playlists
    const savedPlaylists = localStorage.getItem("nandify_custom_playlists");
    customPlaylists = savedPlaylists ? JSON.parse(savedPlaylists) : {};

    // User Statistics records load
    statsTotalPlays = parseInt(localStorage.getItem("nandify_stats_total_plays") || "0");
    statsListeningSeconds = parseInt(localStorage.getItem("nandify_stats_listening_seconds") || "0");
    statsStreak = parseInt(localStorage.getItem("nandify_stats_streak") || "1");
    statsLastPlayDate = localStorage.getItem("nandify_stats_last_date") || "";
    
    const savedWeekly = localStorage.getItem("nandify_stats_weekly_minutes");
    statsWeeklyMinutes = savedWeekly ? JSON.parse(savedWeekly) : [0, 0, 0, 0, 0, 0, 0];

    // Current index
    const savedIndex = localStorage.getItem("nandify_current_track_index");
    if (savedIndex !== null) {
        currentTrackIndex = parseInt(savedIndex);
        if (currentTrackIndex < 0 || currentTrackIndex >= tracks.length) {
            currentTrackIndex = 0;
        }
    }
}

function saveStateToLocalStorage() {
    localStorage.setItem("nandify_volume", lastVolume.toString());
    localStorage.setItem("nandify_muted", isMuted.toString());
    localStorage.setItem("nandify_speed", playbackSpeed.toString());
    localStorage.setItem("nandify_crossfade", crossfadeDuration.toString());
    localStorage.setItem("nandify_gapless", isGapless.toString());
    localStorage.setItem("nandify_visualizer_type", visualizerType);
    localStorage.setItem("nandify_normalization", isNormalizationActive.toString());
    localStorage.setItem("nandify_bass_boost", isBassBoostActive.toString());
    localStorage.setItem("nandify_favorites", JSON.stringify(favorites));
    localStorage.setItem("nandify_recently_played", JSON.stringify(recentlyPlayed));
    localStorage.setItem("nandify_repeat_mode", repeatMode);
    localStorage.setItem("nandify_shuffle_mode", isShuffle.toString());
    localStorage.setItem("nandify_current_track_index", currentTrackIndex.toString());
    localStorage.setItem("nandify_queue", JSON.stringify(queue.map(t => t.id)));
    localStorage.setItem("nandify_custom_playlists", JSON.stringify(customPlaylists));
    
    // EQ filters gains
    if (eqFilters.length > 0) {
        const gains = eqFilters.map(f => f.gain.value);
        localStorage.setItem("nandify_eq_gains", JSON.stringify(gains));
        localStorage.setItem("nandify_eq_preset", activePreset);
    }
    
    // Stats
    localStorage.setItem("nandify_stats_total_plays", statsTotalPlays.toString());
    localStorage.setItem("nandify_stats_listening_seconds", statsListeningSeconds.toString());
    localStorage.setItem("nandify_stats_streak", statsStreak.toString());
    localStorage.setItem("nandify_stats_last_date", statsLastPlayDate);
    localStorage.setItem("nandify_stats_weekly_minutes", JSON.stringify(statsWeeklyMinutes));
}

// Apply browser system auto theme matching
function applySystemAutoTheme() {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = prefersDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    settingsThemeToggle.classList.toggle("active", theme === "dark");
}

// --- 6. ROUTER VIEW PANELS SYSTEM ---
function setupViewRouter() {
    const triggers = [
        { btn: navHome, view: "home", filter: null },
        { btn: navBrowse, view: "browse", filter: "all" },
        { btn: navAll, view: "browse", filter: "all" },
        { btn: navTelugu, view: "browse", filter: "telugu" },
        { btn: navHindi, view: "browse", filter: "hindi" },
        { btn: navEnglish, view: "browse", filter: "english" },
        { btn: navFavorites, view: "browse", filter: "favorites" },
        { btn: navRecent, view: "browse", filter: "recent" },
        { btn: navStats, view: "stats", filter: null },
        { btn: navSettings, view: "settings", filter: null }
    ];

    triggers.forEach(t => {
        t.btn.addEventListener("click", () => {
            setView(t.view, t.filter);
            closeMobileSidebar();
        });
    });

    // Theme Toggle click handlers
    const toggleThemeFunc = () => {
        const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("nandify_theme", theme);
        settingsThemeToggle.classList.toggle("active", theme === "dark");
        showToast(`Theme set to ${theme === "dark" ? "Dark" : "Light"} mode`, "info");
    };
    themeToggleBtn.addEventListener("click", toggleThemeFunc);
    mobileThemeToggleBtn.addEventListener("click", toggleThemeFunc);

    // Profile/Notification toggles
    profileTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle("hidden");
        notifDropdown.classList.add("hidden");
    });
    
    notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle("hidden");
        profileDropdown.classList.add("hidden");
        notifBtn.querySelector(".notif-badge").style.display = "none";
    });

    document.addEventListener("click", () => {
        profileDropdown.classList.add("hidden");
        notifDropdown.classList.add("hidden");
    });
}

function setView(view, filter = null) {
    currentView = view;
    if (filter) currentFilter = filter;

    document.querySelectorAll(".sidebar .nav-item").forEach(item => item.classList.remove("active"));
    
    if (view === "home") navHome.classList.add("active");
    else if (view === "stats") navStats.classList.add("active");
    else if (view === "settings") navSettings.classList.add("active");
    else if (view === "browse") {
        if (filter === "all") navAll.classList.add("active");
        else if (filter === "telugu") navTelugu.classList.add("active");
        else if (filter === "hindi") navHindi.classList.add("active");
        else if (filter === "english") navEnglish.classList.add("active");
        else if (filter === "favorites") navFavorites.classList.add("active");
        else if (filter === "recent") navRecent.classList.add("active");
        else if (filter && filter.startsWith("playlist_")) {
            // Built-in featured playlists highlights
            const plName = filter.replace("playlist_", "");
            const featEl = document.getElementById(`nav-pl-${plName.toLowerCase()}`);
            if (featEl) featEl.classList.add("active");
            else {
                // Custom playlists highlight
                const customEl = document.getElementById(`pl-nav-${plName}`);
                if (customEl) customEl.classList.add("active");
            }
        }
    }

    panelHome.classList.toggle("hidden", view !== "home");
    panelBrowse.classList.toggle("hidden", view !== "browse");
    panelStats.classList.toggle("hidden", view !== "stats");
    panelSettings.classList.toggle("hidden", view !== "settings");

    if (view === "browse") {
        updatePlaylistView();
    } else if (view === "stats") {
        renderStatisticsDashboard();
    }
}

// --- 7. HOME CAROUSELS RENDERING ---
function renderHomePanels() {
    const featuredTrack = tracks[0]; // Dream Waves
    const bannerTitle = document.getElementById("banner-title");
    const bannerArtist = document.getElementById("banner-artist");
    const bannerImg = document.getElementById("banner-img");
    const bannerPlayAction = document.getElementById("banner-play-action");
    const bannerFavAction = document.getElementById("banner-fav-action");

    bannerTitle.textContent = featuredTrack.title;
    bannerArtist.textContent = featuredTrack.artist;
    bannerImg.src = featuredTrack.cover;

    bannerPlayAction.onclick = () => {
        loadTrack(0, true);
    };

    const updateBannerFavBtn = () => {
        if (favorites.includes(featuredTrack.id)) {
            bannerFavAction.innerHTML = `<i class="fa-solid fa-heart" style="color:var(--color-secondary)"></i> Favorited`;
        } else {
            bannerFavAction.innerHTML = `<i class="fa-regular fa-heart"></i> Add to Favorites`;
        }
    };
    updateBannerFavBtn();
    bannerFavAction.onclick = () => {
        toggleFavorite(featuredTrack.id);
        updateBannerFavBtn();
    };

    // Category Grid triggers
    document.querySelectorAll(".category-card").forEach(card => {
        card.onclick = () => {
            const filter = card.getAttribute("data-filter");
            const cat = card.getAttribute("data-category");
            if (filter) {
                setView("browse", filter);
            } else if (cat) {
                setView("browse", "all");
                searchQuery = cat;
                searchInput.value = cat;
                searchClearBtn.classList.remove("hidden");
                updatePlaylistView();
            }
        };
    });

    // Trending Carousel (IDs 5 to 14)
    const trendingCarousel = document.getElementById("trending-carousel");
    trendingCarousel.innerHTML = "";
    tracks.slice(4, 14).forEach(t => {
        trendingCarousel.appendChild(createSongCard(t));
    });

    // Recommended Carousel (IDs 22 to 32)
    const recommendedCarousel = document.getElementById("recommended-carousel");
    recommendedCarousel.innerHTML = "";
    tracks.slice(21, 31).forEach(t => {
        recommendedCarousel.appendChild(createSongCard(t));
    });

    document.getElementById("view-all-trending").onclick = () => setView("browse", "all");
    document.getElementById("view-all-recommended").onclick = () => setView("browse", "all");
}

function createSongCard(track) {
    const card = document.createElement("div");
    card.className = "song-card glass";
    card.setAttribute("data-id", track.id);
    if (isPlaying && tracks[currentTrackIndex].id === track.id) {
        card.classList.add("playing-card");
    }

    const isFav = favorites.includes(track.id);
    const favClass = isFav ? "fa-solid fa-heart card-fav-btn favorited" : "fa-regular fa-heart card-fav-btn";

    card.innerHTML = `
        <div class="card-art-wrap">
            <img src="${track.cover}" alt="cover" class="card-art-img">
            <div class="card-play-overlay">
                <i class="fa-solid fa-play"></i>
            </div>
        </div>
        <div class="card-meta">
            <div class="card-title">${track.title}</div>
            <div class="card-artist">${track.artist}</div>
        </div>
        <div class="card-footer">
            <span class="card-badge">${track.language}</span>
            <div style="display:flex; align-items:center; gap:8px;">
                <button class="card-fav-action" aria-label="Favorite"><i class="${favClass}"></i></button>
                <button class="card-options-action" aria-label="Options"><i class="fa-solid fa-ellipsis-vertical"></i></button>
            </div>
        </div>
    `;

    card.querySelector(".card-art-wrap").addEventListener("click", () => {
        const index = tracks.findIndex(t => t.id === track.id);
        loadTrack(index, true);
    });

    card.querySelector(".card-fav-action").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(track.id);
        const favIcon = card.querySelector(".card-fav-action i");
        favIcon.className = favorites.includes(track.id) ? "fa-solid fa-heart card-fav-btn favorited" : "fa-regular fa-heart card-fav-btn";
    });

    card.querySelector(".card-options-action").addEventListener("click", (e) => {
        e.stopPropagation();
        openOptionsMenu(e, track);
    });

    return card;
}

// --- 8. MUSIC BROWSE PLAYLIST RENDERERS & BATCH CHECKS ---
function updatePlaylistView() {
    playlistGridContainer.innerHTML = "";
    playlistTbody.innerHTML = "";
    selectedSongIds = [];
    playlistSelectAll.checked = false;
    updateBatchActionBar();

    const plName = currentFilter.replace("playlist_", "");
    const isCustomPlaylist = currentFilter.startsWith("playlist_") && customPlaylists[plName] !== undefined;

    let list = [...tracks];

    // Filter type selections
    if (currentFilter === "telugu") {
        list = tracks.filter(t => t.language === "Telugu");
        browseTitleText.textContent = "Telugu Tracks";
    } else if (currentFilter === "hindi") {
        list = tracks.filter(t => t.language === "Hindi");
        browseTitleText.textContent = "Hindi Tracks";
    } else if (currentFilter === "english") {
        list = tracks.filter(t => t.language === "English");
        browseTitleText.textContent = "English Tracks";
    } else if (currentFilter === "favorites") {
        list = tracks.filter(t => favorites.includes(t.id));
        browseTitleText.textContent = "My Favorites ❤️";
    } else if (currentFilter === "recent") {
        const sortedIds = recentlyPlayed.map(r => r.trackId);
        list = [];
        sortedIds.forEach(id => {
            const tr = tracks.find(t => t.id === id);
            if (tr && !list.includes(tr)) list.push(tr);
        });
        browseTitleText.textContent = "Recently Played History";
    } else if (currentFilter.startsWith("playlist_")) {
        const plName = currentFilter.replace("playlist_", "");
        const plIds = featuredPlaylists[plName] || customPlaylists[plName] || [];
        list = tracks.filter(t => plIds.includes(t.id));
        browseTitleText.textContent = `Playlist: ${plName}`;
    } else {
        browseTitleText.textContent = "All Songs";
    }

    // Dynamic Search Filter
    if (searchQuery.trim() !== "") {
        list = list.filter(t => 
            t.title.toLowerCase().includes(searchQuery) ||
            t.artist.toLowerCase().includes(searchQuery) ||
            t.album.toLowerCase().includes(searchQuery) ||
            t.language.toLowerCase().includes(searchQuery)
        );
    }

    // Settings Dropdowns Sorting
    const sortVal = document.getElementById("browse-sort-select").value;
    if (sortVal === "name") {
        list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortVal === "artist") {
        list.sort((a, b) => a.artist.localeCompare(b.artist));
    } else if (sortVal === "duration") {
        list.sort((a, b) => timeToSeconds(a.duration) - timeToSeconds(b.duration));
    } else if (sortVal === "added") {
        list.sort((a, b) => b.added - a.added);
    } else if (sortVal === "plays") {
        list.sort((a, b) => b.plays - a.plays);
    }

    // Filtering selectors
    const artistFilter = document.getElementById("browse-filter-artist").value;
    if (artistFilter !== "all") {
        list = list.filter(t => t.artist === artistFilter);
    }

    const durFilter = document.getElementById("browse-filter-duration").value;
    if (durFilter !== "all") {
        list = list.filter(t => {
            const s = timeToSeconds(t.duration);
            if (durFilter === "short") return s < 240;
            if (durFilter === "medium") return s >= 240 && s <= 300;
            if (durFilter === "long") return s > 300;
            return true;
        });
    }

    browseCountText.textContent = `${list.length} tracks available`;

    if (list.length === 0) {
        browseEmptyView.classList.remove("hidden");
        playlistGridContainer.classList.add("hidden");
        playlistTableContainer.classList.add("hidden");
        return;
    }

    browseEmptyView.classList.add("hidden");

    if (isGridView) {
        playlistGridContainer.classList.remove("hidden");
        playlistTableContainer.classList.add("hidden");
        list.forEach(t => {
            playlistGridContainer.appendChild(createSongCard(t));
        });
    } else {
        playlistGridContainer.classList.add("hidden");
        playlistTableContainer.classList.remove("hidden");

        list.forEach((track, idx) => {
            const tr = document.createElement("tr");
            tr.setAttribute("data-id", track.id);
            if (isCustomPlaylist) {
                tr.setAttribute("draggable", "true");
            }
            
            if (track.id === tracks[currentTrackIndex].id) {
                tr.className = "playing-row";
            }

            const isFav = favorites.includes(track.id);
            const favIconClass = isFav ? "fa-solid fa-heart table-fav-btn favorited" : "fa-regular fa-heart table-fav-btn";

            const displayTitle = highlightMatches(track.title, searchQuery);
            const displayArtist = highlightMatches(track.artist, searchQuery);
            const displayAlbum = highlightMatches(track.album, searchQuery);

            tr.innerHTML = `
                <td class="col-select"><input type="checkbox" class="row-selector-chk" data-id="${track.id}" aria-label="Select row"></td>
                <td class="col-index track-index-col">${idx + 1}</td>
                <td class="col-title">
                    <div class="track-details-cell">
                        <img src="${track.cover}" class="track-table-art" alt="art">
                        <div class="track-table-name-wrap">
                            <div class="track-table-title">${displayTitle}</div>
                            <div class="track-table-artist">${displayArtist}</div>
                        </div>
                    </div>
                </td>
                <td class="col-album">
                    <div class="track-table-album">${displayAlbum}</div>
                </td>
                <td class="col-lang">
                    <span class="card-badge">${track.language}</span>
                </td>
                <td class="col-dur track-table-duration">${track.duration}</td>
                <td class="col-actions">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <button class="table-fav-action" aria-label="Favorite"><i class="${favIconClass}"></i></button>
                        <button class="table-options-action" aria-label="Options"><i class="fa-solid fa-ellipsis-vertical"></i></button>
                    </div>
                </td>
            `;

            // Row checkbox toggle
            const chk = tr.querySelector(".row-selector-chk");
            chk.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleRowSelection(track.id, chk.checked);
            });

            // Standard clicks
            tr.addEventListener("click", (e) => {
                if (e.target.closest(".table-fav-action")) {
                    e.stopPropagation();
                    toggleFavorite(track.id);
                } else if (e.target.closest(".table-options-action")) {
                    e.stopPropagation();
                    openOptionsMenu(e, track);
                } else if (e.target.closest(".row-selector-chk") || e.target.closest("input")) {
                    // Handled above
                } else {
                    const databaseIdx = tracks.findIndex(t => t.id === track.id);
                    loadTrack(databaseIdx, true);
                }
            });

            // Drag and drop sorting playlist rows (Only for custom playlists)
            if (isCustomPlaylist) {
                tr.addEventListener("dragstart", (e) => {
                    dragSourceIndex = idx;
                    dragSourcePlaylistName = plName;
                    tr.classList.add("dragging-row");
                    e.dataTransfer.effectAllowed = "move";
                });

                tr.addEventListener("dragover", (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                });

                tr.addEventListener("drop", (e) => {
                    e.preventDefault();
                    const targetIndex = idx;
                    
                    if (dragSourceIndex !== null && dragSourceIndex !== targetIndex && dragSourcePlaylistName === plName) {
                        const playlistTrackIds = customPlaylists[plName];
                        if (playlistTrackIds) {
                            const draggedId = playlistTrackIds[dragSourceIndex];
                            playlistTrackIds.splice(dragSourceIndex, 1);
                            playlistTrackIds.splice(targetIndex, 0, draggedId);
                            
                            saveStateToLocalStorage();
                            updatePlaylistView();
                            showToast("Playlist reordered", "info");
                        }
                    }
                });

                tr.addEventListener("dragend", () => {
                    tr.classList.remove("dragging-row");
                    dragSourceIndex = null;
                    dragSourcePlaylistName = null;
                });
            }

            playlistTbody.appendChild(tr);
        });
    }
}

// Populate artist dropdown filters
function updateArtistFilters() {
    const artistSelect = document.getElementById("browse-filter-artist");
    artistSelect.innerHTML = `<option value="all">All Artists</option>`;
    // Unique sorted list of artists
    const uniqueArtists = [...new Set(tracks.map(t => t.artist))].sort();
    uniqueArtists.forEach(art => {
        artistSelect.innerHTML += `<option value="${art}">${art}</option>`;
    });
}

// Sort/Filter listeners
document.getElementById("browse-sort-select").addEventListener("change", updatePlaylistView);
document.getElementById("browse-filter-artist").addEventListener("change", updatePlaylistView);
document.getElementById("browse-filter-duration").addEventListener("change", updatePlaylistView);

viewModeGrid.addEventListener("click", () => {
    isGridView = true;
    viewModeGrid.classList.add("active");
    viewModeList.classList.remove("active");
    updatePlaylistView();
});

viewModeList.addEventListener("click", () => {
    isGridView = false;
    viewModeGrid.classList.remove("active");
    viewModeList.classList.add("active");
    updatePlaylistView();
});

// Multi select batch operations
playlistSelectAll.addEventListener("change", (e) => {
    const checked = e.target.checked;
    document.querySelectorAll(".row-selector-chk").forEach(chk => {
        chk.checked = checked;
        const trackId = parseInt(chk.getAttribute("data-id"));
        toggleRowSelection(trackId, checked, false);
    });
    updateBatchActionBar();
});

function toggleRowSelection(trackId, selected, updateUI = true) {
    const index = selectedSongIds.indexOf(trackId);
    if (selected && index === -1) {
        selectedSongIds.push(trackId);
    } else if (!selected && index !== -1) {
        selectedSongIds.splice(index, 1);
    }
    if (updateUI) updateBatchActionBar();
}

function updateBatchActionBar() {
    batchCountText.textContent = `${selectedSongIds.length} items selected`;
    batchActionBar.classList.toggle("hidden", selectedSongIds.length === 0);
}

// Batch Actions clicks
batchClearBtn.addEventListener("click", () => {
    selectedSongIds = [];
    playlistSelectAll.checked = false;
    document.querySelectorAll(".row-selector-chk").forEach(chk => chk.checked = false);
    updateBatchActionBar();
});

batchPlayAction.addEventListener("click", () => {
    if (selectedSongIds.length > 0) {
        queue = selectedSongIds.map(id => tracks.find(t => t.id === id)).filter(Boolean);
        selectedSongIds = [];
        updateBatchActionBar();
        playlistSelectAll.checked = false;
        updateQueueListDrawer();
        nextTrack(); // play first item
    }
});

batchQueueAction.addEventListener("click", () => {
    if (selectedSongIds.length > 0) {
        selectedSongIds.forEach(id => {
            const track = tracks.find(t => t.id === id);
            if (track) queue.push(track);
        });
        showToast(`Added ${selectedSongIds.length} songs to Queue`, "info");
        selectedSongIds = [];
        updateBatchActionBar();
        playlistSelectAll.checked = false;
        updateQueueListDrawer();
        saveStateToLocalStorage();
    }
});

batchFavAction.addEventListener("click", () => {
    if (selectedSongIds.length > 0) {
        selectedSongIds.forEach(id => {
            if (!favorites.includes(id)) {
                favorites.push(id);
            }
        });
        showToast(`Added ${selectedSongIds.length} songs to Favorites`, "favorite");
        selectedSongIds = [];
        updateBatchActionBar();
        playlistSelectAll.checked = false;
        saveStateToLocalStorage();
        updatePlaylistView();
        updateFavoritesBadgeCount();
        updateHighlights();
    }
});

batchPlaylistAction.addEventListener("click", () => {
    const plNames = Object.keys(customPlaylists);
    if (plNames.length === 0) {
        alert("No custom playlists available. Create one first!");
        return;
    }
    const choice = prompt(`Add to playlist:\nChoices: ${plNames.join(", ")}`);
    if (choice && customPlaylists[choice.trim()]) {
        const plList = customPlaylists[choice.trim()];
        let addedCount = 0;
        selectedSongIds.forEach(id => {
            if (!plList.includes(id)) {
                plList.push(id);
                addedCount++;
            }
        });
        showToast(`Added ${addedCount} songs to playlist "${choice.trim()}"`, "info");
        selectedSongIds = [];
        updateBatchActionBar();
        playlistSelectAll.checked = false;
        saveStateToLocalStorage();
    }
});

// --- 9. MUSIC PLAYER CONTROLLER (DUAL AUDIO CROSSFADE & TIMERS) ---
function cancelCrossfade() {
    if (crossfadeIntervalId) {
        clearInterval(crossfadeIntervalId);
        crossfadeIntervalId = null;
    }
    if (inactiveAudio) {
        try {
            inactiveAudio.pause();
            inactiveAudio.currentTime = 0;
        } catch (e) {
            console.warn("Failed to pause inactive audio:", e);
        }
    }
    delete audioA.dataset.crossfading;
    delete audioB.dataset.crossfading;
    
    // Reset gain nodes to represent active playing track only
    if (gainA && gainB) {
        if (activeAudio === audioA) {
            gainA.gain.value = 1.0;
            gainB.gain.value = 0.0;
        } else {
            gainB.gain.value = 1.0;
            gainA.gain.value = 0.0;
        }
    }
}

function loadTrack(index, playImmediately = true) {
    if (index < 0 || index >= tracks.length) return;
    
    cancelCrossfade();
    
    currentTrackIndex = index;
    const track = tracks[currentTrackIndex];
    
    showAudioBufferSpinner(true);
    
    // Web Audio contextual initializes
    initAudioGraph();
    
    // Prepare active target element loading
    activeAudio.src = track.audio;
    activeAudio.load();
    activeAudio.playbackRate = playbackSpeed;

    // Volume sets
    if (gainA && gainB) {
        if (activeAudio === audioA) {
            gainA.gain.value = 1.0;
            gainB.gain.value = 0.0;
        } else {
            gainB.gain.value = 1.0;
            gainA.gain.value = 0.0;
        }
    }

    // UI Updates
    playerAlbumCover.src = track.cover;
    playerAlbumCover.alt = `${track.title} - ${track.artist}`;
    playerTrackTitle.textContent = track.title;
    playerTrackArtist.textContent = track.artist;
    playerAlbumCover.classList.remove("playing-art");

    playerCurrentTime.textContent = "00:00";
    seekBarFill.style.width = "0%";
    seekBarKnob.style.left = "0%";
    
    playerFavoriteBtn.classList.toggle("favorited", favorites.includes(track.id));
    updateHighlights();
    loadTimedLyrics(track.lyrics);
    updateQueueActiveTrackCard();
    saveStateToLocalStorage();

    if (playImmediately) {
        playTrack();
        showToast(`Now Playing: ${track.title}`, "nowplaying");
    } else {
        pauseTrack();
        showAudioBufferSpinner(false);
    }
}

function playTrack() {
    isPlaying = true;
    
    if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    
    activeAudio.play().then(() => {
        playerPlayBtn.querySelector(".player-play-icon").classList.add("hidden");
        playerPlayBtn.querySelector(".player-pause-icon").classList.remove("hidden");
        playerAlbumCover.classList.add("playing-art");
        
        // Start Canvas drawing Loop
        if (!useCssVisualizer) {
            drawCanvasVisualizerBars();
        } else {
            cssEqFallback.classList.remove("hidden");
            canvas.classList.add("hidden");
        }

        // Stats Plays Counter
        statsTotalPlays++;
        recordTrackHistory(tracks[currentTrackIndex].id);
        incrementStreakOnDate();
        tracks[currentTrackIndex].plays++;
        
        showAudioBufferSpinner(false);
        saveStateToLocalStorage();
    }).catch(err => {
        console.warn("Audio element failed to play:", err);
        pauseTrack();
        showAudioBufferSpinner(false);
    });
}
function pauseTrack() {
    isPlaying = false;
    cancelCrossfade();
    activeAudio.pause();
    
    playerPlayBtn.querySelector(".player-play-icon").classList.remove("hidden");
    playerPlayBtn.querySelector(".player-pause-icon").classList.add("hidden");
    playerAlbumCover.classList.remove("playing-art");
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    cssEqFallback.classList.add("hidden");
}

function nextTrack() {
    if (queue.length > 0) {
        const nextFromQueue = queue.shift();
        updateQueueListDrawer();
        saveStateToLocalStorage();
        
        const databaseIdx = tracks.findIndex(t => t.id === nextFromQueue.id);
        if (databaseIdx !== -1) {
            loadTrack(databaseIdx, true);
            return;
        }
    }

    let nextIndex = currentTrackIndex + 1;
    if (isShuffle) {
        nextIndex = Math.floor(Math.random() * tracks.length);
    } else {
        if (nextIndex >= tracks.length) {
            nextIndex = 0;
        }
    }
    loadTrack(nextIndex, true);
}

function prevTrack() {
    if (activeAudio.currentTime > 3) {
        restartTrack();
        return;
    }
    
    let prevIndex = currentTrackIndex - 1;
    if (isShuffle) {
        prevIndex = Math.floor(Math.random() * tracks.length);
    } else {
        if (prevIndex < 0) {
            prevIndex = tracks.length - 1;
        }
    }
    loadTrack(prevIndex, true);
}

function restartTrack() {
    activeAudio.currentTime = 0;
    updateSeekProgressUI();
    if (isPlaying) activeAudio.play();
    showToast("Track restarted", "info");
}

// Custom Drag and click seek position updating
function setupSliders() {
    const handleProgressChange = (e) => {
        const rect = seekBarTrack.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        let pct = (clientX - rect.left) / rect.width;
        pct = Math.max(0, Math.min(1, pct));
        
        seekBarFill.style.width = `${pct * 100}%`;
        seekBarKnob.style.left = `${pct * 100}%`;
        
        if (activeAudio.duration) {
            playerCurrentTime.textContent = formatTime(pct * activeAudio.duration);
        }
        return pct;
    };

    playerProgressBarContainer.addEventListener("mousedown", (e) => {
        const pct = handleProgressChange(e);
        
        const moveHandler = (moveEvent) => {
            handleProgressChange(moveEvent);
        };
        
        const upHandler = (upEvent) => {
            const finalPct = handleProgressChange(upEvent);
            if (activeAudio.duration) {
                activeAudio.currentTime = finalPct * activeAudio.duration;
            }
            document.removeEventListener("mousemove", moveHandler);
            document.removeEventListener("mouseup", upHandler);
        };
        
        document.addEventListener("mousemove", moveHandler);
        document.addEventListener("mouseup", upHandler);
    });

    playerProgressBarContainer.addEventListener("touchstart", (e) => {
        const pct = handleProgressChange(e);
        
        const moveHandler = (moveEvent) => {
            handleProgressChange(moveEvent);
        };
        
        const upHandler = () => {
            const finalPct = parseFloat(seekBarFill.style.width) / 100;
            if (activeAudio.duration) {
                activeAudio.currentTime = finalPct * activeAudio.duration;
            }
            document.removeEventListener("touchmove", moveHandler);
            document.removeEventListener("touchend", upHandler);
        };
        
        document.addEventListener("touchmove", moveHandler);
        document.addEventListener("touchend", upHandler);
    });

    // Volume click/drag
    const handleVolumeChange = (e) => {
        const rect = playerVolumeTrack.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        let pct = (clientX - rect.left) / rect.width;
        pct = Math.max(0, Math.min(1, pct));
        
        setVolume(pct);
        return pct;
    };

    playerMuteBtn.addEventListener("click", toggleMute);

    playerVolumeSliderContainer.addEventListener("mousedown", (e) => {
        handleVolumeChange(e);
        const moveHandler = (moveEvent) => {
            handleVolumeChange(moveEvent);
        };
        const upHandler = () => {
            document.removeEventListener("mousemove", moveHandler);
            document.removeEventListener("mouseup", upHandler);
        };
        document.addEventListener("mousemove", moveHandler);
        document.addEventListener("mouseup", upHandler);
    });
}

function updateSeekProgressUI() {
    if (!activeAudio.duration) return;
    const pct = (activeAudio.currentTime / activeAudio.duration) * 100;
    seekBarFill.style.width = `${pct}%`;
    seekBarKnob.style.left = `${pct}%`;
    playerCurrentTime.textContent = formatTime(activeAudio.currentTime);
}

// Audio Normalizations volume setters
function setVolume(volume) {
    if (volume > 0) {
        isMuted = false;
        activeAudio.muted = false;
        lastVolume = volume;
    } else {
        isMuted = true;
        activeAudio.muted = true;
    }
    
    if (activeAudio) {
        activeAudio.volume = isMuted ? 0 : lastVolume;
    }
    
    // Sync Master volume gain node
    if (masterGain) {
        masterGain.gain.value = isMuted ? 0 : lastVolume;
    }

    const fillPct = isMuted ? 0 : lastVolume * 100;
    playerVolumeFill.style.width = `${fillPct}%`;
    playerVolumeKnob.style.left = `${fillPct}%`;
    
    updateVolumeIcon();
    saveStateToLocalStorage();
}

function toggleMute() {
    isMuted = !isMuted;
    activeAudio.muted = isMuted;
    
    if (masterGain) {
        masterGain.gain.value = isMuted ? 0 : lastVolume;
    }

    const fillPct = isMuted ? 0 : lastVolume * 100;
    playerVolumeFill.style.width = `${fillPct}%`;
    playerVolumeKnob.style.left = `${fillPct}%`;
    
    updateVolumeIcon();
    saveStateToLocalStorage();
    showToast(isMuted ? "Volume muted" : `Volume: ${Math.round(lastVolume * 100)}%`, "volume");
}

function updateVolumeIcon() {
    if (isMuted || activeAudio.volume === 0) {
        playerVolIcon.className = "fa-solid fa-volume-xmark";
    } else if (activeAudio.volume < 0.35) {
        playerVolIcon.className = "fa-solid fa-volume-off";
    } else if (activeAudio.volume < 0.75) {
        playerVolIcon.className = "fa-solid fa-volume-low";
    } else {
        playerVolIcon.className = "fa-solid fa-volume-high";
    }
}

// Real-time Audio crossfade triggers
function setupAudioEvents() {
    // Loop through check position for crossfading boundaries
    audioA.addEventListener("timeupdate", () => handleCrossfadeCheck(audioA));
    audioB.addEventListener("timeupdate", () => handleCrossfadeCheck(audioB));

    audioA.addEventListener("loadedmetadata", () => {
        if (activeAudio === audioA) playerTotalDuration.textContent = formatTime(audioA.duration);
        showAudioBufferSpinner(false);
    });

    audioB.addEventListener("loadedmetadata", () => {
        if (activeAudio === audioB) playerTotalDuration.textContent = formatTime(audioB.duration);
        showAudioBufferSpinner(false);
    });

    // Standard ends fallback (if crossfade off)
    audioA.addEventListener("ended", () => {
        if (activeAudio === audioA && !audioA.dataset.crossfading) handleTrackEnded();
    });
    audioB.addEventListener("ended", () => {
        if (activeAudio === audioB && !audioB.dataset.crossfading) handleTrackEnded();
    });

    // Buffering loading state triggers
    audioA.addEventListener("waiting", () => { if (activeAudio === audioA) showAudioBufferSpinner(true); });
    audioA.addEventListener("playing", () => { if (activeAudio === audioA) showAudioBufferSpinner(false); });
    audioB.addEventListener("waiting", () => { if (activeAudio === audioB) showAudioBufferSpinner(true); });
    audioB.addEventListener("playing", () => { if (activeAudio === audioB) showAudioBufferSpinner(false); });
}

function handleCrossfadeCheck(audioEl) {
    if (audioEl !== activeAudio || !isPlaying) return;

    // Track statistics total seconds
    statsListeningSeconds += 0.25; // approximated timeupdate step
    
    // Standard UI progress updates
    if (audioEl === activeAudio) {
        updateSeekProgressUI();
        syncLyricsDrawerWithPlayhead();
        // Emit floating notes particles
        if (particlesEnabled && Math.random() < 0.08) {
            emitFloatingMusicNote();
        }
    }

    // Trigger crossfade early
    if (crossfadeDuration > 0 && audioEl.duration) {
        const timeRemaining = audioEl.duration - audioEl.currentTime;
        if (timeRemaining <= crossfadeDuration && timeRemaining > 0.3 && !audioEl.dataset.crossfading) {
            audioEl.dataset.crossfading = "true";
            triggerCrossfadeTransition();
        }
    }
}

function triggerCrossfadeTransition() {
    console.log("[Crossfading] Initializing transition...");
    
    // Clear any active crossfade interval before starting a new one
    if (crossfadeIntervalId) {
        clearInterval(crossfadeIntervalId);
    }

    // Find next track
    let nextIdx = currentTrackIndex + 1;
    if (isShuffle) {
        nextIdx = Math.floor(Math.random() * tracks.length);
    } else {
        if (nextIdx >= tracks.length) nextIdx = 0;
    }

    if (queue.length > 0) {
        const nextFromQueue = queue.shift();
        updateQueueListDrawer();
        nextIdx = tracks.findIndex(t => t.id === nextFromQueue.id);
    }

    const nextTrackObj = tracks[nextIdx];
    currentTrackIndex = nextIdx;

    // Prepare Inactive elements source loading
    const oldActive = activeAudio;
    const oldInactive = inactiveAudio;

    oldInactive.src = nextTrackObj.audio;
    oldInactive.load();
    oldInactive.playbackRate = playbackSpeed;

    // Play next song
    oldInactive.play().then(() => {
        // Dynamic fades
        const steps = 30;
        const intervalTime = (crossfadeDuration * 1000) / steps;
        let step = 0;

        crossfadeIntervalId = setInterval(() => {
            step++;
            const pct = step / steps;

            if (gainA && gainB) {
                if (oldActive === audioA) {
                    // Fade A down, B up
                    gainA.gain.value = 1 - pct;
                    gainB.gain.value = pct;
                } else {
                    // Fade B down, A up
                    gainB.gain.value = 1 - pct;
                    gainA.gain.value = pct;
                }
            }

            if (step >= steps) {
                clearInterval(crossfadeIntervalId);
                crossfadeIntervalId = null;
                
                // Finalize swap
                oldActive.pause();
                oldActive.currentTime = 0;
                delete oldActive.dataset.crossfading;

                activeAudio = oldInactive;
                inactiveAudio = oldActive;

                // Sync controls
                playerAlbumCover.src = nextTrackObj.cover;
                playerTrackTitle.textContent = nextTrackObj.title;
                playerTrackArtist.textContent = nextTrackObj.artist;
                playerFavoriteBtn.classList.toggle("favorited", favorites.includes(nextTrackObj.id));
                
                updateHighlights();
                loadTimedLyrics(nextTrackObj.lyrics);
                updateQueueActiveTrackCard();
                saveStateToLocalStorage();
                
                showToast(`Now Playing: ${nextTrackObj.title}`, "nowplaying");
            }
        }, intervalTime);
    }).catch(err => {
        console.warn("Crossfade autoplay block:", err);
        // Fallback default load
        loadTrack(nextIdx, true);
    });
}

function handleTrackEnded() {
    delete activeAudio.dataset.crossfading;
    if (repeatMode === "one") {
        restartTrack();
    } else {
        nextTrack();
    }
}

// Playback Speed dropdown selection
function setPlaybackSpeed(speed) {
    playbackSpeed = speed;
    activeAudio.playbackRate = playbackSpeed;
    playerSpeedBtn.textContent = `${playbackSpeed}x`;
    
    document.querySelectorAll(".speed-option").forEach(opt => {
        const optSpeed = parseFloat(opt.getAttribute("data-speed"));
        opt.classList.toggle("active", optSpeed === playbackSpeed);
    });
    saveStateToLocalStorage();
}

function setupPlaybackControls() {
    playerPlayBtn.addEventListener("click", () => {
        if (isPlaying) pauseTrack();
        else playTrack();
    });

    playerNextBtn.addEventListener("click", nextTrack);
    playerPrevBtn.addEventListener("click", prevTrack);

    // Shuffle Toggle
    playerShuffleBtn.addEventListener("click", () => {
        isShuffle = !isShuffle;
        updateShuffleUI();
        saveStateToLocalStorage();
        showToast(`Shuffle Mode: ${isShuffle ? 'On' : 'Off'}`, "info");
    });

    // Repeat Mode
    playerRepeatBtn.addEventListener("click", () => {
        if (repeatMode === "all") repeatMode = "one";
        else if (repeatMode === "one") repeatMode = "none";
        else repeatMode = "all";
        
        updateRepeatModeUI();
        saveStateToLocalStorage();
        showToast(`Repeat Mode: ${repeatMode.toUpperCase()}`, "info");
    });

    // Favorite current
    playerFavoriteBtn.addEventListener("click", () => {
        const id = tracks[currentTrackIndex].id;
        toggleFavorite(id);
        playerFavoriteBtn.classList.toggle("favorited", favorites.includes(id));
    });

    // Speed dropdown trigger
    playerSpeedBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        speedDropdown.classList.toggle("hidden");
    });

    document.querySelectorAll(".speed-option").forEach(opt => {
        opt.addEventListener("click", () => {
            const speed = parseFloat(opt.getAttribute("data-speed"));
            setPlaybackSpeed(speed);
            speedDropdown.classList.add("hidden");
            showToast(`Playback Speed: ${speed}x`, "playbackspeed");
        });
    });

    document.addEventListener("click", () => {
        speedDropdown.classList.add("hidden");
    });
}

// --- 10. SLEEP TIMER CONTROLLER ---
function setupSleepTimer() {
    playerSleepBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        sleepDropdown.classList.toggle("hidden");
    });

    document.querySelectorAll(".sleep-option").forEach(opt => {
        opt.addEventListener("click", () => {
            const mins = parseInt(opt.getAttribute("data-timer"));
            startSleepTimer(mins);
            sleepDropdown.classList.add("hidden");
        });
    });

    document.addEventListener("click", () => {
        sleepDropdown.classList.add("hidden");
    });
}

function startSleepTimer(minutes) {
    if (sleepTimerId) {
        clearInterval(sleepTimerId);
        sleepTimerId = null;
    }

    if (minutes === 0) {
        sleepTimerTimeRemaining = 0;
        sleepTimerCountdown.classList.add("hidden");
        showToast("Sleep Timer cancelled", "info");
        return;
    }

    sleepTimerTimeRemaining = minutes * 60; // convert to seconds
    sleepTimerCountdown.textContent = `${minutes}m`;
    sleepTimerCountdown.classList.remove("hidden");
    
    showToast(`Sleep Timer set for ${minutes} minutes`, "info");

    sleepTimerId = setInterval(() => {
        sleepTimerTimeRemaining--;
        if (sleepTimerTimeRemaining <= 0) {
            clearInterval(sleepTimerId);
            sleepTimerId = null;
            triggerSleepTimerExpiry();
        } else {
            const minsLeft = Math.ceil(sleepTimerTimeRemaining / 60);
            sleepTimerCountdown.textContent = `${minsLeft}m`;
        }
    }, 1000);
}

function triggerSleepTimerExpiry() {
    console.log("[Sleep Timer] Expired. Fading volume...");
    showToast("Sleep Timer expired. Sleep well! 😴", "info");
    
    // Slow fade volume to 0 over 4 seconds
    const steps = 20;
    const initialVol = lastVolume;
    let step = 0;
    
    const fadeInt = setInterval(() => {
        step++;
        const val = (1 - step / steps) * initialVol;
        if (masterGain) masterGain.gain.value = val;
        else activeAudio.volume = val;
        
        if (step >= steps) {
            clearInterval(fadeInt);
            pauseTrack();
            // Restore volume
            setVolume(initialVol);
            sleepTimerCountdown.classList.add("hidden");
        }
    }, 200);
}

// --- 11. DYNAMIC CANVAS VISUALIZER (5 MODE PATTERNS) ---
function setupVisualizerSwitcher() {
    playerVisualBtn.addEventListener("click", () => {
        // Loop visualizer modes
        const modes = ["bars", "circular", "waveform", "radial", "particles"];
        let nextIdx = modes.indexOf(visualizerType) + 1;
        if (nextIdx >= modes.length) nextIdx = 0;
        
        visualizerType = modes[nextIdx];
        settingsVisualizerSelect.value = visualizerType;
        visualizerModeDesc.textContent = `${visualizerType.toUpperCase()} Mode`;
        saveStateToLocalStorage();
        showToast(`Visualizer: ${visualizerType.toUpperCase()}`, "info");
    });

    settingsVisualizerSelect.addEventListener("change", (e) => {
        visualizerType = e.target.value;
        visualizerModeDesc.textContent = `${visualizerType.toUpperCase()} Mode`;
        saveStateToLocalStorage();
    });
}

function resizeVisualizerCanvas() {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvasCtx.scale(dpr, dpr);
    
    // Populate particle visualizer particles
    visualizerParticles = [];
    for (let i = 0; i < 60; i++) {
        visualizerParticles.push({
            x: Math.random() * rect.width,
            y: Math.random() * rect.height,
            r: Math.random() * 4 + 1,
            vx: Math.random() * 1.5 - 0.75,
            vy: Math.random() * 1.5 - 0.75,
            color: `rgba(0, 240, 255, ${Math.random() * 0.4 + 0.2})`
        });
    }
}

function drawCanvasVisualizerBars() {
    if (!analyser) return;

    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    const centerX = w / 2;
    const centerY = h / 2;
    
    function drawLoop() {
        if (!isPlaying) return;
        animationFrameId = requestAnimationFrame(drawLoop);
        
        analyser.getByteFrequencyData(dataArray);
        canvasCtx.clearRect(0, 0, w, h);

        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const primaryColor = isDark ? "#00f0ff" : "#6c5ce7";
        const secondaryColor = isDark ? "#ff007f" : "#fd79a8";

        // MODE 1: FREQUENCY BARS
        if (visualizerType === "bars") {
            const barWidth = (w / bufferLength) * 1.6;
            let x = 0;
            for (let i = 0; i < bufferLength; i++) {
                const barHeight = (dataArray[i] / 255) * h * 0.85;
                const gradient = canvasCtx.createLinearGradient(0, h, 0, h - barHeight);
                gradient.addColorStop(0, primaryColor);
                gradient.addColorStop(1, secondaryColor);
                canvasCtx.fillStyle = gradient;
                canvasCtx.fillRect(x, h - barHeight, barWidth - 3, barHeight);
                x += barWidth;
            }
        }
        
        // MODE 2: CIRCULAR SPECTRUM
        else if (visualizerType === "circular") {
            const radius = Math.min(w, h) * 0.25;
            canvasCtx.beginPath();
            canvasCtx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            canvasCtx.strokeStyle = primaryColor;
            canvasCtx.lineWidth = 2;
            canvasCtx.stroke();

            const numBars = 60;
            for (let i = 0; i < numBars; i++) {
                const angle = (i / numBars) * 2 * Math.PI;
                const dataIndex = Math.floor((i / numBars) * bufferLength);
                const val = (dataArray[dataIndex] / 255) * 45;
                
                const x1 = centerX + Math.cos(angle) * radius;
                const y1 = centerY + Math.sin(angle) * radius;
                const x2 = centerX + Math.cos(angle) * (radius + val);
                const y2 = centerY + Math.sin(angle) * (radius + val);
                
                canvasCtx.beginPath();
                canvasCtx.moveTo(x1, y1);
                canvasCtx.lineTo(x2, y2);
                canvasCtx.strokeStyle = secondaryColor;
                canvasCtx.lineWidth = 3;
                canvasCtx.stroke();
            }
        }

        // MODE 3: WAVEFORM SINE LINE
        else if (visualizerType === "waveform") {
            const timeData = new Uint8Array(bufferLength);
            analyser.getByteTimeDomainData(timeData);
            
            canvasCtx.beginPath();
            canvasCtx.lineWidth = 3;
            canvasCtx.strokeStyle = primaryColor;
            
            const sliceWidth = w / bufferLength;
            let x = 0;
            
            for (let i = 0; i < bufferLength; i++) {
                const v = timeData[i] / 128.0;
                const y = (v * h) / 2;
                
                if (i === 0) canvasCtx.moveTo(x, y);
                else canvasCtx.lineTo(x, y);
                x += sliceWidth;
            }
            canvasCtx.lineTo(w, h / 2);
            canvasCtx.stroke();
        }

        // MODE 4: RADIAL CONCENTRIC WAVES
        else if (visualizerType === "radial") {
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
            const avg = sum / bufferLength;
            const radius = (avg / 255) * h * 0.4 + 10;
            
            canvasCtx.beginPath();
            canvasCtx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            canvasCtx.fillStyle = `rgba(0, 240, 255, 0.15)`;
            canvasCtx.fill();
            canvasCtx.strokeStyle = secondaryColor;
            canvasCtx.lineWidth = 3;
            canvasCtx.stroke();

            canvasCtx.beginPath();
            canvasCtx.arc(centerX, centerY, radius * 0.6, 0, 2 * Math.PI);
            canvasCtx.strokeStyle = primaryColor;
            canvasCtx.lineWidth = 2;
            canvasCtx.stroke();
        }

        // MODE 5: ENERGY PARTICLES
        else if (visualizerType === "particles") {
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
            const avg = sum / bufferLength;
            const speedScale = (avg / 255) * 3 + 0.5;

            visualizerParticles.forEach(p => {
                p.x += p.vx * speedScale;
                p.y += p.vy * speedScale;
                
                // Boundaries warp
                if (p.x < 0) p.x = w;
                if (p.x > w) p.x = 0;
                if (p.y < 0) p.y = h;
                if (p.y > h) p.y = 0;

                canvasCtx.beginPath();
                canvasCtx.arc(p.x, p.y, p.r * (speedScale * 0.6 + 0.7), 0, 2 * Math.PI);
                canvasCtx.fillStyle = p.color;
                canvasCtx.fill();
            });
        }
    }
    drawLoop();
}

// --- 12. USER STATISTICS RENDERING (SVG CHARTS) ---
function renderStatisticsDashboard() {
    document.getElementById("stats-total-plays").textContent = statsTotalPlays.toString();
    
    const minutes = Math.round(statsListeningSeconds / 60);
    document.getElementById("stats-listening-time").textContent = `${minutes}m`;
    
    document.getElementById("stats-listening-streak").textContent = statsStreak.toString();
    document.getElementById("stats-fav-count").textContent = `${favorites.length} songs`;
    
    // Favorite language calculation
    const langCounts = {};
    tracks.filter(t => recentlyPlayed.map(r => r.trackId).includes(t.id)).forEach(t => {
        langCounts[t.language] = (langCounts[t.language] || 0) + 1;
    });
    let topLang = "English"; // default fallback
    let maxLangCount = 0;
    Object.keys(langCounts).forEach(l => {
        if (langCounts[l] > maxLangCount) {
            maxLangCount = langCounts[l];
            topLang = l;
        }
    });
    document.getElementById("stats-fav-lang").textContent = topLang;

    // Most played song/artist
    let topSongTitle = "None Played";
    let topArtistName = "None Played";
    let maxPlays = 0;
    
    tracks.forEach(t => {
        if (t.plays > maxPlays) {
            maxPlays = t.plays;
            topSongTitle = t.title;
            topArtistName = t.artist;
        }
    });
    document.getElementById("stats-top-song").textContent = topSongTitle;
    document.getElementById("stats-top-artist").textContent = topArtistName;

    // Render SVG Line Graph (Listening trend of last 7 days)
    renderSVGLineGraph();
}

function renderSVGLineGraph() {
    const chartContainer = document.getElementById("chart-svg-container");
    chartContainer.innerHTML = "";

    // SVG sizes
    const width = 340;
    const height = 145;
    
    // Scale coordinates based on statsWeeklyMinutes array
    const maxMinutes = Math.max(...statsWeeklyMinutes, 10);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    
    const points = [];
    const stepX = (width - 40) / 6;
    
    statsWeeklyMinutes.forEach((val, idx) => {
        const x = 30 + idx * stepX;
        const y = height - 20 - (val / maxMinutes) * (height - 40);
        points.push({ x, y, val, day: days[idx] });
    });

    // Build path points string
    let pathD = `M ${points[0].x} ${points[0].y}`;
    let areaD = `M ${points[0].x} ${height - 20} L ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length; i++) {
        pathD += ` L ${points[i].x} ${points[i].y}`;
        areaD += ` L ${points[i].x} ${points[i].y}`;
    }
    areaD += ` L ${points[points.length - 1].x} ${height - 20} Z`;

    // Render dynamic SVG markup
    let svgContent = `
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg">
            <defs>
                <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.3"></stop>
                    <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0"></stop>
                </linearGradient>
            </defs>
            
            <!-- Axis lines -->
            <line x1="30" y1="${height - 20}" x2="${width - 10}" y2="${height - 20}" stroke="rgba(255,255,255,0.08)" stroke-width="1"></line>
            
            <!-- Faded Area under line -->
            <path d="${areaD}" fill="url(#chart-gradient)"></path>
            
            <!-- Line Path -->
            <path d="${pathD}" fill="none" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
    `;

    // Render nodes points and texts labels
    points.forEach(p => {
        svgContent += `
            <circle cx="${p.x}" cy="${p.y}" r="4" fill="var(--color-secondary)" stroke="#fff" stroke-width="1.5" class="chart-dot">
                <title>${p.day}: ${p.val} mins</title>
            </circle>
            <text x="${p.x}" y="${height - 6}" font-size="9" fill="var(--text-muted)" text-anchor="middle">${p.day}</text>
            <text x="${p.x}" y="${p.y - 8}" font-size="8" fill="#fff" font-weight="700" text-anchor="middle">${p.val}m</text>
        `;
    });

    svgContent += `</svg>`;
    chartContainer.innerHTML = svgContent;
}

function incrementStreakOnDate() {
    const today = new Date().toDateString();
    
    // Track weekly statistics on active day index
    const dayIndex = new Date().getDay(); // 0 to 6 (Sun to Sat)
    
    if (statsLastPlayDate !== today) {
        // Increment weekly minutes array by a mock listener weight
        statsWeeklyMinutes[dayIndex] = (statsWeeklyMinutes[dayIndex] || 0) + 2;
        
        if (statsLastPlayDate !== "") {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (statsLastPlayDate === yesterday) {
                statsStreak++;
            } else {
                statsStreak = 1; // reset streak
            }
        }
        statsLastPlayDate = today;
        saveStateToLocalStorage();
    }
}

// --- 13. PLAYBACK TIMED LYRICS SETTINGS ---
function setupLyricsDrawerEvents() {
    // Copy
    lyricsCopyBtn.addEventListener("click", () => {
        if (trackLyrics.length === 0) return;
        const fullText = trackLyrics.map(l => l.text).join("\n");
        navigator.clipboard.writeText(fullText).then(() => {
            showToast("Lyrics copied to clipboard!", "info");
        });
    });

    // Font Controls
    lyricsFontDec.addEventListener("click", () => {
        lyricsFontSize = Math.max(10, lyricsFontSize - 1);
        document.documentElement.style.setProperty("--lyrics-font-size", `${lyricsFontSize}px`);
        showToast(`Lyrics Font: ${lyricsFontSize}px`, "info");
    });

    lyricsFontInc.addEventListener("click", () => {
        lyricsFontSize = Math.min(24, lyricsFontSize + 1);
        document.documentElement.style.setProperty("--lyrics-font-size", `${lyricsFontSize}px`);
        showToast(`Lyrics Font: ${lyricsFontSize}px`, "info");
    });

    // Fullscreen Lyrics
    lyricsExpandBtn.addEventListener("click", () => {
        isLyricsFullscreen = !isLyricsFullscreen;
        lyricsDrawer.classList.toggle("lyrics-fullscreen", isLyricsFullscreen);
        lyricsExpandBtn.querySelector("i").className = isLyricsFullscreen ? "fa-solid fa-compress" : "fa-solid fa-expand";
    });
}

// --- 14. SEARCH SUGGESTIONS & NO-RESULTS ANIMATION ---
function setupSearchSuggestions() {
    searchInput.addEventListener("focus", () => {
        renderRecentSearchesSuggestions();
    });

    searchInput.addEventListener("input", () => {
        const val = searchInput.value.toLowerCase().trim();
        if (val === "") {
            renderRecentSearchesSuggestions();
            return;
        }

        // Search matches logic
        const matches = tracks.filter(t => 
            t.title.toLowerCase().startsWith(val) || 
            t.artist.toLowerCase().startsWith(val)
        ).slice(0, 5);

        searchSuggestions.innerHTML = "";
        
        if (matches.length > 0) {
            searchSuggestions.classList.remove("hidden");
            matches.forEach(t => {
                const item = document.createElement("div");
                item.className = "suggestion-item";
                item.innerHTML = `
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <span>${t.title} - ${t.artist}</span>
                `;
                item.addEventListener("click", () => {
                    saveSearchHistory(t.title);
                    const idx = tracks.findIndex(s => s.id === t.id);
                    loadTrack(idx, true);
                    searchSuggestions.classList.add("hidden");
                });
                searchSuggestions.appendChild(item);
            });
        } else {
            searchSuggestions.classList.add("hidden");
        }
    });

    // Close recommendations on click outside
    document.addEventListener("click", (e) => {
        if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
            searchSuggestions.classList.add("hidden");
        }
    });
}

function renderRecentSearchesSuggestions() {
    searchSuggestions.innerHTML = "";
    if (searchHistory.length === 0) {
        searchSuggestions.classList.add("hidden");
        return;
    }
    
    searchSuggestions.classList.remove("hidden");
    // Show header
    const header = document.createElement("div");
    header.className = "notif-header";
    header.style.padding = "6px 8px";
    header.textContent = "Recent Searches";
    searchSuggestions.appendChild(header);

    searchHistory.slice(0, 4).forEach(hist => {
        const item = document.createElement("div");
        item.className = "suggestion-item suggestion-recent";
        item.innerHTML = `
            <i class="fa-solid fa-clock-rotate-left"></i>
            <span style="flex:1;">${hist}</span>
            <button class="clear-btn" style="position:static; transform:none; font-size:10px;"><i class="fa-solid fa-xmark"></i></button>
        `;
        
        item.addEventListener("click", (e) => {
            if (e.target.closest("button") || e.target.closest(".fa-xmark")) {
                e.stopPropagation();
                searchHistory = searchHistory.filter(s => s !== hist);
                localStorage.setItem("nandify_search_history", JSON.stringify(searchHistory));
                renderRecentSearchesSuggestions();
            } else {
                searchInput.value = hist;
                searchQuery = hist.toLowerCase();
                searchClearBtn.classList.remove("hidden");
                setView("browse", "all");
                searchSuggestions.classList.add("hidden");
            }
        });
        searchSuggestions.appendChild(item);
    });
}

function saveSearchHistory(term) {
    if (!term || term.trim() === "") return;
    searchHistory = searchHistory.filter(s => s !== term);
    searchHistory.unshift(term);
    if (searchHistory.length > 5) searchHistory.pop();
    localStorage.setItem("nandify_search_history", JSON.stringify(searchHistory));
}

// --- 15. SETTINGS AND STORAGE PANEL PREFERENCES ---
function setupSettingsPanelEvents() {
    settingsProfileSave.addEventListener("click", () => {
        const username = settingsUsername.value.trim();
        if (username !== "") {
            usernameDisplay.textContent = username;
            localStorage.setItem("nandify_username", username);
            showToast("Profile display name saved", "info");
        }
    });

    settingsDefaultVol.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
    });

    settingsCrossfadeSlider.addEventListener("input", (e) => {
        crossfadeDuration = parseInt(e.target.value);
        crossfadeDurationLbl.textContent = `${crossfadeDuration}s`;
        saveStateToLocalStorage();
    });

    settingsGaplessToggle.addEventListener("click", () => {
        isGapless = !isGapless;
        settingsGaplessToggle.classList.toggle("active", isGapless);
        if (isGapless) {
            crossfadeDuration = 0;
            settingsCrossfadeSlider.value = 0;
            crossfadeDurationLbl.textContent = "0s";
        }
        saveStateToLocalStorage();
        showToast(`Gapless Playback: ${isGapless ? 'Enabled' : 'Disabled'}`, "info");
    });

    settingsAutoThemeToggle.addEventListener("click", () => {
        const active = !settingsAutoThemeToggle.classList.contains("active");
        settingsAutoThemeToggle.classList.toggle("active", active);
        localStorage.setItem("nandify_auto_theme", active.toString());
        if (active) {
            applySystemAutoTheme();
        } else {
            // Restore manual theme
            const theme = localStorage.getItem("nandify_theme") || "dark";
            document.documentElement.setAttribute("data-theme", theme);
            settingsThemeToggle.classList.toggle("active", theme === "dark");
        }
        showToast(`Auto Theme: ${active ? 'Enabled' : 'Disabled'}`, "info");
    });

    settingsParticlesToggle.addEventListener("click", () => {
        particlesEnabled = !particlesEnabled;
        settingsParticlesToggle.classList.toggle("active", particlesEnabled);
        const blobs = document.getElementById("particle-canvas-wrapper");
        if (blobs) blobs.style.display = particlesEnabled ? "block" : "none";
        showToast(`Animations: ${particlesEnabled ? 'Enabled' : 'Disabled'}`, "info");
    });

    // EQ Preset Select
    eqPresetSelect.addEventListener("change", (e) => {
        const preset = e.target.value;
        if (preset !== "custom") {
            setEQPreset(preset);
            showToast(`EQ Preset: ${preset.toUpperCase()}`, "info");
        }
    });

    eqBassBoostToggle.addEventListener("click", () => {
        isBassBoostActive = !isBassBoostActive;
        eqBassBoostToggle.classList.toggle("active", isBassBoostActive);
        if (bassBoostFilter) {
            bassBoostFilter.gain.value = isBassBoostActive ? 6.0 : 0.0;
        }
        saveStateToLocalStorage();
        showToast(`Bass Boost: ${isBassBoostActive ? 'On' : 'Off'}`, "info");
    });

    eqNormalizationToggle.addEventListener("click", () => {
        isNormalizationActive = !isNormalizationActive;
        eqNormalizationToggle.classList.toggle("active", isNormalizationActive);
        if (compressor) {
            compressor.ratio.value = isNormalizationActive ? 4 : 1;
        }
        saveStateToLocalStorage();
        showToast(`Volume Normalization: ${isNormalizationActive ? 'Enabled' : 'Disabled'}`, "info");
    });

    eqStereoBalance.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value);
        if (panner) {
            panner.pan.value = val;
        }
        saveStateToLocalStorage();
    });

    // STORAGE CONFIGURATION EXPORT & IMPORT
    document.getElementById("settings-data-export").addEventListener("click", () => {
        // Collect local storage values
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            data[key] = localStorage.getItem(key);
        }
        
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(jsonStringifySafe(data));
        const dlAnchor = document.createElement('a');
        dlAnchor.setAttribute("href", dataStr);
        dlAnchor.setAttribute("download", "nandify_settings_backup.json");
        dlAnchor.click();
        showToast("Settings exported successfully!", "info");
    });

    const fileInput = document.getElementById("settings-import-file-input");
    document.getElementById("settings-data-import").addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const parsed = JSON.parse(event.target.result);
                Object.keys(parsed).forEach(k => {
                    localStorage.setItem(k, parsed[k]);
                });
                showToast("Settings imported. Reloading...", "info");
                setTimeout(() => location.reload(), 1200);
            } catch (err) {
                alert("Invalid settings backup file!");
            }
        };
        reader.readAsText(file);
    });

    settingsStorageClear.addEventListener("click", () => {
        if (confirm("Reset application? All history and settings will be wiped.")) {
            localStorage.clear();
            showToast("Application reset. Reloading...", "info");
            setTimeout(() => location.reload(), 1000);
        }
    });
}

function jsonStringifySafe(obj) {
    return JSON.stringify(obj, null, 2);
}

// --- 16. TABBED HELP / ABOUT MODALS ---
function setupHelpModals() {
    // Top Profile settings click
    document.getElementById("prof-help-btn").onclick = () => {
        helpModal.classList.remove("hidden");
    };

    helpModalCloseBtn.onclick = () => {
        helpModal.classList.add("hidden");
    };

    // Tab buttons switcher
    document.querySelectorAll(".modal-tab-btn").forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll(".modal-tab-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const targetTab = btn.getAttribute("data-tab");
            document.querySelectorAll(".modal-tab-content").forEach(cont => {
                cont.classList.toggle("hidden", cont.id !== targetTab);
            });
        };
    });

    // Close on click overlay backdrop
    helpModal.addEventListener("click", (e) => {
        if (e.target === helpModal) {
            helpModal.classList.add("hidden");
        }
    });
}

// --- 17. EMIT PARTICLES ANIMATIONS ---
function emitFloatingMusicNote() {
    const playerBar = document.querySelector(".bottom-player-bar");
    if (!playerBar) return;

    const notes = ["🎵", "🎶", "🎼", "🎸", "🎷"];
    const note = document.createElement("span");
    note.className = "floating-note";
    note.textContent = notes[Math.floor(Math.random() * notes.length)];
    
    // Position notes rising from play bar area
    const clientWidth = window.innerWidth;
    note.style.left = `${Math.random() * 200 + 40}px`; // emit from bottom left area near cover
    note.style.bottom = `${Math.random() * 20 + 80}px`;
    
    document.body.appendChild(note);
    
    note.addEventListener("animationend", () => {
        note.remove();
    });
}

// Burst heart effect on favorite click
function emitHeartBurstParticles(clientX, clientY) {
    const parent = document.body;
    const numHearts = 8;
    
    for (let i = 0; i < numHearts; i++) {
        const heart = document.createElement("span");
        heart.className = "heart-particle";
        heart.textContent = "❤️";
        
        // Random drift coords
        const tx = (Math.random() * 60 - 30) + "px";
        const ty = (Math.random() * -80 - 20) + "px";
        const rot = (Math.random() * 60 - 30) + "deg";
        
        heart.style.setProperty("--tx", tx);
        heart.style.setProperty("--ty", ty);
        heart.style.setProperty("--rot", rot);
        
        heart.style.left = `${clientX}px`;
        heart.style.top = `${clientY}px`;
        
        parent.appendChild(heart);
        
        heart.addEventListener("animationend", () => {
            heart.remove();
        });
    }
}

// Global click hearts burst integration
document.addEventListener("click", (e) => {
    if (e.target.closest("#favorite-btn") || e.target.closest(".table-fav-action") || e.target.closest("#player-favorite-btn") || e.target.closest(".card-fav-action")) {
        emitHeartBurstParticles(e.clientX, e.clientY);
    }
});

// --- 18. CUSTOM KEYBOARD SHORTCUTS ---
function setupKeyboardShortcuts() {
    window.addEventListener("keydown", (e) => {
        if (document.activeElement === searchInput || document.activeElement === settingsUsername) {
            return;
        }

        const key = e.key.toLowerCase();
        switch (key) {
            case " ":
                e.preventDefault();
                if (isPlaying) {
                    pauseTrack();
                    showToast("Paused", "info");
                } else {
                    playTrack();
                }
                break;
            case "arrowright":
                e.preventDefault();
                nextTrack();
                break;
            case "arrowleft":
                e.preventDefault();
                prevTrack();
                break;
            case "arrowup":
                e.preventDefault();
                const vUp = Math.min(1, lastVolume + 0.1);
                setVolume(vUp);
                showToast(`Volume: ${Math.round(vUp * 100)}%`, "volume");
                break;
            case "arrowdown":
                e.preventDefault();
                const vDown = Math.max(0, lastVolume - 0.1);
                setVolume(vDown);
                showToast(`Volume: ${Math.round(vDown * 100)}%`, "volume");
                break;
            case "m":
                e.preventDefault();
                toggleMute();
                break;
            case "f":
                e.preventDefault();
                toggleFavorite(tracks[currentTrackIndex].id);
                break;
            case "l":
                e.preventDefault();
                lyricsDrawer.classList.toggle("active");
                queueDrawer.classList.remove("active");
                break;
            case "s":
                e.preventDefault();
                isShuffle = !isShuffle;
                updateShuffleUI();
                saveStateToLocalStorage();
                showToast(`Shuffle Mode: ${isShuffle ? 'On' : 'Off'}`, "info");
                break;
            case "r":
                e.preventDefault();
                if (repeatMode === "all") repeatMode = "one";
                else if (repeatMode === "one") repeatMode = "none";
                else repeatMode = "all";
                updateRepeatModeUI();
                saveStateToLocalStorage();
                showToast(`Repeat Mode: ${repeatMode.toUpperCase()}`, "info");
                break;
            default:
                break;
        }
    });
}

// --- 19. SKELETON LOADER ANIMATIONS OBSERVER ---
function setupScrollAnimationObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("animated-in");
            }
        });
    }, { threshold: 0.1 });
    
    const animateElements = () => {
        document.querySelectorAll(".dashboard-row, .settings-card, .lyrics-drawer, .queue-drawer").forEach(el => {
            el.classList.add("scroll-animate");
            observer.observe(el);
        });
    };
    setTimeout(animateElements, 400);
}

// --- 20. UTILITIES AND CORE STATE TRIGGERS ---
function setupSettingsEvents() {
    setupSettingsPanelEvents();
    setupVisualizerSwitcher();
    setupSleepTimer();
    setupLyricsDrawerEvents();
    setupSearchSuggestions();
    setupHelpModals();
}

function setupResponsive() {
    sidebarToggleBtn.addEventListener("click", () => sidebar.classList.add("active"));
    sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
    
    document.addEventListener("click", (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !sidebarToggleBtn.contains(e.target) && sidebar.classList.contains("active")) {
                closeMobileSidebar();
            }
        }
    });
}

function closeMobileSidebar() {
    sidebar.classList.remove("active");
}

function updatePlaylistsSidebar() {
    playlistsContainer.innerHTML = "";
    Object.keys(customPlaylists).forEach(plName => {
        const li = document.createElement("li");
        li.className = "nav-item";
        li.id = `pl-nav-${plName}`;
        li.innerHTML = `
            <i class="fa-solid fa-list-music"></i>
            <span>${plName}</span>
        `;
        li.addEventListener("click", () => {
            setView("browse", `playlist_${plName}`);
        });
        playlistsContainer.appendChild(li);
    });
}

createPlaylistBtn.addEventListener("click", () => {
    const plName = prompt("Enter new Playlist name:");
    if (plName && plName.trim() !== "") {
        const cleanName = plName.trim();
        if (customPlaylists[cleanName]) {
            alert("Playlist already exists!");
            return;
        }
        customPlaylists[cleanName] = [];
        saveStateToLocalStorage();
        updatePlaylistsSidebar();
        showToast(`Playlist "${cleanName}" created`, "info");
    }
});

// Setup drag and drop for queue drawer
function updateQueueActiveTrackCard() {
    const track = tracks[currentTrackIndex];
    queueActiveTrackItem.innerHTML = `
        <div class="track-details-cell">
            <img src="${track.cover}" class="queue-track-img" alt="art">
            <div class="queue-track-info">
                <div class="queue-track-title">${track.title}</div>
                <div class="queue-track-artist">${track.artist}</div>
            </div>
        </div>
    `;
}

function updateQueueListDrawer() {
    queueDraggableList.innerHTML = "";
    queueCountBadge.textContent = `${queue.length} items`;
    
    if (queue.length === 0) {
        queueDraggableList.innerHTML = `<p class="queue-empty-text">Queue is empty. Add songs to play next.</p>`;
        return;
    }
    
    queue.forEach((track, index) => {
        const item = document.createElement("div");
        item.className = "queue-track-item glass";
        item.setAttribute("draggable", "true");
        item.setAttribute("data-index", index);
        
        item.innerHTML = `
            <div class="queue-track-drag-handle"><i class="fa-solid fa-grip-vertical"></i></div>
            <img src="${track.cover}" class="queue-track-img" alt="cover">
            <div class="queue-track-info">
                <div class="queue-track-title">${track.title}</div>
                <div class="queue-track-artist">${track.artist}</div>
            </div>
            <button class="queue-track-remove" aria-label="Remove"><i class="fa-solid fa-trash-can"></i></button>
        `;

        item.querySelector(".queue-track-remove").onclick = (e) => {
            e.stopPropagation();
            queue.splice(index, 1);
            updateQueueListDrawer();
            saveStateToLocalStorage();
            showToast("Removed from Queue", "info");
        };

        item.addEventListener("dragstart", (e) => {
            dragSourceIndex = index;
            item.classList.add("dragging");
            e.dataTransfer.effectAllowed = "move";
        });

        item.addEventListener("dragover", (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
        });

        item.addEventListener("drop", (e) => {
            e.preventDefault();
            const targetIndex = parseInt(item.getAttribute("data-index"));
            if (dragSourceIndex !== null && dragSourceIndex !== targetIndex) {
                const draggedItem = queue[dragSourceIndex];
                queue.splice(dragSourceIndex, 1);
                queue.splice(targetIndex, 0, draggedItem);
                
                updateQueueListDrawer();
                saveStateToLocalStorage();
                showToast("Queue reordered", "info");
            }
        });

        item.addEventListener("dragend", () => {
            item.classList.remove("dragging");
            dragSourceIndex = null;
        });

        queueDraggableList.appendChild(item);
    });
}

queueClearAction.addEventListener("click", () => {
    queue = [];
    updateQueueListDrawer();
    saveStateToLocalStorage();
    showToast("Queue cleared", "info");
});

function addTrackToQueue(track) {
    queue.push(track);
    updateQueueListDrawer();
    saveStateToLocalStorage();
    showToast(`Added to Queue`, "info");
}

function playTrackNext(track) {
    queue.unshift(track);
    updateQueueListDrawer();
    saveStateToLocalStorage();
    showToast(`Next Up: ${track.title}`, "info");
}

function setupContextOptions() {
    document.addEventListener("click", () => {
        contextOptionsMenu.classList.add("hidden");
    });
}

function openOptionsMenu(e, track) {
    e.stopPropagation();
    contextOptionsMenu.classList.remove("hidden");
    
    const clientX = e.clientX;
    const clientY = e.clientY;
    
    let left = clientX;
    if (clientX + 160 > window.innerWidth) left = clientX - 160;
    
    let top = clientY;
    if (clientY + 180 > window.innerHeight) top = clientY - 180;
    
    contextOptionsMenu.style.left = `${left}px`;
    contextOptionsMenu.style.top = `${top + window.scrollY}px`;
    
    document.getElementById("opt-play-next").onclick = () => playTrackNext(track);
    document.getElementById("opt-add-queue").onclick = () => addTrackToQueue(track);
    
    document.getElementById("opt-add-playlist").onclick = () => {
        const plNames = Object.keys(customPlaylists);
        if (plNames.length === 0) {
            alert("No playlists created! Click '+' in sidebar to create one.");
            return;
        }
        const choice = prompt(`Add to playlist:\nChoices: ${plNames.join(", ")}`);
        if (choice && customPlaylists[choice.trim()]) {
            const plList = customPlaylists[choice.trim()];
            if (plList.includes(track.id)) {
                alert("Song already in playlist!");
                return;
            }
            plList.push(track.id);
            saveStateToLocalStorage();
            showToast(`Added to playlist "${choice.trim()}"`, "info");
        }
    };
    
    const favText = favorites.includes(track.id) ? "Remove Favorite" : "Add to Favorites";
    document.getElementById("opt-fav-toggle").innerHTML = `<i class="fa-solid fa-heart"></i> ${favText}`;
    document.getElementById("opt-fav-toggle").onclick = () => toggleFavorite(track.id);
}

function setupDrawers() {
    const toggleLyrics = () => {
        lyricsDrawer.classList.toggle("active");
        queueDrawer.classList.remove("active");
    };
    playerLyricsBtn.addEventListener("click", toggleLyrics);
    closeLyricsDrawer.addEventListener("click", () => {
        lyricsDrawer.classList.remove("active");
        isLyricsFullscreen = false;
        lyricsDrawer.classList.remove("lyrics-fullscreen");
        lyricsExpandBtn.querySelector("i").className = "fa-solid fa-expand";
    });

    const toggleQueue = () => {
        queueDrawer.classList.toggle("active");
        lyricsDrawer.classList.remove("active");
        updateQueueListDrawer();
    };
    playerQueueBtn.addEventListener("click", toggleQueue);
    closeQueueDrawer.addEventListener("click", () => queueDrawer.classList.remove("active"));
}

function loadTimedLyrics(filePath) {
    lyricsScrollContainer.innerHTML = `<p class="lyrics-placeholder">Loading lyrics...</p>`;
    trackLyrics = [];
    
    fetch(filePath)
        .then(res => {
            if (!res.ok) throw new Error();
            return res.text();
        })
        .then(text => {
            parseTimedLyrics(text);
            renderTimedLyrics();
        })
        .catch(() => {
            lyricsScrollContainer.innerHTML = `<p class="lyrics-placeholder">Instrumental Track / No timed lyrics</p>`;
        });
}

function parseTimedLyrics(text) {
    const lines = text.split("\n");
    const regex = /\[(\d{2}):(\d{2})\](.*)/;
    
    lines.forEach(line => {
        const match = line.match(regex);
        if (match) {
            const min = parseInt(match[1]);
            const sec = parseInt(match[2]);
            const time = min * 60 + sec;
            const lyric = match[3].trim();
            if (lyric) {
                trackLyrics.push({ time, text: lyric });
            }
        }
    });
    trackLyrics.sort((a, b) => a.time - b.time);
}

function renderTimedLyrics() {
    lyricsScrollContainer.innerHTML = "";
    if (trackLyrics.length === 0) {
        lyricsScrollContainer.innerHTML = `<p class="lyrics-placeholder">Instrumental Track</p>`;
        return;
    }
    
    trackLyrics.forEach((line, index) => {
        const p = document.createElement("p");
        p.className = "lyric-line";
        p.setAttribute("data-index", index);
        p.textContent = line.text;
        lyricsScrollContainer.appendChild(p);
    });
}

function syncLyricsDrawerWithPlayhead() {
    if (trackLyrics.length === 0) return;
    
    const time = activeAudio.currentTime;
    let activeIdx = -1;
    
    for (let i = 0; i < trackLyrics.length; i++) {
        if (time >= trackLyrics[i].time) {
            activeIdx = i;
        } else {
            break;
        }
    }
    
    if (activeIdx !== -1) {
        const lines = lyricsScrollContainer.querySelectorAll(".lyric-line");
        lines.forEach(l => l.classList.remove("active"));
        
        const activeLine = lyricsScrollContainer.querySelector(`.lyric-line[data-index="${activeIdx}"]`);
        if (activeLine && !activeLine.classList.contains("active")) {
            activeLine.classList.add("active");
            
            const drawerBody = lyricsDrawer.querySelector(".drawer-body");
            const offset = activeLine.offsetTop;
            const containerHeight = drawerBody.clientHeight;
            drawerBody.scrollTop = offset - (containerHeight / 2) + 20;
        }
    }
}

function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "fa-solid fa-circle-info";
    if (type === "nowplaying") icon = "fa-solid fa-compact-disc fa-spin";
    else if (type === "favorite") icon = "fa-solid fa-heart";
    else if (type === "volume") icon = "fa-solid fa-volume-high";
    
    toast.innerHTML = `
        <i class="${icon}"></i>
        <span>${message}</span>
    `;
    
    toastNotificationsWrapper.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add("toast-exit");
        toast.addEventListener("animationend", () => {
            toast.remove();
        });
    }, 2800);
}

function setupRippleEffects() {
    document.addEventListener("click", (e) => {
        const target = e.target.closest("button, .nav-item, .category-card");
        if (!target) return;
        
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        target.appendChild(ripple);
        
        ripple.addEventListener("animationend", () => {
            ripple.remove();
        });
    });
}

function timeToSeconds(timeStr) {
    const parts = timeStr.split(":");
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes < 10 ? '0' + minutes : minutes}:${secs < 10 ? '0' + secs : secs}`;
}

// Toggle song in favorites array
function toggleFavorite(id) {
    const idx = favorites.indexOf(id);
    if (idx === -1) {
        favorites.push(id);
        showToast("Added to Favorites", "favorite");
    } else {
        favorites.splice(idx, 1);
        showToast("Removed from Favorites", "info");
    }
    updateFavoritesBadgeCount();
    saveStateToLocalStorage();
    
    // Update active player heart visual if playing this track
    if (tracks[currentTrackIndex].id === id) {
        playerFavoriteBtn.classList.toggle("favorited", favorites.includes(id));
    }
    updateHighlights();
    updatePlaylistView();
}

function updateFavoritesBadgeCount() {
    const badge = document.getElementById("favorites-count-badge");
    if (badge) {
        badge.textContent = favorites.length.toString();
        badge.style.display = favorites.length > 0 ? "block" : "none";
    }
}

// Add song to history and user statistics plays
function recordTrackHistory(trackId) {
    recentlyPlayed = recentlyPlayed.filter(r => r.trackId !== trackId);
    recentlyPlayed.unshift({ trackId, timestamp: Date.now() });
    if (recentlyPlayed.length > 30) recentlyPlayed.pop();
    
    saveStateToLocalStorage();
}

// Update highlight elements (currently playing border/coloring)
function updateHighlights() {
    document.querySelectorAll(".song-card").forEach(card => {
        const id = parseInt(card.getAttribute("data-id"));
        if (tracks[currentTrackIndex].id === id) {
            card.classList.add("playing-card");
        } else {
            card.classList.remove("playing-card");
        }
    });

    document.querySelectorAll(".songs-table tbody tr").forEach(tr => {
        const id = parseInt(tr.getAttribute("data-id"));
        if (tracks[currentTrackIndex].id === id) {
            tr.classList.add("playing-row");
        } else {
            tr.classList.remove("playing-row");
        }
    });
}

// Helper to highlight matching text in search
function highlightMatches(text, searchStr) {
    if (!searchStr || searchStr.trim() === "") return text;
    const regex = new RegExp(`(${escapeRegExp(searchStr)})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function showAudioBufferSpinner(show) {
    if (audioBufferSpinner) {
        audioBufferSpinner.classList.toggle("hidden", !show);
    }
}

function updateShuffleUI() {
    playerShuffleBtn.classList.toggle("active", isShuffle);
}

function updateRepeatModeUI() {
    playerRepeatBtn.classList.toggle("active", repeatMode !== "none");
    if (repeatMode === "all") {
        playerRepeatBadge.textContent = "All";
        playerRepeatBadge.style.display = "block";
    } else if (repeatMode === "one") {
        playerRepeatBadge.textContent = "One";
        playerRepeatBadge.style.display = "block";
    } else {
        playerRepeatBadge.textContent = "";
        playerRepeatBadge.style.display = "none";
    }
}

// Setup search input and clear button handlers
function setupSearchEvents() {
    searchInput.addEventListener("input", () => {
        const val = searchInput.value.toLowerCase().trim();
        searchQuery = val;
        searchClearBtn.classList.toggle("hidden", val === "");
        setView("browse", currentFilter);
    });

    searchClearBtn.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        searchClearBtn.classList.add("hidden");
        searchSuggestions.classList.add("hidden");
        setView("browse", currentFilter);
    });
}

// Initializing loader count from 0% to 100% and start 🎵 NandiFy
function init() {
    console.log("[🎵 NandiFy] Starting initializations...");
    
    // Bind all event sliders, sliders, keys, and views
    initLocalStorage();
    setupViewRouter();
    setupSliders();
    setupPlaybackControls();
    setupAudioEvents();
    setupSettingsEvents();
    setupKeyboardShortcuts();
    setupSearchEvents();
    setupContextOptions();
    setupDrawers();
    setupResponsive();
    updatePlaylistsSidebar();
    updateFavoritesBadgeCount();
    updateArtistFilters();
    renderHomePanels();
    setupRippleEffects();
    setupScrollAnimationObserver();

    // Set volume slider startup filling
    setVolume(lastVolume);

    // Initial load first song (Dream Waves) without autoplay
    loadTrack(currentTrackIndex, false);

    // Loader count progress bar simulation
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 15) + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
            loadingProgressBar.style.width = "100%";
            loadingStatusText.textContent = "🎵 NandiFy Engine Ready";
            
            setTimeout(() => {
                loadingScreen.classList.add("fade-out-loading");
            }, 500);
        } else {
            loadingProgressBar.style.width = `${progress}%`;
            loadingStatusText.textContent = `Preloading Assets... ${progress}%`;
        }
    }, 80);
}

// Launch 🎵 NandiFy player
window.addEventListener("DOMContentLoaded", init);


