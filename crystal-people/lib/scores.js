export const DIMENSIONS = [
  { key: 'output_quality', label: 'Output Quality' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'teamwork', label: 'Teamwork' },
];

export const average = (r) => DIMENSIONS.reduce((s, d) => s + r[d.key], 0) / DIMENSIONS.length;
export const isScore = (v) => Number.isInteger(v) && v >= 1 && v <= 5;
