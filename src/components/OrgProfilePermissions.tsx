import React, { useState, useMemo } from 'react';

export type OrgRole = 'admin' | 'researcher' | 'expert' | 'legal';
export type OrgMemberStatus = 'active' | 'pending';
export type ConditionalRequirement = 'nda' | 'kyc' | 'manual';
export type OrgTabKey = 'members' | 'security' | 'legal';

export interface OrgMember {
  id: number;
  name: string;
  email: string;
  role: OrgRole;
  status: OrgMemberStatus;
  avatar: string;
}

export interface AuditLogItem {
  id: number;
  time: string;
  user: string;
  action: string;
}

export interface SecuritySettings {
  publicLayer: boolean;
  conditionalLayer: boolean;
  conditionalRequirement: ConditionalRequirement;
  classifiedLayer: boolean;
}

export interface LegalDocumentItem {
  id: string;
  name: string;
  desc: string;
  size: string;
  date: string;
}

export interface OrgProfilePermissionsProps {
  initialTab?: OrgTabKey;
}

/**
 * Component Trang 'Hồ sơ Tổ chức & Phân quyền' (Organization Profile & Permissions)
 * Nền tảng eTechbank - CASIC Hub
 * Công nghệ: React + TypeScript + Tailwind CSS (Đồng bộ bộ icon Lucide nét mảnh)
 */
export const OrgProfilePermissions: React.FC<OrgProfilePermissionsProps> = ({
  initialTab = 'members'
}) => {
  // Trạng thái Tab hiện tại ('members' | 'security' | 'legal')
  const [activeTab, setActiveTab] = useState<OrgTabKey>(initialTab);

  // Từ khóa tìm kiếm nhân sự
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Phân trang nhân sự
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Trạng thái modal mời thành viên
  const [isInviteModalOpen, setIsInviteModalOpen] = useState<boolean>(false);
  const [inviteForm, setInviteForm] = useState<{
    name: string;
    email: string;
    role: OrgRole;
    message: string;
  }>({
    name: '',
    email: '',
    role: 'researcher',
    message: 'Mời bạn tham gia đội ngũ nghiên cứu và chuyển giao công nghệ của Trường Đại học Cần Thơ trên eTechbank.'
  });

  // Trạng thái đổi mật khẩu
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPwd, setShowPwd] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Thông báo toast phản hồi
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Danh sách nhân sự mẫu của tổ chức (Đầy đủ 12 thành viên để minh họa phân trang)
  const [members, setMembers] = useState<OrgMember[]>([
    { id: 1, name: 'PGS.TS. Trần Minh Khoa', email: 'khoatm@ctu.edu.vn', role: 'admin', status: 'active', avatar: 'K' },
    { id: 2, name: 'TS. Nguyễn Văn A', email: 'nguyenvana@ctu.edu.vn', role: 'researcher', status: 'active', avatar: 'A' },
    { id: 3, name: 'ThS. Lê Thị B', email: 'lethib@ctu.edu.vn', role: 'expert', status: 'active', avatar: 'B' },
    { id: 4, name: 'CN. Phạm Hoàng C', email: 'phamhoangc@ctu.edu.vn', role: 'legal', status: 'pending', avatar: 'C' },
    { id: 5, name: 'ThS. Đỗ Minh D', email: 'dominhd@ctu.edu.vn', role: 'researcher', status: 'pending', avatar: 'D' },
    { id: 6, name: 'GS.TS. Võ Tấn Thành', email: 'thanhvt@ctu.edu.vn', role: 'researcher', status: 'active', avatar: 'T' },
    { id: 7, name: 'TS. Huỳnh Kim Yến', email: 'yenhk@ctu.edu.vn', role: 'expert', status: 'active', avatar: 'Y' },
    { id: 8, name: 'ThS. Đặng Hữu Trí', email: 'tridh@ctu.edu.vn', role: 'researcher', status: 'active', avatar: 'T' },
    { id: 9, name: 'CN. Lâm Mỹ Duyên', email: 'duyenlm@ctu.edu.vn', role: 'legal', status: 'active', avatar: 'D' },
    { id: 10, name: 'TS. Bùi Quốc Thái', email: 'thaibq@ctu.edu.vn', role: 'researcher', status: 'active', avatar: 'T' },
    { id: 11, name: 'ThS. Châu Ngọc Hân', email: 'hancn@ctu.edu.vn', role: 'expert', status: 'pending', avatar: 'H' },
    { id: 12, name: 'Kỹ sư Mai Văn Phú', email: 'phumv@ctu.edu.vn', role: 'researcher', status: 'active', avatar: 'P' }
  ]);

  // Cài đặt 3 Lớp Bảo mật dữ liệu
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    publicLayer: true,
    conditionalLayer: true,
    conditionalRequirement: 'nda',
    classifiedLayer: true
  });

  // Nhật ký hoạt động (Audit Log)
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([
    {
      id: 1,
      time: '10:30 Hôm nay',
      user: 'Admin PGS.TS Trần Minh Khoa',
      action: 'Đã thay đổi quyền của TS. Nguyễn Văn A thành Nhà nghiên cứu'
    },
    {
      id: 2,
      time: '09:15 Hôm nay',
      user: 'Admin PGS.TS Trần Minh Khoa',
      action: 'Cập nhật điều kiện mặc định Lớp Có điều kiện: Bắt buộc ký NDA'
    },
    {
      id: 3,
      time: '16:45 Hôm qua',
      user: 'CN. Phạm Hoàng C',
      action: 'Đã gửi yêu cầu tham gia tổ chức với vai trò Kế toán/Pháp lý'
    },
    {
      id: 4,
      time: '14:20 25/10',
      user: 'Admin PGS.TS Trần Minh Khoa',
      action: 'Kích hoạt chính sách mã hóa bảo mật Lớp Tối mật (Know-how)'
    }
  ]);

  // Map nhãn vai trò
  const roleLabels: Record<OrgRole, string> = {
    admin: 'Quản trị viên',
    researcher: 'Nhà nghiên cứu',
    expert: 'Chuyên gia',
    legal: 'Kế toán/Pháp lý'
  };

  // Danh sách tài liệu pháp lý & chứng thực
  const legalFiles: LegalDocumentItem[] = [
    {
      id: 'f1',
      name: 'Giay_chung_nhan_hoat_dong_KHCN_CTU.pdf',
      desc: 'Số 48/ĐK-KHCN do Bộ KH&CN cấp',
      size: '2.4 MB',
      date: '15/04/2021'
    },
    {
      id: 'f2',
      name: 'Quyet_dinh_bo_nhiem_dai_dien_phap_luat.pdf',
      desc: 'Hiệu trưởng đương nhiệm · Bộ GD&ĐT',
      size: '1.8 MB',
      date: '20/11/2023'
    },
    {
      id: 'f3',
      name: 'Giay_xac_nhan_tai_khoan_ngan_hang_VCB.pdf',
      desc: 'TK Vietcombank · 0111.000.289.999',
      size: '850 KB',
      date: '10/01/2024'
    },
    {
      id: 'f4',
      name: 'Chung_nhan_kiem_dinh_phong_thi_nghiem_ISO.pdf',
      desc: 'Chứng chỉ ISO/IEC 17025 PTN Thủy sản',
      size: '3.2 MB',
      date: '18/06/2024'
    }
  ];

  // Lọc danh sách nhân sự theo tìm kiếm
  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return members;
    const q = searchQuery.toLowerCase().trim();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (roleLabels[m.role] && roleLabels[m.role].toLowerCase().includes(q))
    );
  }, [members, searchQuery]);

  // Phân trang danh sách nhân sự
  const totalFiltered = filteredMembers.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const pagedMembers = filteredMembers.slice(startIndex, startIndex + pageSize);
  const displayStart = totalFiltered === 0 ? 0 : startIndex + 1;
  const displayEnd = Math.min(startIndex + pageSize, totalFiltered);

  // Xử lý thay đổi vai trò trực tiếp từ dropdown
  const handleRoleChange = (memberId: number, newRole: OrgRole) => {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;
    const oldRoleLabel = roleLabels[member.role] || member.role;
    const newRoleLabel = roleLabels[newRole] || newRole;

    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
    );

    setAuditLogs((prev) => [
      {
        id: Date.now(),
        time: 'Vừa xong',
        user: 'Admin PGS.TS Trần Minh Khoa',
        action: `Đã thay đổi quyền của ${member.name} từ ${oldRoleLabel} sang ${newRoleLabel}`
      },
      ...prev
    ]);

    showToast(`Đã cập nhật vai trò của ${member.name} thành "${newRoleLabel}".`);
  };

  // Xóa nhân sự khỏi tổ chức
  const handleDeleteMember = (memberId: number) => {
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    if (member.role === 'admin' && members.filter((m) => m.role === 'admin').length <= 1) {
      alert('Không thể xóa quản trị viên duy nhất của tổ chức.');
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn xóa "${member.name}" khỏi tổ chức không?`)) {
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
      setAuditLogs((prev) => [
        {
          id: Date.now(),
          time: 'Vừa xong',
          user: 'Admin PGS.TS Trần Minh Khoa',
          action: `Đã xóa thành viên ${member.name} (${member.email}) khỏi tổ chức`
        },
        ...prev
      ]);
      showToast(`Đã xóa ${member.name} khỏi danh sách nhân sự.`);
    }
  };

  // Xử lý gửi lời mời thành viên
  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return;

    const newMember: OrgMember = {
      id: Date.now(),
      name: inviteForm.name.trim(),
      email: inviteForm.email.trim(),
      role: inviteForm.role,
      status: 'pending',
      avatar: inviteForm.name.trim().split(' ').pop()?.charAt(0).toUpperCase() || 'U'
    };

    setMembers((prev) => [newMember, ...prev]);
    setAuditLogs((prev) => [
      {
        id: Date.now(),
        time: 'Vừa xong',
        user: 'Admin PGS.TS Trần Minh Khoa',
        action: `Đã mời thành viên mới ${newMember.name} (${newMember.email}) vai trò ${roleLabels[newMember.role]}`
      },
      ...prev
    ]);

    setIsInviteModalOpen(false);
    setInviteForm({
      name: '',
      email: '',
      role: 'researcher',
      message: 'Mời bạn tham gia đội ngũ nghiên cứu và chuyển giao công nghệ của Trường Đại học Cần Thơ trên eTechbank.'
    });
    showToast(`Đã gửi thư mời thành công tới ${newMember.email}!`);
  };

  // Xử lý đổi mật khẩu
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwdForm.currentPassword.trim()) {
      showToast('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      showToast('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }

    setAuditLogs((prev) => [
      {
        id: Date.now(),
        time: 'Vừa xong',
        user: 'Admin PGS.TS Trần Minh Khoa',
        action: 'Đã cập nhật mật khẩu đăng nhập tài khoản quản trị tổ chức'
      },
      ...prev
    ]);

    setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    showToast('Cập nhật mật khẩu tài khoản thành công!');
  };

  // Xử lý bật/tắt Toggle Switch bảo mật
  const handleToggleSecurity = (field: keyof Omit<SecuritySettings, 'conditionalRequirement'>, layerName: string) => {
    const nextVal = !securitySettings[field];
    setSecuritySettings((prev) => ({ ...prev, [field]: nextVal }));

    setAuditLogs((prev) => [
      {
        id: Date.now(),
        time: 'Vừa xong',
        user: 'Admin PGS.TS Trần Minh Khoa',
        action: `Đã ${nextVal ? 'BẬT' : 'TẮT'} cơ chế hiển thị của ${layerName}`
      },
      ...prev
    ]);
    showToast(`Đã ${nextVal ? 'kích hoạt' : 'tạm dừng'} ${layerName}.`);
  };

  // Đổi điều kiện mặc định Lớp Có điều kiện
  const handleCondReqChange = (val: ConditionalRequirement) => {
    setSecuritySettings((prev) => ({ ...prev, conditionalRequirement: val }));
    const labels: Record<ConditionalRequirement, string> = {
      nda: 'Bắt buộc ký Thỏa thuận Bảo mật (NDA)',
      kyc: 'Xác thực Doanh nghiệp Cấp độ 2 (MST & GPKD)',
      manual: 'Phê duyệt thủ công từ Quản trị viên'
    };
    setAuditLogs((prev) => [
      {
        id: Date.now(),
        time: 'Vừa xong',
        user: 'Admin PGS.TS Trần Minh Khoa',
        action: `Cập nhật điều kiện mặc định Lớp Có điều kiện: ${labels[val] || val}`
      },
      ...prev
    ]);
    showToast('Đã lưu thiết lập điều kiện bảo mật mặc định.');
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800 antialiased pb-16">
      {/* Toast thông báo */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-gray-700 animate-in fade-in duration-200">
          <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* ==================================================== */}
        {/* 1. BREADCRUMB (ĐƯỜNG DẪN CHUẨN MỰC VỚI ICON HOME & CHEVRON) */}
        {/* ==================================================== */}
        <nav className="flex items-center text-sm text-gray-500 mb-6 gap-2" aria-label="Breadcrumb">
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-[#0F4C81] hover:underline transition-colors"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>Trang chủ</span>
          </a>

          {/* Dấu ChevronRight xám */}
          <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <polyline points="9 18 15 12 9 6" />
          </svg>

          {/* Trang hiện tại in đậm, không hover */}
          <span className="text-gray-900 font-semibold">
            Hồ sơ Tổ chức & Phân quyền
          </span>
        </nav>

        {/* Layout 2 Cột: 30% Trái - 70% Phải */}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 items-start">
          
          {/* ========================================== */}
          {/* CỘT TRÁI (30%): THẺ ĐỊNH DANH TỔ CHỨC       */}
          {/* ========================================== */}
          <aside className="lg:col-span-3 sticky top-24 space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
              
              {/* Avatar Logo & Huy hiệu Xác minh */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-900/10 via-blue-50 to-blue-900/20 border border-blue-900/20 flex items-center justify-center font-extrabold text-2xl text-[#0F4C81] shadow-sm shrink-0">
                  CTU
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Đã xác minh
                  </span>
                </div>
              </div>

              {/* Tên Tổ chức & MST */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 leading-snug">
                  Trường Đại học Cần Thơ
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Mã số thuế: <span className="font-semibold text-gray-700">1800156890</span>
                </p>
              </div>

              {/* Tag Vai trò */}
              <div>
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Vai trò trên sàn eTechbank:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-[#0F4C81] border border-blue-100">
                    Bên cung cấp công nghệ
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                    Tổ chức cung ứng dịch vụ
                  </span>
                </div>
              </div>

              {/* Khối Thống kê (Grid 2x2) */}
              <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
                <div className="bg-white p-2.5 rounded-lg border border-gray-100 shadow-2xs">
                  <span className="block text-xl font-extrabold text-[#0F4C81]">18</span>
                  <span className="text-xs text-gray-500 font-medium">Công nghệ đang bán</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-gray-100 shadow-2xs">
                  <span className="block text-xl font-extrabold text-teal-600">12</span>
                  <span className="text-xs text-gray-500 font-medium">Thiết bị / PTN</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-gray-100 shadow-2xs">
                  <span className="block text-xl font-extrabold text-emerald-600">34</span>
                  <span className="text-xs text-gray-500 font-medium">Kết nối thành công</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-gray-100 shadow-2xs">
                  <span className="block text-xl font-extrabold text-amber-600">4.9 ★</span>
                  <span className="text-xs text-gray-500 font-medium">Đánh giá tín nhiệm</span>
                </div>
              </div>

              {/* Nút: Chỉnh sửa Hồ sơ công khai */}
              <button
                type="button"
                onClick={() => showToast('Mở trình chỉnh sửa thông tin hồ sơ công khai.')}
                className="w-full py-2.5 px-4 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700 font-semibold text-sm transition-colors shadow-2xs flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Chỉnh sửa Hồ sơ công khai
              </button>
            </div>
          </aside>

          {/* ========================================== */}
          {/* CỘT PHẢI (70%): KHU VỰC CHỨA CÁC TAB QUẢN LÝ */}
          {/* ========================================== */}
          <section className="lg:col-span-7 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            
            {/* Thanh Tab Ngang trên cùng (Icon Lucide nét mảnh 1.75) */}
            <div className="border-b border-gray-200 bg-white px-6">
              <nav className="flex space-x-6 overflow-x-auto" aria-label="Tabs">
                <button
                  type="button"
                  onClick={() => setActiveTab('members')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 transition-all ${
                    activeTab === 'members'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {/* Icon Lucide Users */}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Quản lý nhân sự</span>
                  <span className="ml-1 bg-blue-50 text-[#0F4C81] text-xs px-2 py-0.5 rounded-full font-bold">
                    {members.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('security')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 transition-all ${
                    activeTab === 'security'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {/* Icon Lucide Shield */}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span>Cài đặt bảo mật</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('legal')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 transition-all ${
                    activeTab === 'legal'
                      ? 'border-[#0F4C81] text-[#0F4C81] font-bold'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {/* Icon Lucide FileText */}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <line x1="10" y1="9" x2="8" y2="9" />
                  </svg>
                  <span>Thông tin pháp lý</span>
                </button>
              </nav>
            </div>

            {/* Nội dung Tab */}
            <div className="p-6">
              
              {/* ==================================================== */}
              {/* 1. NỘI DUNG TAB: QUẢN LÝ NHÂN SỰ (TRỌNG TÂM)          */}
              {/* ==================================================== */}
              {activeTab === 'members' && (
                <div className="space-y-6">
                  {/* Toolbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    {/* Ô tìm kiếm nhân sự có icon kính lúp */}
                    <div className="relative flex-1 max-w-md">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                      </div>
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="Tìm theo họ tên, email hoặc vai trò..."
                        className="block w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50/50 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-transparent transition-all"
                      />
                    </div>

                    {/* Nút + Mời thành viên (Màu Primary xanh đậm) */}
                    <button
                      type="button"
                      onClick={() => setIsInviteModalOpen(true)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0F4C81] hover:bg-[#0B3A66] text-white text-sm font-semibold rounded-lg shadow-sm transition-colors shrink-0"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                      <span>+ Mời thành viên</span>
                    </button>
                  </div>

                  {/* Bảng Danh sách Nhân sự (Table) */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                        <thead className="bg-gray-50/75">
                          <tr>
                            <th scope="col" className="px-5 py-3.5 font-semibold text-gray-600">Thành viên</th>
                            <th scope="col" className="px-5 py-3.5 font-semibold text-gray-600">Vai trò (Role)</th>
                            <th scope="col" className="px-5 py-3.5 font-semibold text-gray-600">Trạng thái</th>
                            <th scope="col" className="px-5 py-3.5 font-semibold text-gray-600 text-center w-20">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {pagedMembers.map((member) => (
                            <tr key={member.id} className="hover:bg-blue-50/30 transition-colors">
                              {/* Cột 1: Avatar nhỏ + Họ tên + Email */}
                              <td className="px-5 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-blue-100 text-[#0F4C81] font-bold flex items-center justify-center text-sm shrink-0 border border-blue-200">
                                    {member.avatar}
                                  </div>
                                  <div>
                                    <div className="font-semibold text-gray-900">{member.name}</div>
                                    <div className="text-xs text-gray-500">{member.email}</div>
                                  </div>
                                </div>
                              </td>

                              {/* Cột 2: Vai trò (Dropdown Select) */}
                              <td className="px-5 py-4 whitespace-nowrap">
                                <div className="relative inline-block w-44">
                                  <select
                                    value={member.role}
                                    onChange={(e) => handleRoleChange(member.id, e.target.value as OrgRole)}
                                    className="block w-full px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0F4C81] focus:border-transparent transition-all cursor-pointer"
                                  >
                                    <option value="admin">Quản trị viên</option>
                                    <option value="researcher">Nhà nghiên cứu</option>
                                    <option value="expert">Chuyên gia</option>
                                    <option value="legal">Kế toán/Pháp lý</option>
                                  </select>
                                </div>
                              </td>

                              {/* Cột 3: Trạng thái (Badge) */}
                              <td className="px-5 py-4 whitespace-nowrap">
                                {member.status === 'active' ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                      <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                    Hoạt động
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                    <svg className="w-3 h-3 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    Chờ xác nhận
                                  </span>
                                )}
                              </td>

                              {/* Cột 4: Hành động (Icon Trash2 Lucide nét mảnh, hover đỏ) */}
                              <td className="px-5 py-4 whitespace-nowrap text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMember(member.id)}
                                  title="Xóa khỏi tổ chức"
                                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors inline-flex items-center justify-center"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M3 6h18" />
                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                    <line x1="10" y1="11" x2="10" y2="17" />
                                    <line x1="14" y1="11" x2="14" y2="17" />
                                  </svg>
                                </button>
                              </td>
                            </tr>
                          ))}

                          {pagedMembers.length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-6 py-10 text-center text-gray-500 text-sm">
                                Không tìm thấy nhân sự phù hợp với từ khóa "{searchQuery}".
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* ==================================================== */}
                    {/* 2. THANH PHÂN TRANG (PAGINATION) BÊN DƯỚI BẢNG        */}
                    {/* ==================================================== */}
                    <div className="bg-gray-50/75 border-t border-gray-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-gray-600">
                      <div className="flex items-center gap-3">
                        <span>
                          Hiển thị <b className="text-gray-900">{displayStart}-{displayEnd}</b> của <b className="text-gray-900">{totalFiltered}</b> nhân sự
                        </span>
                        <span className="text-gray-300">|</span>
                        <div className="flex items-center gap-1.5">
                          <span>Số dòng/trang:</span>
                          <select
                            value={pageSize}
                            onChange={(e) => {
                              setPageSize(Number(e.target.value));
                              setCurrentPage(1);
                            }}
                            className="bg-white border border-gray-300 rounded-md py-1 px-2 text-xs font-medium text-gray-700 shadow-2xs focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
                          >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                          </select>
                        </div>
                      </div>

                      {/* Các nút chuyển trang */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={safeCurrentPage <= 1}
                          className="px-2.5 py-1.5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors"
                        >
                          Trước
                        </button>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setCurrentPage(p)}
                            className={`min-w-8 py-1.5 px-2 rounded-md font-medium text-xs transition-colors ${
                              p === safeCurrentPage
                                ? 'bg-[#0F4C81] text-white shadow-2xs font-bold'
                                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {p}
                          </button>
                        ))}

                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={safeCurrentPage >= totalPages}
                          className="px-2.5 py-1.5 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors"
                        >
                          Sau
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 italic">
                    * Lưu ý: Thay đổi phân quyền vai trò sẽ có hiệu lực tức thì và được hệ sinh thái tự động lưu vết vào Nhật ký hoạt động.
                  </p>
                </div>
              )}

              {/* ==================================================== */}
              {/* 2. NỘI DUNG TAB: CÀI ĐẶT BẢO MẬT & ĐỔI MẬT KHẨU       */}
              {/* ==================================================== */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      Cài đặt Phân lớp Dữ liệu & Bảo mật Tổ chức
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Cấu hình hiển thị theo tiêu chuẩn an toàn 3 lớp bảo mật của eTechbank và trung tâm kiểm định CASIC.
                    </p>
                  </div>

                  {/* Khối 1: Lớp Công khai (Icon Globe nét mảnh) */}
                  <div className="p-5 rounded-xl border border-gray-200 bg-white shadow-2xs hover:border-gray-300 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="2" y1="12" x2="22" y2="12" />
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                          </svg>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-sm text-gray-900">Lớp Công khai (Public Tier)</h4>
                            <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Đang mở toàn sàn
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed max-w-xl">
                            Hiển thị cho tất cả khách vãng lai và đối tác tra cứu: Tên đề tài, tóm tắt giải pháp, cấp độ hoàn thiện công nghệ (TRL) và bài toán doanh nghiệp giải quyết.
                          </p>
                        </div>
                      </div>

                      {/* Toggle Switch */}
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={securitySettings.publicLayer}
                          onChange={() => handleToggleSecurity('publicLayer', 'Lớp Công khai')}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* Khối 2: Lớp Có điều kiện (Icon LockOpen nét mảnh) */}
                  <div className="p-5 rounded-xl border border-gray-200 bg-white shadow-2xs hover:border-gray-300 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-sm text-gray-900">Lớp Có điều kiện (Conditional Access)</h4>
                            <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              Yêu cầu điều kiện
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed max-w-xl mb-3">
                            Bảo vệ thông số kỹ thuật chi tiết, báo cáo thử nghiệm thực tế, kết quả đo kiểm phòng lab và tài liệu chào giá chuyển giao.
                          </p>

                          {/* Dropdown chọn điều kiện mặc định */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                            <span className="text-xs font-semibold text-gray-700">Điều kiện tiên quyết mặc định:</span>
                            <select
                              value={securitySettings.conditionalRequirement}
                              onChange={(e) => handleCondReqChange(e.target.value as ConditionalRequirement)}
                              className="text-xs font-medium bg-gray-50 border border-gray-300 rounded-lg px-3 py-1.5 text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition-all cursor-pointer"
                            >
                              <option value="nda">Bắt buộc ký Thỏa thuận Bảo mật (NDA)</option>
                              <option value="kyc">Xác thực Doanh nghiệp Cấp độ 2 (MST & GPKD)</option>
                              <option value="manual">Phê duyệt thủ công từ Quản trị viên</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Toggle Switch */}
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={securitySettings.conditionalLayer}
                          onChange={() => handleToggleSecurity('conditionalLayer', 'Lớp Có điều kiện')}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* Khối 3: Lớp Bảo mật - Tối mật (Icon Lock kín nét mảnh) */}
                  <div className="p-5 rounded-xl border border-gray-200 bg-white shadow-2xs hover:border-gray-300 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-sm text-gray-900">Lớp Bảo mật (Tối mật - Know-how & Trade Secrets)</h4>
                            <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                              Mã hóa cấp cao
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed max-w-xl">
                            Bảo vệ bí quyết công nghệ cốt lõi, công thức bào chế độc quyền và bản vẽ chi tiết kỹ thuật. Chỉ mở trong phòng Deal Room khi có sự chấp thuận từ CASIC.
                          </p>
                        </div>
                      </div>

                      {/* Toggle Switch */}
                      <label className="relative inline-flex items-center cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={securitySettings.classifiedLayer}
                          onChange={() => handleToggleSecurity('classifiedLayer', 'Lớp Bảo mật (Tối mật)')}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* ==================================================== */}
                  {/* 5. KHỐI MỚI: THAY ĐỔI MẬT KHẨU TÀI KHOẢN              */}
                  {/* ==================================================== */}
                  <div className="p-5 rounded-xl border border-gray-200 bg-white shadow-2xs">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0F4C81] flex items-center justify-center shrink-0 border border-blue-100">
                        {/* Icon KeyRound */}
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                          <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-gray-900">Thay đổi mật khẩu</h4>
                        <p className="text-xs text-gray-500">Cập nhật mật khẩu định kỳ để bảo vệ quyền quản trị tổ chức và dữ liệu công nghệ.</p>
                      </div>
                    </div>

                    <form onSubmit={handleChangePassword} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Mật khẩu hiện tại */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Mật khẩu hiện tại</label>
                          <div className="relative">
                            <input
                              type={showPwd.current ? 'text' : 'password'}
                              required
                              value={pwdForm.currentPassword}
                              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                              placeholder="Nhập mật khẩu hiện tại"
                              className="w-full text-xs px-3 py-2 pr-9 border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPwd({ ...showPwd, current: !showPwd.current })}
                              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Mật khẩu mới */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Mật khẩu mới</label>
                          <div className="relative">
                            <input
                              type={showPwd.new ? 'text' : 'password'}
                              required
                              minLength={8}
                              value={pwdForm.newPassword}
                              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                              placeholder="Tối thiểu 8 ký tự"
                              className="w-full text-xs px-3 py-2 pr-9 border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPwd({ ...showPwd, new: !showPwd.new })}
                              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Nhập lại mật khẩu mới */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Nhập lại mật khẩu mới</label>
                          <div className="relative">
                            <input
                              type={showPwd.confirm ? 'text' : 'password'}
                              required
                              minLength={8}
                              value={pwdForm.confirmPassword}
                              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                              placeholder="Khớp với mật khẩu mới"
                              className="w-full text-xs px-3 py-2 pr-9 border border-gray-300 rounded-lg bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPwd({ ...showPwd, confirm: !showPwd.confirm })}
                              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#0F4C81] hover:bg-[#0B3A66] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>Cập nhật mật khẩu</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Bảng Nhật ký hoạt động (Audit Log) */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                        Nhật ký hoạt động bảo mật & phân quyền (Audit Log)
                      </h4>
                      <span className="text-xs text-gray-400">Ghi nhận tự động bởi hệ thống</span>
                    </div>

                    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
                      <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 font-semibold text-gray-600 w-32">Thời gian</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 w-56">Người thực hiện</th>
                            <th className="px-4 py-3 font-semibold text-gray-600">Nội dung sự kiện</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {auditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-gray-50/50">
                              <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{log.time}</td>
                              <td className="px-4 py-3 font-semibold text-gray-900">{log.user}</td>
                              <td className="px-4 py-3 text-gray-600">{log.action}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================================================== */}
              {/* 3. NỘI DUNG TAB: THÔNG TIN PHÁP LÝ & FILE CARDS        */}
              {/* ==================================================== */}
              {activeTab === 'legal' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-gray-900">Hồ sơ Pháp lý & Định danh Tổ chức</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Thông tin chính thức phục vụ ký kết thỏa thuận chuyển giao công nghệ và đối soát hợp đồng điện tử.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Đã được CASIC xác thực
                    </span>
                  </div>

                  {/* Bảng Key-Value Thông tin Pháp lý */}
                  <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-6">
                    <dl className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6 text-xs">
                      <dt className="text-gray-500 font-medium">Tên tiếng Việt</dt>
                      <dd className="sm:col-span-2 text-gray-900 font-bold">Trường Đại học Cần Thơ</dd>

                      <dt className="text-gray-500 font-medium">Tên quốc tế</dt>
                      <dd className="sm:col-span-2 text-gray-800">Can Tho University (CTU)</dd>

                      <dt className="text-gray-500 font-medium">Mã số thuế</dt>
                      <dd className="sm:col-span-2 text-gray-800 font-semibold">
                        1800156890 <span className="text-gray-400 font-normal">(Cấp ngày 15/03/2005 tại Cục Thuế Cần Thơ)</span>
                      </dd>

                      <dt className="text-gray-500 font-medium">Cơ quan chủ quản</dt>
                      <dd className="sm:col-span-2 text-gray-800">Bộ Giáo dục và Đào tạo</dd>

                      <dt className="text-gray-500 font-medium">Người đại diện pháp luật</dt>
                      <dd className="sm:col-span-2 text-gray-900 font-bold">PGS.TS. Trần Minh Khoa - Hiệu trưởng</dd>

                      <dt className="text-gray-500 font-medium">Địa chỉ trụ sở</dt>
                      <dd className="sm:col-span-2 text-gray-800">Khu II, Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ</dd>

                      <dt className="text-gray-500 font-medium">Điện thoại / Email</dt>
                      <dd className="sm:col-span-2 text-gray-800">(0292) 3832663 · dhct@ctu.edu.vn</dd>

                      <dt className="text-gray-500 font-medium">Tài khoản thanh toán</dt>
                      <dd className="sm:col-span-2 text-gray-800 font-medium">0111.000.289.999 tại Vietcombank Chi nhánh Cần Thơ</dd>
                    </dl>
                  </div>

                  {/* ==================================================== */}
                  {/* 4. THIẾT KẾ MỚI: FILE CARDS CHO VĂN BẢN CHỨNG THỰC   */}
                  {/* ==================================================== */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">Văn bản chứng thực & Giấy phép lưu chiểu</h4>
                        <p className="text-xs text-gray-500">Các tài liệu đã được ký số và bảo mật lưu trữ trên eTechbank</p>
                      </div>
                      <span className="text-xs text-gray-400">{legalFiles.length} tài liệu hợp lệ</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {legalFiles.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:border-[#0F4C81] hover:shadow-sm transition-all"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            {/* Icon PDF đỏ chuyên nghiệp */}
                            <div className="w-11 h-11 rounded-lg bg-red-50 text-red-600 border border-red-200 flex flex-col items-center justify-center shrink-0">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                                <polyline points="14 2 14 8 20 8" />
                              </svg>
                              <span className="text-[8px] font-black uppercase tracking-wider -mt-0.5">PDF</span>
                            </div>

                            <div className="min-w-0">
                              <div className="font-semibold text-xs text-gray-900 truncate" title={f.name}>
                                {f.name}
                              </div>
                              <div className="text-2xs text-gray-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                                <span>{f.desc}</span>
                                <span>·</span>
                                <span>{f.size}</span>
                              </div>
                            </div>
                          </div>

                          {/* 2 Nút Xem trước (Eye) & Tải xuống (Download) dạng outline button */}
                          <div className="flex items-center gap-2 shrink-0 ml-3">
                            <button
                              type="button"
                              onClick={() => showToast(`Đang mở bản xem trước: ${f.name}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-blue-50 hover:text-[#0F4C81] hover:border-blue-300 border border-gray-300 rounded-lg transition-colors shadow-2xs"
                              title="Xem trước tài liệu"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                              <span>Xem</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => showToast(`Bắt đầu tải về tệp: ${f.name}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-blue-50 hover:text-[#0F4C81] hover:border-blue-300 border border-gray-300 rounded-lg transition-colors shadow-2xs"
                              title="Tải xuống tệp"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                              </svg>
                              <span>Tải về</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* ==================================================== */}
      {/* MODAL: MỜI THÀNH VIÊN VÀO TỔ CHỨC                     */}
      {/* ==================================================== */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6 border border-gray-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-[#0F4C81]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
                Mời thành viên vào tổ chức
              </h3>
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Họ và tên thành viên <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={inviteForm.name}
                  onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                  placeholder="Ví dụ: TS. Võ Hoàng Long"
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email công tác <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  placeholder="longvh@ctu.edu.vn"
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Vai trò cấp quyền
                </label>
                <select
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as OrgRole })}
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                >
                  <option value="researcher">Nhà nghiên cứu (Đăng tải công nghệ & trao đổi kỹ thuật)</option>
                  <option value="expert">Chuyên gia (Tư vấn, đánh giá & phản biện giải pháp)</option>
                  <option value="legal">Kế toán / Pháp lý (Ký kết hợp đồng & thanh toán)</option>
                  <option value="admin">Quản trị viên (Toàn quyền quản lý tổ chức)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Lời nhắn gửi kèm
                </label>
                <textarea
                  rows={3}
                  value={inviteForm.message}
                  onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0F4C81] hover:bg-[#0B3A66] text-white text-sm font-semibold rounded-lg shadow-sm"
                >
                  Gửi thư mời
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrgProfilePermissions;
