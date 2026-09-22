import { motion } from 'framer-motion';
import { Server, Cpu, HardDrive, Activity } from 'lucide-react';

export function SystemDashboard() {
  return (
    <div className="py-12 px-8 md:px-16 min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">System Telemetry</h1>
        <p className="text-white/60 mb-12">Real-time health of the Meta-Learned Pipeline Recommender infrastructure.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <TelemetryCard icon={Activity} title="API Status" value="ONLINE" color="text-green-400" />
          <TelemetryCard icon={Server} title="Backend Compute" value="FastAPI (GPU)" />
          <TelemetryCard icon={Cpu} title="CPU Usage" value="12%" />
          <TelemetryCard icon={HardDrive} title="Memory" value="1.4 GB / 16.0 GB" />
        </div>

        <div className="glass-panel p-8 rounded-2xl">
          <h2 className="text-lg font-bold mb-6 tracking-widest uppercase text-white/50">Service Logs</h2>
          <div className="font-mono text-sm space-y-2 max-h-64 overflow-y-auto">
            <LogLine time="10:04:22" level="INFO" msg="Application initialized. Monorepo structured loaded." />
            <LogLine time="10:04:23" level="INFO" msg="FastAPI started on port 8000." />
            <LogLine time="10:04:25" level="INFO" msg="Connected to Meta-Learning Database." />
            <LogLine time="10:05:12" level="INFO" msg="Received POST /api/dataset/analyze" />
            <LogLine time="10:05:14" level="SUCCESS" msg="Extracted 8 meta-features successfully." />
            <LogLine time="10:05:15" level="INFO" msg="Received POST /api/shift/detect" />
            <LogLine time="10:05:16" level="WARNING" msg="Moderate distribution shift detected on 'age' feature." />
            <LogLine time="10:05:17" level="INFO" msg="Recommended XGBoost Pipeline (Confidence: 88.1%)" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function TelemetryCard({ icon: Icon, title, value, color = "text-white" }) {
  return (
    <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
      <div className="p-3 bg-white/5 rounded-xl">
        <Icon className="w-6 h-6 text-white/50" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-white/50 mb-1">{title}</div>
        <div className={`font-bold text-lg ${color}`}>{value}</div>
      </div>
    </div>
  );
}

function LogLine({ time, level, msg }) {
  const levelColors = {
    INFO: "text-[var(--color-brand-blue)]",
    WARNING: "text-yellow-400",
    SUCCESS: "text-green-400",
    ERROR: "text-red-400"
  };

  return (
    <div className="flex gap-4 border-b border-white/5 pb-2">
      <span className="text-white/30 w-20 shrink-0">{time}</span>
      <span className={`w-20 shrink-0 font-bold ${levelColors[level]}`}>[{level}]</span>
      <span className="text-white/80">{msg}</span>
    </div>
  );
}
