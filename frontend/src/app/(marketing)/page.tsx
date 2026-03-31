import Link from "next/link";
import { GraduationCap, LineChart, Link as LinkIcon, Lock, BarChart3, Users, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-primary-dark pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden text-white">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary rounded-full blur-[120px] opacity-70 animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent rounded-full blur-[100px] opacity-50"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 md:px-6 flex flex-col items-center text-center">

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight tracking-tight animate-slide-up">
            Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-white">School Management</span><br/> Meets Advanced Analytics
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-10 max-w-3xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Unify academic administration, predictably forecast student trajectories via machine learning, and secure transcripts with cryptographic ledger technology.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href="/login" className="flex items-center gap-2 bg-accent hover:bg-white hover:text-primary-dark text-white shadow-[0_0_20px_rgba(0,168,232,0.4)] px-8 py-4 rounded-button font-bold transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(0,168,232,0.6)]">
              Access Dashboard <ArrowRight size={20} />
            </Link>
            <Link href="/verify" className="bg-white/10 backdrop-blur-md border border-white/30 hover:bg-white/20 text-white px-8 py-4 rounded-button font-bold transition-all duration-300 transform hover:-translate-y-1">
              Ledger Verification Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Abstract Dashboard Showcase */}
      <section className="relative z-20 -mt-16 md:-mt-24 px-4 md:px-6 mx-auto max-w-[1000px] animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="bg-white/90 backdrop-blur-2xl border border-white/40 shadow-2xl rounded-2xl h-80 md:h-[500px] flex items-center justify-center text-text-muted overflow-hidden relative">
          <div className="absolute top-0 w-full h-12 bg-background-muted border-b border-border flex items-center px-4 gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
          </div>
          <div className="mt-12 p-8 grid grid-cols-3 gap-6 w-full h-full">
            <div className="col-span-2 bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl border border-primary/10 flex flex-col p-6 shadow-inner">
               <div className="h-4 w-1/3 bg-background-muted rounded mb-4"></div>
               <div className="flex-1 border-b border-dashed border-primary/20 flex items-end pb-4 gap-4">
                  <div className="w-12 bg-primary/40 rounded-t h-[40%] transition-all hover:h-[45%]"></div>
                  <div className="w-12 bg-primary/60 rounded-t h-[60%] transition-all hover:h-[65%]"></div>
                  <div className="w-12 bg-primary/80 rounded-t h-[90%] transition-all hover:h-[95%]"></div>
                  <div className="w-12 bg-primary rounded-t h-[70%] shadow-lg scale-105"></div>
               </div>
            </div>
            <div className="space-y-6">
               <div className="bg-white rounded-xl shadow-card border border-border h-32 p-4 flex flex-col justify-between">
                 <div className="flex items-center justify-between">
                   <div className="h-3 w-1/2 bg-background-muted rounded"></div>
                   <LineChart className="text-green-500" size={20} />
                 </div>
                 <div className="h-8 w-3/4 bg-green-50 rounded border border-green-100"></div>
               </div>
               <div className="bg-white rounded-xl shadow-card border border-border h-32 p-4 flex flex-col justify-between">
                 <div className="flex items-center justify-between">
                   <div className="h-3 w-1/2 bg-background-muted rounded"></div>
                   <BarChart3 className="text-purple-500" size={20} />
                 </div>
                 <div className="h-8 w-2/3 bg-purple-50 rounded border border-purple-100"></div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-background-light">
        <div className="mx-auto max-w-[1200px] px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-accent font-bold tracking-wider uppercase mb-2">Next-Gen Modules</h2>
            <h3 className="text-4xl font-extrabold text-text-primary">A Comprehensive Ecosystem</h3>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <GraduationCap size={32} />, title: "Intelligent SIS", desc: "Full student lifecycle management, attendance, and dynamic behavioral flagging." },
              { icon: <LineChart size={32} />, title: "Predictability Index", desc: "Machine-learning driven PCI identifies granular academic volatility and downward momentum." },
              { icon: <LinkIcon size={32} />, title: "Subject Influence Map", desc: "Chart cascading dependency graphs between disparate subjects in real time." },
              { icon: <Lock size={32} />, title: "Secure Ledger SATL", desc: "Tamper-evident, cryptographically hashed academic records mapped chronologically." },
              { icon: <BarChart3 size={32} />, title: "RATNE Trajectory", desc: "Relative Academic Trajectory Normalization Engine for assessing learning stability." },
              { icon: <Users size={32} />, title: "Role-Based Access", desc: "Hardened granular security models for Admins, Teachers, Parents, and Students." },
            ].map((f, i) => (
              <div key={f.title} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-border/50 group">
                <div className="text-primary mb-6 bg-primary/5 w-16 h-16 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white group-hover:scale-110 transition-all duration-300">
                  {f.icon}
                </div>
                <h4 className="font-bold text-xl text-text-primary mb-3">{f.title}</h4>
                <p className="text-text-secondary leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 relative overflow-hidden bg-primary text-white">
        <div className="absolute top-0 right-0 w-full h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle at right, #ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        <div className="relative mx-auto max-w-[800px] px-4 md:px-6 text-center z-10">
          <h2 className="text-4xl font-extrabold mb-6">Transition to the Future of Education</h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Ready to deploy the most advanced student information system on the market?
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/contact" className="bg-white text-primary px-10 py-4 rounded-button font-bold flex items-center justify-center hover:shadow-2xl hover:bg-gray-50 transition-all duration-300 transform hover:-translate-y-1">
              Contact Sales
            </Link>
            <Link href="/login" className="bg-transparent border-2 border-white/50 hover:bg-white/10 hover:border-white px-10 py-4 rounded-button font-bold transition-all duration-300">
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
