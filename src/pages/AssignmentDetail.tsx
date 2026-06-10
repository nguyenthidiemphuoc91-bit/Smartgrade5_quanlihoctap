import React, { useMemo, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Clock, CheckCircle, FileText, Upload, Camera, X } from 'lucide-react';
import { Question } from '../types';

export default function AssignmentDetail() {
  const { id } = useParams();
  const { assignments, updateAssignment, updateStudent, students, questions } = useAppData();
  const { user, isTeacher } = useAuth();
  
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, url: string}[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedSubmission, setSelectedSubmission] = useState<{studentId: string} | null>(null);

  const assignment = assignments.find(a => a.id === id);

  const assignmentQuestions = useMemo(() => {
    if (!assignment?.questions?.length) return [];
    return assignment.questions.map(qid => questions.find(q => q.id === qid)).filter(Boolean) as Question[];
  }, [assignment, questions]);

  const submissions = useMemo(() => {
    return students.map((student) => {
      const isCompleted = assignment?.completedBy?.includes(student.id);
      let status: 'Completed' | 'Pending' | 'Late' = isCompleted ? 'Completed' : 'Pending';
      if (!isCompleted && assignment?.dueDate && new Date(assignment.dueDate) < new Date()) {
         status = 'Late';
      }
      return { student, status };
    });
  }, [students, assignment?.completedBy, assignment?.dueDate]);

  if (!assignment) return <div>Không tìm thấy bài tập.</div>;

  const isCompletedByUser = user && assignment.completedBy?.includes(user.id);

  const handleMarkComplete = async () => {
    if (!user) return;
    
    // Update Assignment
    const newCompletedBy = assignment.completedBy ? [...assignment.completedBy] : [];
    if (!newCompletedBy.includes(user.id)) {
      newCompletedBy.push(user.id);
    }

    const currentSubmissions = assignment.submissions ? { ...assignment.submissions } : {};
    currentSubmissions[user.id] = {
      uploadedFiles,
      submittedAt: new Date().toISOString()
    };

    await updateAssignment({ ...assignment, completedBy: newCompletedBy, submissions: currentSubmissions });

    // Update Student Stats
    const student = students.find(s => s.id === user.id);
    if (student) {
       const updatedXp = (student.xp || 0) + assignment.totalScore;
       const newBadges = [...(student.badges || [])];
       if (updatedXp >= 100 && !newBadges.includes("100 Điểm")) newBadges.push("100 Điểm");
       if (updatedXp >= 500 && !newBadges.includes("Học sinh xuất sắc")) newBadges.push("Học sinh xuất sắc");
       const assignmentsCompleted = (student.assignmentsCompleted || 0) + 1;
       if (assignmentsCompleted >= 5 && !newBadges.includes("Ong chăm chỉ")) newBadges.push("Ong chăm chỉ");

       await updateStudent({
         ...student,
         xp: updatedXp,
         assignmentsCompleted,
         badges: newBadges
       });
    }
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
        {isCompletedByUser && !isTeacher && (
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
                    target="_blank"
                    rel="noopener noreferrer"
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
                    <a href={q.excelUrl} download="tailieu.xlsx" target="_blank" rel="noopener noreferrer" className="bg-emerald-50 text-emerald-600 font-bold px-4 py-3 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition inline-flex w-fit items-center gap-2">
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

        {!isTeacher && !isCompletedByUser && (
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

        {!isTeacher && !isCompletedByUser && (
          <div className="flex justify-end pt-6 border-t border-sky-100 mt-6">
            <button 
              onClick={handleMarkComplete}
              className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold shadow-md transition text-lg flex items-center gap-2 block w-full md:w-auto text-center justify-center"
            >
              <CheckCircle className="w-6 h-6" /> Hoàn thành bài tập
            </button>
          </div>
        )}

        {!isTeacher && isCompletedByUser && assignment.submissions?.[user?.id || ''] && (
          <div className="mt-8 pt-6 border-t border-sky-100">
            <h3 className="text-2xl font-bold text-sky-900 mb-6">Kết quả Bài làm của bạn</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-sky-50 rounded-2xl p-6 border border-sky-100">
                <h4 className="font-bold text-sky-800 border-b border-sky-200 pb-2 mb-4">Tệp đã nộp</h4>
                {assignment.submissions[user!.id].uploadedFiles?.length > 0 ? (
                  <ul className="space-y-3">
                    {assignment.submissions[user!.id].uploadedFiles.map((f, i) => (
                      <li key={i} className="flex items-center justify-between p-3 bg-white border border-sky-100 rounded-xl">
                        <div className="flex items-center gap-3 overflow-hidden">
                          {f.name.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                             <img src={f.url} alt="thumbnail" className="w-10 h-10 object-cover rounded-lg" />
                          ) : (
                             <FileText className="w-6 h-6 text-sky-500" />
                          )}
                          <span className="font-medium text-sky-800 truncate" title={f.name}>{f.name}</span>
                        </div>
                        <a href={f.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1 bg-sky-50 text-sky-600 rounded drop-shadow-sm font-bold text-sm hover:bg-sky-100">Xem file</a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-sky-700 italic">Không có tệp đính kèm.</p>
                )}
                <div className="text-xs font-medium text-sky-600 mt-4">Nộp lúc: {new Date(assignment.submissions[user!.id].submittedAt).toLocaleString('vi-VN')}</div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100 flex flex-col justify-center">
                 <div className="text-center mb-4">
                    <div className="text-sm font-bold text-green-700 mb-1">Điểm của bạn</div>
                    {assignment.submissions[user!.id].score !== undefined ? (
                      <div className="text-5xl font-black text-green-600 font-sans tracking-tight">
                        {assignment.submissions[user!.id].score} / {assignment.totalScore}
                      </div>
                    ) : (
                      <div className="text-xl font-bold text-orange-500 bg-orange-100 py-3 px-6 rounded-xl inline-block">Đang chờ chấm điểm</div>
                    )}
                 </div>
                 {assignment.submissions[user!.id].feedback && (
                   <div className="mt-4 pt-4 border-t border-green-200">
                     <div className="text-sm font-bold text-green-800 mb-2">Nhận xét của giáo viên:</div>
                     <p className="text-green-700 bg-white p-4 rounded-xl border border-green-100 italic">"{assignment.submissions[user!.id].feedback}"</p>
                   </div>
                 )}
              </div>
            </div>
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
                 {completedStudents.map(sub => {
                    const submissionData = assignment.submissions?.[sub.student.id];
                    return (
                     <li key={sub.student.id} onClick={() => setSelectedSubmission({studentId: sub.student.id})} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-green-50 cursor-pointer hover:border-green-300 transition">
                       <img src={sub.student.avatar} alt={sub.student.name} className="w-10 h-10 rounded-full bg-green-100" />
                       <div className="flex-1">
                          <div className="font-bold text-sm text-green-900">{sub.student.name}</div>
                          <div className="text-xs font-medium text-green-600">Lớp {sub.student.class}</div>
                       </div>
                       {submissionData?.score !== undefined ? (
                         <div className="text-sm font-bold text-green-700">{submissionData.score}đ</div>
                       ) : (
                         <div className="text-xs font-bold text-orange-500 bg-orange-100 px-2 py-1 rounded-lg">Chưa chấm</div>
                       )}
                     </li>
                    );
                 })}
                 {completedStudents.length === 0 && <p className="text-sm text-green-700 italic">Chưa có học sinh nào.</p>}
               </ul>
             </div>

             <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col h-[400px]">
               <h4 className="font-bold text-red-900 mb-4 flex items-center gap-2 pb-2 border-b border-red-200">
                 <Clock className="w-5 h-5"/> Nộp trễ ({lateStudents.length})
               </h4>
               <ul className="space-y-3 overflow-y-auto pr-2 flex-1">
                 {lateStudents.map(sub => {
                    const submissionData = assignment.submissions?.[sub.student.id];
                    return (
                     <li key={sub.student.id} onClick={() => setSelectedSubmission({studentId: sub.student.id})} className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm border border-red-50 cursor-pointer hover:border-red-300 transition">
                       <img src={sub.student.avatar} alt={sub.student.name} className="w-10 h-10 rounded-full bg-red-100" />
                       <div className="flex-1">
                          <div className="font-bold text-sm text-red-900">{sub.student.name}</div>
                          <div className="text-xs font-medium text-red-600">Lớp {sub.student.class}</div>
                       </div>
                       {submissionData?.score !== undefined ? (
                         <div className="text-sm font-bold text-red-700">{submissionData.score}đ</div>
                       ) : (
                         <div className="text-xs font-bold text-orange-500 bg-orange-100 px-2 py-1 rounded-lg">Chưa chấm</div>
                       )}
                     </li>
                    );
                 })}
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

      {selectedSubmission && (
        <SubmissionReviewModal 
          assignment={assignment} 
          student={students.find(s => s.id === selectedSubmission.studentId)!}
          submission={assignment.submissions?.[selectedSubmission.studentId]}
          onClose={() => setSelectedSubmission(null)}
          onSave={async (score, feedback) => {
             const subs = { ...(assignment.submissions || {}) };
             subs[selectedSubmission.studentId] = { 
                ...subs[selectedSubmission.studentId], 
                score, 
                feedback,
                uploadedFiles: subs[selectedSubmission.studentId]?.uploadedFiles || [],
                submittedAt: subs[selectedSubmission.studentId]?.submittedAt || new Date().toISOString()
             };
             await updateAssignment({ ...assignment, submissions: subs });
             
             // Update student XP if grading for first time
             const subOld = assignment.submissions?.[selectedSubmission.studentId];
             if (!subOld?.score && score) {
                 const student = students.find(s => s.id === selectedSubmission.studentId);
                 if (student) {
                    const updatedXp = (student.xp || 0) + score;
                    const newBadges = [...(student.badges || [])];
                    if (updatedXp >= 100 && !newBadges.includes("100 Điểm")) newBadges.push("100 Điểm");
                    if (updatedXp >= 500 && !newBadges.includes("Học sinh xuất sắc")) newBadges.push("Học sinh xuất sắc");
             
                    await updateStudent({
                      ...student,
                      xp: updatedXp,
                      badges: newBadges
                    });
                 }
             }
             setSelectedSubmission(null);
          }}
        />
      )}
    </div>
  );
}

function SubmissionReviewModal({ 
  assignment, 
  student, 
  submission, 
  onClose, 
  onSave 
}: { 
  assignment: any; 
  student: any; 
  submission?: { uploadedFiles: {name: string, url: string}[], submittedAt: string, feedback?: string, score?: number };
  onClose: () => void;
  onSave: (score: number, feedback: string) => void;
}) {
  const [score, setScore] = useState<number>(submission?.score || 0);
  const [feedback, setFeedback] = useState<string>(submission?.feedback || '');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-sky-100">
          <div className="flex items-center gap-3">
             <img src={student.avatar} alt="avatar" className="w-12 h-12 rounded-full" />
             <div>
                <h2 className="text-xl font-bold text-sky-900">Chấm bài: {student.name}</h2>
                <div className="text-sm font-medium text-sky-600">Bài tập: {assignment.title}</div>
             </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition"><X className="w-6 h-6" /></button>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-md font-bold text-sky-900 mb-3">Tệp học sinh đã nộp</h3>
            {!submission?.uploadedFiles?.length ? (
               <div className="text-sm text-gray-500 italic bg-gray-50 p-4 rounded-xl border border-gray-100">Học sinh không đính kèm tệp nào.</div>
            ) : (
               <ul className="space-y-3">
                 {submission.uploadedFiles.map((f, i) => (
                   <li key={i} className="flex items-center justify-between p-3 bg-sky-50 border border-sky-100 rounded-xl">
                      <div className="flex items-center gap-3 overflow-hidden">
                        {f.name.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                           <img src={f.url} alt="thumbnail" className="w-10 h-10 object-cover rounded-lg" />
                        ) : (
                           <FileText className="w-6 h-6 text-sky-500" />
                        )}
                        <span className="font-medium text-sky-800 truncate" title={f.name}>{f.name}</span>
                      </div>
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1 bg-white text-sky-600 rounded drop-shadow-sm font-bold text-sm hover:bg-sky-100">Xem file</a>
                   </li>
                 ))}
               </ul>
            )}
            <div className="text-xs font-medium text-gray-400 mt-2">Nộp lúc: {submission?.submittedAt ? new Date(submission.submittedAt).toLocaleString('vi-VN') : 'Không rõ'}</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-bold text-sky-900 mb-2">Điểm (Tối đa {assignment.totalScore})</label>
               <input 
                 type="number" 
                 min={0}
                 max={assignment.totalScore}
                 value={score}
                 onChange={(e) => setScore(Number(e.target.value))}
                 className="w-full p-3 rounded-xl border-2 border-sky-100 focus:border-sky-500 outline-none text-sky-900 font-bold text-lg"
               />
             </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-sky-900 mb-2">Nhận xét của giáo viên</label>
            <textarea 
               rows={4}
               value={feedback}
               onChange={(e) => setFeedback(e.target.value)}
               placeholder="Nhập lời khen hoặc góp ý..."
               className="w-full p-3 rounded-xl border-2 border-sky-100 focus:border-sky-500 outline-none text-sky-900 resize-none font-medium text-sm"
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-sky-100">
           <button onClick={onClose} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition">Hủy</button>
           <button onClick={() => onSave(score, feedback)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-sm transition">Lưu điểm</button>
        </div>
      </div>
    </div>
  );
}
