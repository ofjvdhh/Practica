export const API_BASE_URL = 'http://localhost:8000/api/v1/';
export const AUTHORIZATION = '123';

export const COLORS = ['black', 'yellow', 'blue', 'green', 'pink'];

export const TASK_COUNT_PER_STEP = 8;

export const FilterType = {
  ALL: 'all',
  OVERDUE: 'overdue',
  TODAY: 'today',
  FAVORITES: 'favorites',
  REPEATING: 'repeating',
  ARCHIVE: 'archive',
};

export const SortType = {
  DEFAULT: 'default',
  DATE_DOWN: 'date-down',
  DATE_UP: 'date-up',
};

export const NoTasksTextType = {
  [FilterType.ALL]: 'Click «ADD NEW TASK» in menu to create your first task',
  [FilterType.OVERDUE]: 'There are no overdue tasks now',
  [FilterType.TODAY]: 'There are no tasks today',
  [FilterType.FAVORITES]: 'There are no favorite tasks now',
  [FilterType.REPEATING]: 'There are no repeating tasks now',
  [FilterType.ARCHIVE]: 'There are no archive tasks now',
};

export const EMPTY_REPEATING_DAYS = {
  mo: false,
  tu: false,
  we: false,
  th: false,
  fr: false,
  sa: false,
  su: false,
};

export const BLANK_TASK = {
  color: COLORS[0],
  description: '',
  dueDate: null,
  repeating: { ...EMPTY_REPEATING_DAYS },
  isArchive: false,
  isFavorite: false,
};

export const TimeLimit = {
  LOWER_LIMIT: 350,
  UPPER_LIMIT: 1000,
};
