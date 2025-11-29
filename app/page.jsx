"use client";
import React from 'react';
// FIX: Use correct relative import path instead of alias, and mind filename case sensitivity.
import ProteinAnalyticsDashboard from '../components/ProteinAnalyticsDashboard'; 

export default function Page() {
  // Rendering the main dashboard component. All state and fetch logic are handled inside it.
  return (
    <ProteinAnalyticsDashboard />
  );
}