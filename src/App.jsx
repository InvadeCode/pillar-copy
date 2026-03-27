import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, MapPin, Home, BedDouble, Bath, Square, 
  ChevronDown, Star, Shield, Zap, ArrowRight, Menu, X, Heart, Quote, Award, CheckCircle2,
  LineChart, Users, Target, PhoneCall, Calendar, MessageCircle, Navigation, Phone, Mail, Clock, TrendingUp, Loader2, Send, Bot,
  Play, ArrowUpRight, ChevronUp, Newspaper, Map, BarChart3
} from 'lucide-react';

/* --- GEMINI API INTEGRATION --- */
const fetchGemini = async (prompt, systemInstruction = null, messages = null) => {
  const apiKey = "";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

  let contents = [];
  if (messages && messages.length > 0) {
    contents = messages.map(m => ({
      role: m.role === 'ai' ? 'model' : 'user',
      parts: [{ text: m.text }]
    }));
  } else {
    contents = [{ role: 'user', parts: [{ text: prompt }] }];
  }

  const payload = { contents };
  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  let retries = 0;
  const maxRetries = 5;
  const delays = [1000, 2000, 4000, 8000, 16000];

  while (retries <= maxRetries) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that.";
    } catch (error) {
      if (retries === maxRetries) throw error;
      await new Promise(resolve => setTimeout(resolve, delays[retries]));
      retries++;
    }
  }
};


/* --- CUSTOM HOOKS & ANIMATIONS --- */
function useIntersectionObserver(options) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const currentRef = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, options);

    if (currentRef) observer.observe(currentRef);
    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [options]);

  return [ref, isVisible];
}

const Reveal = ({ children, delay = 0, direction = 'up', className = '' }) => {
  const options = useMemo(() => ({ threshold: 0.1, rootMargin: '0px 0px -50px 0px' }), []);
  const [ref, isVisible] = useIntersectionObserver(options);
  
  let transform = 'translate-y-8';
  if (direction === 'down') transform = '-translate-y-8';
  if (direction === 'left') transform = 'translate-x-8';
  if (direction === 'right') transform = '-translate-x-8';
  if (direction === 'none') transform = 'scale-95';

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : `opacity-0 ${transform}`
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// Trust-building animated counter
const CountUp = ({ end, duration = 2000, prefix = '', suffix = '' }) => {
  const [count, setCount] = useState(0);
  const options = useMemo(() => ({ threshold: 0.5 }), []);
  const [ref, isVisible] = useIntersectionObserver(options);
  
  useEffect(() => {
    if (!isVisible) return;
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easeProgress * end));
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }, [isVisible, end, duration]);

  return <span ref={ref}>{prefix}{count}{suffix}</span>;
};

// FAQ Accordion Component
const FaqItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 py-6">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="flex w-full justify-between items-center text-left focus:outline-none group"
      >
        <h4 className="text-lg font-medium text-slate-900 group-hover:text-sky-600 transition-colors pr-8">{question}</h4>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${isOpen ? 'bg-sky-50 text-sky-600' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>
      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
        <p className="text-slate-500 font-light leading-relaxed">{answer}</p>
      </div>
    </div>
  );
};

/* --- MAIN APP --- */
export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // AI Valuation State
  const [addressInput, setAddressInput] = useState("");
  const [isValuating, setIsValuating] = useState(false);
  const [valuationReport, setValuationReport] = useState("");

  // AI Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: 'Hi! I am the AI assistant for Team Kohli. How can I help you with your real estate journey today?' }
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatOpen]);

  const handleGetValuation = async () => {
    if (!addressInput.trim()) return;
    setIsValuating(true);
    setValuationReport("");
    
    try {
      const systemInst = "You are a highly professional real estate market analyst for Team Esh Kohli in Auckland, NZ.";
      const prompt = `Provide a brief, 2-3 sentence market overview for the real estate area of: ${addressInput}. Mention current buyer demand, general vibe, and market trends. Keep it highly professional and encouraging. Assume the location is in or near Auckland, NZ unless specified otherwise. End exactly with this sentence: "For a precise, data-driven valuation of your specific property, book a strategy call with Esh."`;
      
      const report = await fetchGemini(prompt, systemInst);
      setValuationReport(report);
    } catch(e) {
      setValuationReport("Unable to fetch real-time market data at this moment. Please contact Esh directly for a comprehensive valuation.");
    } finally {
      setIsValuating(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const userMsg = { role: 'user', text: chatInput };
    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const systemInst = "You are the AI assistant for Esh Kohli, a top 1% real estate agent in South Auckland, New Zealand. Answer questions about buying, selling, the local real estate market, and Team Kohli's services. Keep answers concise (1-3 sentences), highly professional, and friendly. Do not invent fake property listings. If asked about specific home prices, advise them to book a call with Esh. Use a premium, helpful tone.";
      
      const aiText = await fetchGemini(null, systemInst, updatedMessages);
      setChatMessages(prev => [...prev, { role: 'ai', text: aiText }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'ai', text: "Sorry, I'm having trouble connecting right now. Please call or email Team Kohli directly." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  /* --- DATA ARRAYS --- */
  const properties = [
    { id: 1, price: "$1,250,000", title: "Woodland Glass Villa", address: "124 Beverly Hills, California", beds: 4, baths: 3, sqft: "3,200", img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", tag: "Popular" },
    { id: 2, price: "$850,000", title: "Modern Skyline Penthouse", address: "89 Manhattan Ave, New York", beds: 3, baths: 2, sqft: "2,100", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", tag: "New" },
    { id: 3, price: "$2,100,000", title: "Sunset Beach Mansion", address: "45 Ocean Drive, Miami", beds: 5, baths: 4, sqft: "5,400", img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", tag: "Luxury" }
  ];

  const features = [
    { icon: LineChart, title: "Data-Driven Pricing", desc: "Esh leverages hyper-local market analytics to price your property perfectly, maximizing your return without letting it sit stagnant." },
    { icon: Users, title: "Private Buyer Network", desc: "Gain exclusive access to Esh's private database of high-net-worth individuals and actively searching, pre-approved buyers." },
    { icon: Target, title: "Masterful Negotiation", desc: "With hundreds of successful closings, Esh personally handles the negotiation table to ensure you leave no money behind." }
  ];

  const processSteps = [
    { step: "01", title: "Strategic Valuation", desc: "We don't just guess. We analyze recent sales, market trends, and unique property features." },
    { step: "02", title: "Premium Positioning", desc: "From high-end staging to cinematic video tours, we make your property visually undeniable." },
    { step: "03", title: "Targeted Campaigns", desc: "Your listing is pushed aggressively across digital channels and our private broker network." },
    { step: "04", title: "Closing the Deal", desc: "We manage the complexities of contracts and negotiations to secure the best possible terms." }
  ];

  const neighborhoods = [
    { name: "Papatoetoe", props: "14 Active Listings", img: "https://images.unsplash.com/photo-1515263487990-61b07816b324?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { name: "Mangere Bridge", props: "8 Active Listings", img: "https://images.unsplash.com/photo-1449844908441-8829872d2607?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { name: "Manurewa", props: "22 Active Listings", img: "https://images.unsplash.com/photo-1510627498534-cf7e9002facc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { name: "Flat Bush", props: "19 Active Listings", img: "https://images.unsplash.com/photo-1605276374104-aa237a7b9711?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { name: "Karaka", props: "5 Active Listings", img: "https://images.unsplash.com/photo-1588880331179-bc9b93a8cb65?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { name: "Papakura", props: "11 Active Listings", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
  ];

  const faqs = [
    { q: "How do you determine my home's value?", a: "We use a combination of recent comparative sales (CMA), current market trends, neighborhood demand, and the unique premium features of your specific property to formulate a highly accurate, aggressive pricing strategy." },
    { q: "Should I renovate before selling?", a: "Not always. Certain renovations yield a high ROI, while others do not. During our initial strategy call, we will walk through your property and advise you on exactly what to touch (and what to leave alone) to maximize your sale price." },
    { q: "How long does the selling process take?", a: "While the Auckland market fluctuates, our average days-on-market is significantly lower than the industry average. From staging and photography to the final gavel, a typical campaign runs 3 to 4 weeks before a successful auction or negotiation." },
    { q: "Do you have buyers looking right now?", a: "Yes. Team Kohli maintains a private, actively managed database of pre-approved buyers, investors, and high-net-worth individuals actively looking for properties in South Auckland." }
  ];

  const press = [
    { quote: "Esh Kohli is redefining how premium real estate is marketed and sold in the South Auckland sector.", source: "Forbes Real Estate", logo: "Forbes" },
    { quote: "A masterclass in negotiation and digital property positioning.", source: "The Wall Street Journal", logo: "WSJ" },
    { quote: "Team Kohli consistently shatters local neighborhood records through their relentless buyer network.", source: "Luxury Property Mag", logo: "Luxury Real Estate" }
  ];

  const testimonials = [
    { id: 1, name: "Sarah & James Mitchell", role: "First-Time Buyers", text: "Esh and his team made what we thought would be a terrifying process feel like a breeze. Their transparency and dedication to finding us the perfect home was unmatched.", rating: 5 },
    { id: 2, name: "David Chen", role: "Property Investor", text: "I've worked with dozens of agents over the last decade. The level of market insight and negotiation skill Team Kohli brings to the table is simply on another level.", rating: 5 },
    { id: 3, name: "Elena Rodriguez", role: "Seller", text: "They sold our property in just 14 days over the asking price. The marketing campaign was flawless, and the communication was exceptional from day one.", rating: 5 }
  ];

  return (
    <div className="bg-[#fafafa] text-slate-800 font-sans min-h-screen selection:bg-sky-500 selection:text-white pb-16 md:pb-0 relative overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600&display=swap');
        .font-sans { font-family: 'Montserrat', sans-serif; }
        .glass-nav { 
          background: rgba(15, 23, 42, 0.4); 
          backdrop-filter: blur(16px); 
          -webkit-backdrop-filter: blur(16px); 
          border-bottom: 1px solid rgba(255, 255, 255, 0.1); 
        }
      `}</style>

      {/* Floating Action Button & AI Chat Modal */}
      <div className="fixed bottom-6 right-6 z-[100]">
        {isChatOpen && (
          <div className="absolute bottom-20 right-0 w-[90vw] sm:w-[350px] bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col transition-all origin-bottom-right">
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-sky-400" />
                <span className="font-medium text-sm">Esh's AI Assistant</span>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="h-80 overflow-y-auto p-4 bg-slate-50 flex flex-col gap-4">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'ai' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[85%] p-3 rounded-lg text-sm leading-relaxed ${msg.role === 'ai' ? 'bg-white border border-slate-200 text-slate-700' : 'bg-sky-500 text-white'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 text-slate-700 p-3 rounded-lg flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-500" /> <span className="text-xs">Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question..." 
                className="flex-1 bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-sm outline-none focus:border-sky-400 transition-colors"
              />
              <button type="submit" disabled={isChatLoading || !chatInput.trim()} className="bg-slate-900 text-white p-2 rounded-md hover:bg-sky-600 disabled:opacity-50 transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`bg-gradient-to-r from-blue-700 to-sky-500 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-sky-500/30 hover:scale-110 transition-transform duration-300 group ${!isChatOpen && 'animate-bounce hover:animate-none'}`}
        >
          {isChatOpen ? <X className="w-6 h-6" /> : (
            <>
              <MessageCircle className="w-6 h-6 group-hover:hidden" />
              <span className="hidden group-hover:block text-[10px] font-medium uppercase tracking-wider">✨ AI</span>
            </>
          )}
        </button>
      </div>

      {/* Hero Wrapper */}
      <div className="relative bg-slate-900 overflow-hidden min-h-[90vh] flex flex-col items-center">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
          <source src="https://video.wixstatic.com/video/548938_d64a08c452df4533a9b4326008cdb518/1080p/mp4/file.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-slate-900/40 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
        
        {/* Minimal Navbar */}
        <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'glass-nav py-4' : 'py-6 bg-transparent'}`}>
          <div className="w-full max-w-7xl mx-auto px-6 lg:px-12 flex justify-between items-center">
            <div className="text-xl md:text-2xl font-medium tracking-wide flex items-center gap-2 cursor-pointer text-white">
              ESH KOHLI
            </div>
            
            <div className="hidden lg:flex items-center gap-8 text-[11px] uppercase tracking-widest font-medium text-white/90">
              <a href="tel:+64220453063" className="flex items-center gap-2 hover:text-sky-300 transition-colors"><Phone className="w-3.5 h-3.5"/> +64 22 045 3063</a>
              <a href="mailto:eshpreet.kohli@harcourts.co.nz" className="flex items-center gap-2 hover:text-sky-300 transition-colors"><Mail className="w-3.5 h-3.5"/> eshpreet.kohli@harcourts.co.nz</a>
              <span className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5"/> Auckland, NZ</span>
            </div>

            <button className="lg:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Hero Copy */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 mt-32 md:mt-48 mb-40 flex flex-col items-start text-left">
          <Reveal delay={100}>
            <div className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-blue-900/50 to-sky-500/30 border border-sky-400/30 text-sky-100 text-[11px] font-medium tracking-[0.2em] uppercase mb-8 backdrop-blur-md rounded-md">
              Everything Real Estate
            </div>
          </Reveal>
          
          <Reveal delay={200}>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-medium leading-[1.1] tracking-tight text-white mb-6 max-w-4xl">
              Find a home that perfectly fits your <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-300">lifestyle.</span>
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="text-base md:text-xl text-slate-300 mb-8 leading-relaxed font-light max-w-2xl tracking-wide">
              Experience real estate reimagined. Discover curated properties, transparent pricing, and seamless transactions in one place.
            </p>
          </Reveal>
        </div>
      </div>

      {/* Overlapping Seller Lead Capture */}
      <div className="relative z-20 w-full max-w-5xl mx-auto px-6 lg:px-12 -mt-20 md:-mt-16">
        <Reveal delay={400}>
          <div className="bg-white shadow-2xl shadow-slate-200/50 p-8 md:p-12 border border-slate-100 rounded-xl flex flex-col md:flex-row items-start md:items-center gap-10">
            <div className="flex-1 text-center md:text-left w-full">
              <div className="text-sky-500 font-medium tracking-[0.15em] text-[11px] uppercase mb-3">Free Market Analysis</div>
              <h3 className="text-3xl md:text-4xl font-medium text-slate-900 mb-3">What is your home worth?</h3>
              <p className="text-base text-slate-500 font-light">Enter your address to get an AI-powered, data-driven market estimate today.</p>
            </div>

            <div className="w-full flex-[1.2] flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row gap-4 w-full">
                <div className="flex-1 flex items-center bg-white border border-slate-200 rounded-lg px-4 h-14 shadow-sm focus-within:border-sky-400 focus-within:ring-1 focus-within:ring-sky-400 transition-all">
                  <MapPin className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
                  <input 
                    type="text" 
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder="Enter your suburb or street..." 
                    className="w-full bg-transparent border-none outline-none text-slate-800 font-medium text-sm placeholder:text-slate-400 placeholder:font-light"
                    onKeyDown={(e) => e.key === 'Enter' && handleGetValuation()}
                  />
                </div>
                <button 
                  onClick={handleGetValuation}
                  disabled={isValuating || !addressInput.trim()}
                  className="bg-sky-500 text-white h-14 px-8 font-medium text-sm tracking-wide flex items-center justify-center gap-2 hover:bg-sky-600 transition-colors rounded-md shadow-md shadow-sky-500/20 whitespace-nowrap disabled:opacity-70"
                >
                  {isValuating ? <Loader2 className="w-5 h-5 animate-spin" /> : '✨ GET VALUE'}
                </button>
              </div>

              {(isValuating || valuationReport) && (
                <div className="w-full mt-2 p-5 bg-sky-50/50 rounded-lg border border-sky-100 flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="mt-1 shrink-0">
                    {isValuating ? <Loader2 className="w-5 h-5 text-sky-500 animate-spin" /> : <Bot className="w-5 h-5 text-sky-500" />}
                  </div>
                  <div className="text-sm text-slate-700 font-medium leading-relaxed">
                    {isValuating ? "Analyzing recent neighborhood data, trends, and market conditions..." : valuationReport}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>

      {/* NEW SOCIAL PROOF 1: Recognized / Trusted By Bar */}
      <section className="py-12 border-b border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-[6%] text-center">
           <Reveal>
             <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400 mb-6">Recognized & Trusted Industry Leader</p>
             <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16 opacity-40 grayscale">
                <div className="font-serif text-xl font-bold">THE WALL STREET JOURNAL.</div>
                <div className="font-sans text-xl font-black tracking-tighter">Forbes</div>
                <div className="font-serif text-xl italic">Luxury Real Estate</div>
                <div className="font-sans text-xl font-bold tracking-widest uppercase">Bloomberg</div>
             </div>
           </Reveal>
        </div>
      </section>

      {/* Trust & Authority Stats */}
      <section className="py-24 px-[6%]">
        <div className="max-w-7xl mx-auto">
          <div className="bg-slate-900 p-12 md:p-16 text-white shadow-xl shadow-slate-200/50 relative overflow-hidden rounded-2xl">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600 rounded-full blur-[100px] opacity-20 pointer-events-none"></div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left divide-y md:divide-y-0 md:divide-x divide-slate-800">
              <Reveal delay={100} direction="up" className="md:px-8 first:pl-0">
                <div className="text-sky-400 mb-2 font-medium tracking-widest uppercase text-[10px]">Total Sales Volume</div>
                <div className="text-4xl md:text-5xl font-medium tracking-tight mb-3">
                  <CountUp prefix="$" end={550} suffix="M+" />
                </div>
                <p className="text-slate-400 text-sm font-light leading-relaxed">Successfully negotiated and closed across all property types.</p>
              </Reveal>
              
              <Reveal delay={200} direction="up" className="md:px-8 pt-8 md:pt-0">
                <div className="text-sky-400 mb-2 font-medium tracking-widest uppercase text-[10px]">Properties Sold</div>
                <div className="text-4xl md:text-5xl font-medium tracking-tight mb-3">
                  <CountUp end={600} suffix="+" />
                </div>
                <p className="text-slate-400 text-sm font-light leading-relaxed">Happy families and investors successfully relocated.</p>
              </Reveal>

              <Reveal delay={300} direction="up" className="md:px-8 pt-8 md:pt-0 border-transparent">
                <div className="text-sky-400 mb-2 font-medium tracking-widest uppercase text-[10px]">Client Satisfaction</div>
                <div className="text-4xl md:text-5xl font-medium tracking-tight mb-3">
                  <CountUp end={99} suffix="%" />
                </div>
                <p className="text-slate-400 text-sm font-light leading-relaxed">Based on verified post-sale client reviews and feedback.</p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-24 px-[6%]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div className="max-w-3xl">
              <Reveal>
                <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">The Esh Kohli Advantage</div>
                <h2 className="text-4xl md:text-5xl lg:text-5xl font-medium text-slate-900 tracking-tight leading-tight">
                  Selling your home shouldn't be a gamble. Partner with a proven expert.
                </h2>
              </Reveal>
            </div>
            <Reveal delay={200} className="md:pb-2">
              <p className="text-sm md:text-base text-slate-500 font-light max-w-sm leading-relaxed">
                We combine aggressive marketing, an elite buyer network, and relentless negotiation to get you the highest possible price.
              </p>
            </Reveal>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Reveal key={idx} delay={idx * 150} direction="up">
                <div className="group h-full bg-white p-8 border border-slate-100 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-100/50 transition-all duration-500 rounded-xl">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 group-hover:bg-sky-50 group-hover:border-sky-100 transition-all duration-500 rounded-lg">
                    <feature.icon className="w-5 h-5 text-slate-700 group-hover:text-sky-600 transition-colors" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-500 leading-relaxed font-light text-sm">{feature.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 1: Cinematic Marketing Showcase */}
      <section className="py-32 px-[6%] bg-slate-950 border-y border-slate-800 text-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <Reveal>
              <div className="text-sky-400 font-medium tracking-widest text-[10px] uppercase mb-4">Premium Presentation</div>
              <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6">We don't just list homes. We launch them.</h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-slate-400 font-light text-base leading-relaxed mb-8">
                In today's digital age, buyers fall in love through a screen before they ever step foot in the door. Our in-house production team creates cinematic video tours, drone photography, and twilight imagery that stops scrolling and starts bidding wars.
              </p>
              <button className="flex items-center gap-3 text-sky-400 hover:text-white transition-colors font-medium tracking-wide text-sm group">
                <Play className="w-8 h-8 p-2 bg-sky-500/20 rounded-full group-hover:bg-sky-500 group-hover:text-white transition-all" fill="currentColor"/> 
                Watch a Sample Marketing Campaign
              </button>
            </Reveal>
          </div>
          <Reveal delay={300} direction="left" className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer border border-slate-800">
            <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" alt="Cinematic Tour" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80" />
            <div className="absolute inset-0 bg-slate-900/30 group-hover:bg-slate-900/10 transition-colors"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center group-hover:bg-sky-500 group-hover:border-transparent transition-all duration-300 shadow-xl">
                <Play className="w-8 h-8 text-white ml-1" fill="currentColor"/>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About / Meet the Expert */}
      <section className="py-24 px-[6%] bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <Reveal direction="right" className="relative">
              <div className="relative overflow-hidden aspect-[4/5] shadow-xl border border-slate-200 rounded-xl bg-slate-100">
                <img src="https://static.wixstatic.com/media/548938_64b05f3c414c41f8a10b31161d30efd9~mv2.jpg" alt="Esh Kohli Real Estate Agent" className="w-full h-full object-cover grayscale opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-8 left-8 text-white">
                  <div className="text-3xl font-medium tracking-wide">Esh Kohli</div>
                  <div className="font-light text-[11px] tracking-widest uppercase mt-2 text-sky-300">Lead Agent & Founder</div>
                </div>
              </div>
            </Reveal>

            <div>
              <Reveal delay={100}>
                <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">The Team Behind The Sales</div>
                <h2 className="text-4xl md:text-5xl font-medium text-slate-900 mb-6 leading-tight tracking-tight">Strength of a <br/>Coordinated Team.</h2>
              </Reveal>
              <Reveal delay={200}>
                <p className="text-slate-600 text-base leading-relaxed mb-6 font-light">
                  When you sell with Team Esh Kohli, you aren't just getting an agent—you gain the strength of a coordinated 10+ member team working relentlessly behind the scenes.
                </p>
                <p className="text-slate-600 text-base leading-relaxed mb-10 font-light">
                  We ensure your property is marketed flawlessly, every enquiry is answered instantly, and negotiations are handled with precision so no opportunity slips through the cracks.
                </p>
              </Reveal>
              
              <Reveal delay={300}>
                <ul className="space-y-4 mb-10">
                  {['Dedicated Marketing Specialists', '24/7 Enquiry Response Team', 'Expert Negotiation Strategies'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-800 font-normal text-sm tracking-wide">
                      <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <button className="bg-slate-900 text-white px-8 py-4 font-medium text-xs uppercase tracking-widest hover:bg-slate-800 transition-all duration-300 rounded-md">
                  Meet the Entire Team
                </button>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION 2: Areas of Expertise (Neighborhoods) */}
      <section className="py-24 px-[6%] bg-[#fafafa]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
             <Reveal>
              <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">Local Authority</div>
              <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight">Areas of Expertise</h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-slate-500 font-light text-base max-w-sm md:text-right">
                We intimately know the streets, schools, and subtle market shifts across South Auckland's most desired suburbs.
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {neighborhoods.map((hood, i) => (
              <Reveal key={i} delay={i * 100} className="relative group rounded-xl overflow-hidden aspect-[4/3] cursor-pointer">
                <img src={hood.img} alt={hood.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out grayscale group-hover:grayscale-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300"></div>
                <div className="absolute bottom-6 left-6 text-white flex flex-col items-start">
                  <h4 className="text-2xl font-medium mb-1 group-hover:-translate-y-1 transition-transform duration-300">{hood.name}</h4>
                  <div className="flex items-center gap-2 text-sky-300 text-[10px] uppercase tracking-widest font-medium opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 delay-75">
                    {hood.props} <ArrowUpRight className="w-3 h-3" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* The Proven Process */}
      <section className="py-24 px-[6%] bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <Reveal className="text-center mb-20 max-w-2xl mx-auto">
            <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">How We Win</div>
            <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight mb-6">The Kohli Method.</h2>
            <p className="text-slate-500 font-light text-base">A systematic, stress-free approach designed to sell your property faster and for a premium price.</p>
          </Reveal>

          <div className="grid md:grid-cols-4 gap-8">
            {processSteps.map((step, idx) => (
              <Reveal key={idx} delay={idx * 150} direction="up" className="relative group">
                {idx < processSteps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-px bg-slate-200 group-hover:bg-sky-200 transition-colors z-0"></div>
                )}
                
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-white border border-slate-200 flex items-center justify-center text-lg font-medium text-slate-300 mb-6 group-hover:border-sky-500 group-hover:text-sky-600 transition-all duration-500 rounded-full shadow-sm">
                    {step.step}
                  </div>
                  <h3 className="text-base font-medium text-slate-900 mb-3">{step.title}</h3>
                  <p className="text-slate-500 font-light text-sm leading-relaxed">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 3: Local Market Insights */}
      <section className="py-24 px-[6%] bg-[#fafafa]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
             <Reveal>
              <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">Live Data</div>
              <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight mb-6 leading-tight">Auckland Market at a Glance.</h2>
              <p className="text-slate-500 font-light text-base leading-relaxed mb-8">
                We stay ahead of the curve. While the broader market fluctuates, Team Kohli's data-driven strategies consistently outperform regional averages.
              </p>
              <button className="flex items-center gap-2 text-slate-800 font-medium text-xs uppercase tracking-widest hover:text-sky-600 transition-colors">
                Download Full Q3 Report <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>
          </div>
          
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4 md:gap-6">
             <Reveal delay={100} className="bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
                <div className="w-10 h-10 bg-sky-50 text-sky-500 rounded-full flex items-center justify-center mb-6"><Clock className="w-5 h-5"/></div>
                <div className="text-4xl font-medium text-slate-900 mb-2">14 Days</div>
                <div className="text-sm text-slate-500 font-light mb-1">Average Time on Market</div>
                <div className="text-xs text-emerald-500 font-medium flex items-center gap-1"><TrendingUp className="w-3 h-3"/> 65% faster than average</div>
             </Reveal>
             <Reveal delay={200} className="bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
                <div className="w-10 h-10 bg-sky-50 text-sky-500 rounded-full flex items-center justify-center mb-6"><Award className="w-5 h-5"/></div>
                <div className="text-4xl font-medium text-slate-900 mb-2">108%</div>
                <div className="text-sm text-slate-500 font-light mb-1">Sale vs. List Price Ratio</div>
                <div className="text-xs text-emerald-500 font-medium flex items-center gap-1"><TrendingUp className="w-3 h-3"/> Consistent premium results</div>
             </Reveal>
             <Reveal delay={300} className="bg-slate-900 p-8 border border-slate-800 rounded-xl shadow-xl text-white sm:col-span-2 flex flex-col sm:flex-row justify-between items-center gap-6">
                <div>
                  <div className="text-sky-400 font-medium tracking-widest text-[10px] uppercase mb-2">Active Database</div>
                  <div className="text-2xl font-medium mb-1">10,000+ Pre-Approved Buyers</div>
                  <div className="text-sm text-slate-400 font-light">Waiting for properties like yours.</div>
                </div>
                <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center shrink-0">
                   <Users className="w-6 h-6 text-white"/>
                </div>
             </Reveal>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section id="listings" className="py-32 px-[6%] bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-16">
            <Reveal>
              <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">Exclusive Listings</div>
              <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight">Curated Properties</h2>
            </Reveal>
            <Reveal delay={200} className="hidden md:block">
              <button className="flex items-center gap-2 text-slate-800 font-medium text-xs uppercase tracking-widest hover:text-sky-600 transition-colors">
                View All Properties <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property, idx) => (
              <Reveal key={property.id} delay={idx * 150} className="group">
                <div className="bg-white p-4 border border-slate-200 hover:border-sky-200 hover:shadow-xl hover:shadow-sky-100/40 transition-all duration-500 cursor-pointer rounded-xl">
                  
                  <div className="relative aspect-[4/3] overflow-hidden mb-6 rounded-lg">
                    <img src={property.img} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                    <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors duration-500"></div>
                    
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1.5 text-[9px] font-medium uppercase tracking-widest bg-white/90 backdrop-blur-md text-slate-800 rounded-md shadow-sm">
                        {property.tag}
                      </span>
                    </div>
                    
                    <div className="absolute bottom-4 left-4 bg-slate-900 px-4 py-2 rounded-md shadow-lg">
                      <span className="font-medium text-sm text-white">{property.price}</span>
                    </div>
                  </div>

                  <div className="px-2">
                    <h4 className="text-lg font-medium text-slate-900 mb-2 truncate group-hover:text-sky-600 transition-colors">{property.title}</h4>
                    <p className="text-slate-500 text-xs flex items-center gap-2 mb-6 font-light uppercase tracking-wide">
                      <MapPin className="w-3 h-3 text-sky-500"/> {property.address}
                    </p>
                    
                    <div className="flex items-center gap-6 text-xs text-slate-700 border-t border-slate-100 pt-5 font-medium uppercase tracking-wider">
                      <div className="flex items-center gap-2"><BedDouble className="w-4 h-4 text-sky-500"/> {property.beds}</div>
                      <div className="flex items-center gap-2"><Bath className="w-4 h-4 text-sky-500"/> {property.baths}</div>
                      <div className="flex items-center gap-2"><Square className="w-4 h-4 text-sky-500"/> {property.sqft} sqft</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Successes / Case Studies */}
      <section className="py-32 px-[6%] bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <Reveal>
              <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">Proven Results</div>
              <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight">Recent Record-Breaking Sales</h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="text-slate-500 font-light text-base max-w-md md:text-right">
                We don't just list homes; we engineer bidding wars. See how our strategic approach translates into real-world premium results.
              </p>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { addr: "21 Ridgehill Rise", img: "https://images.unsplash.com/photo-1600607688969-a5bfcd646d56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", stat1: "Sold in 4 Days", stat2: "112% of Asking", icon: Clock },
              { addr: "6 Trimmer Terrace", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", stat1: "8 Offers Received", stat2: "Record Suburb Price", icon: TrendingUp },
              { addr: "14 Miro Road", img: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", stat1: "Off-Market Sale", stat2: "Cash Buyer Match", icon: Users }
            ].map((item, idx) => (
              <Reveal key={idx} delay={idx * 150} className="group">
                <div className="bg-white rounded-xl overflow-hidden border border-slate-200 hover:shadow-xl hover:shadow-sky-100/50 transition-all duration-500">
                  <div className="h-48 overflow-hidden relative">
                    <img src={item.img} alt={item.addr} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                    <div className="absolute inset-0 bg-slate-900/20"></div>
                  </div>
                  <div className="p-8">
                    <h4 className="font-medium text-lg text-slate-900 mb-6 border-b border-slate-100 pb-4">{item.addr}</h4>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center text-sky-500"><item.icon className="w-4 h-4"/></div>
                        <span className="text-sm font-medium text-slate-700">{item.stat1}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600"><Award className="w-4 h-4"/></div>
                        <span className="text-sm font-medium text-slate-700">{item.stat2}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 4: Press & Media (Editorial) */}
      <section className="py-24 px-[6%] bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
           <Reveal className="text-center mb-16 max-w-2xl mx-auto">
            <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">Making Headlines</div>
            <h2 className="text-3xl md:text-4xl font-medium text-slate-900 tracking-tight">Featured In The Press</h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {press.map((p, i) => (
              <Reveal key={i} delay={i * 150} className="text-center md:text-left">
                 <Newspaper className="w-8 h-8 text-slate-300 mx-auto md:mx-0 mb-6" />
                 <p className="text-slate-700 font-medium leading-relaxed italic text-lg mb-6">"{p.quote}"</p>
                 <div className="w-12 h-px bg-sky-500 mx-auto md:mx-0 mb-4"></div>
                 <div className="font-bold text-slate-900 text-sm">{p.logo}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials / Social Proof */}
      <section className="py-32 px-[6%] bg-slate-900 text-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto relative z-10">
          <Reveal className="text-center mb-20 max-w-2xl mx-auto">
            <div className="text-sky-400 font-medium tracking-widest text-[10px] uppercase mb-4">Client Success Stories</div>
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6">Don't just take our word for it.</h2>
            <p className="text-slate-300 font-light text-base leading-relaxed">Read what our recent buyers and sellers have to say about their experience working with our dedicated team.</p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <Reveal key={testimonial.id} delay={idx * 150} direction="up" className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-8 hover:bg-slate-800 transition-colors duration-300 rounded-xl">
                <Quote className="w-8 h-8 text-sky-500/50 mb-6" />
                <p className="text-slate-200 font-light text-sm leading-relaxed mb-8">"{testimonial.text}"</p>
                <div className="border-t border-slate-700/50 pt-6 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-white text-sm">{testimonial.name}</div>
                    <div className="text-[10px] text-sky-400 uppercase tracking-widest font-medium mt-1.5">{testimonial.role}</div>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 5: FAQs */}
      <section className="py-32 px-[6%] bg-[#fafafa] border-t border-slate-200">
        <div className="max-w-4xl mx-auto">
          <Reveal className="text-center mb-16">
            <div className="text-sky-600 font-medium tracking-widest text-[10px] uppercase mb-4">Clarity First</div>
            <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight">Frequently Asked Questions</h2>
          </Reveal>
          
          <div className="border-t border-slate-200">
            {faqs.map((faq, i) => (
              <Reveal key={i} delay={i * 100}>
                <FaqItem question={faq.q} answer={faq.a} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEW SECTION 6: VIP Newsletter (Lead Capture) */}
      <section className="py-24 px-[6%] bg-slate-900 relative overflow-hidden border-y border-slate-800">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-sky-500/20 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 text-center md:text-left">
             <Reveal>
               <div className="w-12 h-12 bg-sky-500/20 text-sky-400 rounded-full flex items-center justify-center mx-auto md:mx-0 mb-6">
                 <Mail className="w-5 h-5"/>
               </div>
               <h2 className="text-3xl md:text-4xl font-medium text-white tracking-tight mb-4">Join the Inner Circle.</h2>
               <p className="text-slate-400 font-light leading-relaxed">
                 Sign up for exclusive access to off-market properties, private showings, and monthly Auckland market reports before they hit the public portals.
               </p>
             </Reveal>
          </div>
          <div className="flex-1 w-full">
            <Reveal delay={200}>
              <form className="flex flex-col sm:flex-row gap-3 w-full bg-white/5 p-2 rounded-xl border border-white/10 backdrop-blur-md focus-within:border-sky-500 transition-colors">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="flex-1 bg-transparent border-none outline-none text-white px-4 py-3 sm:py-0 font-light placeholder:text-slate-500"
                  required
                />
                <button type="button" className="bg-sky-500 text-white px-8 py-3 rounded-md font-medium text-xs uppercase tracking-widest hover:bg-sky-400 transition-colors">
                  Subscribe
                </button>
              </form>
              <p className="text-[10px] text-slate-500 mt-4 text-center md:text-left uppercase tracking-widest font-medium">Unsubscribe at any time. We respect your privacy.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CTA / Book a Call */}
      <section className="py-24 px-[6%] bg-white border-b border-slate-200 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-100/50 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto text-center border border-slate-200 bg-white/50 backdrop-blur-xl p-12 md:p-20 shadow-xl shadow-slate-200/50 rounded-2xl relative z-10">
          <Reveal>
            <h2 className="text-4xl md:text-5xl font-medium text-slate-900 tracking-tight mb-6">
              Ready to maximize your property's value?
            </h2>
            <p className="text-slate-500 font-light text-base mb-10 max-w-2xl mx-auto leading-relaxed">
              Skip the guesswork. Book a free, no-obligation strategy session with Esh Kohli today to discover exactly what your home is worth in today's market.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button className="w-full sm:w-auto bg-gradient-to-r from-blue-700 to-sky-500 text-white px-10 py-4 font-medium text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-all duration-300 rounded-md shadow-lg shadow-sky-500/20">
                <Calendar className="w-4 h-4" />
                Book a Strategy Call
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#fafafa] pt-24 pb-12 px-[6%] text-slate-500 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
               <div className="text-xl md:text-2xl font-medium tracking-wide flex items-center gap-2 mb-6 text-slate-900 uppercase">
                ESH KOHLI
              </div>
              <p className="font-light text-sm leading-relaxed max-w-sm mb-8 text-slate-500">
                Reimagining the way you discover, buy, and sell properties in Auckland. Welcome to the future of real estate.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-slate-900 mb-6 uppercase tracking-widest text-[10px]">Company</h4>
              <ul className="space-y-4 text-xs font-light">
                <li><a href="#" className="hover:text-sky-600 transition-colors">About Team Kohli</a></li>
                <li><a href="#" className="hover:text-sky-600 transition-colors">Our Results</a></li>
                <li><a href="#" className="hover:text-sky-600 transition-colors">Contact Us</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-slate-900 mb-6 uppercase tracking-widest text-[10px]">Legal</h4>
              <ul className="space-y-4 text-xs font-light">
                <li><a href="#" className="hover:text-sky-600 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-sky-600 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-sky-600 transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-light">
            <p>© {new Date().getFullYear()} Esh Kohli Real Estate. All rights reserved.</p>
            <p className="uppercase tracking-widest font-medium text-slate-400">Designed for Modern Living.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
