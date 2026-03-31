import { Shield, Brain, Zap, LineChart, Cpu, Fingerprint } from "lucide-react";
import Image from "next/image";

export default function ProductPage() {
  const modules = [
    {
      title: "RATNE Engine",
      sub: "Relative Academic Trajectory Normalization Engine",
      desc: "Go beyond absolute grades. RATNE normalizes learning trajectories across disparate subjects to find true academic momentum.",
      icon: <Brain className="text-primary" size={40} />
    },
    {
      title: "PCI Scanner",
      sub: "Predictive Consistency Index",
      desc: "Measure the volatility of a student's performance. Predict academic drops before they happen using statistical stability models.",
      icon: <LineChart className="text-accent" size={40} />
    },
    {
      title: "SATL Security",
      sub: "Secure Academic Trajectory Ledger",
      desc: "Tamper-evident, cryptographically linked academic events. Verify transcripts instantly with third-party hashes.",
      icon: <Shield className="text-purple-500" size={40} />
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Product Header */}
      <section className="bg-primary-dark pt-32 pb-24 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="relative max-w-[1000px] mx-auto px-6 z-10">
          <h1 className="text-6xl font-extrabold mb-6 animate-slide-up">Product Deep Dive</h1>
          <p className="text-2xl text-blue-100 max-w-3xl mx-auto font-light animate-slide-up" style={{animationDelay: "0.1s"}}>
            Explore the architectural marvel behind our Intelligent SIS. 
            Built on Node.js, Next.js, and a proprietary Python Machine Learning Matrix.
          </p>
        </div>
      </section>

      {/* Module Highlights */}
      <section className="py-24 bg-background-light">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            {modules.map((m, i) => (
              <div key={i} className="bg-white rounded-3xl p-10 shadow-lg border border-border/40 hover:-translate-y-2 transition-transform duration-300 group">
                <div className="mb-8 p-4 bg-background-light inline-block rounded-2xl group-hover:bg-primary/5 transition-colors">
                  {m.icon}
                </div>
                <h3 className="text-2xl font-bold text-text-primary mb-2">{m.title}</h3>
                <h4 className="text-sm font-semibold tracking-wider text-accent uppercase mb-4">{m.sub}</h4>
                <p className="text-text-secondary leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Details alternating */}
      <section className="py-24">
        <div className="max-w-[1200px] mx-auto px-6 space-y-32">
          
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 text-primary font-bold uppercase tracking-widest text-sm bg-primary/10 px-4 py-2 rounded-full">
                <Cpu size={18} /> Computational Analytics
              </div>
              <h2 className="text-4xl font-extrabold text-text-primary leading-tight">Subject Dependency Mapping</h2>
              <p className="text-xl text-text-secondary leading-relaxed">
                Our System automatically detects hidden bottlenecks. Does poor performance in Algebra predict a drop in Physics? The SDIM module uses correlation matrices to build dependency graphs of your institution's curriculum dynamically.
              </p>
            </div>
            <div className="flex-1 w-full bg-background-light rounded-3xl p-12 border border-border shadow-inner flex justify-center items-center">
               <div className="w-full h-80 bg-white shadow-card rounded-xl border border-border/50 relative overflow-hidden flex items-center justify-center text-text-muted">
                 [SDIM Graph Visualization UI]
               </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row-reverse items-center gap-16">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 text-purple-600 font-bold uppercase tracking-widest text-sm bg-purple-100 px-4 py-2 rounded-full">
                <Fingerprint size={18} /> Zero-Trust Auditing
              </div>
              <h2 className="text-4xl font-extrabold text-text-primary leading-tight">Immutable Ledger (SATL)</h2>
              <p className="text-xl text-text-secondary leading-relaxed">
                Grade tampering is a thing of the past. Every academic event, from attendance to final grades, is cryptographically hashed and chained together. Our verification portal allows any university to instantly verify the authenticity of a student's transcript.
              </p>
            </div>
            <div className="flex-1 w-full bg-background-light rounded-3xl p-12 border border-border shadow-inner flex justify-center items-center">
               <div className="w-full h-80 bg-gray-900 rounded-xl shadow-2xl overflow-hidden p-6 font-mono text-sm text-green-400">
                 <div className="opacity-50 mb-2">{`// Ledger Entry Generator`}</div>
                 <div>{`{`}</div>
                 <div className="pl-4">{`"hash": "8f4e2...a9b",`}</div>
                 <div className="pl-4">{`"previous_hash": "3c7d1...b2a",`}</div>
                 <div className="pl-4">{`"payload": {`}</div>
                 <div className="pl-8">{`"event": "GradeAssigned",`}</div>
                 <div className="pl-8">{`"studentId": "STD-9821"`}</div>
                 <div className="pl-4">{`}`}</div>
                 <div>{`}`}</div>
                 <div className="mt-4 animate-pulse">Hashing complete. Linked to chain...</div>
               </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
