"use client";

import { useEffect, useState, useMemo } from 'react';
import { ArrowUp, FileText, Plus, Loader2 } from "lucide-react";
import Link from "next/link";
import Dokwait from "@/components/staf/Dokument/Dokwait";
import Doksig from "@/components/staf/Dokument/Doksig";

// --- Tipe Data ---
interface Document {
  id: number;
  title: string;
  status: string;
  createdAt: string;
}

// --- SUB-KOMPONEN ---
const StatCard = ({ title, value, change, color, chart }) => (
  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex-1">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        <div
          className={`text-xs flex items-center mt-1 ${
            color === "green"
              ? "text-green-600"
              : color === "red"
              ? "text-red-600"
              : "text-yellow-600"
          }`}
        >
          <ArrowUp className={`h-4 w-4`} />
          <span>+{change}% sejak bulan lalu</span>
        </div>
      </div>
      <div className="h-12 flex items-end gap-1">
        {chart.map((bar, i) => (
          <div
            key={i}
            className={`w-2 rounded-full ${
              color === "green"
                ? "bg-green-200"
                : color === "red"
                ? "bg-red-200"
                : "bg-yellow-200"
            }`}
            style={{ height: `${bar}%` }}
          ></div>
        ))}
      </div>
    </div>
  </div>
);

// --- MAIN PAGE COMPONENT ---
export default function StaffDashboard() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAllDocuments = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`http://localhost:3000/api/documents`);
        if (!res.ok) {
          throw new Error('Gagal mengambil data dari server.');
        }
        const data: Document[] = await res.json();
        setDocuments(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllDocuments();
  }, []);

  // Hitung statistik secara dinamis menggunakan useMemo
  const stats = useMemo(() => {
    const total = documents.length;
    const signed = documents.filter(d => d.status === 'signed').length;
    const draft = documents.filter(d => d.status === 'draft').length;
    const rejected = documents.filter(d => d.status === 'rejected').length; // Asumsi status 'rejected'

    return [
      { title: "Total Dokumen", value: total, change: 10, color: "green", chart: [70, 20, 40, 30, 40, 90] },
      { title: "Ditolak", value: rejected, change: 14, color: "red", chart: [50, 40, 30, 20, 40, 50] },
      { title: "Ditandatangani", value: signed, change: 30, color: "green", chart: [20, 30, 50, 60, 80, 75] },
      { title: "Menunggu Diproses", value: draft, change: 30, color: "yellow", chart: [40, 50, 45, 60, 70, 60] },
    ];
  }, [documents]);

  const waitingDocuments = useMemo(() => 
    documents.filter(doc => doc.status === 'draft' || doc.status === 'pending')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) // Urutkan dari terbaru
    .slice(0, 5), // Ambil 5 terbaru
  [documents]);

  const signedDocuments = useMemo(() => 
    documents.filter(doc => doc.status === 'signed')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5),
  [documents]);

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  if (error) {
    return <div className="text-red-500 text-center p-8">Error: {error}</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-blue-950 text-white rounded-2xl p-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <FileText className="w-16 h-16 opacity-20" />
          <div>
            <h1 className="text-3xl font-bold">Manajemen Dokumen</h1>
            <p className="text-blue-200 mt-1">
              Kelola dokumen internal Anda dan tinjau alur kerja.
            </p>
          </div>
        </div>
        <Link href="/staff/upload">
          <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-5 rounded-lg transition-colors">
            <Plus className="h-5 w-5" />
            <span>Unggah Dokumen</span>
          </button>
        </Link>
      </div>

      {/* Stats Section */}
      <div className="flex flex-col md:flex-row gap-6">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Recent Documents */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Dokumen Terbaru
          </h2>
          <div className="mb-4">
             {/* Kirim data yang sudah difilter sebagai props */}
            <Dokwait documents={waitingDocuments} />
          </div>
          <Doksig documents={signedDocuments} />
        </div>
      </div>
    </div>
  );
}
