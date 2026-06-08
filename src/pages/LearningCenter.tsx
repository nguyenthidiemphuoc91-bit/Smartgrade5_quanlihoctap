import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Play, FileText, Download, Trash2, X, Plus, Upload, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { LearningMaterial } from '../types';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../lib/firebase';

export default function LearningCenter() {
  const { isTeacher } = useAuth();
  const { materials, addMaterial, deleteMaterial } = useAppData();
  const [selectedMat, setSelectedMat] = useState<LearningMaterial | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'video' | 'pdf'>('pdf');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa tài liệu này?')) {
      deleteMaterial(id);
      if (selectedMat?.id === id) {
        setSelectedMat(null);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.includes('video') || file.name.toLowerCase().endsWith('.mp4');
      const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');

      if (isVideo || isPdf) {
        setSelectedFile(file);
        setNewTitle(file.name);
        setNewType(isVideo ? 'video' : 'pdf');
        
        setIsUploading(true);
        try {
          const fileRef = ref(storage, `materials/${Date.now()}_${file.name}`);
          await uploadBytes(fileRef, file);
          const url = await getDownloadURL(fileRef);
          setPreviewUrl(url);
        } catch (error) {
          console.error("Lỗi upload file:", error);
          setErrorMsg("Có lỗi khi tải file lên.");
          setPreviewUrl("");
        } finally {
          setIsUploading(false);
        }
      } else {
        setErrorMsg('Vui lòng chọn file PDF hoặc Video');
        setSelectedFile(null);
        setPreviewUrl('');
        setNewTitle('');
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setNewTitle('');
    setNewDesc('');
    setSelectedFile(null);
    setPreviewUrl('');
    setErrorMsg('');
  };

  const handleCreate = () => {
    if (!newTitle || !selectedFile) return;

    let thumbnail = newType === 'video' 
      ? 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=400&q=80'
      : 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=400&q=80';

    addMaterial({
      id: `mat_${Date.now()}`,
      title: newTitle,
      description: newDesc,
      type: newType,
      url: previewUrl,
      thumbnail
    });
    
    closeModal();
  };

  const downloadFile = async (url: string, filename: string) => {
    try {
      if (url.startsWith('http')) {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      } else {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Download failed, opening in new tab", error);
      window.open(url, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-sky-900 font-sans">Góc Học Tập 📚</h1>
          <p className="text-sky-600 font-medium">Xem video và ôn tập bài cũ thỏa thích.</p>
        </div>
        {isTeacher && (
           <button 
             onClick={() => setIsModalOpen(true)}
             className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-bold shadow-md transition-colors self-start md:self-auto flex items-center gap-2"
           >
             <Plus className="w-5 h-5" /> Tải Tài Liệu Lên
           </button>
        )}
      </div>

      {selectedMat && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-sky-900">{selectedMat.title}</h2>
            <div className="flex items-center gap-3">
               {!isTeacher && selectedMat.type === 'pdf' && (
                 <button 
                   onClick={() => downloadFile(selectedMat.url, selectedMat.title)}
                   className="flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-sky-600 transition"
                 >
                   <Download className="w-4 h-4" /> Tải về máy
                 </button>
               )}
               <button onClick={() => setSelectedMat(null)} className="text-sky-500 hover:bg-sky-50 px-4 py-2 rounded-lg font-bold transition">Đóng</button>
            </div>
          </div>
          {selectedMat.type === 'video' ? (
            <video src={selectedMat.url} controls className="w-full rounded-xl bg-black" style={{ maxHeight: '500px' }} autoPlay />
          ) : (
            <div className="w-full bg-gray-50 rounded-xl overflow-hidden border border-gray-200" style={{ height: '70vh' }}>
               <iframe src={selectedMat.url} className="w-full h-full" title={selectedMat.title} />
            </div>
          )}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {materials.map((mat) => (
          <motion.div 
            key={mat.id}
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-sky-100 cursor-pointer group hover:shadow-md transition-all relative"
            onClick={() => setSelectedMat(mat)}
          >
            <div className="relative h-48">
              <img src={mat.thumbnail} alt={mat.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {mat.type === 'video' ? <Play className="w-16 h-16 text-white" /> : <FileText className="w-16 h-16 text-white" />}
              </div>
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-sky-900 uppercase">
                {mat.type}
              </div>
              {isTeacher && (
                <button 
                  onClick={(e) => handleDelete(e, mat.id)}
                  className="absolute top-4 right-4 bg-white/90 text-red-500 hover:bg-red-50 hover:text-red-600 p-2 rounded-full transition shadow-sm z-10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="p-5">
              <h3 className="font-bold text-lg text-sky-900 mb-1">{mat.title}</h3>
              <p className="text-sky-600 text-sm line-clamp-2">{mat.description}</p>
            </div>
          </motion.div>
        ))}
        {materials.length === 0 && (
          <div className="col-span-full text-center py-12 text-sky-600 bg-sky-50/50 rounded-2xl border border-sky-100 border-dashed">
             <FileText className="w-12 h-12 mx-auto text-sky-300 mb-4" />
             <p className="font-medium text-lg">Chưa có tài liệu nào.</p>
          </div>
        )}
      </div>

      {isModalOpen && isTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-sky-900">Tải Tài Liệu Lên</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-red-500">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Chọn file (PDF, MP4)</label>
                <input 
                  type="file" 
                  accept=".pdf, application/pdf, video/mp4, video/*" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
                <div 
                  onClick={() => !isUploading && fileInputRef.current?.click()} 
                  className={`border-2 border-dashed ${errorMsg ? 'border-red-300' : isUploading ? 'border-gray-200 bg-gray-50 opacity-70 cursor-not-allowed' : 'border-sky-200 cursor-pointer hover:bg-sky-50 transition'} rounded-xl p-8 text-center`}
                >
                   {isUploading ? (
                     <Loader2 className={`w-10 h-10 text-sky-400 mx-auto mb-3 animate-spin`} />
                   ) : (
                     <Upload className={`w-10 h-10 ${errorMsg ? 'text-red-400' : 'text-sky-400'} mx-auto mb-3`} />
                   )}
                   <div className={`font-bold ${errorMsg ? 'text-red-700' : 'text-sky-700'}`}>{isUploading ? 'Đang tải lên...' : (selectedFile ? selectedFile.name : 'Nhấn để chọn file')}</div>
                   <div className="text-sm text-sky-500 mt-1">Hỗ trợ định dạng .pdf, .mp4</div>
                </div>
                {errorMsg && <p className="text-red-600 text-sm mt-2 font-medium">{errorMsg}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Tiêu đề tài liệu</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Nhập tiêu đề..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Mô tả ngắn gọn</label>
                <textarea 
                  value={newDesc} 
                  onChange={e => setNewDesc(e.target.value)} 
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  placeholder="Nhập mô tả..."
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button onClick={closeModal} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition">Hủy</button>
              <button 
                onClick={handleCreate} 
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                disabled={!newTitle || !selectedFile || isUploading || !previewUrl}
              >
                Tải lên
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
