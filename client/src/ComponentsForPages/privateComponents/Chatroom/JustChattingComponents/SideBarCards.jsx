import Card from 'react-bootstrap/Card';

import React from 'react'
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const SideBarCards = ({ userMap }) => {

    // console.log(userMap)
    const authId = useSelector(state => state.auth.user._id)
  

  return (
<div>
            <Card style={{ width: '95%', margin: "1vw", border: "solid lightgrey" }}>
                { userMap?._id !== authId ? <Card.Body className='flex flex-col justify-center items-center'>
                    <Card.Title>{userMap?.accountName}</Card.Title>
                    <Card.Text>{userMap?.location}</Card.Text>
                    <Link to={`/messagePage/${userMap?._id}`} className='w-full' style={{ color: "black" }}>
                    <button style={{ background: "goldenRod" }} className='rounded p-1 w-full'>📨 Msg</button>
                    </Link>
                </Card.Body> 
                : 
                <Card.Body className='flex flex-col justify-center items-center' style={{ background: "lightGrey" }}>
                    <Card.Title>{userMap?.accountName}</Card.Title>
                    <Card.Text>{userMap?.location}</Card.Text>
                   
                </Card.Body>}
            </Card>
        </div>
  )
}

export default SideBarCards
