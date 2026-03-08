import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar, IndianRupee, Trash2, ChevronRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '@/store';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

export function Dashboard() {
  const { savedTrips, deleteTrip } = useAppStore();
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

  const selectedTrip = savedTrips.find((t) => t.id === selectedTripId);

  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Trip Dashboard</h1>
            <p className="text-gray-400 text-lg max-w-2xl">Manage your saved itineraries and upcoming adventures.</p>
          </div>
          <Link
            to="/itinerary"
            className="hidden md:flex px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all items-center gap-2"
          >
            <Compass className="w-5 h-5" />
            Plan New Trip
          </Link>
        </motion.div>

        {savedTrips.length === 0 ? (
          <div className="h-[400px] flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm text-center">
            <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center mb-6">
              <Compass className="w-10 h-10 text-orange-500" />
            </div>
            <h3 className="text-2xl font-semibold mb-2 text-white">No trips saved yet</h3>
            <p className="text-gray-400 max-w-md mb-8">Start exploring destinations and generate your first personalized itinerary.</p>
            <Link
              to="/explore"
              className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium text-lg transition-all"
            >
              Explore Destinations
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Trip List */}
            <div className="lg:col-span-4 space-y-4">
              {savedTrips.map((trip) => (
                <motion.div
                  key={trip.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => setSelectedTripId(trip.id)}
                  className={cn(
                    "p-6 rounded-2xl border cursor-pointer transition-all group",
                    selectedTripId === trip.id
                      ? "bg-orange-500/10 border-orange-500"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  )}
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{trip.destination}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTrip(trip.id);
                        if (selectedTripId === trip.id) setSelectedTripId(null);
                      }}
                      className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-orange-500" />
                      {trip.duration} Days
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-orange-500" />
                      {trip.budget} Budget
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs text-gray-500">
                    <span>Saved {formatDistanceToNow(new Date(trip.createdAt))} ago</span>
                    <ChevronRight className={cn(
                      "w-4 h-4 transition-transform",
                      selectedTripId === trip.id ? "text-orange-500 translate-x-1" : ""
                    )} />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Trip Details */}
            <div className="lg:col-span-8">
              {selectedTrip ? (
                <motion.div
                  key={selectedTrip.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 backdrop-blur-sm"
                >
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedTrip.interests.map((interest) => (
                      <span key={interest} className="px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full text-xs font-medium">
                        {interest}
                      </span>
                    ))}
                  </div>
                  
                  <div className="prose prose-invert prose-orange max-w-none">
                    <div className="markdown-body">
                      <ReactMarkdown>{selectedTrip.itinerary}</ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm text-center">
                  <MapPin className="w-16 h-16 text-gray-600 mb-4" />
                  <h3 className="text-xl font-medium text-gray-400">Select a trip to view details</h3>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
