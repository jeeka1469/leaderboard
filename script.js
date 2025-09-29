class Leaderboard {
    constructor() {
        this.scores = [];
        this.loadScores();
    }

    getScores() {
        return this.scores;
    }

    loadScores() {
        const savedScores = localStorage.getItem('leaderboardScores');
        if (savedScores) {
            this.scores = JSON.parse(savedScores);
        }
    }
}

// Slideshow functionality
function initSlideshow() {
    let currentImageIndex = 0;
    const images = document.querySelectorAll('.slideshow-container img');
    
    if (images.length === 0) return;

    function showNextImage() {
        // Hide current image
        images[currentImageIndex].classList.remove('active');
        
        // Move to next image
        currentImageIndex = (currentImageIndex + 1) % images.length;
        
        // Show new image
        images[currentImageIndex].classList.add('active');
    }

    // Start the slideshow
    setInterval(showNextImage, 5000);
}

// Initialize leaderboard
const leaderboard = new Leaderboard();

// Function to update the leaderboard display
function updateLeaderboardDisplay() {
    const tbody = document.getElementById('leaderboardBody');
    const scores = leaderboard.getScores();
    
    // Clear current table
    tbody.innerHTML = '';
    
    // Add scores to table
    scores.forEach((score, index) => {
        const row = tbody.insertRow();
        row.className = 'anime-row';
        
        // Add rank
        const rankCell = row.insertCell();
        rankCell.textContent = index + 1;
        
        // Add name
        const nameCell = row.insertCell();
        nameCell.textContent = score.name;
        
        // Add score
        const scoreCell = row.insertCell();
        scoreCell.textContent = score.score;
    });
}

// Video and Slideshow Management
class MediaManager {
    constructor() {
        this.videoElement = document.getElementById('sideVideo');
        this.slideshowContainer = document.querySelector('.slideshow-container');
        this.currentImageIndex = 0;
        this.images = [];
        this.loadMedia();
    }

    loadMedia() {
        // Load video
        fetch('/assets/videos')
            .then(response => response.json())
            .then(videos => {
                if (videos.length > 0) {
                    const videoSource = document.createElement('source');
                    videoSource.src = `/assets/videos/${videos[0]}`;
                    videoSource.type = 'video/mp4';
                    this.videoElement.appendChild(videoSource);
                }
            })
            .catch(error => console.error('Error loading video:', error));

        // Load images
        fetch('/assets/images')
            .then(response => response.json())
            .then(images => {
                this.images = images;
                this.setupSlideshow();
            })
            .catch(error => console.error('Error loading images:', error));
    }

    setupSlideshow() {
        if (this.images.length === 0) return;

        // Create initial image elements
        this.images.forEach((image, index) => {
            const img = document.createElement('img');
            img.src = `/assets/images/${image}`;
            img.className = index === 0 ? 'active' : '';
            this.slideshowContainer.appendChild(img);
        });

        // Start slideshow
        setInterval(() => this.nextImage(), 5000);
    }

    nextImage() {
        const images = this.slideshowContainer.getElementsByTagName('img');
        images[this.currentImageIndex].classList.remove('active');
        
        this.currentImageIndex = (this.currentImageIndex + 1) % images.length;
        images[this.currentImageIndex].classList.add('active');
    }
}

// Initialize everything
const mediaManager = new MediaManager();
// Initial display update
updateLeaderboardDisplay();

// Start the slideshow
initSlideshow();