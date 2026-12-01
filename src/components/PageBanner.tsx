import React from 'react';

export type PageBannerVariant = 'tech' | 'demand' | 'connect' | 'resource' | 'info';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface PageBannerStat {
  value: string | number;
  label: string;
}

export interface PageBannerProps {
  title: string;
  description?: string;
  breadcrumb?: (string | BreadcrumbItem)[];
  icon?: React.ReactNode;
  stats?: PageBannerStat[];
  variant?: PageBannerVariant;
  overlap?: boolean;
  actions?: React.ReactNode;
}

/**
 * PageBanner - Component Banner dùng chung cao cấp cho toàn bộ trang phụ eTechbank (etechbank.vn)
 * Đồng bộ bảng màu Navy - Teal - Amber, lưới điểm kỹ thuật, cụm Hexagon phân tử & Constellation
 * phát sáng cùng hệ thẻ thống kê Glassmorphism HUD.
 */
export const PageBanner: React.FC<PageBannerProps> = ({
  title,
  description,
  breadcrumb = [],
  icon,
  stats = [],
  variant = 'tech',
  overlap = false,
  actions
}) => {
  const visibleStats = stats.slice(0, 3);

  return (
    <section
      className={`page-banner page-banner--${variant}${overlap ? ' page-banner--overlap' : ''}`}
      aria-label={`Banner trang ${title}`}
    >
      {/* Lớp trang trí nền đa tầng: Vignette + Radial Glow + SVG Constellation & Hexagon */}
      <div className="page-banner__bg" aria-hidden="true">
        <div className="page-banner__vignette" />
        <span className="page-banner__glow page-banner__glow--1" />
        <span className="page-banner__glow page-banner__glow--2" />
        <svg
          className="page-banner__svg"
          viewBox="0 0 760 250"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pbLineGrad" x1="120" y1="20" x2="720" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--teal-500)" stopOpacity="0.06" />
              <stop offset="52%" stopColor="var(--teal-500)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--accent-orange)" stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id="pbHexGrad" x1="360" y1="15" x2="710" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--teal-500)" stopOpacity="0.36" />
              <stop offset="100%" stopColor="var(--accent-orange)" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="pbSignalTeal" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--teal-500)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--teal-500)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--accent-orange)" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g stroke="var(--teal-500)" strokeWidth="1">
            <circle cx="595" cy="122" r="98" strokeOpacity="0.12" strokeDasharray="4 6" />
            <circle cx="595" cy="122" r="64" strokeOpacity="0.18" />
            <circle cx="595" cy="122" r="34" stroke="var(--accent-orange)" strokeOpacity="0.22" strokeDasharray="3 4" />
          </g>

          <g stroke="url(#pbHexGrad)" strokeWidth="1.1">
            <polygon points="468,46 492,32 516,46 516,74 492,88 468,74" fill="var(--teal-500)" fillOpacity="0.05" />
            <polygon points="516,46 540,32 564,46 564,74 540,88 516,74" fill="var(--accent-orange)" fillOpacity="0.04" />
            <polygon points="492,88 516,74 540,88 540,116 516,130 492,116" fill="var(--teal-500)" fillOpacity="0.06" />
            <polygon points="632,148 656,134 680,148 680,176 656,190 632,176" fill="var(--teal-500)" fillOpacity="0.05" />
            <polygon points="656,106 680,92 704,106 704,134 680,148 656,134" fill="var(--accent-orange)" fillOpacity="0.04" />
          </g>

          <g stroke="url(#pbLineGrad)" strokeWidth="1.15" strokeLinecap="round">
            <path d="M165 44 L268 82 L374 48 L492 88 L595 54 L698 94" />
            <path d="M214 176 L318 148 L374 48 L442 154 L540 116 L595 122 L680 148 L738 112" />
            <path d="M268 82 L318 148 L442 154 L522 198 L632 176 L716 206" />
            <path d="M492 88 L595 122 L632 176" />
            <path d="M595 54 L595 122 L522 198" />
          </g>

          <path
            className="page-banner__signal"
            d="M165 44 L268 82 L374 48 L492 88 L595 54 L698 94"
            stroke="url(#pbSignalTeal)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            className="page-banner__signal page-banner__signal--delay"
            d="M268 82 L318 148 L442 154 L540 116 L595 122 L680 148"
            stroke="url(#pbSignalTeal)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          <path d="M420 218 Q510 190 600 216 T750 208" stroke="var(--teal-500)" strokeOpacity="0.22" strokeWidth="1.2" fill="none" />
          <path d="M460 232 Q545 206 630 230 T755 224" stroke="var(--accent-orange)" strokeOpacity="0.16" strokeWidth="1" fill="none" />

          <g>
            <circle cx="268" cy="82" r="3" fill="var(--teal-500)" fillOpacity="0.65" />
            <circle cx="318" cy="148" r="3.2" fill="var(--teal-500)" fillOpacity="0.7" />
            <circle cx="374" cy="48" r="7" fill="var(--teal-500)" fillOpacity="0.18" className="page-banner__node-pulse" />
            <circle cx="374" cy="48" r="3.5" fill="var(--teal-500)" fillOpacity="0.9" />

            <circle cx="442" cy="154" r="3.5" fill="var(--teal-500)" fillOpacity="0.75" />
            <circle cx="492" cy="88" r="8" fill="var(--teal-500)" fillOpacity="0.2" className="page-banner__node-pulse" />
            <circle cx="492" cy="88" r="4" fill="var(--teal-500)" />

            <circle cx="595" cy="54" r="3.5" fill="var(--teal-500)" fillOpacity="0.85" />
            <circle cx="595" cy="122" r="11" fill="var(--accent-orange)" fillOpacity="0.22" className="page-banner__node-pulse" />
            <circle cx="595" cy="122" r="4.5" fill="var(--accent-orange)" />

            <circle cx="522" cy="198" r="3.2" fill="var(--teal-500)" fillOpacity="0.75" />
            <circle cx="632" cy="176" r="7.5" fill="var(--teal-500)" fillOpacity="0.2" className="page-banner__node-pulse" />
            <circle cx="632" cy="176" r="3.8" fill="var(--teal-500)" fillOpacity="0.95" />

            <circle cx="680" cy="148" r="3.5" fill="var(--accent-orange)" fillOpacity="0.88" />
            <circle cx="698" cy="94" r="3.2" fill="var(--teal-500)" fillOpacity="0.8" />
          </g>
        </svg>
      </div>

      {/* Nội dung chính căn lề trái theo chuẩn .wrap (1120px) */}
      <div className="wrap page-banner__inner">
        <div className="page-banner__main">
          {breadcrumb.length > 0 && (
            <nav className="page-banner__breadcrumb" aria-label="Breadcrumb">
              <span className="page-banner__crumb-dot" aria-hidden="true" />
              {breadcrumb.map((item, idx) => {
                const isLast = idx === breadcrumb.length - 1;
                const label = typeof item === 'string' ? item : item.label;
                const onClick = typeof item === 'object' ? item.onClick : undefined;
                const href = typeof item === 'object' ? item.href : undefined;

                return (
                  <React.Fragment key={idx}>
                    {idx > 0 && (
                      <span className="page-banner__crumb-sep" aria-hidden="true">
                        ›
                      </span>
                    )}
                    {isLast ? (
                      <span className="page-banner__crumb-current" aria-current="page">
                        {label}
                      </span>
                    ) : onClick ? (
                      <button type="button" className="page-banner__crumb-link" onClick={onClick}>
                        {label}
                      </button>
                    ) : href ? (
                      <a href={href} className="page-banner__crumb-link">
                        {label}
                      </a>
                    ) : (
                      <span className="page-banner__crumb-link">{label}</span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          <div className="page-banner__title-row">
            {icon && (
              <span className="page-banner__icon" aria-hidden="true">
                {icon}
              </span>
            )}
            <div className="page-banner__title-group">
              <h1 className="page-banner__title">{title}</h1>
              <div className="page-banner__accent-wrap" aria-hidden="true">
                <span className="page-banner__accent-bar" />
                <span className="page-banner__accent-line" />
              </div>
            </div>
          </div>

          {description && <p className="page-banner__desc">{description}</p>}
        </div>

        {(visibleStats.length > 0 || actions) && (
          <div className="page-banner__right">
            {visibleStats.length > 0 && (
              <div className="page-banner__stats" role="list" aria-label="Số liệu tóm tắt">
                {visibleStats.map((st, i) => (
                  <div key={i} className="page-banner__stat-chip" role="listitem">
                    <span className="page-banner__stat-val">{st.value}</span>
                    <span className="page-banner__stat-label">{st.label}</span>
                  </div>
                ))}
              </div>
            )}
            {actions && <div className="page-banner__actions">{actions}</div>}
          </div>
        )}
      </div>
    </section>
  );
};

export default PageBanner;
