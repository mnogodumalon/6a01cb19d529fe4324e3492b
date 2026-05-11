import { useDashboardData } from '@/hooks/useDashboardData';
import type { MinionRegistrierung } from '@/types/app';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { LivingAppsService } from '@/services/livingAppsService';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { MinionRegistrierungDialog } from '@/components/dialogs/MinionRegistrierungDialog';
import {
  IconAlertCircle, IconTool, IconRefresh, IconCheck,
  IconPlus, IconPencil, IconTrash, IconSearch,
  IconUsers, IconHeart, IconStar, IconMoodSmile,
} from '@tabler/icons-react';

const APPGROUP_ID = '6a01cb19d529fe4324e3492b';
const REPAIR_ENDPOINT = '/claude/build/repair';

// Minion character colors
const MINION_COLORS: Record<string, { bg: string; accent: string; emoji: string }> = {
  kevin:  { bg: 'from-yellow-400 to-yellow-500',  accent: 'bg-yellow-100 text-yellow-800',  emoji: '👑' },
  stuart: { bg: 'from-amber-400 to-orange-400',   accent: 'bg-orange-100 text-orange-800',  emoji: '🎸' },
  bob:    { bg: 'from-yellow-300 to-amber-400',   accent: 'bg-amber-100 text-amber-800',    emoji: '🧸' },
  dave:   { bg: 'from-lime-400 to-green-400',     accent: 'bg-green-100 text-green-800',    emoji: '🍌' },
  jerry:  { bg: 'from-sky-400 to-blue-400',       accent: 'bg-blue-100 text-blue-800',      emoji: '😅' },
  phil:   { bg: 'from-purple-400 to-violet-400',  accent: 'bg-violet-100 text-violet-800',  emoji: '🎤' },
};

const DEFAULT_COLOR = { bg: 'from-yellow-400 to-yellow-500', accent: 'bg-yellow-100 text-yellow-800', emoji: '💛' };

const EIGENSCHAFT_EMOJIS: Record<string, string> = {
  lustig: '😂',
  tollpatschig: '🤦',
  mutig: '💪',
  neugierig: '🔍',
  hilfsbereit: '🤝',
  gefraessig: '🍕',
};

export default function DashboardOverview() {
  const { minionRegistrierung, loading, error, fetchAll } = useDashboardData();

  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<MinionRegistrierung | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MinionRegistrierung | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return minionRegistrierung;
    return minionRegistrierung.filter(r => {
      const { vorname, nachname, email, lieblingsminion } = r.fields;
      return (
        (vorname ?? '').toLowerCase().includes(q) ||
        (nachname ?? '').toLowerCase().includes(q) ||
        (email ?? '').toLowerCase().includes(q) ||
        (lieblingsminion?.label ?? '').toLowerCase().includes(q)
      );
    });
  }, [minionRegistrierung, search]);

  const stats = useMemo(() => {
    const total = minionRegistrierung.length;
    const fans = minionRegistrierung.filter(r => r.fields.zustimmung).length;
    const minionCounts: Record<string, number> = {};
    minionRegistrierung.forEach(r => {
      const key = r.fields.lieblingsminion?.key ?? 'unbekannt';
      minionCounts[key] = (minionCounts[key] ?? 0) + 1;
    });
    const topMinion = Object.entries(minionCounts).sort((a, b) => b[1] - a[1])[0];
    const topMinionLabel = topMinion
      ? (MINION_COLORS[topMinion[0]] ? topMinion[0].charAt(0).toUpperCase() + topMinion[0].slice(1) : topMinion[0])
      : '—';
    return { total, fans, topMinionLabel };
  }, [minionRegistrierung]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteMinionRegistrierungEntry(deleteTarget.record_id);
    fetchAll();
    setDeleteTarget(null);
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Minion-Fanclub</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Alle registrierten Fans auf einen Blick</p>
        </div>
        <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} className="shrink-0 gap-2">
          <IconPlus size={16} />
          Neuer Fan
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Registrierte Fans"
          value={String(stats.total)}
          description="Gesamt"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Echte Fans"
          value={String(stats.fans)}
          description="Mit Zustimmung"
          icon={<IconHeart size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Lieblingsminion"
          value={stats.topMinionLabel}
          description="Beliebtester Charakter"
          icon={<IconStar size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0" />
        <Input
          placeholder="Fans suchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Fan Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <IconMoodSmile size={48} className="text-muted-foreground" stroke={1.5} />
          <div>
            <p className="font-semibold text-foreground">
              {search ? 'Kein Fan gefunden' : 'Noch keine Fans registriert'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search ? 'Versuche einen anderen Suchbegriff.' : 'Füge den ersten Minion-Fan hinzu!'}
            </p>
          </div>
          {!search && (
            <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} className="gap-2">
              <IconPlus size={16} /> Ersten Fan hinzufügen
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(record => {
            const { vorname, nachname, email, lieblingsminion, minion_augen, minion_eigenschaften, lieblingsessen, nachricht, zustimmung } = record.fields;
            const minionKey = lieblingsminion?.key ?? '';
            const color = MINION_COLORS[minionKey] ?? DEFAULT_COLOR;
            const eigenschaften = Array.isArray(minion_eigenschaften) ? minion_eigenschaften : [];

            return (
              <div
                key={record.record_id}
                className="rounded-2xl bg-card border border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Minion Header */}
                <div className={`bg-gradient-to-br ${color.bg} p-5 flex items-center justify-between`}>
                  <div className="min-w-0">
                    <div className="text-3xl mb-1">{color.emoji}</div>
                    <p className="font-bold text-white text-sm truncate">
                      {lieblingsminion?.label ?? '—'}
                    </p>
                    {minion_augen && (
                      <p className="text-white/80 text-xs truncate">
                        {minion_augen.label}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => { setEditRecord(record); setDialogOpen(true); }}
                      className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 transition-colors flex items-center justify-center text-white"
                      title="Bearbeiten"
                    >
                      <IconPencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(record)}
                      className="w-8 h-8 rounded-full bg-white/20 hover:bg-red-500/60 transition-colors flex items-center justify-center text-white"
                      title="Löschen"
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                </div>

                {/* Fan Info */}
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">
                      {[vorname, nachname].filter(Boolean).join(' ') || '(Kein Name)'}
                    </p>
                    {email && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{email}</p>
                    )}
                  </div>

                  {/* Eigenschaften */}
                  {eigenschaften.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {eigenschaften.map(e => (
                        <span
                          key={e.key}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color.accent}`}
                        >
                          {EIGENSCHAFT_EMOJIS[e.key] ?? '✨'} {e.label}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Lieblingsessen */}
                  {lieblingsessen && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>🍽️</span>
                      <span className="truncate">Lieblingsessen: {lieblingsessen.label}</span>
                    </div>
                  )}

                  {/* Nachricht */}
                  {nachricht && (
                    <p className="text-xs text-muted-foreground italic line-clamp-2 bg-muted/50 rounded-lg px-3 py-2">
                      "{nachricht}"
                    </p>
                  )}

                  {/* Fan-Badge */}
                  {zustimmung && (
                    <div className="mt-auto pt-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                        <IconStar size={12} /> Echter Minions-Fan!
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <MinionRegistrierungDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={async (fields) => {
          if (editRecord) {
            await LivingAppsService.updateMinionRegistrierungEntry(editRecord.record_id, fields);
          } else {
            await LivingAppsService.createMinionRegistrierungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['MinionRegistrierung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['MinionRegistrierung']}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Fan löschen"
        description={`Soll "${[deleteTarget?.fields.vorname, deleteTarget?.fields.nachname].filter(Boolean).join(' ') || 'dieser Fan'}" wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          if (content.startsWith('[DONE]')) { setRepairDone(true); setRepairing(false); }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) setRepairFailed(true);
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte lade die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" /> Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktiere den Support.</p>}
    </div>
  );
}
