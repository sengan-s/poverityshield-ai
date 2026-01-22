
import React, { useState, useEffect, useCallback } from 'react';
import { geminiService } from './services/geminiService';
import { Message, Language } from './types';
import LanguageSwitcher from './components/LanguageSwitcher';
import ChatWindow from './components/ChatWindow';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [error, setError] = useState<string | null>(null);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      // Build history for Gemini
      const history = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: msg.content }]
      }));

      const { text, sources } = await geminiService.sendMessage(inputValue, history);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: text,
        timestamp: new Date(),
        sources: sources,
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      setError("I'm having trouble connecting to the network. Please check your connection.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Do you want to clear your conversation history?")) {
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-slate-50 shadow-2xl relative overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0 z-20 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-lg">
            <i className="fa-solid fa-shield-halved text-xl"></i>
          </div>
          <div>
            <h1 className="text-lg font-lexend font-bold text-slate-800 leading-tight">PovertyShield AI</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SDG 1 Assistant</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={clearChat}
            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            title="Clear Chat"
          >
            <i className="fa-solid fa-trash-can"></i>
          </button>
          <LanguageSwitcher currentLang={language} onSelect={setLanguage} />
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <ChatWindow messages={messages} isLoading={isLoading} />
        
        {error && (
          <div className="mx-4 mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
            <i className="fa-solid fa-circle-exclamation"></i>
            {error}
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-slate-200 p-4 sticky bottom-0 z-20">
        <form onSubmit={handleSendMessage} className="flex gap-2 items-center bg-slate-50 p-1.5 rounded-2xl border border-slate-200 shadow-inner focus-within:border-blue-400 transition-colors">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your question here (e.g. 'ration card eligibility')"
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-700 px-3 py-2 text-sm sm:text-base"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
              !inputValue.trim() || isLoading
                ? 'bg-slate-200 text-slate-400'
                : 'bg-blue-600 text-white shadow-lg hover:bg-blue-700 active:scale-95'
            }`}
          >
            {isLoading ? (
              <i className="fa-solid fa-spinner animate-spin"></i>
            ) : (
              <i className="fa-solid fa-paper-plane"></i>
            )}
          </button>
        </form>
        <p className="text-[10px] text-center text-slate-400 mt-2">
          PovertyShield AI provides information based on official records. Always verify details with local authorities.
        </p>
      </footer>
    </div>
  );
};

export default App;
