import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, MapPin, Star, IndianRupee, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

const DESTINATIONS = [
  {
    id: 'manali',
    name: 'Manali',
    state: 'Himachal Pradesh',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    category: 'Mountains',
    cost: '₹10k - ₹20k',
    rating: 4.8,
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    state: 'Rajasthan',
    image: 'https://images.unsplash.com/photo-1590766940554-634a7ed41450?auto=format&fit=crop&w=800&q=80',
    category: 'Heritage',
    cost: '₹15k - ₹30k',
    rating: 4.9,
  },
  {
    id: 'munnar',
    name: 'Munnar',
    state: 'Kerala',
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80',
    category: 'Nature',
    cost: '₹12k - ₹25k',
    rating: 4.7,
  },
  {
    id: 'gokarna',
    name: 'Gokarna',
    state: 'Karnataka',
    image: 'https://images.unsplash.com/photo-1559666126-84f389727b9a?auto=format&fit=crop&w=800&q=80',
    category: 'Beach',
    cost: '₹8k - ₹15k',
    rating: 4.6,
  },
  {
    id: 'shillong',
    name: 'Shillong',
    state: 'Meghalaya',
    image: 'https://images.unsplash.com/photo-1571536802807-30451e3955d8?auto=format&fit=crop&w=800&q=80',
    category: 'Adventure',
    cost: '₹18k - ₹35k',
    rating: 4.8,
  },
  {
    id: 'havelock',
    name: 'Havelock Island',
    state: 'Andaman & Nicobar',
    image: 'https://images.unsplash.com/photo-1588416936097-41850ab3d54f?auto=format&fit=crop&w=800&q=80',
    category: 'Beach',
    cost: '₹40k - ₹60k',
    rating: 4.9,
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    image: 'https://images.unsplash.com/photo-1514222288957-49fac7abe508?auto=format&fit=crop&w=800&q=80',
    category: 'Heritage',
    cost: '₹8k - ₹15k',
    rating: 4.7,
  },
  {
    id: 'spiti',
    name: 'Spiti Valley',
    state: 'Himachal Pradesh',
    image: 'https://images.unsplash.com/photo-1615046727544-8fd9ac9836cf?auto=format&fit=crop&w=800&q=80',
    category: 'Adventure',
    cost: '₹20k - ₹35k',
    rating: 4.9,
  },
  {
    id: 'pondicherry',
    name: 'Pondicherry',
    state: 'Puducherry',
    image: 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=800&q=80',
    category: 'Culture',
    cost: '₹10k - ₹20k',
    rating: 4.6,
  }
];

const CATEGORIES = ['All', 'Mountains', 'Beach', 'Heritage', 'Nature', 'Adventure', 'Culture'];

export function Explore() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredDestinations = DESTINATIONS.filter((dest) => {
    const matchesSearch = dest.name.toLowerCase().includes(search.toLowerCase()) || dest.state.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || dest.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Explore India</h1>
          <p className="text-gray-400 text-lg max-w-2xl">Discover incredible destinations across India. Search by city, state, or filter by vibe to find your perfect getaway.</p>
        </motion.div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search destinations (e.g., 'Kerala', 'Mountains')"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-white placeholder:text-gray-500"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-6 py-4 rounded-2xl whitespace-nowrap font-medium transition-all border",
                  activeCategory === cat
                    ? "bg-orange-500 border-orange-500 text-white"
                    : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Destination Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((dest, index) => (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group relative rounded-3xl overflow-hidden bg-white/5 border border-white/10 hover:border-orange-500/50 transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden relative">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1 border border-white/10">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium">{dest.rating}</span>
                </div>
                <div className="absolute top-4 left-4 bg-orange-500 px-3 py-1.5 rounded-full text-sm font-medium">
                  {dest.category}
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold mb-1">{dest.name}</h3>
                    <div className="flex items-center text-gray-400 text-sm gap-1">
                      <MapPin className="w-4 h-4" />
                      {dest.state}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400 mb-1">Avg. Cost</div>
                    <div className="font-semibold text-orange-400">{dest.cost}</div>
                  </div>
                </div>
                
                <Link
                  to={`/itinerary?dest=${dest.name}, ${dest.state}`}
                  className="w-full py-3 bg-white/10 hover:bg-orange-500 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  Plan Trip
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredDestinations.length === 0 && (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-gray-500" />
            </div>
            <h3 className="text-2xl font-semibold mb-2">No destinations found</h3>
            <p className="text-gray-400">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
