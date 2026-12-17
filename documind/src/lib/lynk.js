const LYNK_URL_ENV_BY_PLAN = {
  starter: 'VITE_LYNK_STARTER_URL',
  plus: 'VITE_LYNK_PLUS_URL',
  pro: 'VITE_LYNK_PRO_URL',
}

export function getLynkCheckoutUrl(planId, env) {
  const envName = LYNK_URL_ENV_BY_PLAN[planId]
  const value = envName ? env?.[envName]?.trim() : ''
  if (!value) return ''

  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return ''
    return url.toString()
  } catch {
    return ''
  }
}
