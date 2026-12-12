// The API sends "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM" in clinic local time.
const toDate = (value) => new Date(value.length === 10 ? `${value}T00:00` : value);
const format = (value, options) => new Intl.DateTimeFormat('en-US', options).format(toDate(value));

export const formatDate = (v) => format(v, { month: 'short', day: 'numeric', year: 'numeric' });
export const formatTime = (v) => format(v, { hour: '2-digit', minute: '2-digit' });
export const formatDateTime = (v) => (v.length === 10 ? formatDate(v) : `${formatDate(v)} • ${formatTime(v)}`);
export const monthName = (v) => format(v, { month: 'short' }).toUpperCase();
export const dayNumber = (v) => format(v, { day: 'numeric' });
export const initials = (name) =>
  name.replace(/^Dr\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
