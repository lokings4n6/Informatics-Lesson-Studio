export interface LessonOrganizationSteps {
  chuyenGiaoNhiemVu: string;
  thucHienNhiemVu: string;
  baoCaoThaoLuan: string;
  ketLuanNhanDinh: string;
}

export interface LessonActivity5512 {
  id: 'khoi_dong' | 'hinh_thanh_kien_thuc' | 'luyen_tap' | 'van_dung';
  title: string;
  durationMinutes: number;
  mucTieu: string[];
  noiDung: string;
  sanPham: string;
  toChucThucHien: LessonOrganizationSteps;
}

export interface LessonPlan5512 {
  tenBaiHoc: string;
  monHoc: string;
  lop: string;
  boSach: string;
  thoiLuongPhut: number;
  mucTieu: {
    kienThuc: string[];
    nangLuc: {
      nangLucChung: string[];
      nangLucDacThu: string[];
    };
    phamChat: string[];
  };
  thietBiDayHoc: {
    giaoVien: string[];
    hocSinh: string[];
  };
  tienTrinhDayHoc: LessonActivity5512[];
}

export interface VideoScene {
  id: string;
  title: string;
  durationSeconds: number;
  narrationText: string;
  visualHeadline: string;
  visualPoints: string[];
  codeSnippet?: string;
}

export interface ConceptNode {
  id: string;
  label: string;
  role: string;
  description: string;
  exampleCode?: string;
}

export interface PythonLabExercise {
  id: string;
  title: string;
  prompt: string;
  starterCode: string;
  sampleInput: string;
  expectedHint: string;
  sampleSolution: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface StudentModuleData {
  summary: string;
  bannerImageUrl?: string;
  videoScenes: VideoScene[];
  diagramTitle: string;
  diagramSubtitle: string;
  diagramNodes: ConceptNode[];
  pythonLabs: PythonLabExercise[];
  quiz: QuizQuestion[];
}

export interface SgvSolutionItem {
  activityTitle: string;
  prompt: string;
  detailedSolution: string;
  gradingTip: string;
}

export interface TimeAllocationSlot {
  phase: string;
  minutes: number;
  teacherAction: string;
  studentAction: string;
}

export interface PedagogicalNote {
  topic: string;
  commonMistake: string;
  teacherGuidance: string;
}

export interface RubricCriterion {
  criterion: string;
  weightPercent: number;
  excellent: string;
  good: string;
  pass: string;
  needsWork: string;
}

export interface TeacherModuleData {
  sgvSolutions: SgvSolutionItem[];
  timeAllocation: TimeAllocationSlot[];
  pedagogicalNotes: PedagogicalNote[];
  rubric: RubricCriterion[];
}

export interface GeneratedLessonBundle {
  id: string;
  createdAt: string;
  sourceTitle: string;
  sourceType: 'sample' | 'pdf' | 'docx' | 'image' | 'link' | 'text';
  lessonPlan: LessonPlan5512;
  student: StudentModuleData;
  teacher: TeacherModuleData;
}
