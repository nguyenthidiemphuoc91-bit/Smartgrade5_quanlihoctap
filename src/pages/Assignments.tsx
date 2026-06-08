import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, Clock, Plus, X, Upload, Download, Edit, Trash2 } from 'lucide-react';
import { Assignment } from '../types';

export default function Assignments() {
  const { assignments, addAssignment, updateAssignment, deleteAssignment, students, questions } = useAppData();
  const { isTeacher, user } = useAuth();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newTotalScore, setNewTotalScore] = useState(10);
  const [newQuestionCount, setNewQuestionCount] = useState(10);
  const [targetStudentId, setTargetStudentId] = useState<string>('all');
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [showQuestionBank, setShowQuestionBank] = useState(false);
  const [image, setImage] = useState<string>('');
  const [audio, setAudio] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf') {
        setSelectedFile(file);
        const reader = new FileReader();
        reader.onload = (evt) => {
          setPdfUrl(evt.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        alert('Vui lòng chọn file PDF');
        setSelectedFile(null);
        setPdfUrl('');
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => setImage(evt.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => setAudio(evt.target?.result as string);
    reader.readAsDataURL(file);
  };

  const openCreate = () => {
    setEditingAssignment(null);
    setNewTitle('');
    setNewDesc('');
    setNewDueDate('');
    setNewTotalScore(100);
    setNewQuestionCount(0);
    setTargetStudentId('all');
    setSelectedFile(null);
    setPdfUrl('');
    setSelectedQuestions([]);
    setShowQuestionBank(false);
    setImage('');
    setAudio('');
    setIsModalOpen(true);
  };

  const openEdit = (e: React.MouseEvent, assignment: Assignment) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingAssignment(assignment);
    setNewTitle(assignment.title);
    setNewDesc(assignment.description);
    setNewDueDate(assignment.dueDate);
    setNewTotalScore(assignment.totalScore);
    setNewQuestionCount(assignment.questionCount || 0);
    setTargetStudentId(assignment.studentId || 'all');
    setSelectedFile(null);
    setPdfUrl(assignment.pdfUrl || '');
    setSelectedQuestions(assignment.questions || []);
    setShowQuestionBank(false);
    setImage(assignment.image || '');
    setAudio(assignment.audio || '');
    setIsModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa bài tập này không?')) {
      deleteAssignment(id);
    }
  };

  const handleSave = () => {
    if (!newTitle || !newDueDate) return;

    if (editingAssignment) {
      updateAssignment({
        ...editingAssignment,
        title: newTitle,
        description: newDesc,
        dueDate: newDueDate,
        totalScore: newTotalScore,
        questionCount: selectedQuestions.length > 0 ? selectedQuestions.length : newQuestionCount,
        studentId: targetStudentId,
        pdfUrl: pdfUrl,
        questions: selectedQuestions,
        image,
        audio,
      });
    } else {
      addAssignment({
        id: `assign_${Date.now()}`,
        title: newTitle,
        description: newDesc,
        dueDate: newDueDate,
        totalScore: newTotalScore,
        status: 'Assigned',
        questionCount: selectedQuestions.length > 0 ? selectedQuestions.length : newQuestionCount,
        studentId: targetStudentId,
        pdfUrl: pdfUrl,
        questions: selectedQuestions,
        image,
        audio,
      });
    }

    setIsModalOpen(false);
  };

  const downloadFile = (e: React.MouseEvent, url: string, filename: string) => {
    e.preventDefault();
    e.stopPropagation();
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const filteredAssignments = React.useMemo(() => {
    if (isTeacher) return assignments;
    return assignments.filter(a => !a.studentId || a.studentId === 'all' || a.studentId === user?.id);
  }, [assignments, isTeacher, user]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 font-display mb-1 flex items-center gap-3">
            Bài Tập <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full align-middle">Beta</span>
          </h1>
          <p className="text-slate-500 font-medium">Hoàn thành bài tập về nhà để kiếm điểm XP!</p>
        </div>
        {isTeacher && (
           <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-2xl font-bold shadow-md shadow-indigo-200 transition-colors self-start md:self-auto flex items-center gap-2">
             <Plus className="w-5 h-5"/> Giao bài tập
           </button>
        )}
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <ul className="divide-y divide-slate-100">
           {filteredAssignments.length === 0 && (
              <li className="p-12 text-center text-slate-500 font-medium flex flex-col items-center gap-3">
                 <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                   <FileText className="w-8 h-8 text-slate-400" />
                 </div>
                 Không có bài tập nào.
              </li>
           )}
          {filteredAssignments.map((assignment) => (
            <li key={assignment.id}>
              <Link to={`/assignments/${assignment.id}`} className="block hover:bg-slate-50 transition-colors p-6 md:p-8 group">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col md:flex-row md:items-start gap-6">
                     <div className={`p-4 rounded-2xl flex-shrink-0 group-hover:scale-105 transition-transform ${
                         assignment.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' :
                         assignment.status === 'Late' ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'
                     }`}>
                       {assignment.status === 'Completed' ? <CheckCircle className="w-8 h-8" /> : 
                        assignment.status === 'Late' ? <Clock className="w-8 h-8" /> :
                        <FileText className="w-8 h-8" />}
                     </div>
                     <div>
                       <h3 className="text-xl font-bold text-slate-800 mb-1.5 group-hover:text-indigo-600 transition-colors">{assignment.title}</h3>
                       <p className="text-slate-500 text-sm mb-3 line-clamp-2 md:line-clamp-none max-w-2xl">{assignment.description}</p>
                       <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                         <span className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-xl flex items-center">Hạn: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                         <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-xl flex items-center">{assignment.totalScore} Điểm</span>
                         {isTeacher && (
                             <span className="bg-violet-100 text-violet-700 px-3 py-1.5 rounded-xl flex items-center">
                               {(!assignment.studentId || assignment.studentId === 'all') ? 'Tất cả học sinh' : `Giao cho: ${students.find(s => s.id === assignment.studentId)?.name || 'Học sinh'}`}
                             </span>
                         )}
                         {assignment.questionCount && (
                             <span className="bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl flex items-center">{assignment.questionCount} Câu hỏi</span>
                         )}
                         {assignment.pdfUrl && (
                             <button onClick={(e) => downloadFile(e, assignment.pdfUrl as string, `${assignment.title}.pdf`)} className="bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl flex items-center gap-1 hover:bg-emerald-200 transition">
                                <Download className="w-3.5 h-3.5" /> File đính kèm
                             </button>
                         )}
                       </div>
                     </div>
                  </div>
                  <div className="hidden md:flex flex-col items-end gap-3 min-w-[120px]">
                     <span className={`px-4 py-2 rounded-xl text-sm font-bold ${
                         assignment.status === 'Completed' ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200' :
                         assignment.status === 'Late' ? 'bg-red-500 text-white shadow-md shadow-red-200' : 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                     }`}>
                       {assignment.status === 'Completed' ? 'Hoàn thành' : assignment.status === 'Late' ? 'Nộp trễ' : 'Đang giao'}
                     </span>
                     {assignment.status !== 'Completed' && !isTeacher && (
                       <span className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors flex items-center gap-1 mt-1">Làm ngay <div className="group-hover:translate-x-1 transition-transform">&rarr;</div></span>
                     )}
                     {isTeacher && (
                       <div className="flex items-center gap-2 mt-2">
                         <button onClick={(e) => openEdit(e, assignment)} className="p-2.5 bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition" title="Sửa bài tập">
                           <Edit className="w-4 h-4" />
                         </button>
                         <button onClick={(e) => handleDelete(e, assignment.id)} className="p-2.5 bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition" title="Xóa bài tập">
                           <Trash2 className="w-4 h-4" />
                         </button>
                       </div>
                     )}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {isModalOpen && isTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 md:p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-extrabold text-slate-800 font-display">
                {editingAssignment ? 'Sửa Bài Tập' : 'Tạo Bài Tập Mới'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 bg-slate-100 hover:bg-red-50 rounded-full p-2 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tiêu đề</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)} 
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-medium placeholder:font-normal"
                  placeholder="Ví dụ: Bài tập Toán tuần 5..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Mô tả chi tiết</label>
                <textarea 
                  value={newDesc} 
                  onChange={e => setNewDesc(e.target.value)} 
                  rows={2}
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none resize-none transition-all font-medium placeholder:font-normal"
                  placeholder="Nhập mô tả..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Tổng điểm</label>
                    <input 
                      type="number" 
                      value={newTotalScore} 
                      onChange={e => setNewTotalScore(parseInt(e.target.value) || 0)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Số lượng câu</label>
                    <input 
                      type="number" 
                      value={newQuestionCount} 
                      onChange={e => setNewQuestionCount(parseInt(e.target.value) || 0)} 
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-medium"
                    />
                  </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Hạn nộp</label>
                <input 
                  type="date" 
                  value={newDueDate} 
                  onChange={e => setNewDueDate(e.target.value)} 
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-medium"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Giao cho học sinh</label>
                <select 
                  value={targetStudentId}
                  onChange={e => setTargetStudentId(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all font-medium"
                >
                  <option value="all">Tất cả học sinh</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>{student.name} - {student.class}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">Bài tập từ Ngân hàng câu hỏi</label>
                {!showQuestionBank ? (
                  <button 
                    onClick={() => setShowQuestionBank(true)}
                    className="w-full border-2 border-dashed border-indigo-200 bg-indigo-50/50 text-indigo-600 font-bold py-4 rounded-2xl hover:bg-indigo-50 hover:border-indigo-300 transition-colors"
                  >
                    + Chọn câu hỏi ({selectedQuestions.length} câu đã chọn)
                  </button>
                ) : (
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold text-slate-800">Chọn câu hỏi:</span>
                      <button onClick={() => setShowQuestionBank(false)} className="px-4 py-1.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg text-sm font-bold transition-colors">Xong</button>
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-2 scrollbar-hide">
                       {questions.map(q => (
                         <label key={q.id} className="flex items-start gap-4 p-4 bg-white rounded-xl border border-slate-200 cursor-pointer hover:border-indigo-200 hover:shadow-sm transition-all">
                           <input 
                             type="checkbox" 
                             checked={selectedQuestions.includes(q.id)}
                             onChange={(e) => {
                               if (e.target.checked) setSelectedQuestions([...selectedQuestions, q.id]);
                               else setSelectedQuestions(selectedQuestions.filter(id => id !== q.id));
                             }}
                             className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                           />
                           <div>
                             <div className="font-bold text-sm text-slate-800 mb-1">{q.content}</div>
                             <div className="text-xs font-semibold text-slate-500 flex gap-2">
                               <span className="capitalize px-2 py-0.5 bg-slate-100 rounded-md">{q.type.replace('_', ' ')}</span>
                               <span className="px-2 py-0.5 bg-slate-100 rounded-md">{q.difficulty}</span>
                             </div>
                           </div>
                         </label>
                       ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <label className="block text-sm font-bold text-slate-700 mb-2">File đính kèm (PDF - tùy chọn)</label>
                <input 
                  type="file" 
                  accept=".pdf" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                <div 
                  onClick={() => fileInputRef.current?.click()} 
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer hover:bg-slate-50 hover:border-slate-300 transition-colors"
                >
                   <Upload className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                   <div className="font-bold text-slate-600">{selectedFile ? selectedFile.name : 'Nhấn để chọn file PDF'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Hình ảnh (Tùy chọn)</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="w-full file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 text-sm text-slate-600 cursor-pointer"
                  />
                  {image && (
                    <div className="mt-3 relative inline-block">
                      <img src={image} alt="Preview" className="h-24 rounded-xl shadow-sm border border-slate-200 object-cover" />
                      <button onClick={() => setImage('')} className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1.5 hover:bg-red-200 transition-colors shadow-sm">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Âm thanh (Tùy chọn)</label>
                  <input 
                    type="file" 
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="w-full file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 text-sm text-slate-600 cursor-pointer"
                  />
                  {audio && (
                    <div className="mt-3 relative inline-block w-full">
                      <audio controls src={audio} className="w-full h-10" />
                      <button onClick={() => setAudio('')} className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1.5 hover:bg-red-200 transition-colors shadow-sm z-10">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-6 py-3.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors">Hủy</button>
              <button 
                onClick={handleSave} 
                className="bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 disabled:opacity-50 disabled:shadow-none"
                disabled={!newTitle || !newDueDate}
              >
                Giao bài tập
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
