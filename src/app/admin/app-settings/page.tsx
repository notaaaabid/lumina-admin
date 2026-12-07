'use client';

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Save, 
  CheckCircle2, 
  BrainCircuit, 
  Eye, 
  BookOpen, 
  Bell, 
  Sliders, 
  Flame, 
  RefreshCw,
  ShieldAlert,
  HelpCircle
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useToast } from '@/context/ToastContext';
import { settingsService } from '@/lib/api/apiClient';
import { MobileAppSettings, DifficultyLevel } from '@/types';

export default function AppSettingsPage() {
  const { showToast } = useToast();

  const [settings, setSettings] = useState<MobileAppSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const data = await settingsService.getMobileSettings();
      setSettings(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load app configuration' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    setSaveSuccessMessage(null);

    try {
      // Simulates FastAPI PUT /api/v1/app-settings with Supabase persistence
      const updated = await settingsService.saveMobileSettings(settings);
      setSettings(updated);
      setSaveSuccessMessage('Settings saved successfully. Synced with Supabase & Mobile API Gateway.');
      showToast({
        type: 'success',
        title: 'Settings Saved Successfully',
        message: 'The mobile application will retrieve these parameters on next launch.',
      });
      setTimeout(() => setSaveSuccessMessage(null), 5000);
    } catch {
      showToast({
        type: 'error',
        title: 'Error Saving Settings',
        message: 'Could not write updates to Supabase PostgreSQL database.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !settings) {
    return (
      <AdminLayout>
        <div className="p-12 text-center text-slate-400 font-bold">
          Loading AutiLearn mobile configuration...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'App Settings' }]} />

        {/* Header & Save Action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#1CB0F6] text-xs font-black tracking-wide mb-1">
              <Smartphone className="w-3.5 h-3.5" /> AutiLearn Mobile App v3.2 Remote Config
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Mobile Application Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Manage live configuration for the mobile client. All adjustments sync directly through FastAPI &amp; Supabase.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="btn-tactile-green px-6 py-3 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save All Changes</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Saving Status Banner */}
        {isSaving && (
          <div className="p-4 rounded-2xl bg-sky-50 border-2 border-[#1CB0F6] text-[#1899D6] text-xs font-bold flex items-center gap-2 animate-pulse">
            <div className="w-4 h-4 border-2 border-[#1CB0F6] border-t-transparent rounded-full animate-spin" />
            <span>Saving... Dispatching updates to FastAPI &amp; writing to Supabase PostgreSQL cluster...</span>
          </div>
        )}

        {saveSuccessMessage && (
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-[#58CC02] text-[#46A302] text-xs font-bold flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#58CC02]" />
              <span>{saveSuccessMessage}</span>
            </div>
            <span className="text-[11px] text-emerald-800">
              Last saved: {settings.lastUpdated}
            </span>
          </div>
        )}

        {/* Grouped Settings Sections */}
        <div className="space-y-6">
          {/* SECTION 1: LEARNING */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-[#58CC02] flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Learning & Gamification</h3>
                <p className="text-xs text-slate-500 font-medium">Daily goals, XP rewards, and baseline difficulty</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  Daily Learning Goal (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  step={5}
                  value={settings.learning.dailyLearningGoalMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      learning: { ...settings.learning, dailyLearningGoalMinutes: Number(e.target.value) },
                    })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-800"
                />
                <p className="text-[11px] text-slate-400 font-medium mt-1">Recommended for ASD learners: 10 - 20 minutes.</p>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  XP Rewards Multiplier
                </label>
                <select
                  value={settings.learning.xpRewardsMultiplier}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      learning: { ...settings.learning, xpRewardsMultiplier: Number(e.target.value) },
                    })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-800"
                >
                  <option value={1.0}>1.0x (Standard Gamification)</option>
                  <option value={1.5}>1.5x (High Reinforcement - Recommended)</option>
                  <option value={2.0}>2.0x (Double XP Motivation Weekend)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  Default App Difficulty Tier
                </label>
                <select
                  value={settings.learning.defaultDifficulty}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      learning: { ...settings.learning, defaultDifficulty: e.target.value as DifficultyLevel },
                    })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm font-bold text-slate-800"
                >
                  <option value="beginner">Beginner (Foundational)</option>
                  <option value="intermediate">Intermediate (Developing)</option>
                  <option value="advanced">Advanced (Mastery)</option>
                </select>
              </div>

              <div className="flex items-center pt-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.learning.streakProtectionEnabled}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        learning: { ...settings.learning, streakProtectionEnabled: e.target.checked },
                      })
                    }
                    className="w-5 h-5 rounded border-slate-300 text-[#58CC02] focus:ring-[#58CC02]"
                  />
                  <div>
                    <span className="text-xs font-extrabold text-[#3C3C3C] block">Streak Freeze Protection</span>
                    <span className="text-[11px] text-slate-400 font-medium">Auto-preserve streak if learner has sensory rest day</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 2: AI */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-[#1CB0F6] flex items-center justify-center">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">AI Intelligence Modules</h3>
                <p className="text-xs text-slate-500 font-medium">Algorithmic curriculum adaptation &amp; in-app guidance</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-[#3C3C3C]">AI Recommendations</h4>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Generate micro-learning adaptations based on student response telemetry.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.ai.aiRecommendationsEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai: { ...settings.ai, aiRecommendationsEnabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#1CB0F6]"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-[#3C3C3C]">AI Assistant (Companion)</h4>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Provides spoken conversational encouragement and simplified rephrasing.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.ai.aiAssistantEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      ai: { ...settings.ai, aiAssistantEnabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#1CB0F6]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: ACCESSIBILITY */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#CE82FF] flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Accessibility &amp; Sensory Defaults</h3>
                <p className="text-xs text-slate-500 font-medium">Default configurations pushed to new mobile app installations</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-extrabold text-[#3C3C3C] block">Audio Instructions by Default</span>
                  <span className="text-[11px] text-slate-500 font-medium">Auto-play text-to-speech audio when screen opens</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.accessibility.audioInstructionsDefault}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      accessibility: { ...settings.accessibility, audioInstructionsDefault: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-extrabold text-[#3C3C3C] block">Reduced Animation Default</span>
                  <span className="text-[11px] text-slate-500 font-medium">Dampen high-frequency motion to prevent sensory overload</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.accessibility.reducedAnimationDefault}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      accessibility: { ...settings.accessibility, reducedAnimationDefault: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-extrabold text-[#3C3C3C] block">High Contrast Mode Default</span>
                  <span className="text-[11px] text-slate-500 font-medium">Render bold 3px borders on interactive choices</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.accessibility.highContrastDefault}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      accessibility: { ...settings.accessibility, highContrastDefault: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>

              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-extrabold text-[#3C3C3C] block">Sensory Break Interval</span>
                  <span className="text-[11px] text-slate-500 font-medium">Prompt student with calm breathing screen</span>
                </div>
                <select
                  value={settings.accessibility.sensoryBreakPromptMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      accessibility: {
                        ...settings.accessibility,
                        sensoryBreakPromptMinutes: Number(e.target.value),
                      },
                    })
                  }
                  className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold"
                >
                  <option value={10}>Every 10 mins</option>
                  <option value={12}>Every 12 mins</option>
                  <option value={15}>Every 15 mins</option>
                  <option value={20}>Every 20 mins</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 4: SUBJECTS */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-[#FF9600] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Subject Availability</h3>
                <p className="text-xs text-slate-500 font-medium">Enable or disable entire subjects on the mobile home screen</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-extrabold text-slate-800">Mathematics</span>
                <input
                  type="checkbox"
                  checked={settings.subjects.mathematicsEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      subjects: { ...settings.subjects, mathematicsEnabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-extrabold text-slate-800">English</span>
                <input
                  type="checkbox"
                  checked={settings.subjects.englishEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      subjects: { ...settings.subjects, englishEnabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-extrabold text-slate-800">General Knowledge</span>
                <input
                  type="checkbox"
                  checked={settings.subjects.generalKnowledgeEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      subjects: { ...settings.subjects, generalKnowledgeEnabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-extrabold text-slate-800">Life Skills</span>
                <input
                  type="checkbox"
                  checked={settings.subjects.lifeSkillsEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      subjects: { ...settings.subjects, lifeSkillsEnabled: e.target.checked },
                    })
                  }
                  className="w-5 h-5 rounded text-[#58CC02]"
                />
              </label>
            </div>
          </div>

          {/* SECTION 5: NOTIFICATIONS */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 text-[#00BFA6] flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Mobile Push Notifications</h3>
                <p className="text-xs text-slate-500 font-medium">Parent and learner push notification triggers</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-slate-700">Session Reminders</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.sessionReminders}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, sessionReminders: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-slate-700">Achievement Fireworks</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.achievements}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, achievements: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-[#58CC02]"
                />
              </label>

              <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-slate-700">Teacher Feedback Alerts</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.teacherFeedback}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, teacherFeedback: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-[#58CC02]"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
