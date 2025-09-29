import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import './App.css';

// Leaderboard component
const LeaderboardTable = () => {
  const [scores, setScores] = useState([]);

  useEffect(() => {
    const savedScores = localStorage.getItem('leaderboardScores');
    if (savedScores) {
      setScores(JSON.parse(savedScores));
    }
  }, []);

  return (
    <div className="container anime-container">
      <h1 className="anime-title">Leaderboard</h1>
      
      <div className="navigation">
        <Link to="/score" className="nav-button anime-button">Add New Score</Link>
      </div>

      <div className="leaderboard anime-card">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Score</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score, index) => (
              <tr key={index} className="anime-row">
                <td>{index + 1}</td>
                <td>{score.name}</td>
                <td>{score.score}</td>
                <td>{score.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// AddScore component
const AddScore = () => {
  const [message, setMessage] = useState({ text: '', type: '' });
  const [lastScore, setLastScore] = useState(null);

  const addScore = () => {
    const nameInput = document.getElementById('playerName');
    const scoreInput = document.getElementById('score');
    
    const name = nameInput.value;
    const score = scoreInput.value;

    if (!name || !score) {
      showMessage('Please enter both name and score!', 'error');
      return;
    }

    const newScore = {
      name: name.trim(),
      score: parseInt(score),
      date: new Date().toLocaleDateString()
    };

    // Get existing scores
    const savedScores = localStorage.getItem('leaderboardScores');
    let scores = savedScores ? JSON.parse(savedScores) : [];
    
    // Add new score
    scores.push(newScore);
    scores.sort((a, b) => b.score - a.score);
    
    // Save to localStorage
    localStorage.setItem('leaderboardScores', JSON.stringify(scores));
    
    // Update UI
    showMessage('Score added successfully!');
    setLastScore(newScore);
    
    // Clear inputs
    nameInput.value = '';
    scoreInput.value = '';
    nameInput.focus();
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  return (
    <div className="container anime-container">
      <h1 className="anime-title">Add New Score</h1>
      
      {message.text && (
        <div className={`message ${message.type} anime-message`}>
          {message.text}
        </div>
      )}
      
      <div className="input-section">
        <input 
          type="text" 
          id="playerName" 
          placeholder="Player Name" 
          required 
          className="anime-input"
        />
        <input 
          type="number" 
          id="score" 
          placeholder="Score" 
          required 
          className="anime-input"
        />
        <button onClick={addScore} className="nav-button anime-button">
          Add Score
        </button>
      </div>

      {lastScore && (
        <div className="last-score anime-card">
          <h3 className="anime-subtitle">Last Added Score:</h3>
          <div>
            <strong>Player:</strong> {lastScore.name}<br />
            <strong>Score:</strong> {lastScore.score}<br />
            <strong>Date:</strong> {lastScore.date}
          </div>
        </div>
      )}

      <div className="navigation">
        <Link to="/leaderboard" className="nav-button anime-button">
          View Leaderboard
        </Link>
      </div>
    </div>
  );
};

// Main App component
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LeaderboardTable />} />
        <Route path="/leaderboard" element={<LeaderboardTable />} />
        <Route path="/score" element={<AddScore />} />
      </Routes>
    </Router>
  );
}

export default App;