export default function UploadCard({ onFileChange, onUpload }) {
    return (
        <div className="p-4 border rounded">
            <input type="file" onChange={onFileChange} />
            <button onClick={onUpload} className="ml-2 bg-green-500 text-white px-4 py-1 rounded">
                Upload
            </button>
        </div>
    );
}