import { Fragment, useEffect, useRef, useState } from 'react';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';
import { BLANK_TASK, COLORS, EMPTY_REPEATING_DAYS } from '../const';
import { humanizeTaskDueDate, isTaskRepeating } from '../utils/task';

function TaskEditForm({
  task = BLANK_TASK,
  isSaving = false,
  isDeleting = false,
  isShaking = false,
  onSubmit,
  onDelete,
  onCancel,
}) {
  const [color, setColor] = useState(task.color);
  const [description, setDescription] = useState(task.description);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [repeating, setRepeating] = useState({ ...task.repeating });
  const [isDueDate, setIsDueDate] = useState(task.dueDate !== null);
  const [isRepeating, setIsRepeating] = useState(isTaskRepeating(task.repeating));

  const dateInputRef = useRef(null);
  const datepickerRef = useRef(null);

  const isDisabled = isSaving || isDeleting;
  const isSubmitDisabled =
    isDisabled ||
    description.trim().length === 0 ||
    (isDueDate && dueDate === null) ||
    (isRepeating && !isTaskRepeating(repeating));

  useEffect(() => {
    const handleEscKeyDown = (evt) => {
      if (evt.key === 'Escape' || evt.key === 'Esc') {
        evt.preventDefault();
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscKeyDown);
    return () => document.removeEventListener('keydown', handleEscKeyDown);
  }, [onCancel]);

  useEffect(() => {
    if (!isDueDate || !dateInputRef.current) {
      if (datepickerRef.current) {
        datepickerRef.current.destroy();
        datepickerRef.current = null;
      }
      return undefined;
    }

    datepickerRef.current = flatpickr(dateInputRef.current, {
      dateFormat: 'j F',
      defaultDate: dueDate || undefined,
      onChange: ([userDate]) => {
        setDueDate(userDate ?? null);
      },
    });

    return () => {
      if (datepickerRef.current) {
        datepickerRef.current.destroy();
        datepickerRef.current = null;
      }
    };
  }, [isDueDate]);

  useEffect(() => {
    if (datepickerRef.current && dueDate) {
      datepickerRef.current.setDate(dueDate, false);
    }
  }, [dueDate]);

  const handleDueDateToggle = () => {
    const nextIsDueDate = !isDueDate;
    setIsDueDate(nextIsDueDate);
    if (nextIsDueDate) {
      setIsRepeating(false);
    }
  };

  const handleRepeatingToggle = () => {
    const nextIsRepeating = !isRepeating;
    setIsRepeating(nextIsRepeating);
    if (nextIsRepeating) {
      setIsDueDate(false);
    }
  };

  const handleRepeatingChange = (day, checked) => {
    setRepeating((prev) => ({ ...prev, [day]: checked }));
  };

  const buildTask = () => ({
    ...task,
    color,
    description: description.trim(),
    dueDate: isDueDate ? dueDate : null,
    repeating: isRepeating ? { ...repeating } : { ...EMPTY_REPEATING_DAYS },
  });

  const handleSubmit = (evt) => {
    evt.preventDefault();
    if (isSubmitDisabled) {
      return;
    }
    onSubmit(buildTask());
  };

  const handleDelete = () => {
    onDelete(buildTask());
  };

  const repeatingClassName = isRepeating ? 'card--repeat' : '';
  const shakeClassName = isShaking ? 'shake' : '';

  return (
    <article className={`card card--edit card--${color} ${repeatingClassName} ${shakeClassName}`}>
      <form className="card__form" method="get" onSubmit={handleSubmit}>
        <div className="card__inner">
          <div className="card__color-bar">
            <svg className="card__color-bar-wave" width="100%" height="10">
              <use xlinkHref="#wave" />
            </svg>
          </div>

          <div className="card__textarea-wrap">
            <label>
              <textarea
                className="card__text"
                placeholder="Start typing your text here..."
                name="text"
                value={description}
                maxLength={255}
                disabled={isDisabled}
                onChange={(evt) => setDescription(evt.target.value)}
              />
            </label>
          </div>

          <div className="card__settings">
            <div className="card__details">
              <div className="card__dates">
                <button
                  className="card__date-deadline-toggle"
                  type="button"
                  disabled={isDisabled}
                  onClick={handleDueDateToggle}
                >
                  date: <span className="card__date-status">{isDueDate ? 'yes' : 'no'}</span>
                </button>

                {isDueDate && (
                  <fieldset className="card__date-deadline">
                    <label className="card__input-deadline-wrap">
                      <input
                        ref={dateInputRef}
                        className="card__date"
                        type="text"
                        placeholder=""
                        name="date"
                        defaultValue={humanizeTaskDueDate(dueDate)}
                        disabled={isDisabled}
                      />
                    </label>
                  </fieldset>
                )}

                <button
                  className="card__repeat-toggle"
                  type="button"
                  disabled={isDisabled}
                  onClick={handleRepeatingToggle}
                >
                  repeat:<span className="card__repeat-status">{isRepeating ? 'yes' : 'no'}</span>
                </button>

                {isRepeating && (
                  <fieldset className="card__repeat-days">
                    <div className="card__repeat-days-inner">
                      {Object.entries(repeating).map(([day, repeat]) => (
                        <Fragment key={day}>
                          <input
                            className="visually-hidden card__repeat-day-input"
                            type="checkbox"
                            id={`repeat-${day}-${task.id ?? 'new'}`}
                            name="repeat"
                            value={day}
                            checked={repeat}
                            disabled={isDisabled}
                            onChange={(evt) => handleRepeatingChange(day, evt.target.checked)}
                          />
                          <label
                            className="card__repeat-day"
                            htmlFor={`repeat-${day}-${task.id ?? 'new'}`}
                          >
                            {day}
                          </label>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
            </div>

            <div className="card__colors-inner">
              <h3 className="card__colors-title">Color</h3>
              <div className="card__colors-wrap">
                {COLORS.map((itemColor) => (
                  <Fragment key={itemColor}>
                    <input
                      type="radio"
                      id={`color-${itemColor}-${task.id ?? 'new'}`}
                      className={`card__color-input card__color-input--${itemColor} visually-hidden`}
                      name="color"
                      value={itemColor}
                      checked={color === itemColor}
                      disabled={isDisabled}
                      onChange={() => setColor(itemColor)}
                    />
                    <label
                      htmlFor={`color-${itemColor}-${task.id ?? 'new'}`}
                      className={`card__color card__color--${itemColor}`}
                    >
                      {itemColor}
                    </label>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="card__status-btns">
            <button
              className="card__save"
              type="submit"
              disabled={isSubmitDisabled}
            >
              {isSaving ? 'saving...' : 'save'}
            </button>
            <button
              className="card__delete"
              type="button"
              disabled={isDisabled}
              onClick={handleDelete}
            >
              {isDeleting ? 'deleting...' : 'delete'}
            </button>
          </div>
        </div>
      </form>
    </article>
  );
}

export default TaskEditForm;
