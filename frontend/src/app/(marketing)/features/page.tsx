import { BookOpen, Users, Calendar, CheckCircle2, ShieldBan, LineChart } from "lucide-react";

export default function FeaturesPage() {
  const features = [
    {
      title: "Student Management",
      desc: "Comprehensive enrollment, records, and lifecycle management. Track student progress from admission to graduation with ease.",
      icon: <Users size={28} />
    },
    {
      title: "Teacher Tools",
      desc: "Advanced gradebooks, attendance tracking, and class analytics. Empower educators with real-time insights.",
      icon: <BookOpen size={28} />
    },
    {
      title: "Parent Portal",
      desc: "Secure access for parents to view grades, attendance, and securely communicate directly with the school administration.",
      icon: <ShieldBan size={28} />
    },
    {
      title: "Gradebook & Tests",
      desc: "Dynamic tests, grading rubrics, and automated reporting. Simplify evaluation with intelligent computational tools.",
      icon: <CheckCircle2 size={28} />
    },
    {
      title: "Attendance Tracking",
      desc: "Daily tracking and comprehensive reports. Identify chronic absenteeism early with automated AI alerts.",
      icon: <Calendar size={28} />
    },
    {
      title: "Academic Analytics",
      desc: "Leverage the Predictive Consistency Index (PCI) and Trajectory Normalization to discover hidden learning patterns.",
      icon: <LineChart size={28} />
    }
  ];

  return (
    <div className="min-h-screen bg-background-light py-20 animate-fade-in">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-5xl font-bold text-primary-dark mb-6 tracking-tight">Enterprise Features</h1>
          <p className="text-xl text-text-secondary">
            Everything you need to run your institution efficiently, backed by the most advanced analytics engine in education.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-8 shadow-card border border-border/50 hover:-translate-y-1 transition-transform duration-300">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                {f.icon}
              </div>
              <h2 className="text-2xl font-bold text-text-primary mb-4">{f.title}</h2>
              <p className="text-text-secondary leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
