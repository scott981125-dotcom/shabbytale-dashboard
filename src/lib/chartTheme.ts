import type { CSSProperties } from "react";

// Single source of truth for recharts styling. Mirrors the CSS tokens in
// globals.css — recharts props need literal JS values, not CSS var() refs.

export const CHART_HEIGHT = 300;

export const CHART_MARGIN = { top: 8, right: 8, left: 0, bottom: 0 };

export const GRID_COLOR = "#ebebeb"; // --hairline-soft
export const AXIS_LINE_COLOR = "#dddddd"; // --card-border
export const AXIS_TICK_FILL = "#6a6a6a"; // --muted
export const AXIS_TICK_FONT_SIZE = 12;

export const LEGEND_STYLE: CSSProperties = {
  fontSize: 12,
  color: "#222222",
  paddingTop: 12,
};

export const TOOLTIP_CURSOR_FILL = "#f7f7f7"; // --surface-soft

export const chartAxisTick = {
  fontSize: AXIS_TICK_FONT_SIZE,
  fill: AXIS_TICK_FILL,
};

export const chartGridProps = {
  stroke: GRID_COLOR,
  strokeDasharray: "3 3",
};
