import { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { format, subDays, addDays, parseISO, isValid } from 'date-fns';
import type { DateRange } from '../../types/index.js';

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  preset?: '7d' | '30d' | '90d';
}

function DateRangePicker({ value, onChange, preset }: DateRangePickerProps) {
  const [fromStr, setFromStr] = useState(() => format(value.from, 'yyyy-MM-dd'));
  const [toStr, setToStr] = useState(() => format(value.to, 'yyyy-MM-dd'));
  const [isOpen, setIsOpen] = useState(false);

  // Update input values when preset changes
  useEffect(() => {
    if (!preset) return;
    const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
    const today = new Date();
    const from = subDays(today, days - 1);
    const to = today;

    setFromStr(format(from, 'yyyy-MM-dd'));
    setToStr(format(to, 'yyyy-MM-dd'));
    onChange({ from, to });
  }, [preset]);

  const handleInputChange = (field: 'from' | 'to', dateStr: string) => {
    const date = parseISO(dateStr);
    if (!isValid(date)) return;

    if (field === 'from') {
      setFromStr(dateStr);
      onChange({ ...value, from: date });
    } else {
      setToStr(dateStr);
      onChange({ ...value, to: date });
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <Calendar size={16} className="text-muted-foreground" aria-hidden="true" />
        <input
          type="date"
          value={fromStr}
          onChange={e => handleInputChange('from', e.target.value)}
          className="px-2 py-1 text-sm border rounded-md bg-background text-foreground border-border focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label="Start date"
          max={format(value.to, 'yyyy-MM-dd')}
        />
        <span className="text-muted-foreground">→</span>
        <input
          type="date"
          value={toStr}
          onChange={e => handleInputChange('to', e.target.value)}
          className="px-2 py-1 text-sm border rounded-md bg-background text-foreground border-border focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label="End date"
          min={format(value.from, 'yyyy-MM-dd')}
        />
      </div>
    </div>
  );
}

export default DateRangePicker;