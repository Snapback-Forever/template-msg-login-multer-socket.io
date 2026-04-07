

import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getAllUsers } from '../../../redux/reducers/authReducer'
import UserSearchCard from './UserSearchCard'


const SearchUserModal = ({ openSearchUserModal, setOpenSearchModal }) => {

    const dispatch = useDispatch()

    const allUsers = useSelector(state => state?.auth?.allUsers)
    const authId = useSelector(state => state?.auth?.user?._id)

    const [data, setData] = useState({
        changeLocation: ""
    })

    useEffect(() => {
        dispatch(getAllUsers())
    }, [])

    return (

        <div className='searchUserModal'>
            <button style={{ fontSize: "2vw" }} onClick={() => setOpenSearchModal(false)} >❎</button>

            <div style={{ width: "100%", height: "80vh" }} className='text-center flex flex-col items-center'>

                {/* <select
                    name='changeLocation'
                    value={data?.changeLocation}
                    onChange={(e) => setData(e.target.value)}
                    style={{ width: "100%", textAlign: "center", marginTop: "1vw", marginBottom: "1vw", height: "8vh", fontWeight: "bolder", overflowY: "scroll", background: "lightgrey" }}
                >
                    <option value="">➡️ Click Here To View A Location ⬅️</option>
                    <option value="All">All Phoenix & Surrounding Area Users</option>
                    <option value="Phoenix,Az">Phoenix, Az Users</option>
                    <option value="Scottsdale,Az">ScottsDale, Az Users</option>
                    <option value="Mesa,Az">Mesa, AZ Users</option>
                    <option value="Tempe,Az">Tempe, AZ Users</option>
                    <option value="Chandler,Az">Chandler, AZ Users</option>
                    <option value="Apache-Junction,Az">Apache Junction, AZ Users</option>
                    <option value="Gilbert,Az">Gilbert, AZ Users</option>
                    <option value="Queens-Creek,Az">Queens Creek, AZ Users</option>
                    <option value="Other">Other</option>
                    <option value="Admin">Go to Admin Profile</option>

                </select> */}
            
      
                        <>

                            <div style={{ display: "flex", flexDirection: "column", width: "100%" }} >
                                <div style={{ width: "100%", display: "flex", overflowX: "scroll" }}>
                                    {

                                        allUsers?.filter(user => user?._id !== authId).map(user => {
                                            // console.log("message HERE USER", user)
                                            return (
                                                <> 
                                                    <UserSearchCard user={user} setOpenSearchModal={setOpenSearchModal} /> 
                                                </>
                                            )
                                        })
                                    }
                                </div>
                            </div> 
                        </> 
                   

             </div>   
        </div>

    )
}

export default SearchUserModal
