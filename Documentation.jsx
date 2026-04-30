import { Book } from 'lucide-react';
import { useState } from 'react';

const Documentation = () => {
  const [activeTab, setActiveTab] = useState('getting-started');

  const tabs = [
    { id: 'getting-started', label: 'Getting Started' },
    { id: 'api-reference', label: 'API Reference' },
    { id: 'sdk', label: 'SDK Installation' },
    { id: 'webhooks', label: 'Webhooks' },
    { id: 'auth', label: 'Authentication' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'getting-started':
        return (
          <>
            <section>
              <h2 className="text-2xl font-bold mb-4 text-white">Getting Started</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                To begin utilizing DeepShield's manipulation detection algorithms, you must first create an API key from your dashboard.
                All API requests are heavily rate-limited for unauthorized accounts.
              </p>
              <div className="bg-black/80 rounded-lg p-4 font-mono text-sm text-cyan-400 border border-white/10">
                curl -X POST https://api.deepshield.ai/v1/analyze \<br/>
                &nbsp;&nbsp;-H "Authorization: Bearer YOUR_API_KEY" \<br/>
                &nbsp;&nbsp;-F "file=@suspicious_video.mp4"
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4 text-white">Understanding Responses</h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                The API returns a comprehensive JSON dictionary containing the confidence score, forensic breakdown, and identified spectral anomalies.
              </p>
              <div className="bg-black/80 rounded-lg p-4 font-mono text-sm text-gray-300 border border-white/10">
                {'{'}<br/>
                &nbsp;&nbsp;"job_id": "4b6a-9f...",<br/>
                &nbsp;&nbsp;"verdict": "SYNTHETIC",<br/>
                &nbsp;&nbsp;"confidence": 99.8,<br/>
                &nbsp;&nbsp;"anomalies": ["GAN_ARTIFACTS", "UNNATURAL_BLEND"]<br/>
                {'}'}
              </div>
            </section>
          </>
        );
      case 'api-reference':
        return (
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">API Reference</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              Explore our comprehensive REST endpoints to integrate deepfake detection directly into your applications.
            </p>
            <div className="bg-black/80 rounded-lg p-4 font-mono text-sm text-gray-300 border border-white/10 mb-4">
              <span className="text-green-400 font-bold">GET</span> /v1/status<br/>
              <span className="text-blue-400 font-bold">POST</span> /v1/analyze<br/>
              <span className="text-blue-400 font-bold">POST</span> /v1/batch-analyze
            </div>
          </section>
        );
      case 'sdk':
        return (
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">SDK Installation</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              We provide officially supported SDKs for Node.js and Python.
            </p>
            <h3 className="text-lg font-bold text-white mb-2 mt-6">Node.js</h3>
            <div className="bg-black/80 rounded-lg p-4 font-mono text-sm text-cyan-400 border border-white/10 mb-4">
              npm install @deepshield/node-sdk
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Python</h3>
            <div className="bg-black/80 rounded-lg p-4 font-mono text-sm text-cyan-400 border border-white/10">
              pip install deepshield-python
            </div>
          </section>
        );
      case 'webhooks':
        return (
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">Webhooks</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              Configure webhooks to receive real-time notifications when a batch analysis completes or a high-confidence synthetic media is detected.
            </p>
            <ul className="list-disc pl-5 text-gray-400 space-y-2">
              <li>Navigate to your Enterprise dashboard.</li>
              <li>Go to Settings &gt; Webhooks.</li>
              <li>Enter your destination endpoint URL and copy your signing secret.</li>
            </ul>
          </section>
        );
      case 'auth':
        return (
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">Authentication</h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              All DeepShield API requests require a Bearer token issued by our authentication servers. Do not expose this token in public frontend applications unless using restricted scopes.
            </p>
            <div className="bg-black/80 rounded-lg p-4 font-mono text-sm text-gray-300 border border-white/10">
              Authorization: Bearer YOUR_API_TOKEN
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 flex flex-col md:flex-row gap-12">
      <div className="w-full md:w-64 shrink-0">
        <div className="sticky top-28 bg-surface/50 border border-white/5 rounded-xl p-6 hidden md:block">
           <h3 className="text-white font-bold mb-4">Documentation</h3>
           <ul className="space-y-3 text-sm">
             {tabs.map((tab) => (
               <li key={tab.id}>
                 <button 
                   onClick={() => setActiveTab(tab.id)}
                   className={`text-left w-full ${activeTab === tab.id ? 'text-primary font-medium' : 'text-gray-400 hover:text-white'}`}
                 >
                   {tab.label}
                 </button>
               </li>
             ))}
           </ul>
        </div>
      </div>
      
      <div className="flex-1">
        <div className="mb-12">
          <Book className="w-12 h-12 text-primary mb-4" />
          <h1 className="text-4xl font-extrabold mb-4">DeepShield API Documentation</h1>
          <p className="text-lg text-gray-400">
            Learn how to integrate our forensic engine into your enterprise pipelines in under an hour.
          </p>
        </div>

        <div className="glass-card p-10 space-y-8 min-h-[400px]">
           {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Documentation;
