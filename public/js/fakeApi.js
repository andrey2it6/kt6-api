/**
 * Модуль для работы с Fake API (JSONPlaceholder)
 * Использует Fetch API для загрузки данных
 */

class FakeApiManager {
    constructor() {
        this.baseUrl = 'https://jsonplaceholder.typicode.com';
        this.loadBtn = document.getElementById('load-data-btn');
        this.resourceSelect = document.getElementById('resource-select');
        this.limitSelect = document.getElementById('limit-select');
        this.statusDiv = document.getElementById('api-status');
        this.resultsDiv = document.getElementById('api-results');
        this.init();
    }

    /**
     * Инициализация модуля
     */
    init() {
        this.loadBtn.addEventListener('click', () => this.loadData());
        console.log('✅ Fake API модуль инициализирован');
    }

    /**
     * Отображение статуса
     * @param {string} message - Сообщение
     * @param {string} type - Тип (loading, success, error)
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

    /**
     * Загрузка данных с API
     */
    async loadData() {
        const resource = this.resourceSelect.value;
        const limit = parseInt(this.limitSelect.value);

        try {
            // Отображение статуса загрузки
            this.showStatus(`🔄 Загрузка ${resource}...`, 'loading');
            this.resultsDiv.innerHTML = '';
            this.loadBtn.disabled = true;

            // Выполнение запроса
            const url = `${this.baseUrl}/${resource}`;
            console.log(`🔍 Запрос к: ${url}`);

            const response = await fetch(url);

            // Проверка ответа
            if (!response.ok) {
                throw new Error(`HTTP ошибка! Статус: ${response.status}`);
            }

            // Парсинг JSON
            const data = await response.json();
            
            // Ограничение количества результатов
            const limitedData = data.slice(0, limit);

            console.log(`✅ Загружено ${limitedData.length} элементов`);

            // Отображение результатов
            this.displayResults(limitedData, resource);
            this.showStatus(`✅ Успешно загружено ${limitedData.length} ${resource}`, 'success');

            // Автоматическое скрытие статуса через 3 секунды
            setTimeout(() => this.hideStatus(), 3000);

        } catch (error) {
            console.error('❌ Ошибка при загрузке:', error);
            this.showStatus(`❌ Ошибка: ${error.message}`, 'error');
            this.resultsDiv.innerHTML = `
                <div class="result-item">
                    <h3>❌ Ошибка загрузки</h3>
                    <p>${error.message}</p>
                    <p><strong>Совет:</strong> Проверьте подключение к интернету или попробуйте позже.</p>
                </div>
            `;
        } finally {
            this.loadBtn.disabled = false;
        }
    }

    /**
     * Отображение результатов
     * @param {Array} data - Массив данных
     * @param {string} resource - Тип ресурса
     */
    displayResults(data, resource) {
        this.resultsDiv.innerHTML = '';

        data.forEach(item => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';

            // Разный формат для разных ресурсов
            switch (resource) {
                case 'users':
                    resultItem.innerHTML = this.formatUser(item);
                    break;
                case 'posts':
                    resultItem.innerHTML = this.formatPost(item);
                    break;
                case 'comments':
                    resultItem.innerHTML = this.formatComment(item);
                    break;
                case 'albums':
                    resultItem.innerHTML = this.formatAlbum(item);
                    break;
                case 'photos':
                    resultItem.innerHTML = this.formatPhoto(item);
                    break;
                case 'todos':
                    resultItem.innerHTML = this.formatTodo(item);
                    break;
                default:
                    resultItem.innerHTML = `<pre>${JSON.stringify(item, null, 2)}</pre>`;
            }

            this.resultsDiv.appendChild(resultItem);
        });
    }

    /**
     * Форматирование пользователя
     */
    formatUser(user) {
        return `
            <h3>👤 ${user.name}</h3>
            <p><strong>Username:</strong> ${user.username}</p>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Телефон:</strong> ${user.phone}</p>
            <p><strong>Вебсайт:</strong> ${user.website}</p>
            <p><strong>Компания:</strong> ${user.company.name}</p>
            <p><strong>Город:</strong> ${user.address.city}</p>
        `;
    }

    /**
     * Форматирование поста
     */
    formatPost(post) {
        return `
            <h3>📝 ${post.title}</h3>
            <p><strong>ID:</strong> ${post.id} | <strong>User ID:</strong> ${post.userId}</p>
            <p>${post.body}</p>
        `;
    }

    /**
     * Форматирование комментария
     */
    formatComment(comment) {
        return `
            <h3>💬 ${comment.name}</h3>
            <p><strong>Email:</strong> ${comment.email}</p>
            <p><strong>Post ID:</strong> ${comment.postId}</p>
            <p>${comment.body}</p>
        `;
    }

    /**
     * Форматирование альбома
     */
    formatAlbum(album) {
        return `
            <h3>📷 ${album.title}</h3>
            <p><strong>ID:</strong> ${album.id} | <strong>User ID:</strong> ${album.userId}</p>
        `;
    }

    /**
     * Форматирование фотографии
     */
    formatPhoto(photo) {
        return `
            <h3>🖼️ ${photo.title}</h3>
            <p><strong>Album ID:</strong> ${photo.albumId}</p>
            <img src="${photo.thumbnailUrl}" alt="${photo.title}" style="border-radius: 8px; margin-top: 10px;">
        `;
    }

    /**
     * Форматирование задачи
     */
    formatTodo(todo) {
        const status = todo.completed ? '✅ Выполнено' : '⏳ В процессе';
        const statusColor = todo.completed ? 'var(--success-color)' : 'var(--warning-color)';
        
        return `
            <h3>${todo.title}</h3>
            <p><strong>ID:</strong> ${todo.id} | <strong>User ID:</strong> ${todo.userId}</p>
            <p style="color: ${statusColor}; font-weight: 600;">${status}</p>
        `;
    }
}

// Экспорт для использования в других модулях
window.FakeApiManager = FakeApiManager;