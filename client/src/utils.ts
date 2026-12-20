export const formatDate = (value: string | null): string => (value ? value.slice(0, 10) : '-');

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const addDaysISO = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
