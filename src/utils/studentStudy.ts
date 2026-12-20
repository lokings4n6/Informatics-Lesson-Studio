import { LessonPlan5512, StudentModuleData } from '../types/lesson';
import { cleanStudentText, isCodeLikeSnippet } from './videoVisuals';

export interface StudyFlashcard {
  id: string;
  category: string;
  frontQuestion: string;
  backAnswer: string;
  example?: string;
}

/**
 * Cleans an example/note string for student display, hiding raw code blocks
 * unless the text reads naturally as a real-world example or summary.
 */
export function cleanStudentExampleNote(raw?: string): string {
  if (!raw) return '';
  const cleaned = cleanStudentText(raw).trim();
  if (!cleaned || isCodeLikeSnippet(cleaned)) return '';
  return cleaned;
}

/**
 * Derives interactive 2-sided study flashcards directly from the lesson's
 * core concepts, video scenes, and applied prompts — strictly focused on the
 * teacher's uploaded content and free of raw code jargon.
 */
export function buildFlashcardsFromLesson(
  lessonPlan: LessonPlan5512,
  student: StudentModuleData
): StudyFlashcard[] {
  const cards: StudyFlashcard[] = [];
  const seen = new Set<string>();

  const pushCard = (card: StudyFlashcard) => {
    const key = card.frontQuestion.toLowerCase().trim();
    if (!key || !card.backAnswer.trim() || seen.has(key)) return;
    seen.add(key);
    cards.push(card);
  };

  // 1. Cards from core concept nodes
  (student.diagramNodes || []).forEach((node, idx) => {
    const label = cleanStudentText(node.label).replace(/^\d+\.\s*/, '').trim();
    const role = cleanStudentText(node.role).trim();
    const desc = cleanStudentText(node.description).trim();
    const note = cleanStudentExampleNote(node.exampleCode);
    if (!label || !desc) return;

    pushCard({
      id: `fc-node-${node.id || idx}`,
      category: role || 'Kiến thức cốt lõi',
      frontQuestion: `${label}: Nội dung chính là gì?`,
      backAnswer: desc,
      example: note || undefined,
    });
  });

  // 2. Cards from lesson video scenes (focus on visual takeaways)
  (student.videoScenes || []).forEach((scene, idx) => {
    const headline = cleanStudentText(scene.visualHeadline || scene.title).trim();
    const bullets = (scene.visualPoints || [])
      .map((p) => cleanStudentText(p).trim())
      .filter((p) => p && !isCodeLikeSnippet(p));
    const note = cleanStudentExampleNote(scene.codeSnippet);
    if (!headline || bullets.length === 0) return;

    pushCard({
      id: `fc-scene-${scene.id || idx}`,
      category: `Trọng tâm phần ${idx + 1}`,
      frontQuestion: `Nhớ nhanh về: ${headline}`,
      backAnswer: bullets.map((b) => `• ${b}`).join('\n'),
      example: note || undefined,
    });
  });

  // 3. Fallback card from lesson objectives if generated content was sparse
  if (cards.length < 2) {
    (lessonPlan.mucTieu?.kienThuc || []).slice(0, 3).forEach((goal, idx) => {
      const cleanGoal = cleanStudentText(goal).trim();
      if (!cleanGoal) return;
      pushCard({
        id: `fc-goal-${idx}`,
        category: lessonPlan.monHoc || 'Mục tiêu bài học',
        frontQuestion: `Mục tiêu trọng tâm ${idx + 1} của bài "${lessonPlan.tenBaiHoc}" là gì?`,
        backAnswer: cleanGoal,
      });
    });
  }

  return cards.slice(0, 8);
}

/**
 * Splits a multi-line note string into concise scannable lines for cards.
 */
export function splitReadableLines(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^[•\-*+]\s*/, '').trim())
    .filter(Boolean);
}
