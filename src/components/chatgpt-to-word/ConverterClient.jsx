
"use client"

import {
  useDeferredValue,
  useMemo,
  useRef,
  useState,
} from "react"

import {
  AlertCircle,
  ClipboardPaste,
  Download,
  Eye,
  FileText,
  FileUp,
  Loader2,
  Settings2,
  Sparkles,
  Trash2,
} from "lucide-react"

import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"

import katex from "katex"
import "katex/dist/katex.min.css"

const MAX_LENGTH = 150000
const MAX_MATH_LENGTH = 4000

const DEFAULT_SETTINGS = {
  font: "Calibri",
  fontSize: "12",
  paper: "A4",
  margin: "1",
  lineSpacing: "1.15",
  fileName: "countflows-document",
}

const SAMPLE = String.raw`# Project Report

This is **bold text** and *italic text*.

## Mathematical example

The Pythagorean theorem is $a^2+b^2=c^2$.

$$
\frac{-b\pm\sqrt{b^2-4ac}}{2a}
$$

## Results

| Item | Status |
| --- | --- |
| Project report | Complete |
| Final review | Pending |

## Next steps

1. Review the document.
2. Check the equations.
   - Verify the symbols.
   - Check each result.

> Review formatting before submitting the document.

` + "\n```javascript\nconst total = 10 + 20;\n```"

const parser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)

function visit(node, callback) {
  callback(node)

  for (const child of node.children || []) {
    visit(child, callback)
  }
}

function normalizeMath(source) {
  const text = source.replace(/\r\n?/g, "\n")

  if (!text.includes("\\(") && !text.includes("\\[")) {
    return text
  }

  const protectedRanges = []

  visit(parser.parse(text), (node) => {
    if (
      ["code", "inlineCode", "html", "math", "inlineMath"]
        .includes(node.type)
    ) {
      const start = node.position?.start?.offset
      const end = node.position?.end?.offset

      if (
        Number.isInteger(start) &&
        Number.isInteger(end)
      ) {
        protectedRanges.push([start, end])
      }
    }
  })

  protectedRanges.sort((a, b) => a[0] - b[0])

  const normalize = (part) =>
    part
      .replace(
        /\\\[([\s\S]*?)\\\]/g,
        (_, formula) =>
          "\n\n$$\n" + formula.trim() + "\n$$\n\n"
      )
      .replace(
        /\\\(([\s\S]*?)\\\)/g,
        (_, formula) => "$" + formula + "$"
      )

  let result = ""
  let cursor = 0

  for (const [start, end] of protectedRanges) {
    if (start < cursor) continue

    result +=
      normalize(text.slice(cursor, start)) +
      text.slice(start, end)

    cursor = end
  }

  return result + normalize(text.slice(cursor))
}

function parse(source) {
  return parser.parse(normalizeMath(source))
}

function inspect(tree, input) {
  const info = {
    words: input.trim().match(/\S+/g)?.length || 0,
    headings: 0,
    tables: 0,
    equations: 0,
  }

  visit(tree, (node) => {
    if (node.type === "heading") info.headings++
    if (node.type === "table") info.tables++

    if (
      node.type === "math" ||
      node.type === "inlineMath"
    ) {
      info.equations++
    }
  })

  return info
}

function mathMarkup(
  value,
  display,
  output = "htmlAndMathml"
) {
  if (value.length > MAX_MATH_LENGTH) {
    throw new Error("Equation too long")
  }

  return katex.renderToString(value, {
    displayMode: display,
    output,
    throwOnError: true,
    trust: false,
    maxExpand: 1000,
    maxSize: 10,
  })
}

function MathPreview({ value, display = false }) {
  const html = useMemo(() => {
    try {
      return mathMarkup(value, display)
    } catch {
      return null
    }
  }, [value, display])

  if (!html) {
    return (
      <code className="break-all text-amber-700">
        {value}
      </code>
    )
  }

  if (display) {
    return (
      <div
        className="my-4 overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <span dangerouslySetInnerHTML={{ __html: html }} />
  )
}

function Preview({ node }) {
  const children = () =>
    (node.children || []).map((child, index) => (
      <Preview key={index} node={child} />
    ))

  switch (node.type) {
    case "root":
      return <>{children()}</>

    case "heading":
      return (
        <div
          role="heading"
          aria-level={node.depth}
          style={{
            fontSize:
              [1.65, 1.4, 1.2, 1.1, 1, 1][
                node.depth - 1
              ] + "em",
          }}
          className="mb-3 mt-5 break-words font-bold"
        >
          {children()}
        </div>
      )

    case "paragraph":
      return (
        <p className="mb-3 whitespace-pre-wrap break-words">
          {children()}
        </p>
      )

    case "text":
      return node.value

    case "strong":
      return <strong>{children()}</strong>

    case "emphasis":
      return <em>{children()}</em>

    case "delete":
      return <del>{children()}</del>

    case "break":
      return <br />

    case "inlineCode":
      return (
        <code className="rounded bg-slate-100 px-1 font-mono text-teal-800">
          {node.value}
        </code>
      )

    case "code":
      return (
        <pre className="my-4 overflow-x-auto rounded bg-slate-100 p-3 font-mono text-xs">
          <code>{node.value}</code>
        </pre>
      )

    case "inlineMath":
      return <MathPreview value={node.value} />

    case "math":
      return <MathPreview value={node.value} display />

    case "list": {
      const Tag = node.ordered ? "ol" : "ul"

      return (
        <Tag
          start={
            node.ordered
              ? node.start ?? 1
              : undefined
          }
          className={
            "my-3 space-y-1 pl-6 " +
            (node.ordered
              ? "list-decimal"
              : "list-disc")
          }
        >
          {children()}
        </Tag>
      )
    }

    case "listItem":
      return (
        <li>
          {typeof node.checked === "boolean" &&
            (node.checked ? "☑ " : "☐ ")}
          {children()}
        </li>
      )

    case "blockquote":
      return (
        <blockquote className="my-4 border-l-4 border-slate-300 pl-4 italic text-slate-600">
          {children()}
        </blockquote>
      )

    case "thematicBreak":
      return <hr className="my-5 border-slate-200" />

    case "table":
      return (
        <div className="my-4 overflow-x-auto">
          <table className="w-full border-collapse border border-slate-300 text-sm">

            <thead className="bg-sky-50">
              <tr>
                {node.children[0]?.children.map(
                  (cell, index) => (
                    <th
                      key={index}
                      style={{
                        textAlign:
                          node.align?.[index] || "left",
                      }}
                      className="border border-slate-300 p-2"
                    >
                      <Preview node={cell} />
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {node.children.slice(1).map(
                (row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.children.map(
                      (cell, index) => (
                        <td
                          key={index}
                          style={{
                            textAlign:
                              node.align?.[index] ||
                              "left",
                          }}
                          className="border border-slate-300 p-2"
                        >
                          <Preview node={cell} />
                        </td>
                      )
                    )}
                  </tr>
                )
              )}
            </tbody>

          </table>
        </div>
      )

    case "tableCell":
      return <>{children()}</>

    case "link":
    case "linkReference":
      return (
        <span className="text-blue-700 underline">
          {children()}
        </span>
      )

    case "image":
    case "imageReference":
      return (
        <em className="text-slate-500">
          [Image: {node.alt || "Image"}]
        </em>
      )

    case "footnoteReference":
      return (
        <span>
          [^{node.label || node.identifier}]
        </span>
      )

    case "footnoteDefinition":
      return (
        <div className="my-2">
          [^{node.label || node.identifier}]
          {children()}
        </div>
      )

    case "definition":
      return null

    case "html":
      return (
        <code className="break-all">
          {node.value}
        </code>
      )

    default:
      return node.children
        ? children()
        : node.value || null
  }
}

const buttonClass = `
  inline-flex min-h-10 items-center justify-center
  gap-1.5 rounded-lg border border-gray-200
  bg-white px-3 py-2 text-xs font-semibold
  text-gray-700 transition
  hover:border-cyan-300 hover:bg-cyan-50
  focus-visible:outline focus-visible:outline-2
  focus-visible:outline-cyan-600
  disabled:cursor-not-allowed disabled:opacity-40
  dark:border-slate-700 dark:bg-slate-900
  dark:text-slate-200 dark:hover:bg-slate-800
`

const fieldClass = `
  mt-1.5 min-h-11 w-full rounded-lg
  border border-gray-200 bg-white px-3 py-2
  text-sm text-gray-800 outline-none
  focus:border-cyan-500
  focus:ring-2 focus:ring-cyan-500/20
  dark:border-slate-700 dark:bg-slate-900
  dark:text-slate-100
`

const labelClass =
  "block text-xs font-semibold text-gray-700 dark:text-slate-300"

function Setting({
  label,
  value,
  onChange,
  options,
}) {
  return (
    <label className={labelClass}>
      {label}

      <select
        className={fieldClass}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

const options = (items) =>
  items.map((value) => ({
    value: String(value),
    label: String(value),
  }))

export default function ConverterClient() {
  const [input, setInput] = useState("")
  const [settings, setSettings] = useState(
    DEFAULT_SETTINGS
  )

  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [notes, setNotes] = useState([])

  const fileRef = useRef(null)
  const pending = useRef(false)

  const deferred = useDeferredValue(input)

  const parsed = useMemo(() => {
    try {
      return {
        tree: parse(deferred),
        error: "",
      }
    } catch {
      return {
        tree: null,
        error:
          "The preview could not parse this document. Try shorter content.",
      }
    }
  }, [deferred])

  const stats = useMemo(
    () =>
      parsed.tree
        ? inspect(parsed.tree, deferred)
        : null,
    [parsed, deferred]
  )

  function change(value) {
    if (pending.current) return

    if (value.length > MAX_LENGTH) {
      setError(
        "A document can contain up to " +
          MAX_LENGTH.toLocaleString() +
          " source characters."
      )

      return
    }

    setInput(value)
    setStatus("")
    setError("")
    setNotes([])
  }

  function setting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }))

    setStatus("")
    setError("")
    setNotes([])
  }

  async function paste() {
    try {
      change(
        await navigator.clipboard.readText()
      )
    } catch {
      setError(
        "Clipboard access is unavailable. Paste directly into the text box instead."
      )
    }
  }

  async function openFile(event) {
    const file = event.target.files?.[0]

    event.target.value = ""

    if (!file) return

    if (
      !/\.(md|markdown|txt)$/i.test(file.name) ||
      file.size > MAX_LENGTH * 4
    ) {
      setError(
        "Select a supported Markdown or plain text file within the character limit."
      )

      return
    }

    try {
      change(await file.text())
    } catch {
      setError(
        "The selected file could not be read."
      )
    }
  }

  async function download() {
    if (!input.trim() || pending.current) return

    pending.current = true

    setBusy(true)
    setError("")
    setStatus("")
    setNotes([])

    try {
      // Lazy-load the export engine only when needed.
      const { buildWord } = await import(
        "./wordExport"
      )

      const result = await buildWord(
        parse(input),
        settings
      )

      const url = URL.createObjectURL(
        result.blob
      )

      const link = document.createElement("a")

      link.href = url
      link.download = result.fileName

      document.body.appendChild(link)

      link.click()
      link.remove()

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        10000
      )

      setNotes(result.notes)

      setStatus(
        "Word document generated. Check your browser downloads."
      )
    } catch {
      setError(
        "Word export failed. Check the source formatting or try a shorter document."
      )
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <div className="grid min-w-0 md:grid-cols-2">

        {/* Input workspace */}

        <section className="min-w-0 border-b border-gray-100 md:border-b-0 md:border-r dark:border-slate-800">

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 dark:border-slate-800">

            <label
              htmlFor="chatgpt-word-source"
              className="text-sm font-bold"
            >
              Paste AI response
            </label>

            <div className="flex flex-wrap gap-2">

              <button
                type="button"
                className={buttonClass}
                onClick={paste}
                disabled={busy}
              >
                <ClipboardPaste size={14} />
                Paste
              </button>

              <button
                type="button"
                className={buttonClass}
                onClick={() => change(SAMPLE)}
                disabled={busy}
              >
                <Sparkles size={14} />
                Sample
              </button>

              <button
                type="button"
                className={buttonClass}
                onClick={() => change("")}
                disabled={busy || !input}
              >
                <Trash2 size={14} />
                Clear
              </button>

            </div>

          </div>

          <textarea
            id="chatgpt-word-source"
            value={input}
            onChange={(event) =>
              change(event.target.value)
            }
            disabled={busy}
            spellCheck={false}
            placeholder="Paste copied Markdown or plain text here. Keep the original table and equation syntax."
            className="block min-h-[360px] w-full resize-y bg-transparent p-4 font-mono text-sm leading-7 outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-500/20 dark:text-slate-100 md:min-h-[460px]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 dark:border-slate-800">

            <input
              type="file"
              accept=".md,.markdown,.txt"
              className="hidden"
              ref={fileRef}
              onChange={openFile}
              disabled={busy}
            />

            <button
              type="button"
              className={buttonClass}
              onClick={() =>
                fileRef.current?.click()
              }
              disabled={busy}
            >
              <FileUp size={14} />
              Open .md or .txt
            </button>

            <span className="text-xs text-gray-500">
              {input.length.toLocaleString()} /{" "}
              {MAX_LENGTH.toLocaleString()}
            </span>

          </div>

        </section>

        {/* Live preview */}

        <section className="min-w-0">

          <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-4 dark:border-slate-800">

            <Eye
              size={16}
              className="text-cyan-600"
              aria-hidden="true"
            />

            <p className="text-sm font-bold">
              Document preview
            </p>

            {deferred !== input && (
              <span className="text-xs text-gray-500">
                Updating…
              </span>
            )}

          </div>

          <div className="bg-slate-100 p-3 sm:p-5 dark:bg-slate-900">

            <div
              style={{
                fontFamily: settings.font,
                fontSize: settings.fontSize + "pt",
                lineHeight: settings.lineSpacing,
              }}
              className="mx-auto min-h-[360px] max-h-[560px] overflow-auto border border-slate-200 bg-white p-5 text-slate-800 shadow-sm md:min-h-[420px]"
            >

              {parsed.error ? (
                <p className="text-sm text-rose-700">
                  {parsed.error}
                </p>
              ) : deferred.trim() && parsed.tree ? (
                <Preview node={parsed.tree} />
              ) : (
                <div className="flex min-h-[290px] flex-col items-center justify-center text-center">

                  <FileText
                    size={40}
                    className="mb-3 text-slate-300"
                    aria-hidden="true"
                  />

                  <p className="text-sm font-semibold text-slate-500">
                    Your formatted document appears here.
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Paste a response or load the sample.
                  </p>

                </div>
              )}

            </div>

          </div>

          <p className="px-4 py-3 text-xs leading-5 text-gray-500 dark:text-slate-400">
            Structural preview only. Page size,
            margins, Word heading styles and pagination
            apply to the exported file. Rendered math
            may still need a source-text fallback.
          </p>

        </section>

      </div>

      {/* Document statistics */}

      <div className="grid grid-cols-2 gap-3 border-t border-gray-100 px-4 py-4 sm:grid-cols-4 sm:px-6 dark:border-slate-800">

        {[
          ["Source words", stats?.words],
          ["Headings", stats?.headings],
          ["Tables", stats?.tables],
          ["Math expressions", stats?.equations],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-gray-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {label}
            </p>

            <strong className="text-lg font-extrabold">
              {value?.toLocaleString() ?? "Unavailable"}
            </strong>
          </div>
        ))}

      </div>

      {/* Document settings */}

      <section className="border-t border-gray-100 px-4 py-5 sm:px-6 dark:border-slate-800">

        <div className="mb-4 flex items-center gap-2">

          <Settings2
            size={18}
            className="text-cyan-600"
            aria-hidden="true"
          />

          <p className="text-sm font-bold">
            Document settings
          </p>

        </div>

        <fieldset
          disabled={busy}
          className="grid grid-cols-2 gap-4 md:grid-cols-3"
        >

          <Setting
            label="Body font"
            value={settings.font}
            onChange={(value) =>
              setting("font", value)
            }
            options={options([
              "Calibri",
              "Arial",
              "Times New Roman",
              "Cambria",
              "Verdana",
              "Georgia",
            ])}
          />

          <Setting
            label="Body font size (pt)"
            value={settings.fontSize}
            onChange={(value) =>
              setting("fontSize", value)
            }
            options={options([
              10, 11, 12, 13, 14, 16, 18,
            ])}
          />

          <Setting
            label="Paper size"
            value={settings.paper}
            onChange={(value) =>
              setting("paper", value)
            }
            options={[
              { value: "A4", label: "A4" },
              {
                value: "Letter",
                label: "US Letter",
              },
            ]}
          />

          <Setting
            label="Line spacing"
            value={settings.lineSpacing}
            onChange={(value) =>
              setting("lineSpacing", value)
            }
            options={[
              { value: "1", label: "Single" },
              { value: "1.15", label: "1.15" },
              { value: "1.5", label: "1.5" },
              { value: "2", label: "Double" },
            ]}
          />

          <Setting
            label="Page margins"
            value={settings.margin}
            onChange={(value) =>
              setting("margin", value)
            }
            options={[
              {
                value: "0.5",
                label: "Narrow (0.5 in)",
              },
              {
                value: "1",
                label: "Normal (1 in)",
              },
              {
                value: "1.5",
                label: "Wide (1.5 in)",
              },
            ]}
          />

          <label className={labelClass}>
            File name

            <input
              className={fieldClass}
              value={settings.fileName}
              maxLength={100}
              onChange={(event) =>
                setting(
                  "fileName",
                  event.target.value
                )
              }
            />
          </label>

        </fieldset>

        {/* Download action */}

        <button
          type="button"
          onClick={download}
          disabled={busy || !input.trim()}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 disabled:cursor-not-allowed disabled:opacity-40"
        >

          {busy ? (
            <>
              <Loader2
                size={20}
                className="animate-spin"
              />
              Generating Word document...
            </>
          ) : (
            <>
              <Download size={20} />
              Download Word (.docx)
            </>
          )}

        </button>

        <div aria-live="polite">

          {status && (
            <p
              role="status"
              className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
            >
              {status}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
            >
              <AlertCircle
                size={16}
                className="mt-0.5 shrink-0"
              />

              {error}
            </p>
          )}

          {notes.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">

              <strong>Conversion notes</strong>

              <ul className="mt-2 list-disc space-y-1 pl-5">
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>

            </div>
          )}

        </div>

      </section>

    </>
  )
}
