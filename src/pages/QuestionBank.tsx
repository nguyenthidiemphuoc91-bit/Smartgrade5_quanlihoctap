import React, { useState, useRef } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Database, Plus, Search, Filter, Edit2, Trash2, Upload, Download, Paperclip } from 'lucide-react';
import { Question, QuestionType, Difficulty } from '../types';
import QuestionModal from '../components/QuestionModal';
import * as XLSX from 'xlsx';

export default function QuestionBank() {
  const { questions, addQuestion, updateQuestion, deleteQuestion } = useAppData();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | undefined>();
  const excelInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Loại câu hỏi': 'mcq',
        'Độ khó': 'Easy',
        'Điểm số': 10,
        'Nội dung': 'Hành tinh nào gần mặt trời nhất?',
        'Đáp án đúng': 'Sao Thủy',
        'Các đáp án khác': 'Sao Kim, Sao Hỏa, Trái Đất',
      },
      {
        'Loại câu hỏi': 'fill_blank',
        'Độ khó': 'Medium',
        'Điểm số': 10,
        'Nội dung': 'Nước sôi ở ____ độ C.',
        'Đáp án đúng': '100',
        'Các đáp án khác': '',
      },
      {
        'Loại câu hỏi': 'true_false',
        'Độ khó': 'Easy',
        'Điểm số': 10,
        'Nội dung': 'Trái đất chỉ có một mặt trăng.',
        'Đáp án đúng': 'True',
        'Các đáp án khác': '',
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Questions Template');
    XLSX.writeFile(wb, 'question_template.xlsx');
  };

  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const wb = XLSX.read(arrayBuffer);
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);

      let importedCount = 0;
      data.forEach((row: any) => {
        const type = row['Loại câu hỏi'];
        const difficulty = row['Độ khó'] || 'Easy';
        const points = parseInt(row['Điểm số']) || 10;
        const content = row['Nội dung'];
        const correctAnswer = row['Đáp án đúng'];
        const others = row['Các đáp án khác'] ? String(row['Các đáp án khác']).split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0) : [];

        if (!type || !content) return;

        let newQuestion: any = {
          id: `q_import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          type: type as QuestionType,
          difficulty: difficulty as Difficulty,
          points,
          content
        };

        if (type === 'mcq') {
          newQuestion.options = [String(correctAnswer), ...others].sort(() => Math.random() - 0.5);
          newQuestion.correctAnswer = String(correctAnswer);
        } else if (type === 'fill_blank') {
          newQuestion.correctAnswer = String(correctAnswer);
        } else if (type === 'true_false') {
          newQuestion.correctAnswer = String(correctAnswer).toLowerCase() === 'true';
        } else if (type === 'short_answer') {
          newQuestion.rubric = String(correctAnswer);
        }

        addQuestion(newQuestion as Question);
        importedCount++;
      });

      alert(`Đã nhập thành công ${importedCount} câu hỏi.`);
    } catch (error) {
      alert('Có lỗi xảy ra khi đọc file Excel. Vui lòng kiểm tra lại định dạng hoặc cấu trúc file.');
      console.error('Lỗi khi đọc file Excel:', error);
    }
    
    if (excelInputRef.current) excelInputRef.current.value = '';
  };

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || q.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleCreate = () => {
    setEditingQuestion(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (q: Question) => {
    setEditingQuestion(q);
    setIsModalOpen(true);
  };

  const handleSave = (question: Question) => {
    if (editingQuestion) {
      updateQuestion(question);
    } else {
      addQuestion(question);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa câu hỏi này không?')) {
      deleteQuestion(id);
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'mcq': return 'Trắc nghiệm';
      case 'fill_blank': return 'Điền từ';
      case 'true_false': return 'Đúng/Sai';
      case 'short_answer': return 'Tự luận';
      case 'drag_drop': return 'Kéo thả';
      case 'matching': return 'Nối chéo';
      case 'rearrange': return 'Sắp xếp';
      default: return type;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'Medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-sky-900 flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
              <Database className="w-8 h-8" />
            </div>
            Ngân hàng câu hỏi
          </h1>
          <p className="text-sky-600 mt-2">Quản lý và tạo mới các câu hỏi cho bài tập và kiểm tra.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            ref={excelInputRef} 
            onChange={handleExcelImport} 
            className="hidden" 
          />
          <button onClick={() => excelInputRef.current?.click()} className="bg-white text-indigo-600 border border-indigo-200 px-4 py-3 rounded-xl hover:bg-indigo-50 transition flex items-center justify-center gap-2 font-bold shadow-sm whitespace-nowrap">
            <Upload className="w-5 h-5" /> Nhập Excel hàng loạt
          </button>
          <button onClick={handleDownloadTemplate} className="bg-white text-emerald-600 border border-emerald-200 px-4 py-3 rounded-xl hover:bg-emerald-50 transition flex items-center justify-center gap-2 font-bold shadow-sm whitespace-nowrap">
            <Download className="w-5 h-5" /> Tải file mẫu
          </button>
          <button onClick={handleCreate} className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition flex items-center justify-center gap-2 font-bold shadow-sm whitespace-nowrap">
            <Plus className="w-5 h-5" /> Tác vụ mới
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
             <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
             <input
                type="text"
                placeholder="Tìm kiếm câu hỏi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sky-900"
             />
          </div>
          <div className="relative">
             <Filter className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
             <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full md:w-auto pl-12 pr-8 py-3 bg-sky-50 border border-sky-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sky-900 appearance-none font-medium"
             >
                <option value="all">Tất cả loại câu hỏi</option>
                <option value="mcq">Trắc nghiệm</option>
                <option value="fill_blank">Điền từ</option>
                <option value="true_false">Đúng/Sai</option>
                <option value="short_answer">Tự luận</option>
                <option value="drag_drop">Kéo thả</option>
                <option value="matching">Nối chéo</option>
                <option value="rearrange">Sắp xếp</option>
             </select>
          </div>
        </div>

        <div className="grid gap-4">
          {filteredQuestions.map((q) => (
             <div key={q.id} className="p-4 rounded-2xl border border-sky-100 hover:border-indigo-200 hover:shadow-md transition bg-white group flex flex-col md:flex-row md:items-center gap-4">
               <div className="flex-1">
                 <div className="flex gap-2 mb-2 items-center flex-wrap">
                    <span className="text-xs font-bold text-sky-700 bg-sky-100 px-3 py-1 rounded-full">{getTypeLabel(q.type)}</span>
                     <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getDifficultyColor(q.difficulty)}`}>{q.difficulty}</span>
                    <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">{q.points} Điểm</span>
                    {q.image && <span className="text-xs font-bold text-pink-600 bg-pink-100 px-3 py-1 rounded-full">Hình ảnh</span>}
                    {q.audio && <span className="text-xs font-bold text-violet-600 bg-violet-100 px-3 py-1 rounded-full">Âm thanh</span>}
                    {q.excelUrl && <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">Excel</span>}
                 </div>
                 <p className="font-medium text-sky-900 text-lg leading-relaxed">{q.content}</p>
                 
                 {q.image && (
                   <div className="mt-2 text-sm text-gray-500">
                     <img src={q.image} alt="preview" className="h-16 rounded border border-gray-200" />
                   </div>
                 )}
                 {q.audio && (
                   <div className="mt-2">
                     <audio controls src={q.audio} className="h-8 max-w-[200px]" />
                   </div>
                 )}
                 {q.excelUrl && (
                   <div className="mt-3 flex gap-2">
                     <a href={q.excelUrl} download="tailieu.xlsx" target="_blank" rel="noopener noreferrer" className="text-sm bg-emerald-50 text-emerald-600 font-bold px-3 py-1.5 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition">Tải Excel đính kèm</a>
                   </div>
                 )}
                 
                 {q.type === 'mcq' && 'options' in q && (
                    <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-sky-700">
                       {(q as any).options.map((opt: string, i: number) => (
                          <div key={i} className={`flex items-center gap-2 ${(q as any).correctAnswer === opt ? 'font-bold text-green-600' : ''}`}>
                             <div className={`w-1.5 h-1.5 rounded-full ${(q as any).correctAnswer === opt ? 'bg-green-500' : 'bg-sky-300'}`}></div> {opt}
                          </div>
                       ))}
                    </div>
                 )}
                 {q.type === 'fill_blank' && 'correctAnswer' in q && (
                    <div className="mt-2 text-sm text-green-600 font-bold">Đáp án: {(q as any).correctAnswer}</div>
                 )}
                 {q.type === 'true_false' && 'correctAnswer' in q && (
                    <div className="mt-2 text-sm text-green-600 font-bold">Đáp án: {(q as any).correctAnswer ? 'Đúng' : 'Sai'}</div>
                 )}
               </div>
               
               <div className="flex md:flex-col gap-2 shrink-0 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(q)} className="flex-1 md:flex-none p-2 text-sky-600 hover:bg-sky-50 rounded-xl hover:text-indigo-600 transition flex items-center justify-center">
                     <Edit2 className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDelete(q.id)} className="flex-1 md:flex-none p-2 text-red-400 hover:bg-red-50 rounded-xl hover:text-red-600 transition flex items-center justify-center">
                     <Trash2 className="w-5 h-5" />
                  </button>
               </div>
             </div>
          ))}
          {filteredQuestions.length === 0 && (
            <div className="text-center py-12 text-sky-600 bg-sky-50/50 rounded-2xl border border-sky-100 border-dashed">
               <Database className="w-12 h-12 mx-auto text-sky-300 mb-4" />
               <p className="font-medium text-lg">Không tìm thấy câu hỏi nào phù hợp.</p>
            </div>
          )}
        </div>
      </div>

      <QuestionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingQuestion}
      />
    </div>
  );
}
