import { CheckCircle } from "lucide-react";
import Link from "next/link";

// Tipe data untuk properti komponen
interface Document {
  id: number;
  title: string;
}
interface DoksigProps {
  documents: Document[];
}

export default function Doksig({ documents }: DoksigProps) {
  return (
    <div className="rounded-2xl border-2 border-gray-200 bg-white p-6">
      <h3 className="text-lg font-semibold text-gray-800">Sudah Ditandatangani</h3>
      <div className="mt-4 space-y-3">
        {documents.length > 0 ? (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-lg bg-green-50 p-3"
            >
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-green-500" />
                <span className="font-medium text-gray-700">{doc.title}</span>
              </div>
              <Link href={`/staff/upload/signed?docId=${doc.id}`}>
                <button className="text-sm font-semibold text-blue-950 hover:underline">
                  Lihat Detail
                </button>
              </Link>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">
            Belum ada dokumen yang ditandatangani.
          </p>
        )}
      </div>
    </div>
  );
}
