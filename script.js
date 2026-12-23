// ==========================================
// 1. Theme Toggle Functionality
// ==========================================
const THEME_STORAGE_KEY = 'euro_dev_theme';
const themeToggleBtn = document.getElementById('themeToggle');
const themeToggleLabel = themeToggleBtn ? themeToggleBtn.querySelector('.theme-toggle-label') : null;
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function getSavedTheme() {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') {
            return saved;
        }
    } catch (e) {
        // LocalStorage access may be restricted
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function updateThemeUI(theme) {
    const isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', theme);

    if (themeToggleBtn) {
        themeToggleBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
        const tooltip = isLight ? 'สลับเป็นโหมดมืด (Dark Mode)' : 'สลับเป็นโหมดสว่าง (Light Mode)';
        themeToggleBtn.setAttribute('title', tooltip);
        themeToggleBtn.setAttribute('aria-label', tooltip);
    }

    if (themeToggleLabel) {
        themeToggleLabel.textContent = isLight ? 'โหมดสว่าง' : 'โหมดมืด';
    }

    if (themeColorMeta) {
        themeColorMeta.setAttribute('content', isLight ? '#f8fafc' : '#10172a');
    }
}

function setTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {}
    updateThemeUI(theme);
}

// Initialize theme on page load
const currentTheme = document.documentElement.getAttribute('data-theme') || getSavedTheme();
updateThemeUI(currentTheme);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const activeTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const nextTheme = activeTheme === 'light' ? 'dark' : 'light';
        setTheme(nextTheme);
    });
}

if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
        try {
            if (!localStorage.getItem(THEME_STORAGE_KEY)) {
                updateThemeUI(e.matches ? 'light' : 'dark');
            }
        } catch (err) {}
    });
}

// ==========================================
// 2. Interactive Greeting Button (Hero Section)
// ==========================================
const greetingBtn = document.getElementById('greetingBtn');
const greetingMessage = document.getElementById('greetingMessage');
const fullName = document.getElementById('fullname');

let greetingClicks = 0;
if (greetingBtn && greetingMessage) {
    greetingBtn.addEventListener('click', () => {
        greetingClicks++;
        const name = fullName ? fullName.textContent.trim() : 'กิตติกวิน อาชีวระงับโรค';
        const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        greetingMessage.innerHTML = `
            <span style="font-size: 26px;">🎉</span>
            <div>
                <strong style="display:block; font-size:15px; margin-bottom:3px;">สวัสดีครับ! ยินดีที่ได้รู้จักครับ</strong>
                <span>ผม <strong>${name}</strong> (ยูโร) ขอต้อนรับสู่เว็บพอร์ตโฟลิโอของผมครับ!</span><br>
                <small style="color: var(--muted); font-size: 12px;">ส่งคำทักทายเรียบร้อยแล้วเมื่อเวลา ${now} (ครั้งที่ ${greetingClicks})</small>
            </div>
        `;
        greetingMessage.classList.add('show');
        greetingBtn.textContent = `✨ ทักทายแล้ว (${greetingClicks})`;
    });
}

// ==========================================
// 3. Project Category Filtering Functionality
// ==========================================
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const emptyProjectsNotice = document.getElementById('emptyProjectsNotice');

function updateFilterCounts() {
    filterButtons.forEach((btn) => {
        const filter = btn.getAttribute('data-filter') || 'all';
        const countBadge = btn.querySelector('.filter-count');
        if (countBadge) {
            if (filter === 'all') {
                countBadge.textContent = projectCards.length;
            } else {
                const count = document.querySelectorAll(`.project-card[data-category="${filter}"]`).length;
                countBadge.textContent = count;
            }
        }
    });
}

function filterProjects(category) {
    let visibleCount = 0;

    projectCards.forEach((card) => {
        const cardCategory = card.getAttribute('data-category');
        const isMatch = category === 'all' || cardCategory === category;

        if (isMatch) {
            card.classList.remove('is-hidden');
            card.style.animation = 'fadeInUp 0.35s ease forwards';
            visibleCount++;
        } else {
            card.classList.add('is-hidden');
            card.style.animation = '';
        }
    });

    if (emptyProjectsNotice) {
        emptyProjectsNotice.hidden = visibleCount > 0;
    }
}

if (filterButtons.length > 0 && projectCards.length > 0) {
    updateFilterCounts();

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter') || 'all';

            filterButtons.forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });

            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');

            filterProjects(filter);
        });
    });
}

// ==========================================
// 4. Interactive Live Demo Modal System
// ==========================================
const appModal = document.getElementById('appModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalCloseBtn = document.getElementById('modalCloseBtn');

function openModal(modalId) {
    if (!appModal || !modalBody || !modalTitle) return;

    if (modalId === 'profile-modal') {
        renderProfileModal();
    } else if (modalId === 'quiz-modal') {
        renderQuizModal();
    } else if (modalId === 'cafe-modal') {
        renderCafeModal();
    } else if (modalId === 'calc-modal') {
        renderCalcModal();
    }

    appModal.classList.add('is-open');
    appModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    if (!appModal) return;
    appModal.classList.remove('is-open');
    appModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
}

if (appModal) {
    appModal.addEventListener('click', (e) => {
        if (e.target === appModal) {
            closeModal();
        }
    });
}

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && appModal && appModal.classList.contains('is-open')) {
        closeModal();
    }
});

// Delegate click for all buttons with .open-modal-btn
document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.open-modal-btn');
    if (trigger) {
        e.preventDefault();
        const modalId = trigger.getAttribute('data-modal');
        if (modalId) {
            openModal(modalId);
        }
    }
});

// ------------------------------------------
// Modal 1: Profile Live Details
// ------------------------------------------
let starCount = 5;
function renderProfileModal() {
    modalTitle.textContent = '👤 บัตรประจำตัวนักพัฒนา (Developer ID)';
    modalBody.innerHTML = `
        <div class="modal-profile-card">
            <img class="modal-profile-photo" src="images/กูแดง.jpg" alt="รูปโปรไฟล์">
            <h4 class="modal-profile-name">กิตติกวิน อาชีวระงับโรค (ยูโร)</h4>
            <span class="modal-profile-badge">Frontend Developer Learner</span>
            
            <div class="modal-info-grid">
                <div class="modal-info-item">
                    <span>รหัสนักเรียน</span>
                    <strong>68219010002</strong>
                </div>
                <div class="modal-info-item">
                    <span>สถานะปัจจุบัน</span>
                    <strong style="color: #22c55e;">กำลังเรียนรู้ & ฝึกทำผลงาน</strong>
                </div>
                <div class="modal-info-item">
                    <span>ทักษะหลัก</span>
                    <strong>HTML5, CSS3, JavaScript</strong>
                </div>
                <div class="modal-info-item">
                    <span>คติประจำใจ</span>
                    <strong>อบต ย่อมาจากอาบาตตาคัม</strong>
                </div>
            </div>

            <div id="copyNotice" style="display:none; color: #22c55e; font-size:13px; font-weight:600;">
                ✓ คัดลอกลิงก์โปรไฟล์เรียบร้อยแล้ว!
            </div>

            <div class="modal-profile-actions">
                <button id="copyProfileBtn" class="button button-secondary" type="button">📋 คัดลอกลิงก์</button>
                <button id="giveStarBtn" class="button button-primary" type="button">⭐ ให้ดาวผลงาน (<span id="starCounter">${starCount}</span>)</button>
            </div>
        </div>
    `;

    const copyBtn = document.getElementById('copyProfileBtn');
    const notice = document.getElementById('copyNotice');
    if (copyBtn && notice) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard?.writeText(window.location.href);
            notice.style.display = 'block';
            setTimeout(() => { notice.style.display = 'none'; }, 2500);
        });
    }

    const starBtn = document.getElementById('giveStarBtn');
    const starCounter = document.getElementById('starCounter');
    if (starBtn && starCounter) {
        starBtn.addEventListener('click', () => {
            starCount++;
            starCounter.textContent = starCount;
            starBtn.style.transform = 'scale(1.05)';
            setTimeout(() => { starBtn.style.transform = ''; }, 150);
        });
    }
}

// ------------------------------------------
// Modal 2: Interactive Quiz App
// ------------------------------------------
const quizQuestions = [
    {
        q: '1. แท็กใดในภาษา HTML ที่ใช้สำหรับสร้างลิงก์เชื่อมโยง (Hyperlink)?',
        options: ['<a>', '<link>', '<href>', '<url>'],
        answer: 0,
        tip: 'แท็ก <a> (Anchor) พร้อมแอตทริบิวต์ href ใช้สร้างไฮเปอร์ลิงก์'
    },
    {
        q: '2. ในภาษา CSS คุณสมบัติใดใช้กำหนด "สีของตัวอักษร"?',
        options: ['font-color', 'color', 'text-color', 'font-style'],
        answer: 1,
        tip: 'CSS ใช้คำสั่ง color สำหรับกำหนดสีตัวหนังสือโดยตรง'
    },
    {
        q: '3. ในภาษา JavaScript คำสั่งใดใช้แสดงข้อความบน Pop-up Alert?',
        options: ['console.log()', 'print()', 'alert()', 'message()'],
        answer: 2,
        tip: 'alert() เป็นฟังก์ชันของ Window Object ใช้แสดงกล่องแจ้งเตือน'
    }
];

let quizCurrentIndex = 0;
let quizScore = 0;

function renderQuizModal() {
    quizCurrentIndex = 0;
    quizScore = 0;
    showQuizQuestion();
}

function showQuizQuestion() {
    modalTitle.textContent = '🎮 แบบทดสอบพัฒนาเว็บไซต์ (Web Dev Quiz)';
    
    if (quizCurrentIndex >= quizQuestions.length) {
        modalBody.innerHTML = `
            <div style="text-align: center; padding: 20px 10px;">
                <span style="font-size: 48px;">🏆</span>
                <h4 style="font-size: 22px; margin: 12px 0 6px;">ทำแบบทดสอบเสร็จเรียบร้อย!</h4>
                <p style="font-size: 16px; color: var(--muted); margin: 0 0 20px;">
                    คุณทำคะแนนได้ <strong style="color: var(--accent); font-size: 24px;">${quizScore}</strong> จาก ${quizQuestions.length} คะแนน
                </p>
                <button id="restartQuizBtn" class="button button-primary" type="button">🔄 เล่นใหม่อีกครั้ง</button>
            </div>
        `;
        document.getElementById('restartQuizBtn')?.addEventListener('click', () => {
            quizCurrentIndex = 0;
            quizScore = 0;
            showQuizQuestion();
        });
        return;
    }

    const current = quizQuestions[quizCurrentIndex];
    modalBody.innerHTML = `
        <div class="quiz-container">
            <div class="quiz-header-bar">
                <span>คำถามข้อที่ ${quizCurrentIndex + 1} จาก ${quizQuestions.length}</span>
                <span>คะแนนสะสม: <strong style="color: var(--accent-bright);">${quizScore}</strong></span>
            </div>

            <div class="quiz-question-box">
                ${current.q}
            </div>

            <div class="quiz-options" id="quizOptions">
                ${current.options.map((opt, i) => `
                    <button class="quiz-opt-btn" type="button" data-index="${i}">
                        <span style="width: 24px; font-weight:700;">${String.fromCharCode(65 + i)}.</span>
                        <span>${opt}</span>
                    </button>
                `).join('')}
            </div>

            <div id="quizFeedbackBox" class="quiz-feedback" style="display:none;"></div>

            <div class="quiz-footer">
                <button id="quizNextBtn" class="button button-primary" type="button" style="display:none;">ข้อถัดไป ➔</button>
            </div>
        </div>
    `;

    const optButtons = document.querySelectorAll('.quiz-opt-btn');
    const feedbackBox = document.getElementById('quizFeedbackBox');
    const nextBtn = document.getElementById('quizNextBtn');

    optButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const selected = parseInt(btn.getAttribute('data-index'), 10);
            optButtons.forEach(b => b.disabled = true);

            if (selected === current.answer) {
                btn.classList.add('correct');
                quizScore++;
                feedbackBox.className = 'quiz-feedback correct';
                feedbackBox.innerHTML = `✓ ถูกต้อง! ${current.tip}`;
            } else {
                btn.classList.add('wrong');
                optButtons[current.answer].classList.add('correct');
                feedbackBox.className = 'quiz-feedback wrong';
                feedbackBox.innerHTML = `✗ ยังไม่ถูกต้อง! คำตอบที่ถูกคือ "${current.options[current.answer]}" (${current.tip})`;
            }

            feedbackBox.style.display = 'block';
            if (nextBtn) {
                nextBtn.style.display = 'inline-flex';
                nextBtn.addEventListener('click', () => {
                    quizCurrentIndex++;
                    showQuizQuestion();
                }, { once: true });
            }
        });
    });
}

// ------------------------------------------
// Modal 3: Cafe Menu & Live Order Calculation
// ------------------------------------------
const cafeItems = [
    { id: 'c1', name: 'Espresso เย็น (Iced Espresso)', price: 55, emoji: '☕', qty: 1 },
    { id: 'c2', name: 'Matcha Green Tea Latte', price: 65, emoji: '🍵', qty: 0 },
    { id: 'c3', name: 'ครัวซองต์เนยสดฝรั่งเศส', price: 45, emoji: '🥐', qty: 1 },
    { id: 'c4', name: 'เค้กช็อกโกแลตฟัดจ์', price: 75, emoji: '🍰', qty: 0 }
];

function renderCafeModal() {
    modalTitle.textContent = '☕ สั่งเครื่องดื่ม Aroma Cafe & Bakery';

    function renderList() {
        const total = cafeItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
        modalBody.innerHTML = `
            <div class="cafe-container">
                <div class="cafe-menu-list">
                    ${cafeItems.map((item) => `
                        <div class="cafe-item">
                            <div class="cafe-item-info">
                                <span class="cafe-item-emoji">${item.emoji}</span>
                                <div>
                                    <h5 class="cafe-item-title">${item.name}</h5>
                                    <span class="cafe-item-price">${item.price} บาท / ชิ้น</span>
                                </div>
                            </div>
                            <div class="cafe-qty-control">
                                <button class="cafe-qty-btn minus-btn" data-id="${item.id}" type="button">-</button>
                                <span class="cafe-qty-num">${item.qty}</span>
                                <button class="cafe-qty-btn plus-btn" data-id="${item.id}" type="button">+</button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="cafe-total-bar">
                    <span>ยอดรวมสุทธิ:</span>
                    <span>${total.toLocaleString()} ฿</span>
                </div>

                <div id="cafeOrderNotice" style="display:none;" class="cafe-success-notice"></div>

                <button id="cafeCheckoutBtn" class="cafe-order-btn" type="button">
                    🛒 สั่งซื้อจำลอง (${total.toLocaleString()} ฿)
                </button>
            </div>
        `;

        modalBody.querySelectorAll('.plus-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const target = cafeItems.find(i => i.id === id);
                if (target) {
                    target.qty++;
                    renderList();
                }
            });
        });

        modalBody.querySelectorAll('.minus-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const target = cafeItems.find(i => i.id === id);
                if (target && target.qty > 0) {
                    target.qty--;
                    renderList();
                }
            });
        });

        const checkoutBtn = modalBody.querySelector('#cafeCheckoutBtn');
        const notice = modalBody.querySelector('#cafeOrderNotice');
        if (checkoutBtn && notice) {
            checkoutBtn.addEventListener('click', () => {
                if (total === 0) {
                    notice.style.display = 'block';
                    notice.style.background = 'rgba(239, 68, 68, 0.15)';
                    notice.style.color = '#ef4444';
                    notice.textContent = 'กรุณาเลือกรายการเครื่องดื่มหรือขนมอย่างน้อย 1 ชิ้นครับ';
                } else {
                    notice.style.display = 'block';
                    notice.style.background = 'rgba(34, 197, 94, 0.15)';
                    notice.style.color = '#16a34a';
                    const orderNo = Math.floor(100 + Math.random() * 900);
                    notice.innerHTML = `✓ สั่งซื้อสำเร็จ! ออเดอร์ #${orderNo} ยอดรวม ${total.toLocaleString()} บาท ขอให้มีความสุขกับเครื่องดื่มครับ 🎉`;
                }
            });
        }
    }

    renderList();
}

// ------------------------------------------
// Modal 4: Smart Calculator & Converter
// ------------------------------------------
let calcState = {
    prev: '',
    current: '0',
    op: null,
    resetOnNext: false
};

function renderCalcModal() {
    modalTitle.textContent = '🧮 เครื่องคิดเลขและแปลงหน่วย (Smart Calc)';
    calcState = { prev: '', current: '0', op: null, resetOnNext: false };

    modalBody.innerHTML = `
        <div class="calc-container">
            <div class="calc-screen">
                <div id="calcPrev" class="calc-prev"></div>
                <div id="calcCurrent" class="calc-current">0</div>
            </div>

            <div class="calc-grid">
                <button class="calc-btn op-btn" data-action="clear" type="button">C</button>
                <button class="calc-btn op-btn" data-action="backspace" type="button">⌫</button>
                <button class="calc-btn op-btn" data-action="percent" type="button">%</button>
                <button class="calc-btn op-btn" data-action="op" data-val="/" type="button">÷</button>

                <button class="calc-btn" data-action="num" data-val="7" type="button">7</button>
                <button class="calc-btn" data-action="num" data-val="8" type="button">8</button>
                <button class="calc-btn" data-action="num" data-val="9" type="button">9</button>
                <button class="calc-btn op-btn" data-action="op" data-val="*" type="button">×</button>

                <button class="calc-btn" data-action="num" data-val="4" type="button">4</button>
                <button class="calc-btn" data-action="num" data-val="5" type="button">5</button>
                <button class="calc-btn" data-action="num" data-val="6" type="button">6</button>
                <button class="calc-btn op-btn" data-action="op" data-val="-" type="button">-</button>

                <button class="calc-btn" data-action="num" data-val="1" type="button">1</button>
                <button class="calc-btn" data-action="num" data-val="2" type="button">2</button>
                <button class="calc-btn" data-action="num" data-val="3" type="button">3</button>
                <button class="calc-btn op-btn" data-action="op" data-val="+" type="button">+</button>

                <button class="calc-btn" data-action="plusminus" type="button">±</button>
                <button class="calc-btn" data-action="num" data-val="0" type="button">0</button>
                <button class="calc-btn" data-action="dot" type="button">.</button>
                <button class="calc-btn equals-btn" data-action="equals" type="button">=</button>
            </div>
        </div>
    `;

    const prevEl = modalBody.querySelector('#calcPrev');
    const currentEl = modalBody.querySelector('#calcCurrent');

    function updateCalcDisplay() {
        if (prevEl) prevEl.textContent = calcState.prev;
        if (currentEl) currentEl.textContent = calcState.current;
    }

    modalBody.querySelectorAll('.calc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            const val = btn.getAttribute('data-val');

            if (action === 'num') {
                if (calcState.current === '0' || calcState.resetOnNext) {
                    calcState.current = val;
                    calcState.resetOnNext = false;
                } else {
                    calcState.current += val;
                }
            } else if (action === 'dot') {
                if (calcState.resetOnNext) {
                    calcState.current = '0.';
                    calcState.resetOnNext = false;
                } else if (!calcState.current.includes('.')) {
                    calcState.current += '.';
                }
            } else if (action === 'clear') {
                calcState = { prev: '', current: '0', op: null, resetOnNext: false };
            } else if (action === 'backspace') {
                if (calcState.current.length > 1) {
                    calcState.current = calcState.current.slice(0, -1);
                } else {
                    calcState.current = '0';
                }
            } else if (action === 'plusminus') {
                if (calcState.current !== '0') {
                    calcState.current = (parseFloat(calcState.current) * -1).toString();
                }
            } else if (action === 'percent') {
                calcState.current = (parseFloat(calcState.current) / 100).toString();
            } else if (action === 'op') {
                calcState.op = val;
                const symbol = val === '*' ? '×' : val === '/' ? '÷' : val;
                calcState.prev = `${calcState.current} ${symbol}`;
                calcState.resetOnNext = true;
            } else if (action === 'equals') {
                if (calcState.op && calcState.prev) {
                    const firstNum = parseFloat(calcState.prev);
                    const secondNum = parseFloat(calcState.current);
                    let result = 0;

                    if (calcState.op === '+') result = firstNum + secondNum;
                    else if (calcState.op === '-') result = firstNum - secondNum;
                    else if (calcState.op === '*') result = firstNum * secondNum;
                    else if (calcState.op === '/') result = secondNum === 0 ? 'Error' : firstNum / secondNum;

                    calcState.prev = `${calcState.prev} ${calcState.current} =`;
                    calcState.current = typeof result === 'number' ? Math.round(result * 1000000) / 1000000 + '' : result;
                    calcState.op = null;
                    calcState.resetOnNext = true;
                }
            }

            updateCalcDisplay();
        });
    });
}

// ==========================================
// 5. Visitor Welcome Prompt (Part 1)
// ==========================================
const visitorWelcomeText = document.getElementById('visitorWelcomeText');
const changeVisitorBtn = document.getElementById('changeVisitorBtn');
let visitorName = '';

function renderVisitorWelcome(name) {
    if (!visitorWelcomeText) return;

    if (name) {
        visitorWelcomeText.textContent = `ยินดีต้อนรับคุณ ${name} เข้าสู่เว็บไซต์ Portfolio ของฉัน`;
    } else {
        visitorWelcomeText.textContent = 'ยินดีต้อนรับเข้าสู่เว็บไซต์ Portfolio ของฉัน';
    }
}

function askVisitorName() {
    const inputName = prompt('กรุณากรอกชื่อของคุณ เพื่อรับข้อความต้อนรับ:', visitorName);
    if (inputName !== null && inputName.trim() !== '') {
        visitorName = inputName.trim();
    }
    renderVisitorWelcome(visitorName);
}

if (changeVisitorBtn) {
    changeVisitorBtn.addEventListener('click', askVisitorName);
}

if (visitorWelcomeText) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(askVisitorName, 150);
        });
    } else {
        setTimeout(askVisitorName, 150);
    }
}

// ==========================================
// 6. Website Cost Estimator (Part 2)
// ==========================================
const PRICE_PER_PAGE = 500;
const estimateCostBtn = document.getElementById('estimateCostBtn');
const estimatedPagesEl = document.getElementById('estimatedPages');
const estimatedTotalEl = document.getElementById('estimatedTotal');
const estimatorNoteEl = document.getElementById('estimatorNote');

function estimateWebsiteCost() {
    const rawPages = prompt(`กรุณากรอกจำนวนหน้าเว็บไซต์ที่ต้องการ (หน้าละ ${PRICE_PER_PAGE} บาท):`, '5');

    if (rawPages === null) {
        if (estimatorNoteEl) {
            estimatorNoteEl.className = 'estimator-note';
            estimatorNoteEl.textContent = 'ยกเลิกการกรอกจำนวนหน้า';
        }
        return;
    }

    const trimmedPages = rawPages.trim();
    const pageCount = Number(trimmedPages);

    if (trimmedPages === '' || Number.isNaN(pageCount) || pageCount <= 0) {
        if (estimatorNoteEl) {
            estimatorNoteEl.className = 'estimator-note is-error';
            estimatorNoteEl.textContent = 'กรุณากรอกจำนวนหน้าเป็นตัวเลขที่มากกว่า 0 ครับ';
        }
        return;
    }

    const totalCost = pageCount * PRICE_PER_PAGE;

    if (estimatedPagesEl) {
        estimatedPagesEl.textContent = pageCount.toLocaleString('th-TH');
    }
    if (estimatedTotalEl) {
        estimatedTotalEl.textContent = totalCost.toLocaleString('th-TH');
    }
    if (estimatorNoteEl) {
        estimatorNoteEl.className = 'estimator-note is-success';
        estimatorNoteEl.textContent = `คำนวณสำเร็จ: ${pageCount.toLocaleString('th-TH')} หน้า × ${PRICE_PER_PAGE} บาท = ${totalCost.toLocaleString('th-TH')} บาท`;
    }
}

if (estimateCostBtn) {
    estimateCostBtn.addEventListener('click', estimateWebsiteCost);
}

// ==========================================
// 7. Member Registration Form (register.html)
// ==========================================
const registerForm = document.getElementById('registerForm');
const registerStatus = document.getElementById('registerStatus');

if (registerForm && registerStatus) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(registerForm);
        const fullName = String(formData.get('fullName') || '').trim();
        const email = String(formData.get('email') || '').trim();
        const phone = String(formData.get('phone') || '').trim();
        const birthdate = String(formData.get('birthdate') || '').trim();
        const gender = String(formData.get('gender') || '').trim();
        const education = String(formData.get('education') || '').trim();
        const hobbies = formData.getAll('hobbies').map((item) => String(item));

        registerStatus.replaceChildren();

        const titleEl = document.createElement('strong');
        titleEl.textContent = `✓ สมัครสมาชิกสำเร็จ! ยินดีต้อนรับคุณ ${fullName}`;

        const detailEl = document.createElement('p');
        const hobbyText = hobbies.length > 0 ? hobbies.join(', ') : 'ไม่ได้ระบุ';
        detailEl.textContent = `อีเมล: ${email} | โทร: ${phone} | วันเกิด: ${birthdate} | เพศ: ${gender} | การศึกษา: ${education} | งานอดิเรก: ${hobbyText}`;

        registerStatus.append(titleEl, detailEl);
        registerStatus.hidden = false;
    });

    registerForm.addEventListener('reset', () => {
        registerStatus.hidden = true;
        registerStatus.replaceChildren();
    });
}

// ==========================================
// 8. Supabase Connection Test
// ==========================================
window.testConnection = async function testConnection() {
    try {
        const { data, error } = await window.supabaseClient
            .from('profiles')
            .select('id, full_name, nickname, bio')
            .order('id', { ascending: true })
            .limit(1)
            .maybeSingle();
        if (error) throw error;
        if (!data) return console.warn("⚠ ไม่พบแถวที่อ่านได้ใน profiles");
        console.log("✅ เชื่อมต่อ Supabase สำเร็จ");
        console.log("✅ อ่านข้อมูลจากตาราง profiles สำเร็จ");
        console.log(data);
    } catch (error) {
        console.error("❌ เชื่อมต่อหรืออ่านข้อมูลไม่สำเร็จ", error.message);
    }
};
window.testConnection();
