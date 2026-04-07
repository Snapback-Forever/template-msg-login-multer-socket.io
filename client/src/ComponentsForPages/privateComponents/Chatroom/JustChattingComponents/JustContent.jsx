import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

import React, { useEffect, useState } from 'react'
import { useSelector, useDispatch } from "react-redux";

import moment from 'moment'

import { getAllPost, makePost } from '../../../../redux/reducers/chatRoomReducers';
import { getAllReplys, makeReply } from '../../../../redux/reducers/replyReducer';
import PostCard from './PostCard';


const JustContent = ({ dataUser, allUsers, replyModal, setReplyModal, refresh, setRefresh }) => {

  const dispatch = useDispatch()

  const user = useSelector(state => state.auth.user)
  const authId = useSelector(state => state.auth.user._id)
  const postRefresh = useSelector(state => state.chat.postRefresh)
  const socketConnection = useSelector(state => state?.auth?.socketConnection)
  const allPost = useSelector(state => state.chat.post)
  const allReply = useSelector(state => state.reply.allReplys.data)

  const [replyId, setReplyId] = useState()
  const [replyInfo, setReplyInfo] = useState()
  const [showReply, setShowReply] = useState(false)

  const [addPost, setAddPost] = useState({

    replyUserId: user?._id,
    postForGroup: "justChatting",
    location: user?.location,
    accountName: user?.accountName,
    postBody: "",

  })

  const [addReply, setAddReply] = useState({

    replyUserId: user?._id,
    replyAccountName: user?.accountName,
    replyLocation: user?.location,
    replyMessage: ""

  })


  const handleInput = (e) => {
    let { name, value } = e.target

    setAddPost({
      ...addPost,
      [name]: value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch(makePost(addPost))
    setReplyModal(false)

    setAddPost({
      postBody: "",
      userId: authId,
      accountName: user.accountName,
      seekingProductType: "justChatting",
      location: user.location,
    })
  }

  const handleInputReply = (e) => {
    let { name, value } = e.target

    setAddReply({
      ...addReply,
      [name]: value
    })
  }

  const handleReplySubmit = (e) => {
    e.preventDefault()

    let payload = {
      replyId,
      addReply
    }

    dispatch(makeReply(payload))
    setRefresh(true)
    setReplyModal(false)


    setAddReply({

      replyUserId: user?.userId,
      replyAccountName: user?.accountName,
      replyLocation: user?.location,
      replyMessage: ""

    })
  }

  useEffect(() => {

    dispatch(getAllPost())
    dispatch(getAllReplys())

  }, [ socketConnection, addPost, replyId, postRefresh, allPost?.length, showReply ])

  const replyModalOpen = (post) => {
    setReplyId(post._id)
    setReplyInfo(post)
    setReplyModal(preve => !preve)
  }

  // console.log("USER IN CONTENT", user)
  return (

    <>

      {/* MIDDLE  */}
      <div style={{ width: "70vw", height: "80vh", display: "flex", flexDirection: "column" }} className='scrollBar'>


        {/* top */}
        <section style={{ width: "100%", height: "90%", overflowX: "scroll" }} className='scrollBar businessBackgroundContent'>

          {allPost?.filter(post => post?.postForGroup === "justChatting" ).reverse().map(post => {
            // console.log("THIS IS IN MAP", post)
            return (
              <>
              <PostCard post={post} setReplyModal={setReplyModal} replyModalOpen={replyModalOpen} allReply={allReply} />
              </>
            )})}

        </section>


        {/* Bottom */}

        <form style={{ width: "70vw", height: "8%", display: "flex", justifyContent: "center", alignItems: "center", borderTop: "solid white", marginTop: "2vh" }} onSubmit={handleSubmit}>
          <input
            name='postBody'
            value={addPost.postBody || ""}
            onChange={handleInput}
            style={{ border: "solid lightgrey", width: "50%", height: "5vh", background: "white", color: "black" }}
            required
            placeholder='Start Chat'
            maxLength={1000}
          />

          <input
            name='seekingProductType'
            value={addPost.seekingProductType || ""}
            onChange={handleInput}
            style={{ border: "solid lightgrey", width: "50%", height: "5vh" }}
            hidden
          />

          <input
            name='userId'
            value={addPost.userId || ""}
            onChange={handleInput}
            style={{ border: "solid lightgrey", width: "50%", height: "5vh" }}
            hidden
          />

          <input
            name='accountName'
            value={addPost.accountName || ""}
            onChange={handleInput}
            hidden
          />

          <input
            name='location'
            value={addPost.location || ""}
            onChange={handleInput}
            hidden
          />
          <Button style={{ width: "fit-content", height: "5vh", marginLeft: "1vw", width: "15vw" }} type='submit'>Send</Button>
        </form>

      </div>

      {/* RIGHT SIDE
      <div className='scrollBar ' style={{ borderLeft: "solid black", overflowY: "scroll", minWidth: "20vw", background: "black"}}>
        <div className='scrollBackground'>
        <BusinessCarousel allProducts={allProducts} user={user}/>
        </div>
      </div> */}


      <dialog open={replyModal} >
        <div className='replyModal'>
          <button onClick={() => setReplyModal(false)}>❎</button>

          <div style={{ width: "100%" }}>
            <h4 className='text-center'>------- Post your responding To -------</h4>
            <Card style={{ margin: "1vh" }}>
              <Card.Header style={{ width: "100%", justifyContent: "space-between", display: "flex", background: "lightGrey" }}>
                <div style={{ fontSize: "small" }}>{moment(replyId?.createdAt).format("hh:mm MMM Do YY")}</div><div><b>{replyInfo?.accountName}</b></div>
              </Card.Header>
              <Card.Body>
                <Card.Title></Card.Title>
                <Card.Text>{replyInfo?.postBody}</Card.Text>
              </Card.Body>
            </Card>
          </div>


          <div >
            <h4 className='text-center'>------- Your Response -------</h4>
            <form style={{ width: "100%", height: "10%", display: "flex", justifyContent: "center", alignItems: "center" }} onSubmit={handleReplySubmit}>
              <textarea
                name='replyMessage'
                value={addReply?.replyMessage || ""}
                onChange={handleInputReply}
                style={{ border: "solid lightgrey", width: "50%", height: "5vh" }}
                required
                placeholder='Start Chat'
                maxLength={1000}
                rows={50}
                cols={50}
              />


              <input
                name='replyUserId'
                value={addReply?.replyUserId || ""}
                onChange={handleInputReply}
                style={{ border: "solid lightgrey", width: "50%", height: "5vh" }}
                hidden
              />

              <input
                name='replyAccountName'
                value={addReply?.replyAccountName || ""}
                onChange={handleInputReply}
                hidden
              />

              <input
                name='replyLocation'
                value={addReply?.replyLocation || ""}
                onChange={handleInputReply}
                hidden
              />
              <Button style={{ width: "20%", height: "5vh", marginLeft: "1vw" }} type='submit'>Send</Button>
            </form>

          </div>

        </div>
      </dialog>

    </>

  )
}

export default JustContent
