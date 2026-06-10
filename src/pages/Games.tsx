import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { Gamepad2, Play, Plus, Trophy, Calculator, Star, ArrowRight, Settings2, Rocket, Anchor } from 'lucide-react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { Question, MCQQuestion, TrueFalseQuestion, GameConfig } from '../types';

export default function Games() {
  const { isTeacher } = useAuth();
  const [playing, setPlaying] = useState<string | null>(null);
  const { questions, games, updateGame, addGame, deleteGame } = useAppData();
  const [editingGame, setEditingGame] = useState<GameConfig | null>(null);

  const getIcon = (type: string, className: string) => {
    switch(type) {
      case 'memory': return <Gamepad2 className={className} />;
      case 'math': return <Calculator className={className} />;
      case 'space': return <Rocket className={className} />;
      case 'ocean': return <Anchor className={className} />;
      default: return <Gamepad2 className={className} />;
    }
  };

  const getColorClasses = (type: string) => {
    switch(type) {
      case 'memory': return { bg: 'bg-purple-100', text: 'text-purple-600', btn: 'bg-purple-500 hover:bg-purple-600' };
      case 'math': return { bg: 'bg-orange-100', text: 'text-orange-600', btn: 'bg-orange-500 hover:bg-orange-600' };
      case 'space': return { bg: 'bg-sky-100', text: 'text-sky-600', btn: 'bg-sky-500 hover:bg-sky-600' };
      case 'ocean': return { bg: 'bg-teal-100', text: 'text-teal-600', btn: 'bg-teal-500 hover:bg-teal-600' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-600', btn: 'bg-gray-500 hover:bg-gray-600' };
    }
  };

  if (isTeacher) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-sky-900 font-sans">Quản lý Trò chơi 🎮</h1>
            <p className="text-sky-600 font-medium">Cài đặt và quản lý các trò chơi tương tác cho học sinh.</p>
          </div>
          <div className="flex gap-3">
             <button
               onClick={() => {
                 setEditingGame({
                   id: 'game_' + Date.now().toString(),
                   name: 'Trò chơi mới',
                   description: 'Mô tả trò chơi',
                   iconType: 'space',
                   isActive: false,
                   playCount: 0,
                   maxQuestions: 5
                 });
               }}
               className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition shadow-sm"
             >
               <Plus className="w-5 h-5" /> Tạo trò chơi
             </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map(game => {
            const colors = getColorClasses(game.iconType);
            return (
              <div key={game.id} className="bg-white rounded-3xl p-6 shadow-sm border border-sky-100 flex flex-col hover:shadow-md transition">
                  <div className={`w-12 h-12 ${colors.bg} ${colors.text} rounded-2xl flex items-center justify-center mb-4`}>
                      {getIcon(game.iconType, "w-6 h-6")}
                  </div>
                  <h3 className="text-xl font-bold text-sky-900 mb-2">{game.name}</h3>
                  <p className="text-sky-600 text-sm mb-4">{game.description}</p>
                  <div className="flex gap-4 mt-auto">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 ${game.isActive ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100'}`}>
                       <span className={`w-2 h-2 rounded-full ${game.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></span> {game.isActive ? 'Đang hoạt động' : 'Tạm ẩn'}
                    </span>
                    <span className="text-xs font-bold text-sky-600 bg-sky-100 px-3 py-1 rounded-full">Lượt chơi: {game.playCount}</span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
                    <button onClick={() => setPlaying(game.id)} className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"><Play className="w-4 h-4"/> Xem trước</button>
                    <button onClick={() => setEditingGame(game)} className="text-sm font-bold text-gray-500 hover:text-gray-700 flex items-center gap-1"><Settings2 className="w-4 h-4"/> Cài đặt</button>
                  </div>
              </div>
            );
          })}
        </div>

        {playing && games.find(g => g.id === playing)?.iconType === 'memory' && (
           <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-sky-50 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-sky-900">Bản xem trước: {games.find(g => g.id === playing)?.name}</h2>
                    <button onClick={() => setPlaying(null)} className="text-gray-500 hover:text-red-500 font-bold bg-white px-4 py-2 rounded-xl shadow-sm">Đóng X</button>
                 </div>
                 <MemoryGame onBack={() => setPlaying(null)} />
              </div>
           </div>
        )}

        {playing && games.find(g => g.id === playing)?.iconType === 'math' && (
           <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-orange-50 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-orange-900">Bản xem trước: {games.find(g => g.id === playing)?.name}</h2>
                    <button onClick={() => setPlaying(null)} className="text-gray-500 hover:text-red-500 font-bold bg-white px-4 py-2 rounded-xl shadow-sm">Đóng X</button>
                 </div>
                 <MathGame onBack={() => setPlaying(null)} />
              </div>
           </div>
        )}

        {playing && (games.find(g => g.id === playing)?.iconType === 'space' || games.find(g => g.id === playing)?.iconType === 'ocean') && (
           <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-sky-50 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-sky-900">Bản xem trước: {games.find(g => g.id === playing)?.name}</h2>
                    <button onClick={() => setPlaying(null)} className="text-gray-500 hover:text-red-500 font-bold bg-white px-4 py-2 rounded-xl shadow-sm">Đóng X</button>
                 </div>
                 <QuestionsGame type={games.find(g => g.id === playing)?.iconType as 'space'|'ocean'} questions={questions} gameConfig={games.find(g => g.id === playing)} onBack={() => setPlaying(null)} />
              </div>
           </div>
        )}
        
        {editingGame && (
          <SettingsModal 
            game={editingGame} 
            questions={questions}
            onClose={() => setEditingGame(null)} 
            onSave={async (updatedGame) => { 
              if (games.some(g => g.id === updatedGame.id)) {
                await updateGame(updatedGame);
              } else {
                await addGame(updatedGame);
              }
              setEditingGame(null); 
            }} 
            onDelete={async (gameId) => {
              if (window.confirm('Bạn có chắc chắn muốn xóa trò chơi này?')) {
                await deleteGame(gameId);
                setEditingGame(null);
              }
            }}
          />
        )}
      </div>
    );
  }

  // Student view
  const activeGame = games.find(g => g.id === playing);

  if (activeGame?.iconType === 'memory') {
    return <MemoryGame onBack={() => setPlaying(null)} />;
  }
  
  if (activeGame?.iconType === 'math') {
    return <MathGame onBack={() => setPlaying(null)} />;
  }

  if (activeGame?.iconType === 'space' || activeGame?.iconType === 'ocean') {
    return <QuestionsGame type={activeGame.iconType as 'space'|'ocean'} questions={questions} gameConfig={activeGame} onBack={() => setPlaying(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-sky-900 font-sans">Trò chơi Tương tác 🎮</h1>
          <p className="text-sky-600 font-medium">Vừa chơi vừa học, nhận nhiều điểm XP nhé!</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.filter(g => g.isActive).map(game => {
          const colors = getColorClasses(game.iconType);
          return (
            <motion.div 
               key={game.id}
               whileHover={{ y: -5 }}
               className="bg-white rounded-3xl p-6 shadow-sm border border-sky-100 flex flex-col hover:shadow-md transition"
             >
               <div className={`w-16 h-16 ${colors.bg} ${colors.text} rounded-2xl flex items-center justify-center mb-4`}>
                  {getIcon(game.iconType, "w-8 h-8")}
               </div>
               <h3 className={`text-xl font-bold text-sky-900 mb-2`}>{game.name}</h3>
               <p className="text-sky-600 text-sm mb-6">{game.description}</p>
               <button
                  onClick={() => setPlaying(game.id)}
                  className={`mt-auto flex items-center justify-center gap-2 w-full ${colors.btn} text-white py-3 rounded-xl font-bold transition shadow-sm`}
               >
                  <Play className="w-5 h-5" /> Chơi Ngay
               </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// Simple Memory Game Component
const CARD_EMOJIS = ['🐶', '🐱', '🐼', '🦊', '🦁', '🐸', '🐨', '🐰'];

function MemoryGame({ onBack }: { onBack: () => void }) {
  const [cards, setCards] = useState<{id: number, emoji: string, isFlipped: boolean, isMatched: boolean}[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const { width, height } = useWindowSize();

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    const shuffled = [...CARD_EMOJIS, ...CARD_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji, isFlipped: false, isMatched: false }));
    setCards(shuffled);
    setFlippedIds([]);
    setMoves(0);
    setIsWon(false);
  };

  const handleCardClick = (id: number) => {
    if (flippedIds.length === 2) return;
    const card = cards.find(c => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

    const newCards = cards.map(c => c.id === id ? { ...c, isFlipped: true } : c);
    setCards(newCards);
    
    const newFlippedIds = [...flippedIds, id];
    setFlippedIds(newFlippedIds);

    if (newFlippedIds.length === 2) {
      setMoves(prev => prev + 1);
      const card1 = newCards.find(c => c.id === newFlippedIds[0]);
      const card2 = newCards.find(c => c.id === newFlippedIds[1]);

      if (card1?.emoji === card2?.emoji) {
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            (c.id === card1.id || c.id === card2.id) ? { ...c, isMatched: true } : c
          ));
          setFlippedIds([]);
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            (c.id === card1?.id || c.id === card2?.id) ? { ...c, isFlipped: false } : c
          ));
          setFlippedIds([]);
        }, 1000);
      }
    }
  };

  useEffect(() => {
    if (cards.length > 0 && cards.every(c => c.isMatched)) {
      setIsWon(true);
    }
  }, [cards]);

  return (
     <div className="flex flex-col items-center max-w-2xl mx-auto space-y-6 flex-1">
       {isWon && <Confetti width={width} height={height} recycle={false} numberOfPieces={300} />}
       <div className="w-full flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-sky-100">
          <button onClick={onBack} className="text-sky-600 font-bold hover:bg-sky-50 px-4 py-2 rounded-lg transition-colors">Quay lại</button>
          <div className="font-bold text-sky-900 text-xl">Thử thách Trí nhớ</div>
          <div className="text-orange-500 font-bold bg-orange-50 px-4 py-2 rounded-lg">Số bước: {moves}</div>
       </div>

       {isWon ? (
         <motion.div 
           initial={{ scale: 0.8, opacity: 0 }} 
           animate={{ scale: 1, opacity: 1 }}
           className="bg-white p-12 rounded-3xl shadow-xl border-4 border-yellow-200 text-center w-full mt-10"
         >
           <Trophy className="w-32 h-32 text-yellow-500 mx-auto mb-6" />
           <h2 className="text-4xl font-black text-sky-900 mb-4 font-sans">Chiến thắng! 🎉</h2>
           <p className="text-sky-600 text-xl mb-8 font-medium">Bạn đã hoàn thành với <span className="font-bold text-orange-500">{moves}</span> bước.</p>
           <button onClick={initializeGame} className="bg-green-500 text-white px-10 py-4 rounded-2xl font-bold text-xl hover:bg-green-600 shadow-md transition-colors">Chơi lại nào</button>
         </motion.div>
       ) : (
         <div className="grid grid-cols-4 gap-3 sm:gap-4 w-full max-w-md mt-6">
            {cards.map(card => (
              <motion.div
                key={card.id}
                whileHover={{ scale: card.isFlipped ? 1 : 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardClick(card.id)}
                className={`cursor-pointer aspect-square rounded-2xl shadow-sm flex items-center justify-center text-4xl sm:text-5xl transition-all duration-300 ${card.isFlipped || card.isMatched ? 'bg-sky-100 border-2 border-sky-300 rotate-y-180' : 'bg-gradient-to-br from-indigo-400 to-purple-500 hover:from-indigo-500 hover:to-purple-600 shadow-md border-b-4 border-indigo-600'}`}
              >
                 {(card.isFlipped || card.isMatched) ? card.emoji : <span className="text-indigo-200 font-bold text-3xl">?</span>}
              </motion.div>
            ))}
         </div>
       )}
     </div>
  );
}

// Math Game Component
function MathGame({ onBack }: { onBack: () => void }) {
   const [score, setScore] = useState(0);
   const [question, setQuestion] = useState({ num1: 0, num2: 0, op: '+', answer: 0 });
   const [options, setOptions] = useState<number[]>([]);
   const [isGameOver, setIsGameOver] = useState(false);
   const [message, setMessage] = useState('');
   const [level, setLevel] = useState(1);
   const { width, height } = useWindowSize();

   useEffect(() => {
      generateQuestion();
   }, [level]);

   const generateQuestion = () => {
      const ops = ['+', '-', 'x'];
      const op = ops[Math.floor(Math.random() * ops.length)];
      
      let num1 = Math.floor(Math.random() * 10 * level) + 1;
      let num2 = Math.floor(Math.random() * 10 * level) + 1;
      
      // Ensure no negative results for simplicity for grade 5 (mostly)
      if (op === '-' && num1 < num2) {
         const temp = num1;
         num1 = num2;
         num2 = temp;
      }
      
      let answer = 0;
      if (op === '+') answer = num1 + num2;
      else if (op === '-') answer = num1 - num2;
      else if (op === 'x') {
         num1 = Math.floor(Math.random() * 5 * level) + 1; // Keep multiplication simpler
         num2 = Math.floor(Math.random() * 5 * level) + 1;
         answer = num1 * num2;
      }

      const newOptions = new Set<number>();
      newOptions.add(answer);
      
      while(newOptions.size < 4) {
         const offset = Math.floor(Math.random() * 10) - 5;
         const wrongAnswer = answer + offset;
         if (wrongAnswer !== answer && wrongAnswer >= 0) {
            newOptions.add(wrongAnswer);
         }
      }

      setQuestion({ num1, num2, op, answer });
      setOptions(Array.from(newOptions).sort(() => Math.random() - 0.5));
      setMessage('');
   };

   const handleAnswer = (selectedAns: number) => {
      if (selectedAns === question.answer) {
         setScore(s => s + 10);
         setMessage('Chính xác! 🌟');
         if (score > 0 && score % 50 === 0) setLevel(l => l + 1);
         setTimeout(generateQuestion, 800);
      } else {
         setIsGameOver(true);
      }
   };

   const restartGame = () => {
      setScore(0);
      setLevel(1);
      setIsGameOver(false);
      generateQuestion();
   }

   return (
      <div className="flex flex-col items-center max-w-2xl mx-auto space-y-6 flex-1">
         {isGameOver && score > 50 && <Confetti width={width} height={height} recycle={false} numberOfPieces={300} />}
         <div className="w-full flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-orange-100">
            <button onClick={onBack} className="text-orange-600 font-bold hover:bg-orange-50 px-4 py-2 rounded-lg transition-colors">Quay lại</button>
            <div className="font-bold text-orange-900 text-xl flex items-center gap-2"><Calculator className="w-6 h-6"/> Toán học Vui nhộn</div>
            <div className="text-indigo-600 font-bold bg-indigo-50 px-4 py-2 rounded-lg flex items-center gap-1"><Star className="w-4 h-4"/> Điểm: {score}</div>
         </div>

         {isGameOver ? (
            <motion.div 
               initial={{ scale: 0.8, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }}
               className="bg-white p-12 rounded-3xl shadow-xl border-4 border-orange-200 text-center w-full mt-10"
             >
               <Trophy className="w-32 h-32 text-orange-500 mx-auto mb-6" />
               <h2 className="text-4xl font-black text-sky-900 mb-4 font-sans">Trò chơi kết thúc!</h2>
               <p className="text-sky-600 text-xl mb-8 font-medium">Bạn đã đạt được <span className="font-bold text-orange-500 text-3xl mx-2">{score}</span> điểm!</p>
               <button onClick={restartGame} className="bg-orange-500 text-white px-10 py-4 rounded-2xl font-bold text-xl hover:bg-orange-600 shadow-md transition-colors flex items-center gap-2 mx-auto"><Play className="w-6 h-6"/> Chơi lại nhé</button>
            </motion.div>
         ) : (
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-orange-100 w-full max-w-md text-center">
               <div className="text-orange-500 font-bold mb-4">Cấp độ {level}</div>
               <div className="text-6xl font-black text-sky-900 mb-8 tracking-wider font-sans">
                  {question.num1} {question.op} {question.num2} = ?
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                  {options.map((opt, i) => (
                     <motion.button
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleAnswer(opt)}
                        className="bg-sky-50 text-sky-900 hover:bg-sky-500 hover:text-white hover:shadow-md border-2 border-sky-100 font-extrabold text-3xl py-6 rounded-2xl transition-all"
                     >
                        {opt}
                     </motion.button>
                  ))}
               </div>
               <div className="mt-6 h-8 text-green-500 font-bold text-xl animate-pulse">
                  {message}
               </div>
            </div>
         )}
      </div>
   )
}

function QuestionsGame({ type, questions, gameConfig, onBack }: { type: 'space' | 'ocean', questions: Question[], gameConfig?: GameConfig, onBack: () => void }) {
   const [gameQuestions, setGameQuestions] = useState<Question[]>([]);
   const [currentIndex, setCurrentIndex] = useState(0);
   const [score, setScore] = useState(0);
   const [isGameOver, setIsGameOver] = useState(false);
   const { width, height } = useWindowSize();

   const isSpace = type === 'space';
   const maxQuestions = gameConfig?.maxQuestions || 5;

   useEffect(() => {
      initializeGame();
   }, [type, questions, maxQuestions]);

   const initializeGame = () => {
      let eligible = questions.filter(q => 
         (isSpace && q.type === 'mcq') || (!isSpace && q.type === 'true_false')
      );
      
      let selected: Question[] = [];
      
      if (gameConfig && gameConfig.questionIds && gameConfig.questionIds.length > 0) {
         // Use selected questions and respect the gameConfig.questionIds
         selected = eligible.filter(q => gameConfig.questionIds!.includes(q.id));
      } else {
         // Select random questions
         selected = eligible.sort(() => Math.random() - 0.5).slice(0, maxQuestions);
      }

      setGameQuestions(selected);
      setCurrentIndex(0);
      setScore(0);
      setIsGameOver(false);
   };

   const handleAnswer = (answer: any) => {
      const currentQ = gameQuestions[currentIndex];
      let isCorrect = false;

      if (currentQ.type === 'mcq' && (currentQ as MCQQuestion).correctAnswer === answer) {
         isCorrect = true;
      } else if (currentQ.type === 'true_false' && (currentQ as TrueFalseQuestion).correctAnswer === answer) {
         isCorrect = true;
      }

      if (isCorrect) {
         setScore(s => s + 2); // 2 points per correct answer
      }

      const nextIdx = currentIndex + 1;
      if (nextIdx >= gameQuestions.length || nextIdx >= maxQuestions) {
         setIsGameOver(true);
      } else {
         setCurrentIndex(nextIdx);
      }
   };

   if (gameQuestions.length === 0) {
      return (
         <div className="text-center p-12 bg-white rounded-3xl mt-12 w-full max-w-2xl mx-auto shadow-sm">
            <h2 className="text-2xl font-bold text-sky-900 mb-4">Chưa có đủ câu hỏi</h2>
            <p className="text-sky-600 mb-6">Ngân hàng câu hỏi cần có thêm các câu hỏi loại {isSpace ? 'Trắc nghiệm (MCQ)' : 'Đúng/Sai (True/False)'} để chơi trò này.</p>
            <button onClick={onBack} className="bg-sky-500 text-white px-6 py-2 rounded-xl font-bold">Quay lại</button>
         </div>
      );
   }

   const themeClasses = isSpace 
      ? { icon: Rocket, bg: 'bg-sky-50', text: 'text-sky-900', border: 'border-sky-200', btn: 'bg-sky-500 hover:bg-sky-600', badgeTheme: 'text-blue-500', name: gameConfig?.name || 'Thợ săn Vũ trụ' }
      : { icon: Anchor, bg: 'bg-teal-50', text: 'text-teal-900', border: 'border-teal-200', btn: 'bg-teal-500 hover:bg-teal-600', badgeTheme: 'text-teal-500', name: gameConfig?.name || 'Nhà thám hiểm Đại dương' };
   
   const Icon = themeClasses.icon;
   const currentQ = gameQuestions[currentIndex];

   return (
      <div className="flex flex-col items-center max-w-2xl mx-auto space-y-6 flex-1 w-full">
         {isGameOver && score > 0 && <Confetti width={width} height={height} recycle={false} numberOfPieces={300} />}
         
         <div className={`w-full flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border ${themeClasses.border}`}>
            <button onClick={onBack} className={`${themeClasses.text} font-bold hover:${themeClasses.bg} px-4 py-2 rounded-lg transition-colors`}>Quay lại</button>
            <div className={`font-bold ${themeClasses.text} text-xl flex items-center gap-2`}><Icon className="w-6 h-6"/> {gameConfig?.name || (isSpace ? 'Hành trình Không gian' : 'Thám hiểm Đại dương')}</div>
            <div className="text-indigo-600 font-bold bg-indigo-50 px-4 py-2 rounded-lg flex items-center gap-1"><Star className="w-4 h-4"/> Điểm: {score}/{gameQuestions.length * 2}</div>
         </div>

         {isGameOver ? (
            <motion.div 
               initial={{ scale: 0.8, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }}
               className={`bg-white p-12 rounded-3xl shadow-xl border-4 ${themeClasses.border} text-center w-full mt-10`}
             >
               <Icon className={`w-32 h-32 ${themeClasses.badgeTheme} mx-auto mb-6`} />
               <h2 className={`text-4xl font-black ${themeClasses.text} mb-4 font-sans`}>Sứ mệnh hoàn thành!</h2>
               <p className="text-gray-600 text-xl mb-6 font-medium">Bạn đã trả lời đúng <span className={`font-bold ${themeClasses.badgeTheme} text-3xl mx-1`}>{score / 2}</span> / {gameQuestions.length} câu hỏi.</p>
               
               {score >= (gameQuestions.length * 2 * 0.8) && (
                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 mb-8 inline-block animate-bounce">
                     <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
                     <p className="font-bold text-yellow-700">Nhận Huy hiệu: <span className="text-yellow-600 text-lg uppercase block mt-1">{themeClasses.name}</span></p>
                  </div>
               )}

               <button onClick={initializeGame} className={`${themeClasses.btn} text-white px-10 py-4 rounded-2xl font-bold text-xl shadow-md transition-colors flex items-center gap-2 mx-auto`}><Play className="w-6 h-6"/> Chơi lại nhé</button>
            </motion.div>
         ) : (
            <div className={`bg-white p-8 rounded-3xl shadow-sm border ${themeClasses.border} w-full text-center relative overflow-hidden`}>
               <div className="absolute top-0 left-0 h-2 bg-gray-100 w-full">
                  <div className={`h-full ${themeClasses.btn}`} style={{ width: `${(currentIndex / gameQuestions.length) * 100}%` }}></div>
               </div>
               
               <div className={`text-sm font-bold opacity-50 mb-6 uppercase tracking-wider ${themeClasses.text}`}>Câu hỏi {currentIndex + 1} / {gameQuestions.length}</div>
               
               <div className={`text-2xl sm:text-3xl font-bold ${themeClasses.text} mb-10 leading-relaxed font-sans`}>
                  {currentQ?.content}
               </div>
               
               <div className="grid gap-4 mt-8">
                  {currentQ?.type === 'mcq' && 'options' in currentQ && (currentQ as any).options.map((opt: string, i: number) => (
                     <motion.button
                        key={i}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleAnswer(opt)}
                        className={`bg-white text-gray-700 hover:${themeClasses.bg} hover:${themeClasses.text} border-2 border-gray-100 hover:${themeClasses.border} font-bold text-lg p-5 rounded-2xl transition-all shadow-sm text-left flex items-center`}
                     >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-4 ${themeClasses.bg} ${themeClasses.text}`}>{String.fromCharCode(65 + i)}</div>
                        <span className="flex-1">{opt}</span>
                     </motion.button>
                  ))}

                  {currentQ?.type === 'true_false' && (
                     <div className="grid grid-cols-2 gap-4">
                        <motion.button
                           whileHover={{ scale: 1.05 }}
                           whileTap={{ scale: 0.95 }}
                           onClick={() => handleAnswer(true)}
                           className="bg-green-50 text-green-700 hover:bg-green-500 hover:text-white border-2 border-green-200 font-extrabold text-2xl py-8 rounded-2xl transition-all shadow-sm"
                        >
                           ĐÚNG
                        </motion.button>
                        <motion.button
                           whileHover={{ scale: 1.05 }}
                           whileTap={{ scale: 0.95 }}
                           onClick={() => handleAnswer(false)}
                           className="bg-red-50 text-red-700 hover:bg-red-500 hover:text-white border-2 border-red-200 font-extrabold text-2xl py-8 rounded-2xl transition-all shadow-sm"
                        >
                           SAI
                        </motion.button>
                     </div>
                  )}
               </div>
            </div>
         )}
      </div>
   )
}

function SettingsModal({ game, questions, onClose, onSave, onDelete }: { game: GameConfig; questions: Question[]; onClose: () => void; onSave: (g: GameConfig) => void; onDelete: (id: string) => void }) {
  const [name, setName] = useState(game.name);
  const [description, setDescription] = useState(game.description);
  const [isActive, setIsActive] = useState(game.isActive);
  const [iconType, setIconType] = useState(game.iconType);
  const [maxQuestions, setMaxQuestions] = useState(game.maxQuestions || 5);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>(game.questionIds || []);

  const handleSave = () => {
    onSave({
      ...game,
      name,
      description,
      isActive,
      iconType,
      maxQuestions: (iconType === 'space' || iconType === 'ocean') ? maxQuestions : undefined,
      questionIds: (iconType === 'space' || iconType === 'ocean') ? selectedQuestionIds : undefined
    });
  };

  const toggleQuestion = (id: string) => {
    setSelectedQuestionIds(prev => prev.includes(id) ? prev.filter(qId => qId !== id) : [...prev, id]);
  };

  const filteredQuestions = questions.filter(q => 
    (iconType === 'space' && q.type === 'mcq') || (iconType === 'ocean' && q.type === 'true_false')
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-sky-900 mb-6 border-b border-gray-100 pb-4">Cài đặt: {game.name}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-sky-900 mb-2">Loại trò chơi</label>
            <select 
               value={iconType} 
               onChange={e => {
                 setIconType(e.target.value as any);
                 setSelectedQuestionIds([]); // reset when type changes
               }}
               className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
            >
               <option value="memory">Ghép hình Trí nhớ</option>
               <option value="math">Toán học Vui nhộn</option>
               <option value="space">Trắc nghiệm Không gian</option>
               <option value="ocean">Đúng/Sai Đại dương</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-sky-900 mb-2">Tên trò chơi</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-sky-900 mb-2">Mô tả/Hướng dẫn</label>
            <textarea 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              rows={2}
              className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>
          <div>
             <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-sky-100 hover:bg-sky-50 transition">
               <input 
                  type="checkbox" 
                  checked={isActive} 
                  onChange={e => setIsActive(e.target.checked)}
                  className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500" 
               />
               <span className="font-bold text-sky-900">Cho phép học sinh chơi</span>
             </label>
          </div>
          {(iconType === 'space' || iconType === 'ocean') && (
            <>
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Số lượng câu hỏi mỗi lượt chơi</label>
                <input 
                  type="number" 
                  min={1} 
                  max={20}
                  value={maxQuestions} 
                  onChange={e => setMaxQuestions(parseInt(e.target.value) || 5)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-end mb-2 mt-4">
                  <label className="block text-sm font-bold text-sky-900">Chọn câu hỏi cho trò chơi ({selectedQuestionIds.length} đã chọn)</label>
                  <a href="/questions" target="_blank" className="text-sm font-bold text-indigo-600 hover:text-indigo-800">Quản lý Ngân hàng câu hỏi →</a>
                </div>
                <div className="border border-sky-100 rounded-xl max-h-60 overflow-y-auto p-4 space-y-2 bg-sky-50/50">
                  {filteredQuestions.length === 0 ? (
                    <div className="text-center text-gray-500 py-4 text-sm font-medium">Chưa có câu hỏi phù hợp. Hãy thêm trong Ngân hàng câu hỏi.</div>
                  ) : (
                    filteredQuestions.map(q => (
                      <label key={q.id} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-sky-100 cursor-pointer hover:border-indigo-300 transition">
                        <input 
                          type="checkbox"
                          checked={selectedQuestionIds.includes(q.id)}
                          onChange={() => toggleQuestion(q.id)}
                          className="w-4 h-4 mt-1 text-indigo-600 rounded focus:ring-indigo-500"
                        />
                        <div className="flex-1 min-w-0 flex flex-col">
                           <span className="text-gray-800 text-sm font-semibold truncate block w-full">{q.content}</span>
                           <span className="text-xs text-gray-400">Độ khó: {q.difficulty}</span>
                        </div>
                      </label>
                    ))
                  )}
                </div>
                <p className="text-xs text-sky-600 mt-2 font-medium">Nếu không chọn câu hỏi nào, hệ thống sẽ lấy ngẫu nhiên các câu hỏi cùng loại (Trắc nghiệm/Đúng Sai).</p>
              </div>
            </>
          )}
        </div>
        <div className="mt-8 flex justify-between gap-3 pt-4 border-t border-gray-100">
          <button onClick={() => onDelete(game.id)} className="px-5 py-3 rounded-xl text-red-500 hover:bg-red-50 font-bold transition">Xóa trò chơi</button>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition">Hủy</button>
            <button onClick={handleSave} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-sm">Lưu</button>
          </div>
        </div>
      </div>
    </div>
  );
}
