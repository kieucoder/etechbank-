import React, { useState } from 'react';

export interface ServiceItem {
  id: string;
  name: string;
  provider: string;
  accessType: string;
  estimatedCost: string;
  verified: boolean;
  coverColor: string;
  category: string;
}

export interface ServiceFormData {
  contactName: string;
  phone: string;
  email: string;
  organization: string;
  quantity: string;
  startDate: string;
  endDate: string;
  purpose: string;
  requireNda: boolean;
  agreeTerms: boolean;
}

export interface AttachedFile {
  name: string;
  size: string;
}

export interface ServiceRequestFormProps {
  initialService?: ServiceItem;
  onSubmitSuccess?: (payload: {
    service: ServiceItem;
    requestData: ServiceFormData;
    files: AttachedFile[];
  }) => void;
  onCancel?: () => void;
}

const DEFAULT_SERVICE: ServiceItem = {
  id: 'SRV-001',
  name: 'Kính hiển vi điện tử quét (SEM) - Model JSM-IT200',
  provider: 'Phòng thí nghiệm Trọng điểm, Trường Đại học Cần Thơ',
  accessType: 'Phòng thí nghiệm / Đo mẫu dịch vụ',
  estimatedCost: 'Từ 1.200.000 đ / mẫu',
  verified: true,
  coverColor: 'from-blue-800 to-indigo-950',
  category: 'Thiết bị đo lường & Phân tích vi cấu trúc'
};

/**
 * Component Trang 'Gửi yêu cầu Dịch vụ / Thiết bị KH&CN'
 * Nền tảng eTechbank - CASIC Hub
 * Công nghệ: React + TypeScript + Tailwind CSS
 */
export const ServiceRequestForm: React.FC<ServiceRequestFormProps> = ({
  initialService = DEFAULT_SERVICE,
  onSubmitSuccess,
  onCancel
}) => {
  // Trạng thái Form
  const [formData, setFormData] = useState<ServiceFormData>({
    contactName: 'TS. Nguyễn Văn A',
    phone: '0918 234 567',
    email: 'nguyenvana@ctu.edu.vn',
    organization: 'Khoa Công nghệ Nông nghiệp - ĐH Cần Thơ',
    quantity: '5 mẫu vật liệu nano hữu cơ',
    startDate: '2026-11-05',
    endDate: '2026-11-12',
    purpose:
      'Cần chụp ảnh SEM bề mặt màng sinh học chitosan ở độ phóng đại 10.000x và 30.000x để đánh giá kích thước hạt nano và độ đồng đều cấu trúc xốp phục vụ đề tài nghiên cứu bảo quản nông sản.',
    requireNda: true,
    agreeTerms: true
  });

  // Danh sách tệp đính kèm
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([
    { name: 'De_cuong_yeu_cau_do_mau_SEM.pdf', size: '1.4 MB' }
  ]);

  // Trạng thái kéo thả tệp
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Thông báo toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Trạng thái đang gửi
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Xử lý kéo thả upload file
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray: AttachedFile[] = Array.from(e.dataTransfer.files).map((f) => ({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`
      }));
      setAttachedFiles((prev) => [...prev, ...filesArray]);
      showToast(`Đã thêm ${filesArray.length} tệp đính kèm.`);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray: AttachedFile[] = Array.from(e.target.files).map((f) => ({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`
      }));
      setAttachedFiles((prev) => [...prev, ...filesArray]);
      showToast(`Đã thêm ${filesArray.length} tệp đính kèm.`);
    }
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
    showToast('Đã xóa tệp đính kèm.');
  };

  // Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.phone.trim() || !formData.email.trim()) {
      showToast('Vui lòng điền đầy đủ các thông tin bắt buộc (*).');
      return;
    }

    if (!formData.agreeTerms) {
      showToast('Bạn cần đồng ý với Điều khoản và Chính sách bảo mật của eTechbank.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      showToast('Gửi yêu cầu dịch vụ thành công! Đơn vị cung cấp sẽ liên hệ với bạn trong 24h làm việc.');
      if (onSubmitSuccess) {
        onSubmitSuccess({
          service: initialService,
          requestData: formData,
          files: attachedFiles
        });
      }
    }, 1000);
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800 antialiased pb-20 pt-6">
      {/* Toast thông báo */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-gray-700 animate-in fade-in duration-200">
          <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center text-sm text-gray-500 mb-6 gap-2" aria-label="Breadcrumb">
          <a
            href="#res"
            onClick={(e) => {
              e.preventDefault();
              if (onCancel) onCancel();
            }}
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-[#0F4C81] hover:underline transition-colors"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Nguồn lực KH&CN</span>
          </a>

          <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <polyline points="9 18 15 12 9 6" />
          </svg>

          <span className="text-gray-900 font-semibold truncate max-w-md">
            Gửi yêu cầu dịch vụ / thiết bị
          </span>
        </nav>

        {/* Tiêu đề trang */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#0F4C81] border border-blue-100 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F4C81] animate-pulse"></span>
            Phiếu yêu cầu điện tử · eTechbank Hub
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Gửi yêu cầu Dịch vụ / Sử dụng Thiết bị
          </h1>
          <p className="text-sm text-gray-500 mt-1.5">
            Thông tin yêu cầu sẽ được chuyển giao an toàn tới đơn vị vận hành thiết bị để thẩm định khả năng đáp ứng và báo phí.
          </p>
        </div>

        {/* Bố cục 2 Cột: Cột Trái 65% - Cột Phải 35% (Stack trên Mobile) */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ==================================================== */}
          {/* CỘT TRÁI (65% ~ 8 cols): FORM NHẬP LIỆU GỒM 4 KHỐI   */}
          {/* ==================================================== */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-8">
            
            {/* -------------------------------------------------- */}
            {/* KHỐI 1: THÔNG TIN THIẾT BỊ / DỊCH VỤ (READ-ONLY)   */}
            {/* -------------------------------------------------- */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-blue-100 text-[#0F4C81] flex items-center justify-center text-xs font-bold">1</span>
                  Thông tin Thiết bị / Dịch vụ tiếp cận
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  Được khóa tự động
                </span>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-2xs font-semibold text-gray-400 uppercase tracking-wider block mb-0.5">Tên thiết bị / Dịch vụ</span>
                    <div className="font-bold text-gray-900 text-base leading-snug">
                      {initialService.name}
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Đã kiểm định
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-gray-200/70 text-xs">
                  <div>
                    <span className="text-gray-400 block mb-0.5">Đơn vị cung cấp / Vận hành:</span>
                    <span className="font-semibold text-gray-800">{initialService.provider}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block mb-0.5">Hình thức tiếp cận:</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C81]">
                      <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      {initialService.accessType}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* -------------------------------------------------- */}
            {/* KHỐI 2: THÔNG TIN NGƯỜI YÊU CẦU                     */}
            {/* -------------------------------------------------- */}
            <div className="pt-2">
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-blue-100 text-[#0F4C81] flex items-center justify-center text-xs font-bold">2</span>
                Thông tin Người liên hệ yêu cầu
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Người liên hệ chính */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Người liên hệ chính <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contactName}
                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                    placeholder="Họ và tên người đại diện"
                    className="block w-full text-base px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white placeholder-gray-400 text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] transition-all"
                  />
                </div>

                {/* Đơn vị / Cơ quan */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Đơn vị / Tổ chức công tác
                  </label>
                  <input
                    type="text"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    placeholder="Tên doanh nghiệp, trường viện hoặc phòng lab"
                    className="block w-full text-base px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white placeholder-gray-400 text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] transition-all"
                  />
                </div>

                {/* Số điện thoại */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Số điện thoại liên hệ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Ví dụ: 0918 123 456"
                    className="block w-full text-base px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white placeholder-gray-400 text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] transition-all"
                  />
                </div>

                {/* Email nhận phản hồi */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email nhận phản hồi & Báo giá <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@doanhnghiep.vn"
                    className="block w-full text-base px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white placeholder-gray-400 text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] transition-all"
                  />
                </div>
              </div>
            </div>

            {/* -------------------------------------------------- */}
            {/* KHỐI 3: MÔ TẢ YÊU CẦU CHI TIẾT                      */}
            {/* -------------------------------------------------- */}
            <div className="pt-2">
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-blue-100 text-[#0F4C81] flex items-center justify-center text-xs font-bold">3</span>
                Mô tả Yêu cầu kỹ thuật chi tiết
              </h2>

              <div className="space-y-4">
                {/* Số lượng / Khối lượng & Thời gian mong muốn */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Số lượng / Khối lượng dự kiến <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="VD: 10 mẫu phân tích / 40 giờ đo"
                      className="block w-full text-base px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white placeholder-gray-400 text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Khung thời gian mong muốn thực hiện
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className="block w-full text-sm px-2.5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81]"
                        title="Ngày bắt đầu mong muốn"
                      />
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        className="block w-full text-sm px-2.5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81]"
                        title="Ngày hoàn tất mong muốn"
                      />
                    </div>
                  </div>
                </div>

                {/* Textarea Mục đích sử dụng */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Mục đích sử dụng & Yêu cầu kỹ thuật <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                    placeholder="Mô tả rõ mục đích, yêu cầu kỹ thuật hoặc quy trình thử nghiệm..."
                    className="block w-full text-base px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white placeholder-gray-400 text-gray-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-[#0F4C81] transition-all leading-relaxed"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Cung cấp càng chi tiết về mẫu đo, điều kiện nhiệt độ/áp suất hoặc tiêu chuẩn áp dụng sẽ giúp đơn vị thẩm định phản hồi nhanh và chuẩn xác hơn.
                  </p>
                </div>

                {/* Khu vực Upload File (Dropzone) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Tài liệu đính kèm (Quy chuẩn kỹ thuật, hình ảnh mẫu, đề cương thử nghiệm)
                  </label>

                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                      isDragging
                        ? 'border-[#0F4C81] bg-blue-50/50'
                        : 'border-gray-300 bg-gray-50/50 hover:border-[#0F4C81] hover:bg-gray-50'
                    }`}
                    onClick={() => document.getElementById('fileUploadInputTs')?.click()}
                  >
                    <input
                      id="fileUploadInputTs"
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleFileInput}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                    />

                    <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 text-[#0F4C81] flex items-center justify-center mb-2">
                      {/* Icon Upload Cloud */}
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                        <path d="M12 12v9" />
                        <path d="m16 16-4-4-4 4" />
                      </svg>
                    </div>

                    <p className="text-sm font-semibold text-gray-700">
                      Kéo thả tài liệu đính kèm vào đây hoặc <span className="text-[#0F4C81] underline">click để chọn file</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Hỗ trợ định dạng: PDF, Word, Excel, Hình ảnh (Tối đa 25MB mỗi tệp)
                    </p>
                  </div>

                  {/* Danh sách tệp đã chọn */}
                  {attachedFiles.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {attachedFiles.map((f, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
                              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                            <span className="font-medium text-gray-800 truncate">{f.name}</span>
                            <span className="text-gray-400">({f.size})</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveFile(idx);
                            }}
                            className="text-gray-400 hover:text-red-600 p-1"
                            title="Xóa tệp"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* -------------------------------------------------- */}
            {/* KHỐI 4: ĐIỀU KHOẢN & BẢO MẬT                        */}
            {/* -------------------------------------------------- */}
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-md bg-blue-100 text-[#0F4C81] flex items-center justify-center text-xs font-bold">4</span>
                Điều khoản cam kết & Bảo mật thông tin
              </h2>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.requireNda}
                  onChange={(e) => setFormData({ ...formData, requireNda: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-[#0F4C81] border-gray-300 rounded focus:ring-[#0F4C81]"
                />
                <span className="text-xs text-gray-700 leading-relaxed">
                  Tôi muốn hai bên ký kết <b>Thỏa thuận Bảo mật Thông tin (NDA điện tử)</b> trước khi gửi tài liệu công thức / kỹ thuật chi tiết.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-[#0F4C81] border-gray-300 rounded focus:ring-[#0F4C81]"
                />
                <span className="text-xs text-gray-700 leading-relaxed">
                  <span className="text-red-500 font-bold">*</span> Tôi cam kết toàn bộ thông tin cung cấp là chính xác và hoàn toàn đồng ý với{' '}
                  <a href="#info" className="text-[#0F4C81] underline hover:text-[#0B3A66]">
                    Chính sách bảo mật & Quy chế vận hành eTechbank
                  </a>.
                </span>
              </label>
            </div>
          </div>

          {/* ==================================================== */}
          {/* CỘT PHẢI (35% ~ 4 cols): THẺ TÓM TẮT & HÀNH ĐỘNG    */}
          {/* ==================================================== */}
          <aside className="lg:col-span-4 sticky top-24 space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
              
              {/* Mini Card thiết bị / dịch vụ */}
              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
                {/* Cover Gradient */}
                <div className={`h-24 bg-gradient-to-r ${initialService.coverColor} p-4 flex flex-col justify-between text-white relative`}>
                  <span className="text-2xs font-semibold uppercase tracking-wider text-white/80">
                    {initialService.category}
                  </span>
                  <div className="flex items-center gap-1.5 self-start px-2 py-0.5 rounded-full text-2xs font-bold bg-white/20 backdrop-blur-xs text-white">
                    {initialService.id}
                  </div>
                </div>

                <div className="p-4 bg-white space-y-2">
                  <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">
                    {initialService.name}
                  </h3>
                  <div className="text-xs text-gray-500">
                    Đơn vị: <span className="font-medium text-gray-700">{initialService.provider}</span>
                  </div>
                  <div className="pt-2 flex items-center justify-between border-t border-gray-100 text-xs">
                    <span className="text-gray-400">Trạng thái kiểm định:</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <svg className="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Đã xác minh
                    </span>
                  </div>
                </div>
              </div>

              {/* Dòng thông báo trực tiếp */}
              <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-lg text-xs text-blue-900 flex items-start gap-2.5 leading-relaxed">
                <svg className="w-4 h-4 text-[#0F4C81] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>Yêu cầu của bạn sẽ được gửi trực tiếp đến đơn vị cung cấp thiết bị và được điều phối bởi CASIC Hub.</span>
              </div>

              {/* Chi phí tạm tính */}
              <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200/80">
                <span className="text-2xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                  Đơn giá tham khảo / Tạm tính
                </span>
                <div className="text-lg font-extrabold text-[#0F4C81]">
                  {initialService.estimatedCost}
                </div>
                <p className="text-2xs text-gray-400 mt-1">
                  Chi phí thực tế có thể thay đổi tùy thuộc vào số lượng mẫu, dung môi hóa chất và yêu cầu chuyên sâu.
                </p>
              </div>

              {/* Khối Cam kết bảo mật 3 lớp */}
              <div className="flex items-start gap-3 p-3 bg-gray-50/50 rounded-lg border border-gray-200 text-xs text-gray-500">
                {/* Icon Shield */}
                <svg className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span className="leading-snug">
                  eTechbank cam kết bảo vệ dữ liệu theo tiêu chuẩn an toàn 3 lớp (Công khai - Có điều kiện - Bảo mật tối mật).
                </span>
              </div>

              {/* Nút Hành động */}
              <div className="space-y-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F4C81] hover:bg-[#0B3A66] disabled:opacity-50 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                      <span>Đang gửi yêu cầu...</span>
                    </>
                  ) : (
                    <>
                      {/* Icon Send */}
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      <span>Gửi yêu cầu ngay</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onCancel) onCancel();
                    else showToast('Đã hủy bỏ thao tác gửi yêu cầu.');
                  }}
                  className="w-full py-2.5 text-xs font-semibold text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default ServiceRequestForm;
