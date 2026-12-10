// Generates supabase/seed.sql with fictional demo reviews.
const fs = require('fs');

const text = {
  output_quality: {
    low: 'Work needed repeated rework this month',
    mid: 'Work met the expected standard',
    high: 'Delivered accurate work that needed very little correction',
  },
  attendance: {
    low: 'late or absent on several days without notice',
    mid: 'attendance was mostly regular',
    high: 'was punctual and consistently available',
  },
  teamwork: {
    low: 'Rarely shared updates, which slowed teammates down.',
    mid: 'Cooperated with the team when asked.',
    high: 'Actively helped teammates and shared updates early.',
  },
};
const band = (s) => (s <= 2 ? 'low' : s === 3 ? 'mid' : 'high');
const clamp = (s) => Math.min(5, Math.max(1, s));
const months = ['2026-09', '2026-10', '2026-11', '2026-12'];
const rows = [];

for (let i = 1; i <= 20; i++) {
  months.forEach((month, m) => {
    if (month === '2026-12' && i > 8) return; // leave 12 pending for the current month
    const drift = i % 3 === 0 ? m - 1 : i % 3 === 1 ? 0 : 1 - m;
    const q = clamp(2 + (i % 3) + (drift > 0 ? 1 : drift < 0 ? -1 : 0));
    const a = clamp(3 + ((i + m) % 3) - (i % 7 === 0 ? 2 : 0));
    const t = clamp(2 + ((i * 2) % 4) + (drift > 1 ? 1 : 0));
    const comment = `${text.output_quality[band(q)]}; ${text.attendance[band(a)]}. ${text.teamwork[band(t)]}`;
    rows.push(`('emp${String(i).padStart(2, '0')}','${month}',${q},${a},${t},'${comment}','${month}-05T10:00:00+05:30')`);
  });
}

fs.writeFileSync('supabase/seed.sql',
  'insert into reviews (employee_id, month, output_quality, attendance, teamwork, comment, created_at) values\n'
  + rows.join(',\n') + '\non conflict (employee_id, month) do nothing;\n');
console.log(rows.length, 'rows');
