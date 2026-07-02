// ============================================================
//  NEO-PIXEL RPG - CORE GAME ENGINE
//  Версия: 3.8 (система бана с таймером и модалкой)
// ============================================================

// ===== ЕДИНОЕ СОСТОЯНИЕ ИГРЫ =====
const state = {
    gold: 50,
    souls: 0,
    level: 1,
    xp: 0,
    xpNeeded: 100,
    talentPoints: 0,
    currentLevel: 1,
    unlockedLevel: 1,
    isFighting: false,
    hero: { baseHp: 100, baseAtk: 10, currentHp: 100, maxHp: 100, atk: 10 },
    equipment: { weapon: null, body: null, legs: null, boots: null, helm: null, ring: null, artifact: null },
    inventory: [],
    purchasedIds: [],
    beatenBosses: [],
    pets: [],
    activePets: [],
    petBonuses: { atk: 0, hp: 0, gold: 0, xp: 0, block: 0, crit: 0, vamp: 0, reflect: 0, regen: 0, atk_pct: 0, hp_pct: 0 },
    prestigeUpgrades: {
        soul_atk: { icon: '⚔️', name: "Эссенция Силы", desc: "+10% к урону за уровень", lvl: 0, max: 10, cost: 1, type: 'atk_pct' },
        soul_hp: { icon: '❤️', name: "Эссенция Жизни", desc: "+10% к HP за уровень", lvl: 0, max: 10, cost: 1, type: 'hp_pct' },
        soul_crit_ch: { icon: '🎯', name: "Острый Глаз Предков", desc: "+3% к шансу крита за уровень", lvl: 0, max: 8, cost: 2, type: 'crit_ch' },
        soul_crit_dmg: { icon: '💥', name: "Наследие Мстителей", desc: "+15% к крит. урону за уровень", lvl: 0, max: 8, cost: 2, type: 'crit_dmg' },
        soul_vamp: { icon: '🩸', name: "Проклятие Вампира", desc: "+3% вампиризма за уровень", lvl: 0, max: 8, cost: 2, type: 'vamp' },
        soul_block: { icon: '🛡️', name: "Стена Древних", desc: "+3 блока за уровень", lvl: 0, max: 10, cost: 1, type: 'block' },
        soul_gold: { icon: '🪙', name: "Золотой Магнит", desc: "+20% золота за уровень", lvl: 0, max: 8, cost: 2, type: 'gold_pct' },
        soul_xp: { icon: '📈', name: "Мудрость Странников", desc: "+15% опыта за уровень", lvl: 0, max: 8, cost: 2, type: 'xp_pct' },
        soul_discount: { icon: '🏷️', name: "Скидка Торговцев", desc: "-5% цены в магазине за уровень", lvl: 0, max: 6, cost: 3, type: 'discount' },
        soul_loot: { icon: '🎁', name: "Клеймо Удачи", desc: "+5% шанс выбить редкий предмет за уровень", lvl: 0, max: 6, cost: 3, type: 'loot_ch' },
        soul_speed: { icon: '⚡', name: "Печать Скорости", desc: "-40мс от времени хода за уровень", lvl: 0, max: 5, cost: 3, type: 'speed' },
        soul_boss_power: { icon: '👑', name: "Душа Пожирателя Боссов", desc: "+10% урона по боссам за уровень", lvl: 0, max: 8, cost: 2, type: 'boss_dmg' },
        soul_start_hp: { icon: '💪', name: "Живучесть Феникса", desc: "+50 HP в начале боя за уровень", lvl: 0, max: 8, cost: 2, type: 'start_hp' },
        soul_reflect: { icon: '🔄', name: "Эхо Возмездия", desc: "+3% отражения урона за уровень", lvl: 0, max: 8, cost: 3, type: 'reflect' }
    },
    shopItems: [],
    currentShopCat: 'weapon',
    talents: {
        w_atk1: 0, w_crit_ch: 0, w_crit_dmg: 0, w_vamp: 0, w_pierce: 0,
        w_heavy: 0, w_combo: 0, w_counter: 0, w_berserk: 0, w_execute: 0,
        w_bleed: 0, w_fury: 0, w_zealot: 0, w_mastery: 0, w_god_atk: 0,
        g_hp1: 0, g_block: 0, g_regen: 0, g_thorns: 0, g_fortress: 0,
        g_armored: 0, g_deflect: 0, g_resilience: 0, g_unyielding: 0, g_recovery: 0,
        g_barrier: 0, g_willpower: 0, g_laststand: 0, g_immortal: 0, g_god_hp: 0,
        m_gold1: 0, m_xp1: 0, m_scavenger: 0, m_discount: 0, m_interest: 0,
        m_gambler: 0, m_investor: 0, m_lucky: 0, m_negotiator: 0, m_alchemy: 0,
        m_hoarder: 0, m_bounty: 0, m_insurance: 0, m_monopoly: 0, m_god_gold: 0
    }
};

const PETS = [
    { id: 'pet_wolf', name: 'Волчонок 🐺', cost: 150, desc: '+15 Атака' },
    { id: 'pet_cat', name: 'Кот-Проныра 🐱', cost: 250, desc: '+20% Золота' },
    { id: 'pet_dragon', name: 'Дракончик 🐉', cost: 600, desc: '+10% Атака & +100 HP' }
];

const bossLoot = {
    10: { slot: 'weapon', name: '🔥 Меч Первородного Пламени', stat: 150, type: 'atk', desc: '🔥 УНИК: +150 Атаки' },
    20: { slot: 'artifact', name: '👑 Омулет Вечной Жизни', stat: 800, type: 'hp', desc: '👑 УНИК: +800 HP' },
    30: { slot: 'weapon', name: '⚡ Громобой Из Пустоты', stat: 450, type: 'atk', desc: '⚡ УНИК: +450 Атаки' },
    40: { slot: 'artifact', name: '💎 Сердце Левиафана', stat: 2500, type: 'hp', desc: '💎 УНИК: +2500 HP' },
    50: { slot: 'weapon', name: '🔱 Трезубец Бездны', stat: 1200, type: 'atk', desc: '🔱 УНИК: +1200 Атаки' }
};

// ============================================================
//  СИСТЕМА УВЕДОМЛЕНИЙ
// ============================================================

const notificationStyles = `
    <style>
        .notification-container {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 99999;
            display: flex;
            flex-direction: column;
            gap: 12px;
            max-width: 420px;
            width: 100%;
            pointer-events: none;
        }
        .notification {
            pointer-events: auto;
            background: rgba(13, 9, 24, 0.92);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-sub);
            padding: 16px 20px;
            display: flex;
            align-items: flex-start;
            gap: 14px;
            animation: notifSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
        }
        .notification.hiding { animation: notifSlideOut 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .notification .notif-icon { font-size: 1.6rem; flex-shrink: 0; line-height: 1; margin-top: 2px; }
        .notification .notif-content { flex: 1; }
        .notification .notif-title { font-weight: 700; font-size: 0.95rem; color: #fff; margin-bottom: 2px; }
        .notification .notif-text { font-size: 0.85rem; color: var(--text-muted); line-height: 1.4; }
        .notification .notif-close { background: none; border: none; color: var(--text-muted); font-size: 1.2rem; cursor: pointer; padding: 0 4px; transition: color 0.2s; flex-shrink: 0; margin-top: -2px; }
        .notification .notif-close:hover { color: #fff; }
        .notification.success { border-color: rgba(0, 255, 204, 0.3); }
        .notification.success .notif-icon { color: var(--accent-neon); }
        .notification.success .notif-title { color: var(--accent-neon); }
        .notification.error { border-color: rgba(255, 59, 92, 0.3); }
        .notification.error .notif-icon { color: #ff3b5c; }
        .notification.error .notif-title { color: #ff3b5c; }
        .notification.warning { border-color: rgba(255, 215, 0, 0.3); }
        .notification.warning .notif-icon { color: var(--accent-color); }
        .notification.warning .notif-title { color: var(--accent-color); }
        .notification.info { border-color: rgba(0, 191, 255, 0.3); }
        .notification.info .notif-icon { color: var(--soul-color); }
        .notification.info .notif-title { color: var(--soul-color); }
        .notification.prestige { border-color: rgba(0, 191, 255, 0.4); background: rgba(0, 191, 255, 0.06); }
        .notification.prestige .notif-icon { color: var(--soul-color); }
        .notification.prestige .notif-title { background: linear-gradient(135deg, #00bfff, #00ffcc); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .notification.loot { border-color: rgba(255, 215, 0, 0.3); background: rgba(255, 215, 0, 0.05); }
        .notification.loot .notif-icon { color: var(--accent-color); }
        .notification.loot .notif-title { color: var(--accent-color); }
        @keyframes notifSlideIn {
            from { opacity: 0; transform: translateX(60px) scale(0.95); }
            to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes notifSlideOut {
            from { opacity: 1; transform: translateX(0) scale(1); }
            to { opacity: 0; transform: translateX(60px) scale(0.95); }
        }
        @media (max-width: 480px) {
            .notification-container { top: 10px; right: 10px; left: 10px; max-width: none; width: auto; }
            .notification { padding: 14px 16px; gap: 12px; }
            .notification .notif-icon { font-size: 1.3rem; }
            .notification .notif-title { font-size: 0.85rem; }
            .notification .notif-text { font-size: 0.78rem; }
        }
    </style>
`;

(function injectNotificationStyles() {
    if (!document.getElementById('notif-styles')) {
        const styleEl = document.createElement('div');
        styleEl.id = 'notif-styles';
        styleEl.innerHTML = notificationStyles;
        document.head.appendChild(styleEl.firstElementChild);
    }
})();

function getNotifContainer() {
    let container = document.getElementById('notif-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notif-container';
        container.className = 'notification-container';
        document.body.appendChild(container);
    }
    return container;
}

function showNotification(title, text, type = 'info', duration = 4000) {
    const container = getNotifContainer();
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️', prestige: '🌀', loot: '🎁' };
    notif.innerHTML = `
        <span class="notif-icon">${icons[type] || '📢'}</span>
        <div class="notif-content">
            <div class="notif-title">${title}</div>
            <div class="notif-text">${text}</div>
        </div>
        <button class="notif-close" onclick="this.closest('.notification').remove()">✕</button>
    `;
    container.appendChild(notif);
    if (duration > 0) {
        setTimeout(() => {
            if (notif.parentNode) {
                notif.classList.add('hiding');
                setTimeout(() => { if (notif.parentNode) notif.remove(); }, 350);
            }
        }, duration);
    }
    return notif;
}

// ============================================================
//  ЛОКАЛЬНАЯ ГЕНЕРАЦИЯ ТОВАРОВ (резерв)
// ============================================================

function generateLocalShopItems() {
    const types = ['weapon', 'body', 'legs', 'boots', 'helm', 'ring', 'artifact'];
    state.shopItems = [];
    types.forEach(type => {
        for (let i = 1; i <= 10; i++) {
            let quality = i > 8 ? 'legendary' : i > 5 ? 'epic' : i > 3 ? 'rare' : 'common';
            let color = i > 8 ? '#ffd700' : i > 5 ? '#a370f7' : i > 3 ? '#4db8ff' : '#aaa';
            let isAtkType = (type === 'weapon' || (type === 'ring' && i % 2 === 0));
            let statValue = Math.round((isAtkType ? 4 : 15) * (i * 1.5));
            state.shopItems.push({
                id: `${type}_${i}`,
                name: `${getSlotName(type)} +${i}`,
                category: type,
                quality: quality,
                color: color,
                stat: statValue,
                statType: isAtkType ? 'atk' : 'hp',
                price: Math.round(15 * Math.pow(i, 1.9)),
                description: `${isAtkType ? '+' + statValue + ' Атака' : '+' + statValue + ' HP'}`,
                isEgg: false,
                pets: [],
                sharpenable: true,
                maxSharpen: 10
            });
        }
    });
    const eggData = [
        { id: 'egg_common', name: 'Обычное Яйцо', category: 'egg', price: 100, quality: 'common', color: '#aaa', stat: 0, statType: 'none', description: 'Содержит обычного питомца', isEgg: true, sharpenable: false, maxSharpen: 0, pets: [
            { name: 'Цыплёнок', emoji: '🐣', bonus: '+5 HP', stat: { hp: 5 } },
            { name: 'Хомяк', emoji: '🐹', bonus: '+3 Атака', stat: { atk: 3 } },
            { name: 'Бурундук', emoji: '🐿️', bonus: '+4% Золота', stat: { gold: 4 } },
            { name: 'Ёжик', emoji: '🦔', bonus: '+2 Блок', stat: { block: 2 } },
            { name: 'Птичка', emoji: '🐦', bonus: '+3% Опыта', stat: { xp: 3 } },
            { name: 'Улитка', emoji: '🐌', bonus: '+1 Регенерация', stat: { regen: 1 } },
            { name: 'Бабочка', emoji: '🦋', bonus: '+2% Крит. шанс', stat: { crit: 2 } }
        ] },
        { id: 'egg_rare', name: 'Редкое Яйцо', category: 'egg', price: 350, quality: 'rare', color: '#4db8ff', stat: 0, statType: 'none', description: 'Содержит редкого питомца', isEgg: true, sharpenable: false, maxSharpen: 0, pets: [
            { name: 'Волчонок', emoji: '🐺', bonus: '+15 Атака', stat: { atk: 15 } },
            { name: 'Лисёнок', emoji: '🦊', bonus: '+12% Золота', stat: { gold: 12 } },
            { name: 'Дракончик', emoji: '🐉', bonus: '+10% Атака +50 HP', stat: { atk_pct: 10, hp: 50 } },
            { name: 'Кот-Проныра', emoji: '🐱', bonus: '+20% Золота', stat: { gold: 20 } },
            { name: 'Орёл', emoji: '🦅', bonus: '+10 Атака +5% Крит', stat: { atk: 10, crit: 5 } },
            { name: 'Змей', emoji: '🐍', bonus: '+8% Вампиризм', stat: { vamp: 8 } },
            { name: 'Летучая мышь', emoji: '🦇', bonus: '+6% Отражения', stat: { reflect: 6 } }
        ] },
        { id: 'egg_legendary', name: 'Легендарное Яйцо', category: 'egg', price: 800, quality: 'legendary', color: '#ffd700', stat: 0, statType: 'none', description: 'Содержит легендарного питомца', isEgg: true, sharpenable: false, maxSharpen: 0, pets: [
            { name: 'Изумрудный Дракон', emoji: '🐉', bonus: '+20% Атака +150 HP', stat: { atk_pct: 20, hp: 150 } },
            { name: 'Единорог', emoji: '🦄', bonus: '+30% Золота +15% Опыта', stat: { gold: 30, xp: 15 } },
            { name: 'Древний Вайверн', emoji: '🐲', bonus: '+25% Атака +10% Крит', stat: { atk_pct: 25, crit: 10 } },
            { name: 'Золотой Лев', emoji: '🦁', bonus: '+50 Атака +100 HP', stat: { atk: 50, hp: 100 } },
            { name: 'Феникс', emoji: '🐦‍🔥', bonus: '+20% HP + Регенерация 10', stat: { hp_pct: 20, regen: 10 } },
            { name: 'Кит-Левиафан', emoji: '🐋', bonus: '+300 HP +15 Блок', stat: { hp: 300, block: 15 } },
            { name: 'Космический Спектр', emoji: '👾', bonus: '+35% Атака +15% Отражения', stat: { atk_pct: 35, reflect: 15 } }
        ] }
    ];
    state.shopItems.push(...eggData);
}

function getSlotName(type) {
    const names = { weapon: 'Оружие', body: 'Нагрудник', legs: 'Поножи', boots: 'Ботинки', helm: 'Шлем', ring: 'Кольцо', artifact: 'Артефакт' };
    return names[type] || 'Снаряжение';
}

// ============================================================
//  ЗАГРУЗКА ТОВАРОВ С СЕРВЕРА
// ============================================================

async function loadShopItemsFromServer() {
    try {
        const response = await fetch('/api/shop/items');
        if (!response.ok) throw new Error('Сервер вернул ошибку ' + response.status);
        const data = await response.json();
        if (data.success && Array.isArray(data.items) && data.items.length > 0) {
            state.shopItems = data.items;
            return true;
        }
    } catch (e) { console.warn('❌ Не удалось загрузить товары с сервера:', e.message); }
    return false;
}

// ============================================================
//  ЗАГРУЗКА СОХРАНЕНИЯ С СЕРВЕРА
// ============================================================

async function loadGameFromServer(username) {
    try {
        const resp = await fetch('/api/load', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username })
        });
        const data = await resp.json();
        if (data.success && data.saveData) {
            const parsed = JSON.parse(data.saveData);
            if (parsed) {
                const currentShopItems = state.shopItems;
                const savedCurrentLevel = state.currentLevel;
                const savedUnlockedLevel = state.unlockedLevel;
                Object.assign(state, parsed);
                state.shopItems = currentShopItems;
                state.currentLevel = savedCurrentLevel;
                state.unlockedLevel = savedUnlockedLevel;
                if (!state.talents) state.talents = {};
                if (!state.prestigeUpgrades) state.prestigeUpgrades = {};
                localStorage.setItem('neo_rpg_save', JSON.stringify(state));
                return true;
            }
        }
        return false;
    } catch (e) {
        console.warn('Ошибка загрузки с сервера:', e);
        return false;
    }
}

// ============================================================
//  СОХРАНЕНИЕ ИГРЫ (АСИНХРОННОЕ)
// ============================================================

async function saveGame() {
    localStorage.setItem('neo_rpg_save', JSON.stringify(state));
    const user = JSON.parse(localStorage.getItem('neo_user') || 'null');
    if (user && user.username) {
        try {
            await fetch('/api/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: user.username,
                    saveData: JSON.stringify(state)
                })
            });
        } catch (e) {
            console.warn('Ошибка сохранения на сервер:', e);
        }
    }
}

// ============================================================
//  МОДАЛКА БАНА
// ============================================================

function showBanModal(banReason, banExpires) {
    const oldModal = document.getElementById('ban-modal');
    if (oldModal) oldModal.remove();
    
    let timerInterval = null;
    const updateTimer = () => {
        const remaining = banExpires - Date.now();
        if (remaining <= 0) {
            if (timerInterval) clearInterval(timerInterval);
            const timerEl = document.getElementById('ban-timer');
            if (timerEl) timerEl.textContent = '⏳ Бан истёк! Перезагрузите страницу.';
            return;
        }
        const seconds = Math.floor(remaining / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        let text = '';
        if (days > 0) text += `${days}д `;
        if (hours % 24 > 0) text += `${hours % 24}ч `;
        if (minutes % 60 > 0) text += `${minutes % 60}м `;
        text += `${seconds % 60}с`;
        const timerEl = document.getElementById('ban-timer');
        if (timerEl) timerEl.textContent = text;
    };
    
    const hasTimer = banExpires && banExpires > 0;
    
    const modal = document.createElement('div');
    modal.id = 'ban-modal';
    modal.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 999999;
        background: rgba(0, 0, 0, 0.92);
        backdrop-filter: blur(20px);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeInOverlay 0.5s ease forwards;
    `;
    
    modal.innerHTML = `
        <div style="
            background: rgba(13, 9, 24, 0.95);
            border: 2px solid rgba(255, 59, 92, 0.3);
            border-radius: 24px;
            padding: 40px 35px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            animation: modalSlideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.8);
        ">
            <div style="font-size: 4rem; margin-bottom: 10px;">⛔</div>
            <div style="font-family: 'Orbitron', sans-serif; font-size: 1.6rem; font-weight: 900; color: #ff4d6d; margin-bottom: 6px;">ВЫ ЗАБАНЕНЫ</div>
            <div style="font-size: 1rem; color: var(--text-muted); margin-bottom: 16px; line-height: 1.6;">
                <div style="font-weight:600; color:#fff;">
                    ${hasTimer ? '⏳ ОСТАЛОСЬ: <span id="ban-timer" style="color:var(--accent-color);"></span>' : '⛔ НАВСЕГДА'}
                </div>
                <div style="margin-top:8px; padding:10px 16px; background:rgba(255,59,92,0.05); border-radius:8px; border:1px solid rgba(255,59,92,0.1);">
                    <span style="color:var(--text-muted);">Причина блокировки:</span>
                    <span style="color:#fff; font-weight:600;">${banReason || 'Нарушение правил'}</span>
                </div>
            </div>
            <button onclick="logout()" style="
                padding: 12px 30px;
                border-radius: 10px;
                border: none;
                background: linear-gradient(135deg, #ff4d6d, #ff3b5c);
                color: #fff;
                font-weight: 700;
                font-size: 1rem;
                cursor: pointer;
                transition: all 0.3s;
                font-family: 'Inter', sans-serif;
            ">🚪 Выйти из аккаунта</button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    if (!document.getElementById('ban-styles')) {
        const styles = document.createElement('style');
        styles.id = 'ban-styles';
        styles.textContent = `
            @keyframes fadeInOverlay {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes modalSlideUp {
                from { opacity: 0; transform: translateY(30px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
        `;
        document.head.appendChild(styles);
    }
    
    if (hasTimer) {
        updateTimer();
        timerInterval = setInterval(updateTimer, 1000);
        // сохраняем интервал для очистки при закрытии
        window._banTimerInterval = timerInterval;
    }
}

// ============================================================
//  ЗАГРУЗКА ИГРЫ (ПРИОРИТЕТ: СЕРВЕР > LOCALSTORAGE)
// ============================================================

async function loadGame(forceServer = false) {
    // Сначала загружаем товары
    const loadedShop = await loadShopItemsFromServer();
    if (!loadedShop || state.shopItems.length === 0) {
        generateLocalShopItems();
    }
    
    const user = JSON.parse(localStorage.getItem('neo_user') || 'null');
    if (user && user.username) {
        try {
            const resp = await fetch('/api/check-ban', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: user.username })
            });
            const data = await resp.json();
            if (data.success && data.banned) {
                showBanModal(data.banReason, data.banExpires);
                return; // блокируем загрузку игры
            }
        } catch(e) {
            console.warn('Ошибка проверки бана:', e);
        }
    }
    
    let serverLoaded = false;
    if (user && user.username) {
        const saveData = localStorage.getItem('neo_rpg_save');
        if (forceServer || !saveData) {
            const loaded = await loadGameFromServer(user.username);
            if (loaded) {
                serverLoaded = true;
                localStorage.setItem('neo_rpg_save', JSON.stringify(state));
            }
        }
    }
    if (!serverLoaded) {
        const save = localStorage.getItem('neo_rpg_save');
        if (save) {
            try {
                const parsed = JSON.parse(save);
                const currentShopItems = state.shopItems;
                const savedCurrentLevel = state.currentLevel;
                const savedUnlockedLevel = state.unlockedLevel;
                Object.assign(state, parsed);
                state.shopItems = currentShopItems;
                state.currentLevel = savedCurrentLevel;
                state.unlockedLevel = savedUnlockedLevel;
                if (!state.talents) state.talents = {};
                if (!state.prestigeUpgrades) state.prestigeUpgrades = {};
            } catch (e) {
                console.warn('Ошибка парсинга локального сохранения', e);
            }
        }
    }
    if (!state.shopItems || state.shopItems.length === 0) {
        generateLocalShopItems();
    }
    
    // ===== ЗАГРУЗКА СТАТУСОВ ИЗ SAVEDATA =====
    try {
        const saveData = JSON.parse(localStorage.getItem('neo_rpg_save') || '{}');
        if (saveData.vipExpiry) {
            localStorage.setItem('neo_vip_expiry', saveData.vipExpiry);
        }
        if (saveData.premiumExpiry) {
            localStorage.setItem('neo_premium_expiry', saveData.premiumExpiry);
        }
    } catch(e) {
        console.warn('Ошибка загрузки статусов:', e);
    }
    
    if (typeof updateTopBar === 'function') updateTopBar();
    if (typeof updateStats === 'function') updateStats();
}

// ============================================================
//  ОБНОВЛЕНИЕ ИНТЕРФЕЙСА
// ============================================================

function updateTopBar() {
    const heroLvlEl = document.getElementById('hero-level');
    const goldDispEl = document.getElementById('gold-display');
    const soulsDispEl = document.getElementById('souls-display');
    const xpBarEl = document.getElementById('hero-xp-bar');
    const xpTxtEl = document.getElementById('hero-xp-text');
    if (heroLvlEl) heroLvlEl.innerText = state.level;
    if (goldDispEl) goldDispEl.innerText = Math.floor(state.gold);
    if (soulsDispEl) soulsDispEl.innerText = state.souls;
    if (xpBarEl && xpTxtEl) {
        const xpPct = (state.xp / state.xpNeeded) * 100;
        xpBarEl.style.width = `${Math.min(xpPct, 100)}%`;
        xpTxtEl.innerText = `${Math.floor(state.xp)} / ${Math.floor(state.xpNeeded)} XP`;
    }
}

async function navigateTo(page) {
    await saveGame();
    window.location.href = page;
}

// ============================================================
//  РАСЧЁТ ХАРАКТЕРИСТИК (С УЧЁТОМ ПИТОМЦЕВ И ПРЕСТИЖА)
// ============================================================

function updateStats() {
    const t = state.talents || {};
    const p = state.prestigeUpgrades || {};
    let tAtk = (t['w_atk1'] || 0) * 3 + (t['w_heavy'] || 0) * 6;
    let tHp = (t['g_hp1'] || 0) * 25 + (t['g_fortress'] || 0) * 50;
    let itemHp = 0, itemAtk = 0;
    for (let slot in state.equipment) {
        const item = state.equipment[slot];
        if (item) {
            let shardMult = 1 + (item.sharpen || 0) * 0.25;
            let finalStat = Math.round(item.stat * shardMult);
            if (item.statType === 'hp' || item.type === 'hp') itemHp += finalStat;
            if (item.statType === 'atk' || item.type === 'atk') itemAtk += finalStat;
        }
    }
    let petAtk = 0, petHp = 0, petAtkPct = 0, petHpPct = 0;
    if (state.activePets && state.activePets.length > 0) {
        state.activePets.forEach(pet => {
            const stat = pet.stat || {};
            if (stat.atk) petAtk += stat.atk;
            if (stat.hp) petHp += stat.hp;
            if (stat.atk_pct) petAtkPct += stat.atk_pct;
            if (stat.hp_pct) petHpPct += stat.hp_pct;
        });
    }
    let calcMaxHp = state.hero.baseHp + tHp + itemHp + petHp;
    let calcAtk = state.hero.baseAtk + tAtk + itemAtk + petAtk;
    if ((t['w_mastery'] || 0) > 0) calcAtk = Math.round(calcAtk * 1.15);
    if ((t['w_god_atk'] || 0) > 0) calcAtk = Math.round(calcAtk * 1.40);
    if ((t['w_zealot'] || 0) > 0) {
        calcAtk = Math.round(calcAtk * (1 + (t['w_zealot'] || 0) * 0.15));
        calcMaxHp = Math.round(calcMaxHp * (1 - (t['w_zealot'] || 0) * 0.05));
    }
    if ((t['g_immortal'] || 0) > 0) calcMaxHp = Math.round(calcMaxHp * 1.15);
    if ((t['g_god_hp'] || 0) > 0) calcMaxHp = Math.round(calcMaxHp * 1.50);
    if ((t['g_willpower'] || 0) > 0) {
        let wpBonus = (calcMaxHp / 100) * ((t['g_willpower'] || 0) * 0.01);
        calcMaxHp = Math.round(calcMaxHp * (1 + wpBonus));
    }
    if ((t['m_hoarder'] || 0) > 0) {
        let hoarderBonus = Math.floor(state.inventory.length / 10) * ((t['m_hoarder'] || 0) * 0.01);
        calcAtk = Math.round(calcAtk * (1 + hoarderBonus));
    }
    if (petAtkPct > 0) calcAtk = Math.round(calcAtk * (1 + petAtkPct / 100));
    if (petHpPct > 0) calcMaxHp = Math.round(calcMaxHp * (1 + petHpPct / 100));
    calcAtk = Math.round(calcAtk * (1 + (p.soul_atk?.lvl || 0) * 0.1));
    calcMaxHp = Math.round(calcMaxHp * (1 + (p.soul_hp?.lvl || 0) * 0.1));
    let critChBonus = ((p.soul_crit_ch?.lvl || 0) * 3) + ((t['w_crit_ch'] || 0) * 4);
    let critDmgBonus = 200 + ((p.soul_crit_dmg?.lvl || 0) * 15) + ((t['w_crit_dmg'] || 0) * 25);
    let blockBonus = (p.soul_block?.lvl || 0) * 3 + ((t['g_block'] || 0) * 2);
    let vampBonus = (p.soul_vamp?.lvl || 0) * 3;
    let bossDmgBonus = (p.soul_boss_power?.lvl || 0) * 10;
    let startHpBonus = (p.soul_start_hp?.lvl || 0) * 50;
    let reflectBonus = (p.soul_reflect?.lvl || 0) * 3;
    state.hero.maxHp = calcMaxHp;
    state.hero.atk = calcAtk;
    state.hero.critChance = critChBonus;
    state.hero.critDamage = critDmgBonus;
    state.hero.block = blockBonus;
    state.hero.vampirism = vampBonus;
    state.hero.bossDamage = bossDmgBonus;
    state.hero.startHp = startHpBonus;
    state.hero.reflect = reflectBonus;
    if (!state.isFighting) {
        state.hero.currentHp = state.hero.maxHp;
    }
    const statHpEl = document.getElementById('stat-max-hp');
    const statAtkEl = document.getElementById('stat-atk');
    const statCritChEl = document.getElementById('stat-crit-chance');
    const statCritDmgEl = document.getElementById('stat-crit-dmg');
    if (statHpEl) statHpEl.innerText = state.hero.maxHp;
    if (statAtkEl) statAtkEl.innerText = state.hero.atk;
    if (statCritChEl) statCritChEl.innerText = `${Math.min(critChBonus, 95)}%`;
    if (statCritDmgEl) statCritDmgEl.innerText = `${critDmgBonus}%`;
    saveGame(); // не ждём, часто вызывается
}

function getPetBonuses() {
    let atk = 0, hp = 0, gold = 0;
    state.pets.forEach(petId => {
        const pet = PETS.find(p => p.id === petId);
        if (!pet) return;
        if (petId === 'pet_wolf') atk += 15;
        if (petId === 'pet_cat') gold += 20;
        if (petId === 'pet_dragon') { atk += Math.round(state.hero.atk * 0.1); hp += 100; }
    });
    if (state.activePets) {
        state.activePets.forEach(pet => {
            const stat = pet.stat || {};
            if (stat.atk) atk += stat.atk;
            if (stat.hp) hp += stat.hp;
            if (stat.gold) gold += stat.gold;
        });
    }
    return { atk, hp, gold };
}

// ============================================================
//  ПОКУПКА НА СЕРВЕРЕ (С ЗАЩИТОЙ УРОВНЯ ДАНЖА)
// ============================================================

async function buyItemOnServer(itemId) {
    const user = JSON.parse(localStorage.getItem('neo_user') || 'null');
    if (!user || !user.username) {
        showNotification('❌ Ошибка', 'Вы не авторизованы', 'error');
        return false;
    }
    try {
        const response = await fetch('/api/buy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user.username, itemId })
        });
        const data = await response.json();
        if (data.success) {
            const parsed = JSON.parse(data.saveData);
            const currentShopItems = state.shopItems;
            const savedCurrentLevel = state.currentLevel;
            const savedUnlockedLevel = state.unlockedLevel;
            Object.assign(state, parsed);
            state.shopItems = currentShopItems;
            state.currentLevel = savedCurrentLevel;
            state.unlockedLevel = savedUnlockedLevel;
            localStorage.setItem('neo_rpg_save', JSON.stringify(state));
            await saveGame();
            if (typeof updateTopBar === 'function') updateTopBar();
            if (typeof updateStats === 'function') updateStats();
            if (typeof renderShop === 'function') renderShop();
            if (typeof renderInventory === 'function') renderInventory();
            showNotification('✅ Покупка совершена', `Вы приобрели предмет`, 'success');
            return true;
        } else {
            if (data.banned) {
                showBanModal(data.banReason, data.banExpires);
            } else {
                showNotification('❌ Ошибка', data.message || 'Не удалось совершить покупку', 'error');
            }
            return false;
        }
    } catch (e) {
        console.error('Ошибка покупки:', e);
        showNotification('❌ Ошибка', 'Серверная ошибка', 'error');
        return false;
    }
}

// ============================================================
//  ВЫХОД ИЗ АККАУНТА (переопределяем для закрытия модалки бана)
// ============================================================

function logout() {
    // Очищаем таймер бана
    if (window._banTimerInterval) {
        clearInterval(window._banTimerInterval);
        window._banTimerInterval = null;
    }
    // Удаляем модалку бана
    const banModal = document.getElementById('ban-modal');
    if (banModal) banModal.remove();
    // Удаляем данные пользователя
    localStorage.removeItem('neo_user');
    // Если мы на странице игры, переходим на лендинг
    if (window.location.pathname.includes('game.html') || 
        window.location.pathname.includes('inventory.html') ||
        window.location.pathname.includes('talents.html') ||
        window.location.pathname.includes('shop.html') ||
        window.location.pathname.includes('prestige.html')) {
        window.location.href = 'index.html';
    } else {
        // Если на лендинге, просто обновляем UI
        if (typeof updateUI === 'function') updateUI(null);
        if (typeof showNotification === 'function') showNotification('👋 До встречи!', 'Вы вышли из аккаунта', 'info');
    }
}

// ===== ОБНОВЛЕНИЕ ДАННЫХ ПОЛЬЗОВАТЕЛЯ С СЕРВЕРА =====
async function refreshUserData(username) {
    try {
        const resp = await fetch('/api/load', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username })
        });
        const data = await resp.json();
        if (data.success && data.saveData) {
            const parsed = JSON.parse(data.saveData);
            if (parsed && typeof state !== 'undefined') {
                const currentShopItems = state.shopItems;
                Object.assign(state, parsed);
                state.shopItems = currentShopItems;
                localStorage.setItem('neo_rpg_save', JSON.stringify(state));
                return true;
            }
        }
        return false;
    } catch(e) {
        console.error('Ошибка обновления данных:', e);
        return false;
    }
}

// Экспортируем функцию
window.refreshUserData = refreshUserData;


// ============================================================
//  ЭКСПОРТ
// ============================================================

window.state = state;
window.showNotification = showNotification;
window.saveGame = saveGame;
window.loadGame = loadGame;
window.updateTopBar = updateTopBar;
window.updateStats = updateStats;
window.navigateTo = navigateTo;
window.getPetBonuses = getPetBonuses;
window.loadShopItemsFromServer = loadShopItemsFromServer;
window.generateLocalShopItems = generateLocalShopItems;
window.buyItemOnServer = buyItemOnServer;
window.logout = logout;

console.log('✅ NEO-RPG Core загружен (v3.8) — система бана с таймером');