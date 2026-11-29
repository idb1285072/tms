import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, RotateCcw, ShieldBan } from 'lucide-react';
import {
  fetchBatches,
  fetchManagedStudents,
  manageStudentViaEdge,
} from '../services/authService';
import { AppError, type Batch, type Profile } from '../types/auth';

export function TeacherDashboardPage() {
  const [students, setStudents] = useState<Profile[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatches, setSelectedBatches] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const [studentRows, batchRows] = await Promise.all([
        fetchManagedStudents(),
        fetchBatches(),
      ]);
      setStudents(studentRows);
      setBatches(batchRows);
    } catch (err: unknown) {
      if (err instanceof AppError && err.code === 'CONFIG_MISSING') {
        setError('Connect Supabase env vars to manage live student approvals.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load student list.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAction = async (
    student: Profile,
    action: 'approve' | 'suspend' | 'reset_device'
  ): Promise<void> => {
    setBusyId(student.id);
    setError(null);
    try {
      const chosenBatch = selectedBatches[student.id] ?? student.batch_id ?? null;
      const { profile: updated } = await manageStudentViaEdge({
        studentId: student.id,
        batchId: chosenBatch,
        action,
      });
      setStudents((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">Pending Student Approvals</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Approve students, assign batches, and mint device-locked ES256 offline tokens.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            void loadData();
          }}
          disabled={loading}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Device ID</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Batch</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  {loading ? 'Loading students...' : 'No students found.'}
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{student.full_name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {student.device_id ?? 'Unbound'}
                  </td>
                  <td className="px-4 py-3 capitalize">{student.approval_status}</td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Batch for ${student.full_name}`}
                      value={selectedBatches[student.id] ?? student.batch_id ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedBatches((prev) => ({ ...prev, [student.id]: val }));
                      }}
                      className="min-h-[36px] rounded-lg border border-slate-200 px-2 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {batches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={busyId === student.id}
                        onClick={() => {
                          void handleAction(student, 'approve');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === student.id}
                        onClick={() => {
                          void handleAction(student, 'reset_device');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset Device
                      </button>
                      <button
                        type="button"
                        disabled={busyId === student.id}
                        onClick={() => {
                          void handleAction(student, 'suspend');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white"
                      >
                        <ShieldBan className="h-3.5 w-3.5" aria-hidden="true" />
                        Suspend
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
