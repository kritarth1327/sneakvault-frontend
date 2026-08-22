import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Discover from './pages/Discover';
import Upload from './pages/Upload';
import Results from './pages/Results';
import SneakerDetail from './pages/SneakerDetail';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Discover />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/results" element={<Results />} />
        <Route path="/sneaker/:id" element={<SneakerDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
