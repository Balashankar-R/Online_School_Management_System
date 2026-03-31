export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-16 md:px-6">
      <h1 className="text-h1 font-bold text-text-primary mb-6">Resources</h1>
      <ul className="space-y-4 text-text-secondary">
        <li><a href="#" className="text-primary hover:underline">Blog</a></li>
        <li><a href="#" className="text-primary hover:underline">Case Studies</a></li>
        <li><a href="#" className="text-primary hover:underline">Documentation</a></li>
      </ul>
    </div>
  );
}
