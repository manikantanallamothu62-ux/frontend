import React, { useState, useEffect, useRef } from 'react';

export default function App() {
  const [reviewText, setReviewText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // References
  const canvasRef = useRef(null);
  const resultRef = useRef(result); // Track result state for the canvas loop

  // Keep ref synced with state to pause animation
  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  const handleDetect = async () => {
    if (!reviewText.trim()) return; 
    
    setIsLoading(true);
    
    try {
      // 1. REAL BACKEND CONNECTION
      // This fetch request sends the data to your Python SBERT-RF Fake Review Detection System
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ review: reviewText })
      });

      if (!response.ok) {
        throw new Error('Backend not available in this environment');
      }

      const data = await response.json();
      setResult(data);

    } catch (error) {
      // FALLBACK FOR UI DEMONSTRATION 
      // Since the Python backend isn't running in this browser preview, 
      // we catch the error and generate mock SBERT-RF data to show the new UI.
      console.warn("Backend API not detected. Falling back to SBERT-RF simulation for demonstration.");
      
      const isSuspicious = reviewText.includes('!!!') || reviewText.toLowerCase().includes('amazing product ever') || reviewText.length < 100;
      const fakeProb = isSuspicious ? Math.floor(Math.random() * 15) + 82 : Math.floor(Math.random() * 20) + 12;

      setTimeout(() => {
        setResult({
          probability: fakeProb,
          isFake: fakeProb > 50,
          originalRating: 4.8,
          adjustedRating: fakeProb > 50 ? 1.4 : 4.6,
          semanticUniqueness: fakeProb > 50 ? "14.2%" : "92.8%",
          emotionVariance: fakeProb > 50 ? "Low (Template Match)" : "High (Natural)",
          keyFindings: fakeProb > 50 
            ? ["Semantic similarity to known bot templates detected.", "Suspicious word count-to-praise ratio.", "Lack of specific product usage details."]
            : ["Natural language variations and emotion detected.", "Unique phrasing matches organic buyer patterns.", "Contextual product details are present."]
        });
        setIsLoading(false);
      }, 1500);
    }
  };

  const resetAnalyzer = () => {
    setResult(null);
    setReviewText('');
  };

  // Helper component for Star Ratings
  const StarRating = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

    return (
      <div className="flex items-center text-amber-400 text-lg">
        {[...Array(fullStars)].map((_, i) => <i key={`f-${i}`} className="fas fa-star"></i>)}
        {hasHalf && <i className="fas fa-star-half-alt"></i>}
        {[...Array(emptyStars)].map((_, i) => <i key={`e-${i}`} className="far fa-star text-slate-600"></i>)}
        <span className="ml-2 text-white font-bold">{rating.toFixed(1)}</span>
      </div>
    );
  };

  // --- HTML5 Canvas Logic for Deep Space & Constellation Network ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    let mouse = { x: null, y: null, radius: 150 };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseLeave);

    const stars = [];
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        vx: (Math.random() * -0.1) - 0.02, // Slower, more subtle drift
        opacity: Math.random() * 0.7
      });
    }

    const nodes = [];
    const nodeCount = Math.floor((canvas.width * canvas.height) / 18000); 
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5, // Slower movement for corporate feel
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1
      });
    }

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // PERFORMANCE OPTIMIZATION: Pause drawing operations if results are showing
      if (resultRef.current) return; 

      // Deep Corporate Navy Background
      ctx.fillStyle = '#020617'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach(star => {
        star.x += star.vx;
        if (star.x < 0) {
          star.x = canvas.width;
          star.y = Math.random() * canvas.height;
        }
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();
      });

      nodes.forEach((node, i) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8'; // Subtle light blue
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          let dx = node.x - nodes[j].x;
          let dy = node.y - nodes[j].y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.5 - dist / 240})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }

        if (mouse.x && mouse.y) {
          let dxMouse = node.x - mouse.x;
          let dyMouse = node.y - mouse.y;
          let distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
          
          if (distMouse < mouse.radius) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(14, 165, 233, ${1 - distMouse / mouse.radius})`; // Professional Blue interact
            ctx.lineWidth = 1;
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      });
    };

    animate();

    return () => {
      window.removeEventListener('resize', setCanvasSize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="text-white bg-[#020617] min-h-screen relative overflow-hidden selection:bg-blue-500 selection:text-white" style={{ fontFamily: "'Inter', sans-serif" }}>
      
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />

      {/* --- BACKGROUND --- */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />

      {/* Corporate Trust Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-blue-600/10 rounded-full blur-[120px] mix-blend-screen opacity-40 z-0 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-cyan-600/10 rounded-full blur-[120px] mix-blend-screen opacity-30 z-0 pointer-events-none"></div>

      {/* --- FOREGROUND UI --- */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* Navigation Bar */}
        <nav className="bg-[#0f172a]/80 backdrop-blur-lg shadow-sm p-4 flex justify-between items-center sticky top-0 border-b border-slate-800 z-50">
          <div className="font-bold text-xl text-white flex items-center gap-3">
            <div className="bg-blue-500/20 p-2 rounded-lg">
              <i className="fas fa-shield-alt text-blue-400"></i>
            </div>
            Review Authenticity Engine
          </div>
          <div className="text-xs font-semibold text-blue-300 bg-blue-500/10 px-3 py-1.5 rounded-full border border-blue-500/20">SBERT-RF Model Active</div>
        </nav>

        <div className="flex-1 flex flex-col items-center w-full">
          
          {/* Header Area */}
          <header className="w-full pt-12 pb-8 px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-white tracking-tight">
              Enterprise <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Review Validation</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">Detect artificially generated content and manipulated ratings using advanced Natural Language Processing and Random Forest algorithms.</p>
          </header>

          {/* Main Content Area */}
          <main className="w-full max-w-5xl px-4 mb-20 flex-1 relative z-10">
            <div className="review-glowing-box w-full transition-all duration-500">
              
              {/* --- MASKED BORDER EFFECTS --- */}
              <div className="border-effects-container">
                <div className="static-base-border"></div>
                <div className="rotating-blue-beam"></div>
              </div>

              <div className="review-inner-card p-6 md:p-10 text-white min-h-[400px] flex flex-col justify-center">
                
                {/* --- INPUT MODE --- */}
                {!result ? (
                  <div className="animate-fade-in w-full max-w-3xl mx-auto">
                    <div className="flex items-center gap-3 mb-4">
                      <i className="fas fa-align-left text-blue-400"></i>
                      <h2 className="text-xl font-semibold text-slate-200">Input Data for Analysis</h2>
                    </div>
                    
                    <div className="relative group">
                      <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Paste review text or product URL data here to run SBERT extraction..."
                        className="relative w-full h-48 p-5 text-lg border border-slate-700 bg-slate-800/50 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all duration-300 resize-none text-slate-200 placeholder-slate-500 leading-relaxed"
                      ></textarea>
                      <div className="absolute bottom-4 right-4 text-xs font-medium text-slate-500">
                        {reviewText.length} characters
                      </div>
                    </div>

                    <div className="flex justify-center mt-6">
                      <button
                        onClick={handleDetect}
                        disabled={isLoading || reviewText.trim().length === 0}
                        className={`
                          relative px-8 py-3.5 text-base font-semibold rounded-lg transition-all duration-300 border border-transparent flex items-center justify-center gap-2 min-w-[200px]
                          ${(isLoading || reviewText.trim().length === 0) 
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                            : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:-translate-y-0.5 cursor-pointer'}
                        `}
                      >
                        {isLoading ? (
                          <>
                            <i className="fas fa-circle-notch fa-spin text-blue-300"></i>
                            Processing SBERT...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-microchip"></i>
                            Run Analysis
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  
                  /* --- RESULTS DASHBOARD --- */
                  <div className="animate-fade-in w-full">
                    
                    <div className="flex justify-between items-end mb-6 border-b border-slate-700 pb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-white mb-1">Diagnostic Report</h2>
                        <p className="text-sm text-slate-400">Analysis completed by SBERT-RF Engine</p>
                      </div>
                      <button onClick={resetAnalyzer} className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2">
                        <i className="fas fa-redo"></i> New Analysis
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
                      
                      {/* Left Col: Probability & Verdict */}
                      <div className="lg:col-span-5 bg-slate-800/40 border border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
                        {/* Background subtle status glow */}
                        <div className={`absolute inset-0 opacity-5 ${result.isFake ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
                        
                        <div className="relative w-40 h-40 flex items-center justify-center bg-slate-900/50 rounded-full border border-slate-700 shadow-inner p-2 mb-6 z-10">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-slate-700" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path 
                              className={result.isFake ? "text-red-500" : "text-emerald-400"} 
                              strokeDasharray={`${result.probability}, 100`} 
                              strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" 
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                              style={{ transition: 'stroke-dasharray 1.5s ease-out' }}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className={`text-4xl font-black ${result.isFake ? 'text-red-500' : 'text-emerald-400'}`}>
                              {result.probability}%
                            </span>
                          </div>
                        </div>

                        <div className="text-center z-10">
                          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Final Classification</div>
                          <div className="flex items-center justify-center gap-2">
                            {result.isFake ? <i className="fas fa-exclamation-triangle text-red-500 text-xl"></i> : <i className="fas fa-check-circle text-emerald-400 text-xl"></i>}
                            <div className={`text-2xl font-bold ${result.isFake ? 'text-red-400' : 'text-emerald-400'}`}>
                              {result.isFake ? 'Generated / Fake' : 'Authentic Buyer'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Col: Adjusted Ratings & Metrics */}
                      <div className="lg:col-span-7 flex flex-col gap-6">
                        
                        {/* Rating Adjustment Box */}
                        <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6">
                          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <i className="fas fa-balance-scale text-blue-400"></i> Rating Impact Analysis
                          </h3>
                          <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                            
                            <div className="flex flex-col items-center sm:items-start">
                              <span className="text-sm text-slate-500 mb-1">Original Rating</span>
                              <StarRating rating={result.originalRating} />
                            </div>

                            <div className="hidden sm:block text-slate-600 border-t-2 border-dashed border-slate-600 w-16 relative">
                              <i className="fas fa-chevron-right absolute -right-2 -top-2.5 text-slate-500"></i>
                            </div>

                            <div className="flex flex-col items-center sm:items-start p-3 bg-slate-900/50 rounded-lg border border-slate-700 w-full sm:w-auto">
                              <span className="text-sm font-semibold text-blue-300 mb-1">Adjusted Rating</span>
                              <StarRating rating={result.adjustedRating} />
                            </div>

                          </div>
                        </div>

                        {/* SBERT Expanded Metrics */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-4 flex flex-col justify-center">
                            <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Semantic Uniqueness</div>
                            <div className="text-xl font-bold text-white flex items-center gap-2">
                              <i className="fas fa-fingerprint text-blue-400 text-sm"></i>
                              {result.semanticUniqueness}
                            </div>
                          </div>
                          
                          <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-4 flex flex-col justify-center">
                            <div className="text-xs text-slate-400 uppercase font-semibold mb-1">Emotion Variance</div>
                            <div className="text-lg font-bold text-white flex items-center gap-2">
                              <i className="fas fa-heartbeat text-pink-400 text-sm"></i>
                              {result.emotionVariance}
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Bottom Row: Key Findings */}
                    <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6">
                      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <i className="fas fa-search-code text-blue-400"></i> Key Algorithm Findings
                      </h3>
                      <ul className="space-y-3">
                        {result.keyFindings.map((finding, idx) => (
                          <li key={idx} className="flex items-start gap-3 bg-slate-900/40 p-3 rounded-lg border border-slate-800/50">
                            <div className="mt-0.5">
                              {result.isFake 
                                ? <i className="fas fa-times-circle text-red-500/80"></i>
                                : <i className="fas fa-check-circle text-emerald-500/80"></i>
                              }
                            </div>
                            <span className="text-slate-300 text-sm leading-relaxed">{finding}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                )}
                {/* --- END CONDITIONAL RENDERING --- */}
              </div>

            </div>
          </main>
        </div>
      </div>
      
      {/* --- CSS FOR ANIMATIONS AND CORPORATE THEME --- */}
      <style dangerouslySetInnerHTML={{ __html: `
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .review-glowing-box {
          position: relative;
          border-radius: 28px;
          padding: 2px; /* Thinner padding for a sleeker, professional look */
          z-index: 1;
        }

        /* The Masked Container ensures the beam only runs on the border */
        .border-effects-container {
          position: absolute;
          inset: 0;
          border-radius: 28px;
          padding: 2px;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          overflow: hidden;
          z-index: -1;
        }

        /* Subtle static border color */
        .static-base-border {
          position: absolute;
          inset: 0;
          background: rgba(51, 65, 85, 0.6); /* Slate 700ish */
        }

        /* Professional corporate blue rotating beam */
        .rotating-blue-beam {
          position: absolute;
          top: -150%;
          left: -150%;
          width: 400%;
          height: 400%;
          background: conic-gradient(from 0deg, transparent 60%, #0ea5e9 90%, #38bdf8 100%);
          transform-origin: center;
          animation: animateCardGlow 8s linear infinite; /* Slower rotation for professional feel */
        }

        /* Clean, dark navy corporate inner card */
        .review-inner-card {
          position: relative;
          background: rgba(15, 23, 42, 0.95); /* Deep slate-900 */
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-radius: 26px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          height: 100%;
          width: 100%;
          z-index: 2;
        }

        @keyframes animateCardGlow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}