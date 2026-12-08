// Compare decimal values without converting the original token to a Number.
function canonicalDecimal(text) {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(text)
  if (!match) return null
  let digits = (match[2] + (match[3] || '')).replace(/^0+/, '')
  if (!digits) return '0'
  let exponent = BigInt(match[4] || '0') - BigInt((match[3] || '').length)
  const zeros = digits.match(/0+$/)?.[0].length || 0
  if (zeros) { digits = digits.slice(0, -zeros); exponent += BigInt(zeros) }
  return `${match[1]}${digits}e${exponent}`
}

export function isSafeDecimalConversion(raw, value) {
  return Number.isFinite(value) && canonicalDecimal(raw) !== null && canonicalDecimal(raw) === canonicalDecimal(String(value))
}
