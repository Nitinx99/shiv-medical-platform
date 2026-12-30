import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  ShieldAlert,
  BookOpen,
  Trash2,
  Plus,
  HeartPulse,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { PageHeader, StatusText, btnPrimary, btnSecondary, inputClass } from './ui';
import { auth, db, makeId } from '../lib/firebase';
import type { AiLanguage, AiMessage, AiRiskLevel, AiSession, AiSourceRef, UserProfile } from '../types';

const SAMPLE_PROMPTS: Record<AiLanguage, string[]> = {
  en: [
    'How should I safely store tablets and syrups at home?',
    'What is ORS used for and how should it be mixed?',
    'Why do antibiotics require a prescription?',
    'What should I check before taking paracetamol with cold medicine?',
  ],
  hi: [
    'घर पर दवाइयाँ सुरक्षित रूप से कैसे रखनी चाहिए?',
    'ओआरएस (ORS) का उपयोग कब और कैसे किया जाता है?',
    'एंटीबायोटिक्स के लिए डॉक्टर का पर्चा क्यों ज़रूरी है?',
  ],
  gu: [
    'ઘરે દવાઓ સુરક્ષિત રીતે કેવી રીતે સાચવવી જોઈએ?',
    'ઓઆરએસ (ORS) નો ઉપયોગ ક્યારે અને કેવી રીતે થાય છે?',
    'એન્ટિબાયોટિક્સ માટે ડૉક્ટરનું પ્રિસ્ક્રિપ્શન કેમ જરૂરી છે?',
  ],
};

export function AssistantView({
  user,
  onNotify,
}: {
  user: UserProfile;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [language, setLanguage] = useState<AiLanguage>('en');
  const [consentToSave, setConsentToSave] = useState(false);
  const [sessions, setSessions] = useState<AiSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const q = query(
          collection(db, 'ai_sessions'),
          where('userId', '==', user.uid),
          limit(25)
        );
        const snap = await getDocs(q);
        const list = snap.docs
          .map((d) => d.data() as AiSession)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        setSessions(list);
      } catch {
        // Ignore if user has no sessions yet
      }
    };
    loadSessions();
  }, [user.uid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const openSession = async (session: AiSession) => {
    setActiveSessionId(session.id);
    setLanguage(session.language);
    setConsentToSave(true);
    try {
      const q = query(
        collection(db, 'ai_sessions', session.id, 'messages'),
        orderBy('createdAt', 'asc'),
        limit(60)
      );
      const snap = await getDocs(q);
      setMessages(snap.docs.map((d) => d.data() as AiMessage));
    } catch {
      onNotify('error', 'Could not load saved messages.');
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      await deleteDoc(doc(db, 'ai_sessions', sessionId));
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSessionId === sessionId) {
        setActiveSessionId(null);
        setMessages([]);
      }
      onNotify('success', 'Conversation removed.');
    } catch {
      onNotify('error', 'Unable to delete session.');
    }
  };

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInput('');
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setInput('');
    const now = new Date().toISOString();
    const userMsg: AiMessage = {
      id: makeId('msg'),
      role: 'user',
      content: text,
      createdAt: now,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error('Please sign in again to use the Health Assistant.');

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          message: text,
          language,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        riskLevel?: AiRiskLevel;
        sources?: AiSourceRef[];
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach health information service.');
      }

      const assistantMsg: AiMessage = {
        id: makeId('msg'),
        role: 'assistant',
        content: data.reply,
        riskLevel: data.riskLevel || 'low',
        sources: data.sources || [],
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Save to Firestore ONLY when user explicitly gives consent
      if (consentToSave) {
        let sessionId = activeSessionId;
        if (!sessionId) {
          sessionId = makeId('ais');
          const session: AiSession = {
            id: sessionId,
            userId: user.uid,
            title: text.slice(0, 60),
            language,
            consentGiven: true,
            createdAt: now,
            updatedAt: assistantMsg.createdAt,
          };
          await setDoc(doc(db, 'ai_sessions', sessionId), session);
          setActiveSessionId(sessionId);
          setSessions((prev) => [session, ...prev]);
        }
        await setDoc(doc(db, 'ai_sessions', sessionId, 'messages', userMsg.id), userMsg);
        await setDoc(doc(db, 'ai_sessions', sessionId, 'messages', assistantMsg.id), assistantMsg);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      onNotify('error', msg);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('msg'),
          role: 'assistant',
          content: msg,
          riskLevel: 'caution',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Health Information Assistant"
        subtitle="General medicine education grounded in reviewed references — not for diagnosis, prescribing, or emergencies"
        actions={
          <div className="flex items-center gap-2">
            <select
              aria-label="Assistant language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as AiLanguage)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726]"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="gu">Gujarati (ગુજરાતી)</option>
            </select>
            <button type="button" onClick={startNewChat} className={btnSecondary}>
              <Plus className="w-4 h-4" /> New Chat
            </button>
          </div>
        }
      />

      {/* Medical Safety Disclaimer */}
      <div className="bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        <div className="leading-relaxed">
          <strong>Medical safety notice:</strong> This assistant provides general educational
          information only. It cannot diagnose symptoms, prescribe medicines, adjust dosages,
          or approve prescriptions. For chest pain, breathing trouble, overdose, severe bleeding,
          or other emergencies, call <strong>108 or 112</strong> immediately.
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Saved Sessions Sidebar */}
        <div className="xl:col-span-3 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-4 space-y-4">
          <label className="flex items-start gap-2.5 text-xs text-[#565269] dark:text-[#b7b3c9] cursor-pointer">
            <input
              type="checkbox"
              checked={consentToSave}
              onChange={(e) => setConsentToSave(e.target.checked)}
              className="rounded accent-[#5425a8] mt-0.5"
            />
            <span>Save chat history to my account (optional privacy consent)</span>
          </label>

          <div className="pt-3 border-t border-[#efecf6] dark:border-[#2d2942]">
            <h3 className="text-xs font-semibold text-[#171422] dark:text-[#f2f0f8] mb-2">
              Saved Conversations ({sessions.length})
            </h3>
            {sessions.length === 0 ? (
              <p className="text-xs text-[#76728a]">
                No saved conversations yet. Check the consent box above to keep future chats.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[360px] overflow-y-auto">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      activeSessionId === s.id
                        ? 'bg-[#ede6fb] dark:bg-[#2b2640] text-[#5425a8] dark:text-[#d8c8f6]'
                        : 'hover:bg-[#f5f3fa] dark:hover:bg-[#221f33]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openSession(s)}
                      className="text-left truncate flex-1 cursor-pointer font-medium"
                    >
                      {s.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSession(s.id)}
                      aria-label="Delete conversation"
                      className="text-[#76728a] hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Workspace */}
        <div className="xl:col-span-9 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl flex flex-col min-h-[540px] max-h-[680px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 px-4">
                <div className="w-12 h-12 rounded-2xl shiv-brand-3d text-white flex items-center justify-center mb-4">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Ask a general health or medicine-label question
                </h2>
                <p className="text-sm text-[#565269] dark:text-[#b7b3c9] max-w-md mt-1">
                  Answers use reviewed pharmacy education references and direct you to a
                  doctor or registered pharmacist for clinical decisions.
                </p>
                <div className="mt-6 grid sm:grid-cols-2 gap-2.5 w-full max-w-2xl">
                  {SAMPLE_PROMPTS[language].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left p-3 rounded-lg border border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/60 dark:bg-[#221f33]/50 hover:border-[#5425a8]/60 text-xs text-[#171422] dark:text-[#f2f0f8] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isEmergency = msg.riskLevel === 'emergency';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#5425a8] text-white'
                          : isEmergency
                            ? 'bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 text-red-950 dark:text-red-100'
                            : 'bg-[#f5f3fa] dark:bg-[#221f33] text-[#171422] dark:text-[#f2f0f8] border border-[#dcdbe6] dark:border-[#2d2942]'
                      }`}
                    >
                      {!isUser && msg.riskLevel && msg.riskLevel !== 'low' && (
                        <div className="mb-1.5">
                          <StatusText
                            label={
                              msg.riskLevel === 'emergency'
                                ? 'EMERGENCY ESCALATION'
                                : msg.riskLevel === 'refusal'
                                  ? 'CLINICAL BOUNDARY'
                                  : 'CAUTION'
                            }
                            tone={
                              msg.riskLevel === 'emergency'
                                ? 'danger'
                                : msg.riskLevel === 'refusal'
                                  ? 'accent'
                                  : 'warning'
                            }
                          />
                        </div>
                      )}
                      <div>{msg.content}</div>
                      {!isUser && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#dcdbe6] dark:border-[#35304d] space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#565269] dark:text-[#b7b3c9]">
                            <BookOpen className="w-3 h-3" /> Reviewed Sources
                          </div>
                          {msg.sources.map((src, i) => (
                            <div
                              key={`${src.title}_${i}`}
                              className="text-[11px] text-[#76728a] dark:text-[#8b86a3]"
                            >
                              {src.title} · {src.publisher} ({src.reviewedDate})
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-[#f5f3fa] dark:bg-[#221f33] text-xs text-[#565269] dark:text-[#b7b3c9]">
                  Checking reviewed pharmacy guidance...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/50 dark:bg-[#141220] flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'दवाई या सामान्य स्वास्थ्य जानकारी पूछें...'
                  : language === 'gu'
                    ? 'દવા અથવા સામાન્ય આરોગ્ય માહિતી પૂછો...'
                    : 'Ask about medicine labels, storage, or general health education...'
              }
              className={inputClass}
              maxLength={1500}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className={btnPrimary}
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
