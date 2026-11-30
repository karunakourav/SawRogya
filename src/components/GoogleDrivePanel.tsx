import React, { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CloudUpload,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  HardDrive,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  deleteDriveFile,
  DriveFileItem,
  findDriveFileByName,
  listDriveFiles,
  readDriveFileJson,
  uploadMultipartDriveFile,
} from '../lib/googleDrive';
import { LanguageMode, NoteItem } from '../types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleDrivePanelProps {
  language: LanguageMode;
  driveUser: User | null;
  needsDriveAuth: boolean;
  isSigningInDrive: boolean;
  wellnessBackupPayload: Record<string, unknown>;
  notes: NoteItem[];
  onConnectDrive: () => Promise<void>;
  onDisconnectDrive: () => Promise<void>;
  onRestoreBackupData: (backup: Record<string, unknown>) => void;
}

type PendingConfirmAction =
  | {
      type: 'backup';
      title: string;
      message: string;
      existingFileId?: string;
    }
  | {
      type: 'exportNotes';
      title: string;
      message: string;
      existingFileId?: string;
    }
  | {
      type: 'uploadFile';
      title: string;
      message: string;
      file: File;
    }
  | {
      type: 'deleteFile';
      title: string;
      message: string;
      file: DriveFileItem;
    }
  | {
      type: 'restoreBackup';
      title: string;
      message: string;
      file: DriveFileItem;
    };

const BACKUP_FILENAME = 'SwaRogya_Wellness_Backup.json';
const NOTES_FILENAME = 'SwaRogya_Wellness_Notes.txt';

export const GoogleDrivePanel: React.FC<GoogleDrivePanelProps> = ({
  language,
  driveUser,
  needsDriveAuth,
  isSigningInDrive,
  wellnessBackupPayload,
  notes,
  onConnectDrive,
  onDisconnectDrive,
  onRestoreBackupData,
}) => {
  const isHi = language === 'hi';
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingConfirmAction | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadFiles = useCallback(async (query = '') => {
    setIsLoadingFiles(true);
    setErrorMessage(null);
    try {
      const list = await listDriveFiles(query);
      setFiles(list);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not load Google Drive files.');
    } finally {
      setIsLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    if (!needsDriveAuth && driveUser) {
      loadFiles();
    } else {
      setFiles([]);
    }
  }, [needsDriveAuth, driveUser, loadFiles]);

  const handleRequestBackup = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const existing = await findDriveFileByName(BACKUP_FILENAME);
      setPendingAction({
        type: 'backup',
        existingFileId: existing?.id,
        title: existing
          ? isHi
            ? 'Google Drive बैकअप अपडेट करें?'
            : 'Update Google Drive Backup?'
          : isHi
            ? 'Google Drive में नया बैकअप सेव करें?'
            : 'Save Wellness Backup to Google Drive?',
        message: existing
          ? `This will overwrite "${BACKUP_FILENAME}" in your Google Drive with your current profile, Health Score, notes, workouts, water, and sleep data.`
          : `This will create "${BACKUP_FILENAME}" in your Google Drive containing your current SwaRogya profile, Health Score, notes, and logs.`,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to check Google Drive.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleRequestExportNotes = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const existing = await findDriveFileByName(NOTES_FILENAME);
      setPendingAction({
        type: 'exportNotes',
        existingFileId: existing?.id,
        title: existing
          ? isHi
            ? 'Drive में नोट्स फ़ाइल अपडेट करें?'
            : 'Update Wellness Notes in Google Drive?'
          : isHi
            ? 'Google Drive में नोट्स एक्सपोर्ट करें?'
            : 'Export Wellness Notes to Google Drive?',
        message: existing
          ? `This will update "${NOTES_FILENAME}" in your Google Drive with your ${notes.length} wellness note(s).`
          : `This will save "${NOTES_FILENAME}" (${notes.length} note(s)) to your Google Drive.`,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to prepare notes export.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPendingAction({
      type: 'uploadFile',
      file,
      title: isHi ? 'Google Drive पर फ़ाइल अपलोड करें?' : 'Upload File to Google Drive?',
      message: `Upload "${file.name}" (${Math.max(1, Math.round(file.size / 1024))} KB) to your Google Drive?`,
    });
  };

  const executeConfirmedAction = async () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    setIsBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (action.type === 'backup') {
        await uploadMultipartDriveFile({
          name: BACKUP_FILENAME,
          mimeType: 'application/json',
          content: JSON.stringify(
            {
              app: 'SwaRogya',
              exportedAt: new Date().toISOString(),
              state: wellnessBackupPayload,
            },
            null,
            2
          ),
          existingFileId: action.existingFileId,
        });
        setStatusMessage(
          isHi
            ? `बैकअप "${BACKUP_FILENAME}" Google Drive में सफलतापूर्वक सेव हो गया।`
            : `Saved "${BACKUP_FILENAME}" to your Google Drive.`
        );
        await loadFiles(searchQuery);
      } else if (action.type === 'exportNotes') {
        const textBody = [
          'SwaRogya Wellness Notes Export',
          `Exported: ${new Date().toLocaleString()}`,
          '========================================',
          '',
          ...notes.map(
            (n, i) =>
              `${i + 1}. [${n.tag}] ${n.title} (${n.updatedAt})\n${n.content}\n`
          ),
        ].join('\n');
        await uploadMultipartDriveFile({
          name: NOTES_FILENAME,
          mimeType: 'text/plain',
          content: textBody,
          existingFileId: action.existingFileId,
        });
        setStatusMessage(
          isHi
            ? `नोट्स "${NOTES_FILENAME}" Google Drive में सेव हो गए।`
            : `Exported ${notes.length} note(s) to "${NOTES_FILENAME}" in Google Drive.`
        );
        await loadFiles(searchQuery);
      } else if (action.type === 'uploadFile') {
        await uploadMultipartDriveFile({
          name: action.file.name,
          mimeType: action.file.type || 'application/octet-stream',
          content: action.file,
        });
        setStatusMessage(`Uploaded "${action.file.name}" to Google Drive.`);
        await loadFiles(searchQuery);
      } else if (action.type === 'deleteFile') {
        await deleteDriveFile(action.file.id);
        setStatusMessage(`Deleted "${action.file.name}" from Google Drive.`);
        await loadFiles(searchQuery);
      } else if (action.type === 'restoreBackup') {
        const parsed = await readDriveFileJson<{ state?: Record<string, unknown> }>(action.file.id);
        const restoredState = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
        if (!restoredState || typeof restoredState !== 'object') {
          throw new Error('Selected file does not contain a valid SwaRogya backup.');
        }
        onRestoreBackupData(restoredState as Record<string, unknown>);
        setStatusMessage(`Restored your SwaRogya progress from "${action.file.name}".`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Google Drive action failed.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#DCE5DD] bg-white p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F0F7] text-[#1F5E8E]">
            <HardDrive className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#1F5E8E]">
              {isHi ? 'Google Drive एकीकरण' : 'Google Drive Integration'}
            </p>
            <h3 className="font-display text-lg font-bold text-[#15221B]">
              {isHi ? 'वेलनेस बैकअप, नोट्स व मीडिया वॉल्ट' : 'Wellness Backup, Notes & Drive Vault'}
            </h3>
            <p className="mt-0.5 text-xs text-[#4F6157]">
              {isHi
                ? 'अपना हेल्थ डेटा, नोट्स, डाइट चार्ट या योगा फ़ाइलें सीधे अपने Google Drive में सुरक्षित रखें।'
                : 'Back up your Health Score & routines, export notes, upload diet charts, or browse your Google Drive files.'}
            </p>
          </div>
        </div>

        {!needsDriveAuth && driveUser && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-semibold text-[#15221B]">{driveUser.displayName || 'Google User'}</p>
              <p className="text-[11px] text-[#4F6157]">{driveUser.email}</p>
            </div>
            <button
              type="button"
              onClick={onDisconnectDrive}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DD] bg-[#F7F8F4] px-3 py-2 text-xs font-medium text-[#4F6157] hover:text-[#15221B] hover:bg-[#EDF3EE] min-h-[38px]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{isHi ? 'डिसकनेक्ट' : 'Disconnect'}</span>
            </button>
          </div>
        )}
      </div>

      {needsDriveAuth || !driveUser ? (
        <div className="rounded-xl border border-[#DCE5DD] bg-[#F7F8F4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#15221B]">
              {isHi ? 'Google Drive से कनेक्ट करें' : 'Connect your Google Drive account'}
            </p>
            <p className="text-xs text-[#4F6157]">
              {isHi
                ? 'आपकी अनुमति से SwaRogya आपके Drive में बैकअप और वेलनेस फ़ाइलें सेव व पढ़ सकेगा।'
                : 'Sign in with Google to save Wellness Backups, export Notes, and browse or manage Drive files with your permission.'}
            </p>
          </div>
          <GoogleSignInButton
            onClick={onConnectDrive}
            disabled={isSigningInDrive}
            label={isSigningInDrive ? 'Connecting...' : 'Sign in with Google'}
            className="shrink-0"
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Quick Actions Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleRequestBackup}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E6A4F] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#24553F] disabled:opacity-55 transition-colors min-h-[42px]"
            >
              <CloudUpload className="h-4 w-4 shrink-0" />
              <span>{isHi ? 'Drive में बैकअप सेव करें' : 'Backup Wellness to Drive'}</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={handleRequestExportNotes}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F5E8E] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#184B73] disabled:opacity-55 transition-colors min-h-[42px]"
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>{isHi ? 'नोट्स Drive में भेजें' : 'Export Notes to Drive'}</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9D7CD] bg-[#EDF3EE] px-4 py-2.5 text-xs font-medium text-[#15221B] hover:bg-[#DCE5DD] disabled:opacity-55 transition-colors min-h-[42px]"
            >
              <Upload className="h-4 w-4 shrink-0 text-[#2E6A4F]" />
              <span>{isHi ? 'कोई फ़ाइल अपलोड करें' : 'Upload File to Drive'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChosen}
              className="hidden"
            />
          </div>

          {statusMessage && (
            <p className="rounded-xl border border-[#C2D8C8] bg-[#EDF3EE] px-4 py-2.5 text-xs font-medium text-[#2E6A4F]">
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
              {errorMessage}
            </p>
          )}

          {/* Search & Refresh Drive Files */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EDF3EE]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-3.5 w-3.5 text-[#4F6157] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    loadFiles(searchQuery);
                  }
                }}
                placeholder={isHi ? 'Google Drive फ़ाइलें खोजें...' : 'Search Google Drive files...'}
                className="w-full rounded-xl border border-[#DCE5DD] bg-[#F7F8F4] pl-8 pr-3 py-2 text-xs text-[#15221B] focus:outline-2 focus:outline-[#1F5E8E]"
              />
            </div>
            <button
              type="button"
              onClick={() => loadFiles(searchQuery)}
              disabled={isLoadingFiles}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DD] bg-white px-3.5 py-2 text-xs font-medium text-[#15221B] hover:bg-[#EDF3EE] min-h-[36px]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
              <span>{isHi ? 'रीफ्रेश' : 'Refresh'}</span>
            </button>
          </div>

          {/* Drive File List */}
          <div className="rounded-xl border border-[#DCE5DD] divide-y divide-[#EDF3EE] max-h-72 overflow-y-auto">
            {isLoadingFiles && files.length === 0 ? (
              <p className="p-5 text-center text-xs text-[#4F6157]">Loading Google Drive files...</p>
            ) : files.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#4F6157]">
                <FolderOpen className="h-5 w-5 mx-auto mb-1.5 text-[#6B7E73]" />
                No matching files found in your Google Drive.
              </div>
            ) : (
              files.map((file) => {
                const isBackupJson =
                  file.name.includes('SwaRogya') && file.mimeType === 'application/json';
                return (
                  <div
                    key={file.id}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F7F8F4]/70"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-[#15221B] truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-[#6B7E73] truncate">
                        {file.modifiedTime
                          ? new Date(file.modifiedTime).toLocaleDateString()
                          : 'Google Drive'}
                        {file.size ? ` · ${Math.max(1, Math.round(Number(file.size) / 1024))} KB` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isBackupJson && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingAction({
                              type: 'restoreBackup',
                              file,
                              title: isHi ? 'Drive से बैकअप रीस्टोर करें?' : 'Restore SwaRogya Backup?',
                              message: `Restore wellness profile, notes, workouts, water, and sleep logs from "${file.name}"? Your current unsaved local view will be replaced.`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#EDF3EE] px-2.5 py-1.5 text-[11px] font-medium text-[#2E6A4F] hover:bg-[#DCE5DD]"
                        >
                          <Download className="h-3 w-3" />
                          <span>{isHi ? 'रीस्टोर' : 'Restore'}</span>
                        </button>
                      )}

                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5DD] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1F5E8E] hover:bg-[#E6F0F7]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>{isHi ? 'खोलें' : 'Open'}</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setPendingAction({
                            type: 'deleteFile',
                            file,
                            title: isHi ? 'Google Drive से फ़ाइल हटाएं?' : 'Delete File from Google Drive?',
                            message: `Are you sure you want to permanently delete "${file.name}" from your Google Drive? This action cannot be undone.`,
                          })
                        }
                        aria-label={`Delete ${file.name}`}
                        className="rounded-lg p-1.5 text-[#6B7E73] hover:text-red-700 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Mandatory User Confirmation Dialog for Mutating / Destructive Operations */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#15221B]/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE5DD] bg-[#F7F8F4] p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  pendingAction.type === 'deleteFile'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-[#E6F0F7] text-[#1F5E8E]'
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display text-base font-bold text-[#15221B]">
                  {pendingAction.title}
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-[#4F6157] leading-relaxed">
                  {pendingAction.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="rounded-xl border border-[#C9D7CD] bg-white px-4 py-2 text-xs font-medium text-[#4F6157] hover:bg-[#EDF3EE] min-h-[40px]"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white min-h-[40px] ${
                  pendingAction.type === 'deleteFile'
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-[#2E6A4F] hover:bg-[#24553F]'
                }`}
              >
                {pendingAction.type === 'deleteFile'
                  ? isHi
                    ? 'हाँ, हटाएं'
                    : 'Confirm Delete'
                  : isHi
                    ? 'पुष्टि करें'
                    : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
