// import LiveTrackingMap from './LiveTrackingMap'

// const RideMapPreview = ({
//   pickupLocation,
//   dropoffLocation,
//   tripSummary,
//   riderCoords = null,
//   captainCoords = null,
//   status = null,
//   heightClass = 'h-[34vh] min-h-56',
//   onRouteUpdate = null
// }) => (
//   <LiveTrackingMap
//     pickupLocation={pickupLocation}
//     dropoffLocation={dropoffLocation}
//     tripSummary={tripSummary}
//     riderCoords={riderCoords}
//     captainCoords={captainCoords}
//     status={status}
//     heightClass={heightClass}
//     onRouteUpdate={onRouteUpdate}
//   />
// )

// export default RideMapPreview



import LiveTrackingMap from './LiveTrackingMap'

const RideMapPreview = (props) => <LiveTrackingMap {...props} />

export default RideMapPreview
