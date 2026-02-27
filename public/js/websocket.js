/**
 * Модуль WebSocket чата
 * Использует Socket.io для обмена сообщениями в реальном времени
 */

class WebSocketChat {
    constructor() {
        // Элементы DOM
        this.loginForm = document.getElementById('login-form');
        this.chatInterface = document.getElementById('chat-interface');
        this.usernameInput = document.getElementById('username-input');
        this.joinBtn = document.getElementById('join-chat-btn');
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-message-btn');
        this.chatMessages = document.getElementById('chat-messages');
        this.wsStatus = document.getElementById('ws-status');
        this.onlineCount = document.getElementById('online-count');
        this.usersList = document.getElementById('users-list');

        // Состояние
        this.socket = null;
        this.username = null;
        this.isConnected = false;

        this.init();
    }

    /**
     * Инициализация модуля
     */
    init() {
        // Обработчики событий
        this.joinBtn.addEventListener('click', () => this.joinChat());
        this.usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinChat();
        });

        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        console.log('✅ WebSocket чат модуль инициализирован');
    }

    /**
     * Подключение к чату
     */
    joinChat() {
        const username = this.usernameInput.value.trim();

        if (!username) {
            alert('Пожалуйста, введите ваше имя!');
            return;
        }

        this.username = username;
        this.connectToServer();
    }

    /**
     * Подключение к WebSocket серверу
     */
    connectToServer() {
        try {
            // Подключение к Socket.io серверу
            this.socket = io('http://localhost:3000', {
                transports: ['websocket', 'polling']
            });

            // Обработчики событий Socket.io
            this.socket.on('connect', () => this.onConnect());
            this.socket.on('disconnect', () => this.onDisconnect());
            this.socket.on('chat-message', (data) => this.onMessage(data));
            this.socket.on('user-joined', (username) => this.onUserJoined(username));
            this.socket.on('user-left', (username) => this.onUserLeft(username));
            this.socket.on('users-update', (users) => this.updateUsersList(users));
            this.socket.on('connect_error', (error) => this.onError(error));

            console.log('🔌 Подключение к WebSocket серверу...');

        } catch (error) {
            console.error('❌ Ошибка подключения:', error);
            alert('Ошибка подключения к серверу. Проверьте, что сервер запущен.');
        }
    }

    /**
     * Обработка успешного подключения
     */
    onConnect() {
        console.log('✅ Подключено к WebSocket серверу');
        this.isConnected = true;

        // Регистрация пользователя
        this.socket.emit('register', this.username);

        // Переключение интерфейса
        this.loginForm.style.display = 'none';
        this.chatInterface.style.display = 'flex';

        // Обновление статуса
        this.updateStatus('🟢 Подключено');

        // Системное сообщение
        this.addSystemMessage(`Добро пожаловать в чат, ${this.username}!`);
    }

    /**
     * Обработка отключения
     */
    onDisconnect() {
        console.log('❌ Отключено от WebSocket сервера');
        this.isConnected = false;
        this.updateStatus('🔴 Отключено');
        this.addSystemMessage('Соединение потеряно. Попытка переподключения...');
    }

    /**
     * Обработка ошибки подключения
     */
    onError(error) {
        console.error('❌ Ошибка WebSocket:', error);
        this.updateStatus('🔴 Ошибка подключения');
        this.addSystemMessage('Ошибка подключения. Убедитесь, что сервер запущен.');
    }

    /**
     * Отправка сообщения
     */
    sendMessage() {
        const message = this.messageInput.value.trim();

        if (!message) return;

        if (!this.isConnected) {
            alert('Нет соединения с сервером!');
            return;
        }

        // Отправка сообщения на сервер
        this.socket.emit('chat-message', { message });

        // Очистка поля ввода
        this.messageInput.value = '';
        this.messageInput.focus();
    }

    /**
     * Обработка полученного сообщения
     */
    onMessage(data) {
        const isOwn = data.username === this.username;
        this.addMessage(data.username, data.message, data.timestamp, isOwn);
    }

    /**
     * Обработка входа пользователя
     */
    onUserJoined(username) {
        this.addSystemMessage(`${username} присоединился к чату`);
    }

    /**
     * Обработка выхода пользователя
     */
    onUserLeft(username) {
        this.addSystemMessage(`${username} покинул чат`);
    }

    /**
     * Обновление списка пользователей
     */
    updateUsersList(users) {
        this.onlineCount.textContent = users.length;
        this.usersList.innerHTML = '';

        users.forEach(user => {
            const userBadge = document.createElement('span');
            userBadge.className = 'user-badge';
            userBadge.textContent = user;
            this.usersList.appendChild(userBadge);
        });
    }

    /**
     * Добавление сообщения в чат
     */
    addMessage(username, message, timestamp, isOwn = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isOwn ? 'own' : 'other'}`;

        const time = new Date(timestamp).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
        });

        messageDiv.innerHTML = `
            <div class="message-header">
                <span class="message-username">${username}</span>
                <span class="message-time">${time}</span>
            </div>
            <div class="message-content">${this.escapeHtml(message)}</div>
        `;

        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    /**
     * Добавление системного сообщения
     */
    addSystemMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message system';
        messageDiv.textContent = message;
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    /**
     * Обновление статуса подключения
     */
    updateStatus(status) {
        this.wsStatus.textContent = status;
    }

    /**
     * Прокрутка вниз
     */
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    /**
     * Экранирование HTML
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Экспорт для использования в других модулях
window.WebSocketChat = WebSocketChat;