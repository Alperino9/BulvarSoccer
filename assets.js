// Bulvar Soccer - Resmi Logo ve Vektörel Grafikler
const ASSETS = {
    // Kullanıcının Gönderdiği Birebir Resmi "BULVAR SOCCER" Logosu
    officialLogoSVG: `
        <svg viewBox="0 0 380 140" class="bulvar-logo-svg" xmlns="http://www.w3.org/2000/svg">
            <!-- Sol Amblem: Siyah Daire ve Beyaz B Motifi -->
            <g transform="translate(10, 10)">
                <!-- Dış Siyah Daire -->
                <circle cx="60" cy="60" r="58" fill="#111111" stroke="#FFFFFF" stroke-width="3"/>
                
                <!-- Beyaz B Gövdesi -->
                <path d="M 22 14 L 62 14 C 88 14 106 30 106 50 C 106 58 100 64 92 65 C 104 66 112 74 112 86 C 112 108 90 116 62 116 L 22 116 Z" fill="#FFFFFF"/>
                
                <!-- B Harfinin Sol Düz Beyaz Kenarı -->
                <rect x="22" y="14" width="16" height="102" fill="#FFFFFF"/>
                
                <!-- Üst Damla/Yaprak Boşluğu (Siyah) -->
                <path d="M 46 38 C 58 30 76 34 82 44 C 86 52 80 60 70 60 C 58 60 46 48 46 38 Z" fill="#111111"/>
                
                <!-- Alt Damla/Yaprak Boşluğu (Siyah) -->
                <path d="M 46 94 C 46 84 58 72 70 72 C 80 72 86 80 82 88 C 76 98 58 102 46 94 Z" fill="#111111"/>
            </g>

            <!-- Sağ Taraf: BULVAR SOCCER Tipografisi -->
            <g fill="#FFFFFF" font-family="'Outfit', 'Arial Black', sans-serif" font-weight="900">
                <text x="145" y="60" font-size="46" letter-spacing="1">BULVAR</text>
                <text x="145" y="112" font-size="46" letter-spacing="1">SOCCER</text>
            </g>
        </svg>
    `,

    // Küçük Kompakt Logo (HUD veya Butonlar İçin)
    miniLogoSVG: `
        <svg viewBox="0 0 120 120" class="bulvar-mini-logo-svg" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="60" r="56" fill="#111111" stroke="#FF6B00" stroke-width="4"/>
            <path d="M 24 18 L 62 18 C 88 18 104 32 104 50 C 104 58 98 64 90 65 C 102 66 110 74 110 86 C 110 106 88 114 62 114 L 24 114 Z" fill="#FFFFFF"/>
            <path d="M 46 38 C 58 30 76 34 82 44 C 86 52 80 60 70 60 C 58 60 46 48 46 38 Z" fill="#111111"/>
            <path d="M 46 94 C 46 84 58 72 70 72 C 80 72 86 80 82 88 C 76 98 58 102 46 94 Z" fill="#111111"/>
        </svg>
    `
};

window.ASSETS = ASSETS;
