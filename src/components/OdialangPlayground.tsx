import { GripVertical, Play, RotateCcw, Terminal } from "lucide-react"
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { CopyButton } from "@/components/motion/copy-button"
import { DecryptedText } from "@/components/motion/decrypted-text"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/motion/tabs"
import { Button } from "@/components/ui/button"
import { generateJavaScript } from "@/lib/odialang/codegen/generate"
import { KEYWORDS } from "@/lib/odialang/lexer/keywords"
import { tokenize } from "@/lib/odialang/lexer/tokenizer"
import { Parser } from "@/lib/odialang/parser/parser"

const PRESETS: { label: string; code: string }[] = [
  {
    label: "Hello Odia",
    code: `dhara name = "Suvam"
dhara isReady = sata

dekha "Namaskar, " + name + "!"
dekha "Ready to build: " + isReady`,
  },
  {
    label: "Loops",
    code: `aarambha i = 1 ru 5
  jadi i == 3 tahale
    dekha "Three!"
  nahele
    dekha "Count: " + i
  sesa
sesa`,
  },
  {
    label: "Functions",
    code: `karya add(a, b)
  fera a + b
sesa

dhara total = add(19, 23)
dekha "Sum = " + total`,
  },
  {
    label: "Arrays",
    code: `dhara nums = [10, 20, 30, 40]
dekha "Length: " + nums.length
nums[1] = 99
dekha "Updated: " + nums`,
  },
]

const JS_KEYWORDS = new Set([
  "let", "const", "var", "function", "return", "if", "else", "for", "while",
  "break", "continue", "true", "false", "null", "undefined",
])

const ODIA_BOOLEANS = new Set(["sata", "micha"])

function highlightCode(source: string, mode: "odia" | "js"): ReactNode[] {
  const pattern =
    mode === "odia"
      ? /(#[^\n]*|"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|==|!=|<=|>=|&&|\|\||[+\-*/%=<>!]+)/g
      : /(\/\/[^\n]*|"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b|===|!==|==|!=|<=|>=|&&|\|\||[+\-*/%=<>!]+)/g

  const nodes: ReactNode[] = []
  let lastIndex = 0
  let key = 0

  for (const match of source.matchAll(pattern)) {
    const idx = match.index ?? 0
    if (idx > lastIndex) {
      nodes.push(source.slice(lastIndex, idx))
    }
    const token = match[0]
    let className = ""
    if (token.startsWith("#") || token.startsWith("//")) {
      className = "text-[var(--quiet)] italic"
    } else if (token.startsWith('"') || token.startsWith("'")) {
      className = "text-emerald-400"
    } else if (/^\d/.test(token)) {
      className = "text-amber-300"
    } else if (mode === "odia" && ODIA_BOOLEANS.has(token)) {
      className = "text-amber-300 font-medium"
    } else if (mode === "odia" && KEYWORDS.has(token)) {
      className = "text-[var(--gold)] font-medium"
    } else if (mode === "js" && JS_KEYWORDS.has(token)) {
      className = "text-[var(--gold)] font-medium"
    } else if (/^[+\-*/%=<>!&|]+$/.test(token)) {
      className = "text-sky-400"
    }
    nodes.push(
      className ? (
        <span key={key++} className={className}>
          {token}
        </span>
      ) : (
        token
      ),
    )
    lastIndex = idx + token.length
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex))
  }
  return nodes
}

function compileAndRun(source: string) {
  try {
    const tokens = tokenize(source)
    const ast = new Parser(tokens).parseProgram()
    const js = generateJavaScript(ast)
    const output: string[] = []
    const fakeConsole = {
      log: (...args: unknown[]) => {
        if (output.length >= 200) throw new Error("Output limit reached (200 lines).")
        output.push(args.map(arg => (typeof arg === "object" ? JSON.stringify(arg) : String(arg))).join(" "))
      },
    }
    const runner = new Function("console", js) as (c: typeof fakeConsole) => void
    runner(fakeConsole)
    return { tokens, ast, js, output, error: null as string | null }
  } catch (err) {
    return {
      tokens: [],
      ast: null,
      js: "",
      output: [],
      error: err instanceof Error ? err.message : String(err),
    }
  }
}

export function OdialangPlayground() {
  const [presetIndex, setPresetIndex] = useState(0)
  const [code, setCode] = useState(PRESETS[0].code)
  const [submittedCode, setSubmittedCode] = useState(PRESETS[0].code)
  const [runCount, setRunCount] = useState(1)
  const [splitPercent, setSplitPercent] = useState(50)
  const [dragging, setDragging] = useState(false)
  const splitRef = useRef<HTMLDivElement>(null)
  const gutterRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)

  const result = useMemo(() => compileAndRun(submittedCode), [submittedCode])
  const lines = useMemo(() => code.split("\n"), [code])
  const highlightedOdia = useMemo(() => highlightCode(code, "odia"), [code])
  const highlightedJs = useMemo(() => highlightCode(result.js, "js"), [result.js])

  useEffect(() => {
    if (!dragging) return
    function handleMove(event: PointerEvent) {
      const container = splitRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0) return
      const next = ((event.clientX - rect.left) / rect.width) * 100
      setSplitPercent(Math.min(72, Math.max(28, next)))
    }
    function handleUp() {
      setDragging(false)
    }
    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)
    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
    }
  }, [dragging])

  function runCode(nextCode = code) {
    setSubmittedCode(nextCode)
    setRunCount(count => count + 1)
  }

  function selectPreset(index: number) {
    const next = PRESETS[index].code
    setPresetIndex(index)
    setCode(next)
    runCode(next)
  }

  return (
    <section
      className="my-8 overflow-hidden rounded-2xl border border-[var(--rule)] bg-[var(--card)]"
      aria-label="Odialang live playground"
    >
      {/* Top header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--surface)]/60 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl border border-[var(--rule)] bg-[var(--background)] text-[var(--gold)]">
            <Terminal size={16} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Live Odialang Playground</h2>
            <p className="text-xs text-[var(--quiet)]">
              <DecryptedText key={runCount} text="Write in Odia · Compile to JavaScript" />
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Example presets">
          {PRESETS.map((preset, index) => {
            const active = presetIndex === index && code === PRESETS[index].code
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => selectPreset(index)}
                aria-pressed={active}
                className={
                  active
                    ? "rounded-lg border border-[var(--border)] bg-[var(--muted)] px-2.5 py-1 text-xs font-medium text-[var(--ink)]"
                    : "rounded-lg border border-transparent px-2.5 py-1 text-xs text-[var(--quiet)] transition-colors hover:bg-[var(--muted)]/60 hover:text-[var(--ink)]"
                }
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Split IDE panes with draggable middle separator */}
      <div
        ref={splitRef}
        className="flex flex-col lg:flex-row"
        style={{ userSelect: dragging ? "none" : undefined }}
      >
        {/* Left: Editor */}
        <div
          className="flex min-w-0 flex-col border-b border-[var(--rule)] lg:border-b-0"
          style={{ flexBasis: `${splitPercent}%`, flexGrow: 0, flexShrink: 0 }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--rule)] px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-medium text-[var(--ink)]">main.odia</span>
              <span className="rounded-md bg-[var(--muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--quiet)]">
                {lines.length} {lines.length === 1 ? "line" : "lines"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CopyButton value={code} showLabel />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 rounded-lg px-2.5 text-xs"
                onClick={() => {
                  const next = PRESETS[presetIndex].code
                  setCode(next)
                  runCode(next)
                }}
                aria-label="Reset code"
              >
                <RotateCcw size={12} /> Reset
              </Button>
            </div>
          </div>

          <div className="relative flex min-h-[340px] flex-1 overflow-hidden bg-[var(--background)]">
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-11 shrink-0 select-none overflow-hidden border-r border-[var(--rule)]/70 py-4 pr-3 text-right font-mono text-xs leading-6 text-[var(--quiet)]/60"
            >
              {lines.map((_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <div className="relative min-w-0 flex-1">
              <pre
                ref={highlightRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre p-4 font-mono text-[13.5px] leading-6 text-[var(--ink)]"
              >
                {highlightedOdia}
                {code.endsWith("\n") ? " " : ""}
              </pre>
              <textarea
                value={code}
                onChange={event => setCode(event.target.value)}
                onScroll={event => {
                  if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop
                  if (highlightRef.current) {
                    highlightRef.current.scrollTop = event.currentTarget.scrollTop
                    highlightRef.current.scrollLeft = event.currentTarget.scrollLeft
                  }
                }}
                onKeyDown={event => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    event.preventDefault()
                    runCode()
                    return
                  }
                  if (event.key === "Tab") {
                    event.preventDefault()
                    const el = event.currentTarget
                    const start = el.selectionStart
                    const end = el.selectionEnd
                    const next = code.slice(0, start) + "  " + code.slice(end)
                    setCode(next)
                    requestAnimationFrame(() => {
                      el.selectionStart = el.selectionEnd = start + 2
                    })
                  }
                }}
                spellCheck={false}
                wrap="off"
                aria-label="Odialang source code"
                className="relative z-10 min-h-[340px] w-full flex-1 resize-none overflow-auto bg-transparent p-4 font-mono text-[13.5px] leading-6 text-transparent caret-[var(--ink)] outline-none selection:bg-[var(--muted)]/70"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--rule)] bg-[var(--surface)]/40 px-4 py-2.5 sm:px-5">
            <span className="text-[11px] text-[var(--quiet)]">
              <kbd className="rounded bg-[var(--muted)] px-1.5 py-0.5 font-mono">Ctrl</kbd> +{" "}
              <kbd className="rounded bg-[var(--muted)] px-1.5 py-0.5 font-mono">Enter</kbd> to run ·{" "}
              <kbd className="rounded bg-[var(--muted)] px-1.5 py-0.5 font-mono">Tab</kbd> indents
            </span>
            <Button type="button" size="sm" className="h-8 rounded-lg px-3.5 text-xs" onClick={() => runCode()}>
              <Play size={12} /> Run code
            </Button>
          </div>
        </div>

        {/* Draggable middle separator / slider */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and output panes"
          aria-valuemin={28}
          aria-valuemax={72}
          aria-valuenow={Math.round(splitPercent)}
          tabIndex={0}
          onPointerDown={event => {
            event.preventDefault()
            setDragging(true)
          }}
          onDoubleClick={() => setSplitPercent(50)}
          onKeyDown={event => {
            if (event.key === "ArrowLeft") {
              event.preventDefault()
              setSplitPercent(value => Math.max(28, value - 4))
            } else if (event.key === "ArrowRight") {
              event.preventDefault()
              setSplitPercent(value => Math.min(72, value + 4))
            }
          }}
          title="Drag to resize · Double-click to reset"
          className={
            dragging
              ? "hidden w-2.5 shrink-0 cursor-col-resize items-center justify-center border-x border-[var(--border)] bg-[var(--muted)] text-[var(--ink)] lg:flex"
              : "hidden w-2.5 shrink-0 cursor-col-resize items-center justify-center border-x border-[var(--rule)] bg-[var(--surface)]/50 text-[var(--quiet)] transition-colors hover:border-[var(--border)] hover:bg-[var(--muted)] hover:text-[var(--ink)] lg:flex"
          }
        >
          <GripVertical size={13} aria-hidden="true" />
        </div>

        {/* Right: Output / JS / Tokens / AST */}
        <Tabs defaultValue="output" className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--rule)] px-4 py-2 sm:px-5">
            <TabsList>
              <TabsTrigger value="output">Output</TabsTrigger>
              <TabsTrigger value="js">Compiled JS</TabsTrigger>
              <TabsTrigger value="tokens">Tokens</TabsTrigger>
              <TabsTrigger value="ast">AST</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">
              {result.js && <CopyButton value={result.js} label="Copy JS" />}
              <span
                className={
                  result.error
                    ? "rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-medium text-red-400"
                    : "rounded-full bg-[var(--green)]/15 px-2 py-0.5 text-[11px] font-medium text-[var(--green)]"
                }
              >
                {result.error ? "Error" : `${result.output.length} ${result.output.length === 1 ? "line" : "lines"}`}
              </span>
            </div>
          </div>

          <TabsContent value="output" className="mt-0 flex-1">
            <div className="h-full min-h-[340px] max-h-[420px] overflow-auto bg-[var(--background)] p-4 font-mono text-[13.5px] leading-6">
              {result.error ? (
                <p className="text-red-400">{result.error}</p>
              ) : result.output.length ? (
                result.output.map((line, idx) => (
                  <div key={idx} className="flex gap-2.5 text-[var(--ink)]">
                    <span className="select-none text-[var(--gold)]">&gt;</span>
                    <span className="break-all">{line}</span>
                  </div>
                ))
              ) : (
                <p className="text-[var(--quiet)]">(No output — use `dekha` to print)</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="js" className="mt-0 flex-1">
            <pre className="h-full min-h-[340px] max-h-[420px] overflow-auto bg-[var(--background)] p-4 font-mono text-[13px] leading-6 text-[var(--ink)]">
              {result.error ? <span className="text-red-400">{result.error}</span> : highlightedJs}
            </pre>
          </TabsContent>

          <TabsContent value="tokens" className="mt-0 flex-1">
            <pre className="h-full min-h-[340px] max-h-[420px] overflow-auto bg-[var(--background)] p-4 font-mono text-xs leading-5 text-[var(--quiet)]">
              {result.error ? result.error : JSON.stringify(result.tokens, null, 2)}
            </pre>
          </TabsContent>

          <TabsContent value="ast" className="mt-0 flex-1">
            <pre className="h-full min-h-[340px] max-h-[420px] overflow-auto bg-[var(--background)] p-4 font-mono text-xs leading-5 text-[var(--quiet)]">
              {result.error ? result.error : JSON.stringify(result.ast, null, 2)}
            </pre>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}
