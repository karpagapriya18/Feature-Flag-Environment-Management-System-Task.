import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Shell from './components/Shell';
import AuditLogs from './pages/AuditLogs';
import Dashboard from './pages/Dashboard';
import Environments from './pages/Environments';
import EvaluationTester from './pages/EvaluationTester';
import FeatureFlags from './pages/FeatureFlags';
import Login from './pages/Login';
import Users from './pages/Users';

function Protected() {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <Shell />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Protected />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/flags" element={<FeatureFlags />} />
          <Route path="/environments" element={<Environments />} />
          <Route path="/users" element={<Users />} />
          <Route path="/analytics" element={<Dashboard />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="/tester" element={<EvaluationTester />} />
        </Route>
      </Routes>
    </Router>
  );
}
