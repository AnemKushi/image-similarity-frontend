import React, { useState, useEffect } from "react";
import { FaGoogle, FaGithub } from "react-icons/fa";
import "./App.css";

const App = () => {
  const [selectedOption, setSelectedOption] = useState("home");
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [resultImages, setResultImages] = useState([]);
  const [image1, setImage1] = useState(null);
  const [image2, setImage2] = useState(null);
  const [similarityScore, setSimilarityScore] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({ name: '', email: '', password: '' });


  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      setIsLoggedIn(true);
      // Optionally, decode token to get user info, but for simplicity, just set logged in
    }
  }, []);

  const handleOptionChange = (option) => {
    setSelectedOption(option);
    setResultImages([]);
    setSimilarityScore(null);
  };

  const handleLogin = async () => {
    try {
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('access_token', data.access_token);
        setIsLoggedIn(true);
        setShowLogin(false);
        setLoginData({ email: '', password: '' });
        alert('Login successful!');
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Login failed');
    }
  };

  const handleSignup = async () => {
    try {
      const response = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData),
      });
      const data = await response.json();
      if (response.ok) {
        alert('Signup successful! Please login.');
        setShowSignup(false);
        setSignupData({ name: '', email: '', password: '' });
      } else {
        alert(data.error || 'Signup failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Signup failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    setIsLoggedIn(false);
  };



  const handleGetSimilarImage = async () => {
    if (!uploadedImage) {
      alert("Please upload an image first!");
      return;
    }

    const formData = new FormData();
    formData.append('image', document.querySelector('.upload-input').files[0]);

    try {
      const response = await fetch('http://localhost:5000/compare', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setResultImages(data.results.map(result => `http://localhost:5000/dataset/${data.classified_as}/${result.filename}`));
        // Removed searchHistory update
      } else {
        alert(data.error || 'Error fetching similar images');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to fetch similar image');
    }
  };

  const handleGetScore = async () => {
    if (!image1 || !image2) {
      alert("Please upload two images to compare!");
      return;
    }

    const formData = new FormData();
    formData.append('file1', document.querySelectorAll('.upload-pair input')[0].files[0]);
    formData.append('file2', document.querySelectorAll('.upload-pair input')[1].files[0]);

    try {
      const response = await fetch('http://localhost:5000/similarity', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setSimilarityScore(data.similarity_score);
      } else {
        alert(data.error || 'Error computing similarity');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to compute similarity');
    }
  };

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <img src="./images/logo.png" alt="Lookalike Finder Logo" className="logo-img" />
         <h1 className="logo-title">Lookalike Finder</h1>
        </div>

        <div className="auth-buttons">
          {isLoggedIn ? (
            <button className="btn logout-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <button className="btn login-btn" onClick={() => setShowLogin(true)}>
                Login
              </button>
              <button className="btn signup-btn" onClick={() => setShowSignup(true)}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      <div className="content-wrapper">
        {/* Sidebar */}
        <aside className="sidebar">
          <h3>Options</h3>
          <ul>
            <li
              className={selectedOption === "home" ? "active" : ""}
              onClick={() => handleOptionChange("home")}
            >
              Home
            </li>
            <li
              className={selectedOption === "similar" ? "active" : ""}
              onClick={() => handleOptionChange("similar")}
            >
              Find Similar Image
            </li>
            <li
              className={selectedOption === "score" ? "active" : ""}
              onClick={() => handleOptionChange("score")}
            >
              Similarity Score
            </li>
          </ul>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {selectedOption === "home" && (
            <div className="welcome-section">
              <h1>Find Your Lookalike Instantly</h1>
              <p>
                Upload an image and let our AI find your best matches or compare
                two photos for similarity.
              </p>
              <img
                src="./images/img1.jpg"
                alt="AI scanning face"
                className="hero-img"
              />
            </div>
          )}

          {selectedOption === "similar" && (
            <div className="similar-section">
              <h2>Find Similar Images</h2>
              <p>Upload a photo to find your lookalike from the dataset.</p>
              <input
                type="file"
                accept="image/*"
                className="upload-input"
                onChange={(e) =>
                  setUploadedImage(URL.createObjectURL(e.target.files[0]))
                }
              />
              <button className="btn get-btn" onClick={handleGetSimilarImage}>
                Get Result
              </button>

              {uploadedImage && (
                <div className="preview">
                  <h3>Your Uploaded Image</h3>
                  <img src={uploadedImage} alt="Uploaded" />
                </div>
              )}

              {resultImages.length > 0 ? (
                <div className="result-section">
                  <h3>Top Similar Images</h3>
                  <div className="results-grid">
                    {resultImages.map((imgSrc, index) => (
                      <img key={index} src={imgSrc} alt={`Similar ${index + 1}`} />
                    ))}
                  </div>
                </div>
              ) : uploadedImage && (
                <div className="result-section">
                  <h3>No Similar Images Found</h3>
                  <p>The uploaded image does not appear to be similar to any images in the dataset.</p>
                </div>
              )}
            </div>
          )}

          {selectedOption === "score" && (
            <div className="score-section">
              <h2>Check Similarity Score</h2>
              <p>Upload two images to compare the similarity score.</p>
              <div className="upload-pair">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage1(URL.createObjectURL(e.target.files[0]))}
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage2(URL.createObjectURL(e.target.files[0]))}
                />
              </div>
              <button className="btn get-btn" onClick={handleGetScore}>
                Get Result
              </button>

              <div className="preview-pair">
                {image1 && <img src={image1} alt="Image 1" />}
                {image2 && <img src={image2} alt="Image 2" />}
              </div>

              {similarityScore !== null && (
                <div className="result-section score-dashboard">
                  <h3>Similarity Score</h3>
                  <p className="score-value">{similarityScore}%</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

  
      {/* Footer */}
<footer className="footer">
  <div className="footer-links">
    <a href="#">About</a> | <a href="#">Contact</a> | <a href="#">Privacy Policy</a>
  </div>
  <div className="footer-social">
    <a href="https://github.com" target="_blank" rel="noopener noreferrer">
      <FaGithub />
    </a>
    <a href="https://google.com" target="_blank" rel="noopener noreferrer">
      <FaGoogle />
    </a>
  </div>
  <p>© 2025 Lookalike Finder. All Rights Reserved.</p>
</footer>


      {/* Login Modal */}
      {showLogin && (
        <div className="modal-overlay" onClick={() => setShowLogin(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-icon" onClick={() => setShowLogin(false)}>×</button>
            <h2>Login</h2>
            <input
              type="email"
              placeholder="Email"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
            />
            <button className="btn login-btn" onClick={handleLogin}>Login</button>

            <p className="social-text">Or login with:</p>
            <div className="social-buttons">
              <button className="btn social google">
                <FaGoogle /> Google
              </button>
              <button className="btn social github">
                <FaGithub /> GitHub
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Signup Modal */}
      {showSignup && (
        <div className="modal-overlay" onClick={() => setShowSignup(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-icon" onClick={() => setShowSignup(false)}>×</button>
            <h2>Sign Up</h2>
            <input
              type="text"
              placeholder="Name"
              value={signupData.name}
              onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              value={signupData.email}
              onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              value={signupData.password}
              onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
            />
            <button className="btn signup-btn" onClick={handleSignup}>Sign Up</button>

            <p className="social-text">Or sign up with:</p>
            <div className="social-buttons">
              <button className="btn social google">
                <FaGoogle /> Google
              </button>
              <button className="btn social github">
                <FaGithub /> GitHub
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
