'use client';

import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  Eye, 
  AlertCircle, 
  Check, 
  X, 
  TrendingUp,
  Activity,
  Sliders,
  Filter
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { aiService } from '@/lib/api/apiClient';
import { AIRecommendationItem } from '@/types';

export default function AIRecommendationsPage() {
  const { showToast } = useToast();

  const [recommendations, setRecommendations] = useState<AIRecommendationItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<AIRecommendationItem | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadRecs();
  }, []);

  const loadRecs = async () => {
    try {
      const data = await aiService.getRecommendations();
      setRecommendations(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load recommendations' });
    }
  };

  const handleStatusChange = async (id: string, newStatus: AIRecommendationItem['status']) => {
    try {
      const updated = await aiService.updateStatus(id, newStatus);
      setRecommendations((prev) => prev.map((r) => (r.id === id ? updated : r)));
      if (selectedItem?.id === id) setSelectedItem(updated);
      showToast({
        type: 'success',
        title: `Recommendation ${newStatus.toUpperCase()}`,
        message: 'Educational modification recorded in student curriculum plan.',
      });
    } catch {
      showToast({ type: 'error', title: 'Status update failed' });
    }
  };

  const totalCount = recommendations.length;
  const acceptedCount = recommendations.filter((r) => r.status === 'accepted' || r.status === 'completed').length;
  const acceptanceRate = totalCount > 0 ? Math.round((acceptedCount / totalCount) * 100) : 0;

  const filteredRecs = recommendations.filter((r) => {
    const matchesSub = subjectFilter === 'all' || r.subject === subjectFilter;
    const matchesStat = statusFilter === 'all' || r.status === statusFilter;
    return matchesSub && matchesStat;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'AI Recommendations' }]} />

        {/* Mandatory Educational Disclaimer Banner */}
        <div className="p-4 sm:p-5 rounded-3xl bg-amber-50 border-2 border-amber-300 shadow-sm flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#FF9600] text-white flex items-center justify-center shrink-0 shadow-xs">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-950">
              Crucial Regulatory Notice: Strictly Educational AI Recommendations
            </h2>
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              AutiLearn AI recommendations are generated purely to adjust instructional pacing, sensory formats (e.g. contrast, audio cues, option grid count), and reward reinforcement. <strong>These recommendations are NOT medical diagnosis, psychiatric evaluation, clinical advice, or treatment decisions.</strong> All modifications should be aligned with student IEPs and approved by licensed educators.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              AI Pedagogical Recommendations
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Machine-assisted learning adaptation engine analyzing response times, accuracy plateaus, and engagement friction.
            </p>
          </div>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Suggestions"
            value={totalCount}
            change="Automated nightly review"
            isNeutral
            icon={BrainCircuit}
            colorScheme="blue"
          />
          <StatCard
            title="Accepted & Implemented"
            value={acceptedCount}
            change={`${acceptanceRate}% adoption rate`}
            isPositive
            icon={CheckCircle2}
            colorScheme="green"
          />
          <StatCard
            title="Primary Focus Domain"
            value="Life Skills"
            subtitle="45% of adaptations"
            icon={Activity}
            colorScheme="purple"
          />
          <StatCard
            title="Difficulty Distribution"
            value="Foundational"
            subtitle="62% Beginner tier"
            icon={Sliders}
            colorScheme="yellow"
          />
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700">Filter Recommendations:</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
            >
              <option value="all">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="English">English</option>
              <option value="General Knowledge">General Knowledge</option>
              <option value="Life Skills">Life Skills</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Recommendations Table */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm overflow-hidden">
          {filteredRecs.length === 0 ? (
            <EmptyState
              title="No recommendations match your filters"
              description="Try adjusting your subject or status filter."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b-2 border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Student</th>
                    <th className="py-3.5 px-3">Adaptive Suggestion</th>
                    <th className="py-3.5 px-3">Subject</th>
                    <th className="py-3.5 px-3">Difficulty</th>
                    <th className="py-3.5 px-3">Target Skill</th>
                    <th className="py-3.5 px-3">Date</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredRecs.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={r.studentName} src={r.studentAvatar} size="sm" />
                          <span className="font-extrabold text-sm text-[#3C3C3C]">{r.studentName}</span>
                        </div>
                      </td>

                      <td className="py-4 px-3 max-w-xs">
                        <span className="font-extrabold text-slate-800 block line-clamp-1">{r.recommendation}</span>
                        <span className="text-[11px] text-slate-400 line-clamp-1">{r.reason}</span>
                      </td>

                      <td className="py-4 px-3">
                        <span className="font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {r.subject}
                        </span>
                      </td>

                      <td className="py-4 px-3 capitalize font-bold text-slate-600">
                        {r.difficulty}
                      </td>

                      <td className="py-4 px-3 font-semibold text-slate-700">
                        {r.targetSkill}
                      </td>

                      <td className="py-4 px-3 text-slate-400 font-medium">
                        {r.date}
                      </td>

                      <td className="py-4 px-3">
                        <StatusBadge status={r.status} size="sm" />
                      </td>

                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedItem(r)}
                            className="btn-tactile-blue px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </button>

                          {r.status === 'pending' && (
                            <button
                              onClick={() => handleStatusChange(r.id, 'accepted')}
                              className="btn-tactile-green p-1.5 rounded-xl text-xs font-bold cursor-pointer"
                              title="Accept and Apply to Student"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Student Recommendation Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b-2 border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <UserAvatar name={selectedItem.studentName} src={selectedItem.studentAvatar} size="md" />
                <div>
                  <h3 className="text-lg font-extrabold text-[#3C3C3C]">
                    Recommendation for {selectedItem.studentName}
                  </h3>
                  <span className="text-xs font-bold text-slate-400">
                    {selectedItem.subject} • {selectedItem.difficulty} • Generated {selectedItem.date}
                  </span>
                </div>
              </div>
              <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Educational Disclaimer inside Modal */}
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
              Pedagogical Adaptation Only: Not intended as medical diagnosis or clinical treatment.
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200 space-y-1">
                <span className="text-[10px] font-extrabold uppercase text-sky-700 tracking-wider">
                  Suggested Learning Adaptation
                </span>
                <p className="text-sm font-black text-sky-950">{selectedItem.recommendation}</p>
                <p className="text-sky-800 font-medium pt-1">{selectedItem.reason}</p>
              </div>

              {/* Performance Inputs Section */}
              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                Telemetry Inputs Behind Recommendation
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block">RECENT ACCURACY</span>
                  <span className="text-base font-black text-slate-800">{selectedItem.performanceInputs.recentAccuracy}%</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] text-slate-400 font-bold block">RECENT TASKS</span>
                  <span className="text-base font-black text-slate-800">{selectedItem.performanceInputs.completedActivities}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center col-span-2">
                  <span className="text-[10px] text-slate-400 font-bold block">ASSESSMENT TREND</span>
                  <span className="text-xs font-extrabold text-slate-700">{selectedItem.performanceInputs.assessmentTrend}</span>
                </div>
              </div>

              {selectedItem.performanceInputs.frustrationTriggersIdentified.length > 0 && (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                  <span className="font-extrabold text-rose-900 block mb-1">Friction / Distraction Triggers Detected:</span>
                  <ul className="list-disc list-inside text-rose-800 space-y-0.5">
                    {selectedItem.performanceInputs.frustrationTriggersIdentified.map((t, idx) => (
                      <li key={idx}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedItem.recommendationOutcome && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900">
                  <strong className="block mb-0.5">Measured Pedagogical Outcome:</strong>
                  <span>{selectedItem.recommendationOutcome}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t-2 border-slate-100">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              {selectedItem.status === 'pending' && (
                <button
                  onClick={() => handleStatusChange(selectedItem.id, 'accepted')}
                  className="btn-tactile-green px-5 py-2 rounded-xl text-xs font-bold"
                >
                  Accept & Apply Adaptation
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
