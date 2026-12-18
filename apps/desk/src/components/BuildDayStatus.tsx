import {
  BUILD_DAY_BUCKET_LABEL,
  BUILD_DAY_STATUS,
  type BuildDayBucket,
  type BuildDayItem,
} from "../buildDayStatus";

function ChipRow({
  bucket,
  items,
}: {
  bucket: BuildDayBucket;
  items: BuildDayItem[];
}) {
  if (items.length === 0) return null;
  return (
    <div className={`build-day__row build-day__row--${bucket}`}>
      <span className="build-day__bucket">{BUILD_DAY_BUCKET_LABEL[bucket]}</span>
      <ul className="build-day__chips">
        {items.map((item) => (
          <li
            key={item.id}
            className={`build-day__chip build-day__chip--${bucket}`}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BuildDayStatusStrip() {
  const openCount = BUILD_DAY_STATUS.open.length;
  const doneCount = BUILD_DAY_STATUS.done.length;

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
          <span className="build-day__open-count">{openCount} open</span>
          <span className="build-day__sep" aria-hidden="true">
            ·
          </span>
          <span>{doneCount} done</span>
          <span className="build-day__sep" aria-hidden="true">
            ·
          </span>
          <span>{BUILD_DAY_STATUS.updated}</span>
        </p>
      </div>
      <div className="build-day__rows">
        <ChipRow bucket="open" items={BUILD_DAY_STATUS.open} />
        <ChipRow bucket="nice" items={BUILD_DAY_STATUS.nice} />
        <details className="build-day__done">
          <summary className="build-day__done-summary">
            Done · {doneCount} landed (tap to expand)
          </summary>
          <ChipRow bucket="done" items={BUILD_DAY_STATUS.done} />
        </details>
      </div>
    </section>
  );
}
