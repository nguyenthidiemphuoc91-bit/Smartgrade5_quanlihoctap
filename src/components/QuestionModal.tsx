import React, { useState, useEffect } from 'react';
import { Question, QuestionType, Difficulty } from '../types';
import { X, Plus, Trash2 } from 'lucide-react';

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Question) => void;
  initialData?: Question;
}

export default function QuestionModal({ isOpen, onClose, onSave, initialData }: QuestionModalProps) {
  const [type, setType] = useState<QuestionType>('mcq');
  const [content, setContent] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [points, setPoints] = useState(10);
  
  // MCQ specific
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [mcqCorrectIdx, setMcqCorrectIdx] = useState(0);

  // Fill in blank / Short Answer
  const [answer, setAnswer] = useState('');
  
  // True False
  const [tfAnswer, setTfAnswer] = useState(true);

  // Short Answer Rubric
  const [rubric, setRubric] = useState('');

  // Media
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [driveUrl, setDriveUrl] = useState('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setContent(initialData.content);
      setDifficulty(initialData.difficulty);
      setPoints(initialData.points);
      setYoutubeUrl(initialData.youtubeUrl || '');
      setDriveUrl(initialData.driveUrl || '');

      if (initialData.type === 'mcq') {
        const mcq = initialData as any;
        setOptions(mcq.options || ['', '', '', '']);
        setMcqCorrectIdx(Math.max((mcq.options || []).indexOf(mcq.correctAnswer), 0));
      } else if (initialData.type === 'fill_blank') {
        setAnswer((initialData as any).correctAnswer || '');
      } else if (initialData.type === 'true_false') {
        setTfAnswer((initialData as any).correctAnswer ?? true);
      } else if (initialData.type === 'short_answer') {
        setRubric((initialData as any).rubric || '');
      }
    } else {
      setType('mcq');
      setContent('');
      setDifficulty('Easy');
      setPoints(10);
      setOptions(['', '', '', '']);
      setMcqCorrectIdx(0);
      setAnswer('');
      setTfAnswer(true);
      setRubric('');
      setYoutubeUrl('');
      setDriveUrl('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    let newQuestion: any = {
      id: initialData?.id || `q_${Date.now()}`,
      type,
      content,
      difficulty,
      points,
    };
    
    if (youtubeUrl !== undefined) newQuestion.youtubeUrl = youtubeUrl || null;
    if (driveUrl !== undefined) newQuestion.driveUrl = driveUrl || null;

    switch (type) {
      case 'mcq':
        newQuestion.options = options.filter(o => o.trim() !== '');
        newQuestion.correctAnswer = options[mcqCorrectIdx];
        break;
      case 'fill_blank':
        newQuestion.correctAnswer = answer;
        break;
      case 'true_false':
        newQuestion.correctAnswer = tfAnswer;
        break;
      case 'short_answer':
        newQuestion.rubric = rubric;
        break;
      // Other types default to just base props for this demo
    }

    onSave(newQuestion as Question);
    onClose();
  };

  const handleOptionChange = (idx: number, val: string) => {
    const newOpts = [...options];
    newOpts[idx] = val;
    setOptions(newOpts);
  };

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (idx: number) => {
    if (options.length > 2) {
      const newOpts = options.filter((_, i) => i !== idx);
      setOptions(newOpts);
      if (mcqCorrectIdx >= newOpts.length) setMcqCorrectIdx(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
          <h2 className="text-2xl font-bold text-sky-900">
            {initialData ? 'Chỉnh sửa câu hỏi' : 'Tạo câu hỏi mới'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-sky-900 mb-2">Loại câu hỏi</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as QuestionType)}
                className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="mcq">Trắc nghiệm</option>
                <option value="fill_blank">Điền từ</option>
                <option value="true_false">Đúng/Sai</option>
                <option value="short_answer">Tự luận</option>
                <option value="drag_drop">Kéo thả</option>
                <option value="matching">Nối chéo</option>
                <option value="rearrange">Sắp xếp</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-sky-900 mb-2">Độ khó</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="Easy">Dễ</option>
                <option value="Medium">Trung bình</option>
                <option value="Hard">Khó</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-sky-900 mb-2">Nội dung câu hỏi</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder="Nhập nội dung câu hỏi..."
              className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-sky-900 mb-2">Điểm số</label>
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-sky-900 mb-2">Link Video YouTube (Tùy chọn)</label>
              <input 
                type="text" 
                value={youtubeUrl} 
                onChange={e => setYoutubeUrl(e.target.value)} 
                className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Ví dụ: https://www.youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-sky-900 mb-2">Link Tài liệu Google Drive (Tùy chọn)</label>
              <input 
                type="text" 
                value={driveUrl} 
                onChange={e => setDriveUrl(e.target.value)} 
                className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Link Google Drive tài liệu..."
              />
            </div>
          </div>

          {/* Dynamic fields based on QuestionType */}
          <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
            {type === 'mcq' && (
              <div className="space-y-3">
                <label className="block text-sm font-bold text-sky-900">Các đáp án</label>
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="correct_option"
                      checked={mcqCorrectIdx === idx}
                      onChange={() => setMcqCorrectIdx(idx)}
                      className="w-4 h-4 text-indigo-600"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Đáp án ${idx + 1}`}
                      className="flex-1 px-4 py-2 rounded-lg border border-sky-100 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    />
                    <button onClick={() => removeOption(idx)} className="text-red-400 hover:text-red-600 disabled:opacity-50" disabled={options.length <= 2}>
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addOption}
                  className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 mt-2"
                >
                  <Plus className="w-4 h-4" /> Thêm đáp án
                </button>
              </div>
            )}

            {type === 'fill_blank' && (
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Từ cần điền (đáp án đúng)</label>
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Nhập từ chính xác..."
                />
              </div>
            )}

            {type === 'true_false' && (
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Đáp án đúng</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={tfAnswer === true}
                      onChange={() => setTfAnswer(true)}
                      className="w-4 h-4 text-indigo-600"
                    />
                    <span className="font-medium text-sky-900">Đúng (True)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={tfAnswer === false}
                      onChange={() => setTfAnswer(false)}
                      className="w-4 h-4 text-indigo-600"
                    />
                    <span className="font-medium text-sky-900">Sai (False)</span>
                  </label>
                </div>
              </div>
            )}

            {type === 'short_answer' && (
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Tiêu chí chấm điểm (Rubric)</label>
                <textarea
                  value={rubric}
                  onChange={(e) => setRubric(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  placeholder="Vd: Đúng chính tả (5đ), Dấu câu (5đ)..."
                />
              </div>
            )}

            {['drag_drop', 'matching', 'rearrange'].includes(type) && (
              <div className="text-center py-4">
                <p className="text-sm text-sky-600">Với loại câu hỏi này, bạn có thể thiết lập thêm hình ảnh và dữ liệu nâng cao ở trình soạn thảo chi tiết hơn sau khi lưu cơ bản.</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition"
          >
            Hủy
          </button>
          <button
            onClick={handleSave}
            disabled={!content.trim()}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Lưu câu hỏi
          </button>
        </div>
      </div>
    </div>
  );
}
