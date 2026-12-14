import { createContext, useState, useContext } from 'react'

// The context and provider intentionally share this file.
// eslint-disable-next-line react-refresh/only-export-components
export const CaptainDataContext = createContext()
export const useCaptain = ()=>{
    const context = useContext(CaptainContext)
    if(!context){
        throw new Error('useCaptain must be used within a CaptainProvider')
        return context;
    }
}

const CaptainContext = ({ children }) => {
    
    const [captain, setCaptain] = useState({
        fullName: {
            firstname: '',
            lastname: '',
        },
        email: '',
        status: '',
        vehicle: {
            color: '',
            plateNumber: '',
            capacity: 0,
            vehicleType: '',
        },
    })
    const [isLoading, setIsLoading ]=  useState(false)
    const [error, setError] = useState(null)

    return (
        <CaptainDataContext.Provider value={{ captain, setCaptain }}>
            {children}
        </CaptainDataContext.Provider>
    )
}

export default CaptainContext
