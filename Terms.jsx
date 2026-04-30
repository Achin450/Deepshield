import { FileText } from 'lucide-react';

const Terms = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
          <FileText className="w-8 h-8 text-blue-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6">Terms of Service</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          The legal agreement governing your use of DeepShield AI.
        </p>
      </div>

      <div className="glass-card p-10 space-y-8">
        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">1. Service Usage</h2>
          <p className="text-gray-400 leading-relaxed">
            By accessing DeepShield AI, you agree to utilize the platform exclusively for lawful forensic analysis. Attempting to reverse-engineer our detection models, launching denial-of-service attacks, or using our score APIs to bypass algorithmic safeguards is strictly prohibited.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">2. SLA and Availability</h2>
          <p className="text-gray-400 leading-relaxed">
            Enterprise clients are guaranteed a 99.99% uptime SLA. In the event of an outage, compensation is provided dynamically according to your contract tier. DeepShield AI is provided "as is" without warranty to free-tier users.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">3. Intellectual Property</h2>
          <p className="text-gray-400 leading-relaxed">
            All algorithms, user interfaces, branding, and proprietary forensic methods are the exclusive intellectual property of DeepShield AI. Users retain full ownership over any media submitted to the platform.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Terms;
