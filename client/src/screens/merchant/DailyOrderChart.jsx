import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  CalendarBlank,
  ChartBar,
  CaretLeft,
  CaretRight,
  TrendUp,
  Receipt,
  Info,
  ChartBarIcon,
  CaretLeftIcon,
} from "@phosphor-icons/react";
import { authApis, STAT_ENDPOINTS } from "../../configs/Apis";
import "./style/MerchantDashBoard.css";

// Helper: Tính số ngày của tháng/năm
const getDaysInMonth = (year, month) => {
  return new Date(year, month, 0).getDate();
};

export default function DailyOrderChart({ restaurantId }) {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hoveredDay, setHoveredDay] = useState(null);

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1;

  const fetchDailyOrders = useCallback(async () => {
    if (!restaurantId) return;

    setLoading(true);

    try {
      const response = await authApis.get(STAT_ENDPOINTS.DAILY_ORDERS, {
        params: {
          restaurantId,
          month: selectedMonth,
          year: selectedYear,
        },
      });

      const rawList = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];

      const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

      const countMap = new Map();
      rawList.forEach((item) => {
        if (item && item.day != null) {
          countMap.set(Number(item.day), Number(item.count) || 0);
        }
      });

      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      const currentDay = now.getDate();

      const processed = [];
      for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(selectedYear, selectedMonth - 1, day);
        const dayOfWeek = dateObj.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        const isToday =
          selectedYear === currentYear &&
          selectedMonth === currentMonth &&
          day === currentDay;
        const isFuture =
          selectedYear > currentYear ||
          (selectedYear === currentYear && selectedMonth > currentMonth) ||
          (selectedYear === currentYear &&
            selectedMonth === currentMonth &&
            day > currentDay);

        const dayStr = day < 10 ? `0${day}` : `${day}`;
        const monthStr = selectedMonth < 10 ? `0${selectedMonth}` : `${selectedMonth}`;

        processed.push({
          day,
          date: `${selectedYear}-${monthStr}-${dayStr}`,
          dayOfWeek,
          isWeekend,
          isToday,
          isFuture,
          count: countMap.get(day) ?? 0,
        });
      }

      setDailyData(processed);
    } catch (err) {
      console.warn("Chưa có dữ liệu đơn hàng theo ngày:", err);
      const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
      const processed = [];
      for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(selectedYear, selectedMonth - 1, day);
        processed.push({
          day,
          dayOfWeek: dateObj.getDay(),
          isWeekend: dateObj.getDay() === 0 || dateObj.getDay() === 6,
          isToday: day === now.getDate() && selectedMonth === (now.getMonth() + 1) && selectedYear === now.getFullYear(),
          isFuture: false,
          count: 0,
        });
      }
      setDailyData(processed);
    } finally {
      setLoading(false);
    }
  }, [restaurantId, selectedMonth, selectedYear]);

  useEffect(() => {
    fetchDailyOrders();
  }, [fetchDailyOrders]);

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  const handleCurrentMonth = () => {
    setSelectedYear(now.getFullYear());
    setSelectedMonth(now.getMonth() + 1);
  };

  const metrics = useMemo(() => {
    if (!dailyData.length) {
      return { total: 0, peakDay: null, peakCount: 0, avgPerDay: "0.0" };
    }

    const validDays = dailyData.filter((d) => !d.isFuture);
    const total = validDays.reduce((acc, curr) => acc + curr.count, 0);

    let peak = null;
    for (const d of validDays) {
      if (d.count > 0 && (!peak || d.count > peak.count)) {
        peak = d;
      }
    }

    const elapsedDays = validDays.length || 1;
    const avg = (total / elapsedDays).toFixed(1);

    return {
      total,
      peakDay: peak ? peak.day : null,
      peakCount: peak ? peak.count : 0,
      avgPerDay: avg,
    };
  }, [dailyData]);

  const chartWidth = 840;
  const chartHeight = 220;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 25;
  const paddingBottom = 35;

  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;

  const maxVal = useMemo(() => {
    const highest = Math.max(...dailyData.map((d) => d.count), 0);
    if (highest === 0) return 10;
    return Math.ceil(highest / 5) * 5;
  }, [dailyData]);

  const yTicks = useMemo(() => {
    return [0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal];
  }, [maxVal]);

  const daysCount = dailyData.length || 30;
  const slotWidth = graphWidth / daysCount;
  const barWidth = Math.max(6, Math.min(18, slotWidth - 6));

  const dayNames = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];

  return (
    <section
      className="merchant-chart-card h-100 mb-0"
      aria-label="Biểu đồ số lượng đơn hàng theo ngày"
    >
      <div className="merchant-chart-header">
        <div className="merchant-chart-title">
          <h5>
            <ChartBarIcon size={20} weight="bold" className="text-success" />
            Biểu đồ đơn hàng theo ngày
          </h5>
          <p>
            Theo dõi lưu lượng đơn đặt món từng ngày trong tháng {selectedMonth}/{selectedYear}
          </p>
        </div>

        <div className="merchant-chart-controls">
          <button
            type="button"
            className="chart-nav-btn"
            onClick={handlePrevMonth}
            aria-label="Tháng trước"
            title="Tháng trước"
            disabled={loading}
          >
            <CaretLeftIcon size={16} weight="bold" />
          </button>

          <select
            className="chart-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            aria-label="Chọn tháng"
            disabled={loading}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>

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
            onClick={handleNextMonth}
            aria-label="Tháng sau"
            title="Tháng sau"
            disabled={loading}
          >
            <CaretRight size={16} weight="bold" />
          </button>

          <button
            type="button"
            className={`chart-quick-btn ${isCurrentMonth ? "active" : ""}`}
            onClick={handleCurrentMonth}
            disabled={loading}
          >
            Tháng này
          </button>
        </div>
      </div>

      <div className="merchant-chart-metrics">
        <div className="chart-metric-pill">
          <span>Tổng đơn trong tháng</span>
          <strong>{metrics.total} đơn</strong>
          <small>Tháng {selectedMonth}/{selectedYear}</small>
        </div>

        <div className="chart-metric-pill">
          <span>Ngày cao điểm nhất</span>
          <strong>
            {metrics.peakDay
              ? `Ngày ${metrics.peakDay} (${metrics.peakCount} đơn)`
              : "Chưa có đơn"}
          </strong>
          <small>Lượng đặt món cao nhất</small>
        </div>

        <div className="chart-metric-pill">
          <span>Trung bình mỗi ngày</span>
          <strong>{metrics.avgPerDay} đơn/ngày</strong>
          <small>Hiệu suất vận hành</small>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5 my-2">
          <div className="spinner-border spinner-border-sm text-success me-2" role="status" />
          <span className="text-muted small">Đang tải dữ liệu biểu đồ...</span>
        </div>
      ) : (
        <div className="merchant-chart-wrapper">
          {metrics.total === 0 && (
            <div className="chart-empty-notice">
              <span>Chưa có dữ liệu đơn hàng trong tháng {selectedMonth}/{selectedYear}</span>
            </div>
          )}
          {hoveredDay && (
            <div className="chart-tooltip-box">
              <span className="chart-tooltip-date">
                {dayNames[hoveredDay.dayOfWeek]}, {hoveredDay.day}/{selectedMonth}/{selectedYear}
                {hoveredDay.isToday ? " (Hôm nay)" : ""}
              </span>
              <span className="chart-tooltip-count">
                {hoveredDay.isFuture
                  ? "Chưa diễn ra"
                  : `${hoveredDay.count} đơn hàng`}
              </span>
            </div>
          )}

          <div className="chart-scroll-container">
            <svg
              className="chart-svg"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              preserveAspectRatio="xMidYMid meet"
            >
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
                      x={paddingLeft - 8}
                      y={yPos + 4}
                      textAnchor="end"
                      fill="#9CA3AF"
                      fontSize="11"
                      fontFamily="inherit"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {dailyData.map((d, index) => {
                const xCenter = paddingLeft + index * slotWidth + slotWidth / 2;
                const barX = xCenter - barWidth / 2;
                const barH =
                  maxVal > 0 && d.count > 0
                    ? Math.max(4, (d.count / maxVal) * graphHeight)
                    : 2;
                const barY = paddingTop + graphHeight - barH;

                const isHovered = hoveredDay?.day === d.day;
                const isPeak = d.day === metrics.peakDay && d.count > 0;

                let barColorClass = "chart-bar-regular";
                if (d.count === 0 || d.isFuture) {
                  barColorClass = "chart-bar-zero";
                } else if (d.isToday) {
                  barColorClass = "chart-bar-today";
                } else if (isPeak) {
                  barColorClass = "chart-bar-peak";
                }

                const showLabel =
                  d.day === 1 ||
                  d.day % 5 === 0 ||
                  d.day === dailyData.length;

                return (
                  <g
                    key={d.day}
                    className="chart-bar-group"
                    onMouseEnter={() => setHoveredDay(d)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() => setHoveredDay((prev) => (prev?.day === d.day ? null : d))}
                  >
                    {d.isWeekend && (
                      <rect
                        x={paddingLeft + index * slotWidth}
                        y={paddingTop}
                        width={slotWidth}
                        height={graphHeight}
                        className="chart-bar-weekend-bg"
                      />
                    )}

                    <rect
                      x={barX}
                      y={barY}
                      width={barWidth}
                      height={barH}
                      rx={3}
                      ry={3}
                      className={`chart-bar-rect ${barColorClass}`}
                      opacity={isHovered ? 1 : d.isFuture ? 0.35 : 0.88}
                    />

                    {showLabel && (
                      <text
                        x={xCenter}
                        y={chartHeight - 12}
                        textAnchor="middle"
                        fill={d.isToday ? "#15803D" : "#6B7280"}
                        fontWeight={d.isToday ? "700" : "500"}
                        fontSize={d.isToday ? "12" : "11"}
                        fontFamily="inherit"
                      >
                        {d.day}
                      </text>
                    )}

                    <rect
                      x={paddingLeft + index * slotWidth}
                      y={paddingTop}
                      width={slotWidth}
                      height={graphHeight + 30}
                      fill="transparent"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      <div className="chart-legend">
        <div className="chart-legend-item">
          <span className="chart-legend-dot regular" />
          <span>Số đơn hàng ngày thường</span>
        </div>
        <div className="chart-legend-item">
          <span className="chart-legend-dot peak" />
          <span>Ngày cao điểm</span>
        </div>
        <div className="chart-legend-item">
          <span className="chart-legend-dot weekend" />
          <span>Cuối tuần (T7, CN)</span>
        </div>
      </div>
    </section>
  );
}
