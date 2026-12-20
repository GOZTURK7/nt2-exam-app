import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { setAccessCode } from '../../services/evalService';

// The evaluation access code: masked, so it does not show up on screenshots. Kept on the device.

export default function AccessCodeField({ lang, onSaved }: { lang: 'tr' | 'en'; onSaved: () => void }) {
  const [value, setValue] = useState('');
  const save = () => {
    if (!value.trim()) return;
    setAccessCode(value);
    setValue('');
    onSaved();
  };
  return (
    <div className="flex gap-2">
      <input
        type="password"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
        placeholder={lang === 'tr' ? 'Erişim kodu' : 'Access code'}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="flex-1 min-w-0 bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 font-mono text-xs text-cyber-text placeholder:text-cyber-muted/60"
      />
      <button
        onClick={save}
        disabled={!value.trim()}
        className="flex items-center gap-1.5 px-3 rounded-lg border border-cyber-blue text-cyber-blue font-mono text-[10px] font-bold uppercase tracking-wider disabled:opacity-40"
      >
        <KeyRound size={12} />
        {lang === 'tr' ? 'Kaydet' : 'Save'}
      </button>
    </div>
  );
}
