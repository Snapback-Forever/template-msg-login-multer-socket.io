import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getAllUsers, setInChatRoomJustChatting, setOnlineUser, setSocketConnection } from '../../../redux/reducers/authReducer';

import moment from 'moment'

import io from "socket.io-client"
import JustSideBar from '../../../ComponentsForPages/privateComponents/Chatroom/JustChattingComponents/JustSideBar';
import JustContent from '../../../ComponentsForPages/privateComponents/Chatroom/JustChattingComponents/JustContent';
import { getAllPost } from '../../../redux/reducers/chatRoomReducers';
import { getAllReplys } from '../../../redux/reducers/replyReducer';

const JustChating = () => {

    const dispatch = useDispatch()
    const navigate = useNavigate();

    const userId = useParams()

    const user = useSelector(state => state.auth.user)
    const allUsers = useSelector(state => state?.auth?.allUsers)
    

    const [dataUser, setDataUser] = useState()
    const [navPath, setNavPath] = useState()
    const [refresh, setRefresh] = useState()
    const [replyModal, setReplyModal] = useState()

    const linkToPage = (e) => {
        const path = e.target.value
        setNavPath(path)
        navigate(path)
    }
 
    // SOCKET CONNECTION

    const token = useSelector(state => state.auth.token)
    const onlineUser = useSelector(state => state.auth.onlineUser)
    useEffect(() => {
        const socketConnection = io("http://localhost:8080", {
            auth: {
                token: token
            }
        })

        socketConnection.on("onlineUser", (data) => {
            // console.log("DATA", data)
            dispatch(setOnlineUser(data))
            setRefresh(false)
        })

        socketConnection.on("inChatRoom-JustChatting", (data) => {
            // console.log("INSIDE CHATROOM JUST CHATTING ", data);
            dispatch(setInChatRoomJustChatting(data))
            setRefresh(false)
        })

        socketConnection.on("userDetails-chatroom-justChatting", (data) => {
            // console.log("THIS IS THE USER DETAILS", data)
            setDataUser(data)
            setRefresh(false)
        })

        dispatch(setSocketConnection(socketConnection))


        return () => {
            socketConnection.disconnect()
        }

    }, [ refresh ])


    // console.log("INSIDE OF TEMPLATE", dataUser)
    // END OF SOCKET

    useEffect(() => {
        dispatch(getAllUsers())
        dispatch(getAllPost())
        dispatch(getAllReplys())
        setRefresh(false)
    }, [])


    return (
        <div>

            <Navbar collapseOnSelect expand="lg" className="bg-body-tertiary">
                <Container>
                    <Navbar.Brand href="#home">Welcome {user?.accountName}</Navbar.Brand>
                    <Navbar.Toggle aria-controls="responsive-navbar-nav" />
                    <Navbar.Collapse id="responsive-navbar-nav">
                        <Nav className="me-auto">
                            <div style={{ display: "flex", marginTop: "1vh", justifyContent: "space-between", minWidth: "70vw" }}>
                                <div >
                                    <select
                                        onChange={linkToPage}
                                        className='lookAtMe'
                                        required
                                        title="Explore More Pages"
                                        style={{ width: "fit-content", textAlign: "center", border: "solid goldenrod", padding: "0vh 1vw 0vh 1vw" }}
                                    >

                                        <option value='' >-- Explore Pages --</option>
                                        <option value='/profilePage' >Profile Page</option>
                                        <option value={`/messagePage/${userId}`}>Messages</option>
                                        <option value="/chatRoomPage">ChatRoom Page</option>
                                        {/* <option value="/allProd">See All Products</option> */}
                                        {/* <option value="/seeking">Seeking Post</option> */}
                                        {/* <option value="/chatRoom">Chat Rooms</option> */}
                                    </select>

                                    <select
                                        onChange={linkToPage}
                                        className='lookAtMe'
                                        required
                                        title="Explore More Pages"
                                        style={{ width: "fit-content", textAlign: "center", border: "solid goldenrod", padding: "0vh 1vw 0vh 1vw", margin: "1vw" }}

                                    >
                                        <option value="/justChatting">On Just Chatting</option>
                                        {/* <option value=""> --- Explore ChatRooms --- </option> */}


                                    </select>

                                </div>
                            </div>
                        </Nav>
                        <Nav>
                            <Link to="/" style={{ color: "black" }}>
                                <button className='bg-red-600 p-2 rounded' onClick={() => dispatch(logout())}>logout</button>
                            </Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            <div style={{ background: "black", color: "white", height: "83vh" }} className='flex'>

                <JustSideBar allUsers={allUsers} userId={userId} refresh={refresh} setRefresh={setRefresh} />

                <JustContent dataUser={dataUser} allUsers={allUsers} replyModal={replyModal} setReplyModal={setReplyModal} refresh={refresh} setRefresh={setRefresh} />

            </div>



        </div>
    )
}

export default JustChating
