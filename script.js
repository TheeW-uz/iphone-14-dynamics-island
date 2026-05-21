/**
 * iPhone 14 Pro Lock Screen & Dynamic Island Controller
 * Premium Interactive Mock iOS Experience
 */

document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 1. CLOCK & DATE ENGINE
  // ==========================================
  const clockTime = document.getElementById("clockTime");
  const clockDate = document.getElementById("clockDate");
  const statusTime = document.getElementById("statusTime");

  function updateSystemClock() {
    const now = new Date();

    // Elegant 2-digit format
    let hours = now.getHours().toString().padStart(2, '0');
    let minutes = now.getMinutes().toString().padStart(2, '0');
    
    clockTime.textContent = `${hours}:${minutes}`;
    statusTime.textContent = `${hours}:${minutes}`;

    // Apple Style Short Date Format
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const dateNum = now.getDate();

    clockDate.textContent = `${dayName}, ${monthName} ${dateNum}`;
  }

  // Live update clock
  updateSystemClock();
  setInterval(updateSystemClock, 1000);


  // ==========================================
  // 2. SONGS DATASET & QUEUE CONTROLLER
  // ==========================================
  const playlist = [
    {
      title: "FE!N",
      artist: "Travis Scott ft. Playboi Carti",
      album: "UTOPIA",
      year: "2023",
      duration: "3:11",
      file: "./songs/FE!N.mp3",
      cover: "./covers/FE!N.png",
      colors: ["#e63946", "#111111"]
    },
    {
      title: "Die For You",
      artist: "The Weeknd",
      album: "Starboy",
      year: "2016",
      duration: "4:20",
      file: "./songs/dieForYou.mp3",
      cover: "./covers/dieForYou.png",
      colors: ["#9b4fe2", "#111111"]
    },
    {
      title: "It Was A Good Day",
      artist: "Ice Cube",
      album: "The Predator",
      year: "1992",
      duration: "4:20",
      file: "./songs/itWasAGoodDay.mp3",
      cover: "./covers/itWasAGoodDay.png",
      colors: ["#2a9d8f", "#111111"]
    },
    {
      title: "Luther",
      artist: "Kendrick Lamar & SZA",
      album: "GNX",
      year: "2024",
      duration: "4:31",
      file: "./songs/luther.mp3",
      cover: "./covers/luther.png",
      colors: ["#9b4fe2", "#111111"]
    },
    {
      title: "No Role Modelz",
      artist: "J. Cole",
      album: "2014 Forest Hills Drive",
      year: "2014",
      duration: "4:52",
      file: "./songs/noRoleModelz.mp3",
      cover: "./covers/noRoleModelz.png",
      colors: ["#f77f00", "#111111"]
    },
    {
      title: "Starboy",
      artist: "The Weeknd ft. Daft Punk",
      album: "Starboy",
      year: "2016",
      duration: "3:50",
      file: "./songs/starboy.mp3",
      cover: "./covers/startboy.png",
      colors: ["#d62828", "#111111"]
    }
  ];

  let currentSongIndex = 0;
  let isPlaying = false;
  let simulatedSeconds = 0;
  let audioTimerInterval = null;

  // DOM Elements
  const audio = document.getElementById("audioPlayer");
  const dynamicIsland = document.getElementById("dynamicIsland");
  const albumArt = document.getElementById("albumArt");
  const songTitle = document.getElementById("songTitle");
  const songArtist = document.getElementById("songArtist");
  const btnPlay = document.getElementById("btnPlay");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const progressFill = document.getElementById("progressFill");
  const progressThumb = document.getElementById("progressThumb");
  const progressBar = document.getElementById("progressBar");
  const currentTimeLabel = document.getElementById("currentTime");
  const totalTimeLabel = document.getElementById("totalTime");
  const waveform = document.getElementById("waveform");

  // Helper: Convert duration to numeric seconds
  function parseTimeToSec(timeString) {
    const parts = timeString.split(":");
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }

  // Helper: Format numeric seconds to readable clock string
  function formatSecToTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  // Load selected song into UI
  function loadSong(index) {
    const song = playlist[index];
    songTitle.textContent = song.title;
    songArtist.textContent = `${song.artist} — ${song.album}`;
    albumArt.src = song.cover;
    
    // Smooth custom vector album art generator if files aren't created yet
    albumArt.onerror = () => {
      albumArt.src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' fill='%231b1b1e'/><circle cx='40' cy='40' r='18' fill='%2334c759' opacity='0.25'/><text x='50%' y='55%' font-family='sans-serif' font-weight='bold' font-size='10' fill='white' text-anchor='middle'>🎶</text></svg>`;
    };

    // Dynamically adjust wallpaper base variables matching song colors
    if (song.colors) {
      document.documentElement.style.setProperty("--g-h", getHueFromHex(song.colors[0]));
    }

    // Reset progression
    simulatedSeconds = 0;
    syncProgressUI();

    audio.src = song.file;
    audio.load();
  }

  // Simple Hex-to-Hue calculator to adjust live wallpaper dynamically
  function getHueFromHex(hex) {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h;
    if (max === min) { h = 0; }
    else if (max === r) { h = (g - b) / (max - min) + (g < b ? 6 : 0); }
    else if (max === g) { h = (b - r) / (max - min) + 2; }
    else { h = (r - g) / (max - min) + 4; }
    return Math.round(h * 60);
  }

  function syncProgressUI() {
    const currentSong = playlist[currentSongIndex];
    const durationSec = parseTimeToSec(currentSong.duration);
    const percentage = (simulatedSeconds / durationSec) * 100;
    
    progressFill.style.width = `${percentage}%`;
    progressThumb.style.left = `${percentage}%`;
    currentTimeLabel.textContent = formatSecToTime(simulatedSeconds);
    totalTimeLabel.textContent = currentSong.duration;
  }

  // Player controls handler
  function playSong() {
    isPlaying = true;
    btnPlay.classList.add("playing");
    albumArt.classList.add("is-playing");
    waveform.classList.add("is-playing");

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Safe catch for autoplay policies
      });
    }

    clearInterval(audioTimerInterval);
    audioTimerInterval = setInterval(() => {
      if (!audio.paused && audio.duration) {
        simulatedSeconds = audio.currentTime;
      } else {
        simulatedSeconds += 1;
      }

      const currentSong = playlist[currentSongIndex];
      const durationSec = parseTimeToSec(currentSong.duration);

      if (simulatedSeconds >= durationSec) {
        nextSong();
      } else {
        syncProgressUI();
      }
    }, 1000);
  }

  function pauseSong() {
    isPlaying = false;
    btnPlay.classList.remove("playing");
    albumArt.classList.remove("is-playing");
    waveform.classList.remove("is-playing");
    
    audio.pause();
    clearInterval(audioTimerInterval);
  }

  function togglePlayback(e) {
    if (e) e.stopPropagation();
    if (isPlaying) {
      pauseSong();
    } else {
      playSong();
    }
  }

  function nextSong(e) {
    if (e) e.stopPropagation();
    currentSongIndex = (currentSongIndex + 1) % playlist.length;
    loadSong(currentSongIndex);
    if (isPlaying) {
      playSong();
    }
  }

  function prevSong(e) {
    if (e) e.stopPropagation();
    currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
    loadSong(currentSongIndex);
    if (isPlaying) {
      playSong();
    }
  }

  // Direct progress bar scrubbing
  progressBar.addEventListener("click", (e) => {
    e.stopPropagation();
    const barWidth = progressBar.clientWidth;
    const clickX = e.offsetX;
    const currentSong = playlist[currentSongIndex];
    const durationSec = parseTimeToSec(currentSong.duration);
    
    const clickPct = clickX / barWidth;
    simulatedSeconds = clickPct * durationSec;
    
    if (!audio.paused || isPlaying) {
      audio.currentTime = simulatedSeconds;
    }
    syncProgressUI();
  });

  // Track button events
  btnPlay.addEventListener("click", togglePlayback);
  btnNext.addEventListener("click", nextSong);
  btnPrev.addEventListener("click", prevSong);

  audio.addEventListener("ended", () => {
    nextSong();
  });


  // ==========================================
  // 3. APPLE WALLPAPER DYNAMIC PARALLAX ENGINE
  // ==========================================
  const wallTop = document.getElementById("wallTop");
  const wallBtm = document.getElementById("wallBtm");
  const screen = document.getElementById("screen");

  screen.addEventListener("mousemove", (e) => {
    const rect = screen.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    const dx = x / (rect.width / 2);
    const dy = y / (rect.height / 2);

    // Apply slow layered parallax transforms exactly matching native depth
    wallTop.style.transform = `translate3d(${dx * -10}px, ${dy * -10}px, 0) scale(1.035)`;
    wallBtm.style.transform = `translate3d(${dx * 10}px, ${dy * 10}px, 0) scale(1.035)`;
  });

  screen.addEventListener("mouseleave", () => {
    // Smoothly restore default slow breathing transforms
    wallTop.style.transform = "translate3d(0, 0, 0) scale(1)";
    wallBtm.style.transform = "translate3d(0, 0, 0) scale(1)";
  });


  // ==========================================
  // 4. DYNAMIC ISLAND ACTION & MORPHING
  // ==========================================
  dynamicIsland.addEventListener("click", (e) => {
    if (e.target.closest(".player__btn") || e.target.closest(".player__progress-bar")) {
      return;
    }

    const state = dynamicIsland.getAttribute("aria-expanded") === "true";
    dynamicIsland.setAttribute("aria-expanded", !state);
  });

  // Collapse Dynamic Island if clicking screen background
  screen.addEventListener("click", (e) => {
    if (!dynamicIsland.contains(e.target)) {
      dynamicIsland.setAttribute("aria-expanded", "false");
    }
  });


  // ==========================================
  // 5. HARDWARE BUTTON INTERACTION
  // ==========================================
  const btnFlashlight = document.getElementById("btnFlashlight");
  const btnCamera = document.getElementById("btnCamera");

  btnFlashlight.addEventListener("click", () => {
    btnFlashlight.classList.toggle("active");
  });

  btnCamera.addEventListener("click", () => {
    btnCamera.classList.toggle("active");
    
    // Rapid lens click capture flash effect
    const flashEl = document.createElement("div");
    flashEl.style.position = "absolute";
    flashEl.style.inset = "0";
    flashEl.style.background = "#fff";
    flashEl.style.opacity = "0.9";
    flashEl.style.transition = "opacity 0.25s ease";
    flashEl.style.zIndex = "99";
    screen.appendChild(flashEl);
    
    setTimeout(() => {
      flashEl.style.opacity = "0";
      setTimeout(() => flashEl.remove(), 250);
    }, 80);
  });


  // ==========================================
  // INITIALIZATION RUN
  // ==========================================
  loadSong(currentSongIndex);
});
