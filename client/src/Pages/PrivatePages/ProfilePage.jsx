import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';

import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout, setOnlineUser, setSocketConnection } from '../../redux/reducers/authReducer';

import io from "socket.io-client"

const ProfilePage = () => {

    const dispatch = useDispatch()
    const navigate = useNavigate();

    const user = useSelector(state => state.auth.user)
    const userId = useSelector(state => state.auth.user._id)
    const socketConnection = useSelector(state => state.auth.socketConnection)

    const [navPath, setNavPath] = useState()
    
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

        socketConnection.on("onlineUser", (data)=> {
            // console.log("DATA", data)
            dispatch(setOnlineUser(data))
        })

        dispatch(setSocketConnection(socketConnection))

    return ()=> {
        socketConnection.disconnect()
    }
        
    },[])

    const [showMailIcon, setShowMailIcon] = useState()
    useEffect(() => {
    socketConnection?.on("message", (messages) => {
      const hasUnseen = messages.some(
        msg => !msg.seen && msg.accountName !== user.accountName
      );
      
      setShowMailIcon(hasUnseen); // show 📬 if true, 📭 if false
    });
    return () => socketConnection?.off("message");
  }, [ socketConnection, user?.accountName]);
    
    // END OF SOCKET

    //   console.log("ONLINE USER ", onlineUser)



    
// this is how you get the image you saved in multer!!!!
    const baseUrl = 'http://localhost:8080';
    const imgSrc = (user?.profilePicFileId && user?.profilePicBucketName)
      ? `${baseUrl}/upload/image/${user?.profilePicFileId}?bucketName=${user?.profilePicBucketName}` : user?.profilePic
    


    return (
        <>

            <Navbar collapseOnSelect expand="lg" className="bg-body-tertiary">
                <Container>
                <Navbar.Brand href="#home">{showMailIcon ? 
            <><Link to={`/messagePage/${userId}`} className='lookAtMe' style={{ padding: "1vw" }}><button>{user?.accountName} 📬 You Have Mail</button></Link></> 
          : <><Link to={`/messagePage/${userId}`} style={{ color: "black" }}><button>{user?.accountName} 📭 No Mail</button></Link></> }
          </Navbar.Brand>
                    <Navbar.Toggle aria-controls="responsive-navbar-nav" />
                    <Navbar.Collapse id="responsive-navbar-nav">
                        <Nav className="me-auto">
                            <div style={{ display: "flex", marginTop: "1vh", justifyContent: "space-between", minWidth: "70vw" }}>
                                <div >
                                    <select
                                        onChange={linkToPage}
                                        required
                                        title="Explore More Pages"
                                        style={{ width: "fit-content", textAlign: "center", border: "solid goldenrod", padding: "0vh 1vw 0vh 1vw" }}
                                    >
                                        <option value='' style={{ color: 'grey' }}>ON Profile Page</option>
                                        <option value={`/messagePage/${userId}`}>Messages</option>
                                        {/* <option value="/chatRoomPage">ChatRoom Page</option> */}
                                        {/* <option value="/allProd">See All Products</option> */}
                                        {/* <option value="/seeking">Seeking Post</option> */}
                                        {/* <option value="/chatRoom">Chat Rooms</option> */}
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

            <div style={{ border: "solid black", width: "100%", height: "83vh" }}>


    <h1>I am the uploaded image for your profile you registered!!!</h1>
   <img src={imgSrc} />

            </div>

        </>
    )
}

export default ProfilePage
