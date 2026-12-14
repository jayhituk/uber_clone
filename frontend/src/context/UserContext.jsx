import React, { createContext, useState } from 'react'

export const UserDataContext = createContext()


const UserContext = ({children}) => {
    const [user , setUser] = useState({
        fullName:{
            firstname:'',
            lastname:'',

        },
        email:''
    })

  return (
    <div>
      <UserDataContext.Provider value={[user , setUser]}>
        {/* <div>user</div> */}
        {children}
      </UserDataContext.Provider>
    </div>
  )
}

export default UserContext
