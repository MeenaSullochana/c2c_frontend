const REFERRALS_KEY = 'mz_referrals'
const APPLICATIONS_KEY = 'mz_referral_applications'
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

const write = (key, list) => localStorage.setItem(key, JSON.stringify(list))

const randomCode = () => {
  const values = crypto.getRandomValues(new Uint32Array(6))
  return Array.from(values, (v) => CHARS[v % CHARS.length]).join('')
}

export const getReferrals = () => read(REFERRALS_KEY)

export const findReferral = (id) =>
  getReferrals().find((r) => r.id === String(id).trim().toUpperCase())

export const createReferral = ({ name, mobile, email }) => {
  const existing = getReferrals()
  const used = new Set(existing.map((r) => r.id))
  let id
  do {
    id = `MZ-REF-${randomCode()}`
  } while (used.has(id))

  const referral = { id, name, mobile, email, createdAt: new Date().toISOString() }
  write(REFERRALS_KEY, [...existing, referral])
  return referral
}

export const saveReferralApplication = (application) => {
  const list = read(APPLICATIONS_KEY)
  const record = { ...application, appliedAt: new Date().toISOString() }
  write(APPLICATIONS_KEY, [...list, record])
  return record
}
