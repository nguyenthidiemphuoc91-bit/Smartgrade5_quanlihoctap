import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, FileText, Download, Trash2, X, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { LearningMaterial } from '../types';

export default function LearningCenter() {
  const { isTeacher } = useAuth();
  const { materials, addMaterial, deleteMaterial } = useAppData();
  const [selectedMat, setSelectedMat] = useState<LearningMaterial | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [driveUrl, setDriveUrl] = useState('');

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa bài giảng này?')) {
      deleteMaterial(id);
      if (selectedMat?.id === id) {
        setSelectedMat(null);
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setNewTitle('');
    setNewDesc('');
    setYoutubeUrl('');
    setDriveUrl('');
  };

  const getYouTubeEmbedUrl = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    return match && match[1] ? `https://www.youtube.com/embed/${match[1]}` : null;
  };

  const handleCreate = () => {
    if (!newTitle) return;

    let thumbnail = 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=400&q=80';
    
    addMaterial({
      id: `mat_${Date.now()}`,
      title: newTitle,
      description: newDesc,
      type: 'lesson',
      url: driveUrl || '',
      youtubeUrl: youtubeUrl || '',
      driveUrl: driveUrl || '',
      thumbnail
    });
    
    closeModal();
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
             <Plus className="w-5 h-5" /> Thêm Bài Giảng
           </button>
        )}
      </div>

      {selectedMat && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-sky-900">{selectedMat.title}</h2>
             <div className="flex items-center gap-3">
               {selectedMat.driveUrl && (
                 <a 
                   href={selectedMat.driveUrl}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-600 transition"
                 >
                   <Download className="w-4 h-4" /> Tải tài liệu
                 </a>
               )}
               {!isTeacher && selectedMat.type === 'pdf' && selectedMat.url && (
                 <a 
                   href={selectedMat.url}
                   download={selectedMat.title || 'tailieu.pdf'}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-sky-600 transition"
                 >
                   <Download className="w-4 h-4" /> Tải về máy
                 </a>
               )}
               <button onClick={() => setSelectedMat(null)} className="text-sky-500 hover:bg-sky-50 px-4 py-2 rounded-lg font-bold transition">Đóng</button>
            </div>
          </div>
          {selectedMat.youtubeUrl ? (
            <div className="w-full bg-gray-50 rounded-xl overflow-hidden border border-gray-200" style={{ height: '70vh' }}>
               <iframe 
                 src={getYouTubeEmbedUrl(selectedMat.youtubeUrl) || ''} 
                 className="w-full h-full" 
                 title={selectedMat.title} 
                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                 allowFullScreen
               />
            </div>
          ) : selectedMat.type === 'video' ? (
            <video src={selectedMat.url} controls className="w-full rounded-xl bg-black" style={{ maxHeight: '500px' }} autoPlay />
          ) : selectedMat.url ? (
            <div className="w-full bg-gray-50 rounded-xl overflow-hidden border border-gray-200" style={{ height: '70vh' }}>
               <iframe src={selectedMat.url} className="w-full h-full" title={selectedMat.title} />
            </div>
          ) : null}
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
                {mat.type === 'video' || mat.youtubeUrl ? <Play className="w-16 h-16 text-white" /> : <FileText className="w-16 h-16 text-white" />}
              </div>
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-sky-900 uppercase">
                {mat.type === 'lesson' ? 'Bài giảng' : mat.type}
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
             <p className="font-medium text-lg">Chưa có bài giảng nào.</p>
          </div>
        )}
      </div>

      {isModalOpen && isTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-sky-900">Thêm Bài Giảng</h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-red-500">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Tên bài giảng</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Nhập tên bài giảng..."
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

              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Link Video YouTube</label>
                <input 
                  type="text" 
                  value={youtubeUrl} 
                  onChange={e => setYoutubeUrl(e.target.value)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Ví dụ: https://www.youtube.com/watch?v=..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Link Tài liệu Google Drive</label>
                <input 
                  type="text" 
                  value={driveUrl} 
                  onChange={e => setDriveUrl(e.target.value)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Link Google Drive tài liệu..."
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button onClick={closeModal} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition">Hủy</button>
              <button 
                onClick={handleCreate} 
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                disabled={!newTitle}
              >
                Thêm bài giảng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
