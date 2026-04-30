import { MessageSquare, Mail, Phone } from 'lucide-react';
import { useState } from 'react';

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-4xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 border border-primary/20">
          <MessageSquare className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6">Speak to an Expert</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Need custom thresholds, on-premise installation, or extreme scale? Our enterprise architects are here to help.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
         <div>
            <h3 className="text-2xl font-bold mb-6">Contact Sales</h3>
            {submitted ? (
              <div className="glass-card p-8 text-center border-success/30 bg-success/5">
                <div className="w-12 h-12 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4 text-success font-bold text-xl">✓</div>
                <h4 className="text-xl font-bold text-white mb-2">Message Sent</h4>
                <p className="text-gray-400">An enterprise account executive will reach out to you within 24 hours.</p>
              </div>
            ) : (
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">First Name</label>
                      <input required type="text" className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Last Name</label>
                      <input required type="text" className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
                    </div>
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-gray-400 mb-1">Work Email</label>
                     <input required type="email" className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" />
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-gray-400 mb-1">Company Size</label>
                     <select className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors">
                        <option>1-50 employees</option>
                        <option>51-200 employees</option>
                        <option>201-1000 employees</option>
                        <option>1000+ employees</option>
                     </select>
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-gray-400 mb-1">How can we help?</label>
                     <textarea required rows="4" className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"></textarea>
                  </div>
                  <button type="submit" className="btn-primary w-full py-3 mt-4">Send Message</button>
                </form>
            )}
         </div>

         <div className="space-y-8">
            <div className="glass-card p-6">
               <h4 className="font-bold text-white mb-2 flex items-center gap-2"><Mail className="w-5 h-5 text-primary" /> Email Us</h4>
               <p className="text-gray-400 mb-1">For general inquiries:</p>
               <a href="mailto:achindubey2006@gmail.com" className="text-cyan-400 font-medium">achindubey2006@gmail.com</a>
            </div>
            
            <div className="glass-card p-6">
               <h4 className="font-bold text-white mb-2 flex items-center gap-2"><Phone className="w-5 h-5 text-primary" /> Call Us</h4>
               <p className="text-gray-400 mb-1">Enterprise emergency hotline:</p>
               <a href="tel:+919399571119" className="text-cyan-400 font-medium">+91 9399571119</a>
            </div>

            <div className="p-6 border border-white/5 rounded-xl bg-black/20">
               <h4 className="font-bold text-white mb-2">Global Headquarters</h4>
               <p className="text-gray-400">
                 Chandigarh University<br/>
                 Gharuan<br/>
                 Punjab
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Contact;
