import { Lock } from 'lucide-react';

const Security = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <div className="w-16 h-16 rounded-2xl bg-teal-500/10 flex items-center justify-center mx-auto mb-6 border border-teal-500/20">
          <Lock className="w-8 h-8 text-teal-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6">Security Whitepaper</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Delve into our enterprise defense posture and infrastructural safeguards.
        </p>
      </div>

      <div className="glass-card p-10 space-y-8">
        <section>
           <h2 className="text-2xl font-bold mb-4 text-white">Zero Trust Architecture</h2>
           <p className="text-gray-400 leading-relaxed mb-4">
             DeepShield operates entirely on a zero-trust network model. Our microservices require robust mutual TLS authentication before sending or receiving any data payloads, ensuring absolute infrastructural isolation.
           </p>
        </section>

        <section>
           <h2 className="text-2xl font-bold mb-4 text-white">Compliance & Certifications</h2>
           <p className="text-gray-400 leading-relaxed mb-4">
             We maintain industry-leading compliance. DeepShield is fully audited and holds certifications for SOC 2 Type II, ISO 27001, and is compliant with GDPR and CCPA legislative standards.
           </p>
        </section>

        <section>
           <h2 className="text-2xl font-bold mb-4 text-white">Automated Vulnerability Mitigation</h2>
           <p className="text-gray-400 leading-relaxed">
             Our entire CI/CD pipeline scans for vulnerabilities across our container registries, dependencies, and proprietary neural network code before any deployment reaches production servers. Penetration tests are conducted quarterly by external security contractors.
           </p>
        </section>
      </div>
    </div>
  );
};

export default Security;
