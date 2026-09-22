import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { recommendPipeline, exportPipelineCode } from '../services/api';
import { CheckCircle, AlertTriangle, ArrowRight, Zap, Target, ShieldCheck, Download } from 'lucide-react';
import { ReactFlow, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ScoreCard } from '../components/ui/ScoreCard';
import { useStore } from '../context/StoreContext';
import { toast } from 'sonner';

export function PipelineRecommendation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const { datasetProfile } = useStore();

  const [error, setError] = useState(null);

  useEffect(() => {
    recommendPipeline().then(res => {
      setData(res);
      setLoading(false);
    }).catch(err => {
      setError(err.message);
      setLoading(false);
      toast.error(err.message || 'Failed to fetch recommendation');
    });
  }, []);

  const handleExport = async () => {
    try {
      setExporting(true);
      const res = await exportPipelineCode(data.recommended.name, data.recommended.nodes, datasetProfile);
      
      // Create a blob and download it
      const blob = new Blob([res.code], { type: 'text/python' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.recommended.name.replace(/\s+/g, '_')}_pipeline.py`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Pipeline Python code downloaded successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to export pipeline code');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <div className="pt-24 px-8 text-center text-[var(--color-brand-blue)] animate-pulse glow-effect font-medium tracking-widest uppercase">Calculating Recommendation Confidence...</div>;
  }

  if (error) {
    return <div className="pt-24 px-8 text-center text-red-500 font-medium">Error: {error}. Please log out and log in again if your session expired.</div>;
  }

  const rec = data.recommended;

  return (
    <div className="py-12 px-8 md:px-16 min-h-screen flex flex-col">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        <h1 className="text-4xl font-bold mb-2">Pipeline Recommendation Engine</h1>
        <p className="text-white/60 mb-12">
          {datasetProfile ? `The AI has analyzed your dataset (${datasetProfile.num_rows} rows) and determined the most reliable pipeline.` : `The AI has analyzed meta-features, shift, and failures to determine the most reliable pipeline.`}
        </p>
        
        {/* Main Recommendation */}
        <div className="glass-panel p-8 rounded-3xl border border-[var(--color-brand-blue)]/50 shadow-[0_0_50px_rgba(0,240,255,0.1)] relative overflow-hidden mb-12 flex flex-col">
          <div className="absolute top-0 right-0 p-8 z-10 pointer-events-none">
            <div className="flex flex-col items-end">
              <span className="text-xs uppercase tracking-widest text-white/50 mb-1">Recommendation Reliability</span>
              <span className="text-2xl font-black text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]">{data.recommendation_reliability}</span>
            </div>
          </div>

          <h2 className="text-sm font-bold tracking-widest text-[var(--color-brand-blue)] mb-2 uppercase relative z-10">AI Recommendation</h2>
          <h3 className="text-5xl font-black mb-8 bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-brand-blue)] to-[var(--color-brand-purple)] relative z-10">
            {rec.name}
          </h3>

          <div className="w-full h-[300px] mb-8 relative rounded-xl overflow-hidden border border-white/10 bg-black/40">
            <ReactFlow 
              nodes={rec.nodes.map((n, i) => ({
                id: n.id,
                position: { x: 50 + (i * 200), y: 120 },
                data: { label: n.name },
                style: { 
                  background: n.type === 'model' ? '#bc13fe' : '#00f0ff',
                  color: '#000',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px',
                  fontWeight: 'bold',
                  width: 150,
                  textAlign: 'center'
                }
              }))} 
              edges={rec.nodes.slice(0, -1).map((n, i) => ({
                id: `e-${n.id}-${rec.nodes[i+1].id}`,
                source: n.id,
                target: rec.nodes[i+1].id,
                animated: true,
                style: { stroke: '#fff', strokeWidth: 2 }
              }))}
              fitView
              attributionPosition="bottom-left"
            >
              <Background color="#fff" gap={16} opacity={0.1} />
              <Controls className="!bg-black/50 !border-white/10 !fill-white" />
            </ReactFlow>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-white/10 relative z-10 mb-8">
            <ScoreCard icon={Target} label="Confidence" value={`${(rec.confidence * 100).toFixed(1)}%`} highlight />
            <ScoreCard icon={Zap} label="Expected Perf." value={`${(rec.expected_performance * 100).toFixed(1)}%`} />
            <ScoreCard icon={AlertTriangle} label="Shift Risk" value="LOW" color="text-green-400" />
            <ScoreCard icon={ShieldCheck} label="Failure Risk" value={rec.failure_risk} color="text-green-400" />
          </div>

          <button 
            onClick={handleExport}
            disabled={exporting}
            className="self-start flex items-center gap-2 px-6 py-3 bg-[var(--color-brand-blue)] text-black font-bold rounded-lg shadow-[0_0_15px_rgba(0,240,255,0.4)] hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all z-10 disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            {exporting ? 'Generating Python Code...' : 'Export Pipeline to Python'}
          </button>
        </div>

        {/* Evidence */}
        <h3 className="text-2xl font-bold mb-6">Why should you trust this recommendation?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {data.evidence.map((ev, i) => (
            <div key={i} className="glass-panel p-6 rounded-xl flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-[var(--color-brand-purple)] shrink-0" />
              <p className="text-sm text-white/80 leading-relaxed">{ev}</p>
            </div>
          ))}
        </div>

      </motion.div>
    </div>
  );
}
