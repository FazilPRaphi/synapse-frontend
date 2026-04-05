import { useState, useRef } from "react";

export default function UploadCard({ onFileChange, onUpload }) {
    const [dragOver, setDragOver] = useState(false);
    const [fileName, setFileName] = useState(null);
    const inputRef = useRef(null);

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => setDragOver(false);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            setFileName(file.name);
            // Simulate a synthetic onChange event for the parent handler
            const syntheticEvent = { target: { files: [file] } };
            onFileChange(syntheticEvent);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) setFileName(file.name);
        onFileChange(e);
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Drop Zone */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`
                    relative flex flex-col items-center justify-center gap-4
                    border-2 border-dashed rounded-2xl p-10 cursor-pointer
                    transition-all duration-300 select-none
                    ${dragOver
                        ? "drop-zone-active border-orange-400 bg-orange-50/60"
                        : fileName
                            ? "border-orange-300 bg-orange-50/30 hover:bg-orange-50/50 hover:border-orange-400"
                            : "border-slate-200 bg-white/30 hover:border-orange-300 hover:bg-orange-50/20"
                    }
                `}
            >
                {/* Hidden native input */}
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                />

                {/* Icon */}
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                    fileName ? "bg-orange-gradient shadow-orange-glow" : "bg-slate-100"
                }`}>
                    {fileName ? (
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                    )}
                </div>

                {/* Text */}
                {fileName ? (
                    <div className="text-center">
                        <p className="text-sm font-bold text-orange-600 truncate max-w-[260px]">{fileName}</p>
                        <p className="text-xs text-slate-400 mt-1">Click to change file</p>
                    </div>
                ) : (
                    <div className="text-center">
                        <p className="text-sm font-semibold text-slate-700">
                            Drop your image here, or{" "}
                            <span className="text-orange-500 underline underline-offset-2">browse</span>
                        </p>
                        <p className="text-xs text-slate-400 mt-1">Supports JPG, PNG, WEBP · Up to 10MB</p>
                    </div>
                )}

                {/* Drag overlay hint */}
                {dragOver && (
                    <div className="absolute inset-0 rounded-2xl flex items-center justify-center pointer-events-none">
                        <span className="text-sm font-bold text-orange-500 animate-pulse">Release to upload ✦</span>
                    </div>
                )}
            </div>

            {/* Upload Button */}
            <button
                id="upload-btn"
                onClick={onUpload}
                className="btn-primary flex items-center justify-center gap-2"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
                Process Intelligence
            </button>
        </div>
    );
}