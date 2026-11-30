import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, MessageCircleHeart, Send, X } from 'lucide-react';
import { HITAISHI_PORTRAIT } from '../data/wellnessData';
import { ChatMessage, LanguageMode } from '../types';

interface HitaishiPopupProps {
  language: LanguageMode;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onChangeLanguage: (lang: LanguageMode) => void;
  onSendMessage: (text: string) => Promise<void>;
  onRetryLastMessage?: () => Promise<void>;
  onExpandToCoach: () => void;
}

export const HitaishiPopup: React.FC<HitaishiPopupProps> = ({
  language,
  messages,
  isSending,
  error,
  onChangeLanguage,
  onSendMessage,
  onRetryLastMessage,
  onExpandToCoach,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const isHi = language === 'hi';

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isSending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;
    setInput('');
    await onSendMessage(text);
  };

  const quickChips =
    language === 'hi'
      ? ['मेरा हेल्थ स्कोर बताएं', 'सुबह का योगासन', 'पानी और डाइट टिप्स']
      : language === 'hinglish'
        ? ['Mera Health Score nikalo', 'Morning yoga tips do', 'Diet aur water advice']
        : ['Calculate my Health Score', 'Morning yoga routine', 'Healthy diet suggestion'];

  return (
    <div className="fixed bottom-16 right-4 md:bottom-6 md:right-6 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Hitaishi AI Assistant"
          className="group flex items-center gap-3 rounded-2xl border border-[#C2D8C8] bg-white pl-2.5 pr-4 py-2 shadow-lg hover:border-[#2E6A4F] hover:bg-[#EDF3EE] transition-colors min-h-[48px]"
        >
          <img
            src={HITAISHI_PORTRAIT}
            alt="Hitaishi AI Coach"
            referrerPolicy="no-referrer"
            className="h-9 w-9 rounded-xl object-cover border border-[#2E6A4F]"
          />
          <div className="text-left">
            <p className="text-xs font-semibold text-[#15221B] leading-tight">
              {isHi ? 'हितैषी से पूछें' : 'Ask Hitaishi'}
            </p>
            <p className="text-[11px] text-[#2E6A4F] leading-tight">
              {isHi ? 'AI स्वास्थ्य साथी' : 'AI Health Coach'}
            </p>
          </div>
          <MessageCircleHeart className="h-4 w-4 text-[#1F5E8E] ml-0.5" />
        </button>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-[390px] h-[500px] max-h-[75vh] rounded-2xl border border-[#C2D8C8] bg-white shadow-2xl flex flex-col overflow-hidden">
          {/* Popup Header */}
          <div className="border-b border-[#EDF3EE] bg-[#EDF3EE]/80 px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={HITAISHI_PORTRAIT}
                alt="Hitaishi"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full object-cover border-2 border-[#2E6A4F] shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#15221B] truncate">
                  {isHi ? 'हितैषी AI कोच' : 'Hitaishi AI Coach'}
                </p>
                <p className="text-[11px] text-[#4F6157] truncate">
                  {isHi ? 'उम्र, वजन व स्वास्थ्य सलाह' : 'Health Score & Wellness Help'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <div className="flex items-center rounded-lg border border-[#C9D7CD] bg-white p-0.5">
                {(
                  [
                    { id: 'en', label: 'EN' },
                    { id: 'hi', label: 'हिं' },
                    { id: 'hinglish', label: 'Hing' },
                  ] as const
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => onChangeLanguage(lang.id)}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                      language === lang.id
                        ? 'bg-[#2E6A4F] text-white'
                        : 'text-[#4F6157] hover:text-[#15221B]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onExpandToCoach();
                }}
                aria-label="Open full Hitaishi view"
                title="Open full chat"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4F6157] hover:bg-white hover:text-[#15221B]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Hitaishi popup"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4F6157] hover:bg-white hover:text-[#15221B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-[#F7F8F4]/45">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-[#2E6A4F] text-white'
                        : 'bg-white border border-[#DCE5DD] text-[#15221B]'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.content}</p>
                    {msg.scoreSnapshot && !isUser && (
                      <p className="mt-1.5 pt-1.5 border-t border-[#EDF3EE] font-mono text-[11px] text-[#2E6A4F]">
                        Health Score: {msg.scoreSnapshot}/100
                      </p>
                    )}
                    {msg.actionTips && msg.actionTips.length > 0 && !isUser && (
                      <ul className="mt-1.5 pt-1.5 border-t border-[#EDF3EE] space-y-0.5 text-[11px] text-[#4F6157]">
                        {msg.actionTips.slice(0, 2).map((tip, i) => (
                          <li key={i}>• {tip}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="text-xs text-[#4F6157] bg-white border border-[#DCE5DD] rounded-xl px-3 py-2 w-fit">
                {isHi ? 'हितैषी सोच रही हैं...' : 'Hitaishi is typing...'}
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-800 flex items-center justify-between gap-2">
                <span>{error}</span>
                {onRetryLastMessage && !isSending && (
                  <button
                    type="button"
                    onClick={onRetryLastMessage}
                    className="rounded border border-red-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-red-800 hover:bg-red-100 shrink-0"
                  >
                    {isHi ? 'फिर प्रयास' : 'Retry'}
                  </button>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Chips + Input */}
          <div className="border-t border-[#EDF3EE] bg-white p-3 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendMessage(chip)}
                  className="rounded-lg border border-[#DCE5DD] bg-[#F7F8F4] px-2.5 py-1 text-[11px] text-[#4F6157] hover:bg-[#EDF3EE] hover:text-[#15221B] transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isHi ? 'हितैषी से पूछें...' : 'Message Hitaishi...'}
                className="flex-1 rounded-xl border border-[#C9D7CD] bg-[#F7F8F4] px-3 py-2 text-xs text-[#15221B] placeholder:text-[#6B7E73] focus:outline-2 focus:outline-[#2E6A4F] min-h-[40px]"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message to Hitaishi"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E6A4F] text-white hover:bg-[#24553F] disabled:opacity-50 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
