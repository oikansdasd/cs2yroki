// Извлечение ID видео из любой ссылки YouTube
function getYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

// Загрузка сохраненных пользователем видео
function getSavedVideos() {
    const data = localStorage.getItem('cs2_training_videos');
    return data ? JSON.parse(data) : [];
}

// Сохранение списка видео
function saveVideos(videos) {
    localStorage.setItem('cs2_training_videos', JSON.stringify(videos));
}

// Создание HTML-карточки видео
function createVideoCard(video, index) {
    const card = document.createElement('div');
    card.className = 'video-card';

    let mediaHtml = '';
    if (video.type === 'youtube') {
        mediaHtml = `<iframe src="https://www.youtube.com/embed/${video.src}" allowfullscreen></iframe>`;
    } else {
        mediaHtml = `<video controls preload="metadata"><source src="${video.src}" type="video/mp4">Ваш браузер не поддерживает видео.</video>`;
    }

    card.innerHTML = `
        <div class="video-wrapper">
            ${mediaHtml}
        </div>
        <div class="video-info">
            <h3>${escapeHtml(video.title)}</h3>
            <button class="btn-delete" onclick="deleteVideo(${index})">Удалить</button>
        </div>
    `;
    return card;
}

// Защита от некорректных символов в названии
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Отрисовка видео для текущей страницы
function renderPageVideos() {
    const container = document.getElementById('dynamic-videos');
    if (!container) return;

    const currentCategory = container.dataset.category;
    const videos = getSavedVideos();

    container.innerHTML = '';

    videos.forEach((video, index) => {
        // На главной показываем видео категории 'главная', на остальных — их категории
        if (video.category === currentCategory) {
            container.appendChild(createVideoCard(video, index));
        }
    });
}

// Удаление добавленного видео
function deleteVideo(index) {
    const videos = getSavedVideos();
    videos.splice(index, 1);
    saveVideos(videos);
    renderPageVideos();
}

// Обработка формы добавления видео
document.addEventListener('DOMContentLoaded', () => {
    renderPageVideos();

    const form = document.getElementById('add-video-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('video-title').value.trim();
        const url = document.getElementById('video-url').value.trim();
        const category = document.getElementById('video-category').value;

        const ytId = getYouTubeId(url);
        let newVideo = null;

        if (ytId) {
            newVideo = { title, type: 'youtube', src: ytId, category };
        } else if (url.endsWith('.mp4') || url.endsWith('.webm') || url.startsWith('http') || url.startsWith('./') || url.startsWith('../')) {
            newVideo = { title, type: 'mp4', src: url, category };
        } else {
            alert('Неверная ссылка! Вставьте ссылку на YouTube или путь/ссылку на .mp4 файл.');
            return;
        }

        const videos = getSavedVideos();
        videos.unshift(newVideo);
        saveVideos(videos);

        form.reset();
        renderPageVideos();
        alert(`Видео добавлено в раздел "${category}"!`);
    });
});