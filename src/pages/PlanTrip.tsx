import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Hotel, Plane, CreditCard, Receipt, CheckCircle2, Star, ChevronRight, ArrowLeft, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GoogleGenAI, Type } from '@google/genai';

// Fallback data
const FALLBACK_HOTELS = [
  { id: 'h1', name: 'Taj Holiday Village Resort', rating: 4.8, price: 18500, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80' },
  { id: 'h2', name: 'W Hotel & Spa', rating: 4.6, price: 12000, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80' },
  { id: 'h3', name: 'Zostel Backpacker Hostel', rating: 4.4, price: 800, image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=400&q=80' },
];

const FALLBACK_FLIGHTS = [
  { id: 'f1', airline: 'IndiGo', time: '06:00 - 08:30', price: 4500, type: 'Non-stop' },
  { id: 'f2', airline: 'Vistara', time: '10:15 - 12:50', price: 5200, type: 'Non-stop' },
  { id: 'f3', airline: 'Air India', time: '16:45 - 20:30', price: 3800, type: '1 Stop' },
];

const OFFERS = [
  { id: 'o1', bank: 'HDFC Bank', card: 'Regalia Gold', discount: 1500, desc: 'Flat ₹1500 off on Flights & Hotels' },
  { id: 'o2', bank: 'SBI Card', card: 'Elite', discount: 2000, desc: 'Flat ₹2000 off on total booking value > ₹10,000' },
  { id: 'o3', bank: 'ICICI Bank', card: 'Amazon Pay', discount: 500, desc: '5% cashback up to ₹500' },
];

const STEPS = [
  { id: 1, title: 'Accommodation', icon: Hotel },
  { id: 2, title: 'Flights', icon: Plane },
  { id: 3, title: 'Offers', icon: CreditCard },
  { id: 4, title: 'Billing', icon: Receipt },
];

export function PlanTrip() {
  const location = useLocation();
  const navigate = useNavigate();
  const [destination, setDestination] = useState('Your Destination');
  
  const [hotels, setHotels] = useState<any[]>(FALLBACK_HOTELS);
  const [flights, setFlights] = useState<any[]>(FALLBACK_FLIGHTS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const dest = params.get('dest');
    if (dest) {
      setDestination(dest);
      fetchOptions(dest);
    }
  }, [location]);

  const fetchOptions = async (dest: string) => {
    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      
      // Fetch Hotels
      const hotelRes = await ai.models.generateContent({
         model: 'gemini-3-flash-preview',
         contents: `Generate 3 realistic hotel options in ${dest}. Return diverse options from luxury to budget.`,
         config: {
           responseMimeType: 'application/json',
           responseSchema: {
             type: Type.ARRAY,
             items: {
               type: Type.OBJECT,
               properties: {
                 name: { type: Type.STRING },
                 rating: { type: Type.NUMBER },
                 price: { type: Type.NUMBER }
               }
             }
           }
         }
      });
      const hotelData = JSON.parse(hotelRes.text || '[]');
      setHotels(hotelData.map((h: any, i: number) => ({...h, id: `h${i}`, image: `https://picsum.photos/seed/${h.name.replace(/\s/g, '')}/400/300`})));

      // Fetch Flights
      const flightRes = await ai.models.generateContent({
         model: 'gemini-3-flash-preview',
         contents: `Generate 3 realistic flight options to ${dest}.`,
         config: {
           responseMimeType: 'application/json',
           responseSchema: {
             type: Type.ARRAY,
             items: {
               type: Type.OBJECT,
               properties: {
                 airline: { type: Type.STRING },
                 time: { type: Type.STRING },
                 price: { type: Type.NUMBER },
                 type: { type: Type.STRING }
               }
             }
           }
         }
      });
      const flightData = JSON.parse(flightRes.text || '[]');
      setFlights(flightData.map((f: any, i: number) => ({...f, id: `f${i}`})));

    } catch (e) {
       console.error("Error fetching trip options:", e);
       // Fallback data when API fails (e.g., 429 quota exceeded)
       setHotels([
         { id: 'h1', name: `Grand ${dest} Resort`, rating: 4.8, price: 15000, image: `https://picsum.photos/seed/Grand${dest.replace(/\s/g, '')}Resort/400/300` },
         { id: 'h2', name: `${dest} City Center Hotel`, rating: 4.5, price: 8000, image: `https://picsum.photos/seed/${dest.replace(/\s/g, '')}CityCenterHotel/400/300` },
         { id: 'h3', name: `Cozy ${dest} Homestay`, rating: 4.2, price: 3500, image: `https://picsum.photos/seed/Cozy${dest.replace(/\s/g, '')}Homestay/400/300` }
       ]);
       setFlights([
         { id: 'f1', airline: 'IndiGo', time: '06:00 - 08:30', duration: '2h 30m', price: 5500, type: 'Non-stop' },
         { id: 'f2', airline: 'Vistara', time: '10:15 - 12:50', duration: '2h 35m', price: 7200, type: 'Non-stop' },
         { id: 'f3', airline: 'Air India', time: '16:45 - 20:30', duration: '3h 45m', price: 4800, type: '1 Stop' }
       ]);
    } finally {
      setIsLoading(false);
    }
  };

  const [step, setStep] = useState(1);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [isPaid, setIsPaid] = useState(false);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handlePay = () => {
    setIsPaid(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 3000);
  };

  const getPrice = (item: any) => {
    if (!item || item.price === undefined || item.price === null) return 0;
    if (typeof item.price === 'number') return item.price;
    const parsed = Number(item.price.toString().replace(/[^0-9.]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  };

  const hotelPrice = getPrice(selectedHotel);
  const flightPrice = getPrice(selectedFlight);
  const subtotal = hotelPrice + flightPrice;
  const discount = selectedOffer ? selectedOffer.discount : 0;
  const total = Math.max(0, subtotal - discount);

  return (
    <div className="min-h-screen bg-black text-white pt-8 pb-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Itinerary
            </button>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Plan Trip to {destination}</h1>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-12 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-white/10 -z-10 rounded-full"></div>
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-orange-500 -z-10 rounded-full transition-all duration-500"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          ></div>
          
          {STEPS.map((s) => {
            const isActive = s.id === step;
            const isCompleted = s.id < step;
            return (
              <div key={s.id} className="flex flex-col items-center gap-2">
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                  isActive ? "bg-orange-500 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)]" : 
                  isCompleted ? "bg-orange-500 text-white" : "bg-gray-900 border-2 border-white/20 text-gray-500"
                )}>
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <s.icon className="w-5 h-5" />}
                </div>
                <span className={cn(
                  "text-sm font-medium hidden md:block",
                  isActive || isCompleted ? "text-white" : "text-gray-500"
                )}>{s.title}</span>
              </div>
            );
          })}
        </div>

        {/* Content */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-10 backdrop-blur-sm min-h-[400px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin mb-4 text-orange-500" />
              <p>Fetching live options for {destination}...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-semibold mb-6">Select Accommodation</h2>
                  <div className="grid gap-4">
                    {hotels.map((hotel) => (
                      <div 
                        key={hotel.id}
                        onClick={() => setSelectedHotel(hotel)}
                        className={cn(
                          "flex flex-col md:flex-row gap-4 p-4 rounded-2xl border cursor-pointer transition-all",
                          selectedHotel?.id === hotel.id ? "bg-orange-500/10 border-orange-500" : "bg-black/50 border-white/10 hover:border-white/30"
                        )}
                      >
                        <img src={hotel.image} alt={hotel.name} className="w-full md:w-48 h-32 object-cover rounded-xl" referrerPolicy="no-referrer" />
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start">
                              <h3 className="text-xl font-bold">{hotel.name}</h3>
                              <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded-md">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                <span className="text-sm font-medium">{hotel.rating}</span>
                              </div>
                            </div>
                            <p className="text-gray-400 text-sm mt-1">Free Cancellation • Breakfast Included</p>
                          </div>
                          <div className="text-right mt-4 md:mt-0">
                            <div className="text-sm text-gray-400">per night</div>
                            <div className="text-2xl font-bold text-orange-400">₹{getPrice(hotel).toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end mt-8">
                    <button 
                      onClick={handleNext}
                      disabled={!selectedHotel}
                      className="px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                    >
                      Next: Flights <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-semibold mb-6">Select Flight & Provider</h2>
                  <div className="grid gap-4">
                    {flights.map((flight) => {
                      const basePrice = getPrice(flight);
                      const providers = [
                        { name: 'MakeMyTrip', price: basePrice },
                        { name: 'Booking.com', price: basePrice + 150 },
                        { name: 'Goibibo', price: basePrice - 50 }
                      ];
                      const isSelectedFlight = selectedFlight?.id === flight.id;

                      return (
                        <div 
                          key={flight.id}
                          className={cn(
                            "rounded-2xl border transition-all overflow-hidden",
                            isSelectedFlight ? "bg-orange-500/5 border-orange-500" : "bg-black/50 border-white/10 hover:border-white/30"
                          )}
                        >
                          <div 
                            className="flex items-center justify-between p-6 cursor-pointer"
                            onClick={() => setSelectedFlight(isSelectedFlight ? null : { ...flight, provider: providers[0].name, price: providers[0].price })}
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                                <Plane className="w-6 h-6 text-orange-500" />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold">{flight.airline}</h3>
                                <p className="text-gray-400 text-sm">{flight.type}</p>
                              </div>
                            </div>
                            <div className="text-center hidden md:block">
                              <div className="text-xl font-bold">{flight.time}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-400">Starting from</div>
                              <div className="text-2xl font-bold text-orange-400">₹{(basePrice - 50).toLocaleString()}</div>
                            </div>
                          </div>

                          {isSelectedFlight && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="bg-black/40 border-t border-white/10 p-4 grid grid-cols-1 md:grid-cols-3 gap-4"
                            >
                              {providers.map(p => (
                                <div 
                                  key={p.name}
                                  onClick={(e) => { e.stopPropagation(); setSelectedFlight({ ...flight, provider: p.name, price: p.price }); }}
                                  className={cn(
                                    "p-4 rounded-xl border cursor-pointer transition-all flex justify-between items-center", 
                                    selectedFlight?.provider === p.name ? "bg-orange-500/20 border-orange-500" : "bg-white/5 border-white/10 hover:bg-white/10"
                                  )}
                                >
                                  <div>
                                    <div className="font-medium text-gray-300">{p.name}</div>
                                    <div className="font-bold text-white">₹{p.price.toLocaleString()}</div>
                                  </div>
                                  <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center", selectedFlight?.provider === p.name ? "border-orange-500" : "border-gray-500")}>
                                    {selectedFlight?.provider === p.name && <div className="w-2 h-2 bg-orange-500 rounded-full" />}
                                  </div>
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-8">
                    <button onClick={handleBack} className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all">
                      Back
                    </button>
                    <button 
                      onClick={handleNext}
                      disabled={!selectedFlight}
                      className="px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                    >
                      Next: Offers <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-semibold mb-6">Credit Card Offers</h2>
                  <div className="grid gap-4">
                    <div 
                      onClick={() => setSelectedOffer(null)}
                      className={cn(
                        "p-4 rounded-2xl border cursor-pointer transition-all",
                        selectedOffer === null ? "bg-orange-500/10 border-orange-500" : "bg-black/50 border-white/10 hover:border-white/30"
                      )}
                    >
                      <h3 className="font-medium">Skip Offers</h3>
                      <p className="text-sm text-gray-400">Proceed without applying any credit card offers.</p>
                    </div>
                    {OFFERS.map((offer) => (
                      <div 
                        key={offer.id}
                        onClick={() => setSelectedOffer(offer)}
                        className={cn(
                          "flex items-center justify-between p-6 rounded-2xl border cursor-pointer transition-all",
                          selectedOffer?.id === offer.id ? "bg-orange-500/10 border-orange-500" : "bg-black/50 border-white/10 hover:border-white/30"
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-blue-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold">{offer.bank} - {offer.card}</h3>
                            <p className="text-gray-400 text-sm">{offer.desc}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-400">-₹{offer.discount.toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-8">
                    <button onClick={handleBack} className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all">
                      Back
                    </button>
                    <button 
                      onClick={handleNext}
                      className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                    >
                      Next: Billing <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {isPaid ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", bounce: 0.5 }}
                        className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6"
                      >
                        <CheckCircle2 className="w-12 h-12 text-green-500" />
                      </motion.div>
                      <h2 className="text-3xl font-bold mb-2">Booking Confirmed!</h2>
                      <p className="text-gray-400 max-w-md">Your trip to {destination} is all set. We've sent the tickets and hotel vouchers to your email.</p>
                      <p className="text-sm text-gray-500 mt-4">Redirecting to dashboard...</p>
                    </div>
                  ) : (
                    <>
                      <h2 className="text-2xl font-semibold mb-6">Finalized Billing</h2>
                      <div className="bg-black/50 border border-white/10 rounded-2xl p-6 space-y-4">
                        <div className="flex justify-between items-center pb-4 border-b border-white/10">
                          <div>
                            <div className="font-medium text-lg">Accommodation</div>
                            <div className="text-gray-400 text-sm">{selectedHotel?.name}</div>
                          </div>
                          <div className="font-medium">₹{hotelPrice.toLocaleString()}</div>
                        </div>
                        
                        <div className="flex justify-between items-center pb-4 border-b border-white/10">
                          <div>
                            <div className="font-medium text-lg">Flight</div>
                            <div className="text-gray-400 text-sm">{selectedFlight?.airline} ({selectedFlight?.time})</div>
                          </div>
                          <div className="font-medium">₹{flightPrice.toLocaleString()}</div>
                        </div>

                        {selectedOffer && (
                          <div className="flex justify-between items-center pb-4 border-b border-white/10 text-green-400">
                            <div>
                              <div className="font-medium text-lg">Offer Applied</div>
                              <div className="text-sm opacity-80">{selectedOffer.bank} {selectedOffer.card}</div>
                            </div>
                            <div className="font-medium">-₹{selectedOffer.discount.toLocaleString()}</div>
                          </div>
                        )}

                        <div className="flex justify-between items-center pt-2">
                          <div className="text-2xl font-bold">Total Amount</div>
                          <div className="text-3xl font-bold text-orange-500">₹{total.toLocaleString()}</div>
                        </div>
                      </div>

                      <div className="flex justify-between mt-8">
                        <button onClick={handleBack} className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-all">
                          Back
                        </button>
                        <button 
                          onClick={handlePay}
                          className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-all flex items-center gap-2"
                        >
                          Confirm & Pay
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
