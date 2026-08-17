// Bulvar Soccer - Toplam Puana Göre Sıralı & Cihaza Kayıtlı Online/Yerel Liderlik Sistemi
class OnlineLeaderboard {
    constructor() {
        this.PLAYERS_DB_KEY = 'bulvar_soccer_players_v3';
        this.CURRENT_PLAYER_ID_KEY = 'bulvar_soccer_active_player_id_v3';
        this.cachedPlayers = [];
        this.isOnline = navigator.onLine;
        this.initEventListeners();
    }

    initEventListeners() {
        window.addEventListener('online', () => { this.isOnline = true; this.fetchLeaderboard(); });
        window.addEventListener('offline', () => { this.isOnline = false; });
    }

    // Seviye Rütbesini Belirle (Toplam Puana Göre)
    getRankTier(totalScore) {
        if (totalScore >= 50000) return { name: 'Şampiyon', class: 'rank-sampiyon', icon: '👑', color: '#FFD700', min: 50000, nextMin: Infinity };
        if (totalScore >= 37000) return { name: 'Lider', class: 'rank-lider', icon: '🔥', color: '#FF4500', min: 37000, nextMin: 50000 };
        if (totalScore >= 27000) return { name: 'Efsane', class: 'rank-efsane', icon: '⭐', color: '#9C27B0', min: 27000, nextMin: 37000 };
        if (totalScore >= 19000) return { name: 'Seçkin', class: 'rank-seckin', icon: '💎', color: '#00BCD4', min: 19000, nextMin: 27000 };
        if (totalScore >= 13000) return { name: 'Üstat', class: 'rank-ustat', icon: '⚡', color: '#3F51B5', min: 13000, nextMin: 19000 };
        if (totalScore >= 8500) return { name: 'Usta', class: 'rank-usta', icon: '🎖️', color: '#4CAF50', min: 8500, nextMin: 13000 };
        if (totalScore >= 5000) return { name: 'Kalfa', class: 'rank-kalfa', icon: '🛡️', color: '#8BC34A', min: 5000, nextMin: 8500 };
        if (totalScore >= 2500) return { name: 'Çırak', class: 'rank-cirak', icon: '🥉', color: '#CD7F32', min: 2500, nextMin: 5000 };
        if (totalScore >= 1000) return { name: 'Acemi', class: 'rank-acemi', icon: '🥈', color: '#9E9E9E', min: 1000, nextMin: 2500 };
        return { name: 'Çaylak', class: 'rank-caylak', icon: '🌱', color: '#795548', min: 0, nextMin: 1000 };
    }

    // Cihazdaki Tüm Oyuncuları Getir
    getAllPlayers() {
        try {
            const raw = localStorage.getItem(this.PLAYERS_DB_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    // Aktif Oyuncuyu Getir (Cihazda Yoksa null döner)
    getActivePlayer() {
        try {
            const activeId = localStorage.getItem(this.CURRENT_PLAYER_ID_KEY);
            const players = this.getAllPlayers();
            if (activeId) {
                const found = players.find(p => p.id === activeId);
                if (found) return found;
            }
            if (players.length > 0) {
                localStorage.setItem(this.CURRENT_PLAYER_ID_KEY, players[0].id);
                return players[0];
            }
        } catch (e) {}
        return null;
    }

    // Oyuncu Oluştur / Güncelle ve Cihaza Kaydet
    savePlayerProfile(profileData) {
        let players = this.getAllPlayers();
        let existingIndex = -1;

        if (profileData.id) {
            existingIndex = players.findIndex(p => p.id === profileData.id);
        } else {
            existingIndex = players.findIndex(p => p.name.toLowerCase() === (profileData.name || '').trim().toLowerCase());
        }

        const id = profileData.id || ('p_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5));
        const cleanProfile = {
            id: id,
            name: (profileData.name || 'BulvarYıldızı').trim().slice(0, 18),
            number: parseInt(profileData.number) || 10,
            skinColor: profileData.skinColor || '#F5C6A5',
            hairStyle: profileData.hairStyle || 'slick',
            hairColor: profileData.hairColor || '#1a1a1a',
            kitStyle: profileData.kitStyle || 'bulvar-classic',
            bootColor: profileData.bootColor || '#00E676',
            totalScore: existingIndex >= 0 ? (players[existingIndex].totalScore || 0) : (profileData.totalScore || 0),
            highScore: existingIndex >= 0 ? (players[existingIndex].highScore || 0) : (profileData.highScore || 0),
            matchesPlayed: existingIndex >= 0 ? (players[existingIndex].matchesPlayed || 0) : (profileData.matchesPlayed || 0),
            totalCalim: existingIndex >= 0 ? (players[existingIndex].totalCalim || 0) : (profileData.totalCalim || 0),
            totalRainbow: existingIndex >= 0 ? (players[existingIndex].totalRainbow || 0) : (profileData.totalRainbow || 0),
            maxCombo: existingIndex >= 0 ? (players[existingIndex].maxCombo || 1) : 1,
            lastPlayed: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        };

        if (existingIndex >= 0) {
            players[existingIndex] = { ...players[existingIndex], ...cleanProfile };
        } else {
            players.push(cleanProfile);
        }

        localStorage.setItem(this.PLAYERS_DB_KEY, JSON.stringify(players));
        localStorage.setItem(this.CURRENT_PLAYER_ID_KEY, cleanProfile.id);
        return cleanProfile;
    }

    // Aktif Hesabı Sil (Cihazdan Kaldır)
    deleteActivePlayer() {
        try {
            const activePlayer = this.getActivePlayer();
            if (!activePlayer) return false;

            let players = this.getAllPlayers();
            players = players.filter(p => p.id !== activePlayer.id);

            localStorage.setItem(this.PLAYERS_DB_KEY, JSON.stringify(players));
            localStorage.removeItem(this.CURRENT_PLAYER_ID_KEY);
            return true;
        } catch (e) {
            console.error('Hesap silinirken hata oluştu:', e);
            return false;
        }
    }

    // Maç Sonunda Oyuncunun Toplam Puanına Ekleme Yap ve Cihaza Kaydet
    addMatchResult(matchScore, stats = {}) {
        let activePlayer = this.getActivePlayer();
        if (!activePlayer) return null;

        let players = this.getAllPlayers();
        const index = players.findIndex(p => p.id === activePlayer.id);
        if (index === -1) return null;

        players[index].totalScore = (players[index].totalScore || 0) + matchScore;
        players[index].matchesPlayed = (players[index].matchesPlayed || 0) + 1;
        players[index].totalCalim = (players[index].totalCalim || 0) + (stats.calimCount || 0);
        players[index].totalRainbow = (players[index].totalRainbow || 0) + (stats.rainbowCount || 0);
        players[index].highScore = Math.max(players[index].highScore || 0, matchScore);
        players[index].maxCombo = Math.max(players[index].maxCombo || 1, stats.maxCombo || 1);
        players[index].lastPlayed = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

        localStorage.setItem(this.PLAYERS_DB_KEY, JSON.stringify(players));

        try {
            fetch('https://api.npoint.io/c0bfa51829e16ffb54f9', {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            }).catch(() => null);
        } catch (e) {}

        return players[index];
    }

    async fetchLeaderboard() {
        let players = this.getAllPlayers();
        players.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
        this.cachedPlayers = players;
        return players;
    }

    renderMiniAvatarHTML(item) {
        let kitBg = '#FF6B00';
        let stripe = '#FFFFFF';
        if (item.kitStyle === 'bulvar-black') { kitBg = '#141820'; stripe = '#FF6B00'; }
        else if (item.kitStyle === 'bulvar-gold') { kitBg = '#FFD700'; stripe = '#FFFFFF'; }
        else if (item.kitStyle === 'bulvar-fire') { kitBg = '#FF1744'; stripe = '#FF8A00'; }

        return `
            <div class="mini-player-badge" style="border-color:${stripe}">
                <div class="mini-jersey" style="background:${kitBg}">
                    <span class="mini-num">${item.number || 10}</span>
                </div>
            </div>
        `;
    }

    renderLeaderboardHTML(containerId = 'leaderboard-list') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const players = this.getAllPlayers();
        players.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));

        const activePlayer = this.getActivePlayer();

        if (players.length === 0) {
            container.innerHTML = `
                <div class="empty-leaderboard">
                    <div class="empty-icon">⚽</div>
                    <p>Henüz kayıtlı oyuncu ve skor bulunmuyor.</p>
                    <span>Karakterini oluştur ve sahaya çıkıp puan topla!</span>
                </div>
            `;
            return;
        }

        let html = '';
        players.forEach((item, index) => {
            const rank = index + 1;
            let medalBadge = '';
            let rankClass = '';

            if (rank === 1) {
                medalBadge = '<span class="rank-medal gold">🥇 1.</span>';
                rankClass = 'top-1';
            } else if (rank === 2) {
                medalBadge = '<span class="rank-medal silver">🥈 2.</span>';
                rankClass = 'top-2';
            } else if (rank === 3) {
                medalBadge = '<span class="rank-medal bronze">🥉 3.</span>';
                rankClass = 'top-3';
            } else {
                medalBadge = `<span class="rank-num">${rank}.</span>`;
            }

            const totalScore = item.totalScore || 0;
            const tier = this.getRankTier(totalScore);
            const isHighlight = activePlayer && item.id === activePlayer.id ? 'current-player-row' : '';
            const avatarHTML = this.renderMiniAvatarHTML(item);

            html += `
                <div class="leaderboard-row ${rankClass} ${isHighlight}">
                    <div class="col-rank">${medalBadge}</div>
                    <div class="col-avatar">${avatarHTML}</div>
                    <div class="col-player">
                        <span class="player-name">${item.number ? '#' + item.number + ' ' : ''}${this.escapeHTML(item.name)}</span>
                        <span class="player-date">${item.matchesPlayed || 0} Maç • ${item.totalCalim || 0} Çalım</span>
                    </div>
                    <div class="col-tier">
                        <span class="tier-pill ${tier.class}">
                            <span class="tier-icon">${tier.icon}</span>
                            <span class="tier-text">${tier.name}</span>
                        </span>
                    </div>
                    <div class="col-score">
                        <span class="score-value">${totalScore.toLocaleString('tr-TR')}</span>
                        <span class="score-unit">TOPLAM PUAN</span>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    escapeHTML(str) {
        if (!str) return '';
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
}

const leaderboard = new OnlineLeaderboard();
window.leaderboard = leaderboard;
