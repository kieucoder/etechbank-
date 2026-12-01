import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  UploadCloud,
  FileText,
  FileSpreadsheet,
  FileArchive,
  Globe,
  LockOpen,
  Lock,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export type SecurityTier = 'pub' | 'cond' | 'sec';

export interface UploadedDocumentData {
  id: string;
  name: string;
  fileName: string;
  fileSize: string;
  ext: 'pdf' | 'xls' | 'docx' | 'zip' | 'enc';
  tier: SecurityTier;
  desc: string;
  uploadedAt: string;
}

export interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess?: (doc: UploadedDocumentData) => void;
  roomCode?: string;
}

/**
 * UploadDocumentModal - Modal Tải tài liệu lên phòng trao đổi
 * Nền tảng eTechbank - CASIC Hub
 * Công nghệ: React + Tailwind CSS + lucide-react
 */
export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen = true,
  onClose,
  onUploadSuccess,
  roomCode = 'CH-0031'
}) => {
  // Trạng thái tệp được chọn
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    sizeFormatted: string;
    rawSize: number;
    ext: string;
  } | null>({
    name: 'Phu_luc_huong_dan_pha_che_chitosan.pdf',
    sizeFormatted: '2.4 MB',
    rawSize: 2457600,
    ext: 'pdf'
  });

  // Trạng thái kéo thả
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Form Fields
  const [docTitle, setDocTitle] = useState<string>('Hướng dẫn pha chế dịch chitosan & thông số nhúng xoài');
  const [securityTier, setSecurityTier] = useState<SecurityTier>('cond');
  const [description, setDescription] = useState<string>(
    'Tài liệu hướng dẫn chi tiết tỷ lệ pha 1:20 với nước cất vô trùng, thời gian nhúng 30 giây và nhiệt độ bảo quản lạnh 12°C.'
  );

  // Trạng thái đang tải lên (Loading Spinner)
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tự động đóng modal khi nhấn ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUploading) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isUploading, onClose]);

  if (!isOpen) return null;

  // Xử lý định dạng dung lượng file
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  // Trích xuất phần mở rộng file
  const getFileExtension = (filename: string): string => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
  };

  // Xử lý khi chọn file (qua input hoặc drag & drop)
  const handleProcessFile = (file: File) => {
    setErrorMessage(null);

    // Giới hạn 50MB
    const maxSizeBytes = 50 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setErrorMessage('Dung lượng tệp vượt quá 50MB. Vui lòng nén hoặc chọn tệp nhỏ hơn.');
      return;
    }

    const ext = getFileExtension(file.name);
    const validExts = ['pdf', 'docx', 'doc', 'xlsx', 'xls', 'zip', 'rar'];
    if (!validExts.includes(ext)) {
      setErrorMessage('Định dạng tệp không được hỗ trợ. Vui lòng tải lên PDF, DOCX, XLSX hoặc ZIP.');
      return;
    }

    const sizeFormatted = formatFileSize(file.size);
    setSelectedFile({
      name: file.name,
      sizeFormatted,
      rawSize: file.size,
      ext
    });

    // Tự động gợi ý tên tài liệu thân thiện
    const friendlyName = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!docTitle || docTitle === 'Hướng dẫn pha chế dịch chitosan & thông số nhúng xoài') {
      setDocTitle(friendlyName.charAt(0).toUpperCase() + friendlyName.slice(1));
    }
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFile(e.target.files[0]);
    }
  };

  // Nút xóa chọn lại file
  const handleRemoveFile = () => {
    setSelectedFile(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit Upload
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setErrorMessage('Vui lòng chọn hoặc kéo thả tệp tin cần tải lên.');
      return;
    }

    if (!docTitle.trim()) {
      setErrorMessage('Vui lòng nhập tên tài liệu hiển thị.');
      return;
    }

    // Bắt đầu hiệu ứng loading spinner mô phỏng tải lên
    setIsUploading(true);
    setErrorMessage(null);

    setTimeout(() => {
      setIsUploading(false);
      const newDoc: UploadedDocumentData = {
        id: `doc_${Date.now()}`,
        name: docTitle.trim(),
        fileName: selectedFile.name,
        fileSize: selectedFile.sizeFormatted,
        ext: selectedFile.ext.includes('xls') ? 'xls' : selectedFile.ext.includes('zip') ? 'zip' : 'pdf',
        tier: securityTier,
        desc: description.trim(),
        uploadedAt: 'Vừa xong'
      };

      onUploadSuccess?.(newDoc);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      
      {/* Container Modal (max-w-2xl, bo góc rounded-xl, nền trắng) */}
      <div
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden transform transition-all duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-headline"
      >
        
        {/* ==================================================== */}
        {/* 1. HEADER: TIÊU ĐỀ & NÚT ĐÓNG X                     */}
        {/* ==================================================== */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0F4C81] flex items-center justify-center font-bold">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 id="modal-headline" className="text-lg font-bold text-gray-900 leading-snug">
                Tải tài liệu lên phòng trao đổi
              </h2>
              <p className="text-xs text-gray-500">
                Phòng trao đổi cơ hội <strong>{roomCode}</strong> · ĐH Cần Thơ & HTX Xoài Cao Lãnh
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ==================================================== */}
        {/* FORM CHÍNH                                           */}
        {/* ==================================================== */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Thông báo lỗi nếu có */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ================================================== */}
          {/* 2. KHU VỰC CHỌN FILE (DROPZONE - QUAN TRỌNG NHẤT)   */}
          {/* ================================================== */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              Tệp tài liệu đính kèm <span className="text-red-500">*</span>
            </label>

            {/* TRẠNG THÁI 1: CHƯA CÓ FILE (DROPZONE KÉO THẢ) */}
            {!selectedFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
                  isDragging
                    ? 'border-[#0F4C81] bg-blue-50/70 ring-4 ring-[#0F4C81]/10'
                    : 'border-gray-300 bg-gray-50/90 hover:bg-gray-100/70 hover:border-gray-400'
                }`}
              >
                {/* Input ẩn */}
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileInputChange}
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.zip,.rar"
                  className="hidden"
                />

                {/* Icon UploadCloud lớn màu xám */}
                <div className="w-14 h-14 rounded-full bg-white shadow-2xs border border-gray-200 flex items-center justify-center text-gray-400 mb-3 transition-transform group-hover:scale-105">
                  <UploadCloud className="w-8 h-8 text-gray-400" />
                </div>

                {/* Dòng text chính */}
                <p className="text-sm text-gray-700 font-medium">
                  Kéo thả tệp vào đây hoặc{' '}
                  <span className="text-[#0F4C81] font-semibold underline decoration-2 underline-offset-2 hover:text-[#0B3A66]">
                    Chọn tệp từ máy tính
                  </span>
                </p>

                {/* Dòng text phụ */}
                <p className="text-xs text-gray-400 mt-1.5">
                  Hỗ trợ định dạng PDF, DOCX, XLSX, ZIP. Tối đa 50MB.
                </p>
              </div>
            ) : (
              /* TRẠNG THÁI 2: ĐÃ CHỌN FILE THÀNH CÔNG (HIỂN THỊ THÔNG TIN FILE + NÚT XÓA) */
              <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-4 flex items-center justify-between gap-4 transition-all">
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Icon File sinh động theo định dạng */}
                  <div className="w-11 h-11 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0 border border-red-200 shadow-2xs">
                    {selectedFile.ext.includes('xls') ? (
                      <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                    ) : selectedFile.ext.includes('zip') ? (
                      <FileArchive className="w-6 h-6 text-amber-600" />
                    ) : (
                      <FileText className="w-6 h-6 text-red-600" />
                    )}
                  </div>

                  {/* Thông tin tên file & dung lượng */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 truncate">
                        {selectedFile.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Sẵn sàng
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Dung lượng: <strong className="font-semibold text-gray-700">{selectedFile.sizeFormatted}</strong>
                    </p>
                  </div>
                </div>

                {/* Nút X nhỏ xóa chọn lại */}
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  disabled={isUploading}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Hủy chọn tệp này để chọn tệp khác"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* ================================================== */}
          {/* 3. KHU VỰC CẤU HÌNH TÀI LIỆU (BÊN DƯỚI DROPZONE)    */}
          {/* ================================================== */}
          <div className="space-y-4 pt-1 border-t border-gray-100">
            
            {/* Tên tài liệu hiển thị */}
            <div>
              <label htmlFor="docNameInput" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Tên tài liệu hiển thị trong phòng <span className="text-red-500">*</span>
              </label>
              <input
                id="docNameInput"
                type="text"
                required
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="VD: Hướng dẫn pha chế dịch chitosan..."
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] transition-all"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Tên hiển thị trực quan cho các bên đối tác và CASIC Hub trong phòng trao đổi.
              </p>
            </div>

            {/* Lớp bảo mật (Dropdown Select với icon đi kèm) */}
            <div>
              <label htmlFor="securitySelect" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Phân quyền lớp bảo mật <span className="text-red-500">*</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Lựa chọn 1: Globe Công khai */}
                <label
                  className={`border rounded-lg p-3 flex flex-col justify-between cursor-pointer transition-all ${
                    securityTier === 'pub'
                      ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-200'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                      <Globe className="w-4 h-4 text-emerald-600" />
                      Công khai
                    </span>
                    <input
                      type="radio"
                      name="securityTierRadio"
                      value="pub"
                      checked={securityTier === 'pub'}
                      onChange={() => setSecurityTier('pub')}
                      className="text-[#0F4C81] focus:ring-[#0F4C81]"
                    />
                  </div>
                  <p className="text-[11px] text-gray-500 leading-snug">
                    Ai cũng có thể xem và tải về tự do.
                  </p>
                </label>

                {/* Lựa chọn 2: LockOpen Có điều kiện (Chỉ sau khi ký NDA) */}
                <label
                  className={`border rounded-lg p-3 flex flex-col justify-between cursor-pointer transition-all ${
                    securityTier === 'cond'
                      ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-200'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                      <LockOpen className="w-4 h-4 text-amber-600" />
                      Có điều kiện
                    </span>
                    <input
                      type="radio"
                      name="securityTierRadio"
                      value="cond"
                      checked={securityTier === 'cond'}
                      onChange={() => setSecurityTier('cond')}
                      className="text-[#0F4C81] focus:ring-[#0F4C81]"
                    />
                  </div>
                  <p className="text-[11px] text-gray-500 leading-snug">
                    Chỉ mở khóa sau khi đôi bên ký kết Thỏa thuận NDA.
                  </p>
                </label>

                {/* Lựa chọn 3: Lock Bảo mật (Tối mật) */}
                <label
                  className={`border rounded-lg p-3 flex flex-col justify-between cursor-pointer transition-all ${
                    securityTier === 'sec'
                      ? 'border-red-500 bg-red-50/50 ring-2 ring-red-200'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                      <Lock className="w-4 h-4 text-red-600" />
                      Bảo mật (Tối mật)
                    </span>
                    <input
                      type="radio"
                      name="securityTierRadio"
                      value="sec"
                      checked={securityTier === 'sec'}
                      onChange={() => setSecurityTier('sec')}
                      className="text-[#0F4C81] focus:ring-[#0F4C81]"
                    />
                  </div>
                  <p className="text-[11px] text-gray-500 leading-snug">
                    Mã hóa khóa kép, chỉ mở tại phòng đàm phán chính thức.
                  </p>
                </label>
              </div>
            </div>

            {/* Mô tả tóm tắt nội dung (Textarea rows={3}) */}
            <div>
              <label htmlFor="docDescTextarea" className="block text-xs font-semibold text-gray-700 mb-1.5">
                Mô tả tóm tắt nội dung tài liệu
              </label>
              <textarea
                id="docDescTextarea"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nhập mô tả ngắn gọn về nội dung tệp..."
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] transition-all resize-none"
              />
            </div>

          </div>

          {/* ================================================== */}
          {/* 4. FOOTER: NÚT BẤM (HỦY BỎ & TẢI LÊN CÓ LOADING)   */}
          {/* ================================================== */}
          <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              Hủy bỏ
            </button>

            <button
              type="submit"
              disabled={isUploading || !selectedFile}
              className="px-6 py-2.5 rounded-lg bg-[#0F4C81] hover:bg-[#0B3A66] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-xs hover:shadow transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Đang tải tệp lên server...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Tải lên</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
};

export default UploadDocumentModal;
