import { useCallback, useMemo, useRef, useState } from 'react';
import useSWR from 'swr';
import {
  BLANK_TASK,
  FilterType,
  NoTasksTextType,
  SortType,
  TASK_COUNT_PER_STEP,
  TimeLimit,
} from './const';
import { addTask, deleteTask, updateTask } from './api/tasks-api';
import { filterTasks } from './utils/filter';
import { sortTaskDown, sortTaskUp } from './utils/task';
import ControlBar from './components/ControlBar';
import FilterBar from './components/FilterBar';
import SortBar from './components/SortBar';
import TaskCard from './components/TaskCard';
import TaskEditForm from './components/TaskEditForm';
import LoadMoreButton from './components/LoadMoreButton';
import UiBlocker from './components/UiBlocker';

const NEW_TASK_ID = '__new__';

function App() {
  const { data: tasks = [], isLoading, error, mutate } = useSWR('tasks');

  const [currentFilter, setCurrentFilter] = useState(FilterType.ALL);
  const [currentSortType, setCurrentSortType] = useState(SortType.DEFAULT);
  const [renderedTaskCount, setRenderedTaskCount] = useState(TASK_COUNT_PER_STEP);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);

  const [savingTaskId, setSavingTaskId] = useState(null);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [shakingTaskId, setShakingTaskId] = useState(null);
  const [isUiBlocked, setIsUiBlocked] = useState(false);

  const blockerTimerRef = useRef(null);
  const blockerStartRef = useRef(0);

  const startBlocking = useCallback(() => {
    blockerStartRef.current = Date.now();
    blockerTimerRef.current = setTimeout(() => {
      setIsUiBlocked(true);
    }, TimeLimit.LOWER_LIMIT);
  }, []);

  const stopBlocking = useCallback(() => {
    if (blockerTimerRef.current) {
      clearTimeout(blockerTimerRef.current);
      blockerTimerRef.current = null;
    }

    const elapsed = Date.now() - blockerStartRef.current;
    if (elapsed >= TimeLimit.LOWER_LIMIT && elapsed < TimeLimit.UPPER_LIMIT) {
      setTimeout(() => {
        setIsUiBlocked(false);
      }, TimeLimit.UPPER_LIMIT - elapsed);
    } else {
      setIsUiBlocked(false);
    }
  }, []);

  const triggerShake = useCallback((taskId) => {
    setShakingTaskId(taskId);
    setTimeout(() => {
      setShakingTaskId((prev) => (prev === taskId ? null : prev));
    }, 600);
  }, []);

  const filters = useMemo(
    () =>
      Object.values(FilterType).map((type) => ({
        type,
        count: filterTasks[type](tasks).length,
      })),
    [tasks],
  );

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks[currentFilter](tasks);

    switch (currentSortType) {
      case SortType.DATE_UP:
        return [...filtered].sort(sortTaskUp);
      case SortType.DATE_DOWN:
        return [...filtered].sort(sortTaskDown);
      default:
        return filtered;
    }
  }, [tasks, currentFilter, currentSortType]);

  const tasksToRender = visibleTasks.slice(0, renderedTaskCount);
  const hasMoreTasks = visibleTasks.length > renderedTaskCount;

  const handleFilterChange = (nextFilter) => {
    if (nextFilter === currentFilter) {
      return;
    }
    setCurrentFilter(nextFilter);
    setCurrentSortType(SortType.DEFAULT);
    setRenderedTaskCount(TASK_COUNT_PER_STEP);
    setEditingTaskId(null);
    setIsNewTaskOpen(false);
  };

  const handleSortChange = (nextSortType) => {
    if (nextSortType === currentSortType) {
      return;
    }
    setCurrentSortType(nextSortType);
    setRenderedTaskCount(TASK_COUNT_PER_STEP);
    setEditingTaskId(null);
    setIsNewTaskOpen(false);
  };

  const handleAddTaskClick = () => {
    setCurrentSortType(SortType.DEFAULT);
    setCurrentFilter(FilterType.ALL);
    setRenderedTaskCount(TASK_COUNT_PER_STEP);
    setEditingTaskId(null);
    setIsNewTaskOpen(true);
  };

  const handleLoadMoreClick = () => {
    setRenderedTaskCount((prev) => Math.min(visibleTasks.length, prev + TASK_COUNT_PER_STEP));
  };

  const handleCreateTask = async (newTaskData) => {
    setSavingTaskId(NEW_TASK_ID);
    startBlocking();

    try {
      const createdTask = await addTask(newTaskData);
      await mutate([createdTask, ...tasks], false);
      setIsNewTaskOpen(false);
    } catch {
      triggerShake(NEW_TASK_ID);
    } finally {
      setSavingTaskId(null);
      stopBlocking();
    }
  };

  const handleUpdateTask = async (updatedTaskData, { closeEdit = false } = {}) => {
    setSavingTaskId(updatedTaskData.id);
    startBlocking();

    try {
      const updatedTask = await updateTask(updatedTaskData);
      await mutate(
        tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
        false,
      );
      if (closeEdit) {
        setEditingTaskId(null);
      }
    } catch {
      triggerShake(updatedTaskData.id);
    } finally {
      setSavingTaskId(null);
      stopBlocking();
    }
  };

  const handleDeleteTask = async (taskToDelete) => {
    setDeletingTaskId(taskToDelete.id);
    startBlocking();

    try {
      await deleteTask(taskToDelete.id);
      const nextTasks = tasks.filter((task) => task.id !== taskToDelete.id);
      await mutate(nextTasks, false);
      setEditingTaskId(null);
    } catch {
      triggerShake(taskToDelete.id);
    } finally {
      setDeletingTaskId(null);
      stopBlocking();
    }
  };

  const handleEditClick = (taskId) => {
    setIsNewTaskOpen(false);
    setEditingTaskId(taskId);
  };

  const handleCancelEdit = useCallback(() => {
    setEditingTaskId(null);
  }, []);

  const handleCancelNewTask = useCallback(() => {
    setIsNewTaskOpen(false);
  }, []);

  return (
    <>
      <main className="main">
        <ControlBar
          isNewTaskOpen={isNewTaskOpen}
          showAddButton={!isLoading}
          onAddTaskClick={handleAddTaskClick}
        />

        <FilterBar
          filters={filters}
          currentFilter={currentFilter}
          onFilterChange={handleFilterChange}
        />

        <section className="board container">
          {isLoading ? (
            <p className="board__no-tasks">Loading...</p>
          ) : error ? (
            <p className="board__no-tasks">
              Failed to load tasks. Make sure the backend is running on http://localhost:8000
            </p>
          ) : visibleTasks.length === 0 && !isNewTaskOpen ? (
            <p className="board__no-tasks">{NoTasksTextType[currentFilter]}</p>
          ) : (
            <>
              <SortBar
                currentSortType={currentSortType}
                onSortChange={handleSortChange}
              />

              <div className="board__tasks">
                {isNewTaskOpen && (
                  <TaskEditForm
                    key={NEW_TASK_ID}
                    task={BLANK_TASK}
                    isSaving={savingTaskId === NEW_TASK_ID}
                    isShaking={shakingTaskId === NEW_TASK_ID}
                    onSubmit={handleCreateTask}
                    onDelete={handleCancelNewTask}
                    onCancel={handleCancelNewTask}
                  />
                )}

                {tasksToRender.map((task) =>
                  editingTaskId === task.id ? (
                    <TaskEditForm
                      key={task.id}
                      task={task}
                      isSaving={savingTaskId === task.id}
                      isDeleting={deletingTaskId === task.id}
                      isShaking={shakingTaskId === task.id}
                      onSubmit={(updated) => handleUpdateTask(updated, { closeEdit: true })}
                      onDelete={handleDeleteTask}
                      onCancel={handleCancelEdit}
                    />
                  ) : (
                    <TaskCard
                      key={task.id}
                      task={task}
                      isShaking={shakingTaskId === task.id}
                      onEditClick={() => handleEditClick(task.id)}
                      onArchiveClick={() =>
                        handleUpdateTask({ ...task, isArchive: !task.isArchive })
                      }
                      onFavoriteClick={() =>
                        handleUpdateTask({ ...task, isFavorite: !task.isFavorite })
                      }
                    />
                  ),
                )}
              </div>

              {hasMoreTasks && <LoadMoreButton onClick={handleLoadMoreClick} />}
            </>
          )}
        </section>
      </main>

      <UiBlocker isActive={isUiBlocked} />
    </>
  );
}

export default App;
