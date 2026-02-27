/**
 * Модуль Server-Sent Events (SSE)
 * Получение обновлений с сервера в реальном времени
 */

class SSEManager {
    constructor() {
        // Элементы DOM
        this.connectBtn = document.getElementById('sse-connect-btn');
        this.disconnectBtn = document.getElementById('sse-disconnect-btn');
        this.clearBtn = document.getElementById('sse-clear-btn');
        this.statusDiv = document.getElementById('sse-status');
        this.eventsDiv = document.getElementById('sse-events');

        // Состояние
        this.eventSource = null;
        this.isConnected = false;
        this.eventCount = 0;

        this.init();
    }

    /**
     * Инициализация модуля
     */
    init() {
        // Обработчики событий
        this.connectBtn.addEventListener('click', () => this.connect());
        this.disconnectBtn.addEventListener('click', () => this.disconnect());
        this.clearBtn.addEventListener('click', () => this.clearEvents());

        console.log('✅ SSE модуль инициализирован');
    }

    /**
     * Подключение к SSE
     */
    connect() {
        if (this.isConnected) {
            this.showStatus('⚠️ Уже подключено к SSE', 'warning');
            return;
        }

        try {
            this.showStatus('🔄 Подключение к SSE...', 'loading');
            
            // Создание EventSource для подключения к SSE эндпоинту
            this.eventSource = new EventSource('http://localhost:3000/api/events');

            // Обработчик успешного подключения
            this.eventSource.onopen = () => this.onOpen();

            // Обработчик получения сообщений
            this.eventSource.onmessage = (event) => this.onMessage(event);

            // Обработчик ошибок
            this.eventSource.onerror = (error) => this.onError(error);

            console.log('🔌 Подключение к SSE серверу...');

        } catch (error) {
            console.error('❌ Ошибка подключения к SSE:', error);
            this.showStatus('❌ Ошибка подключения', 'error');
        }
    }

    /**
     * Отключение от SSE
     */
    disconnect() {
        if (!this.isConnected || !this.eventSource) {
            this.showStatus('⚠️ Нет активного подключения', 'warning');
            return;
        }

        this.eventSource.close();
        this.eventSource = null;
        this.isConnected = false;

        this.updateButtons(false);
        this.showStatus('🔴 Отключено от SSE', 'error');
        this.addEvent('disconnected', 'Отключено от сервера', null);

        console.log('🔌 Отключено от SSE');
    }

    /**
     * Обработка успешного подключения
     */
    onOpen() {
        console.log('✅ Подключено к SSE серверу');
        this.isConnected = true;
        this.updateButtons(true);
        this.showStatus('🟢 Подключено к SSE. Ожидание обновлений...', 'success');
        
        // Автоматическое скрытие статуса через 3 секунды
        setTimeout(() => this.hideStatus(), 3000);
    }

    /**
     * Обработка полученного сообщения
     */
    onMessage(event) {
        try {
            const data = JSON.parse(event.data);
            console.log('📨 Получено SSE событие:', data);

            this.eventCount++;
            this.addEvent(data.type, data.message || 'Новое событие', data.post);

        } catch (error) {
            console.error('❌ Ошибка парсинга SSE данных:', error);
        }
    }

    /**
     * Обработка ошибки
     */
    onError(error) {
        console.error('❌ Ошибка SSE:', error);
        
        if (this.eventSource.readyState === EventSource.CLOSED) {
            this.isConnected = false;
            this.updateButtons(false);
            this.showStatus('❌ Соединение закрыто. Попробуйте переподключиться.', 'error');
            this.addEvent('error', 'Ошибка соединения', null);
        }
    }

    /**
     * Добавление события в список
     */
    addEvent(type, message, post = null) {
        const eventDiv = document.createElement('div');
        eventDiv.className = `sse-event ${type}`;

        const timestamp = new Date().toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        let content = `
            <div class="event-header">
                <span class="event-type">${this.getTypeLabel(type)}</span>
                <span class="event-time">${timestamp}</span>
            </div>
            <div class="event-content">
        `;

        if (post) {
            content += `
                <h4>📝 ${post.title}</h4>
                <p>${post.body}</p>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">
                    <strong>ID:</strong> ${post.id}
                </p>
            `;
        } else {
            content += `<p>${message}</p>`;
        }

        content += '</div>';
        eventDiv.innerHTML = content;

        // Добавление в начало списка (новые события сверху)
        this.eventsDiv.insertBefore(eventDiv, this.eventsDiv.firstChild);

        // Анимация появления
        setTimeout(() => {
            eventDiv.style.opacity = '1';
        }, 10);
    }

    /**
     * Получение метки типа события
     */
    getTypeLabel(type) {
        const labels = {
            'connected': '🟢 Подключено',
            'disconnected': '🔴 Отключено',
            'new-post': '📝 Новый пост',
            'error': '❌ Ошибка'
        };
        return labels[type] || type;
    }

    /**
     * Очистка списка событий
     */
    clearEvents() {
        this.eventsDiv.innerHTML = '';
        this.eventCount = 0;
        this.showStatus('🗑️ События очищены', 'success');
        setTimeout(() => this.hideStatus(), 2000);
        console.log('🗑️ События очищены');
    }

    /**
     * Обновление состояния кнопок
     */
    updateButtons(connected) {
        this.connectBtn.disabled = connected;
        this.disconnectBtn.disabled = !connected;
    }

    /**
     * Отображение статуса
     */
    showStatus(message, type = 'loading') {
        this.statusDiv.className = `status show ${type}`;
        this.statusDiv.textContent = message;
    }

    /**
     * Скрытие статуса
     */
    hideStatus() {
        this.statusDiv.classList.remove('show');
    }
}

// Экспорт для использования в других модулях
window.SSEManager = SSEManager;