import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { LessonPlan5512, StudentModuleData } from '../types/lesson';
import { ExplainerPlayer } from './ExplainerPlayer';
import { LessonKnowledgeBoard } from './LessonKnowledgeBoard';
import { QuickStudyDeck } from './QuickStudyDeck';
import { QuizPanel } from './QuizPanel';

interface StudentViewProps {
  lessonPlan: LessonPlan5512;
  student: StudentModuleData;
}

export const StudentView: React.FC<StudentViewProps> = ({ lessonPlan, student }) => {
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  return (
    <div className="space-y-8">
      {/* Student Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="h-1 bg-emerald-600" aria-hidden="true" />
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700">
              <span>Phân hệ Học sinh</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium">{lessonPlan.monHoc} {lessonPlan.lop}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium">{lessonPlan.boSach}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              {lessonPlan.tenBaiHoc}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{student.summary}</p>
          </div>

          <div className="lg:col-span-5 relative min-h-[180px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            {student.bannerImageUrl && !bannerImgFailed ? (
              <img
                src={student.bannerImageUrl}
                alt={`Minh họa bài học ${lessonPlan.tenBaiHoc}`}
                referrerPolicy="no-referrer"
                onError={() => setBannerImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-emerald-50 via-teal-50 to-sky-50 text-emerald-950">
                <BookOpen className="w-9 h-9 text-emerald-600 mb-2" />
                <p className="text-sm font-bold">{lessonPlan.tenBaiHoc}</p>
                <p className="text-xs text-emerald-800/80 mt-1">
                  Video minh họa · Kiến thức trọng tâm · Thẻ ghi nhớ · Trắc nghiệm
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <ExplainerPlayer
        scenes={student.videoScenes}
        lessonTitle={lessonPlan.tenBaiHoc}
        subject={lessonPlan.monHoc}
      />

      <LessonKnowledgeBoard
        title={student.diagramTitle}
        subtitle={student.diagramSubtitle}
        nodes={student.diagramNodes}
      />

      <QuickStudyDeck
        lessonPlan={lessonPlan}
        student={student}
      />

      <QuizPanel questions={student.quiz} />
    </div>
  );
};
