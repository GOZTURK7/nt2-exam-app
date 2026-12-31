import { Suspense, lazy, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, CheckCircle2, Info, Smartphone, AlertCircle } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useContentStore } from '../../store/useContentStore';
import { getAccessCode, setAccessCode } from '../../services/evalService';
import { RUBRIC_VERSION } from '../../../api/_lib/rubricVersion';
import { PASS_TOTAL } from '../study/SetEvalCard';
import ExamSetupCard from '../dashboard/ExamSetupCard';
import AccessCodeField from '../study/AccessCodeField';
import TopicFrequency from './TopicFrequency';
import { SKILLS } from '../../lib/skills';
import { isAdminState, useEvalAccess } from '../../hooks/useEvalAccess';
import type { Level } from '../../types';

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

// Admin tools load only for admins, so the test set stays out of everyone else's download.
const EvalTestPanel = lazy(() => import('./EvalTestPanel'));
const SchrijfEvalTestPanel = lazy(() => import('./SchrijfEvalTestPanel'));

/** The "More" tab: settings, exam dates, the evaluation access code, and how scores and data work. */
export default function MoreScreen() {
  const { i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';

  const currentLevel    = useProgressStore((s) => s.currentLevel);
  const setLevel        = useProgressStore((s) => s.setLevel);
  const getExamSchedule = useProgressStore((s) => s.getExamSchedule);
  const getDays         = useContentStore((s) => s.getDays);
  const isDark          = useThemeStore((s) => s.isDark);
  const toggleTheme     = useThemeStore((s) => s.toggle);

  const [code, setCode] = useState(getAccessCode);
  const [changing, setChanging] = useState(false);
  const hasCode = code !== '';
  const access = useEvalAccess(code);

  // Exam dates only for skills that have a program
  const withProgram = SKILLS.filter((sk) => getDays(currentLevel, sk, getExamSchedule(sk) ?? undefined).length > 0);

  return (
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-5">
      <h2 className="text-2xl font-bold text-cyber-text px-1">{tr ? 'Diğer' : 'More'}</h2>

      {/* ── Settings ── */}
      <Section title={tr ? 'Ayarlar' : 'Settings'}>
        <ul className={`${CARD} divide-y divide-cyber-border/70`}>
          <SettingRow label={tr ? 'Dil' : 'Language'}>
            <Segmented
              value={lang}
              options={[{ v: 'tr', label: 'Türkçe' }, { v: 'en', label: 'English' }]}
              onChange={(v) => i18n.changeLanguage(v)}
            />
          </SettingRow>
          <SettingRow label={tr ? 'Görünüm' : 'Appearance'}>
            <Segmented
              value={isDark ? 'dark' : 'light'}
              options={[{ v: 'light', label: tr ? 'Açık' : 'Light' }, { v: 'dark', label: tr ? 'Koyu' : 'Dark' }]}
              onChange={(v) => { if ((v === 'dark') !== isDark) toggleTheme(); }}
            />
          </SettingRow>
          <SettingRow label={tr ? 'Seviye' : 'Level'}>
            <Segmented
              value={currentLevel}
              options={[{ v: 'B1', label: 'B1' }, { v: 'B2', label: 'B2' }]}
              onChange={(v) => setLevel(v as Level)}
            />
          </SettingRow>
        </ul>
      </Section>

      {/* ── Exam dates ── */}
      {withProgram.length > 0 && (
        <Section
          title={tr ? 'Sınav tarihi' : 'Exam date'}
          note={tr ? 'Dersler sınav gününe kadar günlere dağıtılır.' : 'The lessons are spread over the days up to the exam.'}
        >
          <div className="flex flex-col">
            {withProgram.map((sk) => <ExamSetupCard key={sk} skill={sk} />)}
          </div>
        </Section>
      )}

      {/* ── Evaluation access code ── */}
      <Section
        title={tr ? 'Değerlendirme' : 'Evaluation'}
        note={tr
          ? 'Konuşma kayıtlarını yapay zekâyla puanlamak için erişim kodu gerekir. Kodun yoksa simülasyonu ve kayıtları yine kullanabilirsin.'
          : 'Scoring your speaking recordings with AI needs an access code. Without one you can still use the simulation and your recordings.'}
      >
        <div className={`${CARD} px-4 py-3.5 flex flex-col gap-3`}>
          <div className="flex items-center gap-2.5">
            {!hasCode
              ? <KeyRound size={17} className="text-cyber-muted shrink-0" />
              : access.status === 'bad'
                ? <AlertCircle size={17} className="text-cyber-warn shrink-0" />
                : <CheckCircle2 size={17} className="text-cyber-green shrink-0" />}
            <span className="flex-1 text-sm text-cyber-text">
              {!hasCode
                ? (tr ? 'Erişim kodu yok' : 'No access code')
                : access.status === 'bad'
                  ? (tr ? 'Bu cihazdaki kod geçersiz' : 'The code on this device is not valid')
                  : (tr ? 'Erişim kodu bu cihazda kayıtlı' : 'Access code saved on this device')}
              {isAdminState(access) && (
                <span className="block text-[11px] font-semibold text-cyber-purple">{tr ? 'Yönetici' : 'Admin'}</span>
              )}
            </span>
            {hasCode && !changing && (
              <button onClick={() => setChanging(true)} className="text-xs font-semibold text-cyber-blue">
                {tr ? 'Değiştir' : 'Change'}
              </button>
            )}
          </div>
          {(!hasCode || changing) && (
            <AccessCodeField lang={lang} onSaved={() => { setCode(getAccessCode()); setChanging(false); }} />
          )}
          {hasCode && changing && (
            <button
              onClick={() => { setAccessCode(''); setCode(''); setChanging(false); }}
              className="self-start text-xs text-cyber-warn"
            >
              {tr ? 'Kodu bu cihazdan sil' : 'Remove the code from this device'}
            </button>
          )}
        </div>
      </Section>

      {/* ── Admin (only for codes in EVAL_PREMIUM_HOLDERS; the server checks every call too) ── */}
      {isAdminState(access) && (
        <Section
          title={tr ? 'Yönetici' : 'Admin'}
          note={tr ? 'Yalnızca yönetici kodunda görünür.' : 'Shown only for an admin code.'}
        >
          <Suspense fallback={<p className="text-xs text-cyber-muted px-1">…</p>}>
            <div className="flex flex-col gap-3">
              <EvalTestPanel lang={lang} />
              <SchrijfEvalTestPanel lang={lang} />
              <p className="text-xs text-cyber-muted leading-relaxed px-1">
                {tr
                  ? 'Yazma sınavını yazmadan denemek için: Sınavlar → Yazma → Proefexamen 1 → "Sınava başla"nın altındaki "Hazır cevaplarla dene" kartı.'
                  : 'To try the writing exam without typing: Exams → Writing → Proefexamen 1 → the "Try with ready-made answers" card below "Start the exam".'}
              </p>
            </div>
          </Suspense>
        </Section>
      )}

      {/* ── Exam topics (moved here from Study, 2026-12-22) ── */}
      <Section
        title={tr ? 'Sınav konuları' : 'Exam topics'}
        note={tr
          ? 'Tahmin: 2021–2023 açık sınavlarına ve CvTE konu tanımlarına dayanır. Resmî sıklık verisi yayımlanmıyor.'
          : 'An estimate, based on the 2021–2023 public exams and CvTE topic descriptions. No official frequency figures are published.'}
      >
        <TopicFrequency lang={lang} />
      </Section>

      {/* ── How scores work ── */}
      <Section title={tr ? 'Puan nasıl hesaplanıyor?' : 'How is the score calculated?'}>
        <div className={`${CARD} px-4 py-3.5 flex flex-col gap-2.5 text-sm text-cyber-text leading-relaxed`}>
          <InfoLine>
            {tr
              ? 'Kayıt önce yazıya dökülür ve telaffuzu ölçülür (Azure). Sonra yapay zekâ (Claude) cevabı, CvTE\'nin 2023–2025 değerlendirme modellerinden çıkardığımız ortak ölçütlerle puanlar.'
              : 'Each recording is transcribed and its pronunciation measured (Azure). Then AI (Claude) scores the answer with the common criteria we drew from CvTE\'s 2023–2025 assessment models.'}
          </InfoLine>
          <InfoLine>
            {tr
              ? `Bir sette en çok 132 puan var. Toplam, gerçek sınavdaki gibi yetkinlik puanına çevrilir: 500 = B2 sınırı (${PASS_TOTAL}/132 puan). Değerlendirilmemiş görev, sınavdaki gibi 0 puan sayılır.`
              : `A set has at most 132 points. The total is converted to a skill score as in the real exam: 500 = the B2 line (${PASS_TOTAL}/132 points). A task without a score counts as 0, as in the exam.`}
          </InfoLine>
          <InfoLine>
            {tr
              ? 'Bu puan bir tahmindir, resmî puan değildir.'
              : 'This score is an estimate, not an official score.'}
          </InfoLine>
        </div>
      </Section>

      {/* ── Data ── */}
      <Section title={tr ? 'Verilerin' : 'Your data'}>
        <div className={`${CARD} px-4 py-3.5 flex flex-col gap-2.5 text-sm text-cyber-text leading-relaxed`}>
          <InfoLine>
            {tr
              ? 'Kayıtların, yazıya dökmeler ve sonuçlar yalnızca bu cihazda, bu tarayıcıda saklanır. Başka bir cihazda ya da başka bir adreste görünmez.'
              : 'Your recordings, transcripts and results are kept only on this device, in this browser. They do not show on another device or address.'}
          </InfoLine>
          <div className="flex gap-2.5">
            <Smartphone size={15} className="text-cyber-muted shrink-0 mt-0.5" />
            <p>
              {tr
                ? 'iPhone\'da Safari, siteye 7 gün girilmezse bu verileri silebilir. Uygulamayı ana ekrana eklersen (Paylaş → Ana Ekrana Ekle) silinmez.'
                : 'On iPhone, Safari may delete this data if the site is not opened for 7 days. Add the app to your Home Screen (Share → Add to Home Screen) to keep it.'}
            </p>
          </div>
        </div>
      </Section>

      <p className="text-[11px] text-cyber-muted text-center tabular-nums">
        NT2 Prep · {tr ? 'değerlendirme talimatı' : 'scoring instructions'} {RUBRIC_VERSION}
      </p>
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-bold text-cyber-text px-1">{title}</h3>
      {note && <p className="text-xs text-cyber-muted px-1 -mt-1 leading-relaxed">{note}</p>}
      {children}
    </section>
  );
}

function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <span className="text-sm text-cyber-text">{label}</span>
      {children}
    </li>
  );
}

function Segmented({ value, options, onChange }: {
  value: string; options: { v: string; label: string }[]; onChange: (v: string) => void;
}) {
  return (
    <div className="flex p-0.5 rounded-xl bg-cyber-dark border border-cyber-border/70" role="radiogroup">
      {options.map((o) => {
        const on = o.v === value;
        return (
          <button
            key={o.v}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.v)}
            className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors ${
              on ? 'bg-cyber-card text-cyber-text shadow-card' : 'text-cyber-muted hover:text-cyber-text'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function InfoLine({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2.5">
      <Info size={15} className="text-cyber-muted shrink-0 mt-0.5" />
      <p>{children}</p>
    </div>
  );
}
