import { ArrowUpRight, PenLine } from "lucide-react"
import { Link, useSearchParams } from "react-router"
import { OutlineNextIcon } from "@/components/icons/outline/next"
import { Button } from "@/components/ui/button"
import { SOCIAL_LINKS, sortedPosts, type BlogPost } from "@/data"

const posts = sortedPosts()
const topics = [...new Set(posts.flatMap(post => post.tags ?? []))].sort()
const profile = SOCIAL_LINKS.find(link => link.name === "X (Twitter)")

function formatDate(date: string) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function ArticleList({ articles }: { articles: BlogPost[] }) {
  if (!articles.length) {
    return (
      <div className="writing-empty">
        <p className="writing-empty-title">No articles published yet.</p>
        <p className="writing-empty-desc">
          Write-ups on backend systems, open-source tooling and lessons learned are on the way.
        </p>
        {profile && (
          <Button asChild size="sm" variant="outline">
            <a href={profile.url} target="_blank" rel="noopener noreferrer">
              Follow on X <ArrowUpRight />
            </a>
          </Button>
        )}
      </div>
    )
  }

  return (
    <ul className="article-list">
      {articles.map(post => (
        <li key={post.url}>
          <a href={post.url} target="_blank" rel="noopener noreferrer">
            <div className="article-main">
              <h3>{post.title}</h3>
              <p>{post.description}</p>
            </div>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Writing() {
  return (
    <section id="writing">
      <div className="section-title">
        <PenLine />
        <h2>writing.</h2>
        {posts.length > 0 && <span>{posts.length}</span>}
        <p>Notes on software and systems.</p>
        <Link to="/writing">
          All writing <OutlineNextIcon size={15} />
        </Link>
      </div>
      <ArticleList articles={posts.slice(0, 3)} />
    </section>
  )
}

export function WritingPage() {
  const [params, setParams] = useSearchParams()
  const topic = topics.find(tag => tag === params.get("topic"))
  const visible = topic
    ? posts.filter(post => post.tags?.includes(topic))
    : posts

  return (
    <section className="catalog-page writing-page" aria-labelledby="writing-title">
      <header>
        <h1 id="writing-title">writing.</h1>
        <p>
          Write-ups on things I built or broke: backend engineering, web apps and
          the tools I use along the way.
        </p>
      </header>
      {topics.length > 0 && (
        <nav className="catalog-controls" aria-label="Topics">
          <div role="group" aria-label="Article topics">
            <button
              aria-pressed={!topic}
              onClick={() => setParams({})}
            >
              all <span>{posts.length}</span>
            </button>
            {topics.map(tag => (
              <button
                key={tag}
                aria-pressed={topic === tag}
                onClick={() => setParams({ topic: tag })}
              >
                {tag.toLowerCase()}{" "}
                <span>
                  {posts.filter(post => post.tags?.includes(tag)).length}
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}
      <ArticleList articles={visible} />
    </section>
  )
}
