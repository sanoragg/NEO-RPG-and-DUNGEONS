const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const USERS_FILE = path.join(__dirname, 'users.json');
const SHOP_FILE = path.join(__dirname, 'shop_items.json');
const GUILDS_FILE = path.join(__dirname, 'guilds.json'); // ← ДОБАВЛЕНО

// ============================================================
//  ЗАГРУЗКА / СОХРАНЕНИЕ ДАННЫХ
// ============================================================

function loadUsers() {
    try {
        if (fs.existsSync(USERS_FILE)) {
            const data = fs.readFileSync(USERS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) { console.error('Ошибка загрузки users.json:', e); }
    return {};
}

function saveUsers(users) {
    try {
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    } catch (e) { console.error('Ошибка сохранения users.json:', e); }
}

function loadShopItems() {
    try {
        if (fs.existsSync(SHOP_FILE)) {
            const data = fs.readFileSync(SHOP_FILE, 'utf8');
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed)) return parsed;
            else {
                console.warn('⚠️ shop_items.json не является массивом, создаю новый');
                const defaultItems = getDefaultShopItems();
                saveShopItems(defaultItems);
                return defaultItems;
            }
        } else {
            console.log('📦 shop_items.json не найден, создаю дефолтные');
            const defaultItems = getDefaultShopItems();
            saveShopItems(defaultItems);
            return defaultItems;
        }
    } catch (e) {
        console.error('❌ Ошибка загрузки shop_items.json:', e);
        const defaultItems = getDefaultShopItems();
        saveShopItems(defaultItems);
        return defaultItems;
    }
}

function saveShopItems(items) {
    try {
        fs.writeFileSync(SHOP_FILE, JSON.stringify(items, null, 2));
    } catch (e) { console.error('Ошибка сохранения shop_items.json:', e); }
}

// ============================================================
//  ФУНКЦИИ ДЛЯ ГИЛЬДИЙ (ДОБАВЛЕНЫ)
// ============================================================

function loadGuilds() {
    try {
        if (fs.existsSync(GUILDS_FILE)) {
            const data = fs.readFileSync(GUILDS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) { console.error('Ошибка загрузки guilds.json:', e); }
    return {};
}

function saveGuilds(guilds) {
    try {
        fs.writeFileSync(GUILDS_FILE, JSON.stringify(guilds, null, 2));
    } catch (e) { console.error('Ошибка сохранения guilds.json:', e); }
}

// ============================================================
//  ИНИЦИАЛИЗАЦИЯ НАЧАЛЬНЫХ ДАННЫХ
// ============================================================

function getDefaultShopItems() {
    const items = [];
    const types = ['weapon', 'body', 'legs', 'boots', 'helm', 'ring', 'artifact'];
    types.forEach(type => {
        for (let i = 1; i <= 10; i++) {
            let quality = i > 8 ? 'legendary' : i > 5 ? 'epic' : i > 3 ? 'rare' : 'common';
            let color = i > 8 ? '#ffd700' : i > 5 ? '#a370f7' : i > 3 ? '#4db8ff' : '#aaa';
            let isAtkType = (type === 'weapon' || (type === 'ring' && i % 2 === 0));
            let statValue = Math.round((isAtkType ? 4 : 15) * (i * 1.5));
            const nameMap = { weapon: 'Оружие', body: 'Нагрудник', legs: 'Поножи', boots: 'Ботинки', helm: 'Шлем', ring: 'Кольцо', artifact: 'Артефакт' };
            items.push({
                id: `${type}_${i}`,
                name: `${nameMap[type]} +${i}`,
                category: type,
                price: Math.round(15 * Math.pow(i, 1.9)),
                quality: quality,
                color: color,
                stat: statValue,
                statType: isAtkType ? 'atk' : 'hp',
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
    items.push(...eggData);
    return items;
}

// ============================================================
//  АДМИН-ТОКЕН
// ============================================================
const ADMIN_TOKEN = 'admin-secret-token-2024';
let adminSessions = {};

// ============================================================
//  ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ: ОБНОВЛЕНИЕ saveData
// ============================================================
function updateUserSaveData(user) {
    const saveData = {
        gold: user.gold || 50,
        souls: user.souls || 0,
        level: user.level || 1,
        xp: user.xp || 0,
        xpNeeded: user.xpNeeded || 100,
        talentPoints: user.talentPoints || 0,
        currentLevel: user.currentLevel || 1,
        unlockedLevel: user.unlockedLevel || 1,
        isFighting: false,
        hero: user.hero || { baseHp: 100, baseAtk: 10, currentHp: 100, maxHp: 100, atk: 10 },
        equipment: user.equipment || { weapon: null, body: null, legs: null, boots: null, helm: null, ring: null, artifact: null },
        inventory: user.inventory || [],
        purchasedIds: user.purchasedIds || [],
        beatenBosses: user.beatenBosses || [],
        pets: user.pets || [],
        activePets: user.activePets || [],
        petBonuses: user.petBonuses || { atk: 0, hp: 0, gold: 0, xp: 0, block: 0, crit: 0, vamp: 0, reflect: 0, regen: 0, atk_pct: 0, hp_pct: 0 },
        prestigeUpgrades: user.prestigeUpgrades || {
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
        talents: user.talents || {
            w_atk1: 0, w_crit_ch: 0, w_crit_dmg: 0, w_vamp: 0, w_pierce: 0,
            w_heavy: 0, w_combo: 0, w_counter: 0, w_berserk: 0, w_execute: 0,
            w_bleed: 0, w_fury: 0, w_zealot: 0, w_mastery: 0, w_god_atk: 0,
            g_hp1: 0, g_block: 0, g_regen: 0, g_thorns: 0, g_fortress: 0,
            g_armored: 0, g_deflect: 0, g_resilience: 0, g_unyielding: 0, g_recovery: 0,
            g_barrier: 0, g_willpower: 0, g_laststand: 0, g_immortal: 0, g_god_hp: 0,
            m_gold1: 0, m_xp1: 0, m_scavenger: 0, m_discount: 0, m_interest: 0,
            m_gambler: 0, m_investor: 0, m_lucky: 0, m_negotiator: 0, m_alchemy: 0,
            m_hoarder: 0, m_bounty: 0, m_insurance: 0, m_monopoly: 0, m_god_gold: 0
        },
        // ===== ДОБАВЛЯЕМ СТАТУСЫ =====
        vipExpiry: user.vipExpiry || null,
        premiumExpiry: user.premiumExpiry || null
    };
    user.saveData = JSON.stringify(saveData);
    return user;
}

// ============================================================
//  API ЭНДПОИНТЫ (БЕЗ ГИЛЬДИЙ — ОНИ НИЖЕ)
// ============================================================

app.post('/api/admin/login', (req, res) => {
    const { login, password } = req.body;
    if (login === 'admin' && password === 'admin') {
        const token = Date.now() + '_' + Math.random().toString(36).substr(2, 8);
        adminSessions[token] = true;
        res.json({ success: true, token });
    } else {
        res.json({ success: false, message: 'Неверный логин или пароль' });
    }
});

app.get('/api/shop/items', (req, res) => {
    let items = loadShopItems();
    res.json({ success: true, items });
});

app.post('/api/shop/items', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const newItem = req.body;
    if (!newItem.id) return res.json({ success: false, message: 'Отсутствует id' });
    let items = loadShopItems();
    if (!Array.isArray(items)) items = getDefaultShopItems();
    if (items.find(i => i.id === newItem.id)) return res.json({ success: false, message: 'Товар с таким id уже существует' });
    items.push(newItem);
    saveShopItems(items);
    res.json({ success: true, item: newItem });
});

app.put('/api/shop/items/:id', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const id = req.params.id;
    const updated = req.body;
    let items = loadShopItems();
    if (!Array.isArray(items)) items = getDefaultShopItems();
    const index = items.findIndex(i => i.id === id);
    if (index === -1) return res.json({ success: false, message: 'Товар не найден' });
    items[index] = { ...items[index], ...updated };
    saveShopItems(items);
    res.json({ success: true, item: items[index] });
});

app.delete('/api/shop/items/:id', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const id = req.params.id;
    let items = loadShopItems();
    if (!Array.isArray(items)) items = getDefaultShopItems();
    const index = items.findIndex(i => i.id === id);
    if (index === -1) return res.json({ success: false, message: 'Товар не найден' });
    items.splice(index, 1);
    saveShopItems(items);
    res.json({ success: true });
});

app.get('/api/users', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const users = loadUsers();
    const safeUsers = Object.keys(users).map(username => {
        const u = users[username];
        return {
            username,
            level: u.level || 1,
            gold: u.gold || 50,
            souls: u.souls || 0,
            createdAt: u.createdAt || null,
            lastSeen: u.lastSeen || null,
            online: u.online || false,
            banned: u.banned || false,
            banReason: u.banReason || null,
            banExpires: u.banExpires || null
        };
    });
    res.json({ success: true, users: safeUsers });
});

app.get('/api/users/:username', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const username = req.params.username;
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    const u = users[username];
    res.json({
        success: true,
        user: {
            username,
            password: u.password,
            level: u.level || 1,
            gold: u.gold || 50,
            souls: u.souls || 0,
            xp: u.xp || 0,
            talentPoints: u.talentPoints || 0,
            createdAt: u.createdAt || null,
            lastSeen: u.lastSeen || null,
            online: u.online || false,
            banned: u.banned || false,
            banReason: u.banReason || null,
            banExpires: u.banExpires || null,
            saveData: u.saveData || null,
			vipExpiry: u.vipExpiry || null,
            premiumExpiry: u.premiumExpiry || null
        }
    });
});

// ===== БАН ПОЛЬЗОВАТЕЛЯ =====
app.post('/api/users/:username/ban', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const username = req.params.username;
    const { ban, reason, duration } = req.body;
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    users[username].banned = ban;
    users[username].banReason = reason || 'Нарушение правил';
    users[username].banExpires = duration ? Date.now() + duration : null;
    saveUsers(users);
    res.json({ success: true, banned: ban, banReason: users[username].banReason, banExpires: users[username].banExpires });
});

// ===== ПРОВЕРКА БАНА =====
app.post('/api/check-ban', (req, res) => {
    const { username } = req.body;
    if (!username) return res.json({ success: false, message: 'Не авторизован' });
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    const user = users[username];
    let isBanned = user.banned || false;
    let banExpires = user.banExpires || null;
    let banReason = user.banReason || null;
    if (isBanned && banExpires && Date.now() > banExpires) {
        user.banned = false;
        user.banReason = null;
        user.banExpires = null;
        saveUsers(users);
        isBanned = false;
        banExpires = null;
        banReason = null;
    }
    res.json({ success: true, banned: isBanned, banReason, banExpires });
});

// ===== ВЫДАЧА ПРЕДМЕТОВ/РЕСУРСОВ =====
app.post('/api/users/:username/give', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    const username = req.params.username;
    const { type, value, itemId } = req.body;
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    let user = users[username];
    switch (type) {
        case 'gold': user.gold = (user.gold || 0) + value; break;
        case 'level': user.level = (user.level || 1) + value; break;
        case 'xp': user.xp = (user.xp || 0) + value; break;
        case 'talentPoints': user.talentPoints = (user.talentPoints || 0) + value; break;
        case 'item': {
            let shopItems = loadShopItems();
            if (!Array.isArray(shopItems)) shopItems = getDefaultShopItems();
            const item = shopItems.find(i => i.id === itemId);
            if (!item) return res.json({ success: false, message: 'Предмет не найден в магазине' });
            let inventory = user.inventory || [];
            const newItem = { ...item, invId: 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4), sharpen: 0, isPet: false };
            if (item.isEgg) newItem.pets = item.pets;
            inventory.push(newItem);
            user.inventory = inventory;
            break;
        }
        default: return res.json({ success: false, message: 'Неизвестный тип' });
    }
    user = updateUserSaveData(user);
    users[username] = user;
    saveUsers(users);
    res.json({ success: true, user: { username, ...user } });
});

app.post('/api/save', (req, res) => {
    const { username, saveData } = req.body;
    if (!username) return res.json({ success: false, message: 'Не авторизован' });
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    if (users[username].banned) {
        return res.json({ success: false, message: 'Вы забанены', banned: true });
    }
    users[username].saveData = saveData;
    try {
        const parsed = JSON.parse(saveData);
        users[username].gold = parsed.gold || 50;
        users[username].level = parsed.level || 1;
        users[username].souls = parsed.souls || 0;
        users[username].xp = parsed.xp || 0;
        users[username].talentPoints = parsed.talentPoints || 0;
        users[username].currentLevel = parsed.currentLevel || 1;
        users[username].unlockedLevel = parsed.unlockedLevel || 1;
        users[username].inventory = parsed.inventory || [];
        users[username].equipment = parsed.equipment || { weapon: null, body: null, legs: null, boots: null, helm: null, ring: null, artifact: null };
        users[username].activePets = parsed.activePets || [];
        users[username].talents = parsed.talents || {};
        users[username].prestigeUpgrades = parsed.prestigeUpgrades || {};
    } catch (e) {}
    users[username].lastSeen = new Date().toISOString();
    users[username].online = true;
    saveUsers(users);
    res.json({ success: true });
});

app.post('/api/load', (req, res) => {
    const { username } = req.body;
    if (!username) return res.json({ success: false, message: 'Не авторизован' });
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    const user = users[username];
    let isBanned = user.banned || false;
    let banExpires = user.banExpires || null;
    let banReason = user.banReason || null;
    if (isBanned && banExpires && Date.now() > banExpires) {
        user.banned = false;
        user.banReason = null;
        user.banExpires = null;
        saveUsers(users);
        isBanned = false;
        banExpires = null;
        banReason = null;
    }
    if (isBanned) {
        return res.json({
            success: false,
            banned: true,
            banReason,
            banExpires,
            message: 'Вы забанены'
        });
    }
    user.lastSeen = new Date().toISOString();
    user.online = true;
    saveUsers(users);
    res.json({
        success: true,
        saveData: user.saveData || null,
        level: user.level || 1,
        gold: user.gold || 50,
        souls: user.souls || 0,
        currentLevel: user.currentLevel || 1,
        unlockedLevel: user.unlockedLevel || 1
    });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const users = loadUsers();
    if (!users[username] || users[username].password !== password) {
        return res.json({ success: false, message: 'Неверное имя или пароль' });
    }
    const user = users[username];
    let isBanned = user.banned || false;
    let banExpires = user.banExpires || null;
    let banReason = user.banReason || null;
    if (isBanned && banExpires && Date.now() > banExpires) {
        user.banned = false;
        user.banReason = null;
        user.banExpires = null;
        saveUsers(users);
        isBanned = false;
        banExpires = null;
        banReason = null;
    }
    if (isBanned) {
        return res.json({
            success: false,
            banned: true,
            banReason,
            banExpires,
            message: 'Ваш аккаунт забанен'
        });
    }
    user.online = true;
    user.lastSeen = new Date().toISOString();
    saveUsers(users);
    res.json({
        success: true,
        user: {
            username,
            level: user.level || 1,
            gold: user.gold || 50,
            souls: user.souls || 0,
            saveData: user.saveData || null
        }
    });
});

app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password || username.length < 3 || password.length < 4) {
        return res.json({ success: false, message: 'Некорректные данные' });
    }
    const users = loadUsers();
    if (users[username]) {
        return res.json({ success: false, message: 'Пользователь уже существует' });
    }
    const newUser = {
        username,
        password,
        level: 1,
        gold: 50,
        souls: 0,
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
        createdAt: new Date().toISOString(),
        lastSeen: new Date().toISOString(),
        online: false,
        banned: false,
        banReason: null,
        banExpires: null,
        saveData: null
    };
    const savedUser = updateUserSaveData(newUser);
    users[username] = savedUser;
    saveUsers(users);
    res.json({
        success: true,
        user: {
            username,
            level: 1,
            gold: 50,
            souls: 0
        }
    });
});

// ============================================================
//  ПОКУПКА ПРЕДМЕТА
// ============================================================
app.post('/api/buy', (req, res) => {
    const { username, itemId } = req.body;
    if (!username) return res.json({ success: false, message: 'Не авторизован' });
    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    const user = users[username];
    if (user.banned) {
        return res.json({ success: false, message: 'Вы забанены', banned: true });
    }
    let shopItems = loadShopItems();
    if (!Array.isArray(shopItems)) {
        shopItems = getDefaultShopItems();
        saveShopItems(shopItems);
    }
    const item = shopItems.find(i => i.id === itemId);
    if (!item) return res.json({ success: false, message: 'Товар не найден' });
    if (user.gold < item.price) return res.json({ success: false, message: 'Недостаточно золота' });
    user.gold -= item.price;
    if (!user.inventory) user.inventory = [];
    const newItem = {
        ...item,
        invId: 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        sharpen: 0,
        isPet: false
    };
    if (item.isEgg) {
        newItem.pets = item.pets;
    }
    user.inventory.push(newItem);
    const updatedUser = updateUserSaveData(user);
    users[username] = updatedUser;
    saveUsers(users);
    res.json({
        success: true,
        user: {
            username,
            gold: updatedUser.gold,
            inventory: updatedUser.inventory,
            level: updatedUser.level,
            souls: updatedUser.souls,
        },
        saveData: updatedUser.saveData
    });
});

// ============================================================
//  СИСТЕМА ГИЛЬДИЙ — ВСЕ ЭНДПОИНТЫ
// ============================================================

// --- Получение списка всех гильдий ---
app.get('/api/guilds', (req, res) => {
    const guilds = loadGuilds();
    // Возвращаем также список доступных эмодзи (опционально)
    res.json({
        success: true,
        guilds,
        emojis: ['⚔️', '🛡️', '🐉', '👑', '⭐', '🔥', '💀', '🌈', '🦅', '🐺', '🦁', '🐲', '🌀', '⚡', '🌙', '☀️', '🍀', '🎯', '🏆', '💎']
    });
});

// --- Получение информации о гильдии пользователя ---
app.post('/api/guilds/my', (req, res) => {
    const { username } = req.body;
    if (!username) return res.json({ success: false, message: 'Не авторизован' });
    const guilds = loadGuilds();
    let myGuild = null;
    let myGuildId = null;
    for (const gid in guilds) {
        if (guilds[gid].members && guilds[gid].members.includes(username)) {
            myGuild = guilds[gid];
            myGuildId = gid;
            break;
        }
    }
    res.json({ success: true, guild: myGuild, guildId: myGuildId });
});

// --- Создание гильдии ---
app.post('/api/guilds/create', (req, res) => {
    const { username, name, emoji } = req.body;
    if (!username || !name) return res.json({ success: false, message: 'Заполните все поля' });
    if (name.length < 3 || name.length > 20) return res.json({ success: false, message: 'Название должно быть от 3 до 20 символов' });

    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });
    const user = users[username];

    // Проверяем, не в гильдии ли уже
    const guilds = loadGuilds();
    for (let gid in guilds) {
        if (guilds[gid].members && guilds[gid].members.includes(username)) {
            return res.json({ success: false, message: 'Вы уже состоите в гильдии' });
        }
    }

    if ((user.gold || 0) < 50000) {
        return res.json({ success: false, message: 'Недостаточно золота. Нужно 50000🪙' });
    }

    const guildId = 'guild_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    guilds[guildId] = {
        id: guildId,
        name: name.trim(),
        emoji: emoji || '⚔️',
        owner: username,
        members: [username],
        createdAt: new Date().toISOString(),
        level: 1,
        xp: 0,
        gold: 0,
        tags: {},
        chat: []
    };

    user.gold = (user.gold || 0) - 50000;
    saveUsers(users);
    saveGuilds(guilds);

    res.json({ success: true, guild: guilds[guildId], message: 'Гильдия создана!' });
});

// --- Вступление в гильдию ---
app.post('/api/guilds/join', (req, res) => {
    const { username, guildId } = req.body;
    if (!username || !guildId) return res.json({ success: false, message: 'Неверные данные' });

    const users = loadUsers();
    if (!users[username]) return res.json({ success: false, message: 'Пользователь не найден' });

    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });

    // Проверяем, не в гильдии ли уже
    for (let gid in guilds) {
        if (guilds[gid].members && guilds[gid].members.includes(username)) {
            return res.json({ success: false, message: 'Вы уже состоите в гильдии' });
        }
    }

    guilds[guildId].members.push(username);
    saveGuilds(guilds);

    res.json({ success: true, guild: guilds[guildId], message: 'Вы вступили в гильдию!' });
});

// --- Покинуть гильдию ---
app.post('/api/guilds/leave', (req, res) => {
    const { username, guildId } = req.body;
    if (!username || !guildId) return res.json({ success: false, message: 'Неверные данные' });

    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });

    const guild = guilds[guildId];
    const index = guild.members.indexOf(username);
    if (index === -1) return res.json({ success: false, message: 'Вы не состоите в этой гильдии' });

    if (guild.owner === username) {
        if (guild.members.length <= 1) {
            delete guilds[guildId];
            saveGuilds(guilds);
            return res.json({ success: true, message: 'Гильдия удалена', deleted: true });
        } else {
            const newOwner = guild.members.find(m => m !== username);
            guild.owner = newOwner;
        }
    }

    guild.members.splice(index, 1);
    saveGuilds(guilds);

    res.json({ success: true, message: 'Вы покинули гильдию' });
});

// --- Передать владение ---
app.post('/api/guilds/transfer', (req, res) => {
    const { username, guildId, newOwner } = req.body;
    if (!username || !guildId || !newOwner) return res.json({ success: false, message: 'Неверные данные' });

    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });
    const guild = guilds[guildId];

    if (guild.owner !== username) return res.json({ success: false, message: 'Вы не владелец гильдии' });
    if (!guild.members.includes(newOwner)) return res.json({ success: false, message: 'Игрок не состоит в гильдии' });

    guild.owner = newOwner;
    saveGuilds(guilds);
    res.json({ success: true, message: `Владелец изменён на ${newOwner}` });
});

// --- Исключить участника ---
app.post('/api/guilds/kick', (req, res) => {
    const { username, guildId, target } = req.body;
    if (!username || !guildId || !target) return res.json({ success: false, message: 'Неверные данные' });

    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });
    const guild = guilds[guildId];

    if (guild.owner !== username) return res.json({ success: false, message: 'Вы не владелец гильдии' });
    if (target === username) return res.json({ success: false, message: 'Вы не можете исключить себя' });
    const index = guild.members.indexOf(target);
    if (index === -1) return res.json({ success: false, message: 'Участник не найден' });

    guild.members.splice(index, 1);
    saveGuilds(guilds);
    res.json({ success: true, message: `Игрок ${target} исключён из гильдии` });
});

// --- Установить тег ---
app.post('/api/guilds/set-tag', (req, res) => {
    const { username, guildId, target, tag } = req.body;
    if (!username || !guildId || !target) return res.json({ success: false, message: 'Неверные данные' });

    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });
    const guild = guilds[guildId];

    if (guild.owner !== username) return res.json({ success: false, message: 'Вы не владелец гильдии' });
    if (!guild.members.includes(target)) return res.json({ success: false, message: 'Участник не найден' });

    if (!guild.tags) guild.tags = {};
    if (tag && tag.trim() !== '') {
        guild.tags[target] = tag.trim().slice(0, 15);
    } else {
        delete guild.tags[target];
    }
    saveGuilds(guilds);
    res.json({ success: true, message: `Тег ${tag || 'удалён'} для ${target}` });
});

// --- Отправить сообщение в чат ---
app.post('/api/guilds/chat', (req, res) => {
    const { username, guildId, message } = req.body;
    if (!username || !guildId || !message || message.trim() === '') return res.json({ success: false, message: 'Неверные данные' });

    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });
    const guild = guilds[guildId];
    if (!guild.members.includes(username)) return res.json({ success: false, message: 'Вы не состоите в этой гильдии' });

    if (!guild.chat) guild.chat = [];
    guild.chat.push({
        username,
        message: message.trim().slice(0, 200),
        timestamp: Date.now()
    });
    if (guild.chat.length > 100) {
        guild.chat = guild.chat.slice(-100);
    }
    saveGuilds(guilds);
    res.json({ success: true, chat: guild.chat });
});

// --- Получить чат гильдии ---
app.get('/api/guilds/chat/:guildId', (req, res) => {
    const guildId = req.params.guildId;
    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });
    const guild = guilds[guildId];
    res.json({ success: true, chat: guild.chat || [] });
});

// --- Получить детальную информацию о гильдии ---
app.get('/api/guilds/:guildId', (req, res) => {
    const guildId = req.params.guildId;
    const guilds = loadGuilds();
    if (!guilds[guildId]) return res.json({ success: false, message: 'Гильдия не найдена' });
    const guild = guilds[guildId];
    res.json({ success: true, guild });
});

// ===== ПОЖЕРТВОВАНИЕ В КАЗНУ ГИЛЬДИИ =====
app.post('/api/guilds/donate', (req, res) => {
    const { username, guildId, amount, currency } = req.body;
    
    if (!username || !guildId || !amount || amount <= 0) {
        return res.json({ success: false, message: 'Неверные данные' });
    }
    
    // Загружаем пользователей
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }
    
    const user = users[username];
    
    // Проверяем бан
    if (user.banned) {
        return res.json({ 
            success: false, 
            banned: true, 
            message: 'Ваш аккаунт забанен' 
        });
    }
    
    // Проверяем достаточно ли золота
    if ((user.gold || 0) < amount) {
        return res.json({ success: false, message: 'Недостаточно золота' });
    }
    
    // Загружаем гильдии
    const guilds = loadGuilds();
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    const guild = guilds[guildId];
    
    // Проверяем, состоит ли игрок в гильдии
    if (!guild.members || !guild.members.includes(username)) {
        return res.json({ success: false, message: 'Вы не состоите в этой гильдии' });
    }
    
    // Списываем золото у игрока
    user.gold = (user.gold || 0) - amount;
    
    // Добавляем золото в казну гильдии
    guild.gold = (guild.gold || 0) + amount;
    guild.donations = (guild.donations || 0) + 1;
    
    // Добавляем опыт гильдии (1 XP за каждые 10 золота)
    const xpGain = Math.floor(amount / 10);
    guild.xp = (guild.xp || 0) + xpGain;
    
    // Проверяем повышение уровня гильдии
    const xpNeeded = (guild.level || 1) * 200 + 100;
    while ((guild.xp || 0) >= xpNeeded) {
        guild.xp -= xpNeeded;
        guild.level = (guild.level || 1) + 1;
    }
    
    // Обновляем пользователя (сохраняем saveData)
    const updatedUser = updateUserSaveData(user);
    users[username] = updatedUser;
    
    // Сохраняем изменения
    saveUsers(users);
    saveGuilds(guilds);
    
    // Возвращаем обновленные данные
    res.json({
        success: true,
        message: `Вы пожертвовали ${amount} золота в казну гильдии!`,
        guild: guild,
        user: {
            username,
            gold: updatedUser.gold,
            souls: updatedUser.souls,
            level: updatedUser.level,
        },
        saveData: updatedUser.saveData
    });
});
// ===== УДАЛЕНИЕ ГИЛЬДИИ (АДМИН) =====
app.delete('/api/admin/guilds/:guildId', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const guildId = req.params.guildId;
    const guilds = loadGuilds();
    
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    delete guilds[guildId];
    saveGuilds(guilds);
    
    res.json({ success: true, message: 'Гильдия удалена' });
});
// ===== УПРАВЛЕНИЕ КАЗНОЙ ГИЛЬДИИ (АДМИН) =====
app.post('/api/admin/guilds/:guildId/treasury', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const guildId = req.params.guildId;
    const { action, amount } = req.body;
    
    if (!action || amount === undefined || amount < 0) {
        return res.json({ success: false, message: 'Неверные данные' });
    }
    
    const guilds = loadGuilds();
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    const guild = guilds[guildId];
    
    if (action === 'add') {
        guild.gold = (guild.gold || 0) + amount;
    } else if (action === 'remove') {
        guild.gold = Math.max(0, (guild.gold || 0) - amount);
    } else if (action === 'set') {
        guild.gold = amount;
    } else {
        return res.json({ success: false, message: 'Неизвестное действие' });
    }
    
    // Пересчитываем уровень гильдии на основе казны
    const xpFromGold = Math.floor(guild.gold / 10);
    guild.xp = (guild.xp || 0) + xpFromGold;
    const xpNeeded = (guild.level || 1) * 200 + 100;
    while ((guild.xp || 0) >= xpNeeded) {
        guild.xp -= xpNeeded;
        guild.level = (guild.level || 1) + 1;
    }
    
    saveGuilds(guilds);
    
    res.json({ 
        success: true, 
        guild: guild,
        message: `Казна обновлена: ${guild.gold} 🪙`
    });
});

// ===== ИСКЛЮЧЕНИЕ ИЗ ГИЛЬДИИ (АДМИН) =====
app.post('/api/admin/guilds/:guildId/kick', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const guildId = req.params.guildId;
    const { username } = req.body;
    
    if (!username) {
        return res.json({ success: false, message: 'Укажите имя игрока' });
    }
    
    const guilds = loadGuilds();
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    const guild = guilds[guildId];
    if (!guild.members || !guild.members.includes(username)) {
        return res.json({ success: false, message: 'Игрок не состоит в гильдии' });
    }
    
    if (username === guild.owner) {
        return res.json({ success: false, message: 'Нельзя исключить владельца' });
    }
    
    guild.members = guild.members.filter(m => m !== username);
    saveGuilds(guilds);
    
    res.json({ 
        success: true, 
        message: `Игрок ${username} исключён из гильдии`
    });
});

// ===== СМЕНА ВЛАДЕЛЬЦА ГИЛЬДИИ (АДМИН) =====
app.post('/api/admin/guilds/:guildId/owner', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const guildId = req.params.guildId;
    const { username } = req.body;
    
    if (!username) {
        return res.json({ success: false, message: 'Укажите имя игрока' });
    }
    
    const guilds = loadGuilds();
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    const guild = guilds[guildId];
    if (!guild.members || !guild.members.includes(username)) {
        return res.json({ success: false, message: 'Игрок не состоит в гильдии' });
    }
    
    guild.owner = username;
    saveGuilds(guilds);
    
    res.json({ 
        success: true, 
        message: `Владельцем гильдии назначен ${username}`
    });
});

// ===== УСТАНОВКА ТЕГА (АДМИН) =====
app.post('/api/admin/guilds/:guildId/tag', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const guildId = req.params.guildId;
    const { username, tag } = req.body;
    
    if (!username) {
        return res.json({ success: false, message: 'Укажите имя игрока' });
    }
    
    const guilds = loadGuilds();
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    const guild = guilds[guildId];
    if (!guild.members || !guild.members.includes(username)) {
        return res.json({ success: false, message: 'Игрок не состоит в гильдии' });
    }
    
    if (!guild.tags) guild.tags = {};
    
    if (tag && tag.trim() !== '') {
        guild.tags[username] = tag.trim().slice(0, 20);
    } else {
        delete guild.tags[username];
    }
    
    saveGuilds(guilds);
    
    res.json({ 
        success: true, 
        message: tag ? `Тег "${tag}" установлен для ${username}` : `Тег удалён у ${username}`
    });
});

// ===== УСТАНОВКА РАНГА (АДМИН) =====
app.post('/api/admin/guilds/:guildId/rank', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const guildId = req.params.guildId;
    const { username, rank } = req.body;
    
    if (!username || !rank) {
        return res.json({ success: false, message: 'Укажите имя игрока и ранг' });
    }
    
    const guilds = loadGuilds();
    if (!guilds[guildId]) {
        return res.json({ success: false, message: 'Гильдия не найдена' });
    }
    
    const guild = guilds[guildId];
    if (!guild.members || !guild.members.includes(username)) {
        return res.json({ success: false, message: 'Игрок не состоит в гильдии' });
    }
    
    if (!guild.ranks) guild.ranks = {};
    guild.ranks[username] = rank;
    saveGuilds(guilds);
    
    res.json({ 
        success: true, 
        message: `Ранг "${rank}" установлен для ${username}`
    });
});

// ===== МАССОВАЯ ВЫДАЧА (АДМИН) =====
app.post('/api/admin/give-all', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) return res.status(401).json({ success: false, message: 'Не авторизован' });
    
    const { type, amount } = req.body;
    if (!type || !amount || amount <= 0) {
        return res.json({ success: false, message: 'Неверные данные' });
    }
    
    const users = loadUsers();
    let updated = 0;
    
    for (let username in users) {
        const user = users[username];
        switch(type) {
            case 'gold':
                user.gold = (user.gold || 0) + amount;
                break;
            case 'souls':
                user.souls = (user.souls || 0) + amount;
                break;
            case 'level':
                user.level = (user.level || 1) + amount;
                break;
            case 'xp':
                user.xp = (user.xp || 0) + amount;
                break;
            default:
                return res.json({ success: false, message: 'Неизвестный тип' });
        }
        updateUserSaveData(user);
        updated++;
    }
    
    saveUsers(users);
    
    res.json({ 
        success: true, 
        message: `Выдано ${amount} ${type} всем ${updated} пользователям`
    });
});

// ============================================================
//  СИСТЕМА ПРОМОКОДОВ
// ============================================================

const PROMO_FILE = path.join(__dirname, 'promocodes.json');

function loadPromocodes() {
    try {
        if (fs.existsSync(PROMO_FILE)) {
            const data = fs.readFileSync(PROMO_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) { console.error('Ошибка загрузки promocodes.json:', e); }
    return [];
}

function savePromocodes(promocodes) {
    try {
        fs.writeFileSync(PROMO_FILE, JSON.stringify(promocodes, null, 2));
    } catch (e) { console.error('Ошибка сохранения promocodes.json:', e); }
}

// --- АКТИВАЦИЯ ПРОМОКОДА ---
app.post('/api/promo/activate', (req, res) => {
    const { code, username } = req.body;
    if (!code || !username) {
        return res.json({ success: false, message: 'Неверные данные' });
    }

    const promocodes = loadPromocodes();
    const promo = promocodes.find(p => p.code === code.toUpperCase());

    if (!promo) {
        return res.json({ success: false, message: 'Промокод не найден' });
    }

    // Проверяем использован ли уже
    if (promo.usedBy && promo.usedBy.includes(username)) {
        return res.json({ success: false, message: 'Вы уже использовали этот промокод' });
    }

    // Проверяем срок действия
    if (promo.expires && Date.now() > promo.expires) {
        return res.json({ success: false, message: 'Срок действия промокода истёк' });
    }

    // Проверяем лимит использований
    if (promo.maxUses && (promo.usedBy?.length || 0) >= promo.maxUses) {
        return res.json({ success: false, message: 'Промокод больше не действителен' });
    }

    // Активируем промокод
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }

    const user = users[username];
    let rewardText = '';
    let statuses = {};

    // Обрабатываем награду
    if (promo.reward) {
        for (let reward of promo.reward) {
            switch(reward.type) {
                case 'gold':
                    user.gold = (user.gold || 0) + reward.amount;
                    rewardText += `${reward.amount} 🪙 золота, `;
                    break;
                case 'souls':
                    user.souls = (user.souls || 0) + reward.amount;
                    rewardText += `${reward.amount} ✨ осколков, `;
                    break;
                case 'vip':
                    const vipExpiry = Date.now() + (reward.duration * 86400000);
                    user.vipExpiry = vipExpiry;
                    statuses.vip = reward.duration;
                    rewardText += `⭐ VIP на ${reward.duration} дней, `;
                    break;
                case 'premium':
                    const premiumExpiry = Date.now() + (reward.duration * 86400000);
                    user.premiumExpiry = premiumExpiry;
                    statuses.premium = reward.duration;
                    rewardText += `👑 Премиум на ${reward.duration} дней, `;
                    break;
                case 'item':
                    const shopItems = loadShopItems();
                    const item = shopItems.find(i => i.id === reward.itemId);
                    if (item) {
                        if (!user.inventory) user.inventory = [];
                        const newItem = {
                            ...item,
                            invId: 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
                            sharpen: 0,
                            isPet: false
                        };
                        user.inventory.push(newItem);
                        rewardText += `🎁 ${item.name}, `;
                    }
                    break;
                case 'level':
                    user.level = (user.level || 1) + reward.amount;
                    user.talentPoints = (user.talentPoints || 0) + reward.amount;
                    rewardText += `📊 +${reward.amount} уровней, `;
                    break;
            }
        }
        rewardText = rewardText.slice(0, -2);
    }

    // Отмечаем использование
    if (!promo.usedBy) promo.usedBy = [];
    promo.usedBy.push(username);

    // Сохраняем изменения
    updateUserSaveData(user);
    saveUsers(users);
    savePromocodes(promocodes);

    res.json({
        success: true,
        reward: rewardText || 'Промокод активирован!',
        statuses: statuses
    });
});

// ============================================================
//  УПРАВЛЕНИЕ СТАТУСАМИ ПОЛЬЗОВАТЕЛЯ (АДМИН)
// ============================================================

app.post('/api/admin/users/:username/status', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const username = req.params.username;
    const { type, action, duration } = req.body;

    if (!username || !type || !action) {
        return res.json({ success: false, message: 'Неверные данные' });
    }

    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }

    const user = users[username];
    const now = Date.now();

    if (action === 'add') {
        const expiry = now + (duration * 86400000);
        if (type === 'vip') {
            // Если уже есть VIP, продлеваем
            const currentExpiry = user.vipExpiry ? parseInt(user.vipExpiry) : now;
            user.vipExpiry = Math.max(currentExpiry, now) + (duration * 86400000);
        } else if (type === 'premium') {
            const currentExpiry = user.premiumExpiry ? parseInt(user.premiumExpiry) : now;
            user.premiumExpiry = Math.max(currentExpiry, now) + (duration * 86400000);
        } else {
            return res.json({ success: false, message: 'Неизвестный тип статуса' });
        }
    } else if (action === 'remove') {
        if (type === 'vip') {
            user.vipExpiry = null;
        } else if (type === 'premium') {
            user.premiumExpiry = null;
        } else {
            return res.json({ success: false, message: 'Неизвестный тип статуса' });
        }
    } else {
        return res.json({ success: false, message: 'Неизвестное действие' });
    }

    // Сохраняем изменения
    updateUserSaveData(user);
    saveUsers(users);

    res.json({
        success: true,
        message: `Статус ${type} ${action === 'add' ? 'добавлен' : 'удалён'} для ${username}`,
        user: {
            username,
            vipExpiry: user.vipExpiry,
            premiumExpiry: user.premiumExpiry
        }
    });
});

// ===== ПОЛУЧЕНИЕ СТАТУСОВ ПОЛЬЗОВАТЕЛЯ (ДЛЯ ОТОБРАЖЕНИЯ) =====
app.get('/api/users/:username/status', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const username = req.params.username;
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }

    const user = users[username];
    const now = Date.now();

    res.json({
        success: true,
        vip: user.vipExpiry && parseInt(user.vipExpiry) > now,
        premium: user.premiumExpiry && parseInt(user.premiumExpiry) > now,
        vipExpiry: user.vipExpiry || null,
        premiumExpiry: user.premiumExpiry || null
    });
});

// --- ПОЛУЧЕНИЕ СПИСКА ПРОМОКОДОВ (АДМИН) ---
app.get('/api/admin/promocodes', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const promocodes = loadPromocodes();
    res.json({ success: true, promocodes });
});

// --- СОЗДАНИЕ ПРОМОКОДА (АДМИН) ---
app.post('/api/admin/promocodes', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const { code, reward, maxUses, expires } = req.body;
    if (!code || !reward || reward.length === 0) {
        return res.json({ success: false, message: 'Укажите код и награду' });
    }

    const promocodes = loadPromocodes();
    if (promocodes.find(p => p.code === code.toUpperCase())) {
        return res.json({ success: false, message: 'Промокод с таким именем уже существует' });
    }

    const newPromo = {
        code: code.toUpperCase(),
        reward: reward,
        maxUses: maxUses || null,
        expires: expires || null,
        usedBy: [],
        createdAt: new Date().toISOString()
    };

    promocodes.push(newPromo);
    savePromocodes(promocodes);

    res.json({ success: true, promo: newPromo, message: 'Промокод создан!' });
});

// --- УДАЛЕНИЕ ПРОМОКОДА (АДМИН) ---
app.delete('/api/admin/promocodes/:code', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const code = req.params.code.toUpperCase();
    const promocodes = loadPromocodes();
    const index = promocodes.findIndex(p => p.code === code);
    if (index === -1) {
        return res.json({ success: false, message: 'Промокод не найден' });
    }

    promocodes.splice(index, 1);
    savePromocodes(promocodes);

    res.json({ success: true, message: `Промокод ${code} удалён` });
});

// ============================================================
//  СИСТЕМА ОБНОВЛЕНИЙ
// ============================================================

const UPDATES_FILE = path.join(__dirname, 'updates.json');

function loadUpdates() {
    try {
        if (fs.existsSync(UPDATES_FILE)) {
            const data = fs.readFileSync(UPDATES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) { console.error('Ошибка загрузки updates.json:', e); }
    return [];
}

function saveUpdates(updates) {
    try {
        fs.writeFileSync(UPDATES_FILE, JSON.stringify(updates, null, 2));
    } catch (e) { console.error('Ошибка сохранения updates.json:', e); }
}

// --- ПОЛУЧЕНИЕ ВСЕХ ОБНОВЛЕНИЙ ---
app.get('/api/updates', (req, res) => {
    const updates = loadUpdates();
    res.json({ success: true, updates });
});

// --- ДОБАВЛЕНИЕ ОБНОВЛЕНИЯ (АДМИН) ---
app.post('/api/admin/updates', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const { version, title, description, tags } = req.body;
    if (!version || !title) {
        return res.json({ success: false, message: 'Укажите номер и название обновления' });
    }

    const updates = loadUpdates();
    if (updates.find(u => u.version === version)) {
        return res.json({ success: false, message: 'Обновление с таким номером уже существует' });
    }

    const newUpdate = {
        version: parseInt(version),
        title: title.trim(),
        description: description ? description.trim() : '',
        tags: tags || [],
        date: new Date().toISOString()
    };

    updates.push(newUpdate);
    saveUpdates(updates);

    res.json({ success: true, update: newUpdate, message: 'Обновление добавлено!' });
});

// --- РЕДАКТИРОВАНИЕ ОБНОВЛЕНИЯ (АДМИН) ---
app.put('/api/admin/updates/:version', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const version = parseInt(req.params.version);
    const { title, description, tags } = req.body;

    const updates = loadUpdates();
    const index = updates.findIndex(u => u.version === version);
    if (index === -1) {
        return res.json({ success: false, message: 'Обновление не найдено' });
    }

    if (title) updates[index].title = title.trim();
    if (description !== undefined) updates[index].description = description.trim();
    if (tags) updates[index].tags = tags;

    saveUpdates(updates);

    res.json({ success: true, update: updates[index], message: 'Обновление обновлено!' });
});

// --- УДАЛЕНИЕ ОБНОВЛЕНИЯ (АДМИН) ---
app.delete('/api/admin/updates/:version', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const version = parseInt(req.params.version);
    const updates = loadUpdates();
    const index = updates.findIndex(u => u.version === version);
    if (index === -1) {
        return res.json({ success: false, message: 'Обновление не найдено' });
    }

    updates.splice(index, 1);
    saveUpdates(updates);

    res.json({ success: true, message: `Обновление v${version} удалено` });
});

// ============================================================
//  СИСТЕМА АРЕНЫ И РЕЙТИНГА
// ============================================================

// --- ЗАГРУЗКА ДАННЫХ АРЕНЫ ---
app.get('/api/arena/data/:username', (req, res) => {
    const username = req.params.username;
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }
    
    const user = users[username];
    const arenaData = {
        rating: user.arenaRating || 100,
        fights: user.arenaFights || 0,
        wins: user.arenaWins || 0,
        losses: user.arenaLosses || 0,
        streak: user.arenaStreak || 0,
        bestStreak: user.arenaBestStreak || 0,
        totalGoldEarned: user.arenaGoldEarned || 0,
        history: user.arenaHistory || []
    };
    
    res.json({ success: true, data: arenaData });
});

// --- СОХРАНЕНИЕ ДАННЫХ АРЕНЫ ---
app.post('/api/arena/save', (req, res) => {
    const { username, data } = req.body;
    if (!username || !data) {
        return res.json({ success: false, message: 'Неверные данные' });
    }
    
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }
    
    const user = users[username];
    user.arenaRating = data.rating || 100;
    user.arenaFights = data.fights || 0;
    user.arenaWins = data.wins || 0;
    user.arenaLosses = data.losses || 0;
    user.arenaStreak = data.streak || 0;
    user.arenaBestStreak = data.bestStreak || 0;
    user.arenaGoldEarned = data.totalGoldEarned || 0;
    user.arenaHistory = data.history || [];
    
    // Обновляем saveData
    updateUserSaveData(user);
    saveUsers(users);
    
    res.json({ success: true, message: 'Данные арены сохранены' });
});

// --- ПОЛУЧЕНИЕ ТОП-100 ИГРОКОВ ---
app.get('/api/arena/leaderboard', (req, res) => {
    const users = loadUsers();
    const leaderboard = [];
    
    for (let username in users) {
        const u = users[username];
        const rating = u.arenaRating || 100;
        // Показываем только тех, кто сыграл хотя бы 1 бой
        if ((u.arenaFights || 0) > 0 || rating > 100) {
            leaderboard.push({
                username: username,
                rating: rating,
                fights: u.arenaFights || 0,
                wins: u.arenaWins || 0,
                losses: u.arenaLosses || 0
            });
        }
    }
    
    // Сортируем по рейтингу (по убыванию)
    leaderboard.sort((a, b) => b.rating - a.rating);
    
    // Берём топ-100
    const top100 = leaderboard.slice(0, 100);
    
    res.json({ success: true, leaderboard: top100 });
});

// --- ПОИСК СОПЕРНИКА ДЛЯ РЕЙТИНГОВОГО БОЯ ---
app.post('/api/arena/find-opponent', (req, res) => {
    const { username } = req.body;
    if (!username) {
        return res.json({ success: false, message: 'Не авторизован' });
    }
    
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }
    
    const user = users[username];
    const userRating = user.arenaRating || 100;
    
    // Ищем соперника в диапазоне ±100 ELO
    let opponents = [];
    for (let uname in users) {
        if (uname === username) continue;
        const u = users[uname];
        const rating = u.arenaRating || 100;
        // Проверяем, что игрок онлайн и в поиске (в реальности нужно хранить статус)
        if (Math.abs(rating - userRating) <= 100) {
            opponents.push({
                username: uname,
                rating: rating,
                avatar: getRandomAvatar()
            });
        }
    }
    
    if (opponents.length === 0) {
        // Если нет подходящих, берём любого
        for (let uname in users) {
            if (uname === username) continue;
            const u = users[uname];
            opponents.push({
                username: uname,
                rating: u.arenaRating || 100,
                avatar: getRandomAvatar()
            });
        }
    }
    
    if (opponents.length === 0) {
        // Если вообще нет других игроков — создаём бота
        const botNames = ['Тёмный Рыцарь', 'Маг Бури', 'Лучник Тени', 'Берсерк', 'Паладин', 'Некромант'];
        const bot = {
            username: botNames[Math.floor(Math.random() * botNames.length)],
            rating: Math.max(0, userRating + Math.floor(Math.random() * 60 - 30)),
            avatar: getRandomAvatar(),
            isBot: true
        };
        return res.json({ success: true, opponent: bot });
    }
    
    // Выбираем случайного соперника
    const opponent = opponents[Math.floor(Math.random() * opponents.length)];
    opponent.isBot = false;
    
    res.json({ success: true, opponent: opponent });
});

// --- ОБРАБОТКА РЕЗУЛЬТАТА БОЯ ---
app.post('/api/arena/finish-battle', (req, res) => {
    const { username, opponent, isWin, stake } = req.body;
    if (!username || !opponent) {
        return res.json({ success: false, message: 'Неверные данные' });
    }
    
    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }
    
    const user = users[username];
    const ratingChange = isWin ? 30 : -25;
    const oldRating = user.arenaRating || 100;
    const newRating = Math.max(0, oldRating + ratingChange);
    
    // Обновляем данные пользователя
    user.arenaRating = newRating;
    user.arenaFights = (user.arenaFights || 0) + 1;
    
    const goldEarned = isWin ? 50 + Math.floor(newRating / 10) : 10 + Math.floor(newRating / 20);
    const totalGold = goldEarned + (isWin && stake ? stake * 2 : 0);
    
    // Добавляем золото в основную игру
    user.gold = (user.gold || 0) + totalGold;
    
    if (isWin) {
        user.arenaWins = (user.arenaWins || 0) + 1;
        user.arenaStreak = (user.arenaStreak || 0) + 1;
        if (user.arenaStreak > (user.arenaBestStreak || 0)) {
            user.arenaBestStreak = user.arenaStreak;
        }
    } else {
        user.arenaLosses = (user.arenaLosses || 0) + 1;
        user.arenaStreak = 0;
    }
    
    user.arenaGoldEarned = (user.arenaGoldEarned || 0) + totalGold;
    
    // Добавляем в историю
    if (!user.arenaHistory) user.arenaHistory = [];
    user.arenaHistory.unshift({
        date: Date.now(),
        opponent: opponent.username || opponent,
        opponentRating: opponent.rating || 100,
        result: isWin ? 'win' : 'loss',
        ratingChange: ratingChange,
        goldEarned: totalGold,
        avatar: opponent.avatar || getRandomAvatar(),
        isBot: opponent.isBot || false,
        isDuel: !!stake
    });
    
    // Ограничиваем историю 100 записями
    if (user.arenaHistory.length > 100) {
        user.arenaHistory = user.arenaHistory.slice(0, 100);
    }
    
    // Обновляем saveData
    updateUserSaveData(user);
    saveUsers(users);
    
    // Проверяем повышение ранга
    const oldRank = getRankByRating(oldRating);
    const newRank = getRankByRating(newRating);
    const rankedUp = oldRank.name !== newRank.name;
    
    res.json({
        success: true,
        newRating: newRating,
        ratingChange: ratingChange,
        goldEarned: totalGold,
        isWin: isWin,
        rankedUp: rankedUp,
        newRank: rankedUp ? newRank : null
    });
});

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---
function getRandomAvatar() {
    const avatars = ['⚔️', '🛡️', '⚡', '🏹', '🗡️', '💀', '🐉', '🔥', '❄️', '🌊', '🌟', '🌙', '☀️', '🍀', '🎯'];
    return avatars[Math.floor(Math.random() * avatars.length)];
}

function getRankByRating(rating) {
    const ranks = [
        { name: 'Рекрут', icon: '🪖', rating: 0 },
        { name: 'Страж', icon: '🛡️', rating: 200 },
        { name: 'Рыцарь', icon: '⚔️', rating: 400 },
        { name: 'Герой', icon: '⭐', rating: 650 },
        { name: 'Легенда', icon: '🌟', rating: 950 },
        { name: 'Властелин', icon: '👑', rating: 1300 },
        { name: 'Божество', icon: '⚡', rating: 1700 },
        { name: 'Титан', icon: '🔥', rating: 2200 }
    ];
    
    let result = ranks[0];
    for (let i = ranks.length - 1; i >= 0; i--) {
        if (rating >= ranks[i].rating) {
            result = ranks[i];
            break;
        }
    }
    return result;
}

// ===== УПРАВЛЕНИЕ РЕЙТИНГОМ (АДМИН) =====
app.post('/api/admin/users/:username/arena', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!adminSessions[token]) {
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }

    const username = req.params.username;
    const { action, value } = req.body;

    if (!username || !action) {
        return res.json({ success: false, message: 'Неверные данные' });
    }

    const users = loadUsers();
    if (!users[username]) {
        return res.json({ success: false, message: 'Пользователь не найден' });
    }

    const user = users[username];
    const currentRating = user.arenaRating || 100;

    switch(action) {
        case 'add':
            user.arenaRating = currentRating + value;
            break;
        case 'remove':
            user.arenaRating = Math.max(0, currentRating - value);
            break;
        case 'set':
            user.arenaRating = Math.max(0, value);
            break;
        case 'reset':
            user.arenaRating = 100;
            user.arenaFights = 0;
            user.arenaWins = 0;
            user.arenaLosses = 0;
            user.arenaStreak = 0;
            user.arenaBestStreak = 0;
            user.arenaGoldEarned = 0;
            user.arenaHistory = [];
            break;
        default:
            return res.json({ success: false, message: 'Неизвестное действие' });
    }

    updateUserSaveData(user);
    saveUsers(users);

    res.json({
        success: true,
        newRating: user.arenaRating || 100,
        message: `Рейтинг обновлён`
    });
});



// ============================================================
//  ЗАПУСК СЕРВЕРА
// ============================================================
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📁 Данные пользователей: ${USERS_FILE}`);
    console.log(`📁 Товары магазина: ${SHOP_FILE}`);
    console.log(`📁 Данные гильдий: ${GUILDS_FILE}`);
});