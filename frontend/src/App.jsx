import React, { useState, useEffect } from 'react';
import {
  FileText,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Package,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NewInspection from './pages/NewInspection';
import AnalysisProgress from './pages/AnalysisProgress';
import Results from './pages/Results';
import History from './pages/History';
import Report from './pages/Report';
import Settings from './pages/Settings';
import StatusBadge from './components/StatusBadge';

import {
  analyzePackage,
  demoAnalyzePackage,
  getInspectionHistory,
  getSystemConfig,
} from './services/api';
import {
  getStoredInspections,
  saveInspectionToLocal,
  getCurrentInspection,
  setCurrentInspection,
  getOfficerSession,
  setOfficerSession,
  clearOfficerSession,
} from './services/storage';

export default function App() {
  const [officer, setOfficer] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inspections, setInspections] = useState([]);
  const [currentInspection, setCurrentInspectionState] = useState(null);
  const [selectedReportInspection, setSelectedReportInspection] = useState(null);
  const [systemConfig, setSystemConfig] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Analysis Progress Transient State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingImagePreview, setAnalyzingImagePreview] = useState(null);
  const [analyzingCategory, setAnalyzingCategory] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);

  useEffect(() => {
    const savedOfficer = getOfficerSession();
    if (savedOfficer) {
      setOfficer(savedOfficer);
    }

    const savedCurrent = getCurrentInspection();
    if (savedCurrent) {
      setCurrentInspectionState(savedCurrent);
    }

    loadInspections();

    getSystemConfig()
      .then((cfg) => setSystemConfig(cfg))
      .catch((_) => {});
  }, []);

  const loadInspections = async () => {
    try {
      const backendHistory = await getInspectionHistory();
      if (backendHistory && backendHistory.length > 0) {
        setInspections(backendHistory);
        return;
      }
    } catch (e) {
      console.warn('Backend history fetch failed, using local storage:', e);
    }

    const local = getStoredInspections();
    setInspections(local);
  };

  const handleLogin = (sessionData) => {
    setOfficer(sessionData);
    setOfficerSession(sessionData);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setOfficer(null);
    clearOfficerSession();
  };

  const handleStartAnalysis = async ({ file, category, demoSampleId, previewUrl }) => {
    setIsAnalyzing(true);
    setActiveTab('analysis');
    setAnalyzingImagePreview(previewUrl);
    setAnalyzingCategory(category);
    setAnalysisError(null);

    try {
      let result;
      if (demoSampleId) {
        result = await demoAnalyzePackage(demoSampleId);
      } else {
        result = await analyzePackage(file, category);
      }

      if (!result.product.image_url && previewUrl) {
        result.product.image_url = previewUrl;
      }

      setTimeout(() => {
        setCurrentInspectionState(result);
        setCurrentInspection(result);
        saveInspectionToLocal(result);
        setInspections((prev) => {
          const filtered = prev.filter((i) => i.inspection_id !== result.inspection_id);
          return [result, ...filtered];
        });
        setIsAnalyzing(false);
        setActiveTab('results');
      }, 3800);
    } catch (err) {
      console.error('Inspection analysis failed:', err);
      setAnalysisError(err.message || 'Inspection analysis failed. Please try again.');
      setIsAnalyzing(false);
    }
  };

  const handleStartDemoInspection = (demoId) => {
    setActiveTab('new-inspection');
    handleStartAnalysis({
      file: null,
      category: 'Food',
      demoSampleId: demoId,
      previewUrl:
        demoId === 'sample_compliant'
          ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="%230F2942"/><text x="50" y="80" fill="%23FFF" font-size="28">ROYAL TREATS</text><text x="50" y="130" fill="%23FFF" font-size="20">Butter Delight Biscuits</text><text x="50" y="200" fill="%23FCD34D" font-size="16">Net Wt: 200g | MRP: Rs. 80.00 (Incl taxes)</text><text x="50" y="250" fill="%23FFF" font-size="14">Mfg: 07/2026 | Best Before: 6 mos</text><text x="50" y="300" fill="%23CBD5E1" font-size="12">ABC Foods, Hyderabad - 500076</text></svg>'
          : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="%237F1D1D"/><text x="50" y="80" fill="%23FFF" font-size="28">CRUNCHY BITES</text><text x="50" y="130" fill="%23FECACA" font-size="18">Price: Rs. 120 | Net: 500g</text><text x="50" y="200" fill="%23FCA5A5" font-size="14">[MISSING ADDRESS, MFG DATE &amp; CARE]</text></svg>',
    });
  };

  const handleSelectInspection = (insp) => {
    setCurrentInspectionState(insp);
    setCurrentInspection(insp);
    setActiveTab('results');
  };

  const handleOpenReport = (insp) => {
    setSelectedReportInspection(insp);
    setActiveTab('reports');
  };

  const handlePrint = () => {
    window.print();
  };

  if (!officer) {
    return <Login onLogin={handleLogin} />;
  }

  // Compliance Reports Archive View (shown when activeTab === 'reports' and no report selected)
  const renderReportsArchive = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0B2034] via-[#0F2942] to-[#163A5F] rounded-2xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
            <FileText size={13} /> Drishti-LM • Report Archive
          </div>
          <h1 className="text-xl font-black tracking-tight">
            Compliance Reports
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Select an inspection record to open its statutory compliance report with photographic evidence.
          </p>
        </div>
        <span className="text-xs font-mono bg-white/10 border border-white/15 px-3 py-1.5 rounded-lg">
          {inspections.length} saved record{inspections.length === 1 ? '' : 's'}
        </span>
      </div>

      {inspections.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
            <Package size={22} />
          </div>
          <h4 className="text-sm font-bold text-slate-800">No reports available yet</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Complete an inspection to generate a statutory compliance report.
          </p>
          <button
            onClick={() => setActiveTab('new-inspection')}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-[#0F2942] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors"
          >
            Start New Inspection
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 whitespace-nowrap">Report ID</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap">Score</th>
                  <th className="py-3 px-4 whitespace-nowrap">Generated</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {inspections.map((insp) => (
                  <tr
                    key={insp.inspection_id}
                    className="hover:bg-blue-50/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>{insp.inspection_id}</span>
                        {insp.is_demo && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded border border-amber-200">
                            DEMO
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">
                        {insp.product?.product_name || insp.product?.generic_name || 'Packaged Commodity'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[220px]">
                        {insp.product?.manufacturer?.name || 'Manufacturer Unverified'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={insp.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                      {insp.score ?? 0}%
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {new Date(insp.created_at || Date.now()).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleOpenReport(insp)}
                        className="inline-flex items-center gap-1 font-bold text-blue-900 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        <FileText size={13} />
                        View Report
                        <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Sidebar
        activeTab={activeTab}
        onNavigate={(tab) => {
          if (!isAnalyzing) {
            setActiveTab(tab);
            if (tab !== 'reports') {
              setSelectedReportInspection(null);
            }
          }
        }}
        officer={officer}
        onLogout={handleLogout}
        systemConfig={systemConfig}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <Header
          activeTab={activeTab}
          onNavigate={(tab) => {
            if (!isAnalyzing) {
              setActiveTab(tab);
              if (tab !== 'reports') {
                setSelectedReportInspection(null);
              }
            }
          }}
          systemConfig={systemConfig}
          setIsMobileOpen={setIsMobileOpen}
          onPrint={handlePrint}
          hasActiveInspection={Boolean(currentInspection)}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard
              inspections={inspections}
              onNavigate={setActiveTab}
              onSelectInspection={handleSelectInspection}
              onStartDemoInspection={handleStartDemoInspection}
              systemConfig={systemConfig}
            />
          )}

          {activeTab === 'new-inspection' && (
            <NewInspection
              onStartAnalysis={handleStartAnalysis}
              systemConfig={systemConfig}
            />
          )}

          {activeTab === 'analysis' && (
            <AnalysisProgress
              imagePreview={analyzingImagePreview}
              category={analyzingCategory}
              error={analysisError}
            />
          )}

          {activeTab === 'results' && (
            <Results
              inspection={currentInspection}
              onNewInspection={() => setActiveTab('new-inspection')}
              onViewReport={() => {
                setSelectedReportInspection(currentInspection);
                setActiveTab('reports');
              }}
              onPrint={handlePrint}
            />
          )}

          {activeTab === 'history' && (
            <History
              inspections={inspections}
              onSelectInspection={handleSelectInspection}
              onNewInspection={() => setActiveTab('new-inspection')}
            />
          )}

          {activeTab === 'reports' && (
            <>
              {selectedReportInspection || (currentInspection && inspections.length === 0) ? (
                <Report
                  inspection={selectedReportInspection || currentInspection}
                  officer={officer}
                  onBack={() => {
                    setSelectedReportInspection(null);
                    setActiveTab('results');
                  }}
                  onPrint={handlePrint}
                />
              ) : (
                renderReportsArchive()
              )}
            </>
          )}

          {activeTab === 'settings' && (
            <Settings systemConfig={systemConfig} />
          )}
        </main>
      </div>
    </div>
  );
}