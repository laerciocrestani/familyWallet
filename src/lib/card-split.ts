export type SharedSplitItem = {
  card?: string
  description?: string
  amount: number
}

export type CardSplitView = {
  total: number
  own: number
  sharedTotal: number
  sharedHalf: number
  motherHelp: number
  sisterName: string
  sisterShare: number
  laercioTotal: number
  sharedItems: SharedSplitItem[]
}

type SplitSource = {
  statement_total?: unknown
  split?: unknown
}

function money(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

export function sisterShortName(name: string) {
  return /^daiane$/i.test(name) ? "Dai" : name
}

export function isMotherElectricityItem(description?: string) {
  return typeof description === "string" && /luz da m[aã]e/i.test(description)
}

export function readCardSplit(card: SplitSource): CardSplitView | null {
  if (!card.split || typeof card.split !== "object") return null
  const split = card.split as Record<string, unknown>
  const total = money(split.total_statement) ?? money(card.statement_total)
  const own = money(split.laercio_own)
  const sharedTotal = money(split.shared_total)
  const sharedHalf = money(split.shared_half)
  const sisterShare = money(split.sister_share)
  const laercioTotal = money(split.laercio_total)
  if (
    total == null ||
    own == null ||
    sharedTotal == null ||
    sharedHalf == null ||
    sisterShare == null ||
    laercioTotal == null
  ) {
    return null
  }

  const sharedItems = Array.isArray(split.shared_items)
    ? split.shared_items.flatMap((item) => {
        if (!item || typeof item !== "object") return []
        const row = item as Record<string, unknown>
        const amount = money(row.amount)
        if (amount == null) return []
        return [
          {
            card: text(row.card),
            description: text(row.description),
            amount,
          },
        ]
      })
    : []

  return {
    total,
    own,
    sharedTotal,
    sharedHalf,
    motherHelp: money(split.mother_electricity_help) ?? 0,
    sisterName: text(split.sister_name) ?? "Daiane",
    sisterShare,
    laercioTotal,
    sharedItems,
  }
}
