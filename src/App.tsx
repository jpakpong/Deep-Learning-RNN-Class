import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChapterSidebar } from './components/ChapterSidebar';
import { DashboardView } from './components/DashboardView';
import { PrintDeck } from './components/PrintDeck';
import { SlideOverviewModal } from './components/SlideOverviewModal';
import { SlideViewer } from './components/SlideViewer';
import { SLIDES, getSlideById } from './data/curriculum';
import { CourseProgress, SlideAspectRatio } from './types/curriculum';
import { loadProgress, resetProgressStorage, saveProgress } from './utils/storage';

type AppView = 'dashboard' | 'slide';

export default function App() {
  const [progress, setProgress] = useState<CourseProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<SlideAspectRatio>('16:9');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const sidebarBeforeFsRef = useRef<boolean>(true);
  const isSidebarOpenRef = useRef<boolean>(isSidebarOpen);
  isSidebarOpenRef.current = isSidebarOpen;

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const applyFullscreenUi = useCallback((entering: boolean) => {
    setIsFullscreen(entering);
    if (entering) {
      sidebarBeforeFsRef.current = isSidebarOpenRef.current;
      setIsSidebarOpen(false);
    } else {
      setIsSidebarOpen(sidebarBeforeFsRef.current);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      applyFullscreenUi(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [applyFullscreenUi]);

  const currentSlide = getSlideById(progress.currentPageId);

  const goToPage = useCallback((pageId: number) => {
    const bounded = Math.max(1, Math.min(SLIDES.length, pageId));
    setProgress((prev) => ({
      ...prev,
      currentPageId: bounded,
    }));
    setView('slide');
    window.scrollTo({ top: 0, left: 0 });
  }, []);

  const selectQuiz = useCallback((pageId: number, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      quizResults: {
        ...prev.quizResults,
        [pageId]: optionIndex,
      },
    }));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      try {
        if (!document.fullscreenElement && rootRef.current?.requestFullscreen) {
          await rootRef.current.requestFullscreen();
          return;
        }
      } catch {
        // Fallback to in-viewport fullscreen presentation mode inside sandboxed iframes
      }
      applyFullscreenUi(true);
    } else {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          return;
        }
      } catch {
        // Fallback cleanup below
      }
      applyFullscreenUi(false);
    }
  }, [isFullscreen, applyFullscreenUi]);

  const handleResetProgress = useCallback(() => {
    setProgress(resetProgressStorage());
  }, []);

  const goToDashboard = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore if not permitted
      }
    }
    if (isFullscreen) {
      applyFullscreenUi(false);
    }
    setView('dashboard');
  }, [isFullscreen, applyFullscreenUi]);

  const handleExportPdf = useCallback(() => {
    setIsExportingPdf(true);
  }, []);

  useEffect(() => {
    if (!isExportingPdf) return;

    const cleanup = () => {
      setIsExportingPdf(false);
    };

    window.addEventListener('afterprint', cleanup);
    const timerId = window.setTimeout(() => {
      window.requestAnimationFrame(() => {
        try {
          window.print();
        } finally {
          // Browsers that block or defer afterprint clean up via afterprint or fallback timer
        }
      });
    }, 650);
    const fallbackId = window.setTimeout(cleanup, 60000);

    return () => {
      window.removeEventListener('afterprint', cleanup);
      window.clearTimeout(timerId);
      window.clearTimeout(fallbackId);
    };
  }, [isExportingPdf]);

  // Keyboard navigation when viewing slides
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (view === 'slide' && !isOverviewOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (currentSlide.id < SLIDES.length) goToPage(currentSlide.id + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (currentSlide.id > 1) goToPage(currentSlide.id - 1);
        } else if (e.key === 'o' || e.key === 'O') {
          e.preventDefault();
          setIsOverviewOpen(true);
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          toggleFullscreen();
        }
      }
      if (e.key === 'Escape') {
        setIsOverviewOpen(false);
        if (isFullscreen && !document.fullscreenElement) {
          applyFullscreenUi(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    view,
    isOverviewOpen,
    isFullscreen,
    currentSlide.id,
    goToPage,
    toggleFullscreen,
    applyFullscreenUi,
  ]);

  return (
    <>
      <div
        ref={rootRef}
        data-interactive-root="true"
        className={`flex flex-col bg-slate-50 text-slate-900 print:hidden ${
          isFullscreen
            ? 'fixed inset-0 z-50 h-screen w-screen overflow-hidden'
            : 'min-h-screen min-[480px]:h-screen min-[480px]:w-screen min-[480px]:overflow-hidden'
        }`}
      >
        {/* Main Content */}
        {view === 'dashboard' ? (
          <main className="flex flex-1 min-h-0 flex-col overflow-hidden">
            <DashboardView
              progress={progress}
              isExportingPdf={isExportingPdf}
              onStartOrContinue={goToPage}
              onResetProgress={handleResetProgress}
              onExportPdf={handleExportPdf}
            />
          </main>
        ) : (
          <main className="flex flex-1 min-h-0 overflow-hidden">
            <ChapterSidebar
              isOpen={isSidebarOpen}
              currentPageId={currentSlide.id}
              completedIds={progress.completedIds}
              bookmarkedIds={progress.bookmarkedIds}
              onSelectPage={goToPage}
              onCloseMobile={() => {
                if (window.innerWidth < 1024) setIsSidebarOpen(false);
              }}
            />

            <SlideViewer
              slide={currentSlide}
              totalSlides={SLIDES.length}
              isSidebarOpen={isSidebarOpen}
              quizSelection={progress.quizResults[currentSlide.id]}
              aspectRatio={aspectRatio}
              isFullscreen={isFullscreen}
              onToggleSidebar={() => setIsSidebarOpen((o) => !o)}
              onPrev={() => {
                if (currentSlide.id > 1) goToPage(currentSlide.id - 1);
              }}
              onNext={() => {
                if (currentSlide.id < SLIDES.length) goToPage(currentSlide.id + 1);
              }}
              onSelectQuiz={selectQuiz}
              onChangeAspectRatio={setAspectRatio}
              onToggleFullscreen={toggleFullscreen}
              onGoToDashboard={goToDashboard}
            />
          </main>
        )}

        {/* Modals */}
        <SlideOverviewModal
          isOpen={isOverviewOpen}
          currentPageId={currentSlide.id}
          completedIds={progress.completedIds}
          bookmarkedIds={progress.bookmarkedIds}
          onSelectPage={goToPage}
          onClose={() => setIsOverviewOpen(false)}
        />
      </div>

      {isExportingPdf && (
        <PrintDeck slides={SLIDES} quizResults={progress.quizResults} />
      )}
    </>
  );
}
