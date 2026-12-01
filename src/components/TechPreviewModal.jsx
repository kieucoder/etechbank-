import React, { useEffect, useRef, useState } from 'react';

/**
 * TechPreviewModal - Component Popup "Xem trước Công nghệ"
 * Dành riêng cho trang Đăng tải công nghệ của sàn eTechbank.
 * 
 * Màu sắc và nút bấm đồng bộ 100% với hệ thống Design System của eTechbank:
 * - Nút Primary: bg-[#0F4C81], border-[1.5px] border-[#0F4C81], text-white, hover:bg-[#0B3A66], rounded-lg, h-11
 * - Nút Secondary: bg-white, border-[1.5px] border-[#0F4C81], text-[#0F4C81], hover:bg-[#EAF2FA], rounded-lg, h-11
 * - Badges: Dạng viên thuốc rounded-full, nền dịu nhẹ (soft pastel) chuẩn eTechbank:
 *   + Có điều kiện: bg-[#FFF4D6] text-[#7A4B00] border-amber-300/60
 *   + Chưa xác minh: bg-white text-gray-600 border-gray-300
 *   + TRL 6: bg-[#EAF2FA] text-[#0F4C81] border-sky-300/60
 *   + Lĩnh vực: bg-[#F1F5F9] text-[#334155] border-slate-300/60
 *   + DRAFT pill: bg-[#FFF4D6] text-[#7A4B00] border-amber-300
 */
export default function TechPreviewModal({
  isOpen = true,
  onClose = () => {},
  techDraft = {},
  onSendRequest = () => {},
  onSaveInterest = () => {}
}) {
  const scrollContainerRef = useRef(null);
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(true);

  // Chuẩn hóa dữ liệu hiển thị bản nháp
  const tech = {
    id: techDraft.id || 'DRAFT-PREVIEW',
    name: techDraft.name || 'Màng bao gói sinh học kéo dài bảo quản xoài, bưởi',
    org: techDraft.contact ? techDraft.contact.split('-')[0].trim() : (techDraft.org || 'Trường Đại học Cần Thơ'),
    f: techDraft.f || 'Nông nghiệp',
    trl: Number(techDraft.trl) || 6,
    lay: techDraft.lay || 'cond',
    ver: techDraft.ver || false,
    coop: (techDraft.coop && techDraft.coop.length)
      ? (techDraft.isNegotiable ? techDraft.coop.join(', ') + ' (Thương lượng)' : techDraft.coop.join(', '))
      : (techDraft.coop || 'Chuyển giao công nghệ, Thương lượng'),
    upd: techDraft.upd || 'Hôm nay',
    sum: techDraft.sum || 'Màng phủ từ chitosan và tinh dầu giúp giảm hao hụt khối lượng và duy trì chất lượng trái cây sau thu hoạch...',
    problem: techDraft.problem || 'Trái cây nhiệt đới dễ bị nấm bệnh và hư hỏng nhanh sau thu hoạch, gây tổn thất lớn khi vận chuyển xa.',
    params: techDraft.params || 'Độ dày màng 25 - 40 µm; giảm 35% hao hụt khối lượng sau 10 ngày bảo quản; an toàn thực phẩm theo chuẩn quốc gia.',
    ip: techDraft.ip || 'Đã nộp đơn sáng chế'
  };

  const trlMap = {
    1: 'TRL 1: Nguyên lý cơ bản',
    2: 'TRL 2: Khái niệm công nghệ',
    3: 'TRL 3: Bằng chứng thực nghiệm PTN',
    4: 'TRL 4: Thử nghiệm trong PTN',
    5: 'TRL 5: Thử nghiệm môi trường mô phỏng',
    6: 'TRL 6: Thử nghiệm nguyên mẫu thực tế',
    7: 'TRL 7: Nguyên mẫu quy mô công nghiệp',
    8: 'TRL 8: Hệ thống hoàn chỉnh chứng minh',
    9: 'TRL 9: Sẵn sàng thương mại hoá'
  };
  const trlLabel = trlMap[tech.trl] || `TRL ${tech.trl} · Thử nghiệm nguyên mẫu`;

  // Xử lý phím ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Khóa cuộn trang nền khi mở Modal
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Cập nhật bóng mờ vùng cuộn
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    setShowTopShadow(scrollTop > 8);
    setShowBottomShadow(scrollTop + clientHeight < scrollHeight - 8);
  };

  if (!isOpen) return null;

  return (
    /* Lớp nền mờ (Overlay) */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-black/60 backdrop-blur-sm transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* 1. Modal Container: max-w-5xl, max-h-[90vh], flex-col, overflow-hidden */}
      <div className="w-full max-w-5xl max-h-[90vh] h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden text-[#1F2937] font-['Be_Vietnam_Pro',sans-serif]">
        
        {/* 2. Header của Modal (Cố định trên cùng) */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-3 pr-4 flex-wrap">
            {/* Icon con mắt */}
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EAF2FA] text-[#0F4C81] shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>

            {/* Tiêu đề in đậm */}
            <h2 id="preview-modal-title" className="text-base sm:text-lg font-bold text-[#1F2937] m-0">
              Giao diện trang Chi tiết Công nghệ khi hiển thị cho khách hàng
            </h2>

            {/* Badge BẢN NHÁP - DRAFT đồng bộ màu cảnh báo eTechbank */}
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold uppercase bg-[#FFF4D6] text-[#7A4B00] border border-amber-300/80 tracking-wider">
              BẢN NHÁP - DRAFT
            </span>
          </div>

          {/* Nút Đóng (Icon X), dạng nút tròn, hover đổi màu nền soft */}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:text-[#0F4C81] hover:bg-[#EAF2FA] transition-colors focus:outline-none"
            aria-label="Đóng xem trước"
            title="Đóng xem trước (ESC)"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        {/* Wrapper với hiệu ứng bóng mờ viền trên/dưới khi cuộn */}
        <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Bóng mờ viền trên */}
          <div
            className={`pointer-events-none absolute inset-x-0 top-0 h-3 z-20 bg-gradient-to-b from-black/6 to-transparent transition-opacity duration-200 ${
              showTopShadow ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          />

          {/* Bóng mờ viền dưới */}
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-3 z-20 bg-gradient-to-t from-black/6 to-transparent transition-opacity duration-200 ${
              showBottomShadow ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          />

          {/* 3. Body của Modal (Chỉ phần Body được phép cuộn overflow-y-auto, scrollbar mảnh) */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-6 md:p-8 scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400"
          >
            {/* Breadcrumb Navigation & Nhãn DRAFT-PREVIEW */}
            <div className="flex items-center justify-between flex-wrap gap-2 pb-4 mb-6 border-b border-gray-100">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1.5 text-gray-700 font-medium">
                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                  Danh mục công nghệ
                </span>
                <span className="text-gray-300">/</span>
                <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded bg-[#FFF4D6] text-[#7A4B00] border border-amber-300/80">
                  {tech.id}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#FFF4D6] text-[#7A4B00] border border-amber-300/70">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>Bản xem trước chưa xuất bản chính thức</span>
              </div>
            </div>

            {/* Nhóm Badges trạng thái chuẩn eTechbank (dạng viên thuốc rounded-full, nền pastel dịu nhẹ) */}
            <div className="flex flex-wrap items-center gap-2 mb-5" aria-label="Nhóm nhãn trạng thái">
              {/* Badge Có điều kiện */}
              <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-[#FFF4D6] text-[#7A4B00] border border-amber-300/60">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Có điều kiện
              </span>

              {/* Badge Chưa xác minh */}
              <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-white text-gray-600 border border-gray-300">
                <svg className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                Chưa xác minh
              </span>

              {/* Badge TRL */}
              <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-[#EAF2FA] text-[#0F4C81] border border-[#0F4C81]/20">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                  <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-2.05 9-1 1.2-2.5 2-4 2z" />
                </svg>
                {trlLabel}
              </span>

              {/* Badge Lĩnh vực */}
              <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#334155] border border-[#334155]/20">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
                {tech.f}
              </span>
            </div>

            {/* Tiêu đề & Thông tin tác giả */}
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2937] leading-snug mb-3">
                {tech.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <div className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 21h18" />
                    <path d="M5 21V7l8-4v18" />
                    <path d="M19 21V11l-6-4" />
                    <path d="M9 9h1" />
                    <path d="M9 13h1" />
                    <path d="M9 17h1" />
                  </svg>
                  <span>{tech.org}</span>
                </div>
                <span className="text-gray-300">•</span>
                <div className="inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>Cập nhật {tech.upd}</span>
                </div>
              </div>
            </div>

            {/* Bố cục 2 cột: Cột trái 65% cho text, Cột phải 35% cho khung CTA */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
              
              {/* Cột trái (65% text) */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Section: Vấn đề cần giải quyết */}
                <section>
                  <h3 className="text-base font-bold text-[#1F2937] flex items-center gap-2 mb-2.5">
                    <span className="w-1 h-4 bg-[#0F4C81] rounded-full inline-block" />
                    Vấn đề cần giải quyết
                  </h3>
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm md:text-[15px] leading-relaxed text-gray-700">
                    {tech.problem}
                  </div>
                </section>

                {/* Section: Tóm tắt công nghệ */}
                <section>
                  <h3 className="text-base font-bold text-[#1F2937] flex items-center gap-2 mb-2.5">
                    <span className="w-1 h-4 bg-[#0B7A6E] rounded-full inline-block" />
                    Tóm tắt công nghệ
                  </h3>
                  <p className="text-sm md:text-[15px] leading-relaxed text-gray-700">
                    {tech.sum}
                  </p>
                </section>

                {/* Section: Thông tin theo 3 lớp truy cập */}
                <section className="space-y-3.5 pt-2">
                  <h3 className="text-base font-bold text-[#1F2937] mb-3">
                    Thông tin theo lớp truy cập
                  </h3>

                  {/* Lớp 1: Công khai */}
                  <div className="flex gap-4 p-4 rounded-xl border border-gray-200 bg-white">
                    <div className="w-9 h-9 rounded-lg bg-[#EAF2FA] text-[#0F4C81] flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                      </svg>
                    </div>
                    <div className="flex-1 text-sm">
                      <div className="font-bold text-[#1F2937] mb-2">Công khai</div>
                      <dl className="grid grid-cols-[140px_1fr] gap-y-2 gap-x-3 text-gray-600">
                        <dt className="text-gray-500">Hình thức hợp tác:</dt>
                        <dd className="font-medium text-gray-800">{tech.coop}</dd>
                        <dt className="text-gray-500">Tình trạng SHTT:</dt>
                        <dd className="font-medium text-gray-800">{tech.ip}</dd>
                        <dt className="text-gray-500">Giai đoạn:</dt>
                        <dd className="font-medium text-gray-800">TRL {tech.trl} ({trlLabel.split('·')[1]?.trim() || 'Thử nghiệm'})</dd>
                      </dl>
                    </div>
                  </div>

                  {/* Lớp 2: Có điều kiện (Làm mờ thông tin nháp) */}
                  <div className="flex gap-4 p-4 rounded-xl border border-dashed border-amber-300 bg-[#FFF4D6]/30">
                    <div className="w-9 h-9 rounded-lg bg-[#FFF4D6] text-[#7A4B00] flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </div>
                    <div className="flex-1 text-sm">
                      <div className="font-bold text-[#1F2937]">Có điều kiện</div>
                      <p className="mt-2 text-xs md:text-sm text-gray-600 filter blur-[2.5px] opacity-40 select-none pointer-events-none line-clamp-2">
                        {tech.params}
                      </p>
                      <p className="mt-2 text-xs text-[#7A4B00] font-medium">
                        🔒 Thông số kỹ thuật chi tiết chỉ mở cho tài khoản đã xác thực và được bên cung cấp chấp thuận.
                      </p>
                      <div className="mt-2.5">
                        <button
                          type="button"
                          disabled
                          className="h-9 px-3.5 rounded-lg text-xs font-semibold bg-[#0F4C81] text-white border-[1.5px] border-[#0F4C81] opacity-80 cursor-not-allowed"
                        >
                          Đăng nhập để xem thông số
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Lớp 3: Bảo mật (Làm mờ thông tin nháp NDA) */}
                  <div className="flex gap-4 p-4 rounded-xl border border-dashed border-gray-300 bg-gray-50/70">
                    <div className="w-9 h-9 rounded-lg bg-gray-200 text-gray-700 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                      </svg>
                    </div>
                    <div className="flex-1 text-sm">
                      <div className="font-bold text-[#1F2937]">Bảo mật (NDA)</div>
                      <p className="mt-2 text-xs md:text-sm text-gray-600 filter blur-[3px] opacity-40 select-none pointer-events-none line-clamp-2">
                        Bản vẽ thiết kế chi tiết, bí quyết công nghệ độc quyền, mã nguồn và dữ liệu thử nghiệm nội bộ phòng thí nghiệm.
                      </p>
                      <p className="mt-2 text-xs text-gray-500">
                        🔒 Bí quyết, dữ liệu chưa công bố. Khách hàng xem sau khi hai bên ký thỏa thuận bảo mật (NDA) trong phòng làm việc của cơ hội kết nối.
                      </p>
                    </div>
                  </div>
                </section>
              </div>

              {/* Cột phải (35% cho khung CTA 'Quan tâm công nghệ này?') */}
              <div className="lg:col-span-1">
                <aside className="p-5 md:p-6 bg-white rounded-xl border border-gray-200 shadow-sm sticky top-4 space-y-4">
                  <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                    <h3 className="text-base font-bold text-[#1F2937] m-0">
                      Quan tâm công nghệ này?
                    </h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EAF2FA] text-[#0F4C81]">
                      Khung tương tác
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Yêu cầu của bạn được CASIC sàng lọc và đối chiếu trước khi chuyển tới bên cung cấp.
                  </p>

                  {/* Nút hành động chuẩn eTechbank: Primary xanh đậm, Secondary viền xanh chữ xanh */}
                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSendRequest(tech.id)}
                      className="w-full h-11 px-4.5 rounded-lg font-semibold text-sm bg-[#0F4C81] hover:bg-[#0B3A66] text-white border-[1.5px] border-[#0F4C81] hover:border-[#0B3A66] transition-colors flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      Gửi yêu cầu trao đổi
                    </button>

                    <button
                      type="button"
                      onClick={() => onSaveInterest(tech.id)}
                      className="w-full h-11 px-4.5 rounded-lg font-semibold text-sm bg-white hover:bg-[#EAF2FA] text-[#0F4C81] border-[1.5px] border-[#0F4C81] transition-colors flex items-center justify-center gap-2"
                    >
                      <span>☆</span>
                      Lưu quan tâm
                    </button>
                  </div>

                  {/* Thông tin hình thức hợp tác */}
                  <div className="pt-3 border-t border-gray-200 text-xs text-gray-600 flex items-start gap-2">
                    <svg className="w-4 h-4 text-[#0B7A6E] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                    <span>
                      Hình thức: <b className="text-gray-900">{tech.coop}</b>
                    </span>
                  </div>

                  {/* Cam kết bảo đảm eTechbank */}
                  <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 text-[11px] text-gray-600 leading-relaxed">
                    🛡️ <b>Bảo đảm eTechbank:</b> Mọi tương tác đều được mã hóa và bảo vệ theo quy chế bảo mật công nghệ của sàn.
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Footer của Modal (Cố định dưới cùng) */}
        <footer className="sticky bottom-0 z-30 flex items-center justify-between p-4 bg-white border-t border-gray-200 shrink-0">
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <span>⚠️ Bản xem trước dữ liệu nháp. Nhấn ESC hoặc click ngoài để đóng.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-lg text-sm font-semibold bg-[#0F4C81] hover:bg-[#0B3A66] text-white border-[1.5px] border-[#0F4C81] hover:border-[#0B3A66] transition-colors flex items-center justify-center"
          >
            Quay lại chỉnh sửa
          </button>
        </footer>
      </div>
    </div>
  );
}
