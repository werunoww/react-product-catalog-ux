const STATE_LABELS = {
  LOADING:      "Загрузка",
  CATALOG:      "Каталог",
  EMPTY_RESULT: "Пустой результат",
  CARD_VIEW:    "Просмотр карточки",
  ERROR:        "Ошибка",
};

const EVENT_LABELS = {
  DATA_LOADED:    "Данные загружены",
  DATA_ERROR:     "Ошибка загрузки",
  SEARCH_INPUT:   "Ввод запроса",
  SEARCH_CLEAR:   "Очистка поиска",
  FILTER_CHANGE:  "Смена фильтра",
  SELECT_PRODUCT: "Выбор товара",
  CLOSE_CARD:     "Закрытие карточки",
  RETRY:          "Повтор загрузки",
};

function EventLog({ log, appState }) {
  return (
    <div className="event-log">
      <div className="event-log__header">
        <span className="event-log__title">Модель состояний</span>
        <span className="event-log__current">
          Текущее: <strong>{STATE_LABELS[appState]}</strong>
        </span>
      </div>

      {log.length === 0 ? (
        <p className="event-log__empty">Переходы появятся здесь...</p>
      ) : (
        <ul className="event-log__list">
          {log.map((entry) => (
            <li key={entry.id} className="event-log__item">
              <span className="event-log__time">{entry.time}</span>
              <span className="event-log__event">{EVENT_LABELS[entry.event] ?? entry.event}</span>
              <span className="event-log__arrow">
                {STATE_LABELS[entry.from]} → {STATE_LABELS[entry.to]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default EventLog;