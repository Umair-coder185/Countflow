
import { FileText, ShieldCheck } from "lucide-react"
import ConverterClient from "./ConverterClient"

export default function ConverterTool() {
  return (
    <div className="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-xl shadow-cyan-950/5 sm:rounded-3xl dark:border-cyan-900/50 dark:bg-slate-950">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 dark:border-slate-800">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white">
            <FileText size={20} aria-hidden="true" />
          </div>

          <div>
            <p className="font-extrabold text-gray-900 dark:text-white">
              ChatGPT to Word Converter
            </p>

            <p className="text-xs text-gray-500 dark:text-slate-400">
              Create an editable DOCX document.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">

          <ShieldCheck size={14} aria-hidden="true" />

          Local conversion
        </span>

      </div>

      <ConverterClient />

      <div className="px-4 pb-5 sm:px-6">
        <p className="mt-4 text-center text-xs leading-6 text-gray-500 dark:text-slate-400">
          No account, watermark or paid conversion API.
          Preserve the original Markdown for structured output.
          Images are not embedded. Use a backslash before a
          literal dollar sign if it is mistaken for math.
        </p>
      </div>

    </div>
  )
}
