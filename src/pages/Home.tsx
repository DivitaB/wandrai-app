import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, MapPin, Calendar, Compass } from 'lucide-react';

export function Home() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-orange-500/30">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2850&q=80"
            alt="Travel Background"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter mb-6">
              Your trip. <br className="md:hidden" />
              <span className="text-orange-500">Your way.</span> <br />
              Every time.
            </h1>
            <p className="text-lg md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto font-light">
              Wandr is your AI-powered personalized travel exploration platform. Discover destinations, generate itineraries, and chat with your travel assistant.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/explore"
                className="w-full sm:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium text-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" />
                Explore Destinations
              </Link>
              <Link
                to="/itinerary"
                className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full font-medium text-lg transition-all flex items-center justify-center gap-2 border border-white/10"
              >
                <MapPin className="w-5 h-5" />
                Plan Itinerary
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-black relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Compass className="w-8 h-8 text-orange-500" />}
              title="AI Personalization"
              description="Our engine captures your preferences, budget, and travel style to recommend the perfect destinations."
            />
            <FeatureCard
              icon={<Calendar className="w-8 h-8 text-orange-500" />}
              title="Smart Itineraries"
              description="Generate day-by-day plans optimized for your interests, complete with local tips and activity suggestions."
            />
            <FeatureCard
              icon={<Search className="w-8 h-8 text-orange-500" />}
              title="Travel Assistant"
              description="Chat with our AI to get real-time recommendations, packing lists, and answers to your travel questions."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm"
    >
      <div className="w-16 h-16 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-2xl font-semibold mb-4 text-white">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </motion.div>
  );
}
