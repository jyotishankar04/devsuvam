type Goal = {
  title: string
  done: boolean
  date?: string
  path?: string
}

export const BUCKET_YEAR = 2027

export const PAST_MILESTONES: Goal[] = [
  { title: "Found P99 Engineering", done: true, date: "2026", path: "/experience" },
  { title: "Build my own portfolio", done: true, path: "/" },
  { title: "Publish a programming language in Odia", done: true, path: "/projects/odialang" },
  { title: "Release a developer tool on npm", done: true, path: "/projects/startxkit" },
  { title: "Build an open-source app for searching my notes", done: true, path: "/projects/savedly" },
  { title: "Complete a full-stack development internship", done: true, date: "August 2025", path: "/experience" },
  { title: "Earn a degree in computer science", done: true, date: "2025", path: "/journey" },
]

export const BUCKET_LIST: Goal[] = [
  { title: "Finish my MCA at KIIT University", done: false, path: "/journey" },
  { title: "Launch Savedly and reach 1,000 users", done: false, path: "/projects/savedly" },
  { title: "Help 10 founders launch products through P99 Engineering", done: false, path: "/experience" },
  { title: "Reach ₹10 lakh in annual revenue through P99 Engineering", done: false, path: "/experience" },
  { title: "Have a client return to P99 Engineering for a second project", done: false, path: "/experience" },
  { title: "Speak at a developer conference about building Savedly", done: false },
  { title: "Run hands-on workshops where developers build and launch a working app", done: false },
  { title: "Take a solo trip somewhere in India", done: false },
  { title: "Plan and pay for a family trip", done: false },
  { title: "Watch the sunrise in the Himalayas", done: false },
  { title: "Go on a road trip with friends", done: false },
]
