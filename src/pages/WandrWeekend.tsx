import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, Loader2, Compass } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateWeekendGetaways } from '@/services/gemini';

export function WandrWeekend() {
  const [location, setLocation] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingGetaways, setIsLoadingGetaways] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoadingLocation(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setIsLoadingLocation(false);
        setIsLoadingGetaways(true);
        try {
          const { latitude, longitude } = position.coords;
          // In a real app, we would reverse geocode this. For the prototype, we pass lat/lng directly to Gemini.
          const locationString = `Latitude: ${latitude}, Longitude: ${longitude}`;
          const getaways = await generateWeekendGetaways(locationString);
          setResult(getaways);
        } catch (err) {
          setError('Failed to generate getaways. Please try again.');
          console.error(err);
        } finally {
          setIsLoadingGetaways(false);
        }
      },
      (err) => {
        setIsLoadingLocation(false);
        let errorMessage = 'Unable to retrieve your location.';
        if (err.code === 1) {
          errorMessage = 'Location permission denied. Please allow location access or enter your city manually.';
        } else if (err.code === 2) {
          errorMessage = 'Location information is unavailable. Please enter your city manually.';
        } else if (err.code === 3) {
          errorMessage = 'Location request timed out. Please try again or enter your city manually.';
        }
        setError(errorMessage);
        console.error(err);
      },
      {
        enableHighAccuracy: false,
        timeout: 15000, // 15 seconds timeout
        maximumAge: 60000 // Allow cached location up to 1 minute
      }
    );
  };

  useEffect(() => {
    // Automatically detect location on mount
    handleDetectLocation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) return;

    setIsLoadingGetaways(true);
    setError(null);

    try {
      const getaways = await generateWeekendGetaways(location);
      setResult(getaways);
    } catch (err) {
      setError('Failed to generate getaways. Please try again.');
      console.error(err);
    } finally {
      setIsLoadingGetaways(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Compass className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Wandr Weekend</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Discover the best escapes near you. Let our AI detect your location and suggest customized weekend itineraries.
          </p>
        </motion.div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 backdrop-blur-sm mb-12">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <button
              onClick={handleDetectLocation}
              disabled={isLoadingLocation || isLoadingGetaways}
              className="w-full md:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2"
            >
              {isLoadingLocation ? <Loader2 className="w-5 h-5 animate-spin" /> : <Navigation className="w-5 h-5" />}
              {isLoadingLocation ? 'Locating...' : 'Detect My Location'}
            </button>
            
            <div className="text-gray-500 font-medium">OR</div>
            
            <form onSubmit={handleManualSubmit} className="w-full flex-1 flex gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Enter your city (e.g., Bangalore, Delhi)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white placeholder:text-gray-500"
                />
              </div>
              <button
                type="submit"
                disabled={!location || isLoadingLocation || isLoadingGetaways}
                className="px-6 py-4 bg-white/10 hover:bg-white/20 disabled:bg-white/5 disabled:text-gray-500 text-white rounded-xl font-medium transition-all"
              >
                Search
              </button>
            </form>
          </div>
          
          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">
              {error}
            </div>
          )}
        </div>

        {(isLoadingLocation || isLoadingGetaways) && !result && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-400">
              {isLoadingLocation ? 'Getting your exact coordinates...' : 'Scanning the map for the perfect weekend escapes...'}
            </p>
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 backdrop-blur-sm"
          >
            <div className="prose prose-invert prose-orange max-w-none">
              <div className="markdown-body">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
