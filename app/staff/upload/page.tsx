"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { Loader2, Upload, CheckCircle, XCircle } from "lucide-react";

// --- Tipe Data untuk File Lokal dan Respons Server ---
interface FileItem {
  file: File;
  status: 'pending' | 'uploading' | 'success' | 'error';
  reason?: string; // Alasan jika gagal
}

interface UploadedFile {
  id: number;
  title: string;
  filename: string;
}
interface FailedFile {
  filename: string;
  reason: string;
}
interface UploadResponse {
  uploadBatchId: string;
  uploaded: UploadedFile[];
  failed: FailedFile[];
}

export default function UploadPage() {
  const [fileItems, setFileItems] = useState<FileItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const router = useRouter();
  
  // TAMBAHKAN INI: State baru untuk menyimpan batch ID
  const [batchId, setBatchId] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (fileItems.length + acceptedFiles.length > 5) {
        alert("Maksimal hanya 5 file PDF.");
        return;
      }
      const newFileItems: FileItem[] = acceptedFiles.map(file => ({
        file,
        status: 'pending',
      }));
      setFileItems((prev) => [...prev, ...newFileItems]);
      setIsFinished(false); 
    },
    multiple: true,
    accept: { "application/pdf": [".pdf"] },
  });
  
  const handleSaveAndUpload = async () => {
    if (fileItems.length === 0) {
      alert("Silakan pilih file terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    setIsFinished(false);

    setFileItems(prev => prev.map(item => ({ ...item, status: 'uploading' })));

    const formData = new FormData();
    fileItems.forEach((item) => {
      formData.append("documentFiles", item.file);
    });

    try {
      const res = await fetch("http://localhost:3000/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data: UploadResponse = await res.json();

      if (!res.ok) {
        throw new Error((data as any).error || "Terjadi kesalahan pada server.");
      }
      
      // TAMBAHKAN INI: Simpan batchId ke dalam state setelah fetch berhasil
      if (data.uploadBatchId) {
        setBatchId(data.uploadBatchId);
      }
      
      setFileItems(prev => prev.map(item => {
        const isSuccess = data.uploaded.some(up => up.filename === item.file.name);
        if (isSuccess) {
          return { ...item, status: 'success' };
        } else {
          const failedInfo = data.failed.find(f => f.filename === item.file.name);
          return { ...item, status: 'error', reason: failedInfo?.reason || 'Unknown error' };
        }
      }));

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Gagal terhubung ke server.";
       setFileItems(prev => prev.map(item => ({ ...item, status: 'error', reason: errorMessage })));
    } finally {
      setIsUploading(false);
      setIsFinished(true);
    }
  };

  const allFilesHaveStatus = fileItems.length > 0 && fileItems.every(f => f.status === 'success' || f.status === 'error');
  const canContinue = fileItems.some(f => f.status === 'success');

  return (
    <div className="space-y-4">
      {/* ... sisa JSX tidak berubah ... */}
      <div className="text-sm text-gray-500">
        <span>Beranda</span> /{" "}
        <span className="text-gray-800 font-medium">Upload</span>
      </div>

      <div className="bg-white rounded-2xl p-8">
        <div className="text-center">
          <h1 className="text-xl font-bold">Upload Dokumen</h1>
          <p className="text-sm text-gray-500 mt-2">
            Tambahkan dokumen Anda di sini, dan Anda dapat mengunggah maksimal 5 file.
          </p>
        </div>

        <div
          {...getRootProps()}
          className={` mt-4 w-full rounded-lg border-2 border-dashed p-12 text-center cursor-pointer transition ${
            isDragActive
              ? "border-indigo-500 bg-indigo-50"
              : "border-gray-300 bg-white"
          }`}
        >
          <input {...getInputProps()} />
          <Upload size={60} className="inline-block text-blue-950" />
          <p className="text-gray-600 mt-2">
            Seret file ke sini atau klik untuk pilih
          </p>
          <p className="text-sm text-gray-400">PDF | Max 10 MB</p>
        </div>

        {fileItems.length > 0 && (
          <div className="mt-6 space-y-3">
            {fileItems.map((f, i) => (
              <div
                key={i}
                className="border border-blue-950 rounded-lg p-3 bg-white shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{f.file.name}</span>
                  <span className="text-xs text-gray-500">
                    {(f.file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
                <div className="mt-2 h-2 bg-gray-200 rounded-full">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      f.status === 'success' ? 'bg-green-500' :
                      f.status === 'error' ? 'bg-red-500' :
                      'bg-indigo-600'
                    }`}
                    style={{ width: `${f.status === 'pending' ? 0 : 100}%` }}
                  />
                </div>

                <div className="mt-1 text-xs flex justify-between text-gray-600">
                  <span className={`flex items-center gap-1 ${f.status === 'error' ? 'text-red-600' : ''}`}>
                     {f.status === 'uploading' && <Loader2 className="h-3 w-3 animate-spin" />}
                     {f.status === 'success' && <CheckCircle className="h-3 w-3 text-green-600" />}
                     {f.status === 'error' && <XCircle className="h-3 w-3 text-red-600" />}
                     {
                       f.status === 'pending' ? "Menunggu" :
                       f.status === 'uploading' ? "Mengunggah..." :
                       f.status === 'success' ? "Selesai" :
                       `Gagal: ${f.reason}`
                     }
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!isFinished && fileItems.length > 0 && (
          <button
            onClick={handleSaveAndUpload}
            disabled={isUploading}
            className="mt-6 w-full rounded-lg bg-blue-950 py-3 text-white font-medium hover:bg-blue-800 flex items-center justify-center disabled:bg-gray-400"
          >
             {isUploading && <Loader2 className="h-5 w-5 mr-2 animate-spin" />}
            {isUploading ? "Mengunggah..." : "Unggah Semua"}
          </button>
        )}

        {/* MODIFIKASI BAGIAN INI */}
        {isFinished && canContinue && (
          <button
            onClick={() => router.push(`/staff/upload/draf?batchId=${batchId}`)}
            className="mt-6 w-full rounded-lg bg-green-600 py-3 text-white font-medium hover:bg-green-700"
          >
            Lanjutkan ke Draf
          </button>
        )}
      </div>
    </div>
  );
}