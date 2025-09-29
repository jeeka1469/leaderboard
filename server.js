const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/leaderboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/score', (req, res) => {
    res.sendFile(path.join(__dirname, 'add-score.html'));
});

// Media file routes
app.get('/assets/videos', (req, res) => {
    fs.readdir(path.join(__dirname, 'assets', 'videos'), (err, files) => {
        if (err) {
            console.error('Error reading videos directory:', err);
            res.json([]);
            return;
        }
        // Filter for video files
        const videos = files.filter(file => 
            file.endsWith('.mp4') || file.endsWith('.webm') || file.endsWith('.ogg')
        );
        res.json(videos);
    });
});

app.get('/assets/images', (req, res) => {
    fs.readdir(path.join(__dirname, 'assets', 'images'), (err, files) => {
        if (err) {
            console.error('Error reading images directory:', err);
            res.json([]);
            return;
        }
        // Filter for image files
        const images = files.filter(file => 
            file.endsWith('.jpg') || file.endsWith('.jpeg') || 
            file.endsWith('.png') || file.endsWith('.gif')
        );
        res.json(images);
    });
});

app.listen(port, () => {
    console.log(`Leaderboard app running at http://localhost:${port}`);
    console.log(`Place your video files in: ${path.join(__dirname, 'assets', 'videos')}`);
    console.log(`Place your image files in: ${path.join(__dirname, 'assets', 'images')}`);
});