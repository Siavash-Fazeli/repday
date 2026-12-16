import type { SQLiteDatabase } from 'expo-sqlite';
import { ANNUAL_VACATION_DAYS, Vacation, VacationDates, VacationValidationError, vacationIssue } from '@/features/vacations/vacations';
import { createId } from '@/utils/id';

const columns = 'id, profile_id AS profileId, start_date AS startDate, end_date AS endDate';
export const VACATION_ON_DATE = 'SELECT 1 FROM profile_vacations WHERE profile_id = ? AND ? BETWEEN start_date AND end_date';

export function createVacationRepository(db: SQLiteDatabase) {
  const list = (profileId: string) => db.getAllAsync<Vacation>(
    `SELECT ${columns} FROM profile_vacations WHERE profile_id = ? ORDER BY start_date`, profileId,
  );

  return {
    list,
    listRange: (profileId: string, start: string, end: string) => db.getAllAsync<Vacation>(
      `SELECT ${columns} FROM profile_vacations WHERE profile_id = ? AND start_date <= ? AND end_date >= ? ORDER BY start_date`,
      profileId, end, start,
    ),
    async containsDate(profileId: string, date: string): Promise<boolean> {
      return Boolean(await db.getFirstAsync(VACATION_ON_DATE, profileId, date));
    },
    listAll: () => db.getAllAsync<Vacation>(`SELECT ${columns} FROM profile_vacations ORDER BY profile_id, start_date`),
    async save(profileId: string, dates: VacationDates, id?: string): Promise<Vacation> {
      const vacation = { ...dates, profileId, id: id ?? createId('vacation') };
      const issue = vacationIssue(dates, []);
      if (issue) throw new VacationValidationError(issue);
      // Validate and write in one statement so simultaneous saves see the same allowance.
      // Validation above limits the candidate to one or two calendar years.
      const result = await db.runAsync(`
        WITH candidate(id, profile_id, start_date, end_date) AS (VALUES (?, ?, ?, ?)),
        years(year) AS (
          SELECT substr(start_date, 1, 4) FROM candidate
          UNION SELECT substr(end_date, 1, 4) FROM candidate
        ),
        year_bounds(first, last) AS (SELECT year || '-01-01', year || '-12-31' FROM years)
        INSERT INTO profile_vacations (id, profile_id, start_date, end_date)
        SELECT c.id, c.profile_id, c.start_date, c.end_date FROM candidate c
        WHERE (? = 0 OR EXISTS (
          SELECT 1 FROM profile_vacations v WHERE v.id = c.id AND v.profile_id = c.profile_id
        ))
        AND NOT EXISTS (
          SELECT 1 FROM profile_vacations v
          WHERE v.profile_id = c.profile_id AND v.id <> c.id
          AND v.start_date <= c.end_date AND v.end_date >= c.start_date
        )
        AND NOT EXISTS (
          SELECT 1 FROM year_bounds y
          WHERE julianday(min(c.end_date, y.last)) - julianday(max(c.start_date, y.first)) + 1
            + COALESCE((
              SELECT sum(julianday(min(v.end_date, y.last)) - julianday(max(v.start_date, y.first)) + 1)
              FROM profile_vacations v
              WHERE v.profile_id = c.profile_id AND v.id <> c.id
              AND v.start_date <= y.last AND v.end_date >= y.first
            ), 0) > ?
        )
        ON CONFLICT(id) DO UPDATE SET start_date = excluded.start_date, end_date = excluded.end_date
        WHERE ? = 1 AND profile_vacations.profile_id = excluded.profile_id
      `, vacation.id, profileId, dates.startDate, dates.endDate, id ? 1 : 0, ANNUAL_VACATION_DAYS, id ? 1 : 0);
      if (result.changes !== 1) {
        const existing = await list(profileId);
        if (id && !existing.some((range) => range.id === id)) throw new Error('Vacation not found in this profile.');
        const conflict = vacationIssue(dates, existing.filter((range) => range.id !== id));
        if (conflict) throw new VacationValidationError(conflict);
        throw new Error('Vacation could not be saved.');
      }
      return vacation;
    },
    async remove(profileId: string, id: string): Promise<void> {
      const result = await db.runAsync('DELETE FROM profile_vacations WHERE profile_id = ? AND id = ?', profileId, id);
      if (result.changes !== 1) throw new Error('Vacation not found in this profile.');
    },
  };
}
