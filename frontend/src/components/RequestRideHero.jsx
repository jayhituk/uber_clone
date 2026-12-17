import useRideBooking from '../hooks/useRideBooking'
import ActiveRideBanner from './requestRide/ActiveRideBanner'
import RideBookingForm from './requestRide/RideBookingForm'
import HeroArtwork from './requestRide/HeroArtwork'
import LocationSearchPanal from './LocationSearchPanal'
import CaptainRideDetailsPanel from './CaptainRideDetailsPanel'
import ConformRide from './ConformRide'

const RequestRideHero = ({
  pickupTime,
  setPickupTime,
  scheduledPickup = null
}) => {
  const {
    city,
    setCity,
    pickupLocation,
    setPickupLocation,
    dropoffLocation,
    setDropoffLocation,
    fareEstimate,
    tripSummary,
    selectedRide,
    activePanel,
    setActivePanel,
    rideConfirmation,
    activeRideStatus,
    isConfirmingRide,
    rideRequestError,
    isLoadingFareEstimate,
    fareEstimateError,
    pickupTimeLabel,
    handleRideUpdate,
    handleGoHomeFromRide,
    handleLocateMe,
    handleSeePrices,
    handleSelectRide,
    handleClosePrices,
    handleBookRide
  } = useRideBooking({ pickupTime, scheduledPickup })

  const selectedRideObj = fareEstimate?.find(
    (ride) => ride.name === selectedRide
  )

  return (
    <section
      id="request-ride"
      className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
    >
      <div className="space-y-5 lg:col-span-5">
        {rideConfirmation &&
          activeRideStatus !== 'completed' &&
          activePanel !== 'confirm' && (
            <ActiveRideBanner
              status={activeRideStatus}
              dropoffLocation={dropoffLocation}
              onOpenMap={() => setActivePanel('confirm')}
            />
          )}

        <RideBookingForm
          city={city}
          onCityChange={setCity}
          pickupTime={pickupTime}
          onPickupTimeChange={setPickupTime}
          pickupTimeLabel={pickupTimeLabel}
          pickupLocation={pickupLocation}
          onPickupChange={setPickupLocation}
          dropoffLocation={dropoffLocation}
          onDropoffChange={setDropoffLocation}
          isLoadingFareEstimate={isLoadingFareEstimate}
          fareEstimateError={fareEstimateError}
          onLocateMe={handleLocateMe}
          onSubmit={handleSeePrices}
        />

        {activePanel === 'prices' && fareEstimate && (
          <LocationSearchPanal
            rides={fareEstimate}
            selectedRide={selectedRide}
            onSelectRide={handleSelectRide}
            onContinue={() => handleSelectRide(selectedRide)}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            tripSummary={tripSummary}
            onClose={handleClosePrices}
          />
        )}

        {activePanel === 'captain' && fareEstimate && (
          <CaptainRideDetailsPanel
            ride={selectedRideObj}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            tripSummary={tripSummary}
            onBack={() => setActivePanel('prices')}
            onContinueToConfirm={() => setActivePanel('confirm')}
          />
        )}

        {activePanel === 'confirm' && fareEstimate && (
          <ConformRide
            ride={selectedRideObj}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
            tripSummary={tripSummary}
            onBack={() => setActivePanel('captain')}
            onGoHome={handleGoHomeFromRide}
            onRideUpdate={handleRideUpdate}
            onConfirm={handleBookRide}
            confirmation={rideConfirmation}
            isConfirming={isConfirmingRide}
            error={rideRequestError}
          />
        )}
      </div>

      <HeroArtwork />
    </section>
  )
}

export default RequestRideHero
