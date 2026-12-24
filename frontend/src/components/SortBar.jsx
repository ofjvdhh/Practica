import { SortType } from '../const';

const SORT_ITEMS = [
  { type: SortType.DEFAULT, label: 'SORT BY DEFAULT' },
  { type: SortType.DATE_UP, label: 'SORT BY DATE up' },
  { type: SortType.DATE_DOWN, label: 'SORT BY DATE down' },
];

function SortBar({ currentSortType, onSortChange }) {
  return (
    <div className="board__sort-list">
      {SORT_ITEMS.map(({ type, label }) => (
        <a
          key={type}
          href="#"
          className={`board__sort-item ${currentSortType === type ? 'board__sort-item--active' : ''}`}
          onClick={(evt) => {
            evt.preventDefault();
            onSortChange(type);
          }}
        >
          {label}
        </a>
      ))}
    </div>
  );
}

export default SortBar;
