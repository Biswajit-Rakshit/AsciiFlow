(function() {
    // DOM Elements
    const video = document.getElementById('source-video');
    const canvas = document.getElementById('processing-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const asciiOutput = document.getElementById('ascii-output');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const fileInput = document.getElementById('file-input');
    const resolutionSlider = document.getElementById('resolution');
    const resolutionVal = document.getElementById('resolution-val');
    const modeColorBtn = document.getElementById('mode-color-btn');
    const modeBwBtn = document.getElementById('mode-bw-btn');
    const statusBadge = document.getElementById('status-badge');
    const statusDot = document.getElementById('status-dot');
    const uploadModal = document.getElementById('upload-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    // Expanded density ramp (3x original) — used for both Color and B&W modes
    const DENSITY = " .'`^\",:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

    // App State
    const ASCII_WIDTH_AT_100 = 187.5;
    let asciiWidth = Math.floor(parseInt(resolutionSlider.value, 10) * ASCII_WIDTH_AT_100 / 100);
    let colorMode = 'color';
    let animationFrameId = null;
    let lastRenderTime = 0;
    const RENDER_THROTTLE_MS = 33; // ~30fps cap to prevent DOM thrashing

    /**
     * Updates the UI status indicator.
     * @param {string} text - Status label text.
     * @param {string} type - 'ok' | 'warn' | 'error'
     */
    function setStatus(text, type = 'ok') {
        statusBadge.textContent = text;
        statusDot.className = 'w-3 h-3 rounded-full ';
        if (type === 'ok') {
            statusDot.className += 'bg-emerald-500 animate-pulse';
            statusBadge.className = 'text-xs px-2.5 py-1 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800';
        } else if (type === 'warn') {
            statusDot.className += 'bg-amber-500';
            statusBadge.className = 'text-xs px-2.5 py-1 rounded-full bg-amber-950/80 text-amber-400 border border-amber-800';
        } else {
            statusDot.className += 'bg-rose-500';
            statusBadge.className = 'text-xs px-2.5 py-1 rounded-full bg-rose-950/80 text-rose-400 border border-rose-800';
        }
    }

    /**
     * Adjusts the font color class and toggle button styling.
     */
    function updateColorStyle() {
        asciiOutput.classList.remove('text-emerald-400', 'text-zinc-100', 'text-amber-400');
        if (colorMode === 'white') {
            asciiOutput.classList.add('text-zinc-100');
            modeBwBtn.className = 'px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors bg-emerald-600 text-white cursor-pointer';
            modeColorBtn.className = 'px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors text-zinc-400 hover:text-zinc-200 cursor-pointer';
        } else {
            modeColorBtn.className = 'px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors bg-emerald-600 text-white cursor-pointer';
            modeBwBtn.className = 'px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors text-zinc-400 hover:text-zinc-200 cursor-pointer';
        }
    }

    /**
     * Renders the current video frame onto the hidden canvas and converts pixels to ASCII.
     * Throttled to ~30fps to prevent DOM thrashing and flickering.
     */
    function renderFrame() {
        const now = performance.now();

        // Throttle render rate to prevent DOM thrashing
        if (now - lastRenderTime < RENDER_THROTTLE_MS) {
            animationFrameId = requestAnimationFrame(renderFrame);
            return;
        }
        lastRenderTime = now;

        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
            // Maintain aspect ratio, accounting for monospace character height being taller than width (~0.55 factor)
            const aspectRatio = video.videoHeight / video.videoWidth;
            const width = asciiWidth;
            const height = Math.max(1, Math.floor(width * aspectRatio * 0.55));

            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }

            // Draw current video frame scaled down
            ctx.drawImage(video, 0, 0, width, height);

            try {
                const imageData = ctx.getImageData(0, 0, width, height);
                const pixels = imageData.data;
                const maxIdx = DENSITY.length - 1;

                if (colorMode === 'color') {
                    const rows = [];
                    for (let y = 0; y < height; y++) {
                        const row = [];
                        for (let x = 0; x < width; x++) {
                            const i = (y * width + x) * 4;
                            const r = pixels[i];
                            const g = pixels[i + 1];
                            const b = pixels[i + 2];

                            let brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                            brightness = Math.min(1, Math.max(0, (brightness - 0.5) * 1.25 + 0.5));

                            const char = DENSITY[Math.floor(brightness * maxIdx)];
                            const safeChar = char === ' ' ? '&nbsp;' : char;
                            row.push(`<span style="color:rgb(${r},${g},${b})">${safeChar}</span>`);
                        }
                        rows.push(row.join(''));
                    }
                    asciiOutput.innerHTML = rows.join('\n');
                } else {
                    const rows = [];
                    for (let y = 0; y < height; y++) {
                        const row = [];
                        for (let x = 0; x < width; x++) {
                            const i = (y * width + x) * 4;
                            const r = pixels[i];
                            const g = pixels[i + 1];
                            const b = pixels[i + 2];

                            let brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                            brightness = Math.min(1, Math.max(0, (brightness - 0.5) * 1.25 + 0.5));

                            const gray = Math.round(brightness * 255);
                            const char = DENSITY[Math.floor(brightness * maxIdx)];
                            const safeChar = char === ' ' ? '&nbsp;' : char === '&' ? '&amp;' : char;
                            row.push(`<span style="color:rgb(${gray},${gray},${gray})">${safeChar}</span>`);
                        }
                        rows.push(row.join(''));
                    }
                    asciiOutput.innerHTML = rows.join('\n');
                }

                // Hide upload modal if rendering succeeds
                uploadModal.classList.add('hidden');
            } catch (err) {
                // Usually triggered by CORS/Tainted canvas when opening HTML via file:// protocol
                uploadModal.classList.remove('hidden');
                setStatus('Select a video', 'warn');
                return;
            }
        }

        // Request the next frame to keep rendering smoothly
        animationFrameId = requestAnimationFrame(renderFrame);
    }

    /**
     * Starts video playback and begins the ASCII render loop.
     */
    function startPlayback() {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
        video.play().then(() => {
            playPauseBtn.textContent = 'Pause';
            setStatus('Playing (Loop)', 'ok');
            uploadModal.classList.add('hidden');
        }).catch(() => {
            // Autoplay might be blocked or clip.mp4 is missing
            playPauseBtn.textContent = 'Play';
        });
        animationFrameId = requestAnimationFrame(renderFrame);
    }

    // Event Listeners
    playPauseBtn.addEventListener('click', () => {
        if (video.paused) {
            startPlayback();
        } else {
            video.pause();
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
            playPauseBtn.textContent = 'Play';
            setStatus('Paused', 'warn');
        }
    });

    resolutionSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        asciiWidth = Math.floor(val * ASCII_WIDTH_AT_100 / 100);
        resolutionVal.textContent = `${val}%`;
    });

    modeColorBtn.addEventListener('click', () => {
        colorMode = 'color';
        updateColorStyle();
    });

    modeBwBtn.addEventListener('click', () => {
        colorMode = 'white';
        updateColorStyle();
    });

    // Handle local file upload
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            video.src = url;
            video.load();
            uploadModal.classList.add('hidden');
            startPlayback();
        }
    });

    closeModalBtn.addEventListener('click', () => {
        uploadModal.classList.add('hidden');
    });

    // Video lifecycle events
    let playbackStarted = false;

    video.addEventListener('canplay', () => {
        setStatus('Playing (Loop)', 'ok');
        uploadModal.classList.add('hidden');
        if (!playbackStarted) {
            playbackStarted = true;
            startPlayback();
        }
    });

    // Silently prompt the user to upload a video if clip.mp4 is not present
    video.addEventListener('error', () => {
        uploadModal.classList.remove('hidden');
        setStatus('Upload a video', 'warn');
    });

    // Double-check non-stop looping
    video.addEventListener('ended', () => {
        video.currentTime = 0;
        video.play();
    });

    // Initialize on window load (fallback if canplay already fired)
    window.addEventListener('load', () => {
        updateColorStyle();
        // Try to play immediately - if autoplay is blocked, user can click Play button
        if (video.readyState >= 2 && !playbackStarted) {
            playbackStarted = true;
            startPlayback();
        } else if (!playbackStarted) {
            // Video not ready yet, wait for canplay
            setStatus('Loading...', 'warn');
        }
    });

    // Ensure play works on user interaction (required by some browsers)
    document.addEventListener('click', () => {
        if (!playbackStarted && video.readyState >= 2) {
            playbackStarted = true;
            startPlayback();
        }
    }, { once: true });
})();