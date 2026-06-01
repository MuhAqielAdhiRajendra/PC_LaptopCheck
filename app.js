// ==========================================================================
// CekPC - Core JavaScript Logic
// ==========================================================================

// Global App State
const testModules = {
    keyboard: false,
    screen: false,
    audio: false,
    mic: false,
    camera: false,
    performance: false,
    checklist: false
};

// ==========================================================================
// 1. ROUTING & MOBILE NAVIGATION
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialise Lucide icons
    lucide.createIcons();
    
    // Page Routing
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.page-section');
    const sidebar = document.querySelector('.sidebar');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');
            
            // Update active button
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show active section
            sections.forEach(sec => {
                sec.classList.remove('active-page');
                if (sec.getAttribute('id') === target) {
                    sec.classList.add('active-page');
                }
            });
            
            // Close mobile menu if open
            sidebar.classList.remove('mobile-open');
            
            // Handle webcam streaming stop if leaving camera section
            if (target !== 'camera') {
                stopWebcam();
            }
            
            // Handle mic stream stop if leaving audio-mic section
            if (target !== 'audio-mic') {
                stopMic();
            }
        });
    });

    // Mobile Hamburger Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }
    
    // Reset All Button
    const resetAllBtn = document.getElementById('reset-all-btn');
    if (resetAllBtn) {
        resetAllBtn.addEventListener('click', () => {
            if (confirm("Apakah Anda yakin ingin mereset semua hasil pengujian?")) {
                resetAllAppStates();
            }
        });
    }

    // Diagnostics Confirmation Handlers
    const confirmButtons = document.querySelectorAll('[data-action-confirm]');
    confirmButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const moduleName = btn.getAttribute('data-action-confirm');
            testModules[moduleName] = true;
            updateProgress();
            
            // Jump back to dashboard or show toast
            alert(`Modul ${moduleName.toUpperCase()} berhasil dikonfirmasi berfungsi!`);
            
            // Navigate back to dashboard automatically for smoother flow
            const dashboardBtn = document.querySelector('[data-target="dashboard"]');
            if (dashboardBtn) dashboardBtn.click();
        });
    });

    // Setup All Modules
    detectSystemInfo();
    setupBatteryAPI();
    setupKeyboardTester();
    setupScreenTester();
    setupAudioTester();
    setupWebcamTester();
    setupStressTester();
    setupChecklist();
    setupReportPage();
    setupStorageAPI();
    setupBluetoothStatus();
    setupNetworkSpeed();
    setupCopyCommandBtns();
    setupWebUSB();
    updateProgress();
});

// Reset all application states
function resetAllAppStates() {
    // Reset modules state
    for (const key in testModules) {
        testModules[key] = false;
    }
    
    // Clear keyboard test state
    const keys = document.querySelectorAll('.key');
    keys.forEach(k => k.className = k.className.replace('tested', '').replace('active', '').trim());
    document.getElementById('last-key-pressed').textContent = '-';
    document.getElementById('last-key-code').textContent = 'Code: -';
    
    // Reset checkboxes
    const checkboxes = document.querySelectorAll('.chk-item');
    checkboxes.forEach(c => c.checked = false);
    
    // Stop streams
    stopWebcam();
    stopMic();
    
    // Update progress elements
    updateProgress();
    updateChecklistReportBadges();
    
    // Reset performance score
    document.getElementById('cpu-ops-score').textContent = '0 ops/detik';
    document.getElementById('stress-progress-bar').style.width = '0%';
    document.getElementById('stress-status').className = 'stress-status-idle';
    document.getElementById('stress-status').textContent = 'Status: Idle';
    
    // Refresh Report textfields
    document.getElementById('report-tester-name').value = '';
    document.getElementById('report-laptop-model').value = '';
    document.getElementById('report-notes').value = '';
    
    // Refresh icons
    lucide.createIcons();
    
    alert("Semua data pengujian telah di-reset!");
}

// Update the progress bars and status indicators
function updateProgress() {
    let completed = 0;
    const total = Object.keys(testModules).length;
    for (const key in testModules) {
        if (testModules[key]) completed++;
    }
    const percent = Math.round((completed / total) * 100);
    
    // Main Progress elements
    const bar = document.getElementById('main-progress-bar');
    const text = document.getElementById('progress-text');
    const count = document.getElementById('completed-tests-count');
    
    if (bar) bar.style.width = `${percent}%`;
    if (text) text.textContent = `${percent}% Selesai`;
    if (count) count.textContent = `${completed} dari ${total} Modul Diuji`;
    
    // Update Module Badges on Dashboard
    for (const key in testModules) {
        const indicator = document.querySelector(`.status-indicator[data-mod="${key}"]`);
        if (indicator) {
            const dot = indicator.querySelector('.indicator-dot');
            const label = indicator.querySelector('.status-label');
            if (testModules[key]) {
                indicator.className = "status-indicator status-passed";
                label.textContent = "Berfungsi";
            } else {
                indicator.className = "status-indicator status-untested";
                label.textContent = "Belum Diuji";
            }
        }
    }
    
    // Report Page Badge Synchronisation
    updateReportBadges();
}

// ==========================================================================
// 2. DIAGNOSTICS & SYSTEM DETECTOR
// ==========================================================================
function detectSystemInfo() {
    const osElement = document.getElementById('sys-os');
    const browserElement = document.getElementById('sys-browser');
    const resolutionElement = document.getElementById('sys-resolution');
    const networkElement = document.getElementById('sys-network');
    const uaElement = document.getElementById('sys-ua');
    
    // 1. Detect OS
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    const ua = navigator.userAgent;
    let osName = "Unknown OS";
    
    if (ua.indexOf("Win") !== -1) osName = "Windows OS";
    else if (ua.indexOf("Mac") !== -1) osName = "macOS";
    else if (ua.indexOf("Linux") !== -1) osName = "Linux OS";
    else if (ua.indexOf("Android") !== -1) osName = "Android OS";
    else if (ua.indexOf("like Mac") !== -1) osName = "iOS Device";
    
    if (osElement) osElement.textContent = osName;
    
    // 2. Detect Browser
    let browserName = "Unknown Browser";
    if (ua.indexOf("Chrome") !== -1 && ua.indexOf("Edg") === -1) browserName = "Google Chrome";
    else if (ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1) browserName = "Apple Safari";
    else if (ua.indexOf("Firefox") !== -1) browserName = "Mozilla Firefox";
    else if (ua.indexOf("Edg") !== -1) browserName = "Microsoft Edge";
    else if (ua.indexOf("OPR") !== -1 || ua.indexOf("Opera") !== -1) browserName = "Opera Browser";
    
    if (browserElement) browserElement.textContent = browserName;
    
    // 3. Screen Resolution
    if (resolutionElement) {
        resolutionElement.textContent = `${window.screen.width} x ${window.screen.height} (Pixel)`;
    }
    
    // 4. Network Info
    function updateNetworkStatus() {
        if (networkElement) {
            networkElement.textContent = navigator.onLine ? "Online (Terhubung)" : "Offline (Terputus)";
            networkElement.style.color = navigator.onLine ? "#10b981" : "#ef4444";
        }
    }
    updateNetworkStatus();
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);
    
    // 5. Raw User Agent
    if (uaElement) uaElement.textContent = ua;
}

// Battery Info API Setup
function setupBatteryAPI() {
    const batteryFill = document.getElementById('battery-level-fill');
    const batteryPerc = document.getElementById('battery-percentage');
    const batteryStatus = document.getElementById('battery-status');
    const batteryTime = document.getElementById('battery-time');
    const chargingIcon = document.getElementById('battery-charging-icon');
    
    if (!navigator.getBattery) {
        if (batteryStatus) batteryStatus.textContent = "Tidak Didukung Browser";
        if (batteryPerc) batteryPerc.textContent = "N/A";
        if (batteryTime) batteryTime.textContent = "Buka di Chrome/Edge/Opera";
        return;
    }
    
    navigator.getBattery().then(battery => {
        function updateAllBatteryDetails() {
            // Update Fill width
            const levelPercent = Math.round(battery.level * 100);
            if (batteryFill) {
                batteryFill.style.width = `${levelPercent}%`;
                // Color grading based on level
                if (battery.level <= 0.2) {
                    batteryFill.style.background = "linear-gradient(90deg, #ef4444, #dc2626)";
                } else if (battery.level <= 0.5) {
                    batteryFill.style.background = "linear-gradient(90deg, #f59e0b, #d97706)";
                } else {
                    batteryFill.style.background = "linear-gradient(90deg, #10b981, #059669)";
                }
            }
            
            // Percentage text
            if (batteryPerc) batteryPerc.textContent = `${levelPercent}%`;
            
            // Charging icon toggle
            if (chargingIcon) {
                if (battery.charging) {
                    chargingIcon.classList.remove('hidden');
                } else {
                    chargingIcon.classList.add('hidden');
                }
            }
            
            // Status text
            if (batteryStatus) {
                batteryStatus.textContent = battery.charging ? "Mengisi Daya" : "Menggunakan Baterai";
            }
            
            // Time remaining calculation
            if (batteryTime) {
                if (battery.charging) {
                    if (battery.chargingTime === Infinity) {
                        batteryTime.textContent = "Menghitung durasi penuh...";
                    } else {
                        const mins = Math.round(battery.chargingTime / 60);
                        const hrs = Math.floor(mins / 60);
                        batteryTime.textContent = hrs > 0 ? `${hrs} Jam ${mins % 60} Menit` : `${mins} Menit`;
                    }
                } else {
                    if (battery.dischargingTime === Infinity) {
                        batteryTime.textContent = "Menghitung sisa waktu...";
                    } else {
                        const mins = Math.round(battery.dischargingTime / 60);
                        const hrs = Math.floor(mins / 60);
                        batteryTime.textContent = hrs > 0 ? `${hrs} Jam ${mins % 60} Menit` : `${mins} Menit`;
                    }
                }
            }
        }
        
        // Initial call
        updateAllBatteryDetails();
        
        // Listeners for battery updates
        battery.addEventListener('levelchange', updateAllBatteryDetails);
        battery.addEventListener('chargingchange', updateAllBatteryDetails);
        battery.addEventListener('chargingtimechange', updateAllBatteryDetails);
        battery.addEventListener('dischargingtimechange', updateAllBatteryDetails);
    });
}

// ==========================================================================
// 3. KEYBOARD TESTER
// ==========================================================================
function setupKeyboardTester() {
    const lastKeyDisplay = document.getElementById('last-key-pressed');
    const lastCodeDisplay = document.getElementById('last-key-code');
    const resetKbBtn = document.getElementById('reset-keyboard-btn');
    
    // Reset virtual keyboard layout
    if (resetKbBtn) {
        resetKbBtn.addEventListener('click', () => {
            const keys = document.querySelectorAll('.key');
            keys.forEach(key => {
                key.classList.remove('active', 'tested');
            });
            lastKeyDisplay.textContent = '-';
            lastCodeDisplay.textContent = 'Code: -';
        });
    }

    // Keydown event listener
    window.addEventListener('keydown', (e) => {
        // Prevent browser actions like Tab, Alt, Backspace ONLY when Keyboard Page is open
        const isKeyboardPageActive = document.getElementById('keyboard').classList.contains('active-page');
        if (isKeyboardPageActive) {
            e.preventDefault();
        }
        
        const code = e.code;
        const keyChar = e.key;
        
        // Log latest press info
        if (lastKeyDisplay && lastCodeDisplay) {
            lastKeyDisplay.textContent = keyChar === ' ' ? 'Spacebar' : keyChar;
            lastCodeDisplay.textContent = `Code: ${code}`;
        }
        
        // Find virtual key element
        const virtualKey = document.querySelector(`.key[data-code="${code}"]`);
        if (virtualKey) {
            virtualKey.classList.add('active', 'tested');
        }
    });

    // Keyup event listener
    window.addEventListener('keyup', (e) => {
        const code = e.code;
        const virtualKey = document.querySelector(`.key[data-code="${code}"]`);
        if (virtualKey) {
            virtualKey.classList.remove('active');
        }
    });
}

// ==========================================================================
// 4. SCREEN TESTER (DEAD PIXEL & CONTRAST OVERLAYS)
// ==========================================================================
function setupScreenTester() {
    const startDeadpixel = document.getElementById('start-deadpixel-btn');
    const startContrast = document.getElementById('start-contrast-btn');
    const deadpixelOverlay = document.getElementById('deadpixel-overlay');
    const contrastOverlay = document.getElementById('contrast-overlay');
    const contrastContainer = document.getElementById('contrast-display-container');

    // Deadpixel variables
    const deadPixelColors = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
    let deadPixelIndex = 0;

    // Toggle full screen helper
    function enterFullscreen(element) {
        if (element.requestFullscreen) element.requestFullscreen();
        else if (element.mozRequestFullScreen) element.mozRequestFullScreen();
        else if (element.webkitRequestFullscreen) element.webkitRequestFullscreen();
        else if (element.msRequestFullscreen) element.msRequestFullscreen();
        element.classList.remove('hidden');
    }

    function exitFullscreen() {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.mozCancelFullScreen) document.mozCancelFullScreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen().catch(() => {});
        else if (document.msExitFullscreen) document.msExitFullscreen().catch(() => {});
    }

    // 1. Dead Pixel Overlay Trigger
    if (startDeadpixel && deadpixelOverlay) {
        startDeadpixel.addEventListener('click', () => {
            deadPixelIndex = 0;
            deadpixelOverlay.style.backgroundColor = deadPixelColors[deadPixelIndex];
            enterFullscreen(deadpixelOverlay);
        });

        // Click overlay to cycle colors
        deadpixelOverlay.addEventListener('click', () => {
            deadPixelIndex++;
            if (deadPixelIndex < deadPixelColors.length) {
                deadpixelOverlay.style.backgroundColor = deadPixelColors[deadPixelIndex];
            } else {
                exitFullscreen();
                deadpixelOverlay.classList.add('hidden');
            }
        });
    }

    // Contrast grids patterns
    let contrastPatternIndex = 0;
    
    // 2. Contrast Overlay Trigger
    if (startContrast && contrastOverlay && contrastContainer) {
        startContrast.addEventListener('click', () => {
            contrastPatternIndex = 0;
            renderContrastPattern();
            enterFullscreen(contrastOverlay);
        });

        contrastOverlay.addEventListener('click', () => {
            contrastPatternIndex++;
            if (contrastPatternIndex < 4) { // 4 patterns total
                renderContrastPattern();
            } else {
                exitFullscreen();
                contrastOverlay.classList.add('hidden');
            }
        });
    }

    function renderContrastPattern() {
        contrastContainer.innerHTML = '';
        contrastContainer.style.width = '100vw';
        contrastContainer.style.height = '100vh';
        
        if (contrastPatternIndex === 0) {
            // Pattern 0: Grayscale vertical blocks (16 increments)
            contrastContainer.style.display = 'flex';
            for (let i = 0; i < 16; i++) {
                const block = document.createElement('div');
                block.style.flex = '1';
                block.style.height = '100%';
                const colorVal = Math.round((i / 15) * 255);
                block.style.backgroundColor = `rgb(${colorVal},${colorVal},${colorVal})`;
                contrastContainer.appendChild(block);
            }
        } else if (contrastPatternIndex === 1) {
            // Pattern 1: Checkerboard grid
            contrastContainer.style.display = 'grid';
            contrastContainer.style.gridTemplateColumns = 'repeat(32, 1fr)';
            contrastContainer.style.gridTemplateRows = 'repeat(24, 1fr)';
            
            for (let r = 0; r < 24; r++) {
                for (let c = 0; c < 32; c++) {
                    const block = document.createElement('div');
                    block.style.backgroundColor = (r + c) % 2 === 0 ? '#000000' : '#ffffff';
                    contrastContainer.appendChild(block);
                }
            }
        } else if (contrastPatternIndex === 2) {
            // Pattern 2: RGB primary spectrum sweeps
            contrastContainer.style.display = 'flex';
            contrastContainer.style.flexDirection = 'column';
            
            const channels = ['red', 'green', 'blue'];
            channels.forEach(ch => {
                const strip = document.createElement('div');
                strip.style.flex = '1';
                strip.style.display = 'flex';
                for (let i = 0; i < 32; i++) {
                    const val = Math.round((i / 31) * 255);
                    const block = document.createElement('div');
                    block.style.flex = '1';
                    block.style.height = '100%';
                    if (ch === 'red') block.style.backgroundColor = `rgb(${val},0,0)`;
                    else if (ch === 'green') block.style.backgroundColor = `rgb(0,${val},0)`;
                    else if (ch === 'blue') block.style.backgroundColor = `rgb(0,0,${val})`;
                    strip.appendChild(block);
                }
                contrastContainer.appendChild(strip);
            });
        } else if (contrastPatternIndex === 3) {
            // Pattern 3: Fine mesh white grid lines on black
            contrastContainer.style.backgroundColor = '#000000';
            contrastContainer.style.display = 'flex';
            contrastContainer.style.alignItems = 'center';
            contrastContainer.style.justifyContent = 'center';
            
            const gridCanvas = document.createElement('canvas');
            gridCanvas.width = window.innerWidth;
            gridCanvas.height = window.innerHeight;
            const ctx = gridCanvas.getContext('2d');
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            
            // Draw grid lines
            const gridSize = 40;
            for (let x = 0; x < gridCanvas.width; x += gridSize) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, gridCanvas.height);
                ctx.stroke();
            }
            for (let y = 0; y < gridCanvas.height; y += gridSize) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(gridCanvas.width, y);
                ctx.stroke();
            }
            contrastContainer.appendChild(gridCanvas);
        }
    }

    // Capture ESC key to exit screen overlays
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (deadpixelOverlay && !deadpixelOverlay.classList.contains('hidden')) {
                exitFullscreen();
                deadpixelOverlay.classList.add('hidden');
            }
            if (contrastOverlay && !contrastOverlay.classList.contains('hidden')) {
                exitFullscreen();
                contrastOverlay.classList.add('hidden');
            }
        }
    });

    // Listen for fullscreen change event to close overlays if user exits with Esc
    const handleFullscreenChange = () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            if (deadpixelOverlay) deadpixelOverlay.classList.add('hidden');
            if (contrastOverlay) contrastOverlay.classList.add('hidden');
        }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
}

// ==========================================================================
// 5. AUDIO & MIC TESTER
// ==========================================================================
function setupAudioTester() {
    const playLeft = document.getElementById('play-left-btn');
    const playRight = document.getElementById('play-right-btn');
    const playStereo = document.getElementById('play-stereo-btn');
    const sweepBtn = document.getElementById('sweep-btn');
    const sweepFreq = document.getElementById('sweep-freq-display');
    
    const startMicBtn = document.getElementById('start-mic-btn');
    
    // Left, Right, Stereo synthesised sound
    function playTone(panDirection) {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        let pannerNode;
        if (audioCtx.createStereoPanner) {
            pannerNode = audioCtx.createStereoPanner();
            pannerNode.pan.value = panDirection;
        } else {
            // Fallback for Safari
            pannerNode = audioCtx.createPanner();
            pannerNode.panningModel = 'HRTF';
            pannerNode.setPosition(panDirection, 0, 0);
        }
        
        osc.connect(gainNode);
        gainNode.connect(pannerNode);
        pannerNode.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime); // Standard 440Hz beep
        
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
    }
    
    if (playLeft) playLeft.addEventListener('click', () => playTone(-1.0));
    if (playRight) playRight.addEventListener('click', () => playTone(1.0));
    if (playStereo) playStereo.addEventListener('click', () => playTone(0.0));
    
    // Audio Frequency Sweep
    let sweepAudioCtx;
    if (sweepBtn) {
        sweepBtn.addEventListener('click', () => {
            if (sweepAudioCtx && sweepAudioCtx.state === 'running') return;
            
            sweepAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = sweepAudioCtx.createOscillator();
            const gain = sweepAudioCtx.createGain();
            
            osc.connect(gain);
            gain.connect(sweepAudioCtx.destination);
            
            osc.type = 'sine';
            const now = sweepAudioCtx.currentTime;
            osc.frequency.setValueAtTime(100, now);
            osc.frequency.exponentialRampToValueAtTime(10000, now + 4);
            
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 4);
            
            osc.start(now);
            osc.stop(now + 4);
            
            // Sweep Counter display
            const startVal = 100;
            const endVal = 10000;
            const duration = 4000;
            const startTime = Date.now();
            
            function step() {
                const elapsed = Date.now() - startTime;
                if (elapsed < duration) {
                    const ratio = elapsed / duration;
                    // logarithmic scaling for audio feel
                    const currentFreq = Math.round(startVal * Math.pow(endVal / startVal, ratio));
                    if (sweepFreq) sweepFreq.textContent = `${currentFreq} Hz`;
                    requestAnimationFrame(step);
                } else {
                    if (sweepFreq) sweepFreq.textContent = "Selesai (10 kHz)";
                }
            }
            step();
        });
    }

    // Microphone setup
    if (startMicBtn) {
        startMicBtn.addEventListener('click', startMic);
    }
}

// Live Mic Visualizer variables
let micStream = null;
let micAudioCtx = null;
let micAnalyser = null;
let micAnimId = null;

function startMic() {
    const startMicBtn = document.getElementById('start-mic-btn');
    const statusText = document.getElementById('mic-status-text');
    const canvas = document.getElementById('mic-visualizer');
    
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            micStream = stream;
            micAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
            micAnalyser = micAudioCtx.createAnalyser();
            micAnalyser.fftSize = 256;
            
            const source = micAudioCtx.createMediaStreamSource(stream);
            source.connect(micAnalyser);
            
            if (statusText) {
                statusText.textContent = "Mic Aktif";
                statusText.className = "mic-status-active";
            }
            if (startMicBtn) startMicBtn.disabled = true;
            
            // Fix canvas bounds
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = 120;
            
            const bufferLength = micAnalyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            
            function drawWave() {
                if (!micStream) return;
                micAnimId = requestAnimationFrame(drawWave);
                
                micAnalyser.getByteFrequencyData(dataArray);
                
                ctx.fillStyle = '#060710';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                const barWidth = (canvas.width / bufferLength) * 1.6;
                let barHeight;
                let x = 0;
                
                for (let i = 0; i < bufferLength; i++) {
                    barHeight = dataArray[i] / 2;
                    
                    // Neon gradient spectrum color calculation
                    const percent = i / bufferLength;
                    const r = Math.round(0 + percent * 127);
                    const g = Math.round(242 - percent * 100);
                    const b = Math.round(254 - percent * 0);
                    
                    ctx.fillStyle = `rgb(${r},${g},${b})`;
                    ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
                    
                    x += barWidth;
                }
            }
            drawWave();
        })
        .catch(err => {
            console.error("Camera/Mic Media Error: ", err);
            alert("Gagal mengakses microphone. Pastikan izin akses diberikan.");
        });
}

function stopMic() {
    const startMicBtn = document.getElementById('start-mic-btn');
    const statusText = document.getElementById('mic-status-text');
    
    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
        micStream = null;
    }
    if (micAudioCtx) {
        micAudioCtx.close();
        micAudioCtx = null;
    }
    if (micAnimId) {
        cancelAnimationFrame(micAnimId);
        micAnimId = null;
    }
    if (statusText) {
        statusText.textContent = "Mic Belum Aktif";
        statusText.className = "mic-status-idle";
    }
    if (startMicBtn) startMicBtn.disabled = false;
}

// ==========================================================================
// 6. WEBCAM TESTER
// ==========================================================================
let webcamStream = null;
let webcamFpsInterval = null;
let camFpsReqId = null;

function setupWebcamTester() {
    const startCamBtn = document.getElementById('start-cam-btn');
    const capturePhotoBtn = document.getElementById('capture-photo-btn');
    const video = document.getElementById('webcam-stream');
    const photoCanvas = document.getElementById('photo-canvas');
    
    if (startCamBtn && video) {
        startCamBtn.addEventListener('click', () => {
            if (webcamStream) {
                stopWebcam();
                return;
            }
            
            navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } })
                .then(stream => {
                    webcamStream = stream;
                    video.srcObject = stream;
                    document.querySelector('.video-placeholder').classList.add('hidden');
                    if (capturePhotoBtn) capturePhotoBtn.disabled = false;
                    
                    startCamBtn.innerHTML = '<i data-lucide="video-off"></i> Matikan Webcam';
                    startCamBtn.className = "btn btn-danger";
                    lucide.createIcons();
                    
                    video.onloadedmetadata = () => {
                        document.getElementById('cam-resolution').textContent = `Resolusi: ${video.videoWidth}x${video.videoHeight}`;
                        
                        // Start FPS tracking
                        let frameCount = 0;
                        let lastTime = performance.now();
                        
                        function countFrames() {
                            frameCount++;
                            const now = performance.now();
                            if (now - lastTime >= 1000) {
                                const fps = Math.round((frameCount * 1000) / (now - lastTime));
                                document.getElementById('cam-fps').textContent = `FPS: ${fps}`;
                                frameCount = 0;
                                lastTime = now;
                            }
                            if (webcamStream && webcamStream.active) {
                                camFpsReqId = requestAnimationFrame(countFrames);
                            }
                        }
                        countFrames();
                    };
                })
                .catch(err => {
                    console.error("Webcam Error: ", err);
                    alert("Kamera gagal diakses. Cek izin browser.");
                });
        });
    }

    if (capturePhotoBtn && video && photoCanvas) {
        capturePhotoBtn.addEventListener('click', () => {
            const ctx = photoCanvas.getContext('2d');
            photoCanvas.width = video.videoWidth;
            photoCanvas.height = video.videoHeight;
            
            // Draw snapshot frame
            ctx.drawImage(video, 0, 0, photoCanvas.width, photoCanvas.height);
            photoCanvas.classList.remove('hidden');
            document.querySelector('.photo-placeholder').classList.add('hidden');
        });
    }
}

function stopWebcam() {
    const video = document.getElementById('webcam-stream');
    const startCamBtn = document.getElementById('start-cam-btn');
    const capturePhotoBtn = document.getElementById('capture-photo-btn');
    
    if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
        webcamStream = null;
    }
    
    if (camFpsReqId) {
        cancelAnimationFrame(camFpsReqId);
        camFpsReqId = null;
    }
    
    if (video) {
        video.srcObject = null;
        document.querySelector('.video-placeholder').classList.remove('hidden');
    }
    
    if (capturePhotoBtn) capturePhotoBtn.disabled = true;
    
    if (startCamBtn) {
        startCamBtn.innerHTML = '<i data-lucide="video"></i> Hidupkan Webcam';
        startCamBtn.className = "btn btn-primary";
        lucide.createIcons();
    }
    
    document.getElementById('cam-resolution').textContent = `Resolusi: -`;
    document.getElementById('cam-fps').textContent = `FPS: -`;
}

// ==========================================================================
// 7. PERFORMANCE & STRESS TESTER (CPU / GPU)
// ==========================================================================
let stressWorkers = [];

function setupStressTester() {
    const startStress = document.getElementById('start-stress-btn');
    const stressCores = document.getElementById('stress-cores');
    const stressDuration = document.getElementById('stress-duration');
    const stressProgressBar = document.getElementById('stress-progress-bar');
    const cpuScore = document.getElementById('cpu-ops-score');
    const stressStatus = document.getElementById('stress-status');
    
    const toggleGpuBtn = document.getElementById('toggle-gpu-btn');

    // Web worker blob setup to bypass local CORS rules
    const workerBlobCode = `
        self.onmessage = function(e) {
            const duration = e.data.duration * 1000;
            const startTime = Date.now();
            let ops = 0;
            while (Date.now() - startTime < duration) {
                // Calculation loop
                let x = Math.sqrt(Math.random() * 100000);
                ops++;
            }
            self.postMessage({ ops });
        };
    `;
    const blob = new Blob([workerBlobCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);

    if (startStress) {
        startStress.addEventListener('click', () => {
            if (stressStatus.classList.contains('stress-status-running')) return;
            
            const coresCount = parseInt(stressCores.value);
            const durationSec = parseInt(stressDuration.value);
            
            // Set UI to loading state
            stressStatus.textContent = "Status: Running...";
            stressStatus.className = "stress-status-running";
            startStress.disabled = true;
            stressProgressBar.style.width = '0%';
            
            // Spawn workers
            stressWorkers = [];
            let finishedWorkers = 0;
            let totalOps = 0;
            
            // Animation for bar
            const startTime = Date.now();
            const totalDuration = durationSec * 1000;
            
            const progressInterval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const percent = Math.min(100, Math.round((elapsed / totalDuration) * 100));
                stressProgressBar.style.width = `${percent}%`;
                
                if (elapsed >= totalDuration) {
                    clearInterval(progressInterval);
                }
            }, 100);
            
            for (let i = 0; i < coresCount; i++) {
                const worker = new Worker(workerUrl);
                stressWorkers.push(worker);
                
                worker.onmessage = function(e) {
                    totalOps += e.data.ops;
                    finishedWorkers++;
                    
                    if (finishedWorkers === coresCount) {
                        // Complete stress test
                        const opsPerSec = Math.round(totalOps / durationSec);
                        cpuScore.textContent = `${opsPerSec.toLocaleString('id-ID')} ops/detik`;
                        
                        stressStatus.textContent = "Status: Selesai";
                        stressStatus.className = "stress-status-complete";
                        startStress.disabled = false;
                        
                        // Terminate all workers
                        stressWorkers.forEach(w => w.terminate());
                        stressWorkers = [];
                    }
                };
                
                worker.postMessage({ duration: durationSec });
            }
        });
    }

    // GPU Benchmark Setup
    if (toggleGpuBtn) {
        toggleGpuBtn.addEventListener('click', startGpuBenchmark);
    }
}

// GPU visual visualizer
let gpuRunning = false;
let gpuAnimationId = null;
let gpuParticles = [];
let gpuLastFpsTime = 0;
let gpuFrameCount = 0;

function startGpuBenchmark() {
    const canvas = document.getElementById('gpu-benchmark-canvas');
    const toggleGpuBtn = document.getElementById('toggle-gpu-btn');
    const fpsCount = document.getElementById('gpu-fps-count');
    
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    if (gpuRunning) {
        gpuRunning = false;
        cancelAnimationFrame(gpuAnimationId);
        toggleGpuBtn.innerHTML = '<i data-lucide="play"></i> Mulai Benchmark GPU';
        lucide.createIcons();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }
    
    gpuRunning = true;
    toggleGpuBtn.innerHTML = '<i data-lucide="square"></i> Stop Benchmark GPU';
    lucide.createIcons();
    
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 180;
    
    // Initialize stars particles
    gpuParticles = [];
    for (let i = 0; i < 200; i++) {
        gpuParticles.push({
            x: (Math.random() - 0.5) * 300,
            y: (Math.random() - 0.5) * 300,
            z: Math.random() * 300,
            color: `hsl(${(Math.random() * 60) + 180}, 100%, 65%)` // Blue-cyan shade
        });
    }
    
    gpuLastFpsTime = performance.now();
    gpuFrameCount = 0;
    
    function renderFrame() {
        if (!gpuRunning) return;
        
        // Fading trail effect
        ctx.fillStyle = 'rgba(6, 7, 16, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        
        gpuParticles.forEach(p => {
            // Speed factor
            p.z -= 1.8;
            if (p.z <= 0) p.z = 300;
            
            // Project projection
            const scale = 140 / p.z;
            const px = p.x * scale + cx;
            const py = p.y * scale + cy;
            
            if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
                const radius = Math.max(1, (1 - p.z / 300) * 5);
                ctx.beginPath();
                ctx.arc(px, py, radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                
                // Cyan purple glow shadows
                ctx.shadowBlur = 8;
                ctx.shadowColor = p.color;
                ctx.fill();
                ctx.shadowBlur = 0; // reset
            }
        });
        
        // Calculate Frame rate
        gpuFrameCount++;
        const now = performance.now();
        if (now - gpuLastFpsTime >= 1000) {
            const fps = Math.round((gpuFrameCount * 1000) / (now - gpuLastFpsTime));
            if (fpsCount) fpsCount.textContent = fps;
            gpuFrameCount = 0;
            gpuLastFpsTime = now;
        }
        
        gpuAnimationId = requestAnimationFrame(renderFrame);
    }
    renderFrame();
}

// ==========================================================================
// 8. PHYSICAL CHECKLIST & PORTS
// ==========================================================================
function setupChecklist() {
    const checkboxes = document.querySelectorAll('.chk-item');
    checkboxes.forEach(chk => {
        chk.addEventListener('change', () => {
            // Auto calculate physical checklist status
            let checkedCount = 0;
            checkboxes.forEach(c => { if (c.checked) checkedCount++; });
            
            testModules.checklist = (checkedCount > 0);
            updateProgress();
            updateChecklistReportBadges();
        });
    });
}

function updateChecklistReportBadges() {
    const chkUsb = document.getElementById('chk-usb');
    const chkHdmi = document.getElementById('chk-hdmi');
    const chkJack = document.getElementById('chk-audiojack');
    const chkCharger = document.getElementById('chk-charger');
    
    const chkWifi = document.getElementById('chk-wifi');
    const chkBt = document.getElementById('chk-bluetooth');
    
    const chkRam = document.getElementById('chk-ram');
    const chkStor = document.getElementById('chk-storage');
    const chkFan = document.getElementById('chk-fan');
    
    // 1. Ports
    const repPorts = document.getElementById('rep-phys-ports');
    if (repPorts) {
        const portsArr = [chkUsb, chkHdmi, chkJack, chkCharger];
        const checked = portsArr.filter(c => c && c.checked).length;
        if (checked === 4) {
            repPorts.textContent = "Semua Normal";
            repPorts.className = "rep-badge badge-passed";
        } else if (checked > 0) {
            repPorts.textContent = "Ada Catatan";
            repPorts.className = "rep-badge badge-pending";
        } else {
            repPorts.textContent = "Belum Cek";
            repPorts.className = "rep-badge badge-pending";
        }
    }
    
    // 2. Wireless
    const repWireless = document.getElementById('rep-phys-wireless');
    if (repWireless) {
        const wirelessArr = [chkWifi, chkBt];
        const checked = wirelessArr.filter(c => c && c.checked).length;
        if (checked === 2) {
            repWireless.textContent = "Semua Terhubung";
            repWireless.className = "rep-badge badge-passed";
        } else if (checked > 0) {
            repWireless.textContent = "Ada Catatan";
            repWireless.className = "rep-badge badge-pending";
        } else {
            repWireless.textContent = "Belum Cek";
            repWireless.className = "rep-badge badge-pending";
        }
    }
    
    // 3. Memory Storage
    const repStorage = document.getElementById('rep-phys-storage');
    if (repStorage) {
        const storeArr = [chkRam, chkStor, chkFan];
        const checked = storeArr.filter(c => c && c.checked).length;
        if (checked === 3) {
            repStorage.textContent = "Sesuai Spek";
            repStorage.className = "rep-badge badge-passed";
        } else if (checked > 0) {
            repStorage.textContent = "Ada Catatan";
            repStorage.className = "rep-badge badge-pending";
        } else {
            repStorage.textContent = "Belum Cek";
            repStorage.className = "rep-badge badge-pending";
        }
    }
}

// ==========================================================================
// 9. FINAL REPORT PAGE & PRINT/PDF EXPORT
// ==========================================================================
function setupReportPage() {
    const dateField = document.getElementById('report-date');
    const testerNameInput = document.getElementById('report-tester-name');
    const sigTester = document.getElementById('report-sig-tester');
    const printBtn = document.getElementById('print-report-btn');
    
    // Auto fill date
    if (dateField) {
        const today = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        dateField.textContent = today.toLocaleDateString('id-ID', options);
    }
    
    // Dynamic signature binder
    if (testerNameInput && sigTester) {
        testerNameInput.addEventListener('input', () => {
            const val = testerNameInput.value.trim();
            sigTester.textContent = val ? `( ${val} )` : `( ____________________ )`;
        });
    }
    
    // Print window triggers
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            // Set date dynamic check just in case
            if (dateField) {
                const today = new Date();
                const options = { year: 'numeric', month: 'long', day: 'numeric' };
                dateField.textContent = today.toLocaleDateString('id-ID', options);
            }
            window.print();
        });
    }
}

function updateReportBadges() {
    // 1. Keyboard
    const repKb = document.getElementById('rep-status-keyboard');
    if (repKb) {
        repKb.textContent = testModules.keyboard ? "BERFUNGSI (OK)" : "Belum Diuji";
        repKb.className = testModules.keyboard ? "rep-badge badge-passed" : "rep-badge badge-pending";
    }
    
    // 2. Screen
    const repSc = document.getElementById('rep-status-screen');
    if (repSc) {
        repSc.textContent = testModules.screen ? "NORMAL (OK)" : "Belum Diuji";
        repSc.className = testModules.screen ? "rep-badge badge-passed" : "rep-badge badge-pending";
    }
    
    // 3. Audio
    const repAud = document.getElementById('rep-status-audio');
    if (repAud) {
        repAud.textContent = testModules.audio ? "BERFUNGSI (OK)" : "Belum Diuji";
        repAud.className = testModules.audio ? "rep-badge badge-passed" : "rep-badge badge-pending";
    }
    
    // 4. Mic
    const repMic = document.getElementById('rep-status-mic');
    if (repMic) {
        repMic.textContent = testModules.mic ? "BERFUNGSI (OK)" : "Belum Diuji";
        repMic.className = testModules.mic ? "rep-badge badge-passed" : "rep-badge badge-pending";
    }
    
    // 5. Webcam
    const repCam = document.getElementById('rep-status-camera');
    if (repCam) {
        repCam.textContent = testModules.camera ? "BERFUNGSI (OK)" : "Belum Diuji";
        repCam.className = testModules.camera ? "rep-badge badge-passed" : "rep-badge badge-pending";
    }
    
    // 6. Performance
    const repPerf = document.getElementById('rep-status-performance');
    if (repPerf) {
        repPerf.textContent = testModules.performance ? "STABIL (OK)" : "Belum Diuji";
        repPerf.className = testModules.performance ? "rep-badge badge-passed" : "rep-badge badge-pending";
    }
}

// ==========================================================================
// 10. ADVANCED SYSTEM APIS (STORAGE, WIRELESS & WEBUSB DETECTORS)
// ==========================================================================

// Estimate Storage Capacity using StorageManager estimate API
function setupStorageAPI() {
    const quotaDisplay = document.getElementById('browser-disk-quota');
    if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(estimate => {
            const quotaGb = (estimate.quota / (1024 * 1024 * 1024)).toFixed(1);
            const usageMb = (estimate.usage / (1024 * 1024)).toFixed(1);
            if (quotaDisplay) {
                quotaDisplay.textContent = `~ ${quotaGb} GB (Terpakai: ${usageMb} MB)`;
            }
        }).catch(err => {
            console.error("Storage estimation error:", err);
            if (quotaDisplay) quotaDisplay.textContent = "Error estimasi";
        });
    } else {
        if (quotaDisplay) quotaDisplay.textContent = "Tidak didukung browser";
    }
}

// Bluetooth availability hardware state check
function setupBluetoothStatus() {
    const btStatus = document.getElementById('bluetooth-hardware-status');
    if (navigator.bluetooth && navigator.bluetooth.getAvailability) {
        navigator.bluetooth.getAvailability().then(available => {
            if (btStatus) {
                btStatus.textContent = available ? "Hardware Aktif & Tersedia" : "Hardware Tidak Aktif/Tidak Ada";
                btStatus.style.color = available ? "#10b981" : "#ef4444";
            }
        }).catch(err => {
            if (btStatus) btStatus.textContent = "Izin ditolak / error";
        });
    } else {
        if (btStatus) btStatus.textContent = "Tidak didukung browser (gunakan Chrome/Edge)";
    }
}

// Network details speed estimate
function setupNetworkSpeed() {
    const netDownlink = document.getElementById('net-downlink');
    if (navigator.connection) {
        const type = navigator.connection.effectiveType || "N/A";
        const downlink = navigator.connection.downlink || "N/A";
        const rtt = navigator.connection.rtt || "N/A";
        if (netDownlink) {
            netDownlink.textContent = `${type.toUpperCase()} (~${downlink} Mbps, Latency: ${rtt}ms)`;
        }
        
        // Listen for changes
        navigator.connection.addEventListener('change', () => {
            const newType = navigator.connection.effectiveType || "N/A";
            const newDownlink = navigator.connection.downlink || "N/A";
            const newRtt = navigator.connection.rtt || "N/A";
            if (netDownlink) {
                netDownlink.textContent = `${newType.toUpperCase()} (~${newDownlink} Mbps, Latency: ${newRtt}ms)`;
            }
        });
    } else {
        if (netDownlink) netDownlink.textContent = "Mendeteksi secara online...";
    }
}

// Copy commands copy-to-clipboard handler
function setupCopyCommandBtns() {
    const copyBtns = document.querySelectorAll('.copy-cmd-btn');
    copyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target-code');
            const codeEl = document.getElementById(targetId);
            if (codeEl) {
                const textToCopy = codeEl.textContent;
                navigator.clipboard.writeText(textToCopy).then(() => {
                    const originalHtml = btn.innerHTML;
                    btn.innerHTML = '<i data-lucide="check"></i> Disalin!';
                    btn.style.borderColor = '#10b981';
                    btn.style.color = '#10b981';
                    lucide.createIcons();
                    setTimeout(() => {
                        btn.innerHTML = originalHtml;
                        btn.style.borderColor = '';
                        btn.style.color = '';
                        lucide.createIcons();
                      }, 2000);
                }).catch(err => {
                    console.error("Gagal menyalin teks", err);
                });
            }
        });
    });
}

// WebUSB connector scanner
let usbDevicesList = [];
function setupWebUSB() {
    const scanBtn = document.getElementById('scan-usb-btn');
    const listEl = document.getElementById('usb-device-list');
    
    // Auto load paired devices
    if (navigator.usb) {
        navigator.usb.getDevices().then(devices => {
            usbDevicesList = devices;
            renderUSBDevices();
        }).catch(err => console.error("Error loading USB devices:", err));
    }
    
    if (scanBtn) {
        scanBtn.addEventListener('click', () => {
            if (!navigator.usb) {
                alert("WebUSB API tidak didukung di browser ini. Gunakan Google Chrome atau Microsoft Edge.");
                return;
            }
            
            navigator.usb.requestDevice({ filters: [] })
                .then(device => {
                    // Check if already exists in list
                    const exists = usbDevicesList.some(d => d.serialNumber === device.serialNumber);
                    if (!exists) {
                        usbDevicesList.push(device);
                    }
                    renderUSBDevices();
                    alert(`Berhasil mendeteksi device USB: ${device.productName || 'Device USB Tidak Bernama'}`);
                })
                .catch(err => {
                    console.error("USB selection error:", err);
                });
        });
    }
    
    function renderUSBDevices() {
        if (!listEl) return;
        listEl.innerHTML = '';
        
        if (usbDevicesList.length === 0) {
            listEl.innerHTML = '<li class="usb-empty-li">Tidak ada device USB terhubung yang terpilih.</li>';
            return;
        }
        
        usbDevicesList.forEach(device => {
            const li = document.createElement('li');
            li.className = 'usb-device-li';
            const name = device.productName || "Device USB Aktif";
            const manufacturer = device.manufacturerName || "Brand Tidak Diketahui";
            li.innerHTML = `<i data-lucide="usb" class="color-cyan"></i> <strong>${name}</strong> <span style="opacity: 0.7; margin-left: 5px;">(${manufacturer})</span>`;
            listEl.appendChild(li);
        });
        
        lucide.createIcons();
    }
}
