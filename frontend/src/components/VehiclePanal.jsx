import React from 'react'

const VehiclePanal = (props) => {
  return (
    <div>
      <h5 className='p-1 text-center w-[93%] abslolute top-0 ' onClick={()=>{
        props.setVehiclePanal(false)
      }}><i class="ri-arrow-down-wide-line"></i> </h5>
      <h3 className='text-xl font-semibold mb -5 '>Choose a Vehicle</h3>
      <div className='flex border-2 active:border-black mb-2 rounded-xl w-full p-3 items-center justify-between'>
            <img className='h-10' src="##################################" alt="" />
                <div className='ml-2 w-1/2'>
                    <h4 className='font-medium text-base ' >UberGo <span><i class="ri-user-3-fill"></i>4</span></h4>
                    <h5 className='font-medium text-sm'>2 mins away</h5>
                    <p className='font-normal text-sx text-gray-600 '>Affordeble compact rides</p>
                </div>
            <h2 className='test-lg font-semibold'>₹190.20</h2>
      </div>
      <div className='flex border-2 active:border-black mb-2 rounded-xl w-full p-3 items-center justify-between'>
            <img className='h-10' src="##################################" alt="" />
                <div className='ml-2 w-1/2'>
                    <h4 className='font-medium text-base ' >Bike <span><i class="ri-user-3-fill"></i>1</span></h4>
                    <h5 className='font-medium text-sm'>2 mins away</h5>
                    <p className='font-normal text-sx text-gray-600 '>Affordeble compact rides</p>
                </div>
            <h2 className='test-lg font-semibold'>₹19.20</h2>
      </div>
      <div className='flex border-2 active:border-black mb-2 rounded-xl w-full p-3 items-center justify-between'>
            <img className='h-10' src="##################################" alt="" />
                <div className='ml-2 w-1/2'>
                    <h4 className='font-medium text-base ' >UberAuto <span><i class="ri-user-3-fill"></i>3</span></h4>
                    <h5 className='font-medium text-sm'>2 mins away</h5>
                    <p className='font-normal text-sx text-gray-600 '>Affordeble compact rides</p>
                </div>
            <h2 className='test-lg font-semibold'>₹90.20</h2>
      </div>
    </div>
  )
}

export default VehiclePanal
