const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', trailingZeroDisplay: 'stripIfInteger' });
const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });
const time = new Intl.DateTimeFormat('en-IN', { timeStyle: 'short' });
const month = new Intl.DateTimeFormat('en-IN', { month: 'short' });

export const formatMoney = (amount: number) => (amount === 0 ? 'Free' : money.format(amount));
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDayAndTime = (iso: string) => `${weekday.format(new Date(iso))}, ${time.format(new Date(iso))}`;
export const formatMonth = (iso: string) => month.format(new Date(iso));
export const dayOfMonth = (iso: string) => new Date(iso).getDate();
export const pluralise = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;
export const capitalise = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Converts an ISO instant to the local value a datetime-local input expects. */
export function toLocalInput(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
