export const GOVAMS_LOGO_SRC = "/kt-rounded_yeodgq.png"
export const GOVAMS_LOGO_ALT = "Katsina State Government"

export function getGovAmsLogoUrl(origin?: string) {
  if (origin) return `${origin}${GOVAMS_LOGO_SRC}`
  if (typeof window !== "undefined") {
    return `${window.location.origin}${GOVAMS_LOGO_SRC}`
  }
  return GOVAMS_LOGO_SRC
}
