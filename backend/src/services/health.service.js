const HEALTH_PAYLOAD = Object.freeze({
  success: true,
  message: 'StudyVault backend is running',
  status: 'OK',
})

export function getHealthStatus() {
  return { ...HEALTH_PAYLOAD }
}
