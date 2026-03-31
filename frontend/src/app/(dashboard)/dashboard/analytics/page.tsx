"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

export default function AnalyticsDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-h3 font-bold text-text-primary">Academic Analytics</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/dashboard/analytics/trajectory">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-t-4 border-t-accent">
            <h2 className="font-semibold text-text-primary">Student Trajectory (RATNE)</h2>
            <p className="text-sm text-text-secondary mt-2">Evaluate momentum, stability, recovery, and ceiling properties over time.</p>
          </Card>
        </Link>
        <Link href="/dashboard/analytics/predictability">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-t-4 border-t-red-500">
            <h2 className="font-semibold text-text-primary">Predictability Index (PCI)</h2>
            <p className="text-sm text-text-secondary mt-2">Monitor academic volatility and flag high-risk downward trends.</p>
          </Card>
        </Link>
        <Link href="/dashboard/analytics/subject-influence">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-t-4 border-t-primary">
            <h2 className="font-semibold text-text-primary">Subject Influence Map</h2>
            <p className="text-sm text-text-secondary mt-2">Discover correlation and cascading dependency graphs between disparate subjects.</p>
          </Card>
        </Link>
        <Link href="/dashboard/analytics/learning-stability">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-t-4 border-t-green-500">
            <h2 className="font-semibold text-text-primary">Learning Stability Monitor</h2>
            <p className="text-sm text-text-secondary mt-2">Interactive real-time longitudinal tracking of an individual student's pacing and variance.</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
