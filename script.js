// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    // Get references to DOM elements
    const loadingOverlay = document.getElementById('loading-overlay');
    const content = document.getElementById('content');
    const widthDisplay = document.getElementById('width-display');
    const heightDisplay = document.getElementById('height-display');
    const deviceDisplay = document.getElementById('device-display');
    const progressBar = document.getElementById('progress-bar');
    const estusPercentage = document.getElementById('estus-percentage');
    const bossBanner = document.getElementById('boss-banner');
    const messageSystem = document.getElementById('message-system');
    const sections = document.querySelectorAll('.section.level, .boss-section');
    
    // Track unlocked sections and souls
    const unlockedSections = new Set();
    let soulsCollected = 0;
    
    // Soulsborne sound effects (simulated with console messages)
    const sounds = {
        bonfire: '🔥 BONFIRE KINDLED',
        estus: '🧪 ESTUS FLASK FILLED',
        fog: '🌫️ ENTERING FOG GATE',
        boss: '💀 BOSS ENCOUNTERED',
        death: '☠️ YOU DIED',
        victory: '✨ VICTORY ACHIEVED'
    };
    
    // ============ LOAD EVENT ============
    window.addEventListener('load', function() {
        console.log('%c🔥 THE PILGRIMAGE BEGINS 🔥', 'color: #b99e7c; font-size: 16px; font-weight: bold;');
        
        // Fade out loading overlay with dramatic timing
        setTimeout(() => {
            loadingOverlay.classList.add('fade-out');
            showMessage(sounds.bonfire);
            
            setTimeout(() => {
                loadingOverlay.style.display = 'none';
            }, 2000);
        }, 3000);
        
        // Initialize HUD
        updateHUD();
        
        // Check initial scroll position
        handleScroll();
    });
    
    // ============ RESIZE EVENT with Throttle ============
    let resizeTimeout;
    window.addEventListener('resize', function() {
        if (!resizeTimeout) {
            resizeTimeout = setTimeout(function() {
                updateHUD();
                adjustLayout();
                checkRealmChange();
                resizeTimeout = null;
            }, 100);
        }
    });
    
    function updateHUD() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        widthDisplay.textContent = width;
        heightDisplay.textContent = height;
        
        // Determine realm (device type) with soulsborne names
        let realm = 'LORDAN';
        if (width <= 768) {
            realm = 'UNDEAD ASYLUM';
        } else if (width <= 1024) {
            realm = 'FIRELINK SHRINE';
        } else {
            realm = 'ANOR LONDO';
        }
        
        deviceDisplay.textContent = realm;
    }
    
    function checkRealmChange() {
        // Dramatic effect when crossing realm boundaries
        const width = window.innerWidth;
        if (width === 769 || width === 1025) {
            showMessage('⚔️ REALM TRANSITION ⚔️');
        }
    }
    
    function adjustLayout() {
        const width = window.innerWidth;
        
        // Change layout based on screen size (realm)
        if (width <= 768) {
            content.classList.remove('columns-2');
        } else if (width <= 1024) {
            content.classList.add('columns-2');
        } else {
            content.classList.add('columns-2');
        }
    }
    
    // ============ SCROLL EVENT with Debounce ============
    let scrollTimeout;
    let lastScrollPercentage = 0;
    const bossThreshold = 70;
    let bossWarningShown = false;
    
    window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(function() {
            handleScroll();
        }, 10);
    });
    
    function handleScroll() {
        const scrollPosition = window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        
        // Calculate scroll percentage (Estus fill level)
        const maxScroll = documentHeight - windowHeight;
        const scrollPercentage = Math.min(100, (scrollPosition / maxScroll) * 100);
        
        // Update Estus Flask progress bar
        progressBar.style.width = scrollPercentage + '%';
        estusPercentage.textContent = Math.round(scrollPercentage) + '%';
        
        // Dramatic effect at certain percentages
        if (Math.floor(scrollPercentage) === 33 && lastScrollPercentage < 33) {
            showMessage('⚔️ PATH OF THE PILGRIM ⚔️');
        } else if (Math.floor(scrollPercentage) === 66 && lastScrollPercentage < 66) {
            showMessage('🌙 THE DARK SIGNS GROW STRONGER 🌙');
        }
        
        lastScrollPercentage = scrollPercentage;
        
        // Check for boss encounter (70% scroll)
        if (scrollPercentage >= bossThreshold && !bossWarningShown) {
            bossBanner.classList.remove('hidden');
            showMessage(sounds.boss);
            
            // Add screen shake effect
            document.body.style.animation = 'shake 0.5s';
            setTimeout(() => {
                document.body.style.animation = '';
            }, 500);
            
            bossWarningShown = true;
        } else if (scrollPercentage < bossThreshold) {
            bossBanner.classList.add('hidden');
            bossWarningShown = false;
        }
        
        // Unlock sections as they become visible
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const isVisible = rect.top < windowHeight * 0.7 && rect.bottom > 0;
            
            if (isVisible && !unlockedSections.has(section.id)) {
                unlockSection(section);
            }
        });
    }
    
    function unlockSection(section) {
        // Mark as unlocked
        section.classList.remove('locked');
        section.classList.add('unlocked');
        unlockedSections.add(section.id);
        
        // Get section name
        let sectionName = '';
        if (section.id === 'boss') {
            sectionName = 'THE NAMELESS KING';
        } else {
            const title = section.querySelector('.level-title');
            sectionName = title ? title.textContent : 'AREA DISCOVERED';
        }
        
        // Show discovery message
        showMessage(`✨ DISCOVERED: ${sectionName} ✨`);
        
        // Collect souls (increase counter)
        soulsCollected += 1000;
        updateSoulCount();
        
        // Special effects based on section type
        if (section.classList.contains('boss-section')) {
            section.style.animation = 'bossReveal 1.5s';
            createLightningEffect();
        }
    }
    
    function updateSoulCount() {
        // Update soul counters in sections
        const soulCounts = document.querySelectorAll('.soul-value');
        soulCounts.forEach((count, index) => {
            if (index === 0) count.textContent = '1/3 Hollows Slain';
            else if (index === 1) count.textContent = '3/5 Corvians Purged';
            else if (index === 2) count.textContent = '1/1 Deacons Pacified';
            else if (index === 3) count.textContent = '2/2 Outriders Defeated';
        });
    }
    
    function createLightningEffect() {
        // Create lightning for boss section
        const lightning = document.createElement('div');
        lightning.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            opacity: 0;
            pointer-events: none;
            z-index: 5000;
            animation: lightning 0.2s;
        `;
        document.body.appendChild(lightning);
        
        setTimeout(() => {
            document.body.removeChild(lightning);
        }, 200);
    }
    
    function showMessage(text) {
        const message = document.createElement('div');
        message.className = 'message';
        message.textContent = text;
        
        messageSystem.appendChild(message);
        
        // Remove after animation
        setTimeout(() => {
            message.style.animation = 'messageSlide 0.5s ease-out reverse';
            setTimeout(() => {
                if (message.parentNode) {
                    messageSystem.removeChild(message);
                }
            }, 500);
        }, 3000);
    }
    
    // ============ INITIAL SETUP ============
    function init() {
        adjustLayout();
        
        // Add keyframe animations dynamically
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                20%, 40%, 60%, 80% { transform: translateX(5px); }
            }
            
            @keyframes lightning {
                0% { opacity: 0; }
                10% { opacity: 1; }
                20% { opacity: 0; }
                30% { opacity: 1; }
                40% { opacity: 0; }
                100% { opacity: 0; }
            }
            
            @keyframes bossReveal {
                0% { filter: grayscale(1) blur(10px); transform: scale(0.5); }
                50% { filter: grayscale(0.5) blur(5px); transform: scale(1.1); }
                100% { filter: grayscale(0) blur(0); transform: scale(1); }
            }
            
            @keyframes bonfirePulse {
                0%, 100% { transform: scale(1); opacity: 0.8; }
                50% { transform: scale(1.2); opacity: 1; }
            }
            
            @keyframes shine {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Initialize everything
    init();
    
    // Easter egg: Click on bonfire
    document.querySelector('.bonfire-icon').addEventListener('click', function() {
        showMessage('🔥 BONFIRE KINDLED - RESTORED ESTUS 🔥');
        progressBar.style.width = '100%';
        estusPercentage.textContent = '100%';
    });
    
    // Console message for developers
    console.log(
        '%c⚔️ Soulsborne Quest Engine Loaded ⚔️\n' +
        '%c"Don\'t you dare go hollow"',
        'color: #b99e7c; font-size: 14px;',
        'color: #6b5a4a; font-style: italic;'
    );
});