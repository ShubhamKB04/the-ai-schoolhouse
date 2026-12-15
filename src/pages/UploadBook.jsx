// import { useState } from "react";
// import toast from "react-hot-toast";
// import { UploadCloud, RotateCcw } from "lucide-react";
// import { useAuth } from "../hooks/useAuth.js";
// import FileDropZone from "../components/upload/FileDropZone.jsx";
// import FilePreview from "../components/upload/FilePreview.jsx";
// import UploadProgress from "../components/upload/UploadProgress.jsx";
// import { validateFile } from "../utils/validateFile.js";
// import { formatFileSize } from "../utils/formatFileSize.js";
// import { uploadBook } from "../services/bookService.js";

// function UploadBook() {
//   const { token } = useAuth();

//   const [selectedFile, setSelectedFile] = useState(null);
//   const [title, setTitle] = useState("");
//   const [validationError, setValidationError] = useState("");
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [uploadStatus, setUploadStatus] = useState("idle");
//   const [serverError, setServerError] = useState("");
//   const [uploadedBook, setUploadedBook] = useState(null);

//   const isUploading = uploadStatus === "uploading";

//   const deriveTitleFromName = (fileName) => {
//     const dotIndex = fileName.lastIndexOf(".");
//     return dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
//   };

//   const handleFileSelect = (file) => {
//     const result = validateFile(file);

//     setUploadedBook(null);
//     setUploadStatus("idle");
//     setUploadProgress(0);
//     setServerError("");

//     if (!result.isValid) {
//       setSelectedFile(null);
//       setValidationError(result.error);
//       toast.error(result.error);
//       return;
//     }

//     setSelectedFile(file);
//     setValidationError("");
//     setTitle((prev) => (prev ? prev : deriveTitleFromName(file.name)));
//   };

//   const handleRemove = () => {
//     setSelectedFile(null);
//     setValidationError("");
//     setUploadProgress(0);
//     setUploadStatus("idle");
//     setServerError("");
//     setTitle("");
//   };

//   const handleUpload = async () => {
//     if (!selectedFile || validationError || isUploading) return;

//     if (!token) {
//       setServerError("Your session has expired. Please log in again.");
//       toast.error("Your session has expired. Please log in again.");
//       return;
//     }

//     setUploadStatus("uploading");
//     setUploadProgress(0);
//     setServerError("");

//     try {
//       const data = await uploadBook(selectedFile, title, token, (percent) => {
//         setUploadProgress(percent);
//       });

//       setUploadStatus("success");
//       setUploadedBook(data.book);
//       toast.success("Textbook uploaded successfully");
//       setSelectedFile(null);
//       setTitle("");
//     } catch (error) {
//       setUploadStatus("error");
//       const message = error.message || "Unable to upload textbook";
//       setServerError(message);
//       toast.error(message);
//     }
//   };

//   const handleUploadAnother = () => {
//     setUploadedBook(null);
//     setUploadStatus("idle");
//     setUploadProgress(0);
//     setServerError("");
//   };

//   return (
//     <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
//       <div className="mb-8 text-center">
//         <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950">
//           <UploadCloud className="h-6 w-6 text-amber-50" aria-hidden="true" />
//         </span>
//         <h1 className="text-2xl font-bold text-stone-900">
//           Upload Your Textbook
//         </h1>
//         <p className="mt-1 text-sm text-stone-600">
//           Add a PDF, DOCX, or TXT file to begin building your AI-powered study
//           space.
//         </p>
//       </div>

//       {uploadedBook ? (
//         <div className="rounded-2xl border border-amber-200 bg-orange-50 p-6">
//           <h2 className="text-lg font-semibold text-stone-900">
//             Textbook uploaded successfully
//           </h2>

//           <dl className="mt-4 space-y-2 text-sm">
//             <div className="flex justify-between gap-4">
//               <dt className="text-stone-600">Title</dt>
//               <dd className="truncate font-medium text-stone-900">
//                 {uploadedBook.title}
//               </dd>
//             </div>
//             <div className="flex justify-between gap-4">
//               <dt className="text-stone-600">File</dt>
//               <dd className="truncate font-medium text-stone-900">
//                 {uploadedBook.originalFileName}
//               </dd>
//             </div>
//             <div className="flex justify-between gap-4">
//               <dt className="text-stone-600">Type</dt>
//               <dd className="font-medium uppercase text-stone-900">
//                 {uploadedBook.fileType}
//               </dd>
//             </div>
//             <div className="flex justify-between gap-4">
//               <dt className="text-stone-600">Size</dt>
//               <dd className="font-medium text-stone-900">
//                 {formatFileSize(uploadedBook.fileSize)}
//               </dd>
//             </div>
//             <div className="flex justify-between gap-4">
//               <dt className="text-stone-600">Status</dt>
//               <dd className="font-medium capitalize text-stone-900">
//                 {uploadedBook.processingStatus}
//               </dd>
//             </div>
//           </dl>

//           <button
//             type="button"
//             onClick={handleUploadAnother}
//             className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
//           >
//             <RotateCcw className="h-4 w-4" aria-hidden="true" />
//             Upload Another Textbook
//           </button>
//         </div>
//       ) : (
//         <div className="space-y-5">
//           {!selectedFile && (
//             <FileDropZone
//               onFileSelect={handleFileSelect}
//               disabled={isUploading}
//               error={validationError}
//             />
//           )}

//           {selectedFile && (
//             <FilePreview
//               file={selectedFile}
//               onRemove={handleRemove}
//               disabled={isUploading}
//               validationError={validationError}
//             />
//           )}

//           {selectedFile && (
//             <div>
//               <label
//                 htmlFor="title"
//                 className="mb-1 block text-sm font-medium text-stone-700"
//               >
//                 Book title
//               </label>
//               <input
//                 id="title"
//                 type="text"
//                 value={title}
//                 onChange={(e) => setTitle(e.target.value)}
//                 disabled={isUploading}
//                 placeholder="Example: Operating Systems Notes"
//                 className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700 disabled:opacity-60"
//               />
//               <p className="mt-1 text-xs text-stone-600">
//                 Leave blank to use the filename as the title.
//               </p>
//             </div>
//           )}

//           <UploadProgress
//             progress={uploadProgress}
//             status={uploadStatus}
//             fileName={selectedFile?.name}
//           />

//           {serverError && (
//             <p
//               role="alert"
//               aria-live="assertive"
//               className="text-sm text-red-600"
//             >
//               {serverError}
//             </p>
//           )}

//           <button
//             type="button"
//             onClick={handleUpload}
//             disabled={!selectedFile || Boolean(validationError) || isUploading}
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
//           >
//             <UploadCloud className="h-4 w-4" aria-hidden="true" />
//             Upload Textbook
//           </button>

//           <p className="text-center text-xs text-stone-600">
//             PDF, DOCX, or TXT — maximum 10 MB
//           </p>
//         </div>
//       )}
//     </div>
//   );
// }

// export default UploadBook;











import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UploadCloud, RotateCcw, BookOpen } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import FileDropZone from "../components/upload/FileDropZone.jsx";
import FilePreview from "../components/upload/FilePreview.jsx";
import UploadProgress from "../components/upload/UploadProgress.jsx";
import { validateFile } from "../utils/validateFile.js";
import { formatFileSize } from "../utils/formatFileSize.js";
import { uploadBook } from "../services/bookService.js";

function UploadBook() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState("");
  const [validationError, setValidationError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("idle");
  const [serverError, setServerError] = useState("");
  const [uploadedBook, setUploadedBook] = useState(null);

  const isUploading = uploadStatus === "uploading";

  const deriveTitleFromName = (fileName) => {
    const dotIndex = fileName.lastIndexOf(".");
    return dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
  };

  const handleFileSelect = (file) => {
    const result = validateFile(file);

    setUploadedBook(null);
    setUploadStatus("idle");
    setUploadProgress(0);
    setServerError("");

    if (!result.isValid) {
      setSelectedFile(null);
      setValidationError(result.error);
      toast.error(result.error);
      return;
    }

    setSelectedFile(file);
    setValidationError("");
    setTitle((prev) => (prev ? prev : deriveTitleFromName(file.name)));
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setValidationError("");
    setUploadProgress(0);
    setUploadStatus("idle");
    setServerError("");
    setTitle("");
  };

  const handleUpload = async () => {
    if (!selectedFile || validationError || isUploading) return;

    if (!token) {
      setServerError("Your session has expired. Please log in again.");
      toast.error("Your session has expired. Please log in again.");
      return;
    }

    setUploadStatus("uploading");
    setUploadProgress(0);
    setServerError("");

    try {
      const data = await uploadBook(selectedFile, title, token, (percent) => {
        setUploadProgress(percent);
      });

      setUploadStatus("success");
      setUploadedBook(data.book);
      toast.success("Textbook uploaded successfully");
      setSelectedFile(null);
      setTitle("");
    } catch (error) {
      setUploadStatus("error");
      const message = error.message || "Unable to upload textbook";
      setServerError(message);
      toast.error(message);
    }
  };

  const handleUploadAnother = () => {
    setUploadedBook(null);
    setUploadStatus("idle");
    setUploadProgress(0);
    setServerError("");
  };

  const handleGoToStudyRoom = () => {
    if (uploadedBook?._id) {
      navigate(`/study-room/${uploadedBook._id}`);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950">
          <UploadCloud className="h-6 w-6 text-amber-50" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold text-stone-900">
          Upload Your Textbook
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Add a PDF, DOCX, or TXT file to begin building your AI-powered study
          space.
        </p>
      </div>

      {uploadedBook ? (
        <div className="rounded-2xl border border-amber-200 bg-orange-50 p-6">
          <h2 className="text-lg font-semibold text-stone-900">
            Textbook uploaded successfully
          </h2>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-stone-600">Title</dt>
              <dd className="truncate font-medium text-stone-900">
                {uploadedBook.title}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-600">File</dt>
              <dd className="truncate font-medium text-stone-900">
                {uploadedBook.originalFileName}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-600">Type</dt>
              <dd className="font-medium uppercase text-stone-900">
                {uploadedBook.fileType}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-600">Size</dt>
              <dd className="font-medium text-stone-900">
                {formatFileSize(uploadedBook.fileSize)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-600">Status</dt>
              <dd className="font-medium capitalize text-stone-900">
                {uploadedBook.processingStatus}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleGoToStudyRoom}
              disabled={uploadedBook.processingStatus !== "completed"}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Go to Study Room
            </button>

            <button
              type="button"
              onClick={handleUploadAnother}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Upload Another Textbook
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {!selectedFile && (
            <FileDropZone
              onFileSelect={handleFileSelect}
              disabled={isUploading}
              error={validationError}
            />
          )}

          {selectedFile && (
            <FilePreview
              file={selectedFile}
              onRemove={handleRemove}
              disabled={isUploading}
              validationError={validationError}
            />
          )}

          {selectedFile && (
            <div>
              <label
                htmlFor="title"
                className="mb-1 block text-sm font-medium text-stone-700"
              >
                Book title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isUploading}
                placeholder="Example: Operating Systems Notes"
                className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700 disabled:opacity-60"
              />
              <p className="mt-1 text-xs text-stone-600">
                Leave blank to use the filename as the title.
              </p>
            </div>
          )}

          <UploadProgress
            progress={uploadProgress}
            status={uploadStatus}
            fileName={selectedFile?.name}
          />

          {serverError && (
            <p
              role="alert"
              aria-live="assertive"
              className="text-sm text-red-600"
            >
              {serverError}
            </p>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || Boolean(validationError) || isUploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <UploadCloud className="h-4 w-4" aria-hidden="true" />
            Upload Textbook
          </button>

          <p className="text-center text-xs text-stone-600">
            PDF, DOCX, or TXT — maximum 10 MB
          </p>
        </div>
      )}
    </div>
  );
}

export default UploadBook;
