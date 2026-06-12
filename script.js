const BRENDS = ['Nike', 'Jordan', 'Adidas'];
const SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45];

const MODEL_THEMES = {
    all: ['Shadow Derby', 'Retro Combat', 'Urban Loafers', 'Zero Ox'],
    classic: ['Oxford Heritage', 'Premium Derby', 'Monk Strap OG', 'Royal Loafers'],
    daily: ['Street Worker', 'City Glide Moccasin', 'Comfort Sneak', 'Everyday Chelsea'],
    news: ['Cyber Boot 2K26', 'Matrix Oxford', 'Apex Combat', 'Quantum Chelsea']
};

let cart = [];
let favorites = [];
let catalogItemsCount = 0;
let activeCardsData = [];
let currentCategory = 'all';

function generateRandomPalette() {
    const neonAccents = ['#ff0055', '#00ffcc', '#ccff00', '#ff5500', '#9900ff', '#00ff66', '#ff0033', '#0099ff'];
    const randomDarkComponent = () => Math.floor(Math.random() * 15 + 5).toString(16).padStart(2, '0');
    const bgMain = `#${randomDarkComponent()}${randomDarkComponent()}${randomDarkComponent()}`;
    const bgCard = `#${(parseInt(randomDarkComponent(), 16) + 6).toString(16).padStart(2, '0')}${(parseInt(randomDarkComponent(), 16) + 6).toString(16).padStart(2, '0')}${(parseInt(randomDarkComponent(), 16) + 6).toString(16).padStart(2, '0')}`;
    const accent = neonAccents[Math.floor(Math.random() * neonAccents.length)];
    const border = `#${(parseInt(randomDarkComponent(), 16) + 12).toString(16).padStart(2, '0')}${20}${30}`;

    const root = document.documentElement;
    root.style.setProperty('--bg-main', bgMain);
    root.style.setProperty('--bg-card', bgCard);
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-glow', accent + '22');
    root.style.setProperty('--border', border);
}

document.getElementById('vibe-trigger').addEventListener('click', generateRandomPalette);
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        generateRandomPalette();
    }
});

function toggleDrawer(id) {
    const drawer = document.getElementById(id);
    if (id === 'favorites-drawer') drawer.classList.toggle('translate-x-[-100%]');
    else drawer.classList.toggle('translate-x-[100%]');
}

function animateFly(event, targetId) {
    const targetEl = document.getElementById(targetId);
    const targetRect = targetEl.getBoundingClientRect();
    const particle = document.createElement('div');
    particle.className = 'flying-particle';
    particle.style.width = '16px';
    particle.style.height = '16px';
    particle.style.left = `${event.clientX - 8}px`;
    particle.style.top = `${event.clientY - 8}px`;
    document.body.appendChild(particle);

    setTimeout(() => {
        particle.style.left = `${targetRect.left + (targetRect.width / 2) - 8}px`;
        particle.style.top = `${targetRect.top + (targetRect.height / 2) - 8}px`;
        particle.style.transform = 'scale(0.2)';
        particle.style.opacity = '0.5';
    }, 20);

    setTimeout(() => {
        particle.remove();
        targetEl.classList.add('jolt-effect');
        setTimeout(() => targetEl.classList.remove('jolt-effect'), 300);
    }, 600);
}

function selectCategory(categoryType, element) {
    if (currentCategory === categoryType) return;
    document.querySelectorAll('.story-wrapper').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
    currentCategory = categoryType;
    applyFilters();
}

const sizeGrid = document.getElementById('size-filter-grid');
SIZES.forEach(size => {
    sizeGrid.innerHTML += `
        <label class="border border-[var(--border)] text-center py-1.5 text-xs rounded cursor-pointer hover:border-[var(--accent)] has-[:checked]:bg-[var(--accent)] has-[:checked]:text-white transition-all">
            <input type="checkbox" name="size" value="${size}" class="hidden">
            ${size}
        </label>
    `;
});

function createMockSneaker() {
    catalogItemsCount++;
    const brand = BRENDS[Math.floor(Math.random() * BRENDS.length)];
    const pool = MODEL_THEMES[currentCategory];
    const modelName = pool[Math.floor(Math.random() * pool.length)];
    const price = Math.floor(Math.random() * (29000 - 14000) + 14000);
    
    const item = { id: catalogItemsCount, name: `${brand} ${modelName}`, brand, price, category: currentCategory };
    activeCardsData.push(item);
    return item;
}

function renderCard(item) {
    const grid = document.getElementById('catalog-grid');
    const card = document.createElement('div');
    card.className = 'interactive-card p-5 rounded-xl flex flex-col justify-between opacity-0 translate-y-4 transition-all duration-500';
    card.setAttribute('data-id', item.id);
    
    const isFav = favorites.some(f => f.id === item.id);
    const isInCart = cart.some(c => c.id === item.id);

    card.innerHTML = `
        <div>
            <div class="w-full h-32 relative mb-4 flex items-center justify-center overflow-hidden bg-[var(--bg-main)] rounded-lg transition-colors duration-500">
                <div class="absolute w-12 h-12 rounded-full bg-[var(--accent)] filter blur-xl opacity-15 transition-colors duration-500"></div>
                <span class="absolute top-2 left-2 text-[9px] uppercase tracking-widest text-[var(--text-muted)]">${item.brand}</span>
            </div>
            <h4 class="font-display text-xs tracking-tight uppercase mb-1 truncate">${item.name}</h4>
            <p class="text-xs text-[var(--accent)] font-semibold mb-4 transition-colors duration-500">${item.price.toLocaleString()} ₽</p>
        </div>
        <div class="grid grid-cols-2 gap-2">
            <button onclick="toggleFav(event, ${item.id}, '${item.name}', ${item.price}, this)" class="fav-btn border border-[var(--border)] hover:border-[var(--accent)] text-[10px] uppercase tracking-widest py-2 rounded transition-colors cursor-pointer flex justify-center items-center ${isFav ? 'text-[var(--accent)] border-[var(--accent)]' : ''}">
                <svg xmlns="http://www.w3.org/2000/svg" ${isFav ? 'fill="currentColor"' : 'fill="none"'} viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" /></svg>
            </button>
            <button onclick="addToCart(event, ${item.id}, '${item.name}', ${item.price}, this)" class="cart-btn text-[10px] uppercase tracking-widest py-2 rounded transition-all cursor-pointer flex justify-center items-center ${isInCart ? 'bg-[var(--accent)] text-white' : 'bg-[var(--border)] hover:bg-[var(--accent)] hover:text-white'}">
                ${isInCart ? '✔ В корзине' : '+ Купить'}
            </button>
        </div>
    `;
    grid.appendChild(card);
    setTimeout(() => card.classList.remove('opacity-0', 'translate-y-4'), 50);
}

function toggleFav(e, id, name, price, btnElement) {
    const isFav = favorites.some(i => i.id === id);
    if (!isFav) {
        animateFly(e, 'nav-fav');
        favorites.push({id, name, price});
        btnElement.classList.add('text-[var(--accent)]', 'border-[var(--accent)]');
        btnElement.querySelector('svg').setAttribute('fill', 'currentColor');
    } else {
        favorites = favorites.filter(item => item.id !== id);
        btnElement.classList.remove('text-[var(--accent)]', 'border-[var(--accent)]');
        btnElement.querySelector('svg').setAttribute('fill', 'none');
    }
    setTimeout(updateFavDrawer, 500);
}

function addToCart(e, id, name, price, btnElement) {
    const isInCart = cart.some(c => c.id === id);
    animateFly(e, 'nav-cart');
    cart.push({id, name, price, uid: Date.now()});
    
    if(!isInCart) {
        btnElement.className = "cart-btn text-[10px] uppercase tracking-widest py-2 rounded transition-all cursor-pointer flex justify-center items-center bg-[var(--accent)] text-white";
        btnElement.innerText = '✔ В корзине';
    }
    setTimeout(updateCartDrawer, 500);
}

function removeFav(id) {
    favorites = favorites.filter(item => item.id !== id);
    document.getElementById('fav-count').innerText = favorites.length;
    
    const card = document.querySelector(`.interactive-card[data-id="${id}"]`);
    if(card) {
        const btn = card.querySelector('.fav-btn');
        btn.classList.remove('text-[var(--accent)]', 'border-[var(--accent)]');
        btn.querySelector('svg').setAttribute('fill', 'none');
    }
    
    const container = document.getElementById('favorites-items');
    const row = container.querySelector(`.fav-item-row[data-id="${id}"]`);
    if(row) {
        row.classList.add('item-fade-out');
        setTimeout(() => { row.remove(); if(favorites.length === 0) updateFavDrawer(); }, 400);
    }
}

function removeCart(uid, id) {
    cart = cart.filter(item => item.uid !== uid);
    document.getElementById('cart-count').innerText = cart.length;
    updateCartTotal();

    const hasMoreOfThisId = cart.some(c => c.id === id);
    if(!hasMoreOfThisId) {
        const card = document.querySelector(`.interactive-card[data-id="${id}"]`);
        if(card) {
            const btn = card.querySelector('.cart-btn');
            btn.className = "cart-btn text-[10px] uppercase tracking-widest py-2 rounded transition-all cursor-pointer bg-[var(--border)] hover:bg-[var(--accent)] hover:text-white";
            btn.innerText = '+ Купить';
        }
    }

    const container = document.getElementById('cart-items');
    const row = container.querySelector(`.cart-item-row[data-uid="${uid}"]`);
    if(row) {
        row.classList.add('item-fade-out');
        setTimeout(() => { row.remove(); if(cart.length === 0) updateCartDrawer(); }, 400);
    }
}

function updateFavDrawer() {
    document.getElementById('fav-count').innerText = favorites.length;
    const container = document.getElementById('favorites-items');
    if(favorites.length === 0) {
        container.innerHTML = `<p class="text-xs text-[var(--text-muted)] text-center py-8">Пусто</p>`;
        return;
    }
    container.innerHTML = favorites.map(item => `
        <div class="fav-item-row p-3 border border-[var(--border)] rounded flex justify-between items-center bg-[var(--bg-main)] transition-colors duration-500" data-id="${item.id}">
            <div>
                <h5 class="text-xs font-display uppercase tracking-tighter">${item.name}</h5>
                <p class="text-[10px] text-[var(--accent)]">${item.price.toLocaleString()} ₽</p>
            </div>
            <button onclick="removeFav(${item.id})" class="text-[var(--text-muted)] hover:text-[var(--accent)] text-xs p-1 cursor-pointer">✕</button>
        </div>
    `).join('');
}

function updateCartDrawer() {
    document.getElementById('cart-count').innerText = cart.length;
    const container = document.getElementById('cart-items');
    if(cart.length === 0) {
        container.innerHTML = `<p class="text-xs text-[var(--text-muted)] text-center py-8">Пусто</p>`;
        updateCartTotal();
        return;
    }
    container.innerHTML = cart.map(item => `
        <div class="cart-item-row p-3 border border-[var(--border)] rounded flex justify-between items-center bg-[var(--bg-main)] transition-colors duration-500" data-uid="${item.uid}">
            <div>
                <h5 class="text-xs font-display uppercase tracking-tighter">${item.name}</h5>
                <p class="text-[10px] text-[var(--accent)]">${item.price.toLocaleString()} ₽</p>
            </div>
            <button onclick="removeCart(${item.uid}, ${item.id})" class="text-[var(--text-muted)] hover:text-[var(--accent)] text-xs p-1 cursor-pointer">✕</button>
        </div>
    `).join('');
    updateCartTotal();
}

function updateCartTotal() {
    let total = cart.reduce((sum, item) => sum + item.price, 0);
    document.getElementById('cart-total-price').innerText = `${total.toLocaleString()} ₽`;
}

function applyFilters() {
    document.getElementById('catalog-grid').innerHTML = '';
    activeCardsData = [];
    for(let i=0; i<6; i++) renderCard(createMockSneaker());
}

for(let i = 0; i < 6; i++) renderCard(createMockSneaker());

window.addEventListener('scroll', () => {
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 100) {
        for(let i = 0; i < 3; i++) renderCard(createMockSneaker());
    }
});

const canvas = document.getElementById('fluid-canvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = canvas.offsetWidth;
let height = canvas.height = canvas.offsetHeight;
window.addEventListener('resize', () => { width = canvas.width = canvas.offsetWidth; height = canvas.height = canvas.offsetHeight; });

let mouse = { x: -1000, y: -1000, radius: 150 };
window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
});
window.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

class LiquidBlob {
    constructor() {
        this.x = Math.random() * width; this.y = Math.random() * height;
        this.baseRadius = Math.random() * 50 + 30; this.radius = this.baseRadius;
        this.vx = (Math.random() - 0.5) * 0.6; this.vy = (Math.random() - 0.5) * 0.6;
        this.pulsePhase = Math.random() * Math.PI * 2;
    }
    update() {
        this.x += this.vx; this.y += this.vy;
        this.pulsePhase += 0.01;
        this.radius = this.baseRadius + Math.sin(this.pulsePhase) * 5;
        if (this.x < -this.radius) this.x = width + this.radius;
        if (this.x > width + this.radius) this.x = -this.radius;
        if (this.y < -this.radius) this.y = height + this.radius;
        if (this.y > height + this.radius) this.y = -this.radius;

        let dx = this.x - mouse.x; let dy = this.y - mouse.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
            let force = (mouse.radius - distance) / mouse.radius;
            let angle = Math.atan2(dy, dx);
            this.x += Math.cos(angle) * force * 5; this.y += Math.sin(angle) * force * 5;
        }
    }
    draw() {
        let accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        ctx.beginPath();
        let gradient = ctx.createRadialGradient(this.x, this.y, this.radius * 0.1, this.x, this.y, this.radius);
        gradient.addColorStop(0, accentColor + '26');
        gradient.addColorStop(0.7, accentColor + '03');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient; ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill();
    }
}

const blobs = [];
for (let i = 0; i < 20; i++) blobs.push(new LiquidBlob());
function animate() {
    ctx.clearRect(0, 0, width, height);
    blobs.forEach(b => { b.update(); b.draw(); });
    requestAnimationFrame(animate);
}
animate();