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

    // 6. RESERVASI, FEED BUBBLE SOSMED DI BAWAH FORM & POPUP OPSIONAL
    initRsvpFeed(guest);
});

function escapeHtml(text) {
    if (!text) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function initRsvpFeed(guestFromUrl) {
    const form = document.getElementById("rsvpForm");
    const nameInput = document.getElementById("rsvpName");
    const statusInput = document.getElementById("rsvpStatus");
    const messageInput = document.getElementById("rsvpMessage");
    const submitBtn = document.getElementById("rsvpSubmitBtn");
    const feedbackEl = document.getElementById("rsvpFeedback");
    const commentCountEl = document.getElementById("commentCount");
    const commentCountPopupEl = document.getElementById("commentCountPopup");
    const messageList = document.getElementById("messageList");
    const modalList = document.getElementById("commentsModalList");

    const modal = document.getElementById("commentsModal");
    const openBtn = document.getElementById("openCommentsPopup");
    const closeBtn = document.getElementById("closeCommentsModal");
    const backdrop = document.getElementById("closeCommentsBackdrop");
    const rsvpSection = document.getElementById("rsvp-section");

    if (!form || !messageList) return;

    if (guestFromUrl && nameInput && !nameInput.value) {
        nameInput.value = guestFromUrl.replace(/\+/g, ' ').trim();
    }

    function toggleModal(show) {
        if (!modal) return;
        modal.classList.toggle("hidden", !show);
    }

    openBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        toggleModal(true);
    });
    closeBtn?.addEventListener("click", (e) => {
        e.preventDefault();
        toggleModal(false);
    });
    backdrop?.addEventListener("click", () => toggleModal(false));

    // Contoh bubble komen awal di preview lokal (kosongkan jadi [] saat produksi jika mau)
    const demoComments = [
        {
            nama: "Kakak Sepupu",
            kehadiran: "Hadir",
            pesan: "Barakallahu lakuma ya Rasyid & Rahma, lancar sampai hari H!",
            waktu: "19 Des 2026, 13:45"
        },
        {
            nama: "Bulek Ita",
            kehadiran: "Hadir",
            pesan: "Semoga menjadi keluarga sakinah mawaddah warahmah.",
            waktu: "19 Des 2026, 14:02"
        }
    ];

    const LOCAL_KEY = "undangan_rasyid_rahma_feed_v1";
    let memoryComments = [...demoComments];

    function readLocalList() {
        try {
            const raw = localStorage.getItem(LOCAL_KEY);
            if (!raw) return [...demoComments];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length ? parsed : [...demoComments];
        } catch (_) {
            return memoryComments;
        }
    }

    function writeLocalEntry(entry) {
        const updated = [entry, ...readLocalList()].slice(0, 100);
        memoryComments = updated;
        try {
            localStorage.setItem(LOCAL_KEY, JSON.stringify(updated));
        } catch (_) {}
        return updated;
    }

    function getInitial(name) {
        const clean = (name || "T").trim();
        return clean.charAt(0).toUpperCase() || "T";
    }

    function buildSosmedHtml(items) {
        if (!items.length) {
            return "<p class='comment-empty'>Belum ada ucapan. Jadilah yang pertama!</p>";
        }

        return items.map((item) => {
            const safe = item || {};
            const status = safe.kehadiran || "Hadir";
            const badgeClass = status === "Hadir" ? "is-hadir" : "";

            return `
            <div class="sosmed-comment">
                <div class="sosmed-avatar">${escapeHtml(getInitial(safe.nama))}</div>
                <div class="sosmed-bubble">
                    <div class="sosmed-meta">
                        <span class="sosmed-name">${escapeHtml(safe.nama || "Tamu")}</span>
                        <span class="sosmed-badge ${badgeClass}">${escapeHtml(status)}</span>
                    </div>
                    <p class="sosmed-text">${escapeHtml(safe.pesan || "")}</p>
                    <small class="sosmed-time">${escapeHtml(safe.waktu || "")}</small>
                </div>
            </div>`;
        }).join("");
    }

    function renderFeed(items) {
        const countStr = String(items.length);
        if (commentCountEl) commentCountEl.textContent = countStr;
        if (commentCountPopupEl) commentCountPopupEl.textContent = countStr;

        const html = buildSosmedHtml(items);
        messageList.innerHTML = html;
        if (modalList) modalList.innerHTML = html;
    }

    const firebaseConfig = {
        apiKey: "AIzaSyDodeMu-wl1wMjFI8PAcA1LZEJZvxdCH0",
        authDomain: "undangan-rasyid-rahma-2014a.firebaseapp.com",
        databaseURL: "https://undangan-rasyid-rahma-2014a-default-rtdb.firebaseio.com",
        projectId: "undangan-rasyid-rahma-2014a",
        storageBucket: "undangan-rasyid-rahma-2014a.firebasestorage.app",
        messagingSenderId: "45419528951",
        appId: "1:45419528951:web:eba6859191e941bb23c9f2",
        measurementId: "G-R8K005715L"
    };

    const hasFirebaseConfig =
        typeof firebase !== "undefined" &&
        Boolean(firebaseConfig.apiKey) &&
        Boolean(firebaseConfig.databaseURL);

    let commentsRef = null;

    if (hasFirebaseConfig) {
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
        commentsRef = firebase.database().ref("ucapan_rasyid_rahma");
        commentsRef.on("value", (snapshot) => {
            if (!snapshot.exists()) return renderFeed([]);
            const data = snapshot.val() || {};
            const items = Object.keys(data).reverse().map((k) => data[k]);
            renderFeed(items);
        });
    } else {
        memoryComments = readLocalList();
        renderFeed(memoryComments);
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (window.location.protocol === "http:" || window.location.protocol === "https:") {
            window.history.replaceState(null, "", window.location.pathname + window.location.search + window.location.hash);
        }

        const nama = nameInput?.value.trim() || "";
        const kehadiran = statusInput?.value || "Hadir";
        const pesan = messageInput?.value.trim() || "";
        if (!nama || !pesan) return;

        if (submitBtn) submitBtn.disabled = true;
        if (feedbackEl) feedbackEl.textContent = "Mengirim...";

        const now = new Date();
        const waktu = now.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
            + ", " + now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

        const payload = { nama, kehadiran, pesan, waktu };

        const finishLocal = (msg) => {
            const updated = writeLocalEntry(payload);
            renderFeed(updated);
            if (messageInput) messageInput.value = "";
            if (feedbackEl) feedbackEl.textContent = msg;
            messageList.scrollTop = 0;
            rsvpSection?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };

        if (commentsRef) {
            commentsRef.push(payload)
                .then(() => {
                    if (messageInput) messageInput.value = "";
                    if (feedbackEl) feedbackEl.textContent = "Ucapanmu sudah tampil di bawah!";
                    messageList.scrollTop = 0;
                })
                .catch(() => finishLocal("Tersimpan di preview lokal (cek Rules Firebase)."))
                .finally(() => {
                    if (submitBtn) submitBtn.disabled = false;
                });
        } else {
            finishLocal("Ucapanmu sudah tampil di bawah (mode lokal).");
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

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

// 7. FUNGSI SALIN NOMOR REKENING (KOMPATIBEL FILE:// & HTTPS)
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

window.copyText = copyText;
