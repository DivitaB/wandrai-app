/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { ItineraryGenerator } from './pages/ItineraryGenerator';
import { Chatbot } from './pages/Chatbot';
import { Dashboard } from './pages/Dashboard';
import { WandrWeekend } from './pages/WandrWeekend';
import { Booking } from './pages/Booking';
import { PlanTrip } from './pages/PlanTrip';
import { GlobalChatbot } from './components/GlobalChatbot';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-500/30">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/weekend" element={<WandrWeekend />} />
            <Route path="/itinerary" element={<ItineraryGenerator />} />
            <Route path="/plan-trip" element={<PlanTrip />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/chat" element={<Chatbot />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
        <GlobalChatbot />
      </div>
    </Router>
  );
}
