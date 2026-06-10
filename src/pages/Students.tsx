import React, { useState, useRef } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Search, Star, Clock, FileText, Plus, Upload, Download, X, Edit, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Student } from '../types';

// @ts-ignore: Image might be missing in runtime check if deleted
import goldBadgeImg from '../assets/images/gold_badge_1780741691667.png';
// @ts-ignore: Image might be missing in runtime check if deleted
import englishStarImg from '../assets/images/english_star_1780741710524.png';

const getBadgeImage = (badgeName: string) => {
  if (badgeName === 'Huy hiệu Vàng') return goldBadgeImg;
  if (badgeName === 'Ngôi sao Tiếng Anh') return englishStarImg;
  return `https://api.dicebear.com/7.x/shapes/svg?seed=${badgeName}`;
};

export default function Students() {
  const { students, addStudent, updateStudent, deleteStudent, assignments, tests, questions } = useAppData();
  const { isTeacher } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('');
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isTeacher) return <Navigate to="/" replace />;

  const getStudentAverageScore = (studentId: string) => {
    let totalAchieved = 0;
    let totalMax = 0;

    assignments.forEach(a => {
      const sub = a.submissions?.[studentId];
      if (sub?.score !== undefined) {
        totalAchieved += Number(sub.score);
        totalMax += Number(a.totalScore || 10);
      }
    });

    tests.forEach(t => {
      const sub = t.submissions?.[studentId];
      if (sub?.score !== undefined) {
        totalAchieved += Number(sub.score);
        let testMax = 0;
        t.questions?.forEach(qId => {
           const q = questions.find(qu => qu.id === qId);
           if (q) testMax += q.points || 10;
        });
        if (testMax === 0) testMax = 100;
        totalMax += testMax;
      }
    });

    if (totalMax === 0) return 0;
    return Math.round((totalAchieved / totalMax) * 100);
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Họ và tên': 'Nguyễn Văn A',
        'Lớp': '5A1',
      },
      {
        'Họ và tên': 'Trần Thị B',
        'Lớp': '5A1',
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students Template');
    XLSX.writeFile(wb, 'student_template.xlsx');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        let importedCount = 0;
        data.forEach((row: any) => {
          const name = row['Họ và tên'];
          const className = row['Lớp'];

          if (!name) return;

          const newStudent: Student = {
            id: `hs_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            name,
            role: 'student',
            class: className || 'Chưa xếp lớp',
            avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`,
            xp: 0,
            coins: 0,
            level: 1,
            badges: [],
            averageScore: 0,
            assignmentsCompleted: 0,
            learningTimeHours: 0
          };

          addStudent(newStudent);
          importedCount++;
        });

        alert(`Đã nhập thành công ${importedCount} học sinh.`);
      } catch (error) {
        alert('Có lỗi xảy ra khi đọc file Excel. Vui lòng kiểm tra lại định dạng.');
        console.error(error);
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openCreate = () => {
    setEditingStudent(null);
    setNewStudentName('');
    setNewStudentClass('');
    setIsModalOpen(true);
  };

  const openEdit = (e: React.MouseEvent, student: Student) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingStudent(student);
    setNewStudentName(student.name);
    setNewStudentClass(student.class);
    setIsModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa học sinh này không?')) {
      deleteStudent(id);
    }
  };

  const handleSave = () => {
    if (!newStudentName) return;
    
    if (editingStudent) {
      updateStudent({
        ...editingStudent,
        name: newStudentName,
        class: newStudentClass || 'Chưa xếp lớp',
      });
    } else {
      const newStudent: Student = {
          id: `hs_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          name: newStudentName,
          role: 'student',
          class: newStudentClass || 'Chưa xếp lớp',
          avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${newStudentName}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`,
          xp: 0,
          coins: 0,
          level: 1,
          badges: [],
          averageScore: 0,
          assignmentsCompleted: 0,
          learningTimeHours: 0
      };
      addStudent(newStudent);
    }

    setIsModalOpen(false);
    setNewStudentName('');
    setNewStudentClass('');
  };

  const filtered = students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-sky-900 font-sans">Danh sách Tài khoản Học sinh 👥</h1>
          <p className="text-sky-600 font-medium">Bạn có thể theo dõi tiến độ của học sinh sau khi học sinh tự đăng ký tài khoản từ trang Đăng nhập.</p>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Tìm kiếm học sinh..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 rounded-full border-2 border-sky-100 focus:border-sky-500 focus:ring-4 focus:ring-sky-100 transition outline-none w-full md:w-64"
            />
          </div>
          
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
          />
          <button onClick={() => fileInputRef.current?.click()} className="bg-white text-indigo-600 border border-indigo-200 px-4 py-3 rounded-xl hover:bg-indigo-50 transition flex items-center justify-center gap-2 font-bold shadow-sm whitespace-nowrap">
            <Upload className="w-5 h-5" /> Nhập Excel
          </button>
          <button onClick={handleDownloadTemplate} className="bg-white text-emerald-600 border border-emerald-200 px-4 py-3 rounded-xl hover:bg-emerald-50 transition flex items-center justify-center gap-2 font-bold shadow-sm whitespace-nowrap">
            <Download className="w-5 h-5" /> Tải file mẫu
          </button>
          <button onClick={openCreate} className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition flex items-center justify-center gap-2 font-bold shadow-sm whitespace-nowrap">
            <Plus className="w-5 h-5" /> Thêm học sinh
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(student => (
          <div key={student.id} className="bg-white p-6 rounded-3xl shadow-sm border border-sky-100 flex flex-col gap-4 hover:shadow-md transition">
            <div className="flex items-center gap-4">
              <img src={student.avatar} alt={student.name} className="w-16 h-16 rounded-full border-4 border-sky-50" />
              <div>
                <h3 className="font-bold text-lg text-sky-900">{student.name}</h3>
                <p className="text-sky-500 text-sm">Tài khoản: {student.email || student.id.slice(0, 10) + "..."}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="bg-sky-50 p-3 rounded-xl flex flex-col items-center justify-center text-center">
                <Star className="w-5 h-5 text-yellow-500 mb-1" />
                <span className="text-xs text-sky-600 font-bold">Điểm TB</span>
                <span className="text-lg font-bold text-sky-900">{getStudentAverageScore(student.id)}%</span>
              </div>
              <div className="bg-green-50 p-3 rounded-xl flex flex-col items-center justify-center text-center">
                <FileText className="w-5 h-5 text-green-500 mb-1" />
                <span className="text-xs text-green-700 font-bold">Bài hoàn thành</span>
                <span className="text-lg font-bold text-green-900">{student.assignmentsCompleted}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setSelectedStudent(student)}
                className="flex-1 mt-2 py-2 text-sky-600 font-bold bg-white border-2 border-sky-100 rounded-xl hover:bg-sky-50 transition"
              >
                Chi tiết
              </button>
              <button 
                onClick={(e) => openEdit(e, student)}
                className="mt-2 px-3 py-2 text-sky-600 bg-sky-50 rounded-xl hover:bg-sky-100 transition"
                title="Sửa học sinh"
              >
                <Edit className="w-5 h-5" />
              </button>
              <button 
                onClick={(e) => handleDelete(e, student.id)}
                className="mt-2 px-3 py-2 text-red-500 bg-red-50 rounded-xl hover:bg-red-100 transition"
                title="Xóa học sinh"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-sky-900">{editingStudent ? 'Sửa Học Sinh' : 'Thêm Học Sinh Mới'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Họ và tên</label>
                <input 
                  type="text" 
                  value={newStudentName} 
                  onChange={e => setNewStudentName(e.target.value)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Nhập tên học sinh..."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-sky-900 mb-2">Lớp</label>
                <input 
                  type="text" 
                  value={newStudentClass} 
                  onChange={e => setNewStudentClass(e.target.value)} 
                  className="w-full px-4 py-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Ví dụ: 5A1"
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition">Hủy</button>
              <button 
                onClick={handleSave} 
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition shadow-sm disabled:opacity-50"
                disabled={!newStudentName}
              >
                {editingStudent ? 'Lưu Thay Đổi' : 'Thêm Học Sinh'}
              </button>
            </div>
          </div>
        </div>
      )}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <img src={selectedStudent.avatar} alt={selectedStudent.name} className="w-20 h-20 rounded-full border-4 border-sky-50" />
                <div>
                  <h2 className="text-2xl font-bold text-sky-900">{selectedStudent.name}</h2>
                  <p className="text-sky-500 font-medium">Lớp: {selectedStudent.class} • Tài khoản: {selectedStudent.email || selectedStudent.id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="text-gray-400 hover:text-red-500 bg-gray-100 hover:bg-red-50 p-2 rounded-full transition">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="bg-yellow-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <Star className="w-6 h-6 text-yellow-500 mb-2" />
                <span className="text-sm text-yellow-700 font-bold">Kinh nghiệm</span>
                <span className="text-xl font-bold text-yellow-900">{selectedStudent.xp} XP</span>
              </div>
              <div className="bg-sky-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <span className="text-2xl mb-1">🪙</span>
                <span className="text-sm text-sky-700 font-bold">Điểm thưởng</span>
                <span className="text-xl font-bold text-sky-900">{selectedStudent.coins}</span>
              </div>
              <div className="bg-green-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <FileText className="w-6 h-6 text-green-500 mb-2" />
                <span className="text-sm text-green-700 font-bold">Bài hoàn thành</span>
                <span className="text-xl font-bold text-green-900">{selectedStudent.assignmentsCompleted}</span>
              </div>
              <div className="bg-purple-50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <Clock className="w-6 h-6 text-purple-500 mb-2" />
                <span className="text-sm text-purple-700 font-bold">Giờ học</span>
                <span className="text-xl font-bold text-purple-900">{selectedStudent.learningTimeHours}h</span>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-sky-900 mb-4 border-b border-sky-100 pb-2">Huy hiệu đạt được ({selectedStudent.badges?.length || 0})</h3>
              <div className="flex flex-wrap gap-4">
                {selectedStudent.badges?.length ? selectedStudent.badges.map((badge: string) => (
                  <div key={badge} className="flex flex-col items-center gap-2 bg-amber-50 border-2 border-amber-200 px-4 py-3 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition text-center w-32">
                    <img src={getBadgeImage(badge)} alt={badge} className="w-16 h-16 object-contain drop-shadow-md" referrerPolicy="no-referrer" />
                    <span className="text-sm font-bold text-amber-900 leading-snug">{badge}</span>
                  </div>
                )) : (
                  <p className="text-gray-500 italic text-sm">Chưa có huy hiệu nào.</p>
                )}
              </div>
            </div>
            
            <div className="mt-8 flex justify-end">
              <button onClick={() => setSelectedStudent(null)} className="px-6 py-3 rounded-xl font-bold bg-sky-100 text-sky-700 hover:bg-sky-200 transition">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
