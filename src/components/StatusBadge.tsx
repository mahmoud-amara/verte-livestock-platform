import React from 'react';

interface StatusBadgeProps {
  label: string;
  tone?: 'green' | 'amber' | 'red' | 'neutral' | 'emerald';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, tone }) => {
  const resolvedTone =
    tone ??
    (label === 'Optimal' ||
      label === 'Normal' ||
      label === 'Online' ||
      label === 'Target Reached' ||
      label === 'Resolved'
      ? 'green'
      : label === 'Slow Growth' ||
        label === 'Monitor' ||
        label === 'Warning' ||
        label === 'Maintenance'
        ? 'amber'
        : label === 'Weight Loss' ||
          label === 'Attention Required' ||
          label === 'Critical' ||
          label === 'Offline'
          ? 'red'
          : 'neutral');

  const classes: Record<string, string> = {
    green: 'bg-[#E6F4EA] text-[#1F6338] border-[#BFE0C9]',
    emerald: 'bg-[#23613F] text-[#FAF5EE] border-[#23613F]',
    amber: 'bg-[#FEF3DC] text-[#9A5B00] border-[#F3D8A2]',
    red: 'bg-[#FDECEB] text-[#A82C21] border-[#F2C3BE]',
    neutral: 'bg-[#EFE9DF] text-[#4E5F54] border-[#DCD2C2]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${classes[resolvedTone]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${resolvedTone === 'green'
            ? 'bg-[#2E854F]'
            : resolvedTone === 'emerald'
              ? 'bg-[#4FBE74]'
              : resolvedTone === 'amber'
                ? 'bg-[#D9820B]'
                : resolvedTone === 'red'
                  ? 'bg-[#C93B2E]'
                  : 'bg-[#7A8A80]'
          }`}
      />
      {label}
    </span>
  );
};
