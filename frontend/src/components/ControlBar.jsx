function ControlBar({ isNewTaskOpen, showAddButton, onAddTaskClick }) {
  return (
    <section className="main__control control container">
      <h1 className="control__title">TASKMANAGER</h1>
      {showAddButton && (
        <button
          className="control__button"
          type="button"
          disabled={isNewTaskOpen}
          onClick={onAddTaskClick}
        >
          + ADD NEW TASK
        </button>
      )}
    </section>
  );
}

export default ControlBar;
