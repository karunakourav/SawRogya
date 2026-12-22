import React, { useState } from 'react';
import { Award, HardDrive, NotebookPen, Pin, Plus, Trash2 } from 'lucide-react';
import { NoteItem, WorkoutLog } from '../types';

interface NotesColumnProps {
  notes: NoteItem[];
  rewardPoints: number;
  workoutLogs: WorkoutLog[];
  isDriveConnected?: boolean;
  onOpenDriveSync?: () => void;
  onAddNote: (note: Omit<NoteItem, 'id' | 'updatedAt'>) => void;
  onTogglePin: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

export const NotesColumn: React.FC<NotesColumnProps> = ({
  notes,
  rewardPoints,
  workoutLogs,
  isDriveConnected = false,
  onOpenDriveSync,
  onAddNote,
  onTogglePin,
  onDeleteNote,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState<NoteItem['tag']>('Yoga');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddNote({
      title: title.trim() || `${tag} Note`,
      content: content.trim(),
      tag,
      pinned: false,
    });
    setTitle('');
    setContent('');
  };

  const sortedNotes = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <aside className="rounded-2xl border border-[#DCE5DD] bg-white p-5 space-y-5 h-fit">
      {/* Overtime Reward Points Summary */}
      <div className="rounded-xl bg-[#EDF3EE] p-4 border border-[#DCE5DD]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#2E6A4F] flex items-center gap-1.5">
            <Award className="h-4 w-4" />
            Reward Points Wallet
          </span>
          <span className="font-display text-xl font-bold text-[#15221B] tabular-nums">
            {rewardPoints} pts
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[#4F6157]">
          +1 point awarded automatically for every 5 extra workout minutes beyond your target.
        </p>
        {workoutLogs.length > 0 && (
          <p className="mt-2 pt-2 border-t border-[#DCE5DD] text-[11px] text-[#15221B] tabular-nums">
            Latest: {workoutLogs[0].title} (+{workoutLogs[0].pointsEarned} pts)
          </p>
        )}
      </div>

      {/* Notes Column Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E8E]">
          <NotebookPen className="h-4 w-4" />
          <span>Wellness Notes Column</span>
        </div>
        <h3 className="mt-1 font-display text-lg font-bold text-[#15221B]">
          Daily Journal &amp; Reminders
        </h3>
      </div>

      {/* Add Note Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title (optional)"
            className="flex-1 rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-3 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
          />
          <select
            value={tag}
            onChange={(e) => setTag(e.target.value as NoteItem['tag'])}
            aria-label="Note tag"
            className="rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2.5 py-2 text-xs text-[#15221B]"
          >
            <option value="Yoga">Yoga</option>
            <option value="Gym">Gym</option>
            <option value="Diet">Diet</option>
            <option value="Health">Health</option>
          </select>
        </div>

        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write workout reflections, water/diet notes, or symptoms..."
          className="w-full rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-3 py-2 text-xs text-[#15221B] placeholder:text-[#6B7E73] focus:outline-2 focus:outline-[#2E6A4F]"
        />

        <button
          type="submit"
          disabled={!content.trim()}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2E6A4F] py-2 text-xs font-medium text-white hover:bg-[#24553F] disabled:opacity-50 transition-colors min-h-[40px]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Save Note</span>
        </button>
      </form>

      {/* Notes List */}
      <div className="divide-y divide-[#EDF3EE]">
        {sortedNotes.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#4F6157]">
            No notes yet. Jot down your daily routine observations above.
          </p>
        ) : (
          sortedNotes.map((note) => (
            <div key={note.id} className="py-3 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#4F6157]">
                    <span className="font-semibold text-[#1F5E8E]">{note.tag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{note.updatedAt}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#15221B]">{note.title}</h4>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePin(note.id)}
                    aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                    className={`p-1.5 rounded-lg transition-colors ${
                      note.pinned ? 'text-[#2E6A4F] bg-[#EDF3EE]' : 'text-[#6B7E73] hover:text-[#15221B]'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label="Delete note"
                    className="p-1.5 rounded-lg text-[#6B7E73] hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#4F6157] leading-relaxed whitespace-pre-line">
                {note.content}
              </p>
            </div>
          ))
        )}
      </div>
      {onOpenDriveSync && (
        <div className="pt-3 border-t border-[#EDF3EE]">
          <button
            type="button"
            onClick={onOpenDriveSync}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9D7CD] bg-[#E6F0F7]/70 px-3 py-2 text-xs font-medium text-[#1F5E8E] hover:bg-[#E6F0F7] transition-colors min-h-[38px]"
          >
            <HardDrive className="h-3.5 w-3.5 shrink-0" />
            <span>
              {isDriveConnected
                ? 'Google Drive Connected · Sync Notes'
                : 'Backup Notes to Google Drive'}
            </span>
          </button>
        </div>
      )}
    </aside>
  );
};
