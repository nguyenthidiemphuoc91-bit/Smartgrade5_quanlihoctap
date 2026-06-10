import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { gradeShortAnswer } from '../utils/aiGrading';
import { CheckCircle, XCircle, ArrowRight, ArrowLeft, Download, Trophy, Upload, Camera, FileText } from 'lucide-react';

export default function TestRunner() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tests, questions, students, updateStudent, updateTest } = useAppData();
  const { user } = useAuth();
  const test = tests.find(t => t.id === id);
  const testQuestions = test ? questions.filter(q => test.questions.includes(q.id)) : [];
  
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const { width, height } = useWindowSize();

  const [uploadedFiles, setUploadedFiles] = useState<{name: string, url: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  if (!test) return <div>Không tìm thấy bài kiểm tra</div>;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedFiles(prev => [...prev, { name: file.name, url }]);
    }
    if (e.target) e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const currentQ = testQuestions[currentQIndex];

  const handleNext = () => {
    if (currentQIndex < testQuestions.length - 1) setCurrentQIndex(prev => prev + 1);
  };
  const handlePrev = () => {
    if (currentQIndex > 0) setCurrentQIndex(prev => prev - 1);
  };

  const handleSubmit = async () => {
    let totalScore = 0;
    testQuestions.forEach(q => {
      const ans = answers[q.id];
      if (!ans) return;

      if (q.type === 'mcq' || q.type === 'fill_blank') {
        if (ans.toLowerCase().trim() === q.correctAnswer.toString().toLowerCase().trim()) {
          totalScore += q.points;
        }
      } else if (q.type === 'true_false') {
         if (ans === q.correctAnswer) totalScore += q.points;
      } else if (q.type === 'short_answer') {
         const res = gradeShortAnswer(ans, q.rubric, q.points);
         totalScore += res.score;
      }
    });

    setScore(totalScore);
    setShowResult(true);

    if (user && user.role === 'student') {
      const newCompletedBy = test.completedBy ? [...test.completedBy] : [];
      if (!newCompletedBy.includes(user.id)) {
         newCompletedBy.push(user.id);
      }
      
      const currentSubmissions = test.submissions ? { ...test.submissions } : {};
      currentSubmissions[user.id] = {
         answers,
         score: totalScore,
         uploadedFiles,
         submittedAt: new Date().toISOString()
      };
      
      if (updateTest) await updateTest({ ...test, completedBy: newCompletedBy, submissions: currentSubmissions });

      const student = students.find(s => s.id === user.id);
      if (student) {
         const updatedXp = (student.xp || 0) + totalScore;
         const newBadges = [...(student.badges || [])];
         if (updatedXp >= 100 && !newBadges.includes("100 Điểm")) newBadges.push("100 Điểm");
         if (updatedXp >= 500 && !newBadges.includes("Học sinh xuất sắc")) newBadges.push("Học sinh xuất sắc");
         
         if (updateStudent) {
            await updateStudent({
              ...student,
              xp: updatedXp,
              badges: newBadges
            });
         }
      }
    }
  };

  const maxScore = testQuestions.reduce((sum, q) => sum + q.points, 0);
  const isPerfect = score === maxScore && maxScore > 0;
  const progress = test.fileUrl ? 100 : ((currentQIndex + 1) / testQuestions.length) * 100;

  if (showResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        {isPerfect && <Confetti width={width} height={height} recycle={false} numberOfPieces={500} />}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-3xl shadow-xl border-4 border-sky-100 max-w-lg w-full"
        >
          {isPerfect ? (
            <div className="text-yellow-500 mb-6 flex justify-center">
              <Trophy className="w-32 h-32" />
            </div>
          ) : (
            <div className="text-sky-500 mb-6 flex justify-center">
              <CheckCircle className="w-32 h-32" />
            </div>
          )}
          <h1 className="text-4xl font-extrabold text-sky-900 mb-4">{isPerfect ? 'Điểm Tuyệt Đối!' : 'Hoàn thành bài!'}</h1>
          {!test.fileUrl && <p className="text-2xl font-bold text-sky-600 mb-8">Điểm của bạn: {score} / {maxScore}</p>}
          {test.fileUrl && <p className="text-2xl font-bold text-sky-600 mb-8">Đã nộp bài thành công!</p>}
          <button 
            onClick={() => navigate('/tests')}
            className="w-full py-4 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl font-bold text-xl transition-colors shadow-md"
          >
            Trở về danh sách
          </button>
        </motion.div>
      </div>
    );
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'mcq': 'Trắc nghiệm',
      'fill_blank': 'Điền từ',
      'true_false': 'Đúng / Sai',
      'short_answer': 'Tự luận'
    };
    return labels[type] || type.replace('_', ' ');
  };

  if (test.fileUrl) {
    return (
      <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-3xl shadow-lg border border-sky-100 overflow-hidden">
        {/* Header */}
        <div className="bg-sky-50 p-4 border-b border-sky-100 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-sky-900">{test.title}</h2>
            <p className="text-sm text-sky-600">Làm bài theo file đính kèm</p>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col">
          {(test.image || test.audio || test.fileUrl) && (
             <div className="p-4 bg-white border-b border-sky-100 flex flex-wrap gap-4 justify-center items-center">
                {test.image && <img src={test.image} alt="Tài liệu kiểm tra" className="h-32 object-contain rounded-xl border border-sky-100 shadow-sm" />}
                {test.audio && <audio controls src={test.audio} className="w-64 max-w-sm" />}
                {test.fileUrl && (
                  <a 
                    href={test.fileUrl}
                    download={test.fileName || "Tailieu.pdf"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-sky-50 text-sky-700 font-bold px-4 py-2 rounded-xl border border-sky-200 hover:bg-sky-100 transition inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Tải tài liệu đính kèm
                  </a>
                )}
             </div>
          )}
          <div className="w-full h-full bg-gray-50 flex items-center justify-center p-4">
            <iframe src={test.fileUrl} className="w-full h-full rounded-xl border border-gray-200 bg-white" title={test.title} />
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="bg-white p-4 border-t border-sky-100 flex flex-col gap-4">
          <div className="flex gap-4">
             <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx" />
             <input type="file" ref={cameraInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" capture="environment" />
             
             <button 
               onClick={() => fileInputRef.current?.click()}
               className="flex-1 border-2 border-dashed border-sky-200 hover:border-sky-400 bg-sky-50 hover:bg-sky-100 text-sky-700 p-4 rounded-xl transition flex items-center justify-center gap-2"
             >
               <Upload className="w-5 h-5 text-sky-400" />
               <span className="font-bold text-sm">Tải file lên</span>
             </button>
             
             <button 
               onClick={() => cameraInputRef.current?.click()}
               className="flex-1 border-2 border-dashed border-emerald-200 hover:border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-4 rounded-xl transition flex items-center justify-center gap-2"
             >
               <Camera className="w-5 h-5 text-emerald-400" />
               <span className="font-bold text-sm">Chụp ảnh</span>
             </button>
          </div>

          {uploadedFiles.length > 0 && (
             <div className="space-y-2">
               <h4 className="font-bold text-sky-900 border-b border-sky-100 pb-1 text-sm">Tệp đã tải lên</h4>
               <ul className="space-y-2">
                 {uploadedFiles.map((f, i) => (
                   <li key={i} className="flex items-center justify-between p-2 bg-slate-50 border border-sky-100 rounded-lg">
                     <div className="flex items-center gap-2 overflow-hidden">
                       {f.name.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                          <img src={f.url} alt="thumbnail" className="w-6 h-6 object-cover rounded" />
                       ) : (
                          <FileText className="w-4 h-4 text-sky-500" />
                       )}
                       <span className="font-medium text-sky-800 text-xs truncate" title={f.name}>{f.name}</span>
                     </div>
                     <button onClick={() => handleRemoveFile(i)} className="p-1 text-red-500 hover:bg-red-50 rounded transition">
                       <XCircle className="w-4 h-4" />
                     </button>
                   </li>
                 ))}
               </ul>
             </div>
          )}
          <div className="flex justify-between items-center mt-2">
             <p className="text-sky-600 font-medium text-sm">Vui lòng nộp lại bài làm cho giáo viên.</p>
             <button
               onClick={handleSubmit}
               className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-bold shadow-md transition"
             >
               Nộp bài <CheckCircle className="w-5 h-5" />
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-3xl shadow-lg border border-sky-100 overflow-hidden">
      {/* Header */}
      <div className="bg-sky-50 p-4 border-b border-sky-100 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-sky-900">{test.title}</h2>
          <p className="text-sm text-sky-600">Câu {currentQIndex + 1} / {testQuestions.length}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-48 h-3 bg-white rounded-full overflow-hidden border border-sky-100">
            <div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* LEFT PANEL: Question Area (70%) */}
        <div className="md:w-[70%] p-8 overflow-y-auto border-b md:border-b-0 md:border-r border-sky-100 bg-white">
          {(test.image || test.audio) && (
            <div className="mb-6 p-4 bg-sky-50 rounded-2xl border border-sky-100 flex flex-col gap-4">
              <h3 className="font-bold text-sky-800">Tài liệu tham khảo chung của bài thi</h3>
              {test.image && <img src={test.image} alt="Tài liệu bài kiểm tra" className="max-h-48 object-contain rounded-xl shadow-sm border border-white" />}
              {test.audio && <audio controls src={test.audio} className="w-full max-w-sm" />}
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide">
                  {getTypeLabel(currentQ.type)}
                </span>
                <span className="bg-sky-100 text-sky-600 px-3 py-1 rounded-full text-sm font-bold">
                  {currentQ.points} Điểm
                </span>
              </div>
              
              <h3 className="text-3xl font-bold text-sky-900 leading-tight">
                {currentQ.content}
              </h3>
              
              {currentQ.image && (
                <img src={currentQ.image} alt="Question" className="rounded-2xl shadow-md border border-sky-100 w-full max-w-lg mt-6" />
              )}
              {currentQ.audio && (
                <div className="mt-6">
                  <audio controls src={currentQ.audio} className="w-full max-w-md" />
                </div>
              )}
              {currentQ.excelUrl && (
                <div className="mt-6 flex flex-wrap gap-4">
                  <a href={currentQ.excelUrl} download="tailieu.xlsx" target="_blank" rel="noopener noreferrer" className="bg-emerald-50 text-emerald-600 font-bold px-4 py-2 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition inline-flex items-center gap-2 cursor-pointer">
                     <Download className="w-4 h-4" /> Tải tài liệu Excel (.xlsx)
                  </a>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RIGHT PANEL: Answer Area (30%) */}
        <div className="md:w-[30%] bg-sky-50 p-6 flex flex-col items-center justify-center">
           <div className="w-full max-w-xs space-y-4">
              {currentQ.type === 'mcq' && (
                <div className="space-y-3">
                  {currentQ.options.map((opt: string) => (
                    <button
                      key={opt}
                      onClick={() => setAnswers({...answers, [currentQ.id]: opt})}
                      className={`w-full p-4 rounded-2xl font-bold text-lg text-left transition-all border-2 ${
                        answers[currentQ.id] === opt 
                          ? 'border-sky-500 bg-sky-100 text-sky-900 shadow-md' 
                          : 'border-transparent bg-white text-sky-700 hover:bg-sky-100 shadow-sm'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {currentQ.type === 'fill_blank' || currentQ.type === 'short_answer' ? (
                <textarea
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => setAnswers({...answers, [currentQ.id]: e.target.value})}
                  placeholder="Nhập câu trả lời vào đây..."
                  className="w-full p-4 rounded-2xl border-2 border-sky-200 focus:border-sky-500 focus:ring-4 focus:ring-sky-100 transition-all text-sky-900 font-medium min-h-[150px] resize-none"
                />
              ) : null}

              {currentQ.type === 'true_false' && (
                <div className="flex gap-4">
                  <button
                    onClick={() => setAnswers({...answers, [currentQ.id]: true})}
                    className={`flex-1 p-4 rounded-2xl font-bold text-lg border-2 ${answers[currentQ.id] === true ? 'border-green-500 bg-green-100 text-green-900' : 'border-transparent bg-white hover:bg-green-50 text-green-700'}`}
                  >Đúng</button>
                  <button
                    onClick={() => setAnswers({...answers, [currentQ.id]: false})}
                    className={`flex-1 p-4 rounded-2xl font-bold text-lg border-2 ${answers[currentQ.id] === false ? 'border-red-500 bg-red-100 text-red-900' : 'border-transparent bg-white hover:bg-red-50 text-red-700'}`}
                  >Sai</button>
                </div>
              )}
           </div>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="bg-white p-4 border-t border-sky-100 flex justify-between items-center">
        <button
          onClick={handlePrev}
          disabled={currentQIndex === 0}
          className="flex items-center gap-2 px-6 py-3 font-bold text-sky-600 disabled:opacity-50 hover:bg-sky-50 rounded-xl transition"
        >
          <ArrowLeft className="w-5 h-5" /> Câu trước
        </button>
        
        {currentQIndex === testQuestions.length - 1 ? (
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-xl font-bold shadow-md transition"
          >
            Nộp Bài <CheckCircle className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-8 py-3 rounded-xl font-bold shadow-md transition"
          >
            Câu tiếp <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

function TrophyIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
