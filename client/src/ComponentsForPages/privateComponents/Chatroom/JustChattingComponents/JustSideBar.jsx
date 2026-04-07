

import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux';
import SideBarCards from './SideBarCards';

const JustSideBar = ({ allUsers, userId, refresh, setRefresh }) => {

  const dispatch = useDispatch()

  const user = useSelector(state => state.auth.user)
  const socketConnection = useSelector(state => state?.auth?.socketConnection)
  const inChatRoomJustChatting = useSelector(state => state.auth.inChatRoomJustChatting)


  // console.log("inChatRoomJustChatting", inChatRoomJustChatting)

  useEffect(() => {
    if (socketConnection) {

      socketConnection.emit("ChatRoom-JustChatting", user?._id)

    }
  }, [ socketConnection, user?._id ])


  return (

    <div style={{ width: "30%", height: "83vh", color: "black" }} className='bg-white'>
      <div>
        <button style={{ background: "lightBlue" }} className='rounded w-full' onClick={()=> setRefresh(true)}>Refresh</button>
      </div>

      {
        allUsers.filter(user => user?.accountName !== "ADMIN" && inChatRoomJustChatting?.includes(user?._id)).reverse().map(userMap => {
          return (
            <SideBarCards userMap={userMap} />
          )
        })
      }

    </div>

  )
}

export default JustSideBar
