document.addEventListener("DOMContentLoaded", () => {

    // 1. AMBIL NAMA TAMU DARI URL (?to=Nama+Tamu)
    const urlParams = new URLSearchParams(window.location.search);
    const guest = urlParams.get('to');
    const guestNameEl = document.getElementById('guestName');
    if (guest && guestNameEl) {
        guestNameEl.textContent = guest.replace(/\+/g, ' ').trim();
    }

    // 2. BUKA UNDANGAN & PUTAR MUSIK OTOMATIS
    const openBtn = document.getElementById('openInvitation');
    const coverSection = document.getElementById('cover');
    const mainContent = document.getElementById('mainContent');
    const bgMusic = document.getElementById('bgMusic');
    const musicBtn = document.getElementById('musicBtn');
    let isPlaying = false;

    function syncMusicIcon(playing) {
        isPlaying = playing;
        if (!musicBtn) return;
        musicBtn.innerHTML = playing
            ? '<i class="fas fa-compact-disc fa-spin"></i>'
            : '<i class="fas fa-play"></i>';
    }

    if (bgMusic) {
        bgMusic.addEventListener('play', () => syncMusicIcon(true));
        bgMusic.addEventListener('pause', () => syncMusicIcon(false));
        bgMusic.addEventListener('ended', () => syncMusicIcon(false));
    }

    if (openBtn) {
        openBtn.addEventListener('click', (e) => {
            if (openBtn.tagName === 'A') {
                e.preventDefault();
            }

            if (coverSection) {
                coverSection.classList.add('fade-out-cover');
            }
            if (mainContent) {
                mainContent.classList.remove('hidden');
            }

            if (bgMusic) {
                bgMusic.play()
                    .then(() => syncMusicIcon(true))
                    .catch(() => syncMusicIcon(false));
            }

            setTimeout(() => {
                if (coverSection) {
                    coverSection.style.display = 'none';
                }
                initRevealJS();
            }, 600);
        });
    }

    // Kontrol Tombol Musik Play / Pause
    if (musicBtn) {
        musicBtn.addEventListener('click', () => {
            if (!bgMusic) return;

            if (isPlaying || !bgMusic.paused) {
                bgMusic.pause();
                syncMusicIcon(false);
            } else {
                bgMusic.play()
                    .then(() => syncMusicIcon(true))
                    .catch(() => syncMusicIcon(false));
            }
        });
    }

    // 3. REVEAL JS (FADE IN & FADE OUT DENGAN JEDA LEBIH LAMA)
    function initRevealJS() {
        if (typeof ScrollReveal !== "undefined") {
            const sr = ScrollReveal({
                duration: 1250,
                delay: 140,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                reset: true,
                viewFactor: 0.2,
                mobile: true
            });

            sr.reveal('.sr-up', {
                distance: '44px',
                origin: 'bottom',
                interval: 120
            });

            sr.reveal('.sr-left', {
                distance: '44px',
                origin: 'left',
                interval: 120
            });

            sr.reveal('.sr-right', {
                distance: '44px',
                origin: 'right',
                interval: 120
            });

            sr.reveal('.sr-floral', {
                distance: '24px',
                origin: 'top',
                interval: 160
            });
        }
    }

    // 4. HITUNG MUNDUR (COUNTDOWN TIMER)
    const weddingDate = new Date("January 17, 2027 08:00:00").getTime();
    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    function updateCountdown() {
        if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

        const now = Date.now();
        const distance = weddingDate - now;

        if (distance <= 0) {
            daysEl.innerText = "00";
            hoursEl.innerText = "00";
            minutesEl.innerText = "00";
            secondsEl.innerText = "00";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.innerText = String(days).padStart(2, "0");
        hoursEl.innerText = String(hours).padStart(2, "0");
        minutesEl.innerText = String(minutes).padStart(2, "0");
        secondsEl.innerText = String(seconds).padStart(2, "0");
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // 5. KELOPAK MAWAR JATUH OTOMATIS
    initRosePetals();
});

function initRosePetals() {
    const layer = document.getElementById('rosePetals');
    if (!layer) return;

    layer.innerHTML = '';
    const isMobile = window.innerWidth < 768;
    const petalCount = isMobile ? 16 : 26;

    for (let i = 0; i < petalCount; i++) {
        const petal = document.createElement('span');
        petal.className = 'rose-petal';

        const size = isMobile
            ? Math.floor(Math.random() * 7) + 11
            : Math.floor(Math.random() * 9) + 13;
        const leftPos = (Math.random() * 96).toFixed(2);
        const fallDuration = (Math.random() * 6 + 7.5).toFixed(2);
        const swayDuration = (Math.random() * 1.8 + 2.6).toFixed(2);
        const fallDelay = -(Math.random() * 10).toFixed(2);
        const swayX = (Math.random() * 18 + 14).toFixed(1);
        const startRot = Math.floor(Math.random() * 360);
        const opacity = (Math.random() * 0.25 + 0.68).toFixed(2);

        petal.style.setProperty('--petal-size', `${size}px`);
        petal.style.left = `${leftPos}%`;
        petal.style.setProperty('--fall-duration', `${fallDuration}s`);
        petal.style.setProperty('--sway-duration', `${swayDuration}s`);
        petal.style.setProperty('--fall-delay', `${fallDelay}s`);
        petal.style.setProperty('--sway-x', `${swayX}px`);
        petal.style.setProperty('--start-rot', `${startRot}deg`);
        petal.style.setProperty('--petal-opacity', opacity);

        layer.appendChild(petal);
    }
}

// 6. FUNGSI SALIN NOMOR REKENING (KOMPATIBEL FILE:// & HTTPS)
function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (_) {
        ok = false;
    }

    document.body.removeChild(textarea);
    return ok ? Promise.resolve() : Promise.reject(new Error('Copy failed'));
}

function copyText(elementId, btnElement) {
    const targetEl = document.getElementById(elementId);
    if (!targetEl) return;

    const textToCopy = targetEl.innerText.trim();
    const copyPromise = (navigator.clipboard && window.isSecureContext)
        ? navigator.clipboard.writeText(textToCopy).catch(() => fallbackCopyText(textToCopy))
        : fallbackCopyText(textToCopy);

    copyPromise.then(() => {
        if (!btnElement) return;

        if (!btnElement.dataset.originalHtml) {
            btnElement.dataset.originalHtml = btnElement.innerHTML;
        }

        btnElement.innerHTML = '<i class="fas fa-check"></i> Tersalin!';
        btnElement.style.background = '#E5C158';
        btnElement.style.color = '#6E0913';

        clearTimeout(btnElement._copyTimer);
        btnElement._copyTimer = setTimeout(() => {
            btnElement.innerHTML = btnElement.dataset.originalHtml;
            btnElement.style.background = '';
            btnElement.style.color = '';
        }, 2000);
    }).catch(() => {});
}