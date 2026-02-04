// Система переключения языка
let currentLanguage = localStorage.getItem('language') || 'ru';

// Установить язык
function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    document.documentElement.lang = lang;
    updatePageLanguage();
}

// Переключить язык
function toggleLanguage() {
    const newLang = currentLanguage === 'ru' ? 'en' : 'ru';
    setLanguage(newLang);
}

// Обновить язык на странице
function updatePageLanguage() {
    if (typeof translations === 'undefined') {
        console.error('Translations not loaded');
        return;
    }
    
    const t = translations[currentLanguage];
    if (!t) return;
    
    // Обновляем все элементы с data-i18n
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (t[key]) {
            if (element.tagName === 'INPUT' && element.type === 'submit') {
                element.value = t[key];
            } else if (element.tagName === 'A') {
                // Для ссылок обновляем текст, но сохраняем href
                element.textContent = t[key];
            } else {
                element.textContent = t[key];
            }
        }
    });
    
    // Обновляем кнопку переключения языка
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.textContent = currentLanguage === 'ru' ? 'EN' : 'RU';
    }
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    currentLanguage = localStorage.getItem('language') || 'ru';
    document.documentElement.lang = currentLanguage;
    
    // Добавляем обработчик для кнопки переключения языка
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
        langBtn.addEventListener('click', function(e) {
            e.preventDefault();
            toggleLanguage();
        });
    }
    
    updatePageLanguage();
});
