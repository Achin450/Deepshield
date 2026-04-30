import { Shield } from 'lucide-react';

const Privacy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <Shield className="w-12 h-12 text-primary mx-auto mb-6" />
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6">Privacy Policy</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          How DeepShield AI collects, processes, and protects your forensic data.
        </p>
      </div>

      <div className="glass-card p-10 space-y-8">
        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">1. Data Collection</h2>
          <p className="text-gray-400 leading-relaxed">
            DeepShield AI temporarily processes uploaded media solely for the purpose of running our authenticity scans. Files are stored securely in memory, analyzed by our neural networks, and completely purged from our servers immediately after the forensic report is generated, unless you explicitly opt-in to help train our models.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">2. Security Measures</h2>
          <p className="text-gray-400 leading-relaxed">
            All data in transit is protected using TLS 1.3 encryption. Data at rest (such as your account details and billing information) is encrypted using AES-256. We employ strict access controls, so not even our engineering team can access your raw upload data.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4 text-white">3. Third-party Sharing</h2>
          <p className="text-gray-400 leading-relaxed">
            We do not sell, rent, or trade your data to any third party. Your information is strictly used for delivering the DeepShield AI service. We use trusted infrastructure providers (like AWS and Cloudflare) that are fully bound by enterprise-grade confidentiality agreements.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Privacy;
