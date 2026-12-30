import { byId } from './disciplines.js';
const copy = {
  left: ['Time left', 'Осталось'],
  studio: ['Studio', 'Студия'],
  history: ['History', 'История'],
  stats: ['Statistics', 'Статистика'],
  title: ['Warmup', 'Студия'],
  accent: ['Studio', 'разминки'],
  tag: ['osu! practice', 'Тренировки osu!'],
  intro: [
    'Build and run your own osu! warmup routines.',
    'Создавай и запускай свои разминки для osu!',
  ],
  builder: ['Routine builder', 'План разминки'],
  clear: ['Clear all', 'Очистить'],
  overview: ['Session overview', 'Обзор сессии'],
  popular: ['Popular', 'Популярные'],
  allKinds: ['All disciplines', 'Все дисциплины'],
  category: ['Category', 'Категория'],
  own: [
    'No match. Save this name as a custom discipline.',
    'Совпадений нет. Можно сохранить своё название.',
  ],
  min: ['min', 'мин'],
  add: ['Add block', 'Добавить блок'],
  save: ['Save routine', 'Сохранить план'],
  saved: ['Saved routines', 'Мои планы'],
  edit: ['Edit block', 'Изменить блок'],
  remove: ['Delete', 'Удалить'],
  move: ['Reorder block', 'Переместить блок'],
  up: ['Move up', 'Поднять'],
  down: ['Move down', 'Опустить'],
  total: ['Total time', 'Общее время'],
  start: ['Start session', 'Начать сессию'],
  cancel: ['Cancel', 'Отмена'],
  done: ['Save changes', 'Сохранить'],
  discipline: ['Discipline', 'Дисциплина'],
  duration: ['Duration in minutes', 'Длительность в минутах'],
  suggest: ['Suggestions', 'Варианты'],
  custom: ['Search or enter a custom name', 'Поиск или своё название'],
  invalid: [
    'Enter a name and a whole number of minutes from 1 to 1440.',
    'Введи название и целое число минут от 1 до 1440.',
  ],
  empty: [
    'Add your first practice block to get started.',
    'Добавь первый блок, чтобы начать.',
  ],
  example: ['Use starter routine', 'Загрузить пример'],
  clearQ: [
    'Remove all blocks from this draft? Saved routines will stay intact.',
    'Удалить все блоки из текущего плана? Сохранённые планы останутся.',
  ],
  name: ['Routine name', 'Название плана'],
  placeholder: ['My warmup', 'Моя разминка'],
  overwrite: [
    'Replace the saved routine with this name?',
    'Заменить сохранённый план с этим именем?',
  ],
  saveOk: ['Routine saved', 'План сохранён'],
  load: ['Load', 'Загрузить'],
  noSaves: [
    'Save a routine to reuse it here.',
    'Сохрани план, чтобы использовать его снова.',
  ],
  replace: ['Replace the current draft?', 'Заменить текущий план?'],
  pause: ['Pause', 'Пауза'],
  resume: ['Resume', 'Продолжить'],
  skip: ['Skip block', 'Пропустить'],
  end: ['End session', 'Завершить'],
  endQ: [
    'End this session early? Your practice time will be saved.',
    'Завершить сессию досрочно? Время тренировки сохранится.',
  ],
  paused: ['Paused', 'На паузе'],
  remaining: ['Block remaining', 'До конца блока'],
  progress: ['Routine progress', 'Прогресс разминки'],
  next: ['Up next', 'Дальше'],
  last: ['This is the last block.', 'Это последний блок.'],
  active: ['In session', 'Идёт сессия'],
  recovered: [
    'Session recovered and paused. Time away was excluded.',
    'Сессия восстановлена и приостановлена. Время отсутствия не учтено.',
  ],
  complete: ['Completed', 'Завершена'],
  early: ['Ended early', 'Досрочно'],
  summary: ['Session summary', 'Итоги сессии'],
  planned: ['Planned', 'План'],
  actual: ['Actual', 'Факт'],
  back: ['Back to studio', 'В студию'],
  recent: ['Session history', 'История сессий'],
  noHistory: [
    'Finished sessions will appear here.',
    'Здесь появятся завершённые сессии.',
  ],
  all: ['Time by discipline', 'Время по дисциплинам'],
  noStats: [
    'Start a session to track your practice time.',
    'Начни сессию, чтобы отслеживать время занятий.',
  ],
  tracked: ['Total practice time', 'Всего практики'],
  local: ['Saved locally in this browser', 'Данные хранятся в этом браузере'],
  error: [
    'Browser storage unavailable. Changes may be lost on reload.',
    'Хранилище недоступно. При перезагрузке изменения могут пропасть.',
  ],
  close: ['Close', 'Закрыть'],
  language: ['Language', 'Язык'],
  block: ['Block', 'Блок'],
  conflict: [
    'Another tab changed your data. Reload to continue.',
    'Данные изменены в другой вкладке. Обнови страницу.',
  ],
};
export function labels(lang) {
  const ru = lang === 'ru';
  const t = Object.fromEntries(
    Object.entries(copy).map(([k, v]) => [k, v[Number(ru)]]),
  );
  t.count = (n) =>
    n +
    ' ' +
    (ru
      ? n % 100 >= 11 && n % 100 <= 14
        ? 'блоков'
        : n % 10 === 1
          ? 'блок'
          : n % 10 >= 2 && n % 10 <= 4
            ? 'блока'
            : 'блоков'
      : n === 1
        ? 'block'
        : 'blocks');
  t.label = (b) => (b.kind ? byId[b.kind].name : b.name);
  return t;
}
