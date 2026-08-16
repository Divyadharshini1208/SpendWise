import React from 'react';
import { useData } from '../context/DataContext';
import { Settings as SettingsIcon, Download, Sparkles, ShieldCheck } from 'lucide-react';

export const Settings = () => {
  const { transactions, goals, budget, showToast } = useData();

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      exportDate: new Date().toISOString(),
      budget,
      goals,
      transactions
    }, null, 2));

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `spendwise_export_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Financial dataset exported as JSON!', 'success');
  };


  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Application Settings</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Export financial data, manage themes, and configure system preferences.
          </p>
        </div>
      </div>

      {/* Security & Data Privacy Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Data Privacy & Security Guarantee</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your financial records are bound to your user ID.</p>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Every transaction record in Firestore contains your authenticated user UID. Firestore Security Rules prevent unauthorized cross-user queries or access.
        </p>
      </div>

      {/* Data Export & Reset */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
          Data Export & Management
        </h3>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleExportJSON}
            className="flex-1 p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 transition-colors flex items-center justify-between text-left"
          >
            <div>
              <span className="text-sm font-bold text-teal-700 dark:text-teal-300 block">Export Financial Records</span>
              <span className="text-xs text-slate-500">Download complete dataset in JSON format</span>
            </div>
            <Download className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
          </button>

        </div>
      </div>

      {/* Future AI Assistant Architecture Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-900 via-teal-950 to-slate-900 text-white shadow-lg space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-300" />
          <h3 className="text-base font-bold">Future AI Assistant Ready</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          SpendWise is engineered with a decoupled AI layer (`src/utils/insightsEngine.js`). You can connect live Gemini API keys or OpenAI endpoints anytime to enable natural language queries like "How can I reduce my spending this month?"
        </p>
      </div>
    </div>
  );
};
