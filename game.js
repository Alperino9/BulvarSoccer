// Bulvar Soccer - Ana Oyun Motoru & Menü/Karakter/PC Kontrol/Hesap Silme Entegrasyonu
class BulvarSoccerGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // Önizleme Tuvalleri
        this.previewCanvas = document.getElementById('avatar-preview-canvas');
        this.previewCtx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;

        this.menuAvatarCanvas = document.getElementById('menu-avatar-canvas');
        this.menuAvatarCtx = this.menuAvatarCanvas ? this.menuAvatarCanvas.getContext('2d') : null;

        // Oyun Durumları
        this.state = 'MENU'; // 'CREATOR', 'MENU', 'PLAYING', 'GAMEOVER'
        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.maxCombo = 1;
        this.calimCount = 0;
        this.rainbowCount = 0;

        // Seviye Basamakları
        this.tierList = [
            { name: 'Çaylak', min: 0, max: 999, class: 'rank-caylak', icon: '🌱' },
            { name: 'Acemi', min: 1000, max: 2499, class: 'rank-acemi', icon: '🥈' },
            { name: 'Çırak', min: 2500, max: 4999, class: 'rank-cirak', icon: '🥉' },
            { name: 'Kalfa', min: 5000, max: 8499, class: 'rank-kalfa', icon: '🛡️' },
            { name: 'Usta', min: 8500, max: 12999, class: 'rank-usta', icon: '🎖️' },
            { name: 'Üstat', min: 13000, max: 18999, class: 'rank-ustat', icon: '⚡' },
            { name: 'Seçkin', min: 19000, max: 26999, class: 'rank-seckin', icon: '💎' },
            { name: 'Efsane', min: 27000, max: 36999, class: 'rank-efsane', icon: '⭐' },
            { name: 'Lider', min: 37000, max: 49999, class: 'rank-lider', icon: '🔥' },
            { name: 'Şampiyon', min: 50000, max: Infinity, class: 'rank-sampiyon', icon: '👑' }
        ];

        // 10 Oyuncu Kadrosu
        this.roster = [
            { num: 9, name: 'Alperino', role: 'Kaptan & Forvet', color: '#E65100', hair: '#222', skin: '#f5c6a5', speed: 1.35, aggro: 1.4, isCaptain: true },
            { num: 6, name: 'Mustafa', role: 'Kayarak Müdahale', color: '#1565C0', hair: '#1a1a1a', skin: '#f0be9b', speed: 1.2, slide: true },
            { num: 10, name: 'Uraz', role: 'Oyun Kurucu Stoper', color: '#D32F2F', hair: '#4a3728', skin: '#f8d2b0', speed: 1.25, sidePatrol: true },
            { num: 45, name: 'Ege', role: 'Hızlı Kanat Kesici', color: '#7B1FA2', hair: '#2c1e14', skin: '#f4c3a1', speed: 1.5, sprintChaser: true },
            { num: 17, name: 'Murathan', role: 'Gövde Savunması', color: '#388E3C', hair: '#111', skin: '#eeb894', speed: 1.1, broadHitbox: true },
            { num: 15, name: 'Kürşat', role: 'Ani Çıkış Yapan', color: '#C2185B', hair: '#3b2f2f', skin: '#f6cbab', speed: 1.3, feintStep: true },
            { num: 2, name: 'Yusuf', role: 'Sağ Bek Kademesi', color: '#F57C00', hair: '#201a15', skin: '#f2bd99', speed: 1.15, blockStance: true },
            { num: 7, name: 'Aras', role: 'Çevik Defans', color: '#0097A7', hair: '#2a221b', skin: '#f7d0b3', speed: 1.4, agile: true },
            { num: 25, name: 'Poyraz', role: 'Pres Canavarı', color: '#5D4037', hair: '#1c1b18', skin: '#f0bb95', speed: 1.3, relentless: true },
            { num: 1, name: 'Arda', role: 'Süper Kaleci', color: '#00E676', hair: '#111', skin: '#f8d4b8', speed: 1.1, isKeeper: true, keeperDive: true }
        ];

        // Kamera & Saha
        this.cameraY = 0;
        this.pitchWidth = 480;
        this.pitchHeight = 800;

        // Cihazdaki Oyuncu Profili
        this.customPlayer = leaderboard.getActivePlayer() || {
            name: 'BulvarYıldızı',
            number: 10,
            skinColor: '#F5C6A5',
            hairStyle: 'slick',
            hairColor: '#1a1a1a',
            kitStyle: 'bulvar-classic',
            bootColor: '#00E676'
        };

        // Ana Oyuncu Fizik ve Durumu
        this.player = {
            x: 240,
            y: 650,
            radius: 20,
            baseSpeed: 4.5,
            speed: 4.5,
            vx: 0,
            vy: 0,
            sprinting: false,
            invincibleTimer: 0,
            dribbleAnimTimer: 0,
            dribbleType: null,
            rainbowHeight: 0
        };

        // Giriş Durumları
        this.input = {
            up: false,
            down: false,
            left: false,
            right: false,
            sprint: false,
            calim: false,
            rainbow: false
        };

        this.defenders = [];
        this.particles = [];
        this.floatingTexts = [];
        this.waveIndex = 0;

        this.calimCooldown = 0;
        this.rainbowCooldown = 0;

        this.initCanvasSize();
        this.setupCustomizerUI();
        this.setupKeyboardControls();
        this.setupButtons();
        this.bindEvents();

        // Başlangıç Ekran Kontrolü
        const existingPlayer = leaderboard.getActivePlayer();
        if (existingPlayer) {
            this.showMainMenu();
        } else {
            this.showCharacterCreator();
        }

        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    initCanvasSize() {
        const resize = () => {
            const rect = this.canvas.parentElement.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
            this.pitchWidth = this.canvas.width;
            this.pitchHeight = this.canvas.height;
        };
        window.addEventListener('resize', resize);
        resize();
    }

    // ================= PC KLAVYE KONTROLLERİ =================
    setupKeyboardControls() {
        window.addEventListener('keydown', (e) => {
            sounds.init();
            if (this.state !== 'PLAYING') return;

            if (e.code === 'ArrowUp' || e.code === 'KeyW') {
                this.input.up = true;
                e.preventDefault();
            } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
                this.input.down = true;
                e.preventDefault();
            } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                this.input.left = true;
                e.preventDefault();
            } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                this.input.right = true;
                e.preventDefault();
            } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
                this.input.sprint = true;
            } else if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'KeyZ') {
                this.performCalim();
                e.preventDefault();
            } else if (e.code === 'KeyE' || e.code === 'KeyK' || e.code === 'KeyX') {
                this.performRainbow();
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowUp' || e.code === 'KeyW') this.input.up = false;
            else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.input.down = false;
            else if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = false;
            else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = false;
            else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.input.sprint = false;
        });
    }

    // ================= DOKUNMATİK & FARE BUTONLARI =================
    setupButtons() {
        const bindButton = (btnId, inputKey, isAction = false, actionCallback = null) => {
            const btn = document.getElementById(btnId);
            if (!btn) return;

            const startPress = (e) => {
                e.preventDefault();
                e.stopPropagation();
                sounds.init();
                btn.classList.add('pressed');
                this.input[inputKey] = true;
                if (isAction && actionCallback) {
                    actionCallback();
                }
            };

            const endPress = (e) => {
                e.preventDefault();
                e.stopPropagation();
                btn.classList.remove('pressed');
                this.input[inputKey] = false;
            };

            btn.addEventListener('touchstart', startPress, { passive: false });
            btn.addEventListener('touchend', endPress, { passive: false });
            btn.addEventListener('touchcancel', endPress, { passive: false });

            btn.addEventListener('pointerdown', startPress);
            btn.addEventListener('pointerup', endPress);
            btn.addEventListener('pointerleave', endPress);
            btn.addEventListener('pointercancel', endPress);
        };

        bindButton('btn-up', 'up');
        bindButton('btn-down', 'down');
        bindButton('btn-left', 'left');
        bindButton('btn-right', 'right');
        bindButton('btn-sprint', 'sprint');

        bindButton('btn-calim', 'calim', true, () => this.performCalim());
        bindButton('btn-rainbow', 'rainbow', true, () => this.performRainbow());
    }

    // Karakter Özelleştirme Arayüzü
    setupCustomizerUI() {
        const custName = document.getElementById('cust-name');
        const custNum = document.getElementById('cust-number');
        const custHairStyle = document.getElementById('cust-hair-style');
        const custKitStyle = document.getElementById('cust-kit-style');
        const btnRandom = document.getElementById('btn-random-player');

        if (custName) {
            custName.value = this.customPlayer.name || 'BulvarYıldızı';
            custName.addEventListener('input', (e) => {
                this.customPlayer.name = e.target.value.trim();
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        }

        if (custNum) {
            custNum.value = this.customPlayer.number || 10;
            custNum.addEventListener('input', (e) => {
                this.customPlayer.number = parseInt(e.target.value) || 10;
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        }

        if (custHairStyle) {
            custHairStyle.value = this.customPlayer.hairStyle || 'slick';
            custHairStyle.addEventListener('change', (e) => {
                this.customPlayer.hairStyle = e.target.value;
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        }

        if (custKitStyle) {
            custKitStyle.value = this.customPlayer.kitStyle || 'bulvar-classic';
            custKitStyle.addEventListener('change', (e) => {
                this.customPlayer.kitStyle = e.target.value;
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        }

        const skinDots = document.querySelectorAll('#skin-options .color-dot');
        skinDots.forEach(dot => {
            if (dot.dataset.color === this.customPlayer.skinColor) dot.classList.add('active');
            else dot.classList.remove('active');

            dot.addEventListener('click', () => {
                sounds.playClick();
                skinDots.forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                this.customPlayer.skinColor = dot.dataset.color;
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        });

        const hairDots = document.querySelectorAll('#hair-color-options .color-dot');
        hairDots.forEach(dot => {
            if (dot.dataset.color === this.customPlayer.hairColor) dot.classList.add('active');
            else dot.classList.remove('active');

            dot.addEventListener('click', () => {
                sounds.playClick();
                hairDots.forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                this.customPlayer.hairColor = dot.dataset.color;
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        });

        const bootDots = document.querySelectorAll('#boot-options .color-dot');
        bootDots.forEach(dot => {
            if (dot.dataset.color === this.customPlayer.bootColor) dot.classList.add('active');
            else dot.classList.remove('active');

            dot.addEventListener('click', () => {
                sounds.playClick();
                bootDots.forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                this.customPlayer.bootColor = dot.dataset.color;
                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        });

        if (btnRandom) {
            btnRandom.addEventListener('click', () => {
                sounds.playClick();
                const skins = ['#FFE0BD', '#F5C6A5', '#D8A070', '#8D5524'];
                const hairs = ['#1a1a1a', '#4a3728', '#F4D03F', '#C0392B', '#00BCD4'];
                const hairStyles = ['slick', 'mohawk', 'afro', 'short'];
                const kits = ['bulvar-classic', 'bulvar-black', 'bulvar-gold', 'bulvar-fire'];
                const boots = ['#00E676', '#FFD700', '#FF6B00', '#2979FF'];

                this.customPlayer.skinColor = skins[Math.floor(Math.random() * skins.length)];
                this.customPlayer.hairColor = hairs[Math.floor(Math.random() * hairs.length)];
                this.customPlayer.hairStyle = hairStyles[Math.floor(Math.random() * hairStyles.length)];
                this.customPlayer.kitStyle = kits[Math.floor(Math.random() * kits.length)];
                this.customPlayer.bootColor = boots[Math.floor(Math.random() * boots.length)];
                this.customPlayer.number = Math.floor(1 + Math.random() * 98);

                if (custNum) custNum.value = this.customPlayer.number;
                if (custHairStyle) custHairStyle.value = this.customPlayer.hairStyle;
                if (custKitStyle) custKitStyle.value = this.customPlayer.kitStyle;

                skinDots.forEach(d => d.classList.toggle('active', d.dataset.color === this.customPlayer.skinColor));
                hairDots.forEach(d => d.classList.toggle('active', d.dataset.color === this.customPlayer.hairColor));
                bootDots.forEach(d => d.classList.toggle('active', d.dataset.color === this.customPlayer.bootColor));

                this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
            });
        }
    }

    // Avatar Çizimi
    renderAvatarPreview(ctx, canvas, r = 24) {
        if (!ctx || !canvas) return;
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;

        ctx.beginPath();
        ctx.ellipse(cx, cy + 14, r * 0.9, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fill();

        ctx.fillStyle = this.customPlayer.bootColor || '#00E676';
        ctx.beginPath();
        ctx.arc(cx - 9, cy + 16, 4, 0, Math.PI * 2);
        ctx.arc(cx + 9, cy + 16, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy + 2, r, 0, Math.PI * 2);
        let kitColor = '#FF6B00';
        let stripeColor = '#FFFFFF';

        if (this.customPlayer.kitStyle === 'bulvar-black') { kitColor = '#141820'; stripeColor = '#FF6B00'; }
        else if (this.customPlayer.kitStyle === 'bulvar-gold') { kitColor = '#FFD700'; stripeColor = '#FFFFFF'; }
        else if (this.customPlayer.kitStyle === 'bulvar-fire') { kitColor = '#FF1744'; stripeColor = '#FF8A00'; }

        ctx.fillStyle = kitColor;
        ctx.fill();
        ctx.strokeStyle = stripeColor;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = stripeColor;
        ctx.fillRect(cx - 4, cy - r + 3, 8, r * 2 - 4);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.customPlayer.number || 10, cx, cy + 11);

        ctx.beginPath();
        ctx.arc(cx, cy - 5, r * 0.58, 0, Math.PI * 2);
        ctx.fillStyle = this.customPlayer.skinColor || '#F5C6A5';
        ctx.fill();

        this.drawHair(ctx, cx, cy - 5, r * 0.58, this.customPlayer.hairStyle, this.customPlayer.hairColor);
    }

    drawHair(ctx, x, y, headRadius, style, color) {
        ctx.fillStyle = color || '#1a1a1a';
        ctx.beginPath();

        if (style === 'mohawk') {
            ctx.fillRect(x - 3, y - headRadius - 5, 6, 9);
            ctx.arc(x, y - headRadius + 2, headRadius * 0.7, Math.PI, Math.PI * 2);
        } else if (style === 'afro') {
            ctx.arc(x, y - 2, headRadius + 4, 0, Math.PI * 2);
        } else if (style === 'short') {
            ctx.arc(x, y - 3, headRadius * 0.9, Math.PI, Math.PI * 2);
        } else {
            ctx.arc(x, y - 4, headRadius * 0.95, Math.PI * 0.9, Math.PI * 2.1);
        }
        ctx.fill();
    }

    // ================= EKRAN YÖNETİMİ =================
    showCharacterCreator() {
        this.state = 'CREATOR';
        const custName = document.getElementById('cust-name');
        const custNum = document.getElementById('cust-number');
        if (custName) custName.value = this.customPlayer.name || '';
        if (custNum) custNum.value = this.customPlayer.number || 10;

        document.getElementById('character-creator-modal').classList.remove('hidden');
        document.getElementById('main-menu-modal').classList.add('hidden');
        document.getElementById('gameover-modal').classList.add('hidden');
        document.getElementById('leaderboard-modal').classList.add('hidden');
        document.getElementById('confirm-delete-modal').classList.add('hidden');
        document.getElementById('ranks-modal').classList.add('hidden');
        this.renderAvatarPreview(this.previewCtx, this.previewCanvas, 24);
    }

    showMainMenu() {
        this.state = 'MENU';
        this.customPlayer = leaderboard.getActivePlayer() || this.customPlayer;

        const nameElem = document.getElementById('menu-player-name');
        const tierElem = document.getElementById('menu-player-tier');
        const scoreElem = document.getElementById('menu-total-score');
        const matchesElem = document.getElementById('menu-total-matches');
        const calimElem = document.getElementById('menu-total-calim');

        const totalScore = this.customPlayer.totalScore || 0;
        const tier = leaderboard.getRankTier(totalScore);

        if (nameElem) nameElem.innerText = `#${this.customPlayer.number || 10} ${this.customPlayer.name || 'Oyuncu'}`;
        if (tierElem) {
            tierElem.className = `tier-pill ${tier.class}`;
            tierElem.innerHTML = `<span>${tier.icon}</span> <span>${tier.name}</span>`;
        }
        if (scoreElem) scoreElem.innerText = totalScore.toLocaleString('tr-TR');
        if (matchesElem) matchesElem.innerText = (this.customPlayer.matchesPlayed || 0);
        if (calimElem) calimElem.innerText = (this.customPlayer.totalCalim || 0);

        this.renderAvatarPreview(this.menuAvatarCtx, this.menuAvatarCanvas, 18);

        document.getElementById('character-creator-modal').classList.add('hidden');
        document.getElementById('main-menu-modal').classList.remove('hidden');
        document.getElementById('gameover-modal').classList.add('hidden');
        document.getElementById('leaderboard-modal').classList.add('hidden');
        document.getElementById('confirm-delete-modal').classList.add('hidden');
        document.getElementById('ranks-modal').classList.add('hidden');
    }

    bindEvents() {
        // 1. Karakteri Kaydet & Menüye Geç
        const btnSave = document.getElementById('btn-save-character');
        if (btnSave) {
            btnSave.addEventListener('click', () => {
                sounds.init();
                sounds.playClick();
                const nameInput = document.getElementById('cust-name');
                if (nameInput && nameInput.value.trim()) {
                    this.customPlayer.name = nameInput.value.trim();
                }
                const saved = leaderboard.savePlayerProfile(this.customPlayer);
                this.customPlayer = saved;
                this.showMainMenu();
            });
        }

        // 2. Karakteri Düzenle
        const btnEdit = document.getElementById('btn-edit-character');
        if (btnEdit) {
            btnEdit.addEventListener('click', () => {
                sounds.playClick();
                this.showCharacterCreator();
            });
        }

        // 3. Maça Başla
        const btnStart = document.getElementById('btn-start-match');
        if (btnStart) {
            btnStart.addEventListener('click', () => {
                sounds.init();
                sounds.playClick();
                this.startGame();
            });
        }

        // 4. Tekrar Oyna
        const btnRestart = document.getElementById('btn-restart-game');
        if (btnRestart) {
            btnRestart.addEventListener('click', () => {
                sounds.playClick();
                this.startGame();
            });
        }

        // 5. Ana Menüye Dön Butonları
        const btnQuit = document.getElementById('btn-quit-to-menu');
        const btnBackToMenu = document.getElementById('btn-back-to-main-menu');
        if (btnQuit) btnQuit.addEventListener('click', () => { sounds.playClick(); this.showMainMenu(); });
        if (btnBackToMenu) btnBackToMenu.addEventListener('click', () => { sounds.playClick(); this.showMainMenu(); });

        // 6. HESABI SİL TUŞU & ONAY PENCERESİ
        const btnDeletePrompt = document.getElementById('btn-delete-account-prompt');
        const confirmDeleteModal = document.getElementById('confirm-delete-modal');
        const btnConfirmYes = document.getElementById('btn-confirm-delete-yes');
        const btnConfirmCancel = document.getElementById('btn-confirm-delete-cancel');

        if (btnDeletePrompt && confirmDeleteModal) {
            btnDeletePrompt.addEventListener('click', () => {
                sounds.playClick();
                confirmDeleteModal.classList.remove('hidden');
            });
        }

        if (btnConfirmCancel && confirmDeleteModal) {
            btnConfirmCancel.addEventListener('click', () => {
                sounds.playClick();
                confirmDeleteModal.classList.add('hidden');
            });
        }

        if (btnConfirmYes && confirmDeleteModal) {
            btnConfirmYes.addEventListener('click', () => {
                sounds.playWhistle(true);
                // Hesabı ve kayıtları sil
                leaderboard.deleteActivePlayer();

                // Varsayılana sıfırla
                this.customPlayer = {
                    name: 'BulvarYıldızı',
                    number: 10,
                    skinColor: '#F5C6A5',
                    hairStyle: 'slick',
                    hairColor: '#1a1a1a',
                    kitStyle: 'bulvar-classic',
                    bootColor: '#00E676'
                };

                confirmDeleteModal.classList.add('hidden');
                // Karakter oluşturma ekranına dön
                this.showCharacterCreator();
            });
        }

        // 7. Liderlik Tablosu Butonları
        const btnLeaderboard = document.getElementById('btn-open-leaderboard');
        const btnGameOverLeaderboard = document.getElementById('btn-gameover-leaderboard');
        const btnCloseLeaderboard = document.getElementById('btn-close-leaderboard');
        const leaderboardModal = document.getElementById('leaderboard-modal');

        const openLeaderboard = () => {
            sounds.playClick();
            leaderboard.renderLeaderboardHTML('leaderboard-list');
            leaderboardModal.classList.remove('hidden');
        };

        if (btnLeaderboard) btnLeaderboard.addEventListener('click', openLeaderboard);
        if (btnGameOverLeaderboard) btnGameOverLeaderboard.addEventListener('click', openLeaderboard);
        if (btnCloseLeaderboard) {
            btnCloseLeaderboard.addEventListener('click', () => {
                sounds.playClick();
                leaderboardModal.classList.add('hidden');
            });
        }

        // 8. Rütbeler Modalı
        const btnRanks = document.getElementById('btn-open-ranks-info');
        const btnCloseRanks = document.getElementById('btn-close-ranks');
        const ranksModal = document.getElementById('ranks-modal');

        if (btnRanks && ranksModal) {
            btnRanks.addEventListener('click', () => {
                sounds.playClick();
                ranksModal.classList.remove('hidden');
            });
        }
        if (btnCloseRanks && ranksModal) {
            btnCloseRanks.addEventListener('click', () => {
                sounds.playClick();
                ranksModal.classList.add('hidden');
            });
        }

        // 9. Ses Aç/Kapat Butonu
        const btnMute = document.getElementById('btn-toggle-sound');
        if (btnMute) {
            btnMute.addEventListener('click', () => {
                const isMuted = sounds.toggleMute();
                btnMute.innerText = isMuted ? '🔇' : '🔊';
            });
        }
    }

    startGame() {
        this.customPlayer = leaderboard.getActivePlayer() || this.customPlayer;

        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.maxCombo = 1;
        this.calimCount = 0;
        this.rainbowCount = 0;

        this.player.x = this.pitchWidth / 2;
        this.player.y = this.pitchHeight * 0.72;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.invincibleTimer = 0;
        this.player.dribbleAnimTimer = 0;
        this.player.rainbowHeight = 0;
        this.cameraY = 0;

        this.defenders = [];
        this.particles = [];
        this.floatingTexts = [];
        this.waveIndex = 0;

        this.spawnDefenderWave();
        this.spawnDefenderWave();

        document.getElementById('character-creator-modal').classList.add('hidden');
        document.getElementById('main-menu-modal').classList.add('hidden');
        document.getElementById('gameover-modal').classList.add('hidden');
        document.getElementById('leaderboard-modal').classList.add('hidden');
        document.getElementById('confirm-delete-modal').classList.add('hidden');

        this.state = 'PLAYING';
        this.updateHUD();
        sounds.playWhistle(false);
    }

    spawnDefenderWave() {
        const startY = this.player.y - 450 - (this.waveIndex * 380);
        const count = 3;
        
        for (let i = 0; i < count; i++) {
            const rosterItem = this.roster[(this.waveIndex * 3 + i) % this.roster.length];
            const laneX = (this.pitchWidth * 0.18) + (Math.random() * (this.pitchWidth * 0.64));
            const defenderY = startY - (i * 120) + (Math.random() * 40);

            this.defenders.push({
                id: 'def_' + Math.random().toString(36).substr(2, 6),
                roster: rosterItem,
                x: laneX,
                y: defenderY,
                baseX: laneX,
                radius: rosterItem.broadHitbox ? 24 : (rosterItem.isKeeper ? 26 : 20),
                speed: rosterItem.speed,
                vx: (Math.random() - 0.5) * 1.5,
                vy: 0.5 + Math.random() * 0.5,
                tackleRadius: rosterItem.isKeeper ? 70 : 55,
                state: 'PATROL',
                stunTimer: 0,
                stunMessage: '',
                facingAngle: Math.PI / 2
            });
        }
        this.waveIndex++;
    }

    performCalim() {
        if (this.state !== 'PLAYING') return;
        if (this.calimCooldown > 0) return;

        this.calimCooldown = 0.28;
        this.player.dribbleAnimTimer = 0.35;
        this.player.dribbleType = 'calim';

        let hitCount = 0;
        const calimRange = 115;

        for (let def of this.defenders) {
            if (def.state === 'STUNNED') continue;

            const dx = def.x - this.player.x;
            const dy = def.y - this.player.y;
            const dist = Math.hypot(dx, dy);

            if (dist < calimRange && dy < 40) {
                def.state = 'STUNNED';
                def.stunTimer = 1.6;
                def.stunMessage = ['Bacak arası!', 'Ters ayak!', 'Çalım yedi!'][Math.floor(Math.random() * 3)];
                hitCount++;

                this.addFloatingText(def.x, def.y - 25, `+10 ÇALIM!`, '#FF9800', 22);
                this.spawnParticles(def.x, def.y, '#FF9800', 16);
            }
        }

        if (hitCount > 0) {
            sounds.playCalim();
            this.combo++;
            this.comboTimer = 3.0;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            this.calimCount += hitCount;

            const multiplier = Math.min(1 + (this.combo - 1) * 0.25, 4.0);
            const gainedScore = Math.round(10 * hitCount * multiplier);
            this.addScore(gainedScore);
        } else {
            sounds.playClick();
        }
    }

    performRainbow() {
        if (this.state !== 'PLAYING') return;
        if (this.rainbowCooldown > 0) return;

        this.rainbowCooldown = 0.55;
        this.player.dribbleAnimTimer = 0.65;
        this.player.dribbleType = 'rainbow';
        this.player.invincibleTimer = 0.55;

        let hitCount = 0;
        const rainbowRange = 150;

        for (let def of this.defenders) {
            if (def.state === 'STUNNED') continue;

            const dx = def.x - this.player.x;
            const dy = def.y - this.player.y;
            const dist = Math.hypot(dx, dy);

            if (dist < rainbowRange && dy < 30) {
                def.state = 'STUNNED';
                def.stunTimer = 2.4;
                def.stunMessage = ['Aha havadan aştı!', 'Gökkuşağı!', 'Gözüm kamaştı!'][Math.floor(Math.random() * 3)];
                hitCount++;

                this.addFloatingText(def.x, def.y - 35, `+20 GÖKKUŞAĞI!`, '#FF007F', 24);
                this.spawnRainbowParticles(this.player.x, this.player.y, def.x, def.y);
            }
        }

        sounds.playRainbow();

        if (hitCount > 0) {
            this.combo += 2;
            this.comboTimer = 3.5;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            this.rainbowCount += hitCount;

            const multiplier = Math.min(1 + (this.combo - 1) * 0.3, 5.0);
            const gainedScore = Math.round(20 * hitCount * multiplier);
            this.addScore(gainedScore);
        }
    }

    addScore(pts) {
        const prevTotal = (this.customPlayer.totalScore || 0) + this.score;
        const prevTier = leaderboard.getRankTier(prevTotal);

        this.score += pts;

        const newTotal = (this.customPlayer.totalScore || 0) + this.score;
        const newTier = leaderboard.getRankTier(newTotal);

        if (newTier.name !== prevTier.name) {
            this.triggerLevelUp(newTier);
        }

        this.updateHUD();
    }

    triggerLevelUp(tier) {
        sounds.playLevelUp();
        const banner = document.getElementById('level-up-banner');
        const nameElem = document.getElementById('levelup-name');
        if (banner && nameElem) {
            nameElem.innerHTML = `${tier.icon} ${tier.name}`;
            banner.classList.add('show');
            setTimeout(() => {
                banner.classList.remove('show');
            }, 2200);
        }
        this.spawnConfetti();
    }

    gameOver(tackler) {
        if (this.state !== 'PLAYING') return;
        this.state = 'GAMEOVER';
        sounds.playTackle();

        const updatedPlayer = leaderboard.addMatchResult(this.score, {
            maxCombo: this.maxCombo,
            calimCount: this.calimCount,
            rainbowCount: this.rainbowCount
        }) || this.customPlayer;

        this.customPlayer = updatedPlayer;

        const newTier = leaderboard.getRankTier(updatedPlayer.totalScore || 0);

        const finalScoreElem = document.getElementById('final-score-value');
        const careerTotalElem = document.getElementById('career-total-val');
        const finalTierElem = document.getElementById('final-tier-pill');
        const reasonElem = document.getElementById('gameover-reason-text');

        if (finalScoreElem) finalScoreElem.innerText = `+${this.score.toLocaleString('tr-TR')}`;
        if (careerTotalElem) careerTotalElem.innerText = `${(updatedPlayer.totalScore || 0).toLocaleString('tr-TR')} PTS`;
        if (finalTierElem) {
            finalTierElem.className = `final-tier-badge ${newTier.class}`;
            finalTierElem.innerHTML = `<span>${newTier.icon}</span> <span>${newTier.name}</span>`;
        }
        if (reasonElem && tackler) {
            reasonElem.innerText = `${tackler.roster.num} | ${tackler.roster.name} topa müdahale etti!`;
        }

        document.getElementById('stat-calim-count').innerText = this.calimCount;
        document.getElementById('stat-rainbow-count').innerText = this.rainbowCount;
        document.getElementById('stat-max-combo').innerText = 'x' + this.maxCombo;

        document.getElementById('gameover-modal').classList.remove('hidden');
    }

    update(dt) {
        if (this.state !== 'PLAYING') return;

        if (this.calimCooldown > 0) this.calimCooldown -= dt;
        if (this.rainbowCooldown > 0) this.rainbowCooldown -= dt;
        if (this.player.invincibleTimer > 0) this.player.invincibleTimer -= dt;

        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) {
                this.combo = 0;
                this.updateHUD();
            }
        }

        const isSprinting = this.input.sprint;
        const currentSpeed = (isSprinting ? this.player.baseSpeed * 1.55 : this.player.baseSpeed);

        let moveX = 0;
        let moveY = 0;

        if (this.input.left) moveX -= 1;
        if (this.input.right) moveX += 1;
        if (this.input.up) moveY -= 1;
        if (this.input.down) moveY += 1;

        if (!this.input.up && !this.input.down) {
            moveY -= 0.35;
        }

        if (moveX !== 0 && moveY !== 0) {
            moveX *= 0.7071;
            moveY *= 0.7071;
        }

        this.player.x += moveX * currentSpeed;
        this.player.y += moveY * currentSpeed;

        const margin = 28;
        if (this.player.x < margin) this.player.x = margin;
        if (this.player.x > this.pitchWidth - margin) this.player.x = this.pitchWidth - margin;

        const targetCamY = this.player.y - (this.pitchHeight * 0.65);
        this.cameraY += (targetCamY - this.cameraY) * 0.1;

        if (this.player.dribbleAnimTimer > 0) {
            this.player.dribbleAnimTimer -= dt;
            if (this.player.dribbleType === 'rainbow') {
                const progress = 1 - (this.player.dribbleAnimTimer / 0.65);
                this.player.rainbowHeight = Math.sin(progress * Math.PI) * 45;
            }
        } else {
            this.player.rainbowHeight = 0;
            this.player.dribbleType = null;
        }

        for (let i = this.defenders.length - 1; i >= 0; i--) {
            const def = this.defenders[i];

            if (def.state === 'STUNNED') {
                def.stunTimer -= dt;
                if (def.stunTimer <= 0) {
                    def.state = 'PATROL';
                }
            } else {
                const dx = this.player.x - def.x;
                const dy = this.player.y - def.y;
                const dist = Math.hypot(dx, dy);

                if (dist < 180 && dy > -20) {
                    def.state = 'PURSUIT';
                    def.x += Math.sign(dx) * def.speed * 0.85;
                    def.y += (dy > 0 ? 1 : -0.3) * def.speed * 0.75;
                } else {
                    def.x += def.vx;
                    if (def.x < margin + 20 || def.x > this.pitchWidth - margin - 20) {
                        def.vx *= -1;
                    }
                }

                if (dist < (this.player.radius + def.radius - 4)) {
                    if (this.player.invincibleTimer <= 0) {
                        this.gameOver(def);
                        return;
                    }
                }
            }

            if (def.y > this.player.y + 400) {
                this.defenders.splice(i, 1);
            }
        }

        const highestDefender = this.defenders.reduce((min, d) => Math.min(min, d.y), this.player.y);
        if (highestDefender > this.player.y - 650) {
            this.spawnDefenderWave();
        }

        this.updateParticles(dt);
        this.updateFloatingTexts(dt);
    }

    updateHUD() {
        const scoreElem = document.getElementById('hud-score-num');
        if (scoreElem) scoreElem.innerText = this.score.toLocaleString('tr-TR');

        const comboElem = document.getElementById('hud-combo-badge');
        if (comboElem) {
            if (this.combo >= 2) {
                comboElem.innerText = `🔥 x${this.combo} KOMBO!`;
                comboElem.classList.add('active');
            } else {
                comboElem.classList.remove('active');
            }
        }

        const currentTotal = (this.customPlayer.totalScore || 0) + this.score;
        const tier = leaderboard.getRankTier(currentTotal);

        const currentTierElem = document.getElementById('current-tier-display');
        const nextTierElem = document.getElementById('next-tier-display');
        const progressFill = document.getElementById('progress-bar-fill');

        if (currentTierElem) {
            currentTierElem.innerHTML = `<span>${tier.icon}</span> <span>${tier.name}</span>`;
        }

        if (nextTierElem) {
            if (tier.nextMin === Infinity) {
                nextTierElem.innerText = `Toplam: ${currentTotal.toLocaleString('tr-TR')} (Maksimum Rütbe!)`;
            } else {
                const needed = tier.nextMin - currentTotal;
                nextTierElem.innerText = `Toplam: ${currentTotal.toLocaleString('tr-TR')} pts (${needed.toLocaleString('tr-TR')} kaldı)`;
            }
        }

        if (progressFill) {
            if (tier.nextMin === Infinity) {
                progressFill.style.width = '100%';
            } else {
                const range = tier.nextMin - tier.min;
                const progress = Math.min(Math.max((currentTotal - tier.min) / range, 0), 1);
                progressFill.style.width = `${progress * 100}%`;
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.pitchWidth, this.pitchHeight);

        this.ctx.save();
        this.ctx.translate(0, -this.cameraY);

        this.drawPitch();
        this.drawDefenders();
        this.drawPlayer();
        this.drawParticles();
        this.drawFloatingTexts();

        this.ctx.restore();
    }

    drawPitch() {
        const stripeHeight = 90;
        const totalStripes = Math.ceil(this.pitchHeight / stripeHeight) + 4;
        const startStripe = Math.floor(this.cameraY / stripeHeight) - 2;

        for (let i = startStripe; i < startStripe + totalStripes; i++) {
            const y = i * stripeHeight;
            this.ctx.fillStyle = (i % 2 === 0) ? '#246b21' : '#1e5e1b';
            this.ctx.fillRect(0, y, this.pitchWidth, stripeHeight);
        }

        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        this.ctx.lineWidth = 4;

        const margin = 24;
        this.ctx.strokeRect(margin, this.cameraY - 200, this.pitchWidth - (margin * 2), this.pitchHeight + 400);

        const circleSpacing = 800;
        const nearestCircleY = Math.round(this.cameraY / circleSpacing) * circleSpacing;

        this.ctx.beginPath();
        this.ctx.arc(this.pitchWidth / 2, nearestCircleY, 70, 0, Math.PI * 2);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.arc(this.pitchWidth / 2, nearestCircleY, 4, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.moveTo(margin, nearestCircleY);
        this.ctx.lineTo(this.pitchWidth - margin, nearestCircleY);
        this.ctx.stroke();
    }

    drawPlayer() {
        const p = this.player;
        const cp = this.customPlayer;

        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y + 12, p.radius * 0.9, p.radius * 0.45, 0, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        this.ctx.fill();

        if (this.input.sprint) {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(76, 175, 80, 0.3)';
            this.ctx.fill();
        }

        if (p.dribbleAnimTimer > 0) {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius + 10, 0, Math.PI * 2);
            this.ctx.strokeStyle = p.dribbleType === 'rainbow' ? '#FF0080' : '#FF6B00';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }

        this.ctx.fillStyle = cp.bootColor || '#00E676';
        this.ctx.beginPath();
        this.ctx.arc(p.x - 8, p.y + 14, 4, 0, Math.PI * 2);
        this.ctx.arc(p.x + 8, p.y + 14, 4, 0, Math.PI * 2);
        this.ctx.fill();

        let kitColor = '#FF6B00';
        let stripeColor = '#FFFFFF';
        if (cp.kitStyle === 'bulvar-black') { kitColor = '#141820'; stripeColor = '#FF6B00'; }
        else if (cp.kitStyle === 'bulvar-gold') { kitColor = '#FFD700'; stripeColor = '#FFFFFF'; }
        else if (cp.kitStyle === 'bulvar-fire') { kitColor = '#FF1744'; stripeColor = '#FF8A00'; }

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = kitColor;
        this.ctx.fill();
        this.ctx.strokeStyle = stripeColor;
        this.ctx.lineWidth = 2.5;
        this.ctx.stroke();

        this.ctx.fillStyle = stripeColor;
        this.ctx.fillRect(p.x - 5, p.y - p.radius + 2, 10, p.radius * 2 - 4);

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y - 4, p.radius * 0.55, 0, Math.PI * 2);
        this.ctx.fillStyle = cp.skinColor || '#f5c6a5';
        this.ctx.fill();

        this.drawHair(this.ctx, p.x, p.y - 4, p.radius * 0.55, cp.hairStyle, cp.hairColor);

        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 11px Outfit, sans-serif';
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 3;
        this.ctx.textAlign = 'center';
        const displayName = `${cp.number ? '#' + cp.number + ' ' : ''}${cp.name || 'Ben'}`;
        this.ctx.strokeText(displayName, p.x, p.y + p.radius + 16);
        this.ctx.fillText(displayName, p.x, p.y + p.radius + 16);

        const ballDist = 18;
        const ballX = p.x;
        const ballY = p.y - ballDist - p.rainbowHeight;

        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y - ballDist + 6, 7 + p.rainbowHeight * 0.2, 4 + p.rainbowHeight * 0.1, 0, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(ballX, ballY, 8.5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fill();
        this.ctx.strokeStyle = '#111111';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        this.ctx.fillStyle = '#111111';
        this.ctx.beginPath();
        this.ctx.arc(ballX, ballY, 3.5, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawDefenders() {
        for (let def of this.defenders) {
            const r = def.roster;

            this.ctx.beginPath();
            this.ctx.ellipse(def.x, def.y + 12, def.radius * 0.9, def.radius * 0.45, 0, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
            this.ctx.fill();

            if (def.state !== 'STUNNED') {
                this.ctx.beginPath();
                this.ctx.arc(def.x, def.y, def.tackleRadius, 0, Math.PI * 2);
                this.ctx.strokeStyle = 'rgba(255, 68, 68, 0.2)';
                this.ctx.lineWidth = 1.5;
                this.ctx.setLineDash([4, 4]);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
            }

            this.ctx.beginPath();
            this.ctx.arc(def.x, def.y, def.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = r.color;
            this.ctx.fill();
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            if (r.isCaptain) {
                this.ctx.beginPath();
                this.ctx.arc(def.x - def.radius + 2, def.y, 4, 0, Math.PI * 2);
                this.ctx.fillStyle = '#FFD700';
                this.ctx.fill();
            }

            this.ctx.beginPath();
            this.ctx.arc(def.x, def.y + 3, def.radius * 0.55, 0, Math.PI * 2);
            this.ctx.fillStyle = r.skin;
            this.ctx.fill();

            this.ctx.beginPath();
            this.ctx.arc(def.x, def.y + 1, def.radius * 0.5, 0, Math.PI);
            this.ctx.fillStyle = r.hair;
            this.ctx.fill();

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = 'bold 12px Rajdhani, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(r.num, def.x, def.y - 3);

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = 'bold 11px Outfit, sans-serif';
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 3;
            this.ctx.strokeText(r.name, def.x, def.y - def.radius - 8);
            this.ctx.fillText(r.name, def.x, def.y - def.radius - 8);

            if (def.state === 'STUNNED') {
                this.ctx.fillStyle = '#FFD700';
                this.ctx.font = '16px Outfit, sans-serif';
                this.ctx.fillText('💫😵💫', def.x, def.y - def.radius - 24);

                if (def.stunMessage) {
                    this.ctx.fillStyle = '#FFA726';
                    this.ctx.font = 'bold 10px Outfit, sans-serif';
                    this.ctx.fillText(def.stunMessage, def.x, def.y + def.radius + 14);
                }
            }
        }
    }

    spawnParticles(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 4;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: color,
                radius: 2 + Math.random() * 3,
                alpha: 1.0,
                decay: 0.02 + Math.random() * 0.03
            });
        }
    }

    spawnRainbowParticles(x1, y1, x2, y2) {
        const colors = ['#FF0055', '#FF7700', '#FFDD00', '#00FF88', '#00CCFF', '#9900FF'];
        for (let i = 0; i < 28; i++) {
            const t = Math.random();
            const px = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 20;
            const py = y1 + (y2 - y1) * t - (Math.sin(t * Math.PI) * 40);
            this.particles.push({
                x: px,
                y: py,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                radius: 3 + Math.random() * 3,
                alpha: 1.0,
                decay: 0.025
            });
        }
    }

    spawnConfetti() {
        const colors = ['#FF6B00', '#FFD700', '#FFFFFF', '#00E5FF', '#FF007F'];
        for (let i = 0; i < 40; i++) {
            this.particles.push({
                x: this.player.x + (Math.random() - 0.5) * 300,
                y: this.player.y - 150 + (Math.random() - 0.5) * 200,
                vx: (Math.random() - 0.5) * 5,
                vy: -2 - Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                radius: 4 + Math.random() * 4,
                alpha: 1.0,
                decay: 0.015
            });
        }
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    drawParticles() {
        for (let p of this.particles) {
            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }

    addFloatingText(x, y, text, color = '#FFFFFF', size = 20) {
        this.floatingTexts.push({
            x: x,
            y: y,
            text: text,
            color: color,
            size: size,
            alpha: 1.0,
            vy: -1.8
        });
    }

    updateFloatingTexts(dt) {
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y += ft.vy;
            ft.alpha -= 0.025;
            if (ft.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }
    }

    drawFloatingTexts() {
        for (let ft of this.floatingTexts) {
            this.ctx.save();
            this.ctx.globalAlpha = ft.alpha;
            this.ctx.fillStyle = ft.color;
            this.ctx.font = `bold ${ft.size}px Outfit, sans-serif`;
            this.ctx.textAlign = 'center';
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 4;
            this.ctx.strokeText(ft.text, ft.x, ft.y);
            this.ctx.fillText(ft.text, ft.x, ft.y);
            this.ctx.restore();
        }
    }

    loop(timestamp) {
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        requestAnimationFrame((t) => this.loop(t));
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new BulvarSoccerGame();
});
