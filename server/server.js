/**
 * Серверная часть приложения
 * Поддержка Express, Socket.io (WebSocket) и Server-Sent Events (SSE)
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

// Инициализация приложения
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Константы
const PORT = process.env.PORT || 3000;
const SSE_INTERVAL = 10000; // Интервал отправки SSE событий (10 секунд)

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Хранилище подключенных пользователей для WebSocket
const connectedUsers = new Map();

// Хранилище SSE клиентов
const sseClients = new Set();

// ============================================
// ОСНОВНЫЕ МАРШРУТЫ
// ============================================

/**
 * Главная страница
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

/**
 * Проверка здоровья сервера
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        connectedUsers: connectedUsers.size,
        sseClients: sseClients.size
    });
});

// ============================================
// SERVER-SENT EVENTS (SSE)
// ============================================

/**
 * SSE эндпоинт для отправки обновлений клиентам
 */
app.get('/api/events', (req, res) => {
    console.log('📡 Новое SSE подключение');

    // Настройка заголовков для SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Отправка начального сообщения
    res.write(`data: ${JSON.stringify({
        type: 'connected',
        message: 'Подключено к SSE серверу',
        timestamp: new Date().toISOString()
    })}\n\n`);

    // Добавление клиента в список
    const clientId = Date.now();
    const client = { id: clientId, res };
    sseClients.add(client);

    console.log(`✅ SSE клиент подключен. Всего клиентов: ${sseClients.size}`);

    // Обработка отключения клиента
    req.on('close', () => {
        console.log('❌ SSE клиент отключился');
        sseClients.delete(client);
        console.log(`Осталось SSE клиентов: ${sseClients.size}`);
    });
});

/**
 * Функция отправки SSE события всем подключенным клиентам
 */
function sendSSEToAll(data) {
    const message = `data: ${JSON.stringify(data)}\n\n`;
    
    sseClients.forEach(client => {
        try {
            client.res.write(message);
        } catch (error) {
            console.error('❌ Ошибка отправки SSE:', error);
            sseClients.delete(client);
        }
    });
}

/**
 * Генератор фейковых постов для SSE
 */
let postIdCounter = 1;

function generateRandomPost() {
    const titles = [
        'Новая функция в приложении',
        'Обновление системы безопасности',
        'Улучшение производительности',
        'Исправление критических ошибок',
        'Добавлена поддержка новых API',
        'Оптимизация базы данных',
        'Новый дизайн интерфейса',
        'Интеграция с внешними сервисами'
    ];

    const bodies = [
        'Мы рады сообщить о важных изменениях в нашем приложении.',
        'Команда разработчиков работала над улучшением функционала.',
        'Это обновление повысит стабильность и производительность.',
        'Пользователи заметят значительные улучшения в работе.',
        'Новые возможности доступны всем пользователям.',
        'Обновление было тщательно протестировано нашей командой.',
        'Мы продолжаем совершенствовать наш продукт.',
        'Спасибо за использование нашего приложения!'
    ];

    return {
        id: postIdCounter++,
        title: titles[Math.floor(Math.random() * titles.length)],
        body: bodies[Math.floor(Math.random() * bodies.length)],
        userId: Math.floor(Math.random() * 10) + 1,
        timestamp: new Date().toISOString()
    };
}

/**
 * Периодическая отправка новых постов через SSE
 */
setInterval(() => {
    if (sseClients.size > 0) {
        const post = generateRandomPost();
        console.log(`📨 Отправка SSE события: новый пост #${post.id}`);
        
        sendSSEToAll({
            type: 'new-post',
            message: 'Новый пост опубликован',
            post: post,
            timestamp: new Date().toISOString()
        });
    }
}, SSE_INTERVAL);

// ============================================
// WEBSOCKET (Socket.io)
// ============================================

/**
 * Обработка WebSocket подключений
 */
io.on('connection', (socket) => {
    console.log(`🔌 Новое WebSocket подключение: ${socket.id}`);

    /**
     * Регистрация пользователя в чате
     */
    socket.on('register', (username) => {
        console.log(`👤 Пользователь зарегистрирован: ${username}`);
        
        // Сохранение имени пользователя
        connectedUsers.set(socket.id, username);
        
        // Уведомление всех о новом пользователе
        socket.broadcast.emit('user-joined', username);
        
        // Отправка списка пользователей всем
        const usersList = Array.from(connectedUsers.values());
        io.emit('users-update', usersList);
        
        console.log(`Всего пользователей онлайн: ${connectedUsers.size}`);
    });

    /**
     * Обработка сообщений чата
     */
    socket.on('chat-message', (data) => {
        const username = connectedUsers.get(socket.id);
        
        if (!username) {
            console.warn('⚠️ Сообщение от незарегистрированного пользователя');
            return;
        }

        const messageData = {
            username: username,
            message: data.message,
            timestamp: new Date().toISOString()
        };

        console.log(`💬 Сообщение от ${username}: ${data.message}`);
        
        // Отправка сообщения всем подключенным клиентам
        io.emit('chat-message', messageData);
    });

    /**
     * Обработка отключения пользователя
     */
    socket.on('disconnect', () => {
        const username = connectedUsers.get(socket.id);
        
        if (username) {
            console.log(`❌ Пользователь отключился: ${username}`);
            
            // Удаление пользователя из списка
            connectedUsers.delete(socket.id);
            
            // Уведомление всех об уходе пользователя
            socket.broadcast.emit('user-left', username);
            
            // Обновление списка пользователей
            const usersList = Array.from(connectedUsers.values());
            io.emit('users-update', usersList);
            
            console.log(`Осталось пользователей онлайн: ${connectedUsers.size}`);
        }
    });

    /**
     * Обработка ошибок
     */
    socket.on('error', (error) => {
        console.error('❌ Ошибка WebSocket:', error);
    });
});

// ============================================
// ЗАПУСК СЕРВЕРА
// ============================================

server.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🚀 Сервер запущен!');
    console.log('='.repeat(60));
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`📡 SSE эндпоинт: http://localhost:${PORT}/api/events`);
    console.log(`💬 WebSocket: ws://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
    console.log('='.repeat(60));
    console.log('✅ Готов к работе!');
    console.log('='.repeat(60));
});

// ============================================
// ОБРАБОТКА ЗАВЕРШЕНИЯ
// ============================================

process.on('SIGTERM', () => {
    console.log('\n⚠️ Получен сигнал SIGTERM. Завершение работы...');
    server.close(() => {
        console.log('✅ Сервер остановлен');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n⚠️ Получен сигнал SIGINT. Завершение работы...');
    server.close(() => {
        console.log('✅ Сервер остановлен');
        process.exit(0);
    });
});