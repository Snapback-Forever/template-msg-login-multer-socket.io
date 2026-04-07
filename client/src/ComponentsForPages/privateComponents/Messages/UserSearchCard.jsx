import Card from 'react-bootstrap/Card';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const UserSearchCard = ({ user, setOpenSearchModal }) => {

    const onlineUser = useSelector(state => state.auth.onlineUser)
    const isOnline = onlineUser?.includes(user?._id)

    return (
        <div>

            <Card style={{ width: '18rem', margin: "1vw" }}>
                {/* <Card.Img variant="top" src="holder.js/100px180" /> */}
                <Card.Body>

                    <Card.Title>{ isOnline ? 
                    <div style={{ fontSize: "small", background: "lime" }}>online</div> 
                    : <div style={{ fontSize: "small", background: "red" }}>offline</div>}</Card.Title>

                    <Card.Title>{user?.accountName}</Card.Title>
                    <Card.Text>
                        {user?.location}
                    </Card.Text>
                    <div className='flex flex-col'>
                        <Link to={`/messagePage/${user?._id}`} className='bg-blue-500 m-1 rounded' style={{ color: "black" }} onClick={()=> setOpenSearchModal(false)}>
                            <button className='m-1 rounded' style={{ background: "lightBlue", width: "80%" }} >📨 {user?.accountName}</button>
                        </Link>
                    </div>
                </Card.Body>
            </Card>

        </div>
    )
}

export default UserSearchCard
