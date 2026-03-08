import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, IndianRupee, Heart, Loader2, Save, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateItinerary } from '@/services/gemini';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

const INTERESTS = ['Food', 'Adventure', 'Culture', 'Nightlife', 'Nature', 'Relaxation', 'Shopping', 'History'];

export function ItineraryGenerator() {
  const location = useLocation();
  const navigate = useNavigate();
  const saveTrip = useAppStore((state) => state.saveTrip);

  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState(3);
  const [budget, setBudget] = useState('Moderate');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [itinerary, setItinerary] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const dest = params.get('dest');
    if (dest) {
      setDestination(dest);
    }
  }, [location]);

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination || selectedInterests.length === 0) return;

    setIsLoading(true);
    setItinerary(null);
    setIsSaved(false);

    try {
      const result = await generateItinerary(destination, duration, budget, selectedInterests);
      setItinerary(result);
    } catch (error) {
      console.error(error);
      alert('Failed to generate itinerary. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!itinerary) return;
    
    saveTrip({
      id: crypto.randomUUID(),
      destination,
      duration,
      budget,
      interests: selectedInterests,
      itinerary,
      createdAt: new Date().toISOString(),
    });
    
    setIsSaved(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">AI Itinerary Generator</h1>
          <p className="text-gray-400 text-lg max-w-2xl">Tell us where you want to go and what you love doing. Our AI will craft the perfect day-by-day plan.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-4 space-y-8">
            <form onSubmit={handleGenerate} className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-sm sticky top-24">
              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    Destination
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Bali, Paris, Tokyo"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white placeholder:text-gray-600"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    Duration (Days): {duration}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="14"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1 Day</span>
                    <span>14 Days</span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                    <IndianRupee className="w-4 h-4 text-orange-500" />
                    Budget Level
                  </label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white appearance-none"
                  >
                    <option value="Budget">Budget (Backpacker)</option>
                    <option value="Moderate">Moderate (Comfortable)</option>
                    <option value="Luxury">Luxury (Premium)</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                    <Heart className="w-4 h-4 text-orange-500" />
                    Interests (Select at least 1)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {INTERESTS.map((interest) => (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={cn(
                          "px-4 py-2 rounded-full text-sm font-medium transition-all border",
                          selectedInterests.includes(interest)
                            ? "bg-orange-500/20 border-orange-500 text-orange-400"
                            : "bg-black/50 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !destination || selectedInterests.length === 0}
                  className="w-full py-4 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 disabled:cursor-not-allowed text-white rounded-xl font-medium text-lg transition-all flex items-center justify-center gap-2 mt-8"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate Itinerary'
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Result Section */}
          <div className="lg:col-span-8">
            {isLoading ? (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-6" />
                <h3 className="text-2xl font-semibold mb-2 text-white">Crafting your perfect trip...</h3>
                <p className="text-gray-400 text-center max-w-md">Our AI is analyzing thousands of options to find the best activities, restaurants, and hidden gems for your {duration}-day stay in {destination}.</p>
              </div>
            ) : itinerary ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 backdrop-blur-sm relative"
              >
                <div className="absolute top-6 right-6 flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className={cn(
                      "px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-all text-sm",
                      isSaved
                        ? "bg-green-500/20 text-green-400 border border-green-500/50"
                        : "bg-white/10 hover:bg-white/20 text-white"
                    )}
                  >
                    {isSaved ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => navigate(`/plan-trip?dest=${encodeURIComponent(destination)}`)}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all flex items-center gap-2 text-sm"
                  >
                    Plan My Trip
                  </button>
                </div>
                
                <div className="prose prose-invert prose-orange max-w-none mt-16 md:mt-0">
                  <div className="markdown-body">
                    <ReactMarkdown>{itinerary}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm text-center">
                <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center mb-6">
                  <MapPin className="w-10 h-10 text-orange-500" />
                </div>
                <h3 className="text-2xl font-semibold mb-2 text-white">Ready to explore?</h3>
                <p className="text-gray-400 max-w-md">Fill out the form on the left and let our AI create a personalized travel plan just for you.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
