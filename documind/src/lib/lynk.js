const LYNK_URL_ENV_BY_PLAN = {
  starter: 'VITE_LYNK_STARTER_URL',
  plus: 'VITE_LYNK_PLUS_URL',
  pro: 'VITE_LYNK_PRO_URL',
}

const LYNK_DEFAULT_URL_BY_PLAN = {
  starter: 'https://lynk.id/salsabilaivo1/v7xeq29mo39z',
  plus: 'https://lynk.id/salsabilaivo1/51e9lwwpdj94',
  pro: 'https://lynk.id/salsabilaivo1/olxq1gw41180',
}

export function getLynkCheckoutUrl(planId, env) {
  const envName = LYNK_URL_ENV_BY_PLAN[planId]
  if (!envName) return ''
  const value = env?.[envName]?.trim() || LYNK_DEFAULT_URL_BY_PLAN[planId]

  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return ''
    const path = url.pathname.replace(/\/+$/, '')
    url.pathname = /\/checkout$/i.test(path) ? path : `${path}/checkout`
    return url.toString()
  } catch {
    return ''
  }
}
