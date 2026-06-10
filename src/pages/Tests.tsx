import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Clock, PlayCircle, Plus, Edit, Trash2, X, Upload, Download, Loader2 } from 'lucide-react';
import { Test, Question } from '../types';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';

export default function Tests() {
  const { tests, addTest, updateTest, deleteTest, questions } = useAppData();
  const { isTeacher, user } = useAuth();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<Test | null>(null);

  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [fileUrl, setFileUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [image, setImage] = useState<string>('');
  const [audio, setAudio] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const [mode, setMode] = useState<'bank' | 'upload'>('bank');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openCreate = () => {
    setEditingTest(null);
    setTitle('');
    setInstructions('');
    setTimeLimitMinutes(15);
    setSelectedQuestions([]);
    setFileUrl('');
    setFileName('');
    setImage('');
    setAudio('');
    setMode('bank');
    setIsModalOpen(true);
  };

  const openEdit = (test: Test) => {
    setEditingTest(test);
    setTitle(test.title);
    setInstructions(test.instructions);
    setTimeLimitMinutes(test.timeLimitMinutes);
    setSelectedQuestions(test.questions);
    setFileUrl(test.fileUrl || '');
    setFileName(test.fileName || '');
    setImage(test.image || '');
    setAudio(test.audio || '');
    setMode(test.fileUrl ? 'upload' : 'bank');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTest(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const fileRef = ref(storage, `tests/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);
        setFileUrl(url);
        setFileName(file.name);
      } catch (error) {
        console.error("Lỗi upload file:", error);
        alert("Có lỗi khi tải file lên.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const fileRef = ref(storage, `tests/images/${Date.now()}_${file.name}`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      setImage(url);
    } catch (error) {
      console.error("Lỗi upload ảnh:", error);
      alert("Có lỗi khi tải ảnh lên.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAudio(true);
    try {
      const fileRef = ref(storage, `tests/audio/${Date.now()}_${file.name}`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      setAudio(url);
    } catch (error) {
      console.error("Lỗi upload âm thanh:", error);
      alert("Có lỗi khi tải âm thanh lên.");
    } finally {
      setIsUploadingAudio(false);
    }
  };

  const handleSave = () => {
    if (!title) return;
    
    if (editingTest) {
      updateTest({
        ...editingTest,
        title,
        instructions,
        timeLimitMinutes,
        questions: mode === 'bank' ? selectedQuestions : [],
        fileUrl: mode === 'upload' ? fileUrl : undefined,
        fileName: mode === 'upload' ? fileName : undefined,
        image,
        audio,
      });
    } else {
      addTest({
        id: `test_${Date.now()}`,
        title,
        instructions,
        timeLimitMinutes,
        questions: mode === 'bank' ? selectedQuestions : [],
        fileUrl: mode === 'upload' ? fileUrl : undefined,
        fileName: mode === 'upload' ? fileName : undefined,
        image,
        audio,
      });
    }
    closeModal();
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa bài kiểm tra này?')) {
      deleteTest(id);
    }
  };

  const toggleQuestion = (id: string) => {
    setSelectedQuestions(prev => prev.includes(id) ? prev.filter(qId => qId !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-sky-900 font-sans">Bài Kiểm Tra 🎯</h1>
          <p className="text-sky-600 font-medium">Làm bài thật tốt để đạt điểm tuyệt đối nhé!</p>
        </div>
        {isTeacher && (
           <button onClick={openCreate} className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-xl font-bold shadow-md transition-colors self-start md:self-auto flex items-center gap-2">
             <Plus className="w-5 h-5" /> Tạo Kiểm Tra
           </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests.map((test) => (
          <motion.div 
            whileHover={{ y: -5 }}
            key={test.id} 
            className="bg-white rounded-3xl p-6 shadow-sm border border-sky-100 flex flex-col hover:shadow-md transition relative"
          >
            {isTeacher && (
              <button 
                onClick={() => handleDelete(test.id)}
                className="absolute top-4 right-4 bg-red-50 text-red-500 hover:bg-red-100 p-2 rounded-full transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <div className="mb-4 pr-10">
              <h3 className="text-xl font-bold text-sky-900 mb-2">{test.title}</h3>
              <p className="text-sky-600 text-sm line-clamp-2 min-h-[40px]">{test.instructions}</p>
            </div>
            
            <div className="flex gap-4 mb-6">
              <span className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
                 <Clock className="w-3 h-3" /> {test.timeLimitMinutes} phút
              </span>
              <span className="text-xs font-bold text-sky-600 bg-sky-100 px-3 py-1 rounded-full">
                 {test.questions.length} Câu hỏi
              </span>
            </div>

            <div className="mt-auto flex flex-col gap-2">
              <Link to={`/test-details/${test.id}`} className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold transition">
                Chi tiết
              </Link>
              {!isTeacher && !test.completedBy?.includes(user?.id || '') && (
                 <Link to={`/tests/${test.id}`} className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white py-3 border-b border-sky-100 rounded-xl font-bold transition">
                   <PlayCircle className="w-5 h-5" /> Bắt đầu ngay
                 </Link>
              )}
              {isTeacher && (
                <button onClick={() => openEdit(test)} className="w-full flex items-center justify-center gap-2 bg-sky-100 text-sky-700 py-3 rounded-xl font-bold hover:bg-sky-200 transition">
                  <Edit className="w-4 h-4" /> Sửa Bài
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {isModalOpen && isTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-sky-900">{editingTest ? 'Sửa bài kiểm tra' : 'Tạo bài kiểm tra mới'}</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-red-500 bg-gray-100 hover:bg-red-50 p-2 rounded-full transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-sky-900 mb-2">Tiêu đề</label>
                  <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ví dụ: Bài kiểm tra 15 phút..." />
                </div>
                <div>
                  <label className="block text-sm font-bold text-sky-900 mb-2">Hướng dẫn làm bài</label>
                  <textarea value={instructions} onChange={e => setInstructions(e.target.value)} rows={3} className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Nhập hướng dẫn..."></textarea>
                </div>
                <div>
                  <label className="block text-sm font-bold text-sky-900 mb-2">Thời gian (phút)</label>
                  <input type="number" min={1} value={timeLimitMinutes} onChange={e => setTimeLimitMinutes(parseInt(e.target.value) || 1)} className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              <div className="space-y-4 border-l border-gray-100 md:pl-8">
                <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                  <button onClick={() => setMode('bank')} className={`flex-1 py-2 font-bold rounded-lg transition ${mode === 'bank' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Từ ngân hàng CH</button>
                  <button onClick={() => setMode('upload')} className={`flex-1 py-2 font-bold rounded-lg transition ${mode === 'upload' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Tải file lên</button>
                </div>

                {mode === 'bank' && (
                  <div>
                    <label className="block text-sm font-bold text-sky-900 mb-2">Chọn câu hỏi ({selectedQuestions.length})</label>
                    <div className="max-h-[250px] overflow-y-auto space-y-2 border border-sky-100 rounded-xl p-2 bg-sky-50">
                      {questions.map(q => (
                        <label key={q.id} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-sky-50 cursor-pointer hover:border-indigo-200 hover:shadow-sm transition">
                          <input type="checkbox" checked={selectedQuestions.includes(q.id)} onChange={() => toggleQuestion(q.id)} className="mt-1 w-4 h-4 text-indigo-600 rounded" />
                          <span className="text-sm text-sky-900 line-clamp-2">{q.content}</span>
                        </label>
                      ))}
                      {questions.length === 0 && <p className="text-sm text-gray-500 italic p-2">Không có câu hỏi nào trong ngân hàng.</p>}
                    </div>
                  </div>
                )}

                {mode === 'upload' && (
                  <div>
                    <label className="block text-sm font-bold text-sky-900 mb-2">Đính kèm file (PDF, XLSX, DOCX)</label>
                    <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" ref={fileInputRef} onChange={handleFileChange} className="hidden" disabled={isUploading} />
                    <div onClick={() => !isUploading && fileInputRef.current?.click()} className={`border-2 border-dashed ${isUploading ? 'border-gray-200 bg-gray-50 opacity-70 cursor-not-allowed' : 'border-sky-200 hover:bg-sky-50 cursor-pointer'} rounded-xl p-8 text-center transition`}>
                       {isUploading ? (
                         <Loader2 className="w-10 h-10 text-sky-400 mx-auto mb-3 animate-spin" />
                       ) : (
                         <Upload className="w-10 h-10 text-sky-400 mx-auto mb-3" />
                       )}
                       <div className="font-bold text-sky-700">{isUploading ? 'Đang tải lên...' : (fileName || 'Nhấn để chọn file')}</div>
                       <div className="text-sm text-sky-500 mt-1">Hỗ trợ các định dạng PDF, Excel, Word</div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-bold text-sky-900 mb-2">Hình ảnh (Tùy chọn)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isUploadingImage}
                      className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 text-sm text-sky-900 disabled:opacity-50"
                    />
                    {isUploadingImage && <p className="text-xs text-sky-600 mt-2 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Đang tải lên...</p>}
                    {image && !isUploadingImage && (
                      <div className="mt-2 relative inline-block">
                        <img src={image} alt="Preview" className="h-20 rounded-xl shadow-sm border border-sky-100" />
                        <button onClick={() => setImage('')} className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 hover:bg-red-200">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-sky-900 mb-2">Âm thanh (Tùy chọn)</label>
                    <input 
                      type="file" 
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      disabled={isUploadingAudio}
                      className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 text-sm text-sky-900 disabled:opacity-50"
                    />
                    {isUploadingAudio && <p className="text-xs text-indigo-600 mt-2 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Đang tải lên...</p>}
                    {audio && !isUploadingAudio && (
                      <div className="mt-2 relative inline-block">
                        <audio controls src={audio} className="h-8 max-w-[200px]" />
                        <button onClick={() => setAudio('')} className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 hover:bg-red-200">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={closeModal} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition">Hủy</button>
              <button onClick={handleSave} disabled={!title || isUploading || isUploadingImage || isUploadingAudio} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50">Lưu bài kiểm tra</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
