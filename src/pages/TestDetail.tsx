import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Clock, CheckCircle, FileText, X } from 'lucide-react';

export default function TestDetail() {
  const { id } = useParams();
  const { tests, updateTest, students, updateStudent } = useAppData();
  const { user, isTeacher } = useAuth();
  
  const [selectedSubmission, setSelectedSubmission] = useState<{studentId: string} | null>(null);

  const test = tests.find(t => t.id === id);

  const submissions = useMemo(() => {
    return students.map((student) => {
      const isCompleted = test?.completedBy?.includes(student.id);
      return { student, status: isCompleted ? 'Completed' : 'Pending' };
    });
  }, [students, test?.completedBy]);

  if (!test) return <div className="p-8 text-center text-sky-900 font-bold">Không tìm thấy bài kiểm tra.</div>;

  const isCompletedByUser = user && test.completedBy?.includes(user.id);
  const completedStudents = submissions.filter(s => s.status === 'Completed');
  const pendingStudents = submissions.filter(s => s.status === 'Pending');
  
  const totalScorePossible = test.questions?.length ? test.questions.length * 10 : 100; // rough scale

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/tests" className="inline-flex items-center gap-2 text-sky-600 font-bold hover:text-sky-800 transition">
        <ArrowLeft className="w-5 h-5" /> Trở về danh sách Kiểm Tra
      </Link>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-sky-100 relative overflow-hidden">
        {isCompletedByUser && !isTeacher && (
          <div className="absolute top-0 right-0 bg-green-500 text-white px-8 py-2 rounded-bl-3xl font-bold font-sans shadow-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" /> Đã nộp bài
          </div>
        )}
        
        <h1 className="text-3xl font-extrabold text-sky-900 mb-4 font-sans">{test.title}</h1>
        
        <div className="flex gap-4 mb-8">
          <span className="flex items-center gap-2 bg-orange-100 text-orange-700 font-bold px-4 py-2 rounded-xl text-sm">
            <Clock className="w-4 h-4" /> Thời gian: {test.timeLimitMinutes} phút
          </span>
        </div>

        <div className="prose prose-sky max-w-none mb-8">
          <h3 className="text-xl font-bold text-sky-800 mb-2">Thông tin bài kiểm tra</h3>
          <p className="text-sky-700 text-lg leading-relaxed bg-sky-50 p-6 rounded-2xl border border-sky-100 whitespace-pre-wrap">{test.instructions}</p>
        </div>

        {!isTeacher && isCompletedByUser && test.submissions?.[user?.id || ''] && (
          <div className="mt-8 pt-6 border-t border-sky-100">
            <h3 className="text-2xl font-bold text-sky-900 mb-6">Kết quả Bài làm của bạn</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              {test.submissions[user!.id].uploadedFiles && test.submissions[user!.id].uploadedFiles!.length > 0 && (
                <div className="bg-sky-50 rounded-2xl p-6 border border-sky-100">
                  <h4 className="font-bold text-sky-800 border-b border-sky-200 pb-2 mb-4">Tệp đã nộp</h4>
                  <ul className="space-y-3">
                    {test.submissions[user!.id].uploadedFiles!.map((f, i) => (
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
                  <div className="text-xs font-medium text-sky-600 mt-4">Nộp lúc: {new Date(test.submissions[user!.id].submittedAt).toLocaleString('vi-VN')}</div>
                </div>
              )}

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100 flex flex-col justify-center">
                 <div className="text-center mb-4">
                    <div className="text-sm font-bold text-green-700 mb-1">Điểm của bạn</div>
                    {test.submissions[user!.id].score !== undefined ? (
                      <div className="text-5xl font-black text-green-600 font-sans tracking-tight">
                        {test.submissions[user!.id].score}
                      </div>
                    ) : (
                      <div className="text-xl font-bold text-orange-500 bg-orange-100 py-3 px-6 rounded-xl inline-block">Đang chờ chấm điểm</div>
                    )}
                 </div>
                 {test.submissions[user!.id].feedback && (
                   <div className="mt-4 pt-4 border-t border-green-200">
                     <div className="text-sm font-bold text-green-800 mb-2">Nhận xét của giáo viên:</div>
                     <p className="text-green-700 bg-white p-4 rounded-xl border border-green-100 italic">"{test.submissions[user!.id].feedback}"</p>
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
           
           <div className="grid md:grid-cols-2 gap-6">
             <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex flex-col h-[400px]">
               <h4 className="font-bold text-green-900 mb-4 flex items-center gap-2 pb-2 border-b border-green-200">
                 <CheckCircle className="w-5 h-5"/> Đã nộp ({completedStudents.length})
               </h4>
               <ul className="space-y-3 overflow-y-auto pr-2 flex-1">
                 {completedStudents.map(sub => {
                    const submissionData = test.submissions?.[sub.student.id];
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

             <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 flex flex-col h-[400px]">
               <h4 className="font-bold text-orange-900 mb-4 flex items-center gap-2 pb-2 border-b border-orange-200">
                 <FileText className="w-5 h-5"/> Chưa làm ({pendingStudents.length})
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
          test={test} 
          student={students.find(s => s.id === selectedSubmission.studentId)!}
          submission={test.submissions?.[selectedSubmission.studentId]}
          maxScore={100}
          onClose={() => setSelectedSubmission(null)}
          onSave={async (score, feedback) => {
             const subs = { ...(test.submissions || {}) };
             subs[selectedSubmission.studentId] = { 
                ...subs[selectedSubmission.studentId], 
                score, 
                feedback,
                uploadedFiles: subs[selectedSubmission.studentId]?.uploadedFiles || [],
                submittedAt: subs[selectedSubmission.studentId]?.submittedAt || new Date().toISOString()
             };
             await updateTest({ ...test, submissions: subs });
             
             // Update student XP if grading for first time
             const subOld = test.submissions?.[selectedSubmission.studentId];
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
  test, 
  student, 
  submission, 
  maxScore,
  onClose, 
  onSave 
}: { 
  test: any; 
  student: any; 
  submission?: { uploadedFiles?: {name: string, url: string}[], submittedAt: string, feedback?: string, score?: number };
  maxScore: number;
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
                <div className="text-sm font-medium text-sky-600">Bài thi: {test.title}</div>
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
               <label className="block text-sm font-bold text-sky-900 mb-2">Điểm</label>
               <input 
                 type="number" 
                 min={0}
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
