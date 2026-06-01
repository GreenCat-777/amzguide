"use client"

import { useState, useEffect } from "react"

export default function AmzGuide() {
  const [password, setPassword] = useState("")
  const [authed, setAuthed] = useState(false)
  const [content, setContent] = useState("")
  const [error, setError] = useState("")
  const [checking, setChecking] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setChecking(true)
    setError("")
    try {
      const res = await fetch("/api/amz-guide/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (data.ok) {
        setContent(data.content)
        setAuthed(true)
      } else {
        setError(data.error || "Wrong password.")
      }
    } catch {
      setError("Network error.")
    } finally {
      setChecking(false)
    }
  }

  if (!authed) {
    return (
      <div className={`w-full max-w-md mx-auto transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}>
        <div className="border-2 border-[#0ed145] rounded-lg bg-black/50 shadow-[0_0_20px_rgba(14,209,69,0.3)] p-8">
          <div className="mb-6 text-sm opacity-70 font-mono">greencat777@amz:~$ cat guide.txt</div>
          <p className="text-[#0ed145] font-mono mb-6 opacity-80">
            This page is password protected. Enter the password you were given.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
              className="bg-transparent border border-[#0ed145]/40 rounded-md px-4 py-2 text-[#0ed145] font-mono placeholder:text-[#0ed145]/30 focus:outline-none focus:border-[#0ed145] focus:shadow-[0_0_8px_rgba(14,209,69,0.3)] transition-all"
              autoFocus
            />
            {error && <p className="text-red-400 font-mono text-sm">{error}</p>}
            <button
              type="submit"
              disabled={checking || !password}
              className="border-2 border-[#0ed145] rounded-lg px-6 py-2 text-[#0ed145] font-mono hover:bg-[#0ed145] hover:text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed button-glow"
            >
              {checking ? "checking..." : "unlock"}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className={`w-full max-w-3xl mx-auto transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}>
      <div className="border-2 border-[#0ed145] rounded-lg bg-black/50 shadow-[0_0_20px_rgba(14,209,69,0.3)] p-6 md:p-8 font-mono">
        <div className="mb-6 text-sm opacity-70">greencat777@amz:~$ cat guide.txt</div>
        <MarkdownRenderer content={content} />
      </div>
    </div>
  )
}

type ListItem = { main: string; note?: string }

function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split("\n")
  const nodes: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // H1
    if (line.startsWith("# ")) {
      nodes.push(
        <h1 key={i} className="text-red-400 text-xl font-bold mt-4 mb-2">
          ⚠ {inlineMarkdown(line.slice(2))}
        </h1>
      )
    }
    // H2
    else if (line.startsWith("## ")) {
      nodes.push(
        <h2 key={i} className="text-[#0ed145] text-lg font-bold mt-5 mb-2">
          {inlineMarkdown(line.slice(3))}
        </h2>
      )
    }
    // H3
    else if (line.startsWith("### ")) {
      nodes.push(
        <h3 key={i} className="text-[#0ed145] font-bold mt-4 mb-2 opacity-90">
          {inlineMarkdown(line.slice(4))}
        </h3>
      )
    }
    // Blockquote / tip — collect multi-line blockquotes
    else if (line.startsWith("> ")) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2))
        i++
      }
      const firstLine = quoteLines[0] ?? ""
      const isTip = firstLine.startsWith("[TIP]")
      const rest = isTip
        ? [firstLine.slice(5).trim(), ...quoteLines.slice(1)].filter(Boolean)
        : quoteLines
      nodes.push(
        <div key={`bq-${i}`} className="border border-[#0ed145]/40 rounded-md p-4 bg-[#0ed145]/5 my-4">
          {isTip && <span className="text-[#0ed145] font-bold block mb-1">💡 TIP</span>}
          {rest.map((ql, qi) => (
            <p key={qi} className="text-sm leading-relaxed">{inlineMarkdown(ql)}</p>
          ))}
        </div>
      )
      continue
    }
    // Ordered list — collect items + indented continuation notes
    else if (/^\d+\.\s/.test(line)) {
      const items: ListItem[] = []
      while (i < lines.length) {
        const l = lines[i]
        if (/^\d+\.\s/.test(l)) {
          items.push({ main: l.replace(/^\d+\.\s/, "") })
          i++
          // collect indented continuation line(s) as a note on the last item
          while (i < lines.length && /^[ \t]+\S/.test(lines[i])) {
            const last = items[items.length - 1]
            last.note = (last.note ? last.note + " " : "") + lines[i].trim()
            i++
          }
        } else {
          break
        }
      }
      nodes.push(
        <ol key={`ol-${i}`} className="space-y-3 my-4">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-4">
              <span className="opacity-50 select-none w-6 shrink-0 text-right">{idx + 1}.</span>
              <span className="leading-relaxed">
                {inlineMarkdown(item.main)}
                {item.note && (
                  <span className="block mt-1 text-sm opacity-70">{inlineMarkdown(item.note)}</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      )
      continue
    }
    // Bare image URL
    else if (/^https?:\/\/\S+\.(png|jpg|jpeg|gif|webp)/i.test(line.trim())) {
      nodes.push(
        // eslint-disable-next-line @next/next/no-img-element
        <div key={i} className="flex justify-center py-4">
          <img
            src={line.trim()}
            alt=""
            className="rounded-lg border border-[#0ed145]/30 max-w-full"
            style={{ maxHeight: 280 }}
          />
        </div>
      )
    }
    // Empty line — small gap
    else if (line.trim() === "") {
      nodes.push(<div key={i} className="h-1" />)
    }
    // Normal paragraph
    else {
      nodes.push(
        <p key={i} className="leading-relaxed my-1">
          {inlineMarkdown(line)}
        </p>
      )
    }

    i++
  }

  return <div className="text-[#0ed145] space-y-1">{nodes}</div>
}

// Handles **bold**, `code`, [text](url), ~~strike~~
function inlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  const re = /(\*\*(.+?)\*\*|`(.+?)`|\[(.+?)\]\((.+?)\)|~~(.+?)~~)/g
  let last = 0
  let match

  while ((match = re.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index))

    if (match[2] !== undefined) {
      parts.push(<strong key={match.index}>{match[2]}</strong>)
    } else if (match[3] !== undefined) {
      parts.push(
        <code key={match.index} className="bg-[#0ed145]/10 border border-[#0ed145]/30 rounded px-1.5 py-0.5 text-sm">
          {match[3]}
        </code>
      )
    } else if (match[4] !== undefined) {
      parts.push(
        <a key={match.index} href={match[5]} target="_blank" rel="noopener noreferrer"
          className="underline hover:text-white transition-colors">
          {match[4]}
        </a>
      )
    } else if (match[6] !== undefined) {
      parts.push(<del key={match.index} className="opacity-50">{match[6]}</del>)
    }

    last = match.index + match[0].length
  }

  if (last < text.length) parts.push(text.slice(last))
  return parts.length === 1 ? parts[0] : <>{parts}</>
}
