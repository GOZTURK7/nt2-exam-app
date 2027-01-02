import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProgramDay, SchrijfTaskType, SimDeel, Skill } from './types';
import AppBar from './components/layout/AppBar';
import BottomNav from './components/layout/BottomNav';
import type { MainTab } from './components/layout/BottomNav';
import HomeScreen from './components/home/HomeScreen';
import Dashboard from './components/dashboard/Dashboard';
import AllDaysScreen from './components/dashboard/AllDaysScreen';
import MoreScreen from './components/more/MoreScreen';
import StudyScreen from './components/study/StudyScreen';
import ReviewSession from './components/study/ReviewSession';
import VocabDictionary from './components/study/VocabDictionary';
import ExamSimulation from './components/study/ExamSimulation';
import SchrijvenExams from './components/schrijven/SchrijvenExams';
import SchrijfPractice from './components/schrijven/SchrijfPractice';
import LezenExams from './components/lezen/LezenExams';
import ExamSkillSwitch from './components/ui/ExamSkillSwitch';
import ScreenHeader from './components/ui/ScreenHeader';
import { useBackLayers } from './hooks/useBackLayers';
import { useThemeStore } from './store/useThemeStore';

export default function App() {
  const { i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';

  const [activeTab,   setActiveTab]   = useState<MainTab>('home');
  const [activeSkill, setActiveSkill] = useState<Skill>('spreken');
  const [selectedDay, setSelectedDay] = useState<ProgramDay | null>(null);
  // Study → "Bütün günler ve plan": the day list and the study plan (a day opens over it)
  const [allDaysOpen, setAllDaysOpen] = useState(false);
  const [reviewOpen,  setReviewOpen]  = useState(false);
  const [dictOpen,    setDictOpen]    = useState(false);
  // Practice per Deel (0d), opened from Study; shown over the tabs like the review
  const [practiceDeel, setPracticeDeel] = useState<SimDeel | null>(null);
  // Writing task practice (one task type), opened from Study like the practice per Deel
  const [practiceType, setPracticeType] = useState<SchrijfTaskType | null>(null);
  // True while an exam set is open in the Exams tab: the tab bar is hidden, as in an overlay.
  const [inExam,      setInExam]      = useState(false);
  // Exams tab: which skill's exams are listed (Speaking, Writing or Reading).
  const [examSkill,   setExamSkill]   = useState<Skill>('spreken');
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

  const isOverlay = !!selectedDay || allDaysOpen || reviewOpen || dictOpen || !!practiceDeel || !!practiceType;
  // Screens over the tabs have their own sticky header with a back button: no app bar, no tab bar.
  const showChrome = !isOverlay && !inExam;

  // The phone's back gesture closes the top screen (useBackLayers). The order of closeTop is
  // the order in which the screens are drawn below. An open exam set closes itself
  // (ExamSimulation handles the back gesture), so it has nothing to do here.
  const depth = [selectedDay, allDaysOpen, reviewOpen, dictOpen, practiceDeel, practiceType, inExam].filter(Boolean).length;
  useBackLayers(depth, () => {
    if (selectedDay) setSelectedDay(null);
    else if (allDaysOpen) setAllDaysOpen(false);
    else if (reviewOpen) setReviewOpen(false);
    else if (dictOpen) setDictOpen(false);
    else if (practiceDeel) setPracticeDeel(null);
    else if (practiceType) setPracticeType(null);
  });

  const open = (fn: () => void) => { fn(); window.scrollTo(0, 0); };

  const openDay = (day: ProgramDay) => open(() => setSelectedDay(day));
  const handleDaySelect = (day: ProgramDay, skill: Skill) => {
    setActiveSkill(skill);
    openDay(day);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      {showChrome && <AppBar />}
      {/* overflow-x-clip, not -auto: a scroll container would stop the sticky screen headers */}
      <main className={`flex-1 overflow-x-clip ${selectedDay ? '' : 'pb-20'}`}>
        {selectedDay ? (
          <StudyScreen
            day={selectedDay}
            skill={activeSkill}
            onBack={() => setSelectedDay(null)}
          />
        ) : allDaysOpen ? (
          <AllDaysScreen
            activeSkill={activeSkill}
            onSkillChange={setActiveSkill}
            onDaySelect={openDay}
            onGoToSettings={() => { setAllDaysOpen(false); goTo('more'); }}
            onBack={() => setAllDaysOpen(false)}
          />
        ) : reviewOpen ? (
          <ReviewSession onClose={() => setReviewOpen(false)} />
        ) : dictOpen ? (
          <div>
            <ScreenHeader onBack={() => setDictOpen(false)}>
              <h2 className="text-base font-bold text-cyber-text">{lang === 'tr' ? 'Sözlük' : 'Dictionary'}</h2>
            </ScreenHeader>
            <VocabDictionary />
          </div>
        ) : practiceDeel ? (
          <ExamSimulation
            practice={practiceDeel}
            onClose={() => { setPracticeDeel(null); window.scrollTo(0, 0); }}
          />
        ) : practiceType ? (
          <SchrijfPractice
            type={practiceType}
            lang={lang}
            onClose={() => { setPracticeType(null); window.scrollTo(0, 0); }}
          />
        ) : activeTab === 'home' ? (
          <HomeScreen
            lang={lang}
            onReviewOpen={() => open(() => setReviewOpen(true))}
            onDaySelect={handleDaySelect}
            onGoToExams={(skill = 'spreken') => { setExamSkill(skill); goTo('exams'); }}
            onGoToStudy={(skill) => { setActiveSkill(skill); goTo('study'); }}
            onGoToSettings={() => goTo('more')}
          />
        ) : activeTab === 'study' ? (
          <Dashboard
            activeSkill={activeSkill}
            onSkillChange={setActiveSkill}
            onDaySelect={openDay}
            onAllDaysOpen={() => open(() => setAllDaysOpen(true))}
            onReviewOpen={() => open(() => setReviewOpen(true))}
            onDictionaryOpen={() => open(() => setDictOpen(true))}
            onPracticeOpen={(deel) => open(() => setPracticeDeel(deel))}
            onWritingPracticeOpen={(type) => open(() => setPracticeType(type))}
          />
        ) : activeTab === 'exams' ? (
          examSkill === 'lezen' ? (
            <LezenExams
              lang={lang}
              switcher={<ExamSkillSwitch value={examSkill} onChange={setExamSkill} lang={lang} />}
              onImmersiveChange={onImmersiveChange}
            />
          ) : examSkill === 'schrijven' ? (
            <SchrijvenExams
              lang={lang}
              switcher={<ExamSkillSwitch value={examSkill} onChange={setExamSkill} lang={lang} />}
              onImmersiveChange={onImmersiveChange}
            />
          ) : (
            <ExamSimulation
              embedded
              switcher={<ExamSkillSwitch value={examSkill} onChange={setExamSkill} lang={lang} />}
              onClose={() => { setInExam(false); goTo('home'); }}
              onImmersiveChange={onImmersiveChange}
            />
          )
        ) : (
          <MoreScreen />
        )}
      </main>
      {showChrome && (
        <BottomNav activeTab={activeTab} onTabChange={goTo} lang={lang} />
      )}
    </div>
  );
}
