import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { logout, getAllUsers, getSingleUser, setOnlineUser, setSocketConnection } from '../../redux/reducers/authReducer';

import MessageComponent from '../../ComponentsForPages/privateComponents/Messages/MessageComponent';
import SideBar from '../../ComponentsForPages/privateComponents/Messages/SideBar';
import SearchUserModal from '../../ComponentsForPages/privateComponents/Messages/SearchUserModal';

import io from "socket.io-client"

const MessagePage = () => {

    const dispatch = useDispatch()
    const navigate = useNavigate()

    const { userId } = useParams()

    const user = useSelector(state => state.auth.user)
    const authId = useSelector(state => state.auth.user._id)
    const token = useSelector(state => state.auth.token)
    const socketConnection = useSelector(state => state.auth.socketConnection)

    const [navPath, setNavPath] = useState()
    const [openSearchUserModal, setOpenSearchModal] = useState(false)
    const [allConvo, setAllConvo] = useState([])

    const linkToPage = (e) => {
        const path = e.target.value
        setNavPath(path)
        navigate(path)
    }

    const basePath = userId === authId


    // SOCKET CONNECTION

    useEffect(() => {
        const socketConnection = io("http://localhost:8080", {
            auth: {
                token: token
            }
        })

        socketConnection.on("onlineUser", (data) => {
            // console.log("DATA", data)
            dispatch(setOnlineUser(data))
        })

        dispatch(setSocketConnection(socketConnection))

        return () => {
            socketConnection.disconnect()
        }

    }, [])

    const [showMailIcon, setShowMailIcon] = useState()
    useEffect(() => {
        socketConnection?.on("message", (messages) => {
            const hasUnseen = messages.some(
                msg => !msg.seen && msg.accountName !== user.accountName
            );

            setShowMailIcon(hasUnseen); // show 📬 if true, 📭 if false
        });
        return () => socketConnection?.off("message");
    }, [ socketConnection, user?.accountName ]);
    // console.log("INSIDE OF Messages",onlineUser)

    // END OF SOCKET

    useEffect(() => {

        dispatch(getAllUsers())
        // dispatch(getSingleUser(userId))

    }, [])

    return (
        <>

            <Navbar collapseOnSelect expand="lg" className="bg-body-tertiary">
                <Container>
                    <Navbar.Brand href="#home">{showMailIcon ?
                        <><Link to={`/messagePage/${userId}`} className='lookAtMe' style={{ padding: "1vw" }}><button>{user?.accountName} 📬 You Have Mail</button></Link></>
                        : <><Link to={`/messagePage/${userId}`} style={{ color: "black" }}><button>{user?.accountName} 📭 No Mail</button></Link></>}
                    </Navbar.Brand>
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
                                        <option value="" style={{ color: 'grey' }}>ON Messages</option>
                                        <option value={`/profilePage`}>Profile Page</option>
                                        <option value="/chatRoomPage">ChatRoom Page</option>
                                    </select>

                                </div>
                            </div>
                        </Nav>
                        <Nav>
                            <Link to="/" style={{ color: "black" }}>
                                <button className='bg-red-600 p-2 rounded' onClick={() => dispatch(logout())} style={{ background: "red" }}>logout</button>
                            </Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            <div style={{ border: "solid black", width: "100%", height: "83vh", display: "flex" }}>

                <SideBar openSearchUserModal={openSearchUserModal} setOpenSearchModal={setOpenSearchModal} allConvo={allConvo} setAllConvo={setAllConvo} />

                <MessageComponent openSearchUserModal={openSearchUserModal} setOpenSearchModal={setOpenSearchModal} />

            </div>

            <dialog open={openSearchUserModal} >
                <SearchUserModal openSearchUserModal={openSearchUserModal} setOpenSearchModal={setOpenSearchModal} />
            </dialog>


        </>
    )
}

export default MessagePage
