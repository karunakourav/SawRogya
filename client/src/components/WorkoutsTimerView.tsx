import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  CheckCircle2,
  Clock,
  Dumbbell,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { extractYouTubeId } from '../data/wellnessData';
import { ScheduledExercise, VideoItem, WorkoutLog } from '../types';

interface WorkoutsTimerViewProps {
  videos: VideoItem[];
  schedule: ScheduledExercise[];
  workoutLogs: WorkoutLog[];
  rewardPoints: number;
  onAddVideo: (video: VideoItem) => void;
  onDeleteVideo: (id: string) => void;
  onAddSchedule: (item: ScheduledExercise) => void;
  onCompleteWorkout: (params: {
    title: string;
    category: 'Yoga' | 'Gym';
    targetMinutes: number;
    actualMinutes: number;
    scheduleId?: string;
  }) => void;
  onTriggerWatchReminder: (reason: string) => void;
}

export const WorkoutsTimerView: React.FC<WorkoutsTimerViewProps> = ({
  videos,
  schedule,
  workoutLogs,
  rewardPoints,
  onAddVideo,
  onDeleteVideo,
  onAddSchedule,
  onCompleteWorkout,
  onTriggerWatchReminder,
}) => {
  const [filter, setFilter] = useState<'All' | 'Yoga' | 'Gym' | 'Attached'>('All');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(videos[0] ?? null);

  // Attach Video Form
  const [showAttachForm, setShowAttachForm] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoChannel, setVideoChannel] = useState('');
  const [videoCategory, setVideoCategory] = useState<'Yoga' | 'Gym'>('Yoga');
  const [videoDuration, setVideoDuration] = useState('20');
  const [attachError, setAttachError] = useState<string | null>(null);

  // Timer State
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>(schedule[0]?.id ?? '');
  const [sessionTitle, setSessionTitle] = useState<string>(
    schedule[0]?.title ?? 'Morning Surya Namaskar & Breathwork'
  );
  const [sessionCategory, setSessionCategory] = useState<'Yoga' | 'Gym'>(
    schedule[0]?.category ?? 'Yoga'
  );
  const [targetMinutes, setTargetMinutes] = useState<number>(schedule[0]?.targetMinutes ?? 20);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [targetNotified, setTargetNotified] = useState<boolean>(false);

  // Add Schedule Item Form
  const [newSchedTitle, setNewSchedTitle] = useState('');
  const [newSchedTime, setNewSchedTime] = useState('07:30');
  const [newSchedCategory, setNewSchedCategory] = useState<'Yoga' | 'Gym'>('Yoga');
  const [newSchedMinutes, setNewSchedMinutes] = useState('20');

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const targetSeconds = targetMinutes * 60;
  const overtimeSeconds = Math.max(0, elapsedSeconds - targetSeconds);
  const overtimeMinutes = Math.floor(overtimeSeconds / 60);
  const liveBonusPoints = Math.floor(overtimeMinutes / 5);

  useEffect(() => {
    if (isRunning && elapsedSeconds >= targetSeconds && !targetNotified) {
      setTargetNotified(true);
      onTriggerWatchReminder(
        `${sessionTitle}: ${targetMinutes}m goal reached! Keep going for +1 pt every 5 extra mins.`
      );
    }
  }, [elapsedSeconds, targetSeconds, isRunning, targetNotified, sessionTitle, targetMinutes, onTriggerWatchReminder]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectSchedule = (item: ScheduledExercise) => {
    setSelectedScheduleId(item.id);
    setSessionTitle(item.title);
    setSessionCategory(item.category);
    setTargetMinutes(item.targetMinutes);
    setElapsedSeconds(0);
    setIsRunning(false);
    setTargetNotified(false);
  };

  const handleFinishSession = () => {
    const actualMins = Math.max(1, Math.round(elapsedSeconds / 60));
    onCompleteWorkout({
      title: sessionTitle,
      category: sessionCategory,
      targetMinutes,
      actualMinutes: actualMins,
      scheduleId: selectedScheduleId || undefined,
    });
    setIsRunning(false);
    setElapsedSeconds(0);
    setTargetNotified(false);
  };

  const handleAttachSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttachError(null);
    const ytId = extractYouTubeId(videoUrl);
    if (!ytId) {
      setAttachError('Please enter a valid YouTube link or 11-character video ID.');
      return;
    }
    const newVideo: VideoItem = {
      id: `vid-user-${Date.now()}`,
      title: videoTitle.trim() || `${videoCategory} Custom Session`,
      channel: videoChannel.trim() || 'My Attached Video',
      category: videoCategory,
      durationMinutes: Math.max(5, Number(videoDuration) || 20),
      youtubeId: ytId,
      focus: 'User attached workout session',
      isUserAttached: true,
    };
    onAddVideo(newVideo);
    setActiveVideo(newVideo);
    setVideoUrl('');
    setVideoTitle('');
    setVideoChannel('');
    setShowAttachForm(false);
  };

  const handleAddScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchedTitle.trim()) return;
    onAddSchedule({
      id: `sched-${Date.now()}`,
      title: newSchedTitle.trim(),
      category: newSchedCategory,
      scheduledTime: newSchedTime,
      targetMinutes: Math.max(5, Number(newSchedMinutes) || 20),
      completedToday: false,
    });
    setNewSchedTitle('');
  };

  const filteredVideos = useMemo(() => {
    if (filter === 'All') return videos;
    if (filter === 'Attached') return videos.filter((v) => v.isUserAttached);
    return videos.filter((v) => v.category === filter);
  }, [videos, filter]);

  return (
    <div className="space-y-6">
      {/* Exercise Timer + Overtime Reward Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE5DD] bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#2E6A4F]">
                <Clock className="h-4 w-4" />
                <span>Guided Exercise Timer &amp; Overtime Rewards</span>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#1F5E8E] font-semibold">
                Wallet: {rewardPoints} pts
              </span>
            </div>

            <h2 className="mt-2 font-display text-xl font-bold text-[#15221B]">
              {sessionTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#4F6157]">
              {sessionCategory} · Target {targetMinutes} min · Earn +1 Reward Point for every 5 extra minutes
            </p>

            {/* Live Timer Clock */}
            <div className="mt-6 rounded-2xl border border-[#DCE5DD] bg-[#F7F8F4] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="text-xs text-[#4F6157]">
                  {overtimeSeconds > 0 ? 'Overtime Bonus Active' : 'Elapsed Time'}
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span
                    className={`font-mono text-4xl sm:text-5xl font-bold tabular-nums ${
                      overtimeSeconds > 0 ? 'text-[#2E6A4F]' : 'text-[#15221B]'
                    }`}
                  >
                    {formatTimer(elapsedSeconds)}
                  </span>
                  <span className="font-mono text-sm text-[#4F6157] tabular-nums">
                    / {formatTimer(targetSeconds)}
                  </span>
                </div>
                {overtimeSeconds > 0 ? (
                  <p className="mt-2 text-xs font-medium text-[#2E6A4F] tabular-nums">
                    +{formatTimer(overtimeSeconds)} overtime · Live bonus: +{liveBonusPoints} reward pt
                    {liveBonusPoints === 1 ? '' : 's'}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-[#4F6157] tabular-nums">
                    {formatTimer(Math.max(0, targetSeconds - elapsedSeconds))} remaining to target
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2E6A4F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#24553F] transition-colors min-h-[44px]"
                >
                  {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{isRunning ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start Timer'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setElapsedSeconds(0);
                    setTargetNotified(false);
                  }}
                  aria-label="Reset timer"
                  className="inline-flex items-center justify-center rounded-xl border border-[#C9D7CD] bg-white p-2.5 text-[#4F6157] hover:bg-[#EDF3EE] min-h-[44px] min-w-[44px]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  disabled={elapsedSeconds === 0}
                  onClick={handleFinishSession}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#184B73] disabled:opacity-45 transition-colors min-h-[44px]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Complete</span>
                </button>
              </div>
            </div>

            {/* Target Minute Presets + Quick Overtime Log */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#4F6157] mr-1">Target:</span>
                {[10, 15, 20, 25, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setTargetMinutes(mins);
                      setTargetNotified(false);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono tabular-nums transition-colors ${
                      targetMinutes === mins
                        ? 'bg-[#2E6A4F] text-white'
                        : 'bg-[#EDF3EE] text-[#15221B] hover:bg-[#DCE5DD]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onCompleteWorkout({
                    title: `${sessionTitle} (With 5m Extra)`,
                    category: sessionCategory,
                    targetMinutes,
                    actualMinutes: targetMinutes + 5,
                    scheduleId: selectedScheduleId || undefined,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9D7CD] bg-[#EDF3EE] px-3 py-1.5 text-xs font-medium text-[#2E6A4F] hover:bg-[#DCE5DD] transition-colors"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Log Completed + 5m Overtime (+1 pt)</span>
              </button>
            </div>
          </div>

          {/* Recent Workout Rewards */}
          {workoutLogs.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#EDF3EE]">
              <p className="text-xs font-semibold text-[#15221B]">Recent Completed Sessions</p>
              <div className="mt-2 space-y-1.5">
                {workoutLogs.slice(0, 3).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between text-xs text-[#4F6157] tabular-nums"
                  >
                    <span className="truncate pr-3 text-[#15221B]">{log.title}</span>
                    <span className="font-mono whitespace-nowrap shrink-0">
                      {log.actualMinutes}m ({log.overtimeMinutes > 0 ? `+${log.overtimeMinutes}m extra · ` : ''}
                      <strong className="text-[#2E6A4F]">+{log.pointsEarned} pts</strong>)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Daily Exercise Schedule & Smartwatch Reminders */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DCE5DD] bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#1F5E8E]">
                <BellRing className="h-4 w-4" />
                <span>Exercise Schedule &amp; Reminders</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onTriggerWatchReminder(`Reminder: Time for ${sessionTitle} (${targetMinutes} min)`)
                }
                className="text-xs font-medium text-[#1F5E8E] hover:underline"
              >
                Vibrate Watch Now
              </button>
            </div>

            <p className="mt-1 text-xs text-[#4F6157]">
              Shows which exercise to do and when. Opening the app alerts your smartwatch when a session is due.
            </p>

            <div className="mt-4 divide-y divide-[#EDF3EE]">
              {schedule.map((item) => {
                const selected = item.id === selectedScheduleId;
                return (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectSchedule(item)}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#4F6157]">
                        <span className="font-mono font-semibold text-[#1F5E8E] tabular-nums">
                          {item.scheduledTime}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.targetMinutes}m</span>
                      </div>
                      <p
                        className={`mt-0.5 text-sm font-medium truncate ${
                          selected ? 'text-[#2E6A4F]' : 'text-[#15221B]'
                        }`}
                      >
                        {item.title}
                      </p>
                    </button>
                    <span className="text-xs font-medium text-[#2E6A4F] whitespace-nowrap shrink-0">
                      {item.completedToday ? 'Done' : selected ? 'Loaded' : 'Select'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAddScheduleSubmit} className="mt-4 pt-4 border-t border-[#EDF3EE] space-y-2">
            <p className="text-xs font-semibold text-[#15221B]">Add Scheduled Exercise</p>
            <div className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={newSchedTitle}
                onChange={(e) => setNewSchedTitle(e.target.value)}
                placeholder="Exercise name"
                className="col-span-6 rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2.5 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#2E6A4F]"
              />
              <input
                type="time"
                value={newSchedTime}
                onChange={(e) => setNewSchedTime(e.target.value)}
                className="col-span-3 rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2 py-2 text-xs font-mono text-[#15221B]"
              />
              <input
                type="number"
                min={5}
                max={120}
                value={newSchedMinutes}
                onChange={(e) => setNewSchedMinutes(e.target.value)}
                aria-label="Minutes"
                className="col-span-3 rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2 py-2 text-xs font-mono text-[#15221B]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <select
                value={newSchedCategory}
                onChange={(e) => setNewSchedCategory(e.target.value as 'Yoga' | 'Gym')}
                className="rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2.5 py-1.5 text-xs text-[#15221B]"
              >
                <option value="Yoga">Yoga</option>
                <option value="Gym">Gym</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#2E6A4F] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#24553F]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Schedule</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Yoga & Gym YouTube Video Studio */}
      <div className="rounded-2xl border border-[#DCE5DD] bg-white p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#2E6A4F]">
              <Video className="h-4 w-4" />
              <span>Yoga &amp; Gym Video Library</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#15221B]">
              Curated YouTube Coaches &amp; Your Attached Videos
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#F7F8F4] p-1 border border-[#DCE5DD]">
              {(['All', 'Yoga', 'Gym', 'Attached'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filter === tab
                      ? 'bg-[#2E6A4F] text-white'
                      : 'text-[#4F6157] hover:text-[#15221B]'
                  }`}
                >
                  {tab === 'Gym' ? 'Gym & Strength' : tab === 'Attached' ? 'My Attached' : tab}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAttachForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F5E8E] px-4 py-2 text-xs font-medium text-white hover:bg-[#184B73] transition-colors min-h-[40px] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Attach Your Video</span>
            </button>
          </div>
        </div>

        {/* Attach Custom YouTube Video Form */}
        {showAttachForm && (
          <form
            onSubmit={handleAttachSubmit}
            className="rounded-xl border border-[#C9D7CD] bg-[#EDF3EE]/70 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#15221B]">
                Attach Your Own Yoga or Gym YouTube Video
              </p>
              <button
                type="button"
                onClick={() => setShowAttachForm(false)}
                aria-label="Close form"
                className="text-[#4F6157] hover:text-[#15221B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Paste YouTube URL (https://youtu.be/...)"
                className="lg:col-span-2 rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B]"
              />
              <input
                type="text"
                required
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="Video title"
                className="rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B]"
              />
              <input
                type="text"
                value={videoChannel}
                onChange={(e) => setVideoChannel(e.target.value)}
                placeholder="Channel name"
                className="rounded-lg border border-[#C9D7CD] bg-white px-3 py-2 text-xs text-[#15221B]"
              />
              <div className="flex items-center gap-2">
                <select
                  value={videoCategory}
                  onChange={(e) => setVideoCategory(e.target.value as 'Yoga' | 'Gym')}
                  className="flex-1 rounded-lg border border-[#C9D7CD] bg-white px-2.5 py-2 text-xs text-[#15221B]"
                >
                  <option value="Yoga">Yoga</option>
                  <option value="Gym">Gym</option>
                </select>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={videoDuration}
                  onChange={(e) => setVideoDuration(e.target.value)}
                  aria-label="Duration minutes"
                  className="w-16 rounded-lg border border-[#C9D7CD] bg-white px-2.5 py-2 text-xs font-mono text-[#15221B]"
                />
              </div>
            </div>
            {attachError && <p className="text-xs text-red-700">{attachError}</p>}
            <button
              type="submit"
              className="rounded-lg bg-[#2E6A4F] px-4 py-2 text-xs font-medium text-white hover:bg-[#24553F]"
            >
              Save Video to Library
            </button>
          </form>
        )}

        {/* Active Video Player Stage */}
        {activeVideo && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start rounded-2xl border border-[#DCE5DD] bg-[#F7F8F4] p-4 sm:p-5">
            <div className="lg:col-span-8 aspect-video w-full overflow-hidden rounded-xl bg-[#15221B]">
              <iframe
                key={activeVideo.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#4F6157]">
                <span className="font-semibold text-[#2E6A4F]">{activeVideo.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeVideo.channel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeVideo.durationMinutes} min</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#15221B]">
                {activeVideo.title}
              </h3>
              <p className="text-xs text-[#4F6157] leading-relaxed">{activeVideo.focus}</p>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSessionTitle(activeVideo.title);
                    setSessionCategory(activeVideo.category);
                    setTargetMinutes(activeVideo.durationMinutes);
                    setElapsedSeconds(0);
                    setIsRunning(true);
                    setTargetNotified(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E6A4F] px-4 py-2 text-xs font-medium text-white hover:bg-[#24553F] min-h-[40px]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Sync &amp; Start Timer ({activeVideo.durationMinutes}m)</span>
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9D7CD] bg-white px-3.5 py-2 text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] min-h-[40px]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>YouTube</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Video Cards Grid */}
        {filteredVideos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCE5DD] bg-[#F7F8F4] p-6 text-center text-xs text-[#4F6157]">
            No videos in this category yet. Click &ldquo;Attach Your Video&rdquo; to add your favorite YouTube session.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVideos.map((vid) => {
              const isSelected = activeVideo?.id === vid.id;
              return (
                <div
                  key={vid.id}
                  className={`rounded-xl border p-3.5 transition-colors flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#2E6A4F] bg-[#EDF3EE]/60'
                      : 'border-[#DCE5DD] bg-white hover:border-[#2E6A4F]/40'
                  }`}
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveVideo(vid)}
                      className="w-full text-left group"
                    >
                      <div className="aspect-video w-full rounded-lg overflow-hidden bg-[#E8F2EA] relative">
                        <img
                          src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                          alt={vid.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform"
                        />
                        <div className="absolute inset-0 bg-[#15221B]/25 flex items-center justify-center">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#15221B] shadow">
                            <Play className="h-4 w-4 fill-current ml-0.5" />
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2 text-[11px] text-[#4F6157]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#2E6A4F]">
                          {vid.category === 'Yoga' ? (
                            <Sparkles className="h-3 w-3" />
                          ) : (
                            <Dumbbell className="h-3 w-3" />
                          )}
                          {vid.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{vid.channel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{vid.durationMinutes}m</span>
                      </div>
                      <h4 className="mt-1 font-display text-sm font-semibold text-[#15221B] line-clamp-2">
                        {vid.title}
                      </h4>
                    </button>
                  </div>

                  {vid.isUserAttached && (
                    <div className="mt-2 pt-2 border-t border-[#EDF3EE] flex items-center justify-between text-[11px] text-[#1F5E8E]">
                      <span>Attached by you</span>
                      <button
                        type="button"
                        onClick={() => onDeleteVideo(vid.id)}
                        aria-label={`Remove ${vid.title}`}
                        className="text-[#4F6157] hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
