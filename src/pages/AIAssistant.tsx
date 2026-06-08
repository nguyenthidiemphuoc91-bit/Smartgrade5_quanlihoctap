import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bot, User, Send, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

export default function AIAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'ai', text: `Chào ${user?.name}! Thầy là Gia Sư AI của con đây. Hôm nay con có câu hỏi gì nào?` }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const prompts = [
    "Giải thích về phân số đi thầy.",
    "Gợi ý cho em bài toán này.",
    "Dịch từ 'Học tập' sang tiếng Anh.",
    "Tại sao bầu trời lại màu xanh?"
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text }]);
    setInput('');
    setIsTyping(true);

    // Mock AI Response
    setTimeout(() => {
      let reply = "Câu hỏi thú vị đấy! Tạm thời thầy chỉ là bản mô phỏng nên trả lời mẫu thôi. Con cứ tiếp tục giữ tinh thần học tập tốt nhé!";
      if (text.toLowerCase().includes('phân số')) {
        reply = "Phân số nghĩa là chia một cái gì đó ra thành nhiều phần bằng nhau. Giống như chia cái bánh pizza thành 4 miếng, em lấy 1 miếng thì đó là 1/4 đấy!";
      } else if (text.toLowerCase().includes('xanh')) {
        reply = "Do bầu khí quyển của Trái đất làm tán xạ ánh sáng Mặt trời. Ánh sáng màu xanh bị tán xạ nhiều nhất nên ta nhìn thấy bầu trời màu xanh đó con.";
      }

      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'ai', text: reply }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-3xl shadow-sm border border-sky-100 overflow-hidden">
      <div className="bg-gradient-to-r from-sky-400 to-indigo-500 p-6 flex items-center gap-4 text-white">
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
          <Bot className="w-8 h-8" />
        </div>
        <div>
          <h2 className="font-bold text-xl">Thầy Giáo AI Thông Minh</h2>
          <p className="text-sky-100 text-sm">Luôn sẵn sàng giải đáp thắc mắc cho con!</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        {messages.map(msg => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id} 
            className={`flex gap-4 max-w-[80%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.sender === 'user' ? 'bg-orange-400' : 'bg-indigo-500'}`}>
              {msg.sender === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
            </div>
            <div className={`p-4 rounded-2xl ${
              msg.sender === 'user' 
                ? 'bg-sky-500 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 rounded-tl-none border border-sky-100 shadow-sm'
            }`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </motion.div>
        ))}
        {isTyping && (
           <div className="flex gap-4 max-w-[80%]">
             <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
             </div>
             <div className="p-4 rounded-2xl bg-white text-slate-800 rounded-tl-none border border-sky-100 shadow-sm flex items-center gap-2">
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-2 h-2 bg-slate-400 rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-slate-400 rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-slate-400 rounded-full" />
             </div>
           </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-sky-100">
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          {prompts.map(prompt => (
            <button 
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="whitespace-nowrap px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-full text-sm font-bold border border-sky-200 transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-orange-400" /> {prompt}
            </button>
          ))}
        </div>
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex gap-2"
        >
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Viết câu hỏi của bạn vào đây..." 
            className="flex-1 p-4 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition outline-none"
          />
          <button 
            type="submit"
            disabled={!input.trim()}
            className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white p-4 rounded-xl transition shadow-md"
          >
            <Send className="w-6 h-6" />
          </button>
        </form>
      </div>
    </div>
  );
}
