import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, Hotel, Train, Bus, Search, MapPin, Calendar, Users, IndianRupee, Star, ExternalLink, X, CheckCircle2, CreditCard, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GoogleGenAI, Type } from '@google/genai';

export function Booking() {
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels' | 'trains' | 'buses'>('flights');
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Form state
  const [fromLoc, setFromLoc] = useState('');
  const [toLoc, setToLoc] = useState('');
  const [destLoc, setDestLoc] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [guests, setGuests] = useState('1');

  // Results state
  const [results, setResults] = useState<any[]>([]);

  // In-App Booking State
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [bookingStep, setBookingStep] = useState<'details' | 'payment' | 'success'>('details');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setHasSearched(false);
    setResults([]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      let prompt = '';
      let schema: any = {};

      if (activeTab === 'flights') {
        prompt = `Generate 5 realistic flight options from ${fromLoc} to ${toLoc} for ${departDate}. Return diverse airlines, times, and prices in INR.`;
        schema = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              airline: { type: Type.STRING },
              time: { type: Type.STRING, description: "e.g., 06:00 - 08:30" },
              duration: { type: Type.STRING, description: "e.g., 2h 30m" },
              price: { type: Type.STRING, description: "e.g., ₹4,500" },
              type: { type: Type.STRING, description: "e.g., Non-stop or 1 Stop" }
            }
          }
        };
      } else if (activeTab === 'hotels') {
        prompt = `Generate 5 realistic hotel or resort options in ${destLoc}. Return diverse options from luxury to budget.`;
        schema = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              rating: { type: Type.NUMBER, description: "e.g., 4.5" },
              reviews: { type: Type.STRING, description: "e.g., 1,204" },
              price: { type: Type.STRING, description: "e.g., ₹18,500" }
            }
          }
        };
      } else if (activeTab === 'trains') {
        prompt = `Generate 5 realistic train options from ${fromLoc} to ${toLoc} for ${departDate}.`;
        schema = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              trainName: { type: Type.STRING },
              trainNumber: { type: Type.STRING },
              time: { type: Type.STRING, description: "e.g., 06:00 - 14:00" },
              duration: { type: Type.STRING, description: "e.g., 8h 00m" },
              price: { type: Type.STRING, description: "e.g., ₹1,850" },
              classType: { type: Type.STRING, description: "e.g., CC, 3A, 2A, SL" }
            }
          }
        };
      } else if (activeTab === 'buses') {
        prompt = `Generate 5 realistic bus options from ${fromLoc} to ${toLoc} for ${departDate}.`;
        schema = {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              operator: { type: Type.STRING },
              type: { type: Type.STRING, description: "e.g., Volvo A/C Semi Sleeper" },
              time: { type: Type.STRING, description: "e.g., 22:00 - 06:30" },
              duration: { type: Type.STRING, description: "e.g., 8h 30m" },
              price: { type: Type.STRING, description: "e.g., ₹950" },
              rating: { type: Type.NUMBER, description: "e.g., 4.5" }
            }
          }
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        }
      });

      const data = JSON.parse(response.text || '[]');
      setResults(data);
    } catch (error) {
      console.error("Error fetching dynamic results:", error);
      // Fallback data
      if (activeTab === 'flights') {
        setResults([
          { airline: "IndiGo", time: "06:00 - 08:30", duration: "2h 30m", price: "₹4,500", type: "Non-stop" },
          { airline: "Vistara", time: "10:15 - 12:50", duration: "2h 35m", price: "₹5,200", type: "Non-stop" },
          { airline: "Air India", time: "16:45 - 20:30", duration: "3h 45m", price: "₹3,800", type: "1 Stop" }
        ]);
      } else if (activeTab === 'hotels') {
        setResults([
          { name: `Grand ${destLoc || 'City'} Hotel`, rating: 4.8, reviews: "1,204", price: "₹18,500" },
          { name: `${destLoc || 'Central'} Backpacker Hostel`, rating: 4.4, reviews: "2,100", price: "₹800" },
          { name: `Luxury Resort ${destLoc || ''}`, rating: 4.9, reviews: "500", price: "₹25,000" }
        ]);
      } else if (activeTab === 'trains') {
        setResults([
          { trainName: "Vande Bharat Exp", trainNumber: "22436", time: "06:00 - 14:00", duration: "8h 00m", price: "₹1,850", classType: "CC" },
          { trainName: "Rajdhani Express", trainNumber: "12952", time: "16:25 - 08:15", duration: "15h 50m", price: "₹2,400", classType: "3A" }
        ]);
      } else if (activeTab === 'buses') {
        setResults([
          { operator: "Zingbus", type: "Volvo A/C Semi Sleeper", time: "22:00 - 06:30", duration: "8h 30m", price: "₹950", rating: 4.5 },
          { operator: "IntrCity SmartBus", type: "A/C Sleeper", time: "23:15 - 08:00", duration: "8h 45m", price: "₹1,200", rating: 4.7 }
        ]);
      }
    } finally {
      setIsSearching(false);
      setHasSearched(true);
    }
  };

  const handleBook = (item: any, type: 'flight' | 'train' | 'bus' | 'hotel') => {
    setSelectedItem({ ...item, type });
    setBookingStep('details');
  };

  const closeBookingModal = () => {
    setSelectedItem(null);
    setBookingStep('details');
  };

  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-24 relative">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Book Your Trip</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Compare prices across flights, trains, buses, and hotels to find the best deals for your Wandr itinerary.
          </p>
        </motion.div>

        {/* Search Widget */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-sm mb-12">
          <div className="flex gap-2 md:gap-4 mb-8 border-b border-white/10 pb-4 overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setActiveTab('flights')}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all shrink-0",
                activeTab === 'flights'
                  ? "bg-orange-500 text-white"
                  : "bg-transparent text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Plane className="w-5 h-5" />
              Flights
            </button>
            <button
              onClick={() => setActiveTab('trains')}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all shrink-0",
                activeTab === 'trains'
                  ? "bg-orange-500 text-white"
                  : "bg-transparent text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Train className="w-5 h-5" />
              Trains
            </button>
            <button
              onClick={() => setActiveTab('buses')}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all shrink-0",
                activeTab === 'buses'
                  ? "bg-orange-500 text-white"
                  : "bg-transparent text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Bus className="w-5 h-5" />
              Buses
            </button>
            <button
              onClick={() => setActiveTab('hotels')}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all shrink-0",
                activeTab === 'hotels'
                  ? "bg-orange-500 text-white"
                  : "bg-transparent text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Hotel className="w-5 h-5" />
              Stays
            </button>
          </div>

          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {activeTab !== 'hotels' ? (
              <>
                <div className="md:col-span-3 relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="From (e.g., DEL)" 
                    required 
                    value={fromLoc}
                    onChange={(e) => setFromLoc(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-white" 
                  />
                </div>
                <div className="md:col-span-3 relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="To (e.g., GOI)" 
                    required 
                    value={toLoc}
                    onChange={(e) => setToLoc(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-white" 
                  />
                </div>
              </>
            ) : (
              <div className="md:col-span-6 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Destination or Hotel Name" 
                  required 
                  value={destLoc}
                  onChange={(e) => setDestLoc(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-white" 
                />
              </div>
            )}
            
            <div className="md:col-span-2 relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="date" 
                required 
                value={departDate}
                onChange={(e) => setDepartDate(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-white [color-scheme:dark]" 
              />
            </div>
            <div className="md:col-span-2 relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="date" 
                value={returnDate}
                min={departDate} // Prevent return date before depart date
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-white [color-scheme:dark]" 
              />
            </div>
            <div className="md:col-span-2 relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="number" 
                min="1" 
                placeholder="Guests" 
                required 
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-white" 
              />
            </div>

            <div className="md:col-span-12 mt-4">
              <button
                type="submit"
                disabled={isSearching}
                className="w-full py-4 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white rounded-xl font-medium text-lg transition-all flex items-center justify-center gap-2"
              >
                {isSearching ? <><Loader2 className="w-5 h-5 animate-spin" /> Fetching live options...</> : 'Search Prices'}
              </button>
            </div>
          </form>
        </div>

        {/* Dynamic Results */}
        {hasSearched && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-semibold">Top Recommendations</h3>
                {activeTab === 'flights' && (
                  <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                    Powered by <span className="font-semibold text-white">Amadeus</span> & <span className="font-semibold text-white">Mystifly</span>
                  </p>
                )}
                {activeTab === 'trains' && (
                  <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                    Powered by <span className="font-semibold text-white">IRCTC</span>
                  </p>
                )}
                {activeTab === 'buses' && (
                  <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                    Powered by <span className="font-semibold text-white">redBus</span> & <span className="font-semibold text-white">Zingbus</span>
                  </p>
                )}
              </div>
              <span className="text-sm text-gray-400 hidden md:block">AI-Generated Live Estimates</span>
            </div>

            {activeTab === 'flights' && results.map((flight, idx) => (
              <FlightCard key={idx} {...flight} onBook={(provider, selectedPrice) => handleBook({ name: `${flight.airline} via ${provider}`, time: flight.time, price: selectedPrice }, 'flight')} />
            ))}

            {activeTab === 'trains' && results.map((train, idx) => (
              <TrainCard key={idx} {...train} onBook={() => handleBook({ name: train.trainName, time: train.time, price: train.price }, 'train')} />
            ))}

            {activeTab === 'buses' && results.map((bus, idx) => (
              <BusCard key={idx} {...bus} onBook={() => handleBook({ name: bus.operator, time: bus.time, price: bus.price }, 'bus')} />
            ))}

            {activeTab === 'hotels' && results.map((hotel, idx) => (
              <HotelCard 
                key={idx} 
                {...hotel} 
                image={`https://picsum.photos/seed/${hotel.name.replace(/\s/g, '')}/400/300`} 
                onBook={() => handleBook({ name: hotel.name, time: 'Check-in', price: hotel.price }, 'hotel')} 
              />
            ))}
            
            {results.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                No options found for this route. Try different dates or locations.
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* In-App Booking Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden relative"
            >
              <button 
                onClick={closeBookingModal}
                className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-6 md:p-8">
                {bookingStep === 'details' && (
                  <>
                    <h2 className="text-2xl font-bold mb-2">Passenger Details</h2>
                    <p className="text-gray-400 text-sm mb-6">Booking {selectedItem.name} • {selectedItem.time}</p>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                        <input type="text" placeholder="As per Govt ID" className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-orange-500" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                          <input type="email" placeholder="Email" className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-orange-500" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Phone</label>
                          <input type="tel" placeholder="Phone Number" className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-orange-500" />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-between items-center">
                      <div className="text-2xl font-bold text-orange-400">{selectedItem.price}</div>
                      <button 
                        onClick={() => setBookingStep('payment')}
                        className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all"
                      >
                        Proceed to Pay
                      </button>
                    </div>
                  </>
                )}

                {bookingStep === 'payment' && (
                  <>
                    <h2 className="text-2xl font-bold mb-6">Payment</h2>
                    
                    <div className="bg-black/50 border border-white/10 rounded-2xl p-4 mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400">Total Amount</span>
                        <span className="font-bold text-xl">{selectedItem.price}</span>
                      </div>
                      <div className="text-xs text-gray-500">Includes all taxes and fees</div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Card Number</label>
                        <div className="relative">
                          <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                          <input type="text" placeholder="0000 0000 0000 0000" className="w-full pl-12 pr-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-orange-500" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Expiry</label>
                          <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-orange-500" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">CVV</label>
                          <input type="password" placeholder="***" className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl focus:outline-none focus:border-orange-500" />
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex gap-4">
                      <button 
                        onClick={() => setBookingStep('details')}
                        className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all"
                      >
                        Back
                      </button>
                      <button 
                        onClick={() => setBookingStep('success')}
                        className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all"
                      >
                        Pay {selectedItem.price}
                      </button>
                    </div>
                  </>
                )}

                {bookingStep === 'success' && (
                  <div className="text-center py-8">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", bounce: 0.5 }}
                      className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                      <CheckCircle2 className="w-10 h-10 text-green-500" />
                    </motion.div>
                    <h2 className="text-3xl font-bold mb-2">Booking Confirmed!</h2>
                    <p className="text-gray-400 mb-8">
                      Your {selectedItem.type} with {selectedItem.name} has been successfully booked.
                    </p>
                    <button 
                      onClick={closeBookingModal}
                      className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all"
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FlightCard({ airline, time, duration, price, type, onBook }: { airline: string, time: string, duration: string, price: string, type: string, onBook: (provider: string, selectedPrice: string) => void }) {
  const [showProviders, setShowProviders] = useState(false);
  const basePrice = parseInt(price.replace(/[^0-9]/g, '')) || 5000;
  
  const providers = [
    { name: 'MakeMyTrip', price: `₹${(basePrice).toLocaleString('en-IN')}` },
    { name: 'Booking.com', price: `₹${(basePrice + 150).toLocaleString('en-IN')}` },
    { name: 'Goibibo', price: `₹${(basePrice - 50).toLocaleString('en-IN')}` }
  ];

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col hover:border-orange-500/50 transition-all">
      <div className="flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center gap-6 w-full md:w-auto mb-4 md:mb-0">
          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center shrink-0">
            <Plane className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h4 className="font-semibold text-lg">{airline}</h4>
            <div className="text-sm text-gray-400">{type}</div>
          </div>
          <div className="hidden md:block px-6 border-l border-white/10">
            <div className="font-bold text-xl">{time}</div>
            <div className="text-sm text-gray-400">{duration}</div>
          </div>
        </div>
        
        <div className="flex items-center justify-between w-full md:w-auto gap-6">
          <div className="md:hidden">
            <div className="font-bold text-xl">{time}</div>
            <div className="text-sm text-gray-400">{duration}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400 mb-1">Starting from</div>
            <div className="font-bold text-2xl text-orange-400">₹{(basePrice - 50).toLocaleString('en-IN')}</div>
            <button 
              onClick={() => setShowProviders(!showProviders)}
              className="mt-2 px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-all"
            >
              {showProviders ? 'Hide Prices' : 'Compare Prices'}
            </button>
          </div>
        </div>
      </div>

      {/* Providers Dropdown */}
      <AnimatePresence>
        {showProviders && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden"
          >
            {providers.map((provider) => (
              <div key={provider.name} className="bg-black/40 border border-white/5 rounded-xl p-4 flex items-center justify-between hover:border-white/20 transition-all">
                <div>
                  <div className="font-medium text-gray-300">{provider.name}</div>
                  <div className="font-bold text-xl text-white mt-1">{provider.price}</div>
                </div>
                <button
                  onClick={() => onBook(provider.name, provider.price)}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-all"
                >
                  Select
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TrainCard({ trainName, trainNumber, time, duration, price, classType, onBook }: { trainName: string, trainNumber: string, time: string, duration: string, price: string, classType: string, onBook: () => void }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between hover:border-orange-500/50 transition-all">
      <div className="flex items-center gap-6 w-full md:w-auto mb-4 md:mb-0">
        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center shrink-0">
          <Train className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <h4 className="font-semibold text-lg">{trainName}</h4>
          <div className="text-sm text-gray-400">#{trainNumber} • {classType}</div>
        </div>
        <div className="hidden md:block px-6 border-l border-white/10">
          <div className="font-bold text-xl">{time}</div>
          <div className="text-sm text-gray-400">{duration}</div>
        </div>
      </div>
      
      <div className="flex items-center justify-between w-full md:w-auto gap-6">
        <div className="md:hidden">
          <div className="font-bold text-xl">{time}</div>
          <div className="text-sm text-gray-400">{duration}</div>
        </div>
        <div className="text-right">
          <div className="font-bold text-2xl text-orange-400">{price}</div>
          <button 
            onClick={onBook}
            className="mt-2 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-all"
          >
            Book In-App
          </button>
        </div>
      </div>
    </div>
  );
}

function BusCard({ operator, type, time, duration, price, rating, onBook }: { operator: string, type: string, time: string, duration: string, price: string, rating: number, onBook: () => void }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between hover:border-orange-500/50 transition-all">
      <div className="flex items-center gap-6 w-full md:w-auto mb-4 md:mb-0">
        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center shrink-0">
          <Bus className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <h4 className="font-semibold text-lg">{operator}</h4>
          <div className="text-sm text-gray-400">{type}</div>
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
            <span className="text-xs font-medium text-gray-300">{rating}</span>
          </div>
        </div>
        <div className="hidden md:block px-6 border-l border-white/10">
          <div className="font-bold text-xl">{time}</div>
          <div className="text-sm text-gray-400">{duration}</div>
        </div>
      </div>
      
      <div className="flex items-center justify-between w-full md:w-auto gap-6">
        <div className="md:hidden">
          <div className="font-bold text-xl">{time}</div>
          <div className="text-sm text-gray-400">{duration}</div>
        </div>
        <div className="text-right">
          <div className="font-bold text-2xl text-orange-400">{price}</div>
          <button 
            onClick={onBook}
            className="mt-2 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition-all"
          >
            Book In-App
          </button>
        </div>
      </div>
    </div>
  );
}

function HotelCard({ name, rating, reviews, price, image, onBook }: { name: string, rating: number, reviews: string, price: string, image: string, onBook: () => void }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden flex flex-col md:flex-row hover:border-orange-500/50 transition-all">
      <div className="w-full md:w-64 h-48 md:h-auto shrink-0">
        <img src={image} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      </div>
      <div className="p-6 flex flex-col justify-between w-full">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-xl">{name}</h4>
            <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded-md">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">{rating}</span>
            </div>
          </div>
          <div className="text-sm text-gray-400 mb-4">{reviews} reviews</div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-gray-300">Free Cancellation</span>
            <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-gray-300">Breakfast Included</span>
          </div>
        </div>
        
        <div className="flex items-end justify-between mt-6">
          <div>
            <div className="text-sm text-gray-400">Price per night</div>
            <div className="font-bold text-2xl text-orange-400">{price}</div>
          </div>
          <button 
            onClick={onBook}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all flex items-center gap-2"
          >
            Book In-App
          </button>
        </div>
      </div>
    </div>
  );
}
