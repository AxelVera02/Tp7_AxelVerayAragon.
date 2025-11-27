// Sistema de almacenamiento
const STORAGE_KEYS = {
    LIKES: 'socialhub_likes',
    COMMENTS: 'socialhub_comments',
    USER: 'socialhub_user'
};

// Funciones de almacenamiento
function saveLikes(likes) {
    try {
        const data = JSON.stringify(likes);
        localStorage.setItem(STORAGE_KEYS.LIKES, data);
    } catch (e) {
        console.error('Error guardando likes:', e);
    }
}

function loadLikes() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.LIKES);
        return data ? JSON.parse(data) : {};
    } catch (e) {
        console.error('Error cargando likes:', e);
        return {};
    }
}

function saveComments(comments) {
    try {
        const data = JSON.stringify(comments);
        localStorage.setItem(STORAGE_KEYS.COMMENTS, data);
    } catch (e) {
        console.error('Error guardando comentarios:', e);
    }
}

function loadComments() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.COMMENTS);
        return data ? JSON.parse(data) : {};
    } catch (e) {
        console.error('Error cargando comentarios:', e);
        return {};
    }
}

function saveUser(userData) {
    try {
        const data = JSON.stringify(userData);
        localStorage.setItem(STORAGE_KEYS.USER, data);
    } catch (e) {
        console.error('Error guardando usuario:', e);
    }
}

function loadUser() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.USER);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error cargando usuario:', e);
        return null;
    }
}

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    initWelcomeModal();
    initMobileMenu();
    initLikes();
    initCommentSections();
});

// Sistema de bienvenida
function initWelcomeModal() {
    const welcomeModal = document.getElementById('welcomeModal');
    const welcomeForm = document.getElementById('welcomeForm');
    const welcomeMessage = document.getElementById('welcomeMessage');
    
    if (!welcomeModal || !welcomeForm) return;
    
    const userData = loadUser();
    
    if (userData) {
        // Usuario ya registrado
        welcomeModal.classList.remove('active');
        if (welcomeMessage) {
            showWelcomeMessage(userData);
        }
    } else {
        // Mostrar modal para nuevo usuario
        welcomeModal.classList.add('active');
    }
    
    welcomeForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('user-name').value.trim();
        const lastname = document.getElementById('user-lastname').value.trim();
        
        if (name && lastname) {
            const userData = {
                name: name,
                lastname: lastname,
                registeredAt: new Date().toISOString()
            };
            
            saveUser(userData);
            welcomeModal.classList.remove('active');
            
            if (welcomeMessage) {
                showWelcomeMessage(userData);
            }
        }
    });
}

function showWelcomeMessage(userData) {
    const welcomeMessage = document.getElementById('welcomeMessage');
    if (!welcomeMessage) return;
    
    const greeting = getGreeting();
    welcomeMessage.innerHTML = `
        <h3>${greeting}, ${userData.name} ${userData.lastname}! 👋</h3>
    `;
    welcomeMessage.style.display = 'block';
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return '¡Buenos días';
    if (hour < 19) return '¡Buenas tardes';
    return '¡Buenas noches';
}

// Función para inicializar el menú móvil
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            
            const hamburgers = menuToggle.querySelectorAll('.hamburger');
            if (navMenu.classList.contains('active')) {
                hamburgers[0].style.transform = 'rotate(45deg) translateY(10px)';
                hamburgers[1].style.opacity = '0';
                hamburgers[2].style.transform = 'rotate(-45deg) translateY(-10px)';
            } else {
                hamburgers[0].style.transform = 'none';
                hamburgers[1].style.opacity = '1';
                hamburgers[2].style.transform = 'none';
            }
        });

        const navLinks = navMenu.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 768) {
                    navMenu.classList.remove('active');
                    const hamburgers = menuToggle.querySelectorAll('.hamburger');
                    hamburgers[0].style.transform = 'none';
                    hamburgers[1].style.opacity = '1';
                    hamburgers[2].style.transform = 'none';
                }
            });
        });
    }
}

// Sistema de Likes
function initLikes() {
    const likesData = loadLikes();
    const likeButtons = document.querySelectorAll('.like-btn');
    
    likeButtons.forEach(button => {
        const itemId = button.getAttribute('data-item');
        const baseCount = parseInt(button.getAttribute('data-count'));
        
        // Cargar estado guardado
        if (likesData[itemId]) {
            button.classList.add('liked');
            updateLikeCount(button, baseCount + 1);
        }
        
        button.addEventListener('click', function(e) {
            e.preventDefault();
            toggleLike(button, itemId, baseCount);
        });
    });
}

function toggleLike(button, itemId, baseCount) {
    const likesData = loadLikes();
    const isLiked = button.classList.contains('liked');
    
    if (isLiked) {
        button.classList.remove('liked');
        delete likesData[itemId];
        updateLikeCount(button, baseCount);
        animateButton(button, false);
    } else {
        button.classList.add('liked');
        likesData[itemId] = true;
        updateLikeCount(button, baseCount + 1);
        animateButton(button, true);
    }
    
    saveLikes(likesData);
}

function updateLikeCount(button, count) {
    const countElement = button.querySelector('.like-count');
    if (countElement) {
        countElement.textContent = count;
    }
}

function animateButton(button, isLiked) {
    const heartIcon = button.querySelector('.heart-icon');
    
    if (isLiked) {
        button.style.transform = 'scale(1.1)';
        heartIcon.style.transform = 'scale(1.3)';
        
        setTimeout(() => {
            button.style.transform = 'scale(1)';
            heartIcon.style.transform = 'scale(1)';
        }, 300);
    } else {
        button.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            button.style.transform = 'scale(1)';
        }, 200);
    }
}

// Sistema de Comentarios
function initCommentSections() {
    const commentForms = document.querySelectorAll('.comment-form');
    
    commentForms.forEach(form => {
        const postId = form.getAttribute('data-post-id');
        
        // Cargar comentarios existentes
        loadPostComments(postId);
        
        // Agregar evento al formulario
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            addComment(form, postId);
        });
    });
}

function addComment(form, postId) {
    const nameInput = form.querySelector('.comment-name');
    const textInput = form.querySelector('.comment-text');
    
    const name = nameInput.value.trim();
    const text = textInput.value.trim();
    
    if (!name || !text) {
        alert('Por favor, completa todos los campos');
        return;
    }
    
    // Crear objeto de comentario
    const comment = {
        id: Date.now(),
        name: name,
        text: text,
        timestamp: new Date().toISOString(),
        likes: 0
    };
    
    // Guardar comentario
    const allComments = loadComments();
    if (!allComments[postId]) {
        allComments[postId] = [];
    }
    allComments[postId].unshift(comment);
    saveComments(allComments);
    
    // Limpiar formulario
    nameInput.value = '';
    textInput.value = '';
    
    // Recargar comentarios
    loadPostComments(postId);
}

function loadPostComments(postId) {
    const commentsContainer = document.getElementById(`comments-${postId}`);
    if (!commentsContainer) return;
    
    const allComments = loadComments();
    const postComments = allComments[postId] || [];
    
    if (postComments.length === 0) {
        commentsContainer.innerHTML = '<p class="no-comments">No hay comentarios aún. ¡Sé el primero en comentar!</p>';
        return;
    }
    
    commentsContainer.innerHTML = '';
    
    postComments.forEach(comment => {
        const commentElement = createCommentElement(comment, postId);
        commentsContainer.appendChild(commentElement);
    });
}

function createCommentElement(comment, postId) {
    const div = document.createElement('div');
    div.className = 'user-comment';
    
    const timeAgo = getTimeAgo(comment.timestamp);
    const initials = comment.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    
    div.innerHTML = `
        <div class="comment-header">
            <div class="avatar avatar-user">${initials}</div>
            <div class="comment-info">
                <h4 class="comment-author">${escapeHtml(comment.name)}</h4>
                <p class="comment-time">${timeAgo}</p>
            </div>
        </div>
        <p class="user-comment-text">${escapeHtml(comment.text)}</p>
        <div class="comment-actions">
            <button class="comment-like-btn" data-comment-id="${comment.id}" data-post-id="${postId}">
                <span class="heart-icon">♥</span>
                <span class="like-count">${comment.likes}</span>
            </button>
            <button class="comment-delete-btn" data-comment-id="${comment.id}" data-post-id="${postId}">
                🗑️ Eliminar
            </button>
        </div>
    `;
    
    // Agregar eventos
    const likeBtn = div.querySelector('.comment-like-btn');
    const deleteBtn = div.querySelector('.comment-delete-btn');
    
    likeBtn.addEventListener('click', () => likeComment(comment.id, postId));
    deleteBtn.addEventListener('click', () => deleteComment(comment.id, postId));
    
    return div;
}

function likeComment(commentId, postId) {
    const allComments = loadComments();
    const postComments = allComments[postId];
    
    if (!postComments) return;
    
    const comment = postComments.find(c => c.id === commentId);
    if (comment) {
        comment.likes = (comment.likes || 0) + 1;
        saveComments(allComments);
        loadPostComments(postId);
    }
}

function deleteComment(commentId, postId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este comentario?')) {
        return;
    }
    
    const allComments = loadComments();
    const postComments = allComments[postId];
    
    if (!postComments) return;
    
    allComments[postId] = postComments.filter(c => c.id !== commentId);
    saveComments(allComments);
    loadPostComments(postId);
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Hace un momento';
    if (diffMins < 60) return `Hace ${diffMins} minuto${diffMins > 1 ? 's' : ''}`;
    if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
    return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Cerrar menú al hacer clic fuera
document.addEventListener('click', function(event) {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (menuToggle && navMenu) {
        const isClickInside = menuToggle.contains(event.target) || navMenu.contains(event.target);
        
        if (!isClickInside && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            const hamburgers = menuToggle.querySelectorAll('.hamburger');
            hamburgers[0].style.transform = 'none';
            hamburgers[1].style.opacity = '1';
            hamburgers[2].style.transform = 'none';
        }
    }
});

// Manejar resize de ventana
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        const navMenu = document.getElementById('navMenu');
        if (window.innerWidth > 768 && navMenu) {
            navMenu.classList.remove('active');
        }
    }, 250);
});