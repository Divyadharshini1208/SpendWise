import React, { useState } from 'react';
import { Modal } from './Modal';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { answerExpenseQuery, prepareAiFinancialPayload } from '../utils/insightsEngine';
import { Sparkles, Send, Bot, User, ArrowRight } from 'lucide-react';

export const AiAssistantModal = ({ isOpen, onClose }) => {
  const { transactions, budget } = useData();
  const { currentUser } = useAuth();

  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: `Hello ${currentUser?.name?.split(' ')[0] || 'there'}! I am your AI Financial Assistant. Ask me anything about your spending habits, budget limits, or category breakdown!`
    }
  ]);
  const [isThinking, setIsThinking] = useState(false);

  const sampleQuestions = [
    "Where did I spend the most this month?",
    "How can I reduce my spending?",
    "How much did I spend on food?",
    "Can I afford a ₹5,000 purchase?",
    "Compare my spending with last month."
  ];

  const handleSend = (textToSend = question) => {
    const q = textToSend.trim();
    if (!q) return;

    // Append user message
    const updatedHistory = [...chatHistory, { sender: 'user', text: q }];
    setChatHistory(updatedHistory);
    setQuestion('');
    setIsThinking(true);

    // Simulate AI reasoning and rule-based fallback answer
    setTimeout(() => {
      // Prepare payload for future live LLM backend API call
      const payload = prepareAiFinancialPayload(currentUser, transactions, budget.monthlyLimit, q);
      console.log('AI Financial Assistant Payload Context:', payload);

      const aiAnswer = answerExpenseQuery(q, transactions, budget.monthlyLimit);

      setChatHistory([...updatedHistory, { sender: 'ai', text: aiAnswer }]);
      setIsThinking(false);
    }, 600);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="SpendWise AI Assistant" maxWidth="max-w-xl">
      <div className="flex flex-col h-[480px]">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4">
          {chatHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-700 to-violet-600 flex items-center justify-center text-white shrink-0 shadow-md">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[80%] p-3.5 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-violet-600 text-white rounded-br-none shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/60 dark:border-slate-700/60'
                }`}
              >
                {msg.text}
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 font-bold text-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="flex items-center gap-2 text-xs text-violet-500 font-semibold p-2">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Analyzing your financial records...</span>
            </div>
          )}
        </div>

        {/* Sample Prompt Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
          {sampleQuestions.map((sq, i) => (
            <button
              key={i}
              onClick={() => handleSend(sq)}
              className="px-2.5 py-1 text-[11px] font-medium whitespace-nowrap bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-300 rounded-full border border-violet-200 dark:border-violet-800 hover:bg-violet-100 transition-colors shrink-0"
            >
              {sq}
            </button>
          ))}
        </div>

        {/* Input area */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 pt-2 border-t border-slate-100"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything about your expenses..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-violet-500"
          />
          <button
            type="submit"
            disabled={!question.trim() || isThinking}
            className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-50 transition-colors shadow-md shadow-violet-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </Modal>
  );
};
