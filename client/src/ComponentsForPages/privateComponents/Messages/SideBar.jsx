import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { NavLink, Link } from "react-router-dom";

import SearchUserModal from './SearchUserModal';

import moment from 'moment'

const SideBar = ({ openSearchUserModal, setOpenSearchModal, allConvo, setAllConvo }) => {

    const dispatch = useDispatch()
    const user = useSelector(state => state?.auth?.user)
    const authId = useSelector(state => state?.auth?.user?._id)
    const socketConnection = useSelector(state => state?.auth?.socketConnection)
    const allConversations = useSelector(state => state.msg.allConversations)

    useEffect(() => {
        if (socketConnection) {
            socketConnection.emit("sidebar", user?._id)

            socketConnection.on("conversation", (data) => {
                const conversationUserData = data.map((conversationUser, index) => {

                    if (conversationUser?.sender?._id === conversationUser?.receiver?._id) {
                        return {
                            ...conversationUser,
                            userDetails: conversationUser?.sender
                        }
                    }
                    else if (conversationUser?.receiver?._id !== user._id) {
                        return {
                            ...conversationUser,
                            userDetails: conversationUser?.receiver
                        }
                    } else {
                        return {
                            ...conversationUser,
                            userDetails: conversationUser?.sender
                        }
                    }
                })

                setAllConvo(conversationUserData)

            })
        }
    }, [ socketConnection, user ])



    return (
        <div style={{ width: "40%", height: "82.5vh", borderRight: "solid black" }}>

            <div className='bg-slate-300' style={{ width: "100%", height: "6vh", display: "flex", justifyContent: "center" }}>


                <button style={{ width: "100%", margin: "0.5vw", height: "4.2vh", background: "lightBlue" }} className='rounded' title='Search Users' onClick={() => setOpenSearchModal(true)}>🔎 Search</button>
            </div>

            <div style={{ width: "100%", height: "92%", display: "flex", flexDirection: "column", overflowY: "scroll" }} className='scrollBar'>

                { allConvo?.filter(user => !user?.receiver?.blockedUser.includes(authId) && !user?.sender?.blockedUser.includes(authId)).map(user => {
                    // console.log("USER", user)
                    return (
                        <>
                            {!user?.receiver?.blockedUser.includes(user?.userDetails?._id) && !user?.sender?.blockedUser.includes(user?.userDetails?._id) ?
                                <>
                                    <Link to={`/messagePage/${user?.userDetails?._id}`} style={{ margin: "1vh", border: "solid lightGrey", display: "flex", flexWrap: "wrap", minHeight: "20vh", maxHeight: "20vh" }} >
                                        <Card key={user._id} style={{ width: "100%" }}>
                                            <div style={{ display: "flex", flexDirection: "column", flexWrap: "wrap" }}>
                                                <Card.Body>

                                                    <div style={{ textAlign: "center", width: "95%" }}>
                                                        <Card.Title style={{ fontSize: "small", display: "flex", justifyContent: "flex-end" }}>{moment(user?.lstMsg?.createdAt).format("hh:mm MMM Do YY")}</Card.Title>
                                                        <Card.Title style={{ fontVariant: "all-petite-caps" }}>{user?.userDetails?.accountName}</Card.Title>
                                                        {user?.unSeenMsg ? <Card.Text style={{ fontSize: "small", display: "flex", width: "fit-content", justifyContent: "center" }} className='blink'>📫: {user?.unSeenMsg}</Card.Text>
                                                            : ""}
                                                    </div>

                                                </Card.Body>
                                            </div>

                                        </Card></Link>
                                </> : ""}
                        </>
                    )
                })
                }

            </div>

            <dialog open={openSearchUserModal} >
                <SearchUserModal setOpenSearchModal={setOpenSearchModal} />
            </dialog>


        </div>
    )
}

export default SideBar
