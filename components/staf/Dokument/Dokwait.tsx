import { Clock } from "lucide-react";
import Link from "next/link";

// Tipe data untuk properti komponen
interface Document {
  id: number;
  title: string;
}

interface DokwaitProps {
  documents: Document[];
}

export default function Dokwait({ documents }: DokwaitProps) {
  return (
    <div className="rounded-2xl border-2 border-gray-200 bg-white p-6">
      <h3 className="text-lg font-semibold text-gray-800">Menunggu Diproses</h3>
      <div className="mt-4 space-y-3">
        {documents.length > 0 ? (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-lg bg-yellow-50 p-3"
            >
              <div className="flex items-center gap-3">
                <Clock className="h-6 w-6 text-yellow-500" />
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
            Tidak ada dokumen yang sedang menunggu proses.
          </p>
        )}
      </div>
    </div>
  );
}
