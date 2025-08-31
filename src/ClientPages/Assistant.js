// src/components/LottieAssistant.js
import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import  EasterBunnyBoywaving from '../images/animations/EasterBunnyBoywaving.json'; // path to your .json

import './LottieAssistant.css';

const LottieAssistant = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 2000); // delay by 2 seconds
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="assistant-box">
      <div className="animation-container">
        <Lottie animationData={EasterBunnyBoywaving} loop={true} />
      </div>
      <div className="message-container">
        <p>Hi! 👋 You are welcome to Dina Apartments website.<br />Need help booking?</p>
        <button onClick={() => setVisible(false)} className="close-btn">✖</button>
      </div>
    </div>
  );
};

export default LottieAssistant;
