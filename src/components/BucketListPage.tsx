import { Check } from "lucide-react"
import { Link } from "react-router"
import { BUCKET_LIST, BUCKET_YEAR, PAST_MILESTONES } from "@/data/bucket-list"

function GoalList({ goals }: { goals: typeof BUCKET_LIST }) {
  return (
    <ul className="bucket-goals">
      {goals.map(({ title, done, path, date }) => (
        <li key={title} data-done={done}>
          <span className="goal-marker">
            <span className="sr-only">{done ? "Completed" : "To do"}</span>
            {done && <Check size={13} strokeWidth={3} aria-hidden />}
          </span>
          <span>{path ? <Link to={path}>{title}</Link> : title}</span>
          {date && <span className="goal-date">{date}</span>}
        </li>
      ))}
    </ul>
  )
}

export function BucketListPage() {
  const completed = BUCKET_LIST.filter(goal => goal.done).length
  const total = BUCKET_LIST.length

  return (
    <section className="catalog-page bucket-page" aria-labelledby="bucket-title">
      <header>
        <h1 id="bucket-title">{BUCKET_YEAR} bucket list.</h1>
        <p>What I want to build, learn and experience in {BUCKET_YEAR}.</p>
      </header>
      <div className="bucket-progress">
        <progress aria-label={`Completed goals for ${BUCKET_YEAR}`} value={completed} max={total} />
        <span>{completed} of {total} done</span>
      </div>
      <GoalList goals={BUCKET_LIST} />
      <h2 className="mt-10 mb-3 border-t border-dashed pt-8 text-lg font-medium">Earlier milestones</h2>
      <GoalList goals={PAST_MILESTONES} />
    </section>
  )
}
