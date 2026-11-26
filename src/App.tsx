import { useEffect, type ReactNode } from "react";
import { Layout } from "./components/Layout";
import { useRoute } from "./lib/router";
import { findTask } from "./domain/plan";
import { LESSONS } from "./domain/lessons";
import { TodayPage } from "./features/today/TodayPage";
import { RoadmapPage } from "./features/roadmap/RoadmapPage";
import { VocabPage } from "./features/vocab/VocabPage";
import { WritingPage } from "./features/writing/WritingPage";
import { SpeakingPage } from "./features/speaking/SpeakingPage";
import { ProgressPage } from "./features/progress/ProgressPage";
import { LibraryPage } from "./features/library/LibraryPage";
import { SettingsPage } from "./features/settings/SettingsPage";
import { LessonStudy } from "./features/study/LessonStudy";
import { GenericStudy } from "./features/study/GenericStudy";

/** Mở một nhiệm vụ: chuyển tới đúng nơi làm việc đó */
function TaskRoute({ id }: { id: string }) {
  const t = findTask(id);
  if (!t) return <TodayPage />;
  if (t.k === "V") return <VocabPage key={id} task={t} />;
  if (t.k === "W") return <WritingPage key={id} lessonId={t.lesson} task={t} />;
  if (t.k === "S" && t.lesson) return <SpeakingPage key={id} lessonId={t.lesson} task={t} />;
  if (t.lesson) return <LessonStudy key={id} lessonId={t.lesson} task={t} />;
  return <GenericStudy key={id} task={t} />;
}

export function App() {
  const { path, page, param } = useRoute();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [path]);
  let view: ReactNode;
  switch (page) {
    case "task": view = param ? <TaskRoute id={param} /> : <TodayPage />; break;
    case "lesson": view = param && LESSONS[param] ? <LessonStudy key={param} lessonId={param} /> : <RoadmapPage />; break;
    case "roadmap": view = <RoadmapPage />; break;
    case "vocab": view = <VocabPage key={path} />; break;
    case "writing": view = <WritingPage key={path} lessonId={param && LESSONS[param] ? param : undefined} />; break;
    case "speaking": view = <SpeakingPage key={path} lessonId={param && LESSONS[param] ? param : undefined} />; break;
    case "progress": view = <ProgressPage />; break;
    case "library": view = <LibraryPage />; break;
    case "settings": view = <SettingsPage />; break;
    default: view = <TodayPage param={page === "today" ? param : undefined} />;
  }
  return <Layout>{view}</Layout>;
}
