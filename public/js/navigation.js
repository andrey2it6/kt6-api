/**
 * Модуль навигации
 * Управляет переключением между секциями приложения
 */

class Navigation {
    constructor() {
        this.navButtons = document.querySelectorAll('.nav-btn');
        this.sections = document.querySelectorAll('.section');
        this.init();
    }

    /**
     * Инициализация навигации
     */
    init() {
        this.navButtons.forEach(button => {
            button.addEventListener('click', (e) => this.handleNavClick(e));
        });
        
        console.log('✅ Навигация инициализирована');
    }

    /**
     * Обработка клика по кнопке навигации
     * @param {Event} e - Событие клика
     */
    handleNavClick(e) {
        const targetSection = e.target.dataset.section;
        
        if (!targetSection) return;
        
        // Удаление активного класса со всех кнопок
        this.navButtons.forEach(btn => btn.classList.remove('active'));
        
        // Добавление активного класса к текущей кнопке
        e.target.classList.add('active');
        
        // Скрытие всех секций
        this.sections.forEach(section => section.classList.remove('active'));
        
        // Показ выбранной секции
        const activeSection = document.getElementById(targetSection);
        if (activeSection) {
            activeSection.classList.add('active');
            console.log(`📍 Переключено на секцию: ${targetSection}`);
        }
    }

    /**
     * Программное переключение на секцию
     * @param {string} sectionId - ID секции
     */
    switchTo(sectionId) {
        const button = document.querySelector(`[data-section="${sectionId}"]`);
        if (button) {
            button.click();
        }
    }
}

// Экспорт для использования в других модулях
window.Navigation = Navigation;