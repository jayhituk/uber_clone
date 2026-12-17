export const CITIES = [
  'Bangalore, IN',
  'Mumbai, IN',
  'Delhi NCR, IN',
  'Hyderabad, IN',
  'Bhopal, IN'
]

export const RIDE_DETAILS = {
  'Uber Moto': {
    desc: 'Quick, affordable bike rides',
    seats: 1
  },
  Auto: {
    desc: 'Convenient auto rides around the city',
    seats: 3
  },
  'Uber Go': {
    desc: 'Affordable, compact rides',
    seats: 4
  },
  Premier: {
    desc: 'Comfortable sedans, top-rated drivers',
    seats: 4
  },
  'Uber XL': {
    desc: 'Comfortable SUVs for groups up to 6',
    seats: 6
  }
}

export const createTripSummary = ({ distance, duration }) => {
  if (
    !Number.isFinite(distance?.kilometers) ||
    !Number.isFinite(duration?.minutes)
  ) {
    return null
  }

  const distanceLabel = `${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1
  }).format(distance.kilometers)} km`
  const durationLabel = `about ${duration.minutes} min`

  return {
    distance,
    duration,
    distanceLabel,
    durationLabel,
    label: `${distanceLabel} · ${durationLabel} by road`
  }
}

export const getFareEstimateErrorMessage = (error) => {
  const response = error.response
  const responseData = response?.data
  const responseMessage =
    responseData && typeof responseData === 'object'
      ? responseData.message || responseData.errors?.[0]?.msg
      : null

  if (responseMessage) return responseMessage
  if (response?.status === 404) {
    return 'The running backend does not have GET /rides/estimate. Restart the backend to load the current ride routes.'
  }
  if (!response) {
    return error.request
      ? 'Cannot reach the backend. Check that the server is running.'
      : error.message || 'Unable to calculate fares.'
  }

  return `Fare estimation failed (HTTP ${response.status}). Please try again.`
}
