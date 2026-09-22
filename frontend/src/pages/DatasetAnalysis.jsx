import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, Database, BarChart2, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { analyzeDataset } from '../services/api';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useStore } from '../context/StoreContext';
import { MetricCard } from '../components/ui/MetricCard';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { toast } from 'sonner';

export function DatasetAnalysis() {
  const [loading, setLoading] = useState(false);
  const { datasetProfile: data, setDatasetProfile: setData } = useStore();
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setPreviewFile(file);
      // Parse first few rows using PapaParse
      Papa.parse(file, {
        header: true,
        preview: 5,
        skipEmptyLines: true,
        complete: (results) => {
          setPreviewData(results.data);
        },
        error: (err) => {
          toast.error("Failed to parse CSV file");
          console.error(err);
        }
      });
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxFiles: 1
  });

  const handleUpload = async () => {
    if (!previewFile) return;
    
    setLoading(true);
    setProgress(0);
    setError(null);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + 10;
      });
    }, 200);

    try {
      const result = await analyzeDataset(previewFile);
      setProgress(100);
      setTimeout(() => {
        setData(result);
        setLoading(false);
        setPreviewData(null);
        setPreviewFile(null);
        toast.success("Dataset analyzed successfully!");
      }, 500);
    } catch (e) {
      console.error(e);
      clearInterval(interval);
      setError(e.message || "An error occurred while analyzing the dataset.");
      setLoading(false);
    }
  };

  const chartData = data ? [
    { name: 'Numerical', count: data.num_numerical },
    { name: 'Categorical', count: data.num_categorical }
  ] : [];

  return (
    <div className="py-12 px-8 md:px-16 min-h-screen">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold mb-2">Analyze a New Dataset</h1>
            <p className="text-white/60">Upload a dataset to extract meta-features and profile its characteristics.</p>
          </div>
          {data && (
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 py-2 rounded-full border border-green-400/20">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-semibold tracking-wider">META-FEATURE EXTRACTION COMPLETE</span>
              </div>
              <button 
                onClick={() => setData(null)}
                className="text-xs text-white/50 hover:text-white underline tracking-wider uppercase cursor-pointer"
              >
                Analyze New Dataset
              </button>
            </div>
          )}
        </div>

        {!data && !loading && !previewData && (
          <div className="flex flex-col gap-4">
            <div 
              {...getRootProps()}
              className={`w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors group bg-black/40 backdrop-blur-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-blue)] ${isDragActive ? 'border-[var(--color-brand-blue)] bg-[var(--color-brand-blue)]/5' : 'border-white/20 hover:border-[var(--color-brand-blue)]'}`}
            >
              <input {...getInputProps()} />
              <div className={`p-4 rounded-full transition-colors ${isDragActive ? 'bg-[var(--color-brand-blue)]/20' : 'bg-white/5 group-hover:bg-[var(--color-brand-blue)]/20'}`}>
                <Upload className={`w-8 h-8 ${isDragActive ? 'text-[var(--color-brand-blue)]' : 'text-white/50 group-hover:text-[var(--color-brand-blue)]'}`} />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium mb-1 text-white">
                  {isDragActive ? "Drop the file here..." : "Drag & Drop CSV"}
                </p>
                <p className="text-sm text-white/40">Or click to select a file</p>
              </div>
            </div>
            
            {/* Fallback Demo Button */}
            <div className="text-center mt-2">
              <button onClick={() => {
                setPreviewFile({ name: "Demo_Dataset.csv" });
                setPreviewData([{ id: 1, feature_1: 0.5, feature_2: "A", target: 1 }, { id: 2, feature_1: 0.8, feature_2: "B", target: 0 }]);
              }} className="text-sm text-[var(--color-brand-blue)] underline hover:text-white">
                Or click here to load a Demo Dataset
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-4 rounded-lg border border-red-400/20">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}

        {/* Data Preview Section */}
        {!data && !loading && previewData && (
          <div className="glass-panel p-6 rounded-2xl border border-white/10 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-[var(--color-brand-blue)]" />
                <div>
                  <h3 className="font-bold text-lg">{previewFile.name}</h3>
                  <p className="text-xs text-white/50">Previewing first {previewData.length} rows</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => { setPreviewData(null); setPreviewFile(null); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleUpload}
                  className="px-6 py-2 bg-[var(--color-brand-blue)] text-black font-bold rounded-lg shadow-[0_0_15px_rgba(0,240,255,0.4)] hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all"
                >
                  Analyze Dataset
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-white/5 text-white/70">
                  <tr>
                    {Object.keys(previewData[0] || {}).map(key => (
                      <th key={key} className="px-6 py-3">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-6 py-3 font-mono">{String(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {loading && (
          <div className="w-full h-64 flex flex-col items-center justify-center gap-6 glass-panel border border-[var(--color-brand-blue)]/30 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
            <div className="text-lg font-medium text-[var(--color-brand-blue)] glow-effect animate-pulse">
              {progress < 30 ? "Initializing Dataset Analyzer..." : 
               progress < 60 ? "Extracting Meta-Features..." : 
               "Generating Profile..."}
            </div>
            <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-[var(--color-brand-blue)] to-[var(--color-brand-purple)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {data && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Meta-Feature Cards */}
            <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
              <MetricCard icon={Database} label="Rows" value={data.num_rows.toLocaleString()} />
              <MetricCard icon={BarChart2} label="Columns" value={data.num_cols.toLocaleString()} />
              <MetricCard label="Missing Ratio" value={`${(data.missing_ratio * 100).toFixed(1)}%`} />
              <MetricCard label="Class Imbalance" value={`${(data.class_imbalance * 100).toFixed(1)}%`} />
              <MetricCard label="Target Type" value={data.target_type.toUpperCase()} />
              <MetricCard label="Dimensionality Ratio" value={data.dimensionality_ratio.toFixed(4)} />
            </div>

            {/* Visualization */}
            <div className="col-span-1 glass-panel p-6 flex flex-col">
              <h3 className="text-sm font-bold text-white/50 mb-4 tracking-wider uppercase">Feature Types</h3>
              <div className="flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} />
                    <Tooltip 
                      cursor={{fill: 'rgba(255,255,255,0.05)'}}
                      contentStyle={{ backgroundColor: '#030305', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    />
                    <Bar dataKey="count" fill="var(--color-brand-blue)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
