// Blog Management System
let allPosts = [];
let currentView = 'home';
let selectedPost = null;

// Function to initialize blog
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    loadPosts();
    setupEventListeners();
});

// Fuction to create particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        // Give it random size between 20px and 80px
        const size = Math.random() * 60 + 20;
        particle.style.width = `${size}px`;
        particle.style.width = `${size}px`;

        // Random position
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.left = `${Math.random() * 100}%`;

        // Random animation delay and duration
        particle.style.animationDelay = `${Math.random() * 15}s`;
        particle.style.animationDuration = `${Math.random() * 10 + 10}s`;

        particlesContainer.appendChild(particle);
    }
}

// Function to load posts from JSON file
async function loadPosts() {
    try {
        console.log('📥 Starting to fetch posts...');
        const response = await fetch('posts.json');
        
        if (!response.ok) {
            throw new Error('Failed to load posts.json');
        }
        
        console.log('✅ Fetch successful');
        
        // ADD THIS - Check raw response
        const text = await response.text();
        console.log('📄 Raw response:', text);
        
        // Parse the text manually
        allPosts = JSON.parse(text);
        console.log('✅ Parsed posts:', allPosts);
        console.log('📊 Number of posts:', allPosts.length);
        
        // Sort posts by date (newest first)
        allPosts.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderHomePage();
    } catch (error) {
        console.error('❌ Error loading posts:', error);
        displayError();
    }
}

// Function to render home page
function renderHomePage(filteredPosts = null) {
    const posts = filteredPosts || allPosts;
    const mainContent = document.getElementById('postsContainer');

    if (posts.length === 0) {
        mainContent.innerHTML = `
            <div class="no-results">
                <h2>No posts found</h2>
                <p>Try a different search term or check back later for new content.</p>
            </div>
        `;
        return;
    }

    // Generate HTML for each post card
    const postsHTML = posts.map((post, index) => `
        <article class="post-card" onclick="openPost(${post.id})" style="animation-delay: ${index * 0.1}s">
            <div class="post-meta">
                <span class="post-category">${post.category}</span>
                <span>${formatDate(post.date)}</span>
            </div>
            <h2 class="post-title">${post.title}</h2>
            <p class="post-preview">${post.preview}</p>
            <div class="post-tags">
                ${post.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
            </div>
        </article>
    `).join('');

    mainContent.innerHTML = `<div class="posts-grid">${postsHTML}</div>`;
    currentView = 'home';
}

// Function to render single post page
function renderPostPage(post) {
    const mainContent = document.getElementById('postsContainer');

    mainContent.innerHTML = `
        <div class="post-view">
            <button class="back-button" onclick="goHome()">
                ← Back to all posts
            </button>
            
            <div class="post-header">
                <h1 class="post-full-title">${post.title}</h1>
                <div class="post-full-meta">
                    <span>${formatDate(post.date)}</span>
                    <span>•</span>
                    <span>By ${post.author}</span>
                    <span>•</span>
                    <span>${post.category}</span>
            </div>
        </div>
        
        <div class="post-content">
            ${post.content}
        </div>
        
        <div class="post-tags style="margin-top: 2rem;">
            ${post.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
        </div>
        `;
        
        currentView = 'post';
        selectedPost = post;
        window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Navigation Functions
function openPost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (post) {
        renderPostPage(post);
    } else {
        console.error(`Post with ID ${postId} not found`);
    }
}

function goHome() {
    renderHomePage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Function to handle search
function handleSearch(query) {
    const searchTerm = query.toLowerCase().trim();

    // If search is empty, show all posts
    if (!searchTerm) {
        renderHomePage()
        return;
    }

    // Filter posts by search term
    const filtered = allPosts.filter(post => {
        return post.title.toLowerCase().includes(searchTerm) ||
                post.preview.toLowerCase().includes(searchTerm) ||
                post.category.toLowerCase().includes(searchTerm) ||
                post.author.toLowerCase().includes(searchTerm) ||
                post.tags.some(tag => tag.toLowerCase().includes(searchTerm));
    });

    renderHomePage(filtered);
}

// Event Listeners
function setupEventListeners() {
    // Search bar - real-time search as you type
    const searchBar = document.getElementById('searchBar');
    searchBar.addEventListener('input', (e) => {
        if (currentView === 'home') {
            handleSearch(e.target.value);
        }
    });

    // Search button - manual search
    const searchButton = document.getElementById('searchButton');
    searchButton.addEventListener('click', () => {
        if (currentView === 'home') {
            handleSearch(searchBar.value);

            searchBar.value = '';
        }
    });

    searchBar.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && currentView === 'home') {
            handleSearch(searchBar.value);
        }
    })

    // Profile picture click - navigate to home
    const profilePic = document.getElementById('profilePic');
    profilePic.addEventListener('click', goHome);
}

// Utility Functions
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function displayError() {
    const mainContent = document.getElementById('postsContainer');
    mainContent.innerHTML = `
        <div class="no-results">
            <h2>Error loading posts</h2>
            <p>Could not load posts.json. Please make sure:</p>
            <ul style="text-align: left; max-width: 500px; margin: 1rem auto;">
                <li>The posts.json file exists in the same directory as index.html</li>
                <li>The JSON is properly formatted</li>
                <li>Youre running the site through a web server (not opening the HTML file directly)</li>
            </ul>
        </div>
    `;
}

// Make function globally accessible
window.openPost = openPost;
window.goHome = goHome;