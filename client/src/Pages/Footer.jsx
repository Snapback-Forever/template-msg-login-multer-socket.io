import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import snapBack from "../images/snapBack.png"


import React from 'react'

const Footer = () => {
  return (
    <div  style={{ width: "100%" }}>

      <Navbar className="w-full">
        <Container>
          <Navbar.Brand className='flex'><img src={snapBack} style={{ height: "4vh" }} /> <div style={{ color: "red" }} className='spin'>&copy;</div> </Navbar.Brand>
          <Navbar.Toggle />
          <Navbar.Collapse className="justify-content-end">
          
          </Navbar.Collapse>
        </Container>
      </Navbar>

    </div>
  )
}

export default Footer