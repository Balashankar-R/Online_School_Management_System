import Link from "next/link";

const columns = [
  {
    title: "Products",
    links: [
      { href: "/product", label: "Academic Management" },
      { href: "/product#sis", label: "Student Information" },
      { href: "/product#analytics", label: "Analytics & Reporting" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { href: "/solutions", label: "Private Schools" },
      { href: "/solutions", label: "K-12 Institutions" },
      { href: "/solutions", label: "District Administration" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/resources", label: "Blog" },
      { href: "/resources", label: "Case Studies" },
      { href: "/resources", label: "Documentation" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Login" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-background-muted border-t border-border">
      <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="font-semibold text-text-primary mb-4">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map(({ href, label }) => (
                  <li key={label}>
                    <Link href={href} className="text-text-secondary hover:text-primary transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-text-muted">
          <span>© {new Date().getFullYear()} Blue Sky. All rights reserved.</span>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-primary">Privacy</Link>
            <Link href="#" className="hover:text-primary">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
