import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './views/Home';
import Login from './views/Login';

import Dashboard from './views/Dashboard';
import SurveyView from './views/SurveyView';
import ResourceView from './views/ResourceView';
import SupportView from './views/SupportView';
import ConsultingView from './views/ConsultingView';
import CollaborationView from './views/CollaborationView';

function App() {
  return (
<BrowserRouter>
  <Routes>
    <Route path="/login" element={<Login />} />

    <Route path="/*" element={<Home />} />
  </Routes>
</BrowserRouter>
  );
}

export default App;
