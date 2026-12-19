
import katex from "katex"

const MAX_MATH_LENGTH = 4000

function visit(node, callback) {
  callback(node)

  for (const child of node.children || []) {
    visit(child, callback)
  }
}

function safeUrl(value) {
  try {
    const url = new URL(value)

    return ["https:", "http:", "mailto:"].includes(
      url.protocol
    )
      ? url.href
      : null
  } catch {
    return null
  }
}

function filename(value) {
  const name = value
    .replace(/\.docx$/i, "")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/[. ]+$/g, "")
    .trim()
    .slice(0, 100)

  const reserved =
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(
      name
    )

  return (
    (name && !reserved
      ? name
      : "countflows-document") + ".docx"
  )
}

function plain(node) {
  if (typeof node?.value === "string") {
    return node.value
  }

  return (
    node?.alt ||
    (node?.children || []).map(plain).join("")
  )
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

/* Native Word mathematical components */

function mathComponents(node, D) {
  const children = Array.from(node.children)

  const read = (child) =>
    mathComponents(child, D)

  const all = () => children.flatMap(read)

  switch (node.localName) {
    case "math":
    case "mrow":
      return all()

    case "semantics":
      return children.length
        ? read(children[0])
        : []

    case "annotation":
    case "annotation-xml":
      return []

    case "mi":
    case "mn":
    case "mo":
    case "mtext":
    case "ms":
      return [
        new D.MathRun(node.textContent || ""),
      ]

    case "mspace":
      return [new D.MathRun(" ")]

    case "mfrac":
      if (
        children.length !== 2 ||
        node.getAttribute("linethickness")
      ) {
        throw new Error("Fraction style")
      }

      return [
        new D.MathFraction({
          numerator: read(children[0]),
          denominator: read(children[1]),
        }),
      ]

    case "msqrt":
      return [
        new D.MathRadical({
          children: all(),
        }),
      ]

    case "mroot":
      if (children.length !== 2) {
        throw new Error("Root")
      }

      return [
        new D.MathRadical({
          children: read(children[0]),
          degree: read(children[1]),
        }),
      ]

    case "msup":
      if (children.length !== 2) {
        throw new Error("Superscript")
      }

      return [
        new D.MathSuperScript({
          children: read(children[0]),
          superScript: read(children[1]),
        }),
      ]

    case "msub":
      if (children.length !== 2) {
        throw new Error("Subscript")
      }

      return [
        new D.MathSubScript({
          children: read(children[0]),
          subScript: read(children[1]),
        }),
      ]

    case "msubsup":
      if (children.length !== 3) {
        throw new Error("Scripts")
      }

      return [
        new D.MathSubSuperScript({
          children: read(children[0]),
          subScript: read(children[1]),
          superScript: read(children[2]),
        }),
      ]

    default:
      throw new Error(
        "Unsupported math structure"
      )
  }
}

function wordMath(
  value,
  display,
  D,
  notes
) {
  try {
    const markup = mathMarkup(
      value,
      display,
      "mathml"
    )

    const math = new DOMParser()
      .parseFromString(markup, "text/html")
      .querySelector("math")

    if (!math) {
      throw new Error("Invalid equation")
    }

    const children = mathComponents(math, D)

    if (!children.length) {
      throw new Error("Empty equation")
    }

    return new D.Math({ children })
  } catch {
    notes.add(
      "One or more equations could not become native Word math. Their original LaTeX remains in the document."
    )

    return new D.TextRun({
      text: display
        ? "$$" + value + "$$"
        : "$" + value + "$",
      font: "Courier New",
      color: "92400E",
    })
  }
}

/* Main Word export engine */

export async function buildWord(tree, settings) {
  // Load the DOCX library only on demand.
  const D = await import("docx")

  const definitions = new Map()

  visit(tree, (node) => {
    if (node.type === "definition") {
      definitions.set(
        node.identifier.toLowerCase(),
        node
      )
    }
  })

  const notes = new Set()
  const numbering = []

  let listId = 0

  const line = Math.round(
    Number(settings.lineSpacing) * 240
  )

  function runs(text, style = {}) {
    return String(text)
      .split("\n")
      .flatMap((part, index) => [
        ...(index
          ? [new D.TextRun({ break: 1 })]
          : []),

        ...(part
          ? [
              new D.TextRun({
                ...style,
                text: part,
              }),
            ]
          : []),
      ])
  }

  function inline(nodes = [], style = {}) {
    return nodes.flatMap((node) => {
      switch (node.type) {
        case "text":
          return runs(node.value, style)

        case "strong":
          return inline(node.children, {
            ...style,
            bold: true,
          })

        case "emphasis":
          return inline(node.children, {
            ...style,
            italics: true,
          })

        case "delete":
          return inline(node.children, {
            ...style,
            strike: true,
          })

        case "inlineCode":
          return runs(node.value, {
            ...style,
            font: "Courier New",
            color: "0F766E",
          })

        case "inlineMath":
          return [
            wordMath(
              node.value,
              false,
              D,
              notes
            ),
          ]

        case "break":
          return [
            new D.TextRun({ break: 1 }),
          ]

        case "link":
        case "linkReference": {
          const target =
            node.url ||
            definitions.get(
              node.identifier?.toLowerCase()
            )?.url

          const url = safeUrl(target)

          const label =
            plain(node) ||
            target ||
            "Link"

          if (!url) {
            return runs(
              label +
                (target
                  ? " (" + target + ")"
                  : ""),
              style
            )
          }

          return [
            new D.ExternalHyperlink({
              link: url,

              children: [
                new D.TextRun({
                  ...style,
                  text: label,
                  style: "Hyperlink",
                }),
              ],
            }),
          ]
        }

        case "image":
        case "imageReference":
          notes.add(
            "Images appear as text placeholders. Insert original images in Word if needed."
          )

          return runs(
            "[Image: " +
              (node.alt || "Image") +
              "]",
            {
              ...style,
              italics: true,
            }
          )

        case "footnoteReference":
          notes.add(
            "Footnote references and definitions are retained as text, not linked Word footnotes."
          )

          return runs(
            "[^" +
              (node.label || node.identifier) +
              "]",
            style
          )

        case "html":
          notes.add(
            "Raw HTML remains readable source text. No HTML is executed."
          )

          return runs(node.value, style)

        default:
          return node.children
            ? inline(node.children, style)
            : runs(node.value || "", style)
      }
    })
  }

  function paragraph(children, options = {}) {
    return new D.Paragraph({
      spacing: {
        line,
        after: 140,
      },

      ...options,
      children,
    })
  }

  /* Native Word lists */

  function list(node, depth, style) {
    const reference =
      "countflows-list-" + ++listId

    const indent = 720 + depth * 360

    numbering.push({
      reference,

      levels: [
        {
          level: 0,

          start: node.ordered
            ? node.start ?? 1
            : 1,

          format: node.ordered
            ? D.LevelFormat.DECIMAL
            : D.LevelFormat.BULLET,

          text: node.ordered
            ? "%1."
            : "•",

          alignment: D.AlignmentType.LEFT,

          style: {
            paragraph: {
              indent: {
                left: indent,
                hanging: 360,
              },
            },
          },
        },
      ],
    })

    return node.children.flatMap((item) => {
      const result = []

      let marked = false

      for (const child of item.children || []) {
        if (
          child.type === "paragraph" &&
          !marked
        ) {
          const task =
            typeof item.checked === "boolean"
              ? [
                  new D.TextRun(
                    item.checked ? "☑ " : "☐ "
                  ),
                ]
              : []

          result.push(
            paragraph(
              [
                ...task,
                ...inline(
                  child.children,
                  style
                ),
              ],
              {
                numbering: {
                  reference,
                  level: 0,
                },
              }
            )
          )

          marked = true
        } else {
          if (!marked) {
            result.push(
              paragraph([], {
                numbering: {
                  reference,
                  level: 0,
                },
              })
            )

            marked = true
          }

          result.push(
            ...block(
              child,
              depth + 1,
              style
            )
          )
        }
      }

      if (!marked) {
        result.push(
          paragraph([], {
            numbering: {
              reference,
              level: 0,
            },
          })
        )
      }

      return result
    })
  }

  /* Native Word tables */

  function table(node) {
    const count = node.children.reduce(
      (max, row) =>
        Math.max(max, row.children.length),
      1
    )

    return new D.Table({
      width: {
        size: 100,
        type: D.WidthType.PERCENTAGE,
      },

      rows: node.children.map(
        (row, rowIndex) =>
          new D.TableRow({
            tableHeader: rowIndex === 0,

            children: Array.from(
              { length: count },
              (_, columnIndex) => {
                const align =
                  node.align?.[columnIndex]

                return new D.TableCell({
                  width: {
                    size: 100 / count,
                    type: D.WidthType.PERCENTAGE,
                  },

                  margins: {
                    top: 100,
                    bottom: 100,
                    left: 120,
                    right: 120,
                  },

                  ...(rowIndex === 0
                    ? {
                        shading: {
                          fill: "E0F2FE",
                        },
                      }
                    : {}),

                  children: [
                    paragraph(
                      inline(
                        row.children[columnIndex]
                          ?.children,
                        {
                          bold: rowIndex === 0,
                        }
                      ),
                      {
                        alignment:
                          align === "right"
                            ? D.AlignmentType.RIGHT
                            : align === "center"
                              ? D.AlignmentType.CENTER
                              : D.AlignmentType.LEFT,
                      }
                    ),
                  ],
                })
              }
            ),
          })
      ),
    })
  }

  /* Convert Markdown blocks */

  function block(node, depth = 0, style = {}) {
    switch (node.type) {
      case "heading":
        return [
          paragraph(
            inline(node.children, style),
            {
              heading:
                D.HeadingLevel[
                  "HEADING_" +
                    Math.min(
                      6,
                      Math.max(1, node.depth)
                    )
                ],

              keepNext: true,
              keepLines: true,
            }
          ),
        ]

      case "paragraph":
        return [
          paragraph(
            inline(node.children, style),
            depth
              ? {
                  indent: {
                    left: depth * 360,
                  },
                }
              : {}
          ),
        ]

      case "math":
        return [
          paragraph(
            [
              wordMath(
                node.value,
                true,
                D,
                notes
              ),
            ],
            {
              alignment:
                D.AlignmentType.CENTER,
            }
          ),
        ]

      case "list":
        return list(node, depth, style)

      case "table":
        return [
          table(node),
          paragraph([]),
        ]

      case "blockquote":
        return (node.children || []).flatMap(
          (child) =>
            block(child, depth + 1, {
              ...style,
              italics: true,
              color: "475569",
            })
        )

      case "code":
        return [
          paragraph(
            runs(node.value, {
              font: "Courier New",
              size: 20,
            }),
            {
              shading: {
                fill: "F1F5F9",
              },

              indent: {
                left: 180,
                right: 180,
              },
            }
          ),
        ]

      case "thematicBreak":
        return [
          paragraph([], {
            border: {
              bottom: {
                color: "CBD5E1",
                size: 6,
                style: D.BorderStyle.SINGLE,
              },
            },
          }),
        ]

      case "definition":
        return []

      case "footnoteDefinition":
        notes.add(
          "Footnote references and definitions are retained as text, not linked Word footnotes."
        )

        return [
          paragraph(
            runs(
              "[^" +
                (node.label || node.identifier) +
                "]"
            )
          ),

          ...(node.children || []).flatMap(
            (child) =>
              block(child, depth, style)
          ),
        ]

      case "html":
        notes.add(
          "Raw HTML remains readable source text. No HTML is executed."
        )

        return [
          paragraph(runs(node.value)),
        ]

      default:
        return node.children
          ? node.children.flatMap(
              (child) =>
                block(child, depth, style)
            )
          : [
              paragraph(
                runs(node.value || "", style)
              ),
            ]
    }
  }

  /* Final document generation */

  const children = tree.children.flatMap(
    (node) => block(node)
  )

  const margin = Math.round(
    Number(settings.margin) * 1440
  )

  const size =
    settings.paper === "Letter"
      ? {
          width: 12240,
          height: 15840,
        }
      : {
          width: 11906,
          height: 16838,
        }

  const document = new D.Document({
    creator: "CountFlows",

    title: filename(
      settings.fileName
    ).replace(/\.docx$/i, ""),

    styles: {
      default: {
        document: {
          run: {
            font: settings.font,
            size:
              Number(settings.fontSize) * 2,
            color: "1E293B",
          },

          paragraph: {
            spacing: {
              line,
              after: 140,
            },
          },
        },
      },
    },

    numbering: {
      config: numbering,
    },

    sections: [
      {
        properties: {
          page: {
            size,

            margin: {
              top: margin,
              right: margin,
              bottom: margin,
              left: margin,
            },
          },
        },

        children: children.length
          ? children
          : [paragraph([])],
      },
    ],
  })

  return {
    blob: await D.Packer.toBlob(document),

    notes: [...notes],

    fileName: filename(settings.fileName),
  }
}
