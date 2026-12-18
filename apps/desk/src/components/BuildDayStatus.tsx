import {
  BUILD_DAY_BUCKET_LABEL,
  BUILD_DAY_STATUS,
  type BuildDayBucket,
  type BuildDayItem,
} from "../buildDayStatus";

const ROWS: { key: BuildDayBucket; items: BuildDayItem[] }[] = [
  { key: "done", items: BUILD_DAY_STATUS.done },
  { key: "open", items: BUILD_DAY_STATUS.open },
  { key: "nice", items: BUILD_DAY_STATUS.nice },
];

export function BuildDayStatusStrip() {
  const openCount = BUILD_DAY_STATUS.open.length;

  return (
    <section
      className="build-day"
      aria-labelledby="build-day-heading"
      data-open-count={openCount}
    >
      <div className="build-day__head">
        <h2 id="build-day-heading" className="build-day__title">
          Build day status
        </h2>
        <p className="build-day__meta">
          <span className="build-day__open-count">
            {openCount} open
          </span>
          <span className="build-day__sep" aria-hidden="true">
            ·
          </span>
          <span>{BUILD_DAY_STATUS.updated}</span>
        </p>
      </div>
      <div className="build-day__rows">
        {ROWS.map(({ key, items }) =>
          items.length === 0 ? null : (
            <div key={key} className={`build-day__row build-day__row--${key}`}>
              <span className="build-day__bucket">
                {BUILD_DAY_BUCKET_LABEL[key]}
              </span>
              <ul className="build-day__chips">
                {items.map((item) => (
                  <li key={item.id} className={`build-day__chip build-day__chip--${key}`}>
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          ),
        )}
      </div>
    </section>
  );
}
