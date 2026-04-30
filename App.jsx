import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Signup from './pages/Signup';
import Upload from './pages/Upload';
import Result from './pages/Result';
import Dashboard from './pages/Dashboard';
import Pricing from './pages/Pricing';
import Technology from './pages/Technology';
import Enterprise from './pages/Enterprise';
import Contact from './pages/Contact';
import Documentation from './pages/Documentation';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Security from './pages/Security';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="login" element={<Auth />} />
          <Route path="signup" element={<Signup />} />
          <Route path="upload" element={<Upload />} />
          <Route path="result" element={<Result />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="technology" element={<Technology />} />
          <Route path="enterprise" element={<Enterprise />} />
          <Route path="contact" element={<Contact />} />
          <Route path="docs" element={<Documentation />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="security" element={<Security />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
