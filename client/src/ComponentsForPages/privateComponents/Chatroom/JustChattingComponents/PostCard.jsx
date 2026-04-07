import Card from 'react-bootstrap/Card';

import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getAllPost } from '../../../../redux/reducers/chatRoomReducers';
import { deleteReply, getAllReplys } from '../../../../redux/reducers/replyReducer';

import moment from 'moment';

const PostCard = ({ post, setReplyModal, replyModalOpen, allReply }) => {

    const dispatch = useDispatch()

    const user = useSelector(state => state.auth.user)
    const authId = useSelector(state => state.auth.user._id)
  
    const [showReplyTwo, setShowReplyTwo] = useState(false)
    const [deleteRefresh, setDeleteRefresh] = useState(false)
  
    const deletingReply = (replyId)=> {
      // console.log("HELLLO")
      dispatch(deleteReply(replyId))
      setShowReplyTwo(false)
      setDeleteRefresh(true)
  }
  
    useEffect(() => {
  
      dispatch(getAllPost())
      dispatch(getAllReplys())
  
    }, [ showReplyTwo, deleteRefresh ])

    return (

        <>

        { !user.blockedUser.includes(post.userId) && !user.blockedFromUser.includes(post.userId) &&
         <>
        
            <Card style={{ margin: "1vh", border: "solid black" }}>
              <Card.Header style={{ width: "100%", justifyContent: "space-between", display: "flex", background: "lightGrey" }}>
                <div style={{ fontSize: "small" }}>{moment(post?.createdAt).format("hh:mm MMM Do YY")}</div><div><b>{post?.accountName}</b></div>
              </Card.Header>
              <Card.Body>
                <Card.Title></Card.Title>
                <Card.Text>{post?.postBody}</Card.Text>
        
               {post?.accountName === "ADMIN" ? "" : 
               <button style={{ margin: "0.5vw", width: "45%", fontSize: "small", background: "goldenRod", width: "100%" }} onClick={() => replyModalOpen(post)} >Reply</button>
               }
                {!showReplyTwo ? post.reply.length > 0 &&
                  <button  style={{ margin: "0.5vw", width: "45%", fontSize: "small", background: "lightBlue", width: "100%" }} onClick={() => setShowReplyTwo(preve => !preve)}>Show Reply ({post.reply.length})</button>
                  : <button  style={{ margin: "0.5vw", width: "45%", fontSize: "small", background: "lightBlue", width: "100%" }} onClick={() => setShowReplyTwo(preve => !preve)}>Hide Reply</button>}
        
              </Card.Body>
        
              {/* REPLY */}
              {showReplyTwo &&
                <div style={{ background: "rgba(128, 128, 128, 0.637)", overflowY: "scroll" }}>
                  {allReply?.filter(reply => reply.postId === post._id).map(reply => {
                    // console.log("REPLY", reply, post)
                    return (
                      <>
                      { !user?.blockedUser.includes(reply?.replyUserId) && !user?.blockedFromUser.includes(reply?.replyUserId) &&
        
                        <Card.Body >
                          {post?.userId === authId || reply?.replyAccountName === user?.accountName  ?
                            <Card.Header style={{ width: "100%", justifyContent: "space-between", display: "flex", background: "lime" }}>
                              <div style={{ fontSize: "small" }}>{moment(reply?.createdAt).format("hh:mm MMM Do YY")}</div><div><b>{reply?.replyAccountName}</b></div>
                            </Card.Header> : <Card.Header style={{ width: "100%", justifyContent: "space-between", display: "flex", background: "lightGrey" }}>
                              <div style={{ fontSize: "small" }}>{moment(reply?.createdAt).format("hh:mm MMM Do YY")}</div><div><b>{reply?.replyAccountName}</b></div>
                            </Card.Header>}
                          <div style={{ background: "antiqueWhite", padding: '2vh' }}>
                            <Card.Text>{reply?.replyMessage}</Card.Text>
        
                            <div className="gap-2" style={{ display: "flex", justifyContent: "center" }}>
        
                              {reply.replyAccountName !== user.accountName &&
                                <Link to={`/viewProfile/${reply?.userId}`} style={{ width: "47%" }}>
                                  <button style={{ width: "100%", fontSize: "small" }} variant='info'>Profile</button>
                                </Link>}
        
                              {reply.replyUserId === authId || reply.replyAccountName === user.accountName ?
                                <button variant="danger" style={{ width: "47%", fontSize: "small" }} onClick={() => deletingReply(reply?._id)}>Delete</button>
                                :
                                <Link to={`/messagePage/${reply?.userId}`} style={{ width: "45%" }}>
                                  <button variant="primary" style={{ width: "100%", fontSize: "small" }} >📨 Msg </button>
                                </Link>
                              }
                            </div>
                          </div>
        
                        </Card.Body>}
                      </>)
                  })}</div>}
            </Card>
            </>}
            
            </>
    )
}

export default PostCard
