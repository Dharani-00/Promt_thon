import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from './config';
import { Bell, ShoppingCart, Sparkles, Plus, Check } from 'lucide-react';

function App() {
  const [products] = useState(['Milk', 'Bread', 'Coffee', 'Sugar', 'Eggs', 'Butter', 'Cheese']);
  const [cart, setCart] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [isTraining, setIsTraining] = useState(false);

  useEffect(() => {
    const initDb = async () => {
      try {
        setIsTraining(true);
        await axios.post(`${API_BASE_URL}/train`);
        fetchReminders('u1');
      } catch (err) {
        console.error("Failed to train DB", err);
      } finally {
        setIsTraining(false);
      }
    };
    initDb();
  }, []);

  const fetchReminders = async (userId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/reminder/${userId}`);
      setReminders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecommendations = async (product) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/recommend/${product}`);
      setRecommendations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (product) => {
    if (!cart.includes(product)) {
      setCart([...cart, product]);
      fetchRecommendations(product);
    }
  };

  const removeFromCart = (product) => {
    setCart(cart.filter(item => item !== product));
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <Sparkles className="text-primary h-8 w-8" /> 
              Retail AI Assistant
            </h1>
            <p className="text-slate-500 mt-1">Smart shopping tailored for you.</p>
          </div>
          <div className="relative">
             <button className="relative p-3 rounded-full hover:bg-slate-50 transition-colors">
               <ShoppingCart className="h-6 w-6 text-slate-700" />
               {cart.length > 0 && (
                 <span className="absolute top-0 right-0 h-5 w-5 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center">
                   {cart.length}
                 </span>
               )}
             </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            
            {reminders.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
                <h3 className="flex items-center text-amber-800 font-semibold mb-3 gap-2">
                  <Bell className="h-5 w-5" />
                  Upcoming Reminders
                </h3>
                <ul className="space-y-2">
                  {reminders.map((rem, idx) => (
                    <li key={idx} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-amber-100 shadow-sm text-amber-900">
                      <div className="h-2 w-2 rounded-full bg-amber-400"></div>
                      {rem}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Available Products</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.map(p => {
                  const inCart = cart.includes(p);
                  return (
                    <button
                      key={p}
                      onClick={() => inCart ? removeFromCart(p) : addToCart(p)}
                      className={`p-4 rounded-xl border text-left transition-all duration-200 flex justify-between items-center group
                        ${inCart 
                          ? 'border-primary bg-blue-50 text-primary shadow-sm' 
                          : 'border-slate-200 hover:border-primary hover:shadow-md'}`}
                    >
                      <span className="font-medium">{p}</span>
                      {inCart ? (
                        <Check className="h-5 w-5 text-primary" />
                      ) : (
                        <Plus className="h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {recommendations.length > 0 && (
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl shadow-sm border border-blue-100 p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Sparkles className="text-indigo-500 h-5 w-5" />
                  Frequently Bought Together
                </h2>
                <p className="text-slate-600 mb-6 text-sm">Customers who bought your items also purchased:</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendations.map(p => (
                    <div key={p} className="bg-white p-4 rounded-xl shadow-sm border border-indigo-100 flex flex-col justify-between h-32">
                      <span className="font-semibold text-slate-700">{p}</span>
                      <button 
                        onClick={() => addToCart(p)}
                        className="w-full mt-4 bg-indigo-50 text-indigo-600 font-medium py-2 rounded-lg hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-8">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex justify-between items-center">
                Your Cart
                <span className="bg-slate-100 text-slate-600 text-sm py-1 px-3 rounded-full">
                  {cart.length} items
                </span>
              </h2>
              
              {cart.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map(item => (
                    <li key={item} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="font-medium text-slate-700">{item}</span>
                      <button 
                        onClick={() => removeFromCart(item)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {cart.length > 0 && (
                <button className="w-full mt-8 bg-primary text-white font-semibold py-3 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-600 hover:-translate-y-0.5 transition-all">
                  Checkout
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
