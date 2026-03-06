import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useSearchParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { db } from './firebase'; // This now matches your export!
import { ref, onValue } from 'firebase/database';
import './App.css';

// --- COMPONENTS ---

const Navbar = () => {
  const location = useLocation();
  return (
    <nav className="navbar">
      <div className="nav-links">
        <Link to="/" className={location.pathname === "/" ? "active" : ""}>Home</Link>
        <Link to="/check" className={location.pathname === "/check" ? "active" : ""}>Check</Link>
        <Link to="/details" className={location.pathname.startsWith("/details") ? "active" : ""}>Details</Link>
        <Link to="/about" className={location.pathname === "/about" ? "active" : ""}>About us</Link>
      </div>
    </nav>
  );
};

export default function App() {
  // Initialize with the exact keys from your screenshot
  const [babyData, setBabyData] = useState({ 
    temperature: 0, 
    humidity: 0, 
    bpm: 0,
    fan: false,
    heater: false,
    status: "LOADING..."
  });

  useEffect(() => {
    // Correct path from your Firebase screenshot
    const statsRef = ref(db, 'incubatorV2/liveData'); 
    
    const unsubscribe = onValue(statsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setBabyData(data); 
      }
    }, (error) => {
      console.error("Firebase Error:", error);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <div className="app-main">
        <img src="/cloud1.png" className="cloud-icon cloud-tr" alt="" />
        <img src="/cloud2.png" className="cloud-icon cloud-bl" alt="" />
        
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/check" element={<Check data={babyData} />} />
          <Route path="/details" element={<Details data={babyData} />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </Router>
  );
}

const Home = () => (
  <div className="home-hero">
    <div className="hero-left">
      <img src="/logo-text.png" alt="CloudCrib" className="home-logo-img" />
      <p>Welcome to CloudCrib interface</p>
      <div className="home-text-card">
        <p>Real-time monitoring of the incubator’s internal conditions and the baby’s vital parameters.</p>
      </div>
      <Link to="/check" className="btn-primary">Check the baby →</Link>
    </div>
    <div className="hero-right">
      <div className="image-frame">
        <img src="/baby-incubator.png" alt="Baby" className="baby-side-img" />
        <img src="/cloud3.png" className="baby-cloud bc-right" alt="" />
      </div>
    </div>
  </div>
);

const Check = ({ data }) => (
  <div className="page-wrapper">
    <div className="center-logo"><img src="/logo-text.png" className="large-sub-logo" alt="Logo" /></div>
    
    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
      <div className={`status-pill ${data?.status === 'NORMAL' ? 'safe' : 'danger'}`}>
        {data?.status === 'NORMAL' ? '✅ Everything is Okay' : '⚠️ System Check Required'}
      </div>
    </div>

    <div className="stat-grid">
      <div className="glass-card stat-item">
        <img src="/temp-icon.svg" className="stat-icon" alt="Temp" />
        <h3>Temperature</h3>
        <div className="stat-val">{data?.temperature ?? 0} °C</div>
        <Link to="/details?type=temp" className="link-text">Details</Link>
      </div>
      <div className="glass-card stat-item">
        <img src="/humidity-icon.svg" className="stat-icon" alt="Hum" />
        <h3>Humidity</h3>
        <div className="stat-val">{data?.humidity ?? 0} %</div>
        <Link to="/details?type=hum" className="link-text">Details</Link>
      </div>
      <div className="glass-card stat-item">
        <img src="/heart-icon.svg" className="stat-icon" alt="Heart" />
        <h3>Heart rate</h3>
        <div className="stat-val">{data?.bpm ?? 0} BPM</div>
        <Link to="/details?type=heart" className="link-text">Details</Link>
      </div>
    </div>
  </div>
);

const Details = ({ data }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('type') || 'temp';
  
  const configs = {
    temp: { title: 'Temperature', val: `${data?.temperature ?? 0} °C`, icon: '/temp-icon.svg', raw: data?.temperature },
    hum: { title: 'Humidity', val: `${data?.humidity ?? 0} %`, icon: '/humidity-icon.svg', raw: data?.humidity },
    heart: { title: 'Heart rate', val: `${data?.bpm ?? 0} BPM`, icon: '/heart-icon.svg', raw: data?.bpm }
  };
  const current = configs[activeTab] || configs.temp;

  return (
    <div className="page-wrapper">
      <div className="center-logo"><img src="/logo-text.png" className="large-sub-logo" alt="Logo" /></div>
      <div className="tab-switcher"> 
        {Object.keys(configs).map(key => (
          <button key={key} onClick={() => setSearchParams({type: key})} className={activeTab === key ? 'active' : ''}>
            {key.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="details-layout glass-card">
        <div className="hardware-info">
          <p>Fan: <span className={data?.fan ? "text-on" : "text-off"}>{data?.fan ? "RUNNING" : "OFF"}</span></p>
          <p>Heater: <span className={data?.heater ? "text-on" : "text-off"}>{data?.heater ? "HEATING" : "OFF"}</span></p>
        </div>
        <div className="details-sidebar">
          <img src={current.icon} className="sidebar-icon" alt="" />
          <h2>{current.title}</h2>
          <div className="sidebar-val">{current.val}</div>
        </div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={[{t: 1, v: current.raw}, {t: 2, v: current.raw}]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="t" hide /> <YAxis domain={['auto', 'auto']} />
              <Line type="monotone" dataKey="v" stroke="#b19cd9" strokeWidth={4} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const About = () => (
  <div className="page-wrapper">
    <div className="center-logo"><img src="/logo-text.png" className="large-sub-logo" alt="Logo" /></div>
    <div className="about-container glass-card">
      <p>CloudCrib is a smart baby incubator designed for real-time monitoring of vital parameters to help premature babies stay safe and stable.</p>
    </div>
  </div>
);