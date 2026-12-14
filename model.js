export function assert(ok, message) {
  if (!ok) throw new RangeError(message)
}

export function compute(input) {
  const parts = input.replaceAll('\r\n', '\n').split('\n===\n')
  assert(parts.length === 2, 'Use one === separator between the documents')
  const [a, b] = parts.map((p) => p.split('\n'))
  assert(a.length + b.length <= 250, 'Use fewer lines')
  const dp = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  )
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1])
  let i = 0,
    j = 0
  const rows = []
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j])
      (rows.push([i + 1, j + 1, '=', a[i++]]), j++)
    else if (j === b.length || (i < a.length && dp[i + 1][j] >= dp[i][j + 1]))
      rows.push([i + 1, '', '−', a[i++]])
    else rows.push(['', j + 1, '+', b[j++]])
  }
  return {
    summary:
      b.length - dp[0][0] + ' added · ' + (a.length - dp[0][0]) + ' removed',
    columns: ['Old', 'New', 'Edit', 'Text'],
    rows,
  }
}
export const example = 'Draft\nOne\nTwo\n===\nRelease\nOne\nTwo\nThree'
