import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  TrendUp,
  CaretLeft,
  CaretRight,
  CurrencyCircleDollar,
  Crown,
  ChartLine,
} from "@phosphor-icons/react";
import { authApis, STAT_ENDPOINTS } from "../../configs/Apis";
import { formatVND } from "../../utils/formatUtils";
import "./style/MerchantDashBoard.css";

// Helper định dạng tiền tệ rút gọn cho các mốc trục Y (vd: 15 tr, 500 k, 0 đ)
const formatCompactVND = (value) => {
  const num = Number(value);
  if (!num || num === 0) return "0 đ";
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")} tỷ`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")} tr`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(0)} k`;
  }
  return `${num} đ`;
};

// Helper tính đường cong Bezier Catmull-Rom mượt mà
const getSmoothBezierPath = (points) => {
  if (!points || points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
};

export default function MonthlyRevenueChart({ restaurantId }) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const isCurrentYear = selectedYear === currentYear;

  // Tải dữ liệu doanh thu 12 tháng từ backend
  const fetchMonthlyRevenue = useCallback(async () => {
    if (!restaurantId) return;

    setLoading(true);

    try {
      const response = await authApis.get(STAT_ENDPOINTS.MONTHLY_REVENUE, {
        params: {
          restaurantId,
          year: selectedYear,
        },
      });

      const rawList = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];

      // Tạo map tháng -> doanh thu
      const revMap = new Map();
      rawList.forEach((item) => {
        if (item && item.month != null) {
          revMap.set(Number(item.month), Number(item.revenue) || 0);
        }
      });

      // Tạo đủ 12 tháng
      const processed = [];
      for (let m = 1; m <= 12; m++) {
        const isCurrent = isCurrentYear && m === currentMonth;
        const isFuture = isCurrentYear && m > currentMonth;
        processed.push({
          month: m,
          revenue: revMap.get(m) ?? 0,
          isCurrent,
          isFuture,
        });
      }

      setMonthlyData(processed);
    } catch (err) {
      console.warn("Chưa có dữ liệu doanh thu theo tháng:", err);
      const processed = [];
      for (let m = 1; m <= 12; m++) {
        processed.push({
          month: m,
          revenue: 0,
          isCurrent: isCurrentYear && m === currentMonth,
          isFuture: isCurrentYear && m > currentMonth,
        });
      }
      setMonthlyData(processed);
    } finally {
      setLoading(false);
    }
  }, [restaurantId, selectedYear, isCurrentYear, currentMonth]);

  useEffect(() => {
    fetchMonthlyRevenue();
  }, [fetchMonthlyRevenue]);

  // Điều hướng chuyển năm
  const handlePrevYear = () => setSelectedYear((y) => y - 1);
  const handleNextYear = () => setSelectedYear((y) => y + 1);
  const handleCurrentYear = () => setSelectedYear(currentYear);

  // Tính toán chỉ số tổng hợp
  const metrics = useMemo(() => {
    if (!monthlyData.length) {
      return { total: 0, peakMonth: null, peakRev: 0, avgMonthly: 0 };
    }

    const validMonths = monthlyData.filter((d) => !d.isFuture);
    const total = validMonths.reduce((sum, d) => sum + d.revenue, 0);

    let peak = null;
    for (const d of validMonths) {
      if (d.revenue > 0 && (!peak || d.revenue > peak.revenue)) {
        peak = d;
      }
    }

    const passedCount = validMonths.length || 1;
    const avgMonthly = Math.round(total / passedCount);

    return {
      total,
      peakMonth: peak ? peak.month : null,
      peakRev: peak ? peak.revenue : 0,
      avgMonthly,
    };
  }, [monthlyData]);

  // Kích thước SVG
  const chartWidth = 840;
  const chartHeight = 250;
  const paddingLeft = 70;
  const paddingRight = 30;
  const paddingTop = 25;
  const paddingBottom = 40;

  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  // Tính trần giá trị trục Y
  const maxVal = useMemo(() => {
    const highest = Math.max(...monthlyData.map((d) => d.revenue), 0);
    if (highest === 0) return 10_000_000;
    // Làm tròn lên mốc chẵn đẹp
    const magnitude = Math.pow(10, Math.floor(Math.log10(highest)));
    return Math.ceil(highest / (magnitude / 2)) * (magnitude / 2);
  }, [monthlyData]);

  // Vạch chia trục Y (4 mốc)
  const yTicks = useMemo(() => {
    return [
      0,
      Math.round(maxVal * 0.33),
      Math.round(maxVal * 0.66),
      maxVal,
    ];
  }, [maxVal]);

  // Tính toạ độ 12 điểm
  const points = useMemo(() => {
    if (!monthlyData.length) return [];
    return monthlyData.map((d, index) => {
      const x = paddingLeft + index * (graphWidth / 11);
      const ratio = maxVal > 0 ? d.revenue / maxVal : 0;
      const y = paddingTop + graphHeight - ratio * graphHeight;
      return { ...d, x, y };
    });
  }, [monthlyData, graphWidth, graphHeight, maxVal, paddingLeft, paddingTop]);

  const curvePath = useMemo(() => getSmoothBezierPath(points), [points]);

  const areaPath = useMemo(() => {
    if (!points.length) return "";
    const firstX = points[0].x;
    const lastX = points[points.length - 1].x;
    const bottomY = paddingTop + graphHeight;
    return `${curvePath} L ${lastX},${bottomY} L ${firstX},${bottomY} Z`;
  }, [curvePath, points, graphHeight, paddingTop]);

  return (
    <section
      className="merchant-chart-card mb-0"
      aria-label="Biểu đồ doanh thu theo tháng"
    >
      {/* Tiêu đề & Bộ chọn năm */}
      <div className="merchant-chart-header">
        <div className="merchant-chart-title">
          <h5>
            <ChartLine size={21} weight="bold" className="text-success" />
            Biểu đồ doanh thu theo tháng
          </h5>
          <p>
            Theo dõi tốc độ tăng trưởng doanh thu 12 tháng trong năm {selectedYear}
          </p>
        </div>

        <div className="merchant-chart-controls">
          <button
            type="button"
            className="chart-nav-btn"
            onClick={handlePrevYear}
            aria-label="Năm trước"
            title="Năm trước"
            disabled={loading}
          >
            <CaretLeft size={16} weight="bold" />
          </button>

          <select
            className="chart-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label="Chọn năm"
            disabled={loading}
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="chart-nav-btn"
            onClick={handleNextYear}
            aria-label="Năm sau"
            title="Năm sau"
            disabled={loading}
          >
            <CaretRight size={16} weight="bold" />
          </button>

          <button
            type="button"
            className={`chart-quick-btn ${isCurrentYear ? "active" : ""}`}
            onClick={handleCurrentYear}
            disabled={loading}
          >
            Năm nay
          </button>
        </div>
      </div>

      {/* Dải chỉ số KPI tóm tắt */}
      <div className="merchant-chart-metrics">
        <div className="chart-metric-pill">
          <span>Tổng doanh thu năm {selectedYear}</span>
          <strong className="text-success">
            {metrics.total > 0 ? formatVND(metrics.total) : "0 đ"}
          </strong>
          <small>{metrics.total > 0 ? "12 tháng hoạt động" : "Chưa phát sinh doanh thu"}</small>
        </div>

        <div className="chart-metric-pill">
          <span>Tháng cao điểm nhất</span>
          <strong>
            {metrics.peakMonth
              ? `Tháng ${metrics.peakMonth} (${formatCompactVND(metrics.peakRev)})`
              : "Chưa có"}
          </strong>
          <small>
            {metrics.peakMonth ? formatVND(metrics.peakRev) : "Chưa có dữ liệu"}
          </small>
        </div>

        <div className="chart-metric-pill">
          <span>Doanh thu trung bình/tháng</span>
          <strong>
            {metrics.total > 0 ? formatVND(metrics.avgMonthly) : "0 đ"}
          </strong>
          <small>{metrics.total > 0 ? "Tính trên các tháng đã qua" : "Chưa có dữ liệu"}</small>
        </div>
      </div>

      {/* Vùng vẽ biểu đồ đường SVG */}
      {loading ? (
        <div className="text-center py-5 my-2">
          <div className="spinner-border spinner-border-sm text-success me-2" role="status" />
          <span className="text-muted small">Đang tải thống kê doanh thu...</span>
        </div>
      ) : (
        <div className="merchant-chart-wrapper">
          {metrics.total === 0 && (
            <div className="chart-empty-notice">
              <span>Chưa có dữ liệu doanh thu trong năm {selectedYear}</span>
            </div>
          )}
          {/* Tooltip khi di chuột vào từng tháng */}
          {hoveredMonth && (
            <div className="chart-tooltip-box">
              <span className="chart-tooltip-date">
                Tháng {hoveredMonth.month}/{selectedYear}
                {hoveredMonth.isCurrent ? " (Tháng này)" : ""}
              </span>
              <span className="chart-tooltip-count text-success fw-bold">
                {hoveredMonth.isFuture
                  ? "Chưa diễn ra"
                  : formatVND(hoveredMonth.revenue)}
              </span>
              {!hoveredMonth.isFuture && metrics.total > 0 && (
                <small className="text-muted" style={{ fontSize: "11px" }}>
                  Chiếm {((hoveredMonth.revenue / metrics.total) * 100).toFixed(1)}% doanh thu năm
                </small>
              )}
            </div>
          )}

          <div className="chart-scroll-container">
            <svg
              className="chart-svg"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                {/* Gradient vùng diện tích dưới đường biểu diễn */}
                <linearGradient id="revenueAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a34a" stopOpacity="0.35" />
                  <stop offset="70%" stopColor="#16a34a" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#16a34a" stopOpacity="0.0" />
                </linearGradient>

                {/* Gradient cho viền đường biểu diễn */}
                <linearGradient id="revenueLineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="50%" stopColor="#16a34a" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>

                {/* Đổ bóng cho đường line */}
                <filter id="lineShadow" x="-10%" y="-10%" width="130%" height="140%">
                  <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#16a34a" floodOpacity="0.25" />
                </filter>
              </defs>

              {/* Lưới ngang và nhãn trục Y */}
              {yTicks.map((val) => {
                const yPos =
                  paddingTop + graphHeight - (val / (maxVal || 1)) * graphHeight;
                return (
                  <g key={val} className="chart-grid-row">
                    <line
                      x1={paddingLeft}
                      y1={yPos}
                      x2={chartWidth - paddingRight}
                      y2={yPos}
                      stroke="#E5E7EB"
                      strokeDasharray={val === 0 ? "none" : "3,3"}
                      strokeWidth={val === 0 ? "1.5" : "1"}
                    />
                    <text
                      x={paddingLeft - 10}
                      y={yPos + 4}
                      textAnchor="end"
                      fill="#9CA3AF"
                      fontSize="11"
                      fontFamily="inherit"
                    >
                      {formatCompactVND(val)}
                    </text>
                  </g>
                );
              })}

              {/* Vùng phủ gradient dưới đường cong */}
              {areaPath && (
                <path
                  d={areaPath}
                  fill="url(#revenueAreaGradient)"
                />
              )}

              {/* Đường cong doanh thu chính */}
              {curvePath && (
                <path
                  d={curvePath}
                  fill="none"
                  stroke="url(#revenueLineGradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#lineShadow)"
                />
              )}

              {/* Vạch gióng dọc khi hover */}
              {hoveredMonth && (
                <line
                  x1={hoveredMonth.x}
                  y1={paddingTop}
                  x2={hoveredMonth.x}
                  y2={paddingTop + graphHeight}
                  stroke="#16a34a"
                  strokeWidth="1.5"
                  strokeDasharray="4,4"
                  opacity="0.75"
                />
              )}

              {/* Các điểm nút tròn (12 tháng) và vùng bắt sự kiện chuột */}
              {points.map((p) => {
                const isHovered = hoveredMonth?.month === p.month;
                const isPeak = p.month === metrics.peakMonth && p.revenue > 0;

                return (
                  <g
                    key={p.month}
                    className="chart-bar-group"
                    onMouseEnter={() => setHoveredMonth(p)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    onClick={() => setHoveredMonth((prev) => (prev?.month === p.month ? null : p))}
                  >
                    {/* Vùng chạm chuột vô hình xung quanh mỗi điểm */}
                    <rect
                      x={p.x - (graphWidth / 22)}
                      y={paddingTop}
                      width={graphWidth / 11}
                      height={graphHeight + 30}
                      fill="transparent"
                    />

                    {/* Vòng hào quang lan toả khi hover */}
                    {isHovered && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={12}
                        fill="#16a34a"
                        fillOpacity="0.2"
                      />
                    )}

                    {/* Vòng hào quang cho điểm đỉnh cao */}
                    {isPeak && !isHovered && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={8}
                        fill="#f59e0b"
                        fillOpacity="0.2"
                      />
                    )}

                    {/* Điểm nút tròn */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 6 : isPeak ? 5 : 4}
                      fill={isPeak ? "#f59e0b" : "#ffffff"}
                      stroke={isPeak ? "#d97706" : "#16a34a"}
                      strokeWidth={isHovered ? 3 : 2.5}
                      style={{ transition: "all 0.15s ease" }}
                    />

                    {/* Nhãn tháng dưới trục hoành */}
                    <text
                      x={p.x}
                      y={chartHeight - 12}
                      textAnchor="middle"
                      fill={p.isCurrent ? "#15803D" : "#6B7280"}
                      fontWeight={p.isCurrent ? "700" : "500"}
                      fontSize={p.isCurrent ? "12" : "11"}
                      fontFamily="inherit"
                    >
                      Tháng {p.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {/* Chú thích biểu đồ */}
      <div className="chart-legend">
        <div className="chart-legend-item">
          <span
            style={{
              width: "18px",
              height: "3px",
              background: "#16a34a",
              borderRadius: "2px",
              display: "inline-block",
            }}
          />
          <span>Đường doanh thu theo tháng</span>
        </div>
        <div className="chart-legend-item">
          <span className="chart-legend-dot peak" />
          <span>Tháng đạt doanh thu cao nhất</span>
        </div>
        <div className="chart-legend-item">
          <span className="chart-legend-dot today" />
          <span>Tháng hiện tại</span>
        </div>
      </div>
    </section>
  );
}
