/**
 * dayOfWeek: -1 = todos os dias, 0-6 = domingo a sábado, 7 = segunda a sexta.
 * O horário é sempre o de Brasília (America/Sao_Paulo), não o do aparelho.
 */
export const WEEKDAYS = 7;

function nowInSaoPaulo(): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    day: days.indexOf(get('weekday')),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

function runsOn(dayOfWeek: number, day: number): boolean {
  if (dayOfWeek === -1) return true;
  if (dayOfWeek === WEEKDAYS) return day >= 1 && day <= 5;
  return dayOfWeek === day;
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function getCurrentProgram<T extends { dayOfWeek: number; startTime: string; endTime: string; title: string; hostName: string }>(programs: T[]): T | null {
  if (!programs || programs.length === 0) return null;

  const { day, minutes } = nowInSaoPaulo();
  const yesterday = (day + 6) % 7;

  for (const program of programs) {
    const start = toMinutes(program.startTime);
    const end = toMinutes(program.endTime);
    const crossesMidnight = end <= start;

    if (runsOn(program.dayOfWeek, day)) {
      if (!crossesMidnight && minutes >= start && minutes < end) return program;
      if (crossesMidnight && minutes >= start) return program;
    }
    // Parte de madrugada de um programa que começou ontem
    if (crossesMidnight && runsOn(program.dayOfWeek, yesterday) && minutes < end) return program;
  }

  return null;
}
