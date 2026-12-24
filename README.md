### Создание проекта на React
- [Vite](https://vite.dev/guide/)
- [CRA](https://create-react-app.dev/docs/getting-started/)

### Команда для запуска бэкенда и демо-фронтенда

```bash
docker compose -f docker-compose.yml up -d
```

Учебник по [Docker](https://yandex.cloud/ru/training/docker?from=training-pro)

> [!NOTE]
> Перед запуском убедитесь, что порты `8080` и `8000` свободны<br>
> Если система Window или MacOS, то нужно открыть Docker Desktop

### После запуска проекта документация для бэкенда доступна по адресу
`http://localhost:8000/docs/`

### Взаимодействие с бэкендом
Взаимодействовать можно с помощью библиотеки _SWR_<br>
**Установка:** `npm install swr --save --save-exact`

#### Конфигурация fetcher для useSWR
```javascript
const BASE_URL = 'http://localhost:8000/api/v1/';
const AUTHORIZATION = '';

const fetcher = async (pathname: string) => {
  const response = await fetch(`${BASE_URL}${pathname}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: AUTHORIZATION,
    },
  });

  if (!response.ok) {
    throw new Error('Ошибка при загрузке данных', {
      cause: { status: response.status },
    });
  }

  return response.json();
};

export { fetcher };
```

#### SWRProvider
```javascript
import { SWRConfig } from 'swr'

<SWRConfig value={{ fetcher }}>
  ...
</SWRConfig>
```

#### Получение данных в компоненте
```javascript
import useSWR from 'swr';

const { data } = useSWR('tasks')
```
