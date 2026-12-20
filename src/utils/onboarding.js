const onboardingKey = userId => `opg.onboarded.tour-v2.${userId}`

export function hasSeenOnboarding(userId) {
  try {
    if (!userId) return true
    return localStorage.getItem(onboardingKey(userId)) === '1'
  } catch {
    return true
  }
}

export function markOnboardingSeen(userId) {
  try {
    if (userId) localStorage.setItem(onboardingKey(userId), '1')
  } catch {}
}
