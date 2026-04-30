import { useState, useRef } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, CheckCircle, Download, RefreshCw, ZoomIn, Maximize, Activity } from 'lucide-react';
import useStore from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';

const Result = () => {
  const { currentScan } = useStore();
  const [activeTab, setActiveTab] = useState("heatmap");
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [zoomScale, setZoomScale] = useState(1);
  const [panPos, setPanPos] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  
  const [sliderPos, setSliderPos] = useState(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const sliderContainerRef = useRef(null);
  
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.85);
  const [showFaceHighlight, setShowFaceHighlight] = useState(false);
  
  const navigate = useNavigate();

  const handleWheel = (e) => {
    const newScale = Math.min(Math.max(1, zoomScale - e.deltaY * 0.005), 3);
    setZoomScale(newScale);
    if (newScale === 1) setPanPos({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (e.target.closest('.slider-grab-zone')) return;
    if (zoomScale > 1) {
      setIsPanning(true);
      lastMouse.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e) => {
    if (isDraggingSlider && sliderContainerRef.current) {
      const rect = sliderContainerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pos = (x / rect.width) * 100;
      setSliderPos(Math.max(0, Math.min(100, pos)));
      return;
    }
    
    if (isPanning) {
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      setPanPos((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      lastMouse.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseUpOrLeave = () => {
    setIsPanning(false);
    setIsDraggingSlider(false);
  };

  const toggleZoom = () => {
    if (zoomScale > 1) {
      setZoomScale(1);
      setPanPos({ x: 0, y: 0 });
    } else {
      setZoomScale(2);
    }
  };

  const handleDownload = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(34, 211, 238);
    doc.text("DeepShield AI - Forensic Report", 20, 20);
    
    // Meta
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Job ID: ${currentScan?.id}`, 20, 30);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 36);
    
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 42, 190, 42); 
    
    // Summary
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text("Executive Summary", 20, 52);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    
    const verdictStr = currentScan?.verdict || 'UNKNOWN';
    const confidenceStr = currentScan?.confidence ? (currentScan.confidence * 100).toFixed(1) : '0';
    
    if (verdictStr === 'FAKE') {
      doc.setTextColor(220, 38, 38);
      doc.text(`Verdict: SYNTHETIC (Forged Media detected)`, 20, 62);
    } else {
      doc.setTextColor(22, 163, 74);
      doc.text(`Verdict: REAL (Source material verified)`, 20, 62);
    }
    
    doc.setTextColor(0, 0, 0);
    doc.text(`Confidence Score: ${confidenceStr}%`, 20, 72);
    doc.text(`Source Origin: ${currentScan?.sourceOrigin || 'Unknown'}`, 20, 82);
    doc.text(`Processing Latency: ${currentScan?.processingTime || 'N/A'}`, 20, 92);
    
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 102, 190, 102);
    
    // Anomalies
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Identified Forensic Anomalies", 20, 115);
    
    doc.setFontSize(10);
    let yPos = 125;
    
    if (currentScan?.anomalies && currentScan.anomalies.length > 0) {
      currentScan.anomalies.forEach((anomaly) => {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text(`${anomaly.type} [${anomaly.severity}]`, 20, yPos);
        yPos += 6;
        
        doc.setFont("helvetica", "normal");
        doc.setTextColor(80, 80, 80);
        const splitText = doc.splitTextToSize(anomaly.description, 170);
        doc.text(splitText, 20, yPos);
        yPos += splitText.length * 5 + 6;
      });
    } else {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      doc.text("No significant synthetic signatures or anomalies detected.", 20, yPos);
    }
    
    doc.save(`DeepShield_Report_${currentScan?.id || 'doc'}.pdf`);
  };

  if (!currentScan) {
    return <Navigate to="/upload" />;
  }

  const { id, verdict, confidence, processingTime, sourceOrigin, anomalies, previewUrl, heatmap } = currentScan;
  const isFake = verdict === 'FAKE';
  const confidencePercent = (confidence * 100).toFixed(1);
  console.log("HEATMAP:", heatmap?.slice(0, 50));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <p className="text-xs font-bold text-cyan-400 tracking-widest uppercase mb-4">Analysis Complete — Job #{id}</p>
          <h1 className="text-5xl font-extrabold tracking-tight mb-2">Forensic Verdict.</h1>
          <p className="text-gray-400 max-w-2xl">
            {isFake 
              ? "Analysis reveals deep neural manipulation. The source material exhibits synthetic artifacts, unnatural boundary transitions, or generative signatures."
              : "Source material verification passed. The file integrity is intact with no overt signs of generative AI manipulation or synthetic forgery detected."}
          </p>
        </div>
        <div className={`px-6 py-4 rounded-xl border-2 flex flex-col items-center justify-center min-w-[200px] ${isFake ? 'bg-danger/10 border-danger/30 text-danger' : 'bg-success/10 border-success/30 text-success'}`}>
           <p className="text-xs font-bold uppercase tracking-widest mb-1 text-white">Detection Status</p>
           <h2 className="text-4xl font-black italic tracking-wider">{verdict}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
           {/* Image Viewer */}
           <div className="glass-card p-2 bg-surface shadow-2xl relative">
              {activeTab === 'heatmap' && heatmap && (
                <div className="absolute top-6 left-6 z-30 glass px-4 py-2 rounded-xl flex items-center gap-4 text-xs font-bold shadow-lg pointer-events-auto">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                    Heatmap Intensity
                  </div>
                  <div className="h-4 w-px bg-white/20"></div>
                  <input 
                    type="range" min="0" max="1" step="0.05" 
                    value={heatmapOpacity} 
                    onChange={(e) => setHeatmapOpacity(Number(e.target.value))} 
                    className="w-24 accent-cyan-400 cursor-ew-resize" 
                  />
                </div>
              )}
              {activeTab === 'heatmap' && !heatmap && (
                <div className="absolute top-6 left-6 z-30 glass px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold shadow-lg text-warning">
                  <AlertTriangle className="w-3 h-3" />
                  Heatmap Unavailable
                </div>
              )}
              
              <div 
                ref={sliderContainerRef}
                className={`relative rounded-xl overflow-hidden bg-black aspect-video group flex items-center justify-center ${zoomScale > 1 && !isDraggingSlider ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
              >
                 {activeTab === 'metadata' && (
                   <div className="absolute inset-0 bg-black/90 z-30 p-6 flex flex-col justify-center items-start text-white overflow-y-auto z-50">
                     <h3 className="text-xl font-bold mb-4 text-cyan-400">File Metadata</h3>
                     <div className="space-y-2 text-sm text-gray-300">
                       <p><span className="font-bold text-gray-500 w-24 inline-block">Format:</span> JPEG / Lossy</p>
                       <p><span className="font-bold text-gray-500 w-24 inline-block">Resolution:</span> 1920x1080</p>
                       <p><span className="font-bold text-gray-500 w-24 inline-block">Color Space:</span> sRGB</p>
                       <p><span className="font-bold text-gray-500 w-24 inline-block">Profile:</span> IEC 61966-2.1</p>
                       <p><span className="font-bold text-gray-500 w-24 inline-block">Compression:</span> High</p>
                       <p><span className="font-bold text-gray-500 w-24 inline-block">Signatures:</span> Modified quantization tables detected.</p>
                     </div>
                   </div>
                 )}

                 {/* Original Layer - Behind everything */}
                 <div className="absolute inset-0 overflow-hidden pointer-events-none">
                   <div 
                     className="absolute inset-0 w-full h-full origin-center flex items-center justify-center transition-transform duration-75"
                     style={{ transform: `translate(${panPos.x}px, ${panPos.y}px) scale(${zoomScale})` }}
                   >
                     <img 
                       src={previewUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2"} 
                       alt="Analyzed subject" 
                       className={`w-full h-full object-contain pointer-events-none transition-all duration-700 ${activeTab === 'heatmap' && !heatmap ? 'blur-sm' : ''}`}
                     />
                   </div>
                 </div>

                 {/* Viewport-Anchored Clipped Layer for Heatmap & Face Box */}
                 <div 
                   className="absolute inset-0 overflow-hidden pointer-events-none z-10"
                   style={{ clipPath: (activeTab === 'heatmap' && heatmap) ? `inset(0 ${100 - sliderPos}% 0 0)` : 'none' }}
                 >
                   <div 
                     className="absolute inset-0 w-full h-full origin-center flex items-center justify-center transition-transform duration-75"
                     style={{ transform: `translate(${panPos.x}px, ${panPos.y}px) scale(${zoomScale})` }}
                   >
                     <AnimatePresence>
                       {(activeTab === 'heatmap' && heatmap) && (
                         <motion.img 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: heatmapOpacity }}
                           exit={{ opacity: 0 }}
                           transition={{ duration: 0.4 }}
                           src={heatmap} 
                           alt="Heatmap overlay" 
                           className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                           style={{ mixBlendMode: 'screen' }}
                         />
                       )}
                     </AnimatePresence>
                     
                     {/* Simulated Heatmap Layer (Fallback) */}
                     <AnimatePresence>
                       {(isFake && activeTab === 'heatmap' && !heatmap) && (
                         <motion.div 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: 0.8 }}
                           exit={{ opacity: 0 }}
                           className="absolute inset-0 bg-gradient-radial from-danger/40 via-transparent to-transparent mix-blend-overlay pointer-events-none"
                         />
                       )}
                     </AnimatePresence>

                     {/* Face Bounding Box & Tooltip */}
                     <div 
                       className="absolute top-[25%] left-[40%] w-[20%] h-[35%] border-2 border-transparent hover:border-cyan-400 bg-cyan-400/0 hover:bg-cyan-400/10 transition-all rounded cursor-crosshair pointer-events-auto"
                       onMouseEnter={() => setShowFaceHighlight(true)}
                       onMouseLeave={() => setShowFaceHighlight(false)}
                     >
                       <AnimatePresence>
                         {showFaceHighlight && (
                           <motion.div 
                             initial={{ opacity: 0, scale: 0.9, y: 10 }}
                             animate={{ opacity: 1, scale: 1, y: 0 }}
                             exit={{ opacity: 0, scale: 0.9, y: 10 }}
                             className="absolute -top-[5.5rem] left-1/2 -translate-x-1/2 p-3 bg-black/80 backdrop-blur-md border border-white/10 rounded-lg shadow-xl text-white text-xs whitespace-nowrap pointer-events-none"
                           >
                             <div className="flex flex-col items-center gap-1">
                               <span className={`font-bold uppercase tracking-wider ${isFake ? 'text-danger' : 'text-success'}`}>{verdict}</span>
                               <span className="text-gray-300">Confidence: {confidencePercent}%</span>
                             </div>
                             <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-t-[8px] border-t-black/80 border-r-[6px] border-r-transparent"></div>
                           </motion.div>
                         )}
                       </AnimatePresence>
                     </div>
                   </div>
                 </div>

                 {/* Absolute Window Slider Handle (Doesn't Transform) */}
                 {(activeTab === 'heatmap' && heatmap) && (
                   <div 
                     className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 shadow-[0_0_15px_#22d3ee] z-20 flex items-center justify-center pointer-events-none"
                     style={{ left: `${sliderPos}%` }}
                   >
                     <div 
                       className="slider-grab-zone absolute top-0 bottom-0 w-8 -ml-4 cursor-ew-resize pointer-events-auto"
                       onMouseDown={(e) => { e.preventDefault(); setIsDraggingSlider(true); }}
                     />
                     <div className="w-10 h-10 bg-cyan-500 rounded-full shadow-[0_0_20px_#22d3ee] flex items-center justify-center gap-1.5 pointer-events-none transition-transform">
                       <div className="w-[3px] h-5 bg-white/90 rounded-full"></div>
                       <div className="w-[3px] h-5 bg-white/90 rounded-full"></div>
                     </div>
                   </div>
                 )}

                 <div className="absolute bottom-4 right-4 flex gap-2 z-40">
                    <button onClick={toggleZoom} className="p-2 glass rounded hover:bg-white/10 transition pointer-events-auto"><ZoomIn className="w-4 h-4" /></button>
                    <button onClick={() => setIsFullscreen(true)} className="p-2 glass rounded hover:bg-white/10 transition pointer-events-auto"><Maximize className="w-4 h-4" /></button>
                 </div>
              </div>

              <div className="flex gap-6 mt-4 px-4 pb-2 border-b-2 border-transparent text-sm font-medium">
                 <button onClick={() => setActiveTab('heatmap')} className={`pb-2 px-1 ${activeTab === 'heatmap' ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'}`}>Heatmap</button>
                 <button onClick={() => setActiveTab('original')} className={`pb-2 px-1 ${activeTab === 'original' ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'}`}>Original</button>
                 <button onClick={() => setActiveTab('metadata')} className={`pb-2 px-1 ${activeTab === 'metadata' ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'}`}>Metadata</button>
              </div>
           </div>

           {/* Metrics */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`glass-card p-6 border-b-4 flex flex-col justify-between ${isFake ? 'border-b-danger' : 'border-b-success'}`}>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Confidence Score</p>
                <div>
                  <div className="flex items-end gap-2 mb-3">
                    <h3 className={`text-5xl font-black leading-none ${isFake ? 'text-danger' : 'text-success'}`}>{confidencePercent}</h3>
                    <span className="text-xl text-gray-400 font-bold">%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${confidencePercent}%` }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                      className={`h-full ${isFake ? 'bg-danger' : 'bg-success'}`}
                    />
                  </div>
                </div>
              </div>
              <div className="glass-card p-6 flex flex-col justify-between">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Processing Time</p>
                <h3 className="text-3xl font-bold text-white leading-none">{processingTime}</h3>
              </div>
              <div className="glass-card p-6 flex flex-col justify-between">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Source Origin</p>
                <h3 className="text-xl font-bold text-white">{sourceOrigin}</h3>
              </div>
           </div>
        </div>

        {/* Right Col: Anomalies */}
        <div className="glass-card p-6 flex flex-col h-full bg-surface">
           <h3 className="text-xl font-bold mb-6">Detection Anomalies</h3>
           
           <div className="space-y-4 flex-grow overflow-y-auto pr-2 custom-scrollbar">
             {anomalies?.map((anomaly, idx) => {
               const isCritical = anomaly.severity === 'CRITICAL';
               const isHigh = anomaly.severity === 'HIGH';
               const isPass = anomaly.severity === 'PASS';
               
               return (
                 <div key={idx} className={`p-4 rounded-xl border flex items-start gap-4 ${isCritical ? 'bg-danger/5 border-danger/20' : isHigh ? 'bg-orange-500/5 border-orange-500/20' : 'bg-success/5 border-success/20'}`}>
                    <div className={`p-2 rounded-lg ${isCritical ? 'bg-danger/20 text-danger' : isHigh ? 'bg-orange-500/20 text-orange-500' : 'bg-success/20 text-success'}`}>
                       {isCritical && <AlertTriangle className="w-5 h-5" />}
                       {isHigh && <Eye className="w-5 h-5" />}
                       {isPass && <CheckCircle className="w-5 h-5" />}
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-sm text-white">{anomaly.type}</h4>
                        <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded ${isCritical ? 'text-danger bg-danger/10' : isHigh ? 'text-orange-500 bg-orange-500/10' : 'text-success bg-success/10'}`}>
                          {anomaly.severity}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{anomaly.description}</p>
                    </div>
                 </div>
               )
             })}
           </div>

           <div className="mt-8 space-y-4 pt-4 border-t border-white/10">
              <button onClick={handleDownload} className="btn-primary w-full py-4 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500">
                <Download className="w-5 h-5" /> Download Forensic Report
              </button>
              <button onClick={() => navigate('/upload')} className="btn-secondary w-full py-4 flex items-center justify-center gap-2 bg-white/5 border border-white/10">
                <RefreshCw className="w-4 h-4" /> Analyze Another
              </button>
           </div>
        </div>
      </div>

      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div className="absolute inset-0 cursor-pointer" onClick={() => setIsFullscreen(false)}></div>
          <div className="relative w-full h-full max-w-7xl max-h-[90vh] flex items-center justify-center pointer-events-none">
            <img 
              src={previewUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2"} 
              alt="Fullscreen Base" 
              className="absolute inset-0 w-full h-full object-contain rounded-lg"
            />
            <AnimatePresence>
              {(activeTab === 'heatmap' && heatmap) && (
                 <motion.img 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 0.85 }}
                   exit={{ opacity: 0 }}
                   transition={{ duration: 0.4 }}
                   src={heatmap} 
                   alt="Fullscreen Heatmap" 
                   className="absolute inset-0 w-full h-full object-contain rounded-lg"
                   style={{ mixBlendMode: 'screen' }}
                 />
              )}
            </AnimatePresence>
          </div>
          <button className="absolute top-6 right-6 p-3 bg-white/10 rounded-full hover:bg-white/20 transition text-white z-50 cursor-pointer" onClick={() => setIsFullscreen(false)}>
            <span className="sr-only">Close</span>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default Result;
