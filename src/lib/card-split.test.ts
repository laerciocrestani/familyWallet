import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  isMotherElectricityItem,
  readCardSplit,
  sisterShortName,
} from "./card-split.ts"

const decemberSplit = {
  statement_total: 4445.58,
  split: {
    total_statement: 4445.58,
    laercio_own: 2458.64,
    shared_total: 1986.94,
    shared_half: 993.47,
    mother_electricity_help: 100,
    sister_name: "Daiane",
    sister_share: 893.47,
    laercio_total: 3552.11,
    shared_items: [
      { card: "7014", description: "Cartão Daiane (7014)", amount: 1902.64 },
      { card: "7911", description: "Super Apolo (alimento)", amount: 43.4 },
      { card: "3449", description: "Spotify", amount: 40.9 },
    ],
  },
}

describe("split do C6", () => {
  it("lê o fechamento enviado pelo Aurum sem recalcular", () => {
    const split = readCardSplit(decemberSplit)
    assert.ok(split)
    assert.equal(split.total, 4445.58)
    assert.equal(split.own, 2458.64)
    assert.equal(split.sharedTotal, 1986.94)
    assert.equal(split.sharedHalf, 993.47)
    assert.equal(split.motherHelp, 100)
    assert.equal(split.sisterShare, 893.47)
    assert.equal(split.laercioTotal, 3552.11)
    assert.equal(split.sharedItems.length, 3)
    assert.equal(
      Math.round((split.laercioTotal + split.sisterShare) * 100),
      444558,
    )
  })

  it("cai no comportamento antigo quando o split não veio", () => {
    assert.equal(readCardSplit({ statement_total: 2600.79 }), null)
    assert.equal(readCardSplit({ split: { laercio_own: 10 } }), null)
  })

  it("reconhece a luz da mãe e o apelido da irmã", () => {
    assert.equal(isMotherElectricityItem("Luz da mãe"), true)
    assert.equal(isMotherElectricityItem("MAPFRE"), false)
    assert.equal(sisterShortName("Daiane"), "Dai")
    assert.equal(sisterShortName("Marina"), "Marina")
  })
})
