import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Save, FileText, AlertCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from './store/store';
import { updateField } from './store/formSlice';
import axios from 'axios';

// Types for Chat
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

function App() {
  const dispatch = useDispatch();
  const formData = useSelector((state: RootState) => state.form);
  
  // State management
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello. I am your AI CRM Assistant. Who did you meet today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 1. Core API Call Logic
  const sendMessageToBackend = async (text: string, isManualForm: boolean = false) => {
    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/chat', {
        message: text,
      });

      const botResponse = res.data.response;
      setMessages(prev => [...prev, { role: 'assistant', content: botResponse }]);
      
      if (isManualForm) {
        // Optional: You could reset the form here on success
        // dispatch(resetForm());
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error connecting to Agent. Is the backend running?' }]);
    } finally {
      setLoading(false);
    }
  };

  // 2. Chat Handler
  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    await sendMessageToBackend(userMsg);
  };

  // 3. Manual Save Handler
  const handleManualSave = async () => {
    if (!formData.hcpName || !formData.product) {
      alert("Please fill in at least HCP Name and Product.");
      return;
    }

    const structuredPrompt = `
      User is submitting a structured form log.
      HCP: ${formData.hcpName}
      Date: ${formData.date}
      Type: ${formData.interactionType}
      Product: ${formData.product}
      Sentiment: ${formData.sentiment}
      Notes: ${formData.notes}
      
      Please run compliance checks and log this interaction immediately.
    `;

    setMessages(prev => [...prev, { 
      role: 'user', 
      content: `[Form Submission] Logging interaction with ${formData.hcpName}...` 
    }]);

    await sendMessageToBackend(structuredPrompt, true);
  };

  return (
    <div className="flex h-screen bg-gray-100 text-slate-800">
      {/* LEFT PANEL: STRUCTURED FORM */}
      <div className="w-1/2 p-8 overflow-y-auto border-r border-gray-300 bg-white">
        <div className="flex items-center gap-2 mb-6 text-indigo-600">
          <FileText size={28} />
          <h1 className="text-2xl font-bold tracking-tight">Interaction Log</h1>
        </div>

        <div className="space-y-6">
          {/* HCP Name Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">HCP Name</label>
            <input 
              type="text" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
              value={formData.hcpName}
              onChange={(e) => dispatch(updateField({ field: 'hcpName', value: e.target.value }))}
              placeholder="e.g. Dr. Alexander Ares"
            />
          </div>

          {/* Date & Type Inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
              <input 
                type="date" 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                value={formData.date}
                onChange={(e) => dispatch(updateField({ field: 'date', value: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                value={formData.interactionType}
                onChange={(e) => dispatch(updateField({ field: 'interactionType', value: e.target.value }))}
              >
                <option>Visit</option>
                <option>Call</option>
                <option>Email</option>
                <option>Conference</option>
              </select>
            </div>
          </div>

          {/* Product Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Product Discussed</label>
            <input 
              type="text" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.product}
              onChange={(e) => dispatch(updateField({ field: 'product', value: e.target.value }))}
              placeholder="e.g. CardioFix"
            />
          </div>

          {/* Sentiment Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Sentiment</label>
            <div className="flex gap-4 mt-1">
              {['Positive', 'Neutral', 'Negative'].map((s) => (
                <button
                  key={s}
                  onClick={() => dispatch(updateField({ field: 'sentiment', value: s }))}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    formData.sentiment === s 
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Notes Textarea */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Notes</label>
            <textarea 
              rows={6}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              value={formData.notes}
              onChange={(e) => dispatch(updateField({ field: 'notes', value: e.target.value }))}
              placeholder="Enter detailed interaction notes..."
            />
          </div>

          {/* The SAVE Button */}
          <button 
            onClick={handleManualSave}
            disabled={loading}
            className={`w-full py-3 text-white font-bold rounded-lg transition flex items-center justify-center gap-2 ${
              loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Save size={20} />
            {loading ? 'Processing...' : 'Save Interaction Log'}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL: AI AGENT CHAT */}
      <div className="w-1/2 flex flex-col bg-gray-50">
        {/* Chat Header */}
        <div className="p-4 border-b bg-white shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="font-semibold text-gray-700">Agent Active</span>
          </div>
          <span className="text-xs text-gray-400">Llama-3.3-70b</span>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[80%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                }`}>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-gray-400 text-sm ml-12">
              <span className="animate-bounce">●</span>
              <span className="animate-bounce delay-75">●</span>
              <span className="animate-bounce delay-150">●</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat Input Area */}
        <div className="p-4 bg-white border-t">
          <div className="flex gap-2">
            <input 
              type="text" 
              className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              placeholder="Type your update here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={loading}
              className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              <Send size={20} />
            </button>
          </div>
          <div className="text-center mt-2">
             <span className="text-xs text-gray-400 flex items-center justify-center gap-1">
               <AlertCircle size={10} />
               AI checks for compliance automatically
             </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
