export const isRequired = (value) => String(value ?? '').trim().length > 0

export const isMobile = (value) => /^[6-9]\d{9}$/.test(String(value).trim())

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim())

export const isPAN = (value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(String(value).trim().toUpperCase())

export const isReferralId = (value) => /^MZ-REF-[A-Z0-9]{6}$/.test(String(value).trim().toUpperCase())

export const onlyDigits = (value, max = 10) => value.replace(/\D/g, '').slice(0, max)

export const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Math.round(value || 0),
  )
