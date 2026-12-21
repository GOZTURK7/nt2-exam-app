import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import type { ProgramDay, SimDeel, Skill } from './types';
import AppBar from './components/layout/AppBar';
import BottomNav from './components/layout/BottomNav';
import type { MainTab } from './components/layout/BottomNav';
import HomeScreen from './components/home/HomeScreen';
import Dashboard from './components/dashboard/Dashboard';
import MoreScreen from './components/more/MoreScreen';
import StudyScreen from './components/study/StudyScreen';
import ReviewSession from './components/study/ReviewSession';
import VocabDictionary from './components/study/VocabDictionary';
import ExamSimulation from './components/study/ExamSimulation';
import { useThemeStore } from './store/useThemeStore';

export default function App() {
  const { i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';

  const [activeTab,   setActiveTab]   = useState<MainTab>('home');
  const [activeSkill, setActiveSkill] = useState<Skill>('spreken');
  const [selectedDay, setSelectedDay] = useState<ProgramDay | null>(null);
  const [reviewOpen,  setReviewOpen]  = useState(false);
  const [dictOpen,    setDictOpen]    = useState(false);
  // Practice per Deel (0d), opened from Study; shown over the tabs like the review
  const [practiceDeel, setPracticeDeel] = useState<SimDeel | null>(null);
  // True while an exam set is open in the Exams tab: the tab bar is hidden, as in an overlay.
  const [inExam,      setInExam]      = useState(false);
  const isDark = useThemeStore((s) => s.isDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0e1a2e' : '#f5f7fb');
    }
  }, [isDark]);

  const goTo = (tab: MainTab) => {
    setActiveTab(tab);
    window.scrollTo(0, 0);
  };
  const onImmersiveChange = useCallback((v: boolean) => setInExam(v), []);

  const isOverlay = !!selectedDay || reviewOpen || dictOpen || !!practiceDeel;

  const handleDaySelect = (day: ProgramDay, skill: Skill) => {
    setActiveSkill(skill);
    setSelectedDay(day);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <AppBar />
      <main className="flex-1 overflow-y-auto pb-20">
        {selectedDay ? (
          <StudyScreen
            day={selectedDay}
            skill={activeSkill}
            onBack={() => setSelectedDay(null)}
          />
        ) : reviewOpen ? (
          <ReviewSession onClose={() => setReviewOpen(false)} />
        ) : dictOpen ? (
          <div className="max-w-lg mx-auto">
            <div className="flex items-center gap-3 px-4 pt-5 pb-2">
              <button
                onClick={() => setDictOpen(false)}
                aria-label={lang === 'tr' ? 'Geri' : 'Back'}
                className="p-1.5 rounded-xl border border-cyber-border text-cyber-muted hover:text-cyber-text"
              >
                <ArrowLeft size={16} />
              </button>
              <h2 className="text-lg font-bold text-cyber-text">{lang === 'tr' ? 'Sözlük' : 'Dictionary'}</h2>
            </div>
            <VocabDictionary />
          </div>
        ) : practiceDeel ? (
          <ExamSimulation
            practice={practiceDeel}
            onClose={() => { setPracticeDeel(null); window.scrollTo(0, 0); }}
          />
        ) : activeTab === 'home' ? (
          <HomeScreen
            lang={lang}
            onReviewOpen={() => setReviewOpen(true)}
            onDaySelect={handleDaySelect}
            onGoToExams={() => goTo('exams')}
            onGoToStudy={(skill) => { setActiveSkill(skill); goTo('study'); }}
            onGoToSettings={() => goTo('more')}
          />
        ) : activeTab === 'study' ? (
          <Dashboard
            activeSkill={activeSkill}
            onSkillChange={setActiveSkill}
            onDaySelect={setSelectedDay}
            onReviewOpen={() => setReviewOpen(true)}
            onDictionaryOpen={() => setDictOpen(true)}
            onGoToSettings={() => goTo('more')}
            onPracticeOpen={(deel) => { setPracticeDeel(deel); window.scrollTo(0, 0); }}
          />
        ) : activeTab === 'exams' ? (
          <ExamSimulation
            embedded
            onClose={() => { setInExam(false); goTo('home'); }}
            onImmersiveChange={onImmersiveChange}
          />
        ) : (
          <MoreScreen />
        )}
      </main>
      {!isOverlay && !inExam && (
        <BottomNav activeTab={activeTab} onTabChange={goTo} lang={lang} />
      )}
    </div>
  );
}
