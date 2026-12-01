import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Zap,
  ArrowRight,
  CheckCircle2,
  Lock,
  FileText,
  FileSpreadsheet,
  Paperclip,
  Send,
  Download,
  Eye,
  Calendar,
  Clock,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Check,
  AlertCircle,
  HelpCircle,
  Building2,
  UserCheck,
  Briefcase,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  FileCheck2,
  FileCode,
  DollarSign,
  ListTodo,
  History,
  Info
} from 'lucide-react';

/* ==========================================================================
   INTERFACES & TYPES
   ========================================================================== */

export type DealTab = 'chat' | 'doc' | 'nda' | 'quote' | 'meet_todo' | 'log';

export interface ChatMessage {
  id: string;
  sender: 'system' | 'provider' | 'user' | 'casic';
  senderName?: string;
  senderRole?: string;
  avatarText?: string;
  avatarBg?: string;
  time?: string;
  date?: string;
  text: string;
  statusText?: string;
  hasActions?: boolean;
}

export interface DealDocument {
  id: string;
  name: string;
  tier: 'pub' | 'cond' | 'sec';
  ext: 'pdf' | 'xls' | 'enc';
  size: string;
  by: string;
  org: string;
  time: string;
  desc: string;
}

export interface DealMember {
  name: string;
  org: string;
  role: 'Bên cung cấp' | 'Bên nhu cầu' | 'Trọng tài CASIC' | 'Chuyên gia cố vấn';
  rep: string;
  repTitle?: string;
  initials: string;
  avatarColor: string;
  verified: boolean;
  statusDesc?: string;
}

export interface StepItem {
  index: number;
  name: string;
  shortDesc: string;
  detailTooltip: string;
}

export interface DealRoomProps {
  roomCode?: string;
  techTitle?: string;
  trlLevel?: number;
  initialTab?: DealTab;
  onBack?: () => void;
  onViewOppProfile?: (id: string) => void;
}

/* ==========================================================================
   DEFAULT MOCK DATA
   ========================================================================== */

const STEPS_DATA: StepItem[] = [
  {
    index: 1,
    name: 'Ghi nhận',
    shortDesc: 'Tiếp nhận bài toán',
    detailTooltip: 'Bước 1: Tiếp nhận và ghi nhận hồ sơ công nghệ / bài toán nhu cầu vào hệ thống eTechbank.'
  },
  {
    index: 2,
    name: 'Ghép nối',
    shortDesc: 'CASIC đề xuất đối tác',
    detailTooltip: 'Bước 2: Thuật toán AI và chuyên viên CASIC phân tích độ tương thích TRL và đề xuất ghép nối đôi bên.'
  },
  {
    index: 3,
    name: 'Trao đổi, sàng lọc',
    shortDesc: 'Phòng Deal Room mở',
    detailTooltip: 'Bước 3: Mở phòng trao đổi bảo mật, trao đổi kỹ thuật sơ bộ và làm rõ phạm vi chuyển giao.'
  },
  {
    index: 4,
    name: 'Đánh giá chuyên môn',
    shortDesc: 'Thẩm định thực địa',
    detailTooltip: 'Bước 4: Hội đồng chuyên gia và CASIC thẩm định năng lực công nghệ và tính khả thi thực địa.'
  },
  {
    index: 5,
    name: 'Đề xuất phương án',
    shortDesc: 'Báo giá & Hỗ trợ CASIC',
    detailTooltip: 'Bước 5: Thống nhất phương án thử nghiệm, dự toán báo giá và cơ chế Quỹ ĐMST CASIC hỗ trợ 30%.'
  },
  {
    index: 6,
    name: 'Đàm phán, thỏa thuận',
    shortDesc: 'Soạn thảo hợp đồng',
    detailTooltip: 'Bước 6: Hoàn thiện dự thảo hợp đồng chuyển giao công nghệ, bản quyền IP và các điều khoản pháp lý ràng buộc.'
  },
  {
    index: 7,
    name: 'Triển khai, theo dõi',
    shortDesc: 'Thử nghiệm mẻ pilot',
    detailTooltip: 'Bước 7: Tiến hành thử nghiệm thực địa (pilot test), chuyển giao công thức và giám sát nghiệm thu.'
  },
  {
    index: 8,
    name: 'Ghi nhận kết quả',
    shortDesc: 'Nghiệm thu chuyển giao',
    detailTooltip: 'Bước 8: Nghiệm thu kết quả chuyển giao, giải ngân nguồn hỗ trợ và cấp chứng nhận eTechbank.'
  }
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    date: '24/10/2026',
    sender: 'system',
    text: 'Quản trị viên CASIC đã tham gia phòng trao đổi CH-0031'
  },
  {
    id: 'm2',
    date: '24/10/2026',
    sender: 'provider',
    senderName: 'PGS.TS Trần Minh Khoa',
    senderRole: 'Bên cung cấp · ĐH Cần Thơ',
    avatarText: 'CT',
    avatarBg: 'bg-blue-600 text-white',
    time: '24/10 · 09:30',
    text: 'Chào HTX Xoài Cao Lãnh và Quản trị viên CASIC. Chúng tôi đã chuẩn bị xong công thức màng bao bọc chitosan phối hợp tinh dầu tràm cho mẻ thử nghiệm 200 kg xoài cát Hòa Lộc vào đầu tháng 11.'
  },
  {
    id: 'm3',
    date: '24/10/2026',
    sender: 'user',
    senderName: 'Bạn (HTX Xoài Cao Lãnh)',
    senderRole: 'Bên nhu cầu · Chủ nhiệm HTX',
    avatarText: 'XL',
    avatarBg: 'bg-emerald-600 text-white',
    time: '24/10 · 10:15',
    text: 'Cảm ơn Thầy Khoa. Hợp tác xã rất kỳ vọng màng sinh học giúp giảm tỷ lệ hao hụt từ 18% xuống dưới 8% khi vận chuyển đường bộ 72 giờ ra Hà Nội. Chúng tôi muốn xem chi tiết báo giá thử nghiệm và quy trình triển khai cụ thể.',
    statusText: 'Đã xem lúc 10:16'
  },
  {
    id: 'm4',
    date: '24/10/2026',
    sender: 'casic',
    senderName: 'ThS. Phạm Quốc Bảo',
    senderRole: 'Quản trị viên CASIC · Trọng tài điều phối',
    avatarText: 'PB',
    avatarBg: 'bg-amber-600 text-white',
    time: '24/10 · 10:45',
    text: 'CASIC đã thẩm tra sơ bộ năng lực và hồ sơ công nghệ. Đề nghị hai bên hoàn tất ký kết Thỏa thuận Bảo mật Thông tin (NDA) tại Tab Thỏa thuận để mở khóa dữ liệu kỹ thuật và tham khảo Báo giá BG-001 (đã được Quỹ ĐMST CASIC hỗ trợ 30%).',
    hasActions: true
  },
  {
    id: 'm5',
    date: '25/10/2026',
    sender: 'system',
    text: 'Bên cung cấp đã tải lên 2 tài liệu kỹ thuật mới vào Tab Tài liệu'
  },
  {
    id: 'm6',
    date: '25/10/2026',
    sender: 'provider',
    senderName: 'PGS.TS Trần Minh Khoa',
    senderRole: 'Bên cung cấp · ĐH Cần Thơ',
    avatarText: 'CT',
    avatarBg: 'bg-blue-600 text-white',
    time: '25/10 · 14:20',
    text: 'Chúng tôi đã tải lên 2 tài liệu kiểm nghiệm dư lượng và báo cáo thử nghiệm trước đó tại tab Tài liệu. Đồng thời đã gửi đề xuất lịch họp trực tuyến ngày 28/10 để hai bên trao đổi chi tiết.'
  }
];

const ROOM_MEMBERS: DealMember[] = [
  {
    name: 'ĐH Cần Thơ',
    org: 'Khoa Công nghệ Nông nghiệp',
    role: 'Bên cung cấp',
    rep: 'PGS.TS Trần Minh Khoa',
    repTitle: 'Chủ nhiệm nghiên cứu sáng chế',
    initials: 'CT',
    avatarColor: 'bg-blue-100 text-blue-800 border-blue-200',
    verified: true,
    statusDesc: 'Chủ sở hữu công nghệ TRL 6'
  },
  {
    name: 'HTX Nông sản Xoài Cao Lãnh',
    org: 'Huyện Cao Lãnh, Đồng Tháp',
    role: 'Bên nhu cầu',
    rep: 'Ông Nguyễn Văn Thuận (Bạn)',
    repTitle: 'Giám đốc Hợp tác xã',
    initials: 'XL',
    avatarColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    verified: true,
    statusDesc: 'Bên tiếp nhận chuyển giao'
  },
  {
    name: 'CASIC Hub Cần Thơ',
    org: 'Trung tâm Khởi nghiệp & ĐMST ĐBSCL',
    role: 'Trọng tài CASIC',
    rep: 'ThS. Phạm Quốc Bảo',
    repTitle: 'Chuyên viên Thương mại hóa & Sở hữu trí tuệ',
    initials: 'PB',
    avatarColor: 'bg-amber-100 text-amber-800 border-amber-200',
    verified: true,
    statusDesc: 'Điều phối & Thẩm tra cơ chế hỗ trợ'
  },
  {
    name: 'Viện Nghiên cứu ĐBSCL',
    org: 'Chuyên gia Độc lập',
    role: 'Chuyên gia cố vấn',
    rep: 'TS. Lê Thu Hà',
    repTitle: 'Chuyên gia Công nghệ Sau thu hoạch',
    initials: 'TH',
    avatarColor: 'bg-purple-100 text-purple-800 border-purple-200',
    verified: true,
    statusDesc: 'Cố vấn độc lập do CASIC mời'
  }
];

const MOCK_DOCS: DealDocument[] = [
  {
    id: 'DOC-01',
    name: 'Tóm tắt công nghệ màng sinh học và kết quả kiểm nghiệm Quatest 3',
    tier: 'pub',
    ext: 'pdf',
    size: '1.8 MB',
    by: 'PGS.TS Trần Minh Khoa',
    org: 'ĐH Cần Thơ',
    time: '20/10 15:30',
    desc: 'Chứng nhận an toàn thực phẩm, độ dày màng chitosan 25-40 µm và kết quả vi sinh.'
  },
  {
    id: 'DOC-02',
    name: 'Quy trình phủ màng và thông số kỹ thuật tối ưu hóa cho xoài cát',
    tier: 'cond',
    ext: 'pdf',
    size: '3.4 MB',
    by: 'PGS.TS Trần Minh Khoa',
    org: 'ĐH Cần Thơ',
    time: '24/10 09:15',
    desc: 'Tài liệu hướng dẫn chi tiết tỷ lệ pha loãng, nhiệt độ sấy se màng và tốc độ nhúng.'
  },
  {
    id: 'DOC-03',
    name: 'Bảng tính chi phí nguyên liệu và định mức tiêu hao trên 1 tấn xoài',
    tier: 'cond',
    ext: 'xls',
    size: '520 KB',
    by: 'Ban chuyển giao ĐHCT',
    org: 'ĐH Cần Thơ',
    time: '24/10 11:00',
    desc: 'Dự toán định mức dung dịch phủ nano, chi phí phụ gia tinh dầu và nhân công xử lý.'
  },
  {
    id: 'DOC-04',
    name: 'Bí quyết công nghệ: Tỷ lệ phụ gia chiết xuất nano kháng khuẩn Colletotrichum',
    tier: 'sec',
    ext: 'enc',
    size: '890 KB',
    by: 'Nhóm nghiên cứu ĐHCT',
    org: 'ĐH Cần Thơ',
    time: '24/10 14:00',
    desc: 'Công thức độc quyền kháng nấm thán thư. Mã hóa cấp độ cao, yêu cầu khóa kép CASIC.'
  }
];

/**
 * DealRoom - Component "Phòng trao đổi" (Deal Room)
 * Nền tảng eTechbank - CASIC Hub
 * Công nghệ: React + Tailwind CSS + lucide-react
 */
export const DealRoom: React.FC<DealRoomProps> = ({
  roomCode = 'CH-0031',
  techTitle = 'Màng bao gói sinh học kéo dài bảo quản xoài, bưởi',
  trlLevel = 6,
  initialTab = 'chat',
  onBack,
  onViewOppProfile
}) => {
  // Trạng thái Tab hiện tại
  const [activeTab, setActiveTab] = useState<DealTab>(initialTab);

  // Trạng thái ký NDA
  const [isNdaSigned, setIsNdaSigned] = useState<boolean>(false);

  // Trạng thái thông báo banner bảo mật
  const [showSecurityBanner, setShowSecurityBanner] = useState<boolean>(true);

  // Tin nhắn chat
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState<string>('');

  // Cuộn khung chat
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  // Xử lý gửi tin nhắn
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      sender: 'user',
      senderName: 'Bạn (HTX Xoài Cao Lãnh)',
      senderRole: 'Bên nhu cầu · Chủ nhiệm HTX',
      avatarText: 'XL',
      avatarBg: 'bg-emerald-600 text-white',
      time: 'Hôm nay · ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      date: 'Hôm nay',
      text: inputText.trim(),
      statusText: 'Đã gửi'
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
  };

  // Ký nhanh NDA
  const handleSignNdaQuick = () => {
    setIsNdaSigned(true);
    const systemNotice: ChatMessage = {
      id: `sys_${Date.now()}`,
      sender: 'system',
      text: '✔ Hợp tác xã Nông sản Xoài Cao Lãnh đã hoàn tất ký điện tử Thỏa thuận Bảo mật Thông tin (NDA). Tài liệu có điều kiện đã được mở khóa!'
    };
    setMessages((prev) => [...prev, systemNotice]);
  };

  // Bước hiện tại trong tiến trình (bước 3 đang hoàn thành, tiến tới bước 4)
  const currentStep = 3;

  return (
    <div className="min-h-screen bg-[#F7F9FB] text-gray-900 pb-16 font-sans">
      
      {/* ==================================================== */}
      {/* 1. KHỐI TIÊU ĐỀ & STEPPER TIẾN TRÌNH (STICKY HEADER)   */}
      {/* ==================================================== */}
      <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-xs px-4 sm:px-6 lg:px-8 py-4 backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto space-y-3">
          
          {/* Hàng điều hướng */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={onBack}
              type="button"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0F4C81] hover:text-[#0B3A66] transition-colors group cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Quay lại danh sách phòng trao đổi</span>
            </button>
            <button
              onClick={() => onViewOppProfile?.(roomCode)}
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
              <span>Xem hồ sơ cơ hội {roomCode}</span>
            </button>
          </div>

          {/* Dòng 1: Badge + Tên công nghệ */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-[#0F4C81] border border-blue-200">
              {roomCode}
            </span>
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              TRL {trlLevel}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Đang trao đổi tích cực
            </span>
            <h1 className="text-base sm:text-lg font-bold text-gray-900 truncate">
              {techTitle}
            </h1>
          </div>

          {/* Dòng 2: Hai bên tham gia */}
          <div className="flex items-center flex-wrap gap-2 text-xs text-gray-500">
            <span className="font-medium text-gray-700">ĐH Cần Thơ & HTX Xoài Cao Lãnh</span>
            <span>•</span>
            <span>Phù hợp nhu cầu: <strong className="text-gray-800 font-semibold">Giảm hao hụt xoài cát chặng vận chuyển 72h</strong></span>
            <span>•</span>
            <span className="text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded text-[11px] border border-amber-200">
              CASIC Hub điều phối
            </span>
          </div>

          {/* STEPPER 8 BƯỚC CẢI TIẾN CÓ TOOLTIP CHI TIẾT */}
          <div className="pt-2">
            <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
              {STEPS_DATA.map((step) => {
                const isCompleted = step.index <= currentStep;
                const isCurrent = step.index === currentStep;
                const isPending = step.index > currentStep;

                return (
                  <div key={step.index} className="group relative flex flex-col cursor-pointer">
                    {/* Thanh tiến trình bar */}
                    <div
                      className={`h-2 rounded-full transition-all duration-200 ${
                        isCompleted
                          ? 'bg-emerald-600 shadow-2xs'
                          : isCurrent
                          ? 'bg-[#0F4C81] ring-2 ring-blue-300'
                          : 'bg-gray-200'
                      }`}
                    />

                    {/* Tiêu đề ngắn gọn của bước */}
                    <div className="mt-1 flex items-center justify-between text-[11px] truncate">
                      <span
                        className={`truncate font-medium transition-colors ${
                          isCompleted
                            ? 'text-emerald-700 font-semibold'
                            : isCurrent
                            ? 'text-[#0F4C81] font-bold'
                            : 'text-gray-400'
                        }`}
                      >
                        {step.index}. <span className="hidden sm:inline">{step.name}</span>
                      </span>
                    </div>

                    {/* TOOLTIP HIỂN THỊ KHI HOVER */}
                    <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 w-56 sm:w-64 p-3 bg-gray-900/95 backdrop-blur-md text-white rounded-lg shadow-xl text-xs border border-gray-700">
                      <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-gray-700">
                        <span className="font-bold text-amber-300">
                          Bước {step.index}: {step.name}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            isCompleted
                              ? 'bg-emerald-800 text-emerald-200'
                              : 'bg-gray-800 text-gray-300'
                          }`}
                        >
                          {isCompleted ? 'Đã hoàn tất' : 'Chưa diễn ra'}
                        </span>
                      </div>
                      <p className="text-gray-200 leading-relaxed font-normal">
                        {step.detailTooltip}
                      </p>
                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-b-gray-900" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>

      {/* ==================================================== */}
      {/* 2. BỐ CỤC 2 CỘT: CỘT CHÍNH (TABS) & CỘT TIỆN ÍCH       */}
      {/* ==================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ================================================== */}
          {/* CỘT TRÁI (8 / 12 COLS): THANH TABS & NỘI DUNG CHÍNH */}
          {/* ================================================== */}
          <main className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
            
            {/* THANH TABS (TAB NAVIGATION ĐÃ ĐƯỢC TINH CHỈNH) */}
            <div className="border-b border-gray-200 px-4 bg-white sticky top-0 z-20">
              <nav
                className="flex space-x-1 sm:space-x-2 overflow-x-auto scrollbar-hide py-2"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
              >
                {/* Tab 1: Trao đổi */}
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeTab === 'chat'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Trao đổi</span>
                </button>

                {/* Tab 2: Tài liệu */}
                <button
                  type="button"
                  onClick={() => setActiveTab('doc')}
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeTab === 'doc'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Tài liệu</span>
                  {/* Badge số lượng nhỏ nền xám nhạt */}
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">
                    4
                  </span>
                </button>

                {/* Tab 3: Thỏa thuận bảo mật (NDA) */}
                <button
                  type="button"
                  onClick={() => setActiveTab('nda')}
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeTab === 'nda'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Thỏa thuận bảo mật</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                      isNdaSigned
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-orange-100 text-orange-600'
                    }`}
                  >
                    {isNdaSigned ? 'Đã ký' : 'Cần ký'}
                  </span>
                </button>

                {/* Tab 4: Báo giá & đề xuất */}
                <button
                  type="button"
                  onClick={() => setActiveTab('quote')}
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeTab === 'quote'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                  <span>Báo giá & Đề xuất</span>
                  {/* Badge số lượng nhỏ */}
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">
                    2
                  </span>
                </button>

                {/* Tab 5: Lịch họp & Việc cần làm */}
                <button
                  type="button"
                  onClick={() => setActiveTab('meet_todo')}
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeTab === 'meet_todo'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Lịch họp & Việc</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">
                    3 việc
                  </span>
                </button>

                {/* Tab 6: Nhật ký hoạt động */}
                <button
                  type="button"
                  onClick={() => setActiveTab('log')}
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                    activeTab === 'log'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-semibold'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <History className="w-4 h-4" />
                  <span>Nhật ký</span>
                </button>
              </nav>
            </div>

            {/* ================================================ */}
            {/* TAB CONTENT: KHUNG CHAT (ĐÃ ĐƯỢC TINH CHỈNH ĐẸP) */}
            {/* ================================================ */}
            {activeTab === 'chat' && (
              <div className="flex flex-col h-[650px] relative">
                
                {/* 1. CẢNH BÁO BẢO MẬT (BANNER VÀNG NHẸ NHÀNG, TEXT-SM, NÚT ĐÓNG X) */}
                {showSecurityBanner && (
                  <div className="mx-4 mt-3 p-3 bg-amber-50/90 border border-amber-200/80 rounded-lg flex items-center justify-between gap-3 text-sm text-amber-900 transition-all duration-200 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs sm:text-sm">
                        <strong className="font-semibold text-amber-950">Lưu ý bảo mật:</strong> Trao đổi trên nền tảng không thay thế thỏa thuận bảo mật. Không chia sẻ bí quyết kỹ thuật cốt lõi khi chưa ký kết NDA.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSecurityBanner(false)}
                      className="p-1 text-amber-700 hover:text-amber-950 hover:bg-amber-100 rounded-md transition-colors shrink-0 cursor-pointer"
                      title="Đóng thông báo"
                      aria-label="Đóng cảnh báo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* 2. VÙNG CUỘN TIN NHẮN (THANH CUỘN MẢNH w-1.5, bg-gray-300, BO TRÒN) */}
                <div
                  ref={chatScrollContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#D1D5DB transparent'
                  }}
                >
                  <style>{`
                    /* Custom thin scrollbar */
                    .chat-scroll::-webkit-scrollbar {
                      width: 6px;
                    }
                    .chat-scroll::-webkit-scrollbar-track {
                      background: transparent;
                    }
                    .chat-scroll::-webkit-scrollbar-thumb {
                      background-color: #D1D5DB;
                      border-radius: 9999px;
                    }
                    .chat-scroll::-webkit-scrollbar-thumb:hover {
                      background-color: #9CA3AF;
                    }
                  `}</style>

                  {messages.map((m) => {
                    // Dạng tin nhắn hệ thống
                    if (m.sender === 'system') {
                      return (
                        <div key={m.id} className="flex justify-center my-3">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs text-gray-500 bg-gray-100 border border-gray-200">
                            <Info className="w-3.5 h-3.5 text-gray-400" />
                            {m.text}
                          </span>
                        </div>
                      );
                    }

                    // Dạng tin nhắn của Quản trị viên CASIC (Hệ thống điều phối)
                    if (m.sender === 'casic') {
                      return (
                        <div key={m.id} className="flex flex-col items-start max-w-[85%] sm:max-w-[80%] space-y-1">
                          {/* Header: Tên người gửi in đậm + Giờ xám nhỏ */}
                          <div className="flex items-center gap-2 px-1">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            <span className="text-xs font-bold text-gray-900">{m.senderName}</span>
                            <span className="text-[11px] text-gray-400">({m.senderRole})</span>
                            <span className="text-xs text-gray-400">• {m.time}</span>
                          </div>

                          {/* Bong bóng tin nhắn CASIC: nền vàng nhạt, chữ nghiêng, viền riêng */}
                          <div className="p-4 bg-amber-50/70 border border-amber-200/90 rounded-2xl rounded-tl-sm text-sm text-amber-950 shadow-2xs space-y-3">
                            <p className="italic leading-relaxed font-normal">
                              "{m.text}"
                            </p>

                            {/* Nút hành động nhanh đính kèm tin nhắn CASIC */}
                            {m.hasActions && (
                              <div className="pt-2 border-t border-amber-200/60 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('nda')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                                >
                                  <FileCheck2 className="w-3.5 h-3.5" />
                                  Ký Thỏa thuận NDA ngay
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('quote')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-amber-100/60 text-amber-800 border border-amber-300 rounded-md text-xs font-semibold transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Xem Báo giá BG-001 (Hỗ trợ 30%)
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }

                    // Dạng tin nhắn của Bên cung cấp (PGS.TS Trần Minh Khoa)
                    if (m.sender === 'provider') {
                      return (
                        <div key={m.id} className="flex flex-col items-start max-w-[85%] sm:max-w-[80%] space-y-1">
                          {/* Header: Tên người gửi in đậm + Giờ xám nhỏ */}
                          <div className="flex items-center gap-2 px-1">
                            <span className="text-xs font-bold text-gray-900">{m.senderName}</span>
                            <span className="text-xs text-gray-400">• {m.time}</span>
                          </div>

                          {/* Bong bóng Chat p-4, nền sáng nhã nhặn */}
                          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl rounded-tl-sm text-sm text-gray-800 shadow-2xs leading-relaxed">
                            {m.text}
                          </div>
                        </div>
                      );
                    }

                    // Dạng tin nhắn của Người dùng hiện tại (HTX Xoài Cao Lãnh)
                    return (
                      <div key={m.id} className="flex flex-col items-end self-end max-w-[85%] sm:max-w-[80%] space-y-1">
                        {/* Header: Tên người gửi in đậm + Giờ xám nhỏ đặt bên phải */}
                        <div className="flex items-center gap-2 px-1">
                          <span className="text-xs text-gray-400">{m.time} •</span>
                          <span className="text-xs font-bold text-[#0F4C81]">{m.senderName}</span>
                        </div>

                        {/* Bong bóng Chat p-4, màu thương hiệu mềm */}
                        <div className="p-4 bg-[#EAF2FA] border border-[#BFDBFE] rounded-2xl rounded-tr-sm text-sm text-gray-900 shadow-2xs leading-relaxed">
                          {m.text}
                        </div>

                        {m.statusText && (
                          <span className="text-[10px] text-gray-400 pr-1 flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" />
                            {m.statusText}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  <div ref={chatMessagesEndRef} />
                </div>

                {/* 3. KHỐI TRẢ LỜI NHANH (QUICK REPLIES) */}
                <div className="px-4 py-2 bg-gray-50/80 border-t border-gray-100 flex items-center gap-2 overflow-x-auto scrollbar-hide text-xs">
                  <span className="text-gray-400 shrink-0 font-medium">Gợi ý phản hồi:</span>
                  <button
                    type="button"
                    onClick={() => setInputText('Hợp tác xã đồng ý với đề xuất của Thầy Khoa và mong muốn nhận lịch hẹn online.')}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 text-gray-700 hover:text-[#0F4C81] border border-gray-200 rounded-full shrink-0 transition-colors cursor-pointer"
                  >
                    Đồng ý lịch hẹn trao đổi
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputText('Chúng tôi cần làm rõ phương thức giao nhận 200 kg màng thử nghiệm.')}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 text-gray-700 hover:text-[#0F4C81] border border-gray-200 rounded-full shrink-0 transition-colors cursor-pointer"
                  >
                    Hỏi về phương thức thử nghiệm
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputText('Đề nghị Quản trị viên CASIC giải thích rõ quy trình giải ngân hỗ trợ 30%.')}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 text-gray-700 hover:text-[#0F4C81] border border-gray-200 rounded-full shrink-0 transition-colors cursor-pointer"
                  >
                    Hỏi cơ chế hỗ trợ CASIC
                  </button>
                </div>

                {/* 4. THANH NHẬP LIỆU CHAT DƯỚI ĐÁY */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 bg-white border-t border-gray-200 flex items-center gap-2"
                >
                  <button
                    type="button"
                    className="p-2.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors shrink-0 relative cursor-pointer"
                    title={isNdaSigned ? 'Đính kèm tài liệu trao đổi' : 'Cần ký NDA để gửi tệp bảo mật'}
                  >
                    <Paperclip className="w-4 h-4" />
                    {!isNdaSigned && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
                    )}
                  </button>

                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Nhập nội dung trao đổi cùng Bên cung cấp và Quản trị viên CASIC..."
                    className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] transition-all"
                  />

                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="px-4 py-2.5 bg-[#0F4C81] hover:bg-[#0B3A66] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs shrink-0 cursor-pointer"
                  >
                    <span>Gửi</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
            )}

            {/* ================================================ */}
            {/* TAB CONTENT: TAB 2 - TÀI LIỆU KỸ THUẬT           */}
            {/* ================================================ */}
            {activeTab === 'doc' && (
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Tài liệu công nghệ & Thẩm tra</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Kho lưu trữ 3 lớp bảo mật theo phân quyền thỏa thuận eTechbank.</p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0F4C81] hover:bg-[#0B3A66] text-white text-xs font-semibold rounded-lg shadow-2xs cursor-pointer"
                  >
                    <span>+ Tải tài liệu lên</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {MOCK_DOCS.map((doc) => {
                    const isLocked = doc.tier === 'cond' && !isNdaSigned;
                    const isSecret = doc.tier === 'sec';

                    return (
                      <div
                        key={doc.id}
                        className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                          isLocked
                            ? 'bg-amber-50/30 border-amber-200'
                            : isSecret
                            ? 'bg-gray-50/50 border-gray-200'
                            : 'bg-white border-gray-200 hover:border-gray-300 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className={`p-2.5 rounded-lg shrink-0 ${
                            doc.ext === 'pdf' ? 'bg-red-50 text-red-600 border border-red-200' :
                            doc.ext === 'xls' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                            'bg-gray-100 text-gray-600 border border-gray-300'
                          }`}>
                            {doc.ext === 'pdf' ? <FileText className="w-5 h-5" /> :
                             doc.ext === 'xls' ? <FileSpreadsheet className="w-5 h-5" /> :
                             <Lock className="w-5 h-5" />}
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-gray-900 text-sm leading-snug">
                                {doc.name}
                              </h3>
                              {doc.tier === 'pub' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Công khai
                                </span>
                              )}
                              {doc.tier === 'cond' && (
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  isNdaSigned
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-orange-100 text-orange-700 border border-orange-200'
                                }`}>
                                  {isNdaSigned ? '✔ Đã mở khóa qua NDA' : '⚠ Cần ký NDA'}
                                </span>
                              )}
                              {doc.tier === 'sec' && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700 border border-gray-300">
                                  🔒 Bảo mật bí quyết
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-2">
                              <span>Tải bởi: <strong>{doc.by}</strong></span>
                              <span>•</span>
                              <span>{doc.size}</span>
                              <span>•</span>
                              <span>{doc.time}</span>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">
                              {doc.desc}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          {isLocked ? (
                            <button
                              type="button"
                              onClick={() => setActiveTab('nda')}
                              className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-semibold shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              Ký NDA để mở khóa
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg text-xs font-medium border border-gray-200 inline-flex items-center gap-1 cursor-pointer"
                                title="Xem trước tài liệu"
                              >
                                <Eye className="w-4 h-4" />
                                <span className="hidden sm:inline">Xem</span>
                              </button>
                              <button
                                type="button"
                                className="p-2 text-[#0F4C81] hover:text-[#0B3A66] hover:bg-blue-50 rounded-lg text-xs font-medium border border-blue-200 inline-flex items-center gap-1 cursor-pointer"
                                title="Tải xuống tệp tin"
                              >
                                <Download className="w-4 h-4" />
                                <span className="hidden sm:inline">Tải về</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================================================ */}
            {/* TAB CONTENT: TAB 3 - THỎA THUẬN BẢO MẬT (NDA)  */}
            {/* ================================================ */}
            {activeTab === 'nda' && (
              <div className="p-5 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Thỏa thuận Bảo mật Thông tin (NDA điện tử)
                    </h2>
                    <p className="text-xs text-gray-500">Mã văn bản: CASIC-NDA-2026-CH0031</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    isNdaSigned ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {isNdaSigned ? '✔ Đã ký kết hợp lệ' : '⏳ Chờ bạn ký xác nhận'}
                  </span>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs text-gray-700 space-y-3 leading-relaxed">
                  <p>
                    Căn cứ theo Quy chế bảo mật thông tin và chuyển giao công nghệ sàn eTechbank - CASIC Hub, các bên cam kết:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-gray-600">
                    <li>Chỉ sử dụng dữ liệu màng sinh học nano phục vụ mục đích thử nghiệm 200 kg xoài cát theo cơ hội CH-0031.</li>
                    <li>Không sao chép, phân phối hoặc cung cấp công thức tỷ lệ pha chế cho bất kỳ bên thứ ba nào.</li>
                    <li>Thời hạn bảo mật có hiệu lực 03 năm kể từ ngày ký xác thực điện tử.</li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-white border border-gray-200 rounded-lg space-y-1">
                    <span className="text-[11px] text-gray-400 uppercase font-semibold">Bên cung cấp</span>
                    <p className="text-xs font-bold text-gray-800">ĐH Cần Thơ</p>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Đã ký (24/10/2026)
                    </span>
                  </div>

                  <div className="p-3 bg-white border border-gray-200 rounded-lg space-y-1">
                    <span className="text-[11px] text-gray-400 uppercase font-semibold">Trọng tài / Giám sát</span>
                    <p className="text-xs font-bold text-gray-800">CASIC Hub</p>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Đã xác thực (24/10/2026)
                    </span>
                  </div>

                  <div className={`p-3 rounded-lg space-y-1 border ${
                    isNdaSigned ? 'bg-white border-gray-200' : 'bg-orange-50 border-orange-200'
                  }`}>
                    <span className="text-[11px] text-gray-400 uppercase font-semibold">Bên nhu cầu</span>
                    <p className="text-xs font-bold text-gray-800">HTX Xoài Cao Lãnh</p>
                    {isNdaSigned ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Đã ký điện tử
                      </span>
                    ) : (
                      <span className="text-[11px] text-orange-600 font-bold">
                        Chưa ký thỏa thuận
                      </span>
                    )}
                  </div>
                </div>

                {!isNdaSigned ? (
                  <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-xl flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-orange-950">Xác nhận chữ ký điện tử doanh nghiệp</h4>
                      <p className="text-xs text-orange-800">Sử dụng tài khoản xác thực eTechbank để ký nhanh trong 1 click.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignNdaQuick}
                      className="px-4 py-2 bg-[#0F4C81] hover:bg-[#0B3A66] text-white rounded-lg text-xs font-bold shadow-xs transition-colors shrink-0 cursor-pointer"
                    >
                      Ký thỏa thuận ngay
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-900 text-xs font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Thỏa thuận đã có đầy đủ 3 bên tham gia ký xác thực. Toàn bộ tài liệu có điều kiện đã sẵn sàng xem và tải về.</span>
                  </div>
                )}
              </div>
            )}

            {/* ================================================ */}
            {/* TAB CONTENT: TAB 4 - BÁO GIÁ & ĐỀ XUẤT           */}
            {/* ================================================ */}
            {activeTab === 'quote' && (
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Báo giá dịch vụ & Dự toán thử nghiệm</h2>
                    <p className="text-xs text-gray-500">Đã áp dụng chính sách trợ giá 30% từ Quỹ Phát triển ĐMST CASIC.</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 bg-blue-50 text-[#0F4C81] rounded-md border border-blue-200">
                    Mã báo giá: BG-001
                  </span>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">Hạng mục triển khai</th>
                        <th className="py-2.5 px-3">Khối lượng</th>
                        <th className="py-2.5 px-3">Đơn giá gốc</th>
                        <th className="py-2.5 px-3">Hỗ trợ CASIC (30%)</th>
                        <th className="py-2.5 px-3 text-right">Thực chi HTX</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr>
                        <td className="py-3 px-3 font-medium text-gray-900">
                          Dung dịch phủ sinh học chitosan nano & tinh dầu tràm
                        </td>
                        <td className="py-3 px-3 text-gray-600">Đủ cho 200 kg</td>
                        <td className="py-3 px-3 text-gray-500 line-through">4.500.000 đ</td>
                        <td className="py-3 px-3 text-emerald-600 font-medium">-1.350.000 đ</td>
                        <td className="py-3 px-3 text-right font-bold text-gray-900">3.150.000 đ</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 font-medium text-gray-900">
                          Chuyên gia ĐH Cần Thơ chuyển giao kỹ thuật tận nơi
                        </td>
                        <td className="py-3 px-3 text-gray-600">02 ngày công</td>
                        <td className="py-3 px-3 text-gray-500 line-through">6.000.000 đ</td>
                        <td className="py-3 px-3 text-emerald-600 font-medium">-1.800.000 đ</td>
                        <td className="py-3 px-3 text-right font-bold text-gray-900">4.200.000 đ</td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-gray-50 border-t border-gray-200 font-bold">
                      <tr>
                        <td colSpan={4} className="py-3 px-3 text-gray-700">Tổng chi phí thử nghiệm thực tế:</td>
                        <td className="py-3 px-3 text-right text-sm text-[#0F4C81]">7.350.000 đ</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* ================================================ */}
            {/* TAB CONTENT: TAB 5 - LỊCH HỌP & VIỆC CẦN LÀM     */}
            {/* ================================================ */}
            {activeTab === 'meet_todo' && (
              <div className="p-5 space-y-4">
                <h2 className="text-base font-bold text-gray-900">Lịch họp & Danh sách công việc phối hợp</h2>
                <div className="space-y-3">
                  <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-gray-900">1. Họp trực tuyến thống nhất lịch thử nghiệm 200kg</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-[#0F4C81] font-semibold border border-blue-200">
                        28/10 · 09:00
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">Thành phần: Nhóm nghiên cứu ĐHCT, Ban Quản trị HTX Xoài và Quản trị viên CASIC.</p>
                  </div>
                  <div className="p-4 bg-white border border-gray-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-gray-900">2. Thu hoạch 200 kg xoài cát Hòa Lộc đủ độ chín</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-orange-50 text-orange-700 font-semibold border border-orange-200">
                        Hạn: 02/11/2026
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">Người phụ trách: Ông Nguyễn Văn Thuận (HTX Xoài Cao Lãnh).</p>
                  </div>
                </div>
              </div>
            )}

            {/* ================================================ */}
            {/* TAB CONTENT: TAB 6 - NHẬT KÝ HOẠT ĐỘNG           */}
            {/* ================================================ */}
            {activeTab === 'log' && (
              <div className="p-5 space-y-4">
                <h2 className="text-base font-bold text-gray-900">Nhật ký hoạt động thời gian thực (Audit Log)</h2>
                <div className="space-y-2">
                  {[
                    { time: '24/10 10:45', user: 'Quản trị viên CASIC', action: 'Gửi đề nghị ký NDA và thẩm định phương án báo giá BG-001' },
                    { time: '24/10 09:30', user: 'PGS.TS Trần Minh Khoa', action: 'Tải lên 2 tài liệu kỹ thuật có điều kiện' },
                    { time: '20/10 14:00', user: 'Hệ thống eTechbank', action: 'Khởi tạo phòng trao đổi số cơ hội CH-0031' }
                  ].map((log, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg text-xs flex items-center justify-between border border-gray-100">
                      <div>
                        <strong className="text-gray-800">{log.user}:</strong> {log.action}
                      </div>
                      <span className="text-gray-400 font-mono text-[11px] shrink-0">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </main>

          {/* ================================================== */}
          {/* CỘT PHẢI (4 / 12 COLS): TIỆN ÍCH, THÀNH VIÊN       */}
          {/* ================================================== */}
          <aside className="lg:col-span-4 space-y-5 sticky top-24">
            
            {/* ================================================ */}
            {/* KHỐI 1: 'VIỆC CỦA BẠN' (ACTION CARD ĐÃ TINH CHỈNH) */}
            {/* - Card trắng, viền border-gray-200, shadow nhẹ     */}
            {/* - Tiêu đề có icon tia sét màu vàng                 */}
            {/* - Badge 'Cần ký NDA' màu vàng cam nhạt             */}
            {/* - Nút 'Ký thỏa thuận ngay' màu Primary + ArrowRight */}
            {/* ================================================ */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow transition-shadow p-5 space-y-4">
              
              <div className="flex items-center justify-between">
                {/* Tiêu đề có icon tia sét màu vàng */}
                <div className="flex items-center gap-1.5 font-bold text-sm text-gray-900">
                  <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <span>Việc của bạn</span>
                </div>

                {/* Badge 'Cần ký NDA' chuyển sang màu vàng cam nhạt */}
                {!isNdaSigned ? (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-600">
                    Cần ký NDA
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                    Đã hoàn thành
                  </span>
                )}
              </div>

              {!isNdaSigned ? (
                <>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-snug">
                      Ký Thỏa thuận Bảo mật Thông tin (NDA)
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Ký kết điện tử để mở khóa toàn bộ tài liệu kỹ thuật nano sinh học lớp Truy cập có điều kiện và xem chi tiết định mức.
                    </p>
                  </div>

                  {/* Nút 'Ký thỏa thuận ngay' giữ màu Primary, thêm icon ArrowRight */}
                  <button
                    type="button"
                    onClick={() => setActiveTab('nda')}
                    className="w-full py-2.5 px-4 bg-[#0F4C81] hover:bg-[#0B3A66] text-white rounded-lg text-xs font-bold shadow-xs hover:shadow transition-all inline-flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>Ký thỏa thuận ngay</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-snug">
                      Duyệt phương án Báo giá BG-001
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Báo giá thử nghiệm 200kg đã được Quỹ ĐMST CASIC duyệt hỗ trợ 30%. Hãy xem xét và phản hồi cho bên cung cấp.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('quote')}
                    className="w-full py-2.5 px-4 bg-[#0F4C81] hover:bg-[#0B3A66] text-white rounded-lg text-xs font-bold shadow-xs hover:shadow transition-all inline-flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>Xem chi tiết báo giá</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </>
              )}
            </div>

            {/* ================================================ */}
            {/* KHỐI 2: 'THÀNH VIÊN PHÒNG TRAO ĐỔI'                */}
            {/* - Avatar dạng vòng tròn có chữ cái đầu             */}
            {/* - Badge 'Đã xác minh' tick xanh nhỏ gọn             */}
            {/* - Style rõ ràng cho Bên cung cấp, Nhu cầu, CASIC   */}
            {/* ================================================ */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h3 className="font-bold text-sm text-gray-900">Thành viên phòng trao đổi</h3>
                <span className="text-[11px] text-gray-400 font-medium">4 nhân sự</span>
              </div>

              <div className="space-y-3.5">
                {ROOM_MEMBERS.map((member, i) => (
                  <div key={i} className="flex items-start gap-3">
                    
                    {/* AVATAR DẠNG VÒNG TRÒN CÓ CHỮ CÁI ĐẦU */}
                    <div
                      className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-xs border ${member.avatarColor}`}
                    >
                      {member.initials}
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-gray-900 truncate">
                          {member.name}
                        </span>

                        {/* BADGE 'ĐÃ XÁC MINH' TICK XANH NHỎ VÀ GỌN HƠN */}
                        {member.verified && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                            <Check className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
                            Đã xác minh
                          </span>
                        )}
                      </div>

                      {/* STYLE VAI TRÒ RÕ RÀNG */}
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <span
                          className={`font-semibold px-1.5 py-0.2 rounded text-[10px] ${
                            member.role === 'Bên cung cấp'
                              ? 'bg-blue-50 text-blue-700'
                              : member.role === 'Bên nhu cầu'
                              ? 'bg-emerald-50 text-emerald-700'
                              : member.role === 'Trọng tài CASIC'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-purple-50 text-purple-700'
                          }`}
                        >
                          {member.role}
                        </span>
                        <span className="text-gray-500 truncate">• {member.rep}</span>
                      </div>

                      {member.repTitle && (
                        <p className="text-[11px] text-gray-400 truncate">
                          {member.repTitle}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tình trạng pháp lý thỏa thuận */}
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Tình trạng thỏa thuận:</span>
                  <span className={`font-semibold ${isNdaSigned ? 'text-emerald-600' : 'text-orange-600'}`}>
                    {isNdaSigned ? '✔ Đã ký NDA' : '⚠ Chưa ký kết NDA'}
                  </span>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    className="w-full py-2 px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    + Mời thêm chuyên gia phản biện
                  </button>

                  <button
                    type="button"
                    disabled={!isNdaSigned}
                    className="w-full py-2 px-3 bg-gray-50 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title={isNdaSigned ? 'Tải trọn bộ hồ sơ cơ hội' : 'Chỉ mở khi hai bên ký NDA'}
                  >
                    <Download className="w-3.5 h-3.5 text-gray-500" />
                    <span>Tải trọn bộ hồ sơ (ZIP)</span>
                  </button>
                  {!isNdaSigned && (
                    <span className="text-[10px] text-center text-orange-600">
                      🔒 Tệp ZIP sẽ mở khóa sau khi ký NDA
                    </span>
                  )}
                </div>
              </div>

            </div>

          </aside>

        </div>
      </div>

    </div>
  );
};

export default DealRoom;
