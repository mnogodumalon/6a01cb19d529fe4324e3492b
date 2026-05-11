import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { lookupKey, lookupKeys } from '@/lib/formatters';

// Empty PROXY_BASE → relative URLs (dashboard and form-proxy share the domain).
const PROXY_BASE = '';
const APP_ID = '6a01cb0c3fc09014265d6e83';
const SUBMIT_PATH = `/rest/apps/${APP_ID}/records`;
const ALTCHA_SCRIPT_SRC = 'https://cdn.jsdelivr.net/npm/altcha/dist/altcha.min.js';

async function submitPublicForm(fields: Record<string, unknown>, captchaToken: string) {
  const res = await fetch(`${PROXY_BASE}/api${SUBMIT_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Captcha-Token': captchaToken,
    },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Submission failed');
  }
  return res.json();
}


function cleanFields(fields: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (typeof value === 'object' && !Array.isArray(value) && 'key' in (value as any)) {
      cleaned[key] = (value as any).key;
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map(item =>
        typeof item === 'object' && item !== null && 'key' in item ? item.key : item
      );
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export default function PublicFormMinionRegistrierung() {
  const [fields, setFields] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const captchaRef = useRef<HTMLElement | null>(null);

  // Load the ALTCHA web component script once per page.
  useEffect(() => {
    if (document.querySelector(`script[src="${ALTCHA_SCRIPT_SRC}"]`)) return;
    const s = document.createElement('script');
    s.src = ALTCHA_SCRIPT_SRC;
    s.defer = true;
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    const qIdx = hash.indexOf('?');
    if (qIdx === -1) return;
    const params = new URLSearchParams(hash.slice(qIdx + 1));
    const prefill: Record<string, any> = {};
    params.forEach((value, key) => { prefill[key] = value; });
    if (Object.keys(prefill).length) setFields(prev => ({ ...prefill, ...prev }));
  }, []);

  function readCaptchaToken(): string | null {
    const el = captchaRef.current as any;
    if (!el) return null;
    return el.value || el.getAttribute('value') || null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = readCaptchaToken();
    if (!token) {
      setError('Bitte warte auf die Spam-Prüfung und versuche es erneut.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitPublicForm(cleanFields(fields), token);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Etwas ist schiefgelaufen. Bitte versuche es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold">Vielen Dank!</h2>
          <p className="text-muted-foreground">Deine Eingabe wurde erfolgreich übermittelt.</p>
          <Button variant="outline" className="mt-4" onClick={() => { setSubmitted(false); setFields({}); }}>
            Weitere Eingabe
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Minion Registrierung — Formular</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-card rounded-xl border border-border p-6 shadow-md">
          <div className="space-y-2">
            <Label htmlFor="vorname">Vorname</Label>
            <Input
              id="vorname"
              value={fields.vorname ?? ''}
              onChange={e => setFields(f => ({ ...f, vorname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nachname">Nachname</Label>
            <Input
              id="nachname"
              value={fields.nachname ?? ''}
              onChange={e => setFields(f => ({ ...f, nachname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-Mail-Adresse</Label>
            <Input
              id="email"
              type="email"
              value={fields.email ?? ''}
              onChange={e => setFields(f => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lieblingsminion">Lieblingsminion</Label>
            <Select
              value={lookupKey(fields.lieblingsminion) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, lieblingsminion: v === 'none' ? undefined : v as any }))}
            >
              <SelectTrigger id="lieblingsminion"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                <SelectItem value="kevin">Kevin</SelectItem>
                <SelectItem value="stuart">Stuart</SelectItem>
                <SelectItem value="bob">Bob</SelectItem>
                <SelectItem value="dave">Dave</SelectItem>
                <SelectItem value="jerry">Jerry</SelectItem>
                <SelectItem value="phil">Phil</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="minion_augen">Augenanzahl des Minions</Label>
            <Select
              value={lookupKey(fields.minion_augen) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, minion_augen: v === 'none' ? undefined : v as any }))}
            >
              <SelectTrigger id="minion_augen"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                <SelectItem value="ein_auge">Ein Auge (Einäugig)</SelectItem>
                <SelectItem value="zwei_augen">Zwei Augen (Zweiäugig)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="minion_eigenschaften">Eigenschaften des Minions</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="minion_eigenschaften_lustig"
                  checked={lookupKeys(fields.minion_eigenschaften).includes('lustig')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.minion_eigenschaften);
                      const next = checked ? [...current, 'lustig'] : current.filter(k => k !== 'lustig');
                      return { ...f, minion_eigenschaften: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="minion_eigenschaften_lustig" className="font-normal">Lustig</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="minion_eigenschaften_tollpatschig"
                  checked={lookupKeys(fields.minion_eigenschaften).includes('tollpatschig')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.minion_eigenschaften);
                      const next = checked ? [...current, 'tollpatschig'] : current.filter(k => k !== 'tollpatschig');
                      return { ...f, minion_eigenschaften: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="minion_eigenschaften_tollpatschig" className="font-normal">Tollpatschig</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="minion_eigenschaften_mutig"
                  checked={lookupKeys(fields.minion_eigenschaften).includes('mutig')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.minion_eigenschaften);
                      const next = checked ? [...current, 'mutig'] : current.filter(k => k !== 'mutig');
                      return { ...f, minion_eigenschaften: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="minion_eigenschaften_mutig" className="font-normal">Mutig</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="minion_eigenschaften_neugierig"
                  checked={lookupKeys(fields.minion_eigenschaften).includes('neugierig')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.minion_eigenschaften);
                      const next = checked ? [...current, 'neugierig'] : current.filter(k => k !== 'neugierig');
                      return { ...f, minion_eigenschaften: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="minion_eigenschaften_neugierig" className="font-normal">Neugierig</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="minion_eigenschaften_hilfsbereit"
                  checked={lookupKeys(fields.minion_eigenschaften).includes('hilfsbereit')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.minion_eigenschaften);
                      const next = checked ? [...current, 'hilfsbereit'] : current.filter(k => k !== 'hilfsbereit');
                      return { ...f, minion_eigenschaften: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="minion_eigenschaften_hilfsbereit" className="font-normal">Hilfsbereit</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="minion_eigenschaften_gefraessig"
                  checked={lookupKeys(fields.minion_eigenschaften).includes('gefraessig')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.minion_eigenschaften);
                      const next = checked ? [...current, 'gefraessig'] : current.filter(k => k !== 'gefraessig');
                      return { ...f, minion_eigenschaften: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="minion_eigenschaften_gefraessig" className="font-normal">Gefräßig</Label>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lieblingsessen">Lieblingsessen des Minions</Label>
            <Select
              value={lookupKey(fields.lieblingsessen) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, lieblingsessen: v === 'none' ? undefined : v as any }))}
            >
              <SelectTrigger id="lieblingsessen"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                <SelectItem value="banane">Banane</SelectItem>
                <SelectItem value="apfel">Apfel</SelectItem>
                <SelectItem value="pizza">Pizza</SelectItem>
                <SelectItem value="eis">Eis</SelectItem>
                <SelectItem value="kekse">Kekse</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="nachricht">Nachricht an die Minions</Label>
            <Textarea
              id="nachricht"
              value={fields.nachricht ?? ''}
              onChange={e => setFields(f => ({ ...f, nachricht: e.target.value }))}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="zustimmung">Ich bin ein echter Minions-Fan!</Label>
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="zustimmung"
                checked={!!fields.zustimmung}
                onCheckedChange={(v) => setFields(f => ({ ...f, zustimmung: !!v }))}
              />
              <Label htmlFor="zustimmung" className="font-normal">Ich bin ein echter Minions-Fan!</Label>
            </div>
          </div>

          <altcha-widget
            ref={captchaRef as any}
            challengeurl={`${PROXY_BASE}/api/_challenge?path=${encodeURIComponent(SUBMIT_PATH)}`}
            auto="onsubmit"
            hidefooter
          />

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Wird gesendet...' : 'Absenden'}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Powered by Klar
        </p>
      </div>
    </div>
  );
}
