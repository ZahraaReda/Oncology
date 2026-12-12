import { dayNumber, monthName } from '../../utils/format';

export default function DateBlock({ value }) {
  return <span className="date-block">{monthName(value)}<b>{dayNumber(value)}</b></span>;
}
