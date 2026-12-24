import dayjs from 'dayjs';

const DATE_FORMAT = 'D MMMM';

export function humanizeTaskDueDate(dueDate) {
  return dueDate ? dayjs(dueDate).format(DATE_FORMAT) : '';
}

export function isTaskExpired(dueDate) {
  return dueDate && dayjs().isAfter(dueDate, 'D');
}

export function isTaskRepeating(repeating) {
  return Object.values(repeating).some(Boolean);
}

export function isTaskExpiringToday(dueDate) {
  return dueDate && dayjs(dueDate).isSame(dayjs(), 'D');
}

function getWeightForNullDate(dateA, dateB) {
  if (dateA === null && dateB === null) {
    return 0;
  }

  if (dateA === null) {
    return 1;
  }

  if (dateB === null) {
    return -1;
  }

  return null;
}

export function sortTaskUp(taskA, taskB) {
  const weight = getWeightForNullDate(taskA.dueDate, taskB.dueDate);
  return weight ?? dayjs(taskA.dueDate).diff(dayjs(taskB.dueDate));
}

export function sortTaskDown(taskA, taskB) {
  const weight = getWeightForNullDate(taskA.dueDate, taskB.dueDate);
  return weight ?? dayjs(taskB.dueDate).diff(dayjs(taskA.dueDate));
}
