import React, { useMemo, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Clock, CheckCircle, FileText, Upload, Camera, X } from 'lucide-react';
import { Question } from '../types';

export default function AssignmentDetail() {
  const { id } = useParams();
  const { assignments, updateAssignment, students, questions } = useAppData();
  const { isTeacher } = useAuth();
  
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, url: string}[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const assignment = assignments.find(a => a.id === id);

  const assignmentQuestions = useMemo(() => {
    if (!assignment?.questions?.length) return [];
    return assignment.questions.map(qid => questions.find(q => q.id === qid)).filter(Boolean) as Question[];
  }, [assignment, questions]);

  const submissions = useMemo(() => {
    return students.map((student, index) => {
      // Deterministic pseudo-random status based on student id length + assignment id length + index
      const val = (student.id.length * 3 + (assignment?.id.length || 0) * 7 + index * 11) % 10;
      let status: 'Completed' | 'Late' | 'Pending' = 'Pending';
      if (val < 5) status = 'Completed';
      else if (val < 8) status = 'Pending';
      else status = 'Late';

      return { student, status };
    });
  }, [students, assignment?.id]);

  if (!assignment) return <div>Không tìm thấy bài tập.</div>;

  const handleMarkComplete = () => {
    updateAssignment({ ...assignment, status: 'Completed' });
  };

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
  
  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const completedStudents = submissions.filter(s => s.status === 'Completed');
  const lateStudents = submissions.filter(s => s.status === 'Late');
  const pendingStudents = submissions.filter(s => s.status === 'Pending');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/assignments" className="inline-flex items-center gap-2 text-sky-600 font-bold hover:text-sky-800 transition">
        <ArrowLeft className="w-5 h-5" /> Trở về danh sách Bài Tập
      </Link>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-sky-100 relative overflow-hidden">
        {assignment.status === 'Completed' && !isTeacher && (
          <div className="absolute top-0 right-0 bg-green-500 text-white px-8 py-2 rounded-bl-3xl font-bold font-sans shadow-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" /> Đã hoàn thành
          </div>
        )}
        
        <h1 className="text-3xl font-extrabold text-sky-900 mb-4 font-sans">{assignment.title}</h1>
        
        <div className="flex gap-4 mb-8">
          <span className="flex items-center gap-2 bg-orange-100 text-orange-700 font-bold px-4 py-2 rounded-xl text-sm">
            <Clock className="w-4 h-4" /> Hạn chót: {new Date(assignment.dueDate).toLocaleDateString()}
          </span>
          <span className="bg-sky-100 text-sky-700 font-bold px-4 py-2 rounded-xl text-sm">
            {assignment.totalScore} Điểm
          </span>
        </div>

        <div className="prose prose-sky max-w-none mb-8">
          <h3 className="text-xl font-bold text-sky-800 mb-2">Hướng dẫn Bài tập</h3>
          <p className="text-sky-700 text-lg leading-relaxed bg-sky-50 p-6 rounded-2xl border border-sky-100 whitespace-pre-wrap">{assignment.description}</p>
        </div>

        {(assignment.image || assignment.audio || assignment.pdfUrl) && (
          <div className="mb-8 space-y-4">
            <h3 className="text-xl font-bold text-sky-800 border-b border-sky-100 pb-2">Tài liệu đính kèm</h3>
            {assignment.image && (
              <div>
                <img src={assignment.image} alt="Tài liệu bài tập" className="max-h-64 object-contain rounded-xl border-2 border-sky-100 shadow-sm" />
              </div>
            )}
            {assignment.audio && (
              <div>
                <audio controls src={assignment.audio} className="w-full max-w-sm" />
              </div>
            )}
            {assignment.pdfUrl && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-rose-500" />
                    <div>
                      <p className="font-bold text-slate-700">Tài liệu PDF đính kèm</p>
                      <p className="text-sm text-slate-500">Nhấn để xem nội dung</p>
                    </div>
                  </div>
                  <a 
                    href={assignment.pdfUrl} 
                    download={`${assignment.title || 'tailieu'}.pdf`}
                    className="flex items-center gap-2 bg-rose-100 hover:bg-rose-200 text-rose-700 px-4 py-2 rounded-lg font-bold transition"
                  >
                    Tải về PDF
                  </a>
                </div>
                <div className="border border-slate-200 rounded-xl overflow-hidden aspect-[4/3] md:aspect-video w-full bg-slate-100 flex items-center justify-center relative">
                  <iframe src={`${assignment.pdfUrl}#toolbar=0`} className="absolute inset-0 w-full h-full border-0 z-10" title="PDF File" />
                  <p className="text-slate-500 font-medium z-0 px-4 text-center">Nếu không thấy file hiển thị do trình duyệt chặn, vui lòng nhấn nút "Tải về PDF" ở trên.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {assignmentQuestions.length > 0 && (
          <div className="mb-10 space-y-6">
            <h3 className="text-2xl font-bold text-sky-900 border-b border-sky-100 pb-3">Câu hỏi ({assignmentQuestions.length})</h3>
            
            {assignmentQuestions.map((q, index) => (
              <div key={q.id} className="bg-white p-6 rounded-2xl border-2 border-sky-100 shadow-sm relative">
                <div className="absolute top-4 right-4 bg-yellow-100 text-yellow-700 font-bold px-3 py-1 rounded-full text-sm">
                  {q.points} Điểm
                </div>
                <h4 className="text-xl font-bold text-sky-900 mb-4 pr-20">Câu {index + 1}: {q.content}</h4>
                
                {q.image && (
                  <div className="mb-4">
                    <img src={q.image} alt={`Hình ảnh câu ${index + 1}`} className="max-h-64 object-contain rounded-xl border-2 border-sky-100 shadow-sm" />
                  </div>
                )}

                {q.audio && (
                  <div className="mb-4">
                    <audio controls src={q.audio} className="w-full max-w-sm" />
                  </div>
                )}

                {q.excelUrl && (
                  <div className="mb-4 flex flex-col gap-3">
                    <a href={q.excelUrl} download="tailieu.xlsx" className="bg-emerald-50 text-emerald-600 font-bold px-4 py-3 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition inline-flex w-fit items-center gap-2">
                      Tải tài liệu Excel (.xlsx)
                    </a>
                  </div>
                )}
                
                {q.type === 'mcq' && 'options' in q && (
                  <div className="space-y-3">
                    {q.options.map((opt: string, i: number) => (
                      <label key={i} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${answers[q.id] === opt ? 'border-sky-500 bg-sky-50' : 'border-slate-100 hover:border-sky-200'}`}>
                        <input 
                          type="radio" 
                          name={`question_${q.id}`} 
                          value={opt} 
                          checked={answers[q.id] === opt}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          className="w-5 h-5 text-sky-600 focus:ring-sky-500"
                        />
                        <span className={`font-medium ${answers[q.id] === opt ? 'text-sky-900 font-bold' : 'text-slate-700'}`}>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'fill_blank' && (
                  <div>
                    <input 
                      type="text" 
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder="Nhập câu trả lời của bạn..."
                      className="w-full px-5 py-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 font-bold focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>
                )}
                
                {q.type === 'short_answer' && (
                  <div>
                    <textarea 
                      value={answers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder="Viết câu trả lời tự luận ở đây..."
                      rows={4}
                      className="w-full px-5 py-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 font-medium focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                    />
                  </div>
                )}
                
                {q.type === 'true_false' && (
                   <div className="flex gap-4">
                     <button 
                       onClick={() => handleAnswerChange(q.id, true)} 
                       className={`flex-1 py-4 px-6 rounded-xl border-2 font-bold transition flex items-center justify-center gap-2 ${answers[q.id] === true ? 'bg-green-100 border-green-500 text-green-700' : 'bg-white border-slate-200 text-slate-500 hover:border-green-300'}`}
                     >
                       Đúng
                     </button>
                     <button 
                       onClick={() => handleAnswerChange(q.id, false)} 
                       className={`flex-1 py-4 px-6 rounded-xl border-2 font-bold transition flex items-center justify-center gap-2 ${answers[q.id] === false ? 'bg-red-100 border-red-500 text-red-700' : 'bg-white border-slate-200 text-slate-500 hover:border-red-300'}`}
                     >
                       Sai
                     </button>
                   </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!isTeacher && assignment.status !== 'Completed' && (
          <div className="mb-8">
            <h3 className="text-xl font-bold text-sky-800 mb-4">Bài làm của bạn</h3>
            
            <div className="flex gap-4 mb-4">
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx" />
              <input type="file" ref={cameraInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" capture="environment" />
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 border-2 border-dashed border-sky-200 hover:border-sky-400 bg-sky-50 hover:bg-sky-100 text-sky-700 p-6 rounded-2xl transition flex items-center justify-center gap-3 flex-col"
              >
                <Upload className="w-8 h-8 text-sky-400" />
                <span className="font-bold">Tải file lên (PDF, Word...)</span>
              </button>
              
              <button 
                onClick={() => cameraInputRef.current?.click()}
                className="flex-1 border-2 border-dashed border-emerald-200 hover:border-emerald-400 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 p-6 rounded-2xl transition flex items-center justify-center gap-3 flex-col"
              >
                <Camera className="w-8 h-8 text-emerald-400" />
                <span className="font-bold">Chụp ảnh bài làm</span>
              </button>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-bold text-sky-900 border-b border-sky-100 pb-2 mb-3">Tệp đã tải lên ({uploadedFiles.length})</h4>
                <ul className="space-y-2">
                  {uploadedFiles.map((f, i) => (
                    <li key={i} className="flex items-center justify-between p-3 bg-white border border-sky-100 rounded-xl">
                      <div className="flex items-center gap-3 overflow-hidden">
                        {f.name.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                           <img src={f.url} alt="thumbnail" className="w-10 h-10 object-cover rounded-lg" />
                        ) : (
                           <FileText className="w-6 h-6 text-sky-500" />
                        )}
                        <span className="font-medium text-sky-800 truncate" title={f.name}>{f.name}</span>
                      </div>
                      <button onClick={() => handleRemoveFile(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition">
                        <X className="w-5 h-5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!isTeacher && assignment.status !== 'Completed' && (
          <div className="flex justify-end pt-6 border-t border-sky-100 mt-6">
            <button 
              onClick={handleMarkComplete}
              className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold shadow-md transition text-lg flex items-center gap-2 block w-full md:w-auto text-center justify-center"
            >
              <CheckCircle className="w-6 h-6" /> Hoàn thành bài tập
            </button>
          </div>
        )}
      </div>

      {isTeacher && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-sky-100 relative overflow-hidden">
           <h3 className="text-2xl font-bold text-sky-900 border-b border-sky-100 pb-4 mb-6">Tình trạng nộp bài</h3>
           
           <div className="grid md:grid-cols-3 gap-6">
             <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex flex-col h-[400px]">
               <h4 className="font-bold text-green-900 mb-4 flex items-center gap-2 pb-2 border-b border-green-200">
                 <CheckCircle className="w-5 h-5"/> Đã nộp ({completedStudents.length})
               </h4>
               <ul className="space-y-3 overflow-y-auto pr-2 flex-1">
                 {completedStudents.map(sub => (
                    <li key={sub.student.id} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-green-50">
                      <img src={sub.student.avatar} alt={sub.student.name} className="w-10 h-10 rounded-full bg-green-100" />
                      <div>
                         <div className="font-bold text-sm text-green-900">{sub.student.name}</div>
                         <div className="text-xs font-medium text-green-600">Lớp {sub.student.class}</div>
                      </div>
                    </li>
                 ))}
                 {completedStudents.length === 0 && <p className="text-sm text-green-700 italic">Chưa có học sinh nào.</p>}
               </ul>
             </div>

             <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col h-[400px]">
               <h4 className="font-bold text-red-900 mb-4 flex items-center gap-2 pb-2 border-b border-red-200">
                 <Clock className="w-5 h-5"/> Nộp trễ ({lateStudents.length})
               </h4>
               <ul className="space-y-3 overflow-y-auto pr-2 flex-1">
                 {lateStudents.map(sub => (
                    <li key={sub.student.id} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-red-50">
                      <img src={sub.student.avatar} alt={sub.student.name} className="w-10 h-10 rounded-full bg-red-100" />
                      <div>
                         <div className="font-bold text-sm text-red-900">{sub.student.name}</div>
                         <div className="text-xs font-medium text-red-600">Lớp {sub.student.class}</div>
                      </div>
                    </li>
                 ))}
                 {lateStudents.length === 0 && <p className="text-sm text-red-700 italic">Không có học sinh nộp trễ.</p>}
               </ul>
             </div>

             <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 flex flex-col h-[400px]">
               <h4 className="font-bold text-orange-900 mb-4 flex items-center gap-2 pb-2 border-b border-orange-200">
                 <FileText className="w-5 h-5"/> Chưa nộp ({pendingStudents.length})
               </h4>
               <ul className="space-y-3 overflow-y-auto pr-2 flex-1">
                 {pendingStudents.map(sub => (
                    <li key={sub.student.id} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-orange-50">
                      <img src={sub.student.avatar} alt={sub.student.name} className="w-10 h-10 rounded-full bg-orange-100" />
                      <div>
                         <div className="font-bold text-sm text-orange-900">{sub.student.name}</div>
                         <div className="text-xs font-medium text-orange-600">Lớp {sub.student.class}</div>
                      </div>
                    </li>
                 ))}
                 {pendingStudents.length === 0 && <p className="text-sm text-orange-700 italic">Tất cả đã nộp.</p>}
               </ul>
             </div>
           </div>
        </div>
      )}
    </div>
  );
}
