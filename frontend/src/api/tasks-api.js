import { API_BASE_URL, AUTHORIZATION } from '../const';

export function adaptToClient(task) {
  return {
    id: task.id,
    color: task.color,
    description: task.description,
    dueDate: task.due_date !== null ? new Date(task.due_date) : null,
    isArchive: task.is_archived,
    isFavorite: task.is_favorite,
    repeating: { ...task.repeating_days },
  };
}

export function adaptToServer(task) {
  return {
    color: task.color,
    description: task.description,
    due_date: task.dueDate instanceof Date ? task.dueDate.toISOString() : null,
    is_archived: task.isArchive,
    is_favorite: task.isFavorite,
    repeating_days: { ...task.repeating },
  };
}

async function request(pathname, options = {}) {
  const response = await fetch(`${API_BASE_URL}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: AUTHORIZATION,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = new Error('Ошибка при загрузке данных', {
      cause: { status: response.status },
    });
    console.error(`Ошибка ${response.status}: ${options.method ?? 'GET'} ${pathname}`);
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function fetcher(pathname) {
  const data = await request(pathname);
  if (Array.isArray(data)) {
    console.groupCollapsed(`GET ${pathname} (${data.length})`);
    console.log(data);
    console.groupEnd();
    return data.map(adaptToClient);
  }
  return data;
}

export async function addTask(task) {
  const payload = adaptToServer(task);
  const data = await request('tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  console.groupCollapsed(`POST tasks — «${data.description}»`);
  console.log('Отправлено:', payload);
  console.log('Получено:', data);
  console.groupEnd();
  return adaptToClient(data);
}

export async function updateTask(task) {
  const payload = adaptToServer(task);
  const data = await request(`tasks/${task.id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  console.groupCollapsed(`PATCH tasks/${task.id.slice(0, 8)}… — «${data.description}»`);
  console.log('Отправлено:', payload);
  console.log('Получено:', data);
  console.groupEnd();
  return adaptToClient(data);
}

export async function deleteTask(taskId) {
  await request(`tasks/${taskId}`, {
    method: 'DELETE',
  });
  console.log(`DELETE tasks/${taskId.slice(0, 8)}… — удалено`);
}
