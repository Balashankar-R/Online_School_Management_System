import { Building2, GraduationCap, School } from "lucide-react";

export default function SolutionsPage() {
  const solutions = [
    {
      title: "Private Schools",
      icon: <Building2 className="w-12 h-12 text-primary" />,
      desc: "Elevate your private institution's prestige with high-end parent communication portals, secure ledger verifications for transcripts, and advanced academic analytics that guarantee student success."
    },
    {
      title: "K-12 Institutions",
      icon: <School className="w-12 h-12 text-accent" />,
      desc: "Scale your operations effortlessly. Manage thousands of students, track dense attendance records, and utilize predictive algorithms to identify at-risk students before they fall behind."
    },
    {
      title: "District Administration",
      icon: <GraduationCap className="w-12 h-12 text-purple-600" />,
      desc: "Centralize data across multiple campuses. Utilize our Trajectory Normalization Engine to compare academic efficacy across different schools within the district objectively."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-primary-dark text-white py-24">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <h1 className="text-5xl font-extrabold mb-6">Tailored Solutions</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Discover how our Enterprise SIS adapts to the unique operational and analytical needs of your educational institution.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1200px] mx-auto px-6 py-20 gap-12 grid lg:grid-cols-3">
        {solutions.map((s, idx) => (
          <div key={idx} className="flex flex-col items-center text-center p-8 bg-background-light rounded-2xl border border-border shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="mb-6 bg-white p-4 rounded-full shadow-sm">
              {s.icon}
            </div>
            <h3 className="text-2xl font-bold text-text-primary mb-4">{s.title}</h3>
            <p className="text-text-secondary leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
