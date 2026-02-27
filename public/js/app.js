/**
 * Главный файл приложения
 * Инициализация всех модулей
 */

class App {
    constructor() {
        this.navigation = null;
        this.fakeApiManager = null;
        this.webSocketChat = null;
        this.sseManager = null;
    }

    /**
     * Инициализация приложения
     */
    init() {
        console.log('='.repeat(50));
        console.log('🚀 Запуск приложения...');
        console.log('='.repeat(50));

        try {
            // Инициализация модулей
            this.initModules();

            // Добавление обработчиков глобальных событий
            this.setupGlobalHandlers();

            console.log('✅ Приложение успешно запущено!');
            console.log('='.repeat(50));

            // Показ приветственного сообщения
            this.showWelcomeMessage();

        } catch (error) {
            console.error('❌ Ошибка инициализации приложения:', error);
            alert('Ошибка запуска приложения. Проверьте консоль для подробностей.');
        }
    }

    /**
     * Инициализация всех модулей
     */
    initModules() {
        console.log('📦 Инициализация модулей...');

        // 1. Навигация
        if (typeof Navigation !== 'undefined') {
            this.navigation = new Navigation();
        } else {
            console.error('❌ Модуль Navigation не найден');
        }

        // 2. Fake API Manager
        if (typeof FakeApiManager !== 'undefined') {
            this.fakeApiManager = new FakeApiManager();
        } else {
            console.error('❌ Модуль FakeApiManager не найден');
        }

        // 3. WebSocket Chat
        if (typeof WebSocketChat !== 'undefined') {
            this.webSocketChat = new WebSocketChat();
        } else {
            console.error('❌ Модуль WebSocketChat не найден');
        }

        // 4. SSE Manager
        if (typeof SSEManager !== 'undefined') {
            this.sseManager = new SSEManager();
        } else {
            console.error('❌ Модуль SSEManager не найден');
        }

        console.log('✅ Все модули инициализированы');
    }

    /**
     * Настройка глобальных обработчиков
     */
    setupGlobalHandlers() {
        // Обработка ошибок
        window.addEventListener('error', (event) => {
            console.error('🛑 Глобальная ошибка:', event.error);
        });

        // Обработка необработанных промисов
        window.addEventListener('unhandledrejection', (event) => {
            console.error('🛑 Необработанное отклонение промиса:', event.reason);
        });

        // Обработка потери соединения с интернетом
        window.addEventListener('offline', () => {
            console.warn('⚠️ Соединение с интернетом потеряно');
            this.showNotification('⚠️ Нет соединения с интернетом', 'warning');
        });

        window.addEventListener('online', () => {
            console.log('✅ Соединение с интернетом восстановлено');
            this.showNotification('✅ Соединение восстановлено', 'success');
        });

        console.log('✅ Глобальные обработчики настроены');
    }

    /**
     * Показ приветственного сообщения
     */
    showWelcomeMessage() {
        console.log('%c👋 Добро пожаловать!', 'font-size: 20px; color: #3b82f6; font-weight: bold;');
        console.log('%cИспользуйте навигацию для переключения между секциями:', 'color: #64748b;');
        console.log('%c📊 Fake API - загрузка данных с JSONPlaceholder', 'color: #10b981;');
        console.log('%c💬 WebSocket - чат в реальном времени', 'color: #10b981;');
        console.log('%c📡 SSE - получение обновлений с сервера', 'color: #10b981;');
    }

    /**
     * Показ уведомления
     */
    showNotification(message, type = 'info') {
        // Простое уведомление в консоли
        const styles = {
            info: 'color: #3b82f6;',
            success: 'color: #10b981;',
            warning: 'color: #f59e0b;',
            error: 'color: #ef4444;'
        };
        console.log(`%c${message}`, styles[type] || styles.info);
    }

    /**
     * Получение информации о приложении
     */
    getInfo() {
        return {
            version: '1.0.0',
            modules: {
                navigation: !!this.navigation,
                fakeApi: !!this.fakeApiManager,
                webSocket: !!this.webSocketChat,
                sse: !!this.sseManager
            },
            status: 'running'
        };
    }
}

// Инициализация приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    app.init();

    // Добавление в глобальную область видимости для отладки
    window.app = app;
});