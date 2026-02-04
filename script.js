// Плавное появление карточек при прокрутке
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateX(0)'; // фикс синтаксиса
        }
    });
}, observerOptions);

// Применяем observer к карточкам (только на главной странице)
if (document.querySelector('.people-list')) {
    document.querySelectorAll('.person-card').forEach(card => {
        observer.observe(card);
    });
}

// Легкий параллакс для фото на главной
if (document.querySelector('.people-list')) {
    const cards = Array.from(document.querySelectorAll('.person-card'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
        let ticking = false;

        const updateParallax = () => {
            const viewport = window.innerHeight || 1;
            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const center = rect.top + rect.height / 2;
                const delta = (center - viewport / 2) / viewport;
                const offset = Math.max(-12, Math.min(12, -delta * 18));
                card.style.setProperty('--photo-parallax', `${offset}px`);
            });
            ticking = false;
        };

        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', updateParallax);
        updateParallax();
    }
}

// Плавная прокрутка для всего сайта
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Интерактивный сторилайн для страниц персон: раскрытие шагов хронологии
document.addEventListener('DOMContentLoaded', () => {
    const timelineItems = document.querySelectorAll('.timeline .timeline-item');
    if (timelineItems.length) {
        timelineItems.forEach(item => {
            item.addEventListener('click', () => {
                // по желанию — только один открытый
                const isActive = item.classList.contains('active');
                document.querySelectorAll('.timeline .timeline-item.active').forEach(openItem => {
                    openItem.classList.remove('active');
                });
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        });
    }
});

// Интерактив таймлайна для страниц персон: раскрытие с динамической высотой + прогресс + клавиатура
document.addEventListener('DOMContentLoaded', () => {
    const timelines = document.querySelectorAll('.timeline');

    timelines.forEach(timeline => {
        const items = timeline.querySelectorAll('.timeline-item');

        // Авто-раскрытие таймлайна при появлении в зоне видимости (без кликов)
        document.addEventListener('DOMContentLoaded', () => {
            const timelines = document.querySelectorAll('.timeline');
        
            timelines.forEach(timeline => {
                const items = timeline.querySelectorAll('.timeline-item');
        
                // Инициализация: всё свернуто
                items.forEach(item => {
                    const content = item.querySelector('.timeline-content');
                    if (content) {
                        content.style.maxHeight = '0px';
                        content.style.opacity = '0';
                    }
                });
        
                // Наблюдатель: раскрываем элементы по мере их появления в viewport
                const io = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        const item = entry.target;
                        const content = item.querySelector('.timeline-content');
        
                        if (entry.isIntersecting && content && !item.classList.contains('active')) {
                            item.classList.add('active');
                            content.style.maxHeight = content.scrollHeight + 'px';
                            content.style.opacity = '1';
                            updateTimelineProgress(timeline);
                        }
                    });
                }, { threshold: 0.25, rootMargin: '0px 0px -10% 0px' });
        
                items.forEach(item => io.observe(item));
                updateTimelineProgress(timeline);
            });
        
            function updateTimelineProgress(timeline) {
                const items = timeline.querySelectorAll('.timeline-item');
                const activeCount = timeline.querySelectorAll('.timeline-item.active').length;
                const progressBar = timeline.querySelector('.timeline-progress .progress-bar');
                if (progressBar && items.length) {
                    const pct = Math.round((activeCount / items.length) * 100);
                    progressBar.style.width = pct + '%';
                }
            }
        });

        updateTimelineProgress(timeline);
    });

    function toggleTimelineItem(item, timeline) {
        const content = item.querySelector('.timeline-content');
        const isActive = item.classList.contains('active');

        // Только один открытый элемент
        timeline.querySelectorAll('.timeline-item.active').forEach(openItem => {
            if (openItem !== item) {
                openItem.classList.remove('active');
                const openContent = openItem.querySelector('.timeline-content');
                if (openContent) openContent.style.maxHeight = '0px';
            }
        });

        if (isActive) {
            item.classList.remove('active');
            if (content) content.style.maxHeight = '0px';
        } else {
            item.classList.add('active');
            if (content) content.style.maxHeight = content.scrollHeight + 'px';
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        updateTimelineProgress(timeline);
    }

    function updateTimelineProgress(timeline) {
        const items = timeline.querySelectorAll('.timeline-item');
        const activeCount = timeline.querySelectorAll('.timeline-item.active').length;
        const progressBar = timeline.querySelector('.timeline-progress .progress-bar');
        if (progressBar && items.length) {
            const pct = Math.round((activeCount / items.length) * 100);
            progressBar.style.width = pct + '%';
        }
    }
});

// Анимация чисел в блоке "Ключевые проекты и цифры" (если на странице есть)
document.addEventListener('DOMContentLoaded', () => {
    const statValues = document.querySelectorAll('.projects-stats .stat-value');
    if (!statValues.length) return;

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.target || '0', 10);
                const suffix = el.dataset.suffix || '';

                // Если уже выставлено финальное значение (не "0"), анимация не нужна
                if (el.textContent.trim() !== '0') {
                    io.unobserve(el);
                    return;
                }

                const duration = 1200;
                const start = 0;
                const startTime = performance.now();

                function step(now) {
                    const progress = Math.min((now - startTime) / duration, 1);
                    const value = Math.round(start + (target - start) * progress);
                    el.textContent = value.toLocaleString('ru-RU') + suffix;
                    if (progress < 1) requestAnimationFrame(step);
                }

                requestAnimationFrame(step);
                io.unobserve(el);
            }
        });
    }, { threshold: 0.3 });

    statValues.forEach(el => io.observe(el));
});

// Переключатель кратко/подробно для биографии
document.addEventListener('DOMContentLoaded', () => {
    const toggles = document.querySelectorAll('.bio-toggle');
    if (!toggles.length) return;

    const getLang = () => localStorage.getItem('language') || document.documentElement.lang || 'ru';
    const getText = (key) => {
        try {
            return translations && translations[getLang()] && translations[getLang()][key]
                ? translations[getLang()][key]
                : key;
        } catch (e) {
            return key;
        }
    };

    toggles.forEach(btn => {
        const scope = btn.closest('.person-detail-info') || document;
        const extras = scope.querySelectorAll('.bio-extra');
        if (!extras.length) {
            btn.style.display = 'none';
            return;
        }

        const setState = (expanded) => {
            extras.forEach(p => p.classList.toggle('is-visible', expanded));
            btn.setAttribute('aria-expanded', String(expanded));
            btn.dataset.i18n = expanded ? 'bio-less' : 'bio-more';
            btn.textContent = getText(btn.dataset.i18n);
        };

        setState(false);

        btn.addEventListener('click', () => {
            const isOpen = extras[0].classList.contains('is-visible');
            setState(!isOpen);
        });
    });
});

// Кнопка "Наверх"
const backToTopBtn = document.getElementById('back-to-top');

if (backToTopBtn) {
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// УДАЛЕНО: логика главного сторилайна (главная страница)
// Теперь главной секции сторилайна нет

console.log('Сайт "Люди, изменившие мир" загружен!');
