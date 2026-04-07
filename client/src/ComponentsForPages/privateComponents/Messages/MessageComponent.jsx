import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Card from 'react-bootstrap/Card';

import React, { useEffect, useRef, useState } from 'react'
import { useSelector, useDispatch } from "react-redux"
import { Link, useParams } from 'react-router-dom'

import moment from 'moment'
import uploadFile from '../../../helpersFolder/uploadFile';

import defaultImage from "../../../images/smile.png"


const MessageComponent = ({ openSearchUserModal, setOpenSearchModal }) => {

  const dispatch = useDispatch()
  const currentMessage = useRef()
  const { userId } = useParams()

  const authId = useSelector(state => state?.auth?.user?._id)
  const user = useSelector(state => state?.auth?.user)
  const socketConnection = useSelector(state => state?.auth?.socketConnection)

  const [click, setClick] = useState(false)
  const [loading, setLoading] = useState(false)
  const [allMessage, setAllMessage] = useState([])

  const [message, setMessage] = useState({
    text: "",
    imageUrl: "",
    imageFileId: null,
    imageBucketName: null,
    imagePreview: null,
    imageFile: null,
    videoUrl: "",
    videoFileId: null,
    videoBucketName: null,
    videoPreview: null,
    videoFile: null,
    seen: "",
    accountName: ""
  });

  const [dataUser, setDataUser] = useState({

    _id: "",

    profilePic: "",
    profilePicFileId: null,
    profilePicBucketName: null,

    accountName: "",
    email: "",
    location: "",
    online: false,
    products: [],
    blockedUser: [],
    blockedFromUser: []

  })

  const handleUploadImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (message.imagePreview) {
      URL.revokeObjectURL(message.imagePreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setMessage((prev) => ({
      ...prev,
      imagePreview: previewUrl,
      imageUrl: previewUrl,   // <-- make condition true
      imageFile: file
    }));
  };

  const handleUploadVideo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (message.videoPreview) {
      URL.revokeObjectURL(message.videoPreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setMessage((prev) => ({
      ...prev,
      videoPreview: previewUrl,
      videoUrl: previewUrl,   // <-- make condition true
      videoFile: file
    }));
  };

  const handleClearUploadImage = () => {
    if (message.imagePreview) {
      URL.revokeObjectURL(message.imagePreview);
    }
    setMessage((prev) => ({
      ...prev,
      imageUrl: "",
      imagePreview: null,
      imageFileId: null,
      imageBucketName: null,
    }));
    // setImgSrc(null);
  };

  const handleClearUploadVideo = () => {
    if (message.videoPreview) {
      URL.revokeObjectURL(message.videoPreview);
    }
    setMessage((prev) => ({
      ...prev,
      videoUrl: "",
      videoPreview: null,
      videoFileId: null,
      videoBucketName: null,
    }));
    // setVideoSrc(null);
  };

  useEffect(() => {
    if (currentMessage?.current) {
      currentMessage?.current.scrollIntoView({ behavior: "smooth", block: "end" })
    }
  }, [socketConnection, allMessage?.length, click, message, dataUser])


  useEffect(() => {

    if (socketConnection) {
      socketConnection.emit("message-page", userId)

      socketConnection.emit("seen", userId)

      socketConnection.on("message-user", (data) => {
        setDataUser(data)
      })

      socketConnection.on("message", (data) => {
        console.log(data);
        setAllMessage(data)

      })

    }

  }, [socketConnection, userId, dataUser?.length, click, allMessage?.length])

  const handleOnChange = (e) => {
    const { name, value } = e.target
    setMessage(preve => {
      return {
        ...preve,
        text: value
      }
    })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (
      !message.text &&
      !message.imageFile && !message.imageFileId &&
      !message.videoFile && !message.videoFileId
    ) {
      return;
    }
    let imageUploadResult = null;
    let videoUploadResult = null;
    // 1) Upload image if we have a new file
    if (message.imageFile) {
      const body = new FormData();
      body.append("image", message.imageFile);
      const res = await fetch("http://localhost:8080/upload/image", {
        method: "POST",
        body,
      });
      if (!res.ok) {
        console.error("Image upload failed");
        return;
      }
      imageUploadResult = await res.json(); // { fileId, bucketName, ... }
    }
    // 2) Upload video if we have a new file
    if (message.videoFile) {
      const body = new FormData();
      body.append("video", message.videoFile);
      const res = await fetch("http://localhost:8080/upload/video", {
        method: "POST",
        body,
      });
      if (!res.ok) {
        console.error("Video upload failed");
        return;
      }
      videoUploadResult = await res.json(); // { fileId, bucketName, ... }
    }
    // 3) Build final payload
    const payload = {
      sender: user?._id,
      receiver: userId,
      text: message.text,
      imageUrl: null, // once you rely on GridFS IDs, you can omit or keep for external URLs
      imageFileId: imageUploadResult?.fileId ?? message.imageFileId,
      imageBucketName: imageUploadResult?.bucketName ?? message.imageBucketName,
      videoUrl: null,
      videoFileId: videoUploadResult?.fileId ?? message.videoFileId,
      videoBucketName: videoUploadResult?.bucketName ?? message.videoBucketName,
      msgByUserId: user?._id,
      accountName: user?.accountName,
    };
    // 4) Emit over socket
    if (socketConnection) {
      socketConnection.emit("new message", payload);
    }
    // 5) Clear local state
    setMessage({
      text: "",
      imageUrl: "",
      imageFileId: null,
      imageBucketName: null,
      imagePreview: null,
      imageFile: null,
      videoUrl: "",
      videoFileId: null,
      videoBucketName: null,
      videoPreview: null,
      videoFile: null,
      seen: "",
      accountName: ""
    });
  };

  const openOptions = () => {
    setClick(preve => !preve)
  }

  const refreshOption = () => {
    setRefresh(preve => !preve)
  }

  const baseUrl = 'http://localhost:8080';

  const profilePicSrc = (dataUser?.profilePicFileId && dataUser?.profilePicBucketName)
    ? `${baseUrl}/upload/image/${dataUser?.profilePicFileId}?bucketName=${dataUser?.profilePicBucketName}` : dataUser?.profilePic || defaultImage


  return (

    <>
      <div style={{ width: "70%", height: "80vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>

        {dataUser._id === authId ?
          <></>
          :

          <Navbar collapseOnSelect expand="lg" className="bg-body-tertiary" style={{ width: '100%' }}>
            <Container style={{ width: "98%", background: "lightGrey", display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex" }}>
                <Link to={`/messagePage/${user?._id}`} ><button>🔙</button></Link>

                {!dataUser?.blockedFromUser?.includes(user?._id) && !dataUser?.blockedUser?.includes(user?._id)
                  || !user?.blockedFromUser?.includes(dataUser?._id) && !user?.blockedUser?.includes(dataUser?._id) ?
                  <img src={profilePicSrc} style={{ height: "6vh", margin: "0.5rem" }} alt="Profile Pic" /> : ""}

              </div>
              <Navbar.Toggle aria-controls="responsive-navbar-nav" style={{ maxHeight: "5vh", maxWidth: "15vw", background: "antiquewhite" }} onClick={refreshOption} />
              <Navbar.Collapse id="responsive-navbar-nav" >
                <div style={{ display: "flex", justifyContent: "space-between", width: "96%" }} >
                  <Nav className="me-auto">
                    <div >
                      <b>{dataUser?.accountName}</b>
                      {!dataUser?.blockedFromUser?.includes(user?._id) && !dataUser?.blockedUser?.includes(user?._id)

                        || !user?.blockedFromUser?.includes(dataUser?._id) && !user?.blockedUser?.includes(dataUser?._id) ?
                        <div>{dataUser?.onlineUser ? <div style={{ fontSize: "small", background: "rgba(0, 255, 0, 0.379)" }} ><span className='bg-white'>👽</span>Online</div>
                          : <div style={{ fontSize: "small", background: "rgba(255, 0, 0, 0.396)" }} ><span className='bg-white'>😡</span>Offline</div>}</div> : ""}

                    </div>

                  </Nav>
                  <Nav>

                    {/* {!dataUser?.blockedFromUser?.includes(dataUser?._id) || !user?.blockedFromUser?.includes(dataUser?._id) ?
                      <Link to={`/viewProfile/${dataUser?._id}`}>
                        <Button style={{ margin: "0.5vw" }} dataUser={dataUser} >Profile</Button>
                      </Link> : ""} */}

                  </Nav>
                </div>
              </Navbar.Collapse>
            </Container>
          </Navbar>}

        <div style={{ height: "75%", width: "98%", overflowY: "scroll" }} className='scrollBar'>

          {/* IF YOUR CURRENT USER */}
          {dataUser._id === authId ?
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", width: "70vw", height: "90%" }} className='bg-slate-200'>

              <div style={{ padding: "2vh", minWidth: "20%", maxWidth: "100%", fontVariant: "small-caps", textAlign: "center", background: "whitesmoke" }} >
                SnapBack To Healthy
              </div>

              <p className="text-center" style={{ width: "100%", }}> <b style={{ background: "rgba(245, 245, 245, 0.537)", padding: "0.5vh" }}>Explore
                <button style={{ width: "fit-content", background: "blue", color: "whitesmoke", margin: "0.5vw" }} onClick={() => setOpenSearchModal(true)}>🔎</button>to start a conversation</b></p>
            </div>
            :
            <div className='flex flex-col gap-2'>
              {/* SHOW ALL MESSAGE -------------------------- */}

              {allMessage?.filter(msg => msg).map((msg, index) => {
                const hasText = !!msg?.text;
                const hasImage =
                  !!(
                    msg?.imageUrl ||
                    (msg?.imageFileId && msg?.imageBucketName)
                  );
                // If it’s an image message, build src
                const imgSrc =
                  msg?.imageFileId && msg?.imageBucketName
                    ? `${baseUrl}/upload/image/${msg.imageFileId}?bucketName=${msg.imageBucketName}`
                    : msg?.imageUrl;
                const isMe = user?._id === msg?.msgByUserId;
                // 1. IMAGE MESSAGE (takes precedence if you want image-only messages)

                if (hasImage && !hasText) {
                  return (
                    <div key={msg._id || crypto.randomUUID()} style={{ width: "100%", display: "flex", justifyContent: isMe ? "flex-start" : "flex-end", }}
                      ref={!isMe ? currentMessage : undefined}
                    >
                      <Card className="text-center" style={{ minWidth: "50%", maxWidth: "100%", margin: "1vw", border: `2px solid ${isMe ? "lightBlue" : "tan"}`, }} >
                        <Card.Header style={{ background: isMe ? "lightBlue" : "tan" }}>
                          <div
                            className="flex justify-between"
                            style={{ flexWrap: "wrap" }}
                          >
                            <div>
                              <span style={{ fontSize: "small" }}> {moment(msg?.createdAt).format("hh:mm MMM Do YY")} </span>
                            </div>
                            <div>
                              {isMe ? (
                                <>
                                  <b>To:</b> {dataUser?.accountName}
                                </>
                              ) : (
                                <>
                                  <b>FROM:</b> {msg?.accountName}
                                </>
                              )}
                            </div>
                          </div>
                        </Card.Header>
                        <Card.Img variant="top" src={imgSrc} style={{  minHeight: "60vh", maxHeight: "60vh", }} />
                      </Card>
                    </div>
                  );
                }
                // 2. TEXT MESSAGE (no image)
                if (hasText && !hasImage) {
                  return (
                    <div key={msg._id || crypto.randomUUID()} style={{ width: "100%",  display: "flex", justifyContent: isMe ? "flex-start" : "flex-end" }} ref={!isMe ? currentMessage : undefined} >
                      <Card className="text-center" style={{ minWidth: "50%", maxWidth: "100%", margin: "1vw", border: `2px solid ${isMe ? "lightBlue" : "tan"}`, }} >
                        <Card.Header style={{ background: isMe ? "lightBlue" : "tan" }}>
                          <div className="flex justify-between" style={{ flexWrap: "wrap" }} >
                            <div>
                              <span style={{ fontSize: "small" }}> {moment(msg?.createdAt).format("hh:mm MMM Do YY")} </span>
                            </div>
                            <div>
                              {isMe ? (
                                <>
                                  <b>To:</b> {dataUser?.accountName}
                                </>
                              ) : (
                                <>
                                  <b>FROM:</b> {msg?.accountName}
                                </>
                              )}
                            </div>
                          </div>
                        </Card.Header>
                        <Card.Body>
                          <Card.Text style={{ padding: "1vw" }}>{msg?.text}</Card.Text>
                        </Card.Body>
                      </Card>
                    </div>
                  );
                }
                // 3. If you ever have a message with both or neither, handle it here
                return null;
              })}

            </div>}

          {message?.imageUrl && (
            <div className="w-full h-full bg-slate-400 sticky bottom-0 bg-opacity-50 flex justify-center items-center flex-col" style={{ border: "solid black" }}>
              <div>
                <button style={{ fontSize: "3vh" }} onClick={handleClearUploadImage}>
                  ❎<span style={{ fontSize: "small" }}>Cancel Upload</span>
                </button>
              </div>
              <div className="bg-white" style={{ width: "50%", height: "50%" }}>
                <img src={message?.imagePreview} alt="uploaded image" className="aspect-square w-full h-full max-w-sm m-2 object-scale-down" />
              </div>
            </div>
          )}

          {message?.videoUrl && (
            <div className="w-full h-full bg-slate-400 sticky bottom-0 bg-opacity-50 flex justify-center items-center flex-col" style={{ border: "solid black" }}>
              <div>
                <button style={{ fontSize: "3vh" }} onClick={handleClearUploadVideo}>
                  ❎<span style={{ fontSize: "small" }}>Cancel Upload</span>
                </button>
              </div>
              <div style={{ width: "50%", height: "50%" }}>
                <video
                  src={message?.videoPreview}
                  className="aspect-video w-full h-full max-w-sm m-2 object-scale-down"
                  controls
                  muted
                  autoPlay
                />
              </div>
            </div>
          )}
        </div>

        {dataUser._id === authId ? <></> : <>
          {/* SEND MESSAGE ----------------------- */}
          <div style={{ background: "lightGrey", height: "8vh", width: "98%", marginTop: "1vh", display: "flex", alignItems: "center" }}>

          <div  style={{ display: "flex", justifyContent: "center", alignItems: "center",  padding: "1rem" }}>
                
                  <label htmlFor='uploadImage' style={{ minWidth: "10vw", background: "goldenrod", borderRadius: '10%', display: "flex", paddingLeft: "0.5rem", paddingRight: "0.5rem", justifyContent: "center", alignItems: "center" }}>
                    <div>📷</div>
                    <p style={{ margin: "0.5rem" }}><b>Image</b></p>
                  </label>

                  <input
                    type="file"
                    id="uploadImage"
                    className="hidden"
                    onChange={handleUploadImage}
                  />
              
              </div>

            <div style={{ width: "80%", height: "6vh", display: "flex", textAlign: "center", justifyContent: 'center', alignItems: "center" }}>

              {!dataUser?.blockedFromUser?.includes(user?._id) && !dataUser?.blockedUser?.includes(user?._id)
                || !user?.blockedFromUser?.includes(dataUser?._id) && !user?.blockedUser?.includes(dataUser?._id) ?

                <form onSubmit={handleSendMessage} style={{ width: "100%", height: "6vh", marginRight: "1vw" }}>

                  <input
                    style={{ width: "35vw", height: "6vh", background: "whitesmoke", marginRight: "1vw" }}
                    type='text'
                    placeholder='Type in a Message'
                    value={message?.text || ""}
                    onChange={handleOnChange}
                  />
                  <Button style={{ width: "20%", height: "100%" }} type='submit'>Send</Button>
                </form> : "Sorry User is not Available"}

            </div>


            {/* OPTIONS MODAL */}
            
        

          </div></>}
      </div>


    </>

  )
}

export default MessageComponent
