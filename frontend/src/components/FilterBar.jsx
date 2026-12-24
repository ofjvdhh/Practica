import { Fragment } from 'react';

function FilterBar({ filters, currentFilter, onFilterChange }) {
  return (
    <section className="main__filter filter container">
      {filters.map(({ type, count }) => (
        <Fragment key={type}>
          <input
            type="radio"
            id={`filter__${type}`}
            className="filter__input visually-hidden"
            name="filter"
            value={type}
            checked={type === currentFilter}
            disabled={count === 0}
            onChange={() => onFilterChange(type)}
          />
          <label htmlFor={`filter__${type}`} className="filter__label">
            {type} <span className={`filter__${type}-count`}>{count}</span>
          </label>
        </Fragment>
      ))}
    </section>
  );
}

export default FilterBar;
